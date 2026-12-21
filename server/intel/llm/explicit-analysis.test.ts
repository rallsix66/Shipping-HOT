import { createHash } from "node:crypto"
import { Buffer } from "node:buffer"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import { afterEach, describe, expect, it } from "vitest"
import { initShippingTables } from "#/database/shipping"
import { IntelRepository } from "#/database/intel"
import { PolicyRepository } from "#/database/policy"
import { IntelAnalysisRepository } from "#/database/intel-analysis"
import { LlmRegistryRepository } from "#/database/llm-registry"
import { licensedBlocks } from "#/intel/content-license"
import { intelSourceSeeds } from "#/intel/sources"
import { createPaidClaimBudgetResolver } from "#/services/shared-llm-budget-settings"
import { resolveSharedLlmBudgetGate } from "#/intel/llm/shared-budget"
import { ProviderRejectedError, logicalKeyFor } from "#/intel/llm/receipts"
import { type AnalyzeStepAuthorizer, type ExplicitAnalysisPlan, executeExplicitAnalysis, prepareExplicitAnalysis } from "#/intel/llm/explicit-analysis"
import type { OpenAiChatRequest, OpenAiCompatibleTransport } from "#/intel/llm/openai-compatible"
import type { SecretStore } from "#/providers/contracts"
import { contractHash, estimateChatInputTokens, scopedMaterialPayload } from "#/intel/llm/explicit-analysis-contract"
import { EXTRACT_PROMPT, PREFILTER_PROMPT, SEVERITY_SCORE_PROMPT, buildExtractUserMessage, buildPrefilterUserMessage, buildSeverityUserMessage } from "#/intel/industry/prompts"
import { readIntelMaterial } from "#/intel/material-read"
import { estimateTokenCost } from "#/intel/llm/registry"
import { createBoundedOpenAiHttpTransport } from "#/intel/llm/openai-compatible-http"
import { runOfflineAnalyze } from "#/intel/llm/analyze-pipeline"

const NOW = "2026-11-17T04:00:00.000Z"
const cleanup: Array<() => void> = []
afterEach(() => {
  while (cleanup.length) cleanup.pop()!()
})

const extracted = {
  eventType: "port_congestion",
  countries: ["MY"],
  ports: ["MYPKG"],
  cities: [],
  chainStages: ["①"],
  namedEntity: "Fixture Terminal",
  occurredAt: null,
  effectiveFrom: null,
  effectiveUntil: null,
  numbers: { waitingDays: "3" },
  isOfficialStatement: false,
  isFirstParty: true,
  publisher: null,
  documentNumber: null,
  status: null,
  platform: null,
  dimensions: { impact: 4, scope: 4, urgency: 4, actionability: 4 },
}
const score = JSON.stringify({ dimensions: { impact: 4, scope: 4, urgency: 4, actionability: 4 }, rumourOnly: false })
const allow: AnalyzeStepAuthorizer = async () => ({ ok: true, allowedScope: "excerpt", evidenceFingerprint: "verified-fixture-review-1" })

async function setup(options: { monthly?: number, scope?: "metadata_only" | "excerpt" | "full_text", catalogId?: string, baseUrl?: string, modelName?: string } = {}) {
  const native = new NativeDatabase(":memory:")
  cleanup.push(() => native.close())
  const db = createDatabase({ name: "sqlite", dialect: "sqlite", getInstance: () => native, exec: (sql: string) => native.exec(sql), prepare: (sql: string) => {
    const statement = native.prepare(sql)
    return { all: async (...args: (string | number | boolean | null | undefined)[]) => statement.all(...args), get: async (...args: (string | number | boolean | null | undefined)[]) => statement.get(...args), run: async (...args: (string | number | boolean | null | undefined)[]) => {
      const result = statement.run(...args)
      return { success: result.changes > 0, changes: result.changes, lastInsertRowid: result.lastInsertRowid }
    } }
  }, dispose: () => native.close() } as never)
  await initShippingTables(db, "real")
  const repo = new IntelRepository(db)
  const source = { ...intelSourceSeeds[0]!, id: "intel:fixture-explicit", catalogId: options.catalogId ?? "FIXTURE-NEWS", persistence: "full" as const }
  await repo.upsertSource(source, NOW)
  const body = `${"A".repeat(350)}SECRET_FULL_TEXT_TAIL${"B".repeat(100)}`
  const contentHash = createHash("sha256").update(body).digest("hex")
  const saved = await repo.writeEntry({ sourceId: source.id, canonicalUrl: "https://fixture.example.test/material", title: "Fixture port statement", contentHash, contentScope: options.scope ?? "full_text", extractorVersion: "explicit-fixture-v1", blocks: licensedBlocks(options.scope ?? "full_text", "Fixture port statement", body), fetchedAt: NOW })
  const values = new Map<string, string>()
  const secretStore: SecretStore = { get: async id => values.get(id), set: async (id, value) => void values.set(id, value), delete: async id => void values.delete(id), has: async id => values.has(id), source: async () => "file" }
  const registry = new LlmRegistryRepository(db)
  const provider = await registry.createProvider({ id: "fixture-explicit", name: "Fixture only", baseUrl: options.baseUrl ?? "https://fixture.example.test/v1" })
  await secretStore.set(provider.secretRef, "fixture-only-test-key")
  const model = await registry.createModel({ providerId: provider.id, modelName: options.modelName ?? "fixture-model", purpose: "chat", currency: "USD", unitPriceIn: 1, unitPriceOut: 2 })
  await registry.upsertBinding({ step: "prefilter", modelId: model.id, updatedBy: "fixture" })
  await registry.upsertBinding({ step: "extract", modelId: model.id, updatedBy: "fixture" })
  const resolveClaimConfig = createPaidClaimBudgetResolver({ mode: "registry", overridePool: resolveSharedLlmBudgetGate(options.monthly ?? 10, "USD") })
  const inputs: OpenAiChatRequest[] = []
  const scripts = [JSON.stringify({ decision: "PASS", reason: "fixture" }), JSON.stringify(extracted), score, score, score]
  const transport: OpenAiCompatibleTransport = {
    chat: async (_base, _key, request) => {
      inputs.push(request)
      return { id: `fixture-call-${inputs.length}`, model: request.model, choices: [{ message: { role: "assistant", content: scripts[inputs.length - 1] ?? score }, finish_reason: "stop" }], usage: { prompt_tokens: 100, completion_tokens: 60, total_tokens: 160 } }
    },
    embeddings: async () => {
      throw new Error("unexpected embedding")
    },
  }
  const base = { db, intelRepo: repo, itemId: saved.itemId, versionId: saved.versionId, authorize: allow, limits: { maxEstimatedCost: 1 }, resolveClaimConfig, now: () => new Date(NOW) }
  return { native, db, repo, saved, body, contentHash, secretStore, registry, provider, model, inputs, scripts, transport, base }
}

async function planned(h: Awaited<ReturnType<typeof setup>>): Promise<ExplicitAnalysisPlan> {
  const prepared = await prepareExplicitAnalysis(h.base)
  expect(prepared).toMatchObject({ ok: true })
  if (!prepared.ok) throw new Error(prepared.reason)
  return prepared.plan
}

/** Recreate the prior persisted request contract, rather than merely corrupting its plan hash. */
async function legacyPlanWithoutThinking(h: Awaited<ReturnType<typeof setup>>, current: ExplicitAnalysisPlan): Promise<ExplicitAnalysisPlan> {
  const read = await readIntelMaterial(h.repo, h.saved.itemId, h.saved.versionId)
  if (!read.ok) throw new Error(read.code)
  const legacy = structuredClone(current)
  const payload = scopedMaterialPayload(read.material, legacy.requests[0]!.contentScope)
  for (const descriptor of legacy.requests) {
    delete descriptor.thinking
    const prompt = descriptor.step === "prefilter" ? PREFILTER_PROMPT : descriptor.step === "extract" ? EXTRACT_PROMPT : SEVERITY_SCORE_PROMPT
    const user = descriptor.step === "prefilter"
      ? buildPrefilterUserMessage({ ...payload, contentMissing: !payload.bodyText })
      : descriptor.step === "extract" ? buildExtractUserMessage(payload) : buildSeverityUserMessage({ ...payload, extract: null, attemptIndex: descriptor.attemptIndex })
    const derived = descriptor.step.startsWith("severity") ? legacy.limits.maxExtractBytes * 6 + 4096 : 0
    descriptor.maxInputTokens = estimateChatInputTokens(prompt.text, user, descriptor.modelName, descriptor.maxOutputTokens) + derived
    descriptor.estimatedCost = estimateTokenCost(h.model, descriptor.maxInputTokens, descriptor.maxOutputTokens)
  }
  const semantics = legacy.requests.map(descriptor => ({
    contract: "shipping-explicit-analysis-request-v1",
    itemId: legacy.itemId,
    versionId: legacy.versionId,
    contentHash: legacy.contentHash,
    payload,
    baseUrl: descriptor.baseUrl,
    modelName: descriptor.modelName,
    promptHash: descriptor.promptHash,
    temperature: 0,
    maxOutputTokens: descriptor.maxOutputTokens,
    step: descriptor.step,
    attemptIndex: descriptor.attemptIndex,
  }))
  const extractRequestFingerprint = contractHash(semantics[1])
  for (const [index, descriptor] of legacy.requests.entries()) {
    descriptor.identity = { contract: "shipping-explicit-analysis-request-v1", requestFingerprint: contractHash({ ...semantics[index], ...(descriptor.step.startsWith("severity") ? { extractRequestFingerprint } : {}) }), step: descriptor.step, attemptIndex: descriptor.attemptIndex }
    descriptor.logicalKey = logicalKeyFor({ providerId: descriptor.providerSecretRef, model: descriptor.modelName, capability: descriptor.capability, purpose: descriptor.purpose, identity: descriptor.identity, attemptTag: descriptor.attemptTag, estimatedCost: descriptor.estimatedCost })
  }
  legacy.requestFingerprint = contractHash(legacy.requests.map(descriptor => descriptor.identity))
  legacy.worstCaseCost = Number(legacy.requests.reduce((sum, descriptor) => sum + descriptor.estimatedCost, 0).toFixed(8))
  const { fingerprint: _fingerprint, ...core } = legacy
  legacy.fingerprint = contractHash(core)
  return legacy
}

describe("explicit fixture execution contract", () => {
  it("stores only policy explanations grounded in the sent excerpt and keeps later manual versions blank", async () => {
    const h = await setup()
    const title = "越南平台合成政策 VN-POL-42"
    const quote = "寄往越南的带电商品须随附补充申报表。"
    const outsideExcerpt = "超过许可范围的样例尾段：所有订单停止发运。"
    const body = quote + "补充说明。".repeat(80) + outsideExcerpt
    const contentHash = createHash("sha256").update(body).digest("hex")
    const { itemId, versionId } = await h.repo.writeEntry({
      sourceId: "intel:fixture-explicit",
      canonicalUrl: "https://fixture.example.test/policy",
      title,
      contentHash,
      contentScope: "full_text",
      extractorVersion: "fixture-policy-v1",
      blocks: licensedBlocks("full_text", title, body),
      fetchedAt: NOW,
    })
    const base = { ...h.base, itemId, versionId }
    const prepared = await prepareExplicitAnalysis(base)
    if (!prepared.ok) throw new Error(prepared.reason)
    const summary = { text: "平台要求随附补充申报表。", quote }
    h.scripts[1] = JSON.stringify({
      ...extracted,
      eventType: "platform_rule",
      countries: ["VN"],
      ports: [],
      publisher: "越南合成平台",
      documentNumber: "VN-POL-42",
      effectiveFrom: "2026-11-01",
      status: "published",
      platform: "tiktok_shop",
      policyExplanation: { summary, impact: { text: "所有订单停止发运。", quote: outsideExcerpt } },
    })

    const result = await executeExplicitAnalysis({
      ...base,
      plan: prepared.plan,
      transport: h.transport,
      secretStore: h.secretStore,
      runId: "fixture-policy-explanation",
      isFixture: true,
      enablePolicyAuto: true,
    })
    expect(result).toHaveProperty("policy.outcome", "created")
    expect(h.inputs).toHaveLength(4)
    expect(h.inputs[1]!.messages[0]!.content).toContain("POLICY EXPLANATION")
    expect(h.inputs.every(request => !JSON.stringify(request).includes(outsideExcerpt))).toBe(true)
    expect(h.inputs.slice(2).every(request => !JSON.stringify(request).includes("policyExplanation"))).toBe(true)
    expect(result).toHaveProperty("analyze.extract.policyExplanation", { summary, impact: null })

    const repo = new PolicyRepository(h.db)
    if (!("policy" in result) || !result.policy?.policyId) throw new Error("policy missing")
    const { policyId } = result.policy
    const detail = (await repo.detail(policyId, new Date(NOW)))!
    expect(detail.versions[0]!.snapshot).toMatchObject({ aiExplanation: { summary, impact: null }, fullText: null })
    expect(JSON.stringify(detail.versions[0]!.snapshot)).not.toContain(outsideExcerpt)
    await repo.revise(policyId, { ...detail.record, bodyExcerpt: "人工修订文本", changeSummary: "人工修订示例" }, new Date(NOW))
    const reloaded = (await repo.detail(policyId, new Date(NOW)))!
    expect(reloaded.versions[0]!.snapshot?.aiExplanation).toEqual({ summary, impact: null })
    expect(reloaded.versions[1]!.snapshot).not.toHaveProperty("aiExplanation")
  })

  it.each([false, true])("serializes DeepSeek thinking disabled through the bounded fake HTTP transport and persists the complete chain (tiebreak=%s)", async (tiebreak) => {
    // The official endpoint is only a request-identity string; fetch below is injected and never networks.
    const h = await setup({ baseUrl: "https://api.deepseek.com", modelName: "deepseek-flash" })
    const plan = await planned(h)
    if (tiebreak) {
      h.scripts[2] = JSON.stringify({ dimensions: { impact: 0, scope: 0, urgency: 0, actionability: 0 }, rumourOnly: false })
      h.scripts[3] = JSON.stringify({ dimensions: { impact: 10, scope: 10, urgency: 10, actionability: 10 }, rumourOnly: false })
    }
    const serialized: string[] = []
    const sent: OpenAiChatRequest[] = []
    const transport = createBoundedOpenAiHttpTransport({
      baseUrl: h.provider.baseUrl,
      timeoutMs: plan.httpPolicy.timeoutMs,
      maxResponseBytes: plan.httpPolicy.maxResponseBytes,
      fetch: async (_input, init) => {
        const wire = String(init?.body)
        const request = JSON.parse(wire) as OpenAiChatRequest
        serialized.push(wire)
        sent.push(request)
        return new Response(JSON.stringify({ id: `authored-deepseek-${sent.length}`, model: request.model, choices: [{ message: { role: "assistant", content: h.scripts[sent.length - 1] ?? score }, finish_reason: "stop" }], usage: { prompt_tokens: 100, completion_tokens: 60, total_tokens: 160 } }), { status: 200, headers: { "content-type": "application/json" } })
      },
    })
    const runId = tiebreak ? "deepseek-disabled-five" : "deepseek-disabled-four"
    const result = await executeExplicitAnalysis({ ...h.base, plan, transport, secretStore: h.secretStore, runId, isFixture: true })
    expect(result).toHaveProperty("analyze.ok", true)
    expect(result).toHaveProperty("analyze.extract.eventType", "port_congestion")
    expect(result).toHaveProperty("policySkippedReason", "policy_auto_disabled")
    const expectedCalls = tiebreak ? 5 : 4
    expect(sent).toHaveLength(expectedCalls)
    expect(transport.isDrained?.()).toBe(true)
    for (const [index, request] of sent.entries()) {
      const descriptor = plan.requests[index]!
      expect(request.thinking).toEqual({ type: "disabled" })
      expect(descriptor.thinking).toEqual({ type: "disabled" })
      expect(request).not.toHaveProperty("reasoning_effort")
      expect(request.max_tokens).toBe(descriptor.maxOutputTokens)
      expect(request.temperature).toBe(0)
      expect(serialized[index]).toContain("\"thinking\":{\"type\":\"disabled\"}")
      if (descriptor.step === "extract") {
        expect(request.messages[0]!.content).toBe(EXTRACT_PROMPT.text)
        expect(descriptor.promptHash).toBe(EXTRACT_PROMPT.hash)
        expect(createHash("sha256").update(request.messages[0]!.content).digest("hex")).toBe(descriptor.promptHash)
      }
      // Recreate the plan's complete serialized request, replacing the unknown future extract
      // with null only for its independently bounded scoring input projection.
      const projected = structuredClone(request)
      if (descriptor.step.startsWith("severity")) {
        const user = JSON.parse(projected.messages[1]!.content)
        user.extract = null
        projected.messages[1]!.content = JSON.stringify(user)
      }
      const derived = descriptor.step.startsWith("severity") ? plan.limits.maxExtractBytes * 6 + 4096 : 0
      expect(descriptor.maxInputTokens).toBe(Buffer.byteLength(JSON.stringify(projected), "utf8") + 128 + derived)
    }
    const rows = await new IntelAnalysisRepository(h.db).listForVersion(h.saved.itemId, h.saved.versionId)
    expect(rows).toHaveLength(expectedCalls)
    expect(rows.every(row => row.status === "completed" && row.runId === runId && row.receiptId && row.modelName === "deepseek-flash")).toBe(true)
    const persistedExtract = rows.find(row => row.step === "extract")!
    expect(persistedExtract.promptHash).toBe(EXTRACT_PROMPT.hash)
    expect(JSON.parse(persistedExtract.outputJson!)).toHaveProperty("extract.numbers.waitingDays", "3")
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt_attempt").get()).toEqual({ n: expectedCalls })
    if (tiebreak) {
      expect(result).toHaveProperty("analyze.severity.aggregation", "median3")
      expect(rows.filter(row => row.step === "severity_tiebreak")).toHaveLength(1)
    }
  })

  it("refuses a self-consistent prior extract-prompt plan before secret reads or paid claims", async () => {
    const h = await setup({ baseUrl: "https://api.deepseek.com", modelName: "deepseek-flash" })
    const current = await planned(h)
    const previousText = EXTRACT_PROMPT.text.split("\nDATE EVIDENCE --")[0]!
    const previousHash = createHash("sha256").update(previousText).digest("hex")
    expect(previousHash).toBe("4a8ac43c50846774b0be6d22009734f11a32b92e9c2880997da76142ec89c5f7")
    const read = await readIntelMaterial(h.repo, h.saved.itemId, h.saved.versionId)
    if (!read.ok) throw new Error(read.code)
    const previous = structuredClone(current)
    const payload = scopedMaterialPayload(read.material, previous.requests[0]!.contentScope)
    const extractRequest = previous.requests[1]!
    extractRequest.promptHash = previousHash
    extractRequest.maxInputTokens = estimateChatInputTokens(previousText, buildExtractUserMessage(payload), extractRequest.modelName, extractRequest.maxOutputTokens, extractRequest.thinking)
    extractRequest.estimatedCost = estimateTokenCost(h.model, extractRequest.maxInputTokens, extractRequest.maxOutputTokens)
    const semantics = previous.requests.map(descriptor => ({
      contract: "shipping-explicit-analysis-request-v1",
      itemId: previous.itemId,
      versionId: previous.versionId,
      contentHash: previous.contentHash,
      payload,
      baseUrl: descriptor.baseUrl,
      modelName: descriptor.modelName,
      promptHash: descriptor.promptHash,
      temperature: 0,
      ...(descriptor.thinking ? { thinking: descriptor.thinking } : {}),
      maxOutputTokens: descriptor.maxOutputTokens,
      step: descriptor.step,
      attemptIndex: descriptor.attemptIndex,
    }))
    const extractRequestFingerprint = contractHash(semantics[1])
    for (const [index, descriptor] of previous.requests.entries()) {
      descriptor.identity = { contract: "shipping-explicit-analysis-request-v1", requestFingerprint: contractHash({ ...semantics[index], ...(descriptor.step.startsWith("severity") ? { extractRequestFingerprint } : {}) }), step: descriptor.step, attemptIndex: descriptor.attemptIndex }
      descriptor.logicalKey = logicalKeyFor({ providerId: descriptor.providerSecretRef, model: descriptor.modelName, capability: descriptor.capability, purpose: descriptor.purpose, identity: descriptor.identity, attemptTag: descriptor.attemptTag, estimatedCost: descriptor.estimatedCost })
    }
    previous.requestFingerprint = contractHash(previous.requests.map(descriptor => descriptor.identity))
    previous.worstCaseCost = Number(previous.requests.reduce((sum, descriptor) => sum + descriptor.estimatedCost, 0).toFixed(8))
    const { fingerprint: _fingerprint, ...core } = previous
    previous.fingerprint = contractHash(core)
    expect(previous.fingerprint).not.toBe(current.fingerprint)
    expect(previous.requests[0]!.logicalKey).toBe(current.requests[0]!.logicalKey)
    expect(previous.requests[1]!.maxInputTokens).toBeLessThan(current.requests[1]!.maxInputTokens)
    for (let index = 1; index < current.requests.length; index++) {
      expect(previous.requests[index]!.logicalKey).not.toBe(current.requests[index]!.logicalKey)
      expect(previous.requests[index]!.thinking).toEqual(current.requests[index]!.thinking)
      if (index > 1) expect(previous.requests[index]!.maxInputTokens).toBe(current.requests[index]!.maxInputTokens)
    }
    let secretReads = 0
    const secretStore: SecretStore = { ...h.secretStore, get: async (id) => {
      secretReads++
      return await h.secretStore.get(id)
    } }
    expect(await executeExplicitAnalysis({ ...h.base, plan: previous, transport: h.transport, secretStore, runId: "prior-extract-prompt", isFixture: true })).toMatchObject({ ok: false, code: "plan_changed" })
    expect(secretReads).toBe(0)
    expect(h.inputs).toHaveLength(0)
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt").get()).toEqual({ n: 0 })
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt_attempt").get()).toEqual({ n: 0 })
  })

  it("changes the DeepSeek request/plan identities and refuses a validly hashed prior plan before any paid call", async () => {
    const h = await setup({ baseUrl: "https://api.deepseek.com", modelName: "deepseek-flash" })
    const plan = await planned(h)
    const previous = await legacyPlanWithoutThinking(h, plan)
    expect(previous.fingerprint).not.toBe(plan.fingerprint)
    expect(previous.requestFingerprint).not.toBe(plan.requestFingerprint)
    for (const [index, descriptor] of plan.requests.entries()) {
      expect(descriptor.thinking).toEqual({ type: "disabled" })
      expect(previous.requests[index]).not.toHaveProperty("thinking")
      expect(descriptor.logicalKey).not.toBe(previous.requests[index]!.logicalKey)
      expect(descriptor.maxInputTokens).toBeGreaterThan(previous.requests[index]!.maxInputTokens)
    }
    expect(await executeExplicitAnalysis({ ...h.base, plan: previous, transport: h.transport, secretStore: h.secretStore, runId: "old-deepseek-plan", isFixture: true })).toMatchObject({ ok: false, code: "plan_changed" })
    expect(h.inputs).toHaveLength(0)
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt").get()).toEqual({ n: 0 })
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt_attempt").get()).toEqual({ n: 0 })
  })

  it("keeps other-provider explicit request semantics unchanged while only DeepSeek steps receive the fixed parameter", async () => {
    const ordinary = await setup()
    const ordinaryPlan = await planned(ordinary)
    const ordinaryPrevious = await legacyPlanWithoutThinking(ordinary, ordinaryPlan)
    expect(ordinaryPlan.requests.every(descriptor => !("thinking" in descriptor))).toBe(true)
    expect(ordinaryPlan.fingerprint).toBe(ordinaryPrevious.fingerprint)
    expect(ordinaryPlan.requests.map(descriptor => descriptor.logicalKey)).toEqual(ordinaryPrevious.requests.map(descriptor => descriptor.logicalKey))

    const h = await setup({ baseUrl: "https://api.deepseek.com", modelName: "deepseek-flash" })
    const other = await h.registry.createProvider({ id: "fixture-second-provider", name: "Authored second provider", baseUrl: "https://other.fixture.invalid/v1" })
    await h.secretStore.set(other.secretRef, "authored-second-fixture-key")
    // A model name alone must not activate DeepSeek parameters for another service origin.
    const otherModel = await h.registry.createModel({ providerId: other.id, modelName: "deepseek-flash", purpose: "chat", currency: "USD", unitPriceIn: 1, unitPriceOut: 2 })
    await h.registry.upsertBinding({ step: "extract", modelId: otherModel.id, updatedBy: "fixture-test" })
    const plan = await planned(h)
    const result = await executeExplicitAnalysis({ ...h.base, plan, transport: h.transport, secretStore: h.secretStore, runId: "mixed-provider-thinking", isFixture: true })
    expect(result).toHaveProperty("analyze.ok", true)
    expect(h.inputs).toHaveLength(4)
    expect(h.inputs[0]!.thinking).toEqual({ type: "disabled" })
    expect(h.inputs.slice(1).every(request => !("thinking" in request))).toBe(true)
    expect(plan.requests.slice(1).every(descriptor => !("thinking" in descriptor))).toBe(true)
  })

  it("leaves the non-explicit offline DeepSeek request contract unchanged", async () => {
    const h = await setup({ baseUrl: "https://api.deepseek.com", modelName: "deepseek-flash" })
    const result = await runOfflineAnalyze({ db: h.db, intelRepo: h.repo, secretStore: h.secretStore, transport: h.transport, itemId: h.saved.itemId, versionId: h.saved.versionId, modelUseLicense: { itemId: h.saved.itemId, versionId: h.saved.versionId, contentHash: h.contentHash, permitted: true }, resolveClaimConfig: h.base.resolveClaimConfig, now: h.base.now })
    expect(result.ok).toBe(true)
    expect(h.inputs).toHaveLength(4)
    expect(h.inputs.every(request => !("thinking" in request))).toBe(true)
    expect(h.inputs.every(request => !("max_tokens" in request))).toBe(true)
  })

  it("pins the HTTP response/model policy in the plan and forwards caller cancellation through the client", async () => {
    const h = await setup()
    const plan = await planned(h)
    expect(plan.httpPolicy).toEqual({ maxResponseBytes: 256 * 1024, timeoutMs: 30_000, modelRule: "exact", redirect: "error" })
    const changed = await prepareExplicitAnalysis({ ...h.base, limits: { maxEstimatedCost: 1, maxResponseBytes: 128 * 1024 } })
    if (!changed.ok) throw new Error(changed.reason)
    expect(changed.plan.fingerprint).not.toBe(plan.fingerprint)
    expect(changed.plan.requests.map(request => request.logicalKey)).toEqual(plan.requests.map(request => request.logicalKey))
    const controller = new AbortController()
    const transport: OpenAiCompatibleTransport = { ...h.transport, chat: async (base, key, request, options) => {
      expect(options?.signal).toBe(controller.signal)
      const response = await h.transport.chat(base, key, request, options)
      controller.abort()
      return response
    } }
    const result = await executeExplicitAnalysis({ ...h.base, plan, transport, secretStore: h.secretStore, runId: "cancel-after-first", isFixture: true, signal: controller.signal, enablePolicyAuto: true })
    expect(result).toHaveProperty("analyze.ok", false)
    expect(result).toHaveProperty("policySkippedReason", "execution_cancelled")
    expect(h.inputs).toHaveLength(1)
    expect(h.native.prepare("SELECT COUNT(*) n FROM policy_record").get()).toEqual({ n: 0 })
  })

  it("rejects an already-cancelled execution before creating any paid attempt", async () => {
    const h = await setup()
    const plan = await planned(h)
    const controller = new AbortController()
    controller.abort()
    expect(await executeExplicitAnalysis({ ...h.base, plan, transport: h.transport, secretStore: h.secretStore, runId: "already-cancelled", isFixture: true, signal: controller.signal })).toMatchObject({ ok: false, code: "execution_cancelled" })
    expect(h.inputs).toHaveLength(0)
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt_attempt").get()).toEqual({ n: 0 })
  })
  it("plans five stable identities without writes and sends only authorized excerpts, then reads persistent output", async () => {
    const h = await setup()
    const before = h.native.prepare("SELECT total_changes() n").get()
    const plan = await planned(h)
    expect(h.native.prepare("SELECT total_changes() n").get()).toEqual(before)
    expect(plan.requests).toHaveLength(5)
    expect(new Set(plan.requests.map(r => r.logicalKey)).size).toBe(5)
    expect(plan.worstCaseCost).toBeGreaterThan(0.001)
    const registered: string[] = []
    const result = await executeExplicitAnalysis({ ...h.base, plan, transport: h.transport, secretStore: h.secretStore, runId: "fixture-execution-a", isFixture: true, beforeRequest: async (request) => {
      registered.push(request.logicalKey)
    } })
    expect(result).toHaveProperty("analyze.ok", true)
    expect(h.inputs).toHaveLength(4)
    for (const [index, input] of h.inputs.entries()) {
      const payload = JSON.parse(input.messages[1]!.content) as { bodyText: string }
      expect(payload.bodyText.length).toBeLessThanOrEqual(280)
      expect(input.messages[1]!.content).not.toContain("SECRET_FULL_TEXT_TAIL")
      expect(input.max_tokens).toBe(plan.requests[index]!.maxOutputTokens)
    }
    expect(registered).toEqual(plan.requests.slice(0, 4).map(r => r.logicalKey))
    const rows = await new IntelAnalysisRepository(h.db).listForVersion(h.saved.itemId, h.saved.versionId)
    expect(rows).toHaveLength(4)
    expect(rows.every(row => row.runId === "fixture-execution-a" && row.receiptId)).toBe(true)
    const receipts = h.native.prepare("SELECT request FROM paid_receipt").all() as Array<{ request: string }>
    expect(receipts.every(row => JSON.parse(row.request).runId === "fixture-execution-a")).toBe(true)
    const samePlan = await planned(h)
    expect(samePlan.fingerprint).toBe(plan.fingerprint)
    const reused = await executeExplicitAnalysis({ ...h.base, plan: samePlan, transport: h.transport, secretStore: h.secretStore, runId: "fixture-execution-b", isFixture: true })
    expect(reused).toHaveProperty("analyze.status", "reused")
    expect(h.inputs).toHaveLength(4)
  })

  it("uses the narrowest chain permission for extract-derived scoring data too", async () => {
    const h = await setup()
    const authorize: AnalyzeStepAuthorizer = async request => ({ ok: true, allowedScope: request.step.startsWith("severity") ? "excerpt" : "full_text", evidenceFingerprint: "fixture-mixed-scopes" })
    const prepared = await prepareExplicitAnalysis({ ...h.base, authorize })
    expect(prepared.ok).toBe(true)
    if (!prepared.ok) return
    expect(prepared.plan.requests.every(request => request.contentScope === "excerpt")).toBe(true)
    await executeExplicitAnalysis({ ...h.base, authorize, plan: prepared.plan, transport: h.transport, secretStore: h.secretStore, runId: "mixed-scopes", isFixture: true })
    expect(h.inputs).toHaveLength(4)
    expect(h.inputs.every(request => !request.messages[1]!.content.includes("SECRET_FULL_TEXT_TAIL"))).toBe(true)
  })

  it.each(["TH-W01", "ID-W01"])("routes official warning %s without any analysis or receipt", async (catalogId) => {
    const h = await setup({ catalogId })
    expect(await prepareExplicitAnalysis(h.base)).toMatchObject({ ok: false, code: "official_warning_no_llm" })
    expect(h.inputs).toHaveLength(0)
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt").get()).toEqual({ n: 0 })
  })

  it("denies wrong versions, insufficient qualification and whole-chain budgets before a model call", async () => {
    const h = await setup()
    expect(await prepareExplicitAnalysis({ ...h.base, versionId: "missing" })).toMatchObject({ ok: false })
    expect(await prepareExplicitAnalysis({ ...h.base, authorize: async () => ({ ok: false, code: "unverified_rights" }) })).toMatchObject({ ok: false, code: "unverified_rights" })
    expect(await prepareExplicitAnalysis({ ...h.base, limits: { maxEstimatedCost: 0.00001 } })).toMatchObject({ ok: false, code: "run_budget_insufficient" })
    const insufficient = createPaidClaimBudgetResolver({ mode: "registry", overridePool: resolveSharedLlmBudgetGate(0.00001, "USD") })
    expect(await prepareExplicitAnalysis({ ...h.base, resolveClaimConfig: insufficient })).toMatchObject({ ok: false, reason: "budget_exhausted" })
    expect(h.inputs).toHaveLength(0)
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt").get()).toEqual({ n: 0 })
  })

  it("requires re-plan after price or endpoint changes", async () => {
    const h = await setup()
    const plan = await planned(h)
    h.native.prepare("UPDATE llm_model SET unit_price_in = 2 WHERE id = ?").run(h.model.id)
    const result = await executeExplicitAnalysis({ ...h.base, plan, transport: h.transport, secretStore: h.secretStore, runId: "changed-config", isFixture: true })
    expect(result).toMatchObject({ ok: false, code: "plan_changed" })
    expect(h.inputs).toHaveLength(0)
  })

  it("revalidates qualification before each actual step", async () => {
    const h = await setup()
    const authorize: AnalyzeStepAuthorizer = async () => h.inputs.length === 0 ? { ok: true, allowedScope: "excerpt", evidenceFingerprint: "verified-fixture-review-1" } : { ok: false, code: "revoked_after_first_step" }
    const prepared = await prepareExplicitAnalysis({ ...h.base, authorize })
    if (!prepared.ok) throw new Error(prepared.reason)
    const result = await executeExplicitAnalysis({ ...h.base, authorize, plan: prepared.plan, transport: h.transport, secretStore: h.secretStore, runId: "revocation", isFixture: true })
    expect(result).toHaveProperty("analyze.ok", false)
    expect(h.inputs).toHaveLength(1)
  })

  it("preserves billed incomplete responses and refuses a new paid attempt on an explicit retry", async () => {
    const h = await setup()
    const plan = await planned(h)
    let hits = 0
    const transport: OpenAiCompatibleTransport = { ...h.transport, chat: async (_b, _k, request) => {
      hits++
      return { id: "billed-truncated", model: request.model, choices: [{ message: { role: "assistant", content: "{\"decision\":\"PASS\"}" }, finish_reason: "length" }], usage: { prompt_tokens: 100, completion_tokens: 256, total_tokens: 356 } }
    } }
    const first = await executeExplicitAnalysis({ ...h.base, plan, transport, secretStore: h.secretStore, runId: "billed-failed-a", isFixture: true })
    expect(first).toHaveProperty("analyze.ok", false)
    const rows = await new IntelAnalysisRepository(h.db).listForVersion(h.saved.itemId, h.saved.versionId)
    expect(rows[0]!.receiptId).toBeTruthy()
    expect(h.native.prepare("SELECT estimated_cost FROM paid_receipt").get()).toEqual({ estimated_cost: 0.000612 })
    await executeExplicitAnalysis({ ...h.base, plan, transport, secretStore: h.secretStore, runId: "billed-failed-b", isFixture: true })
    expect(hits).toBe(1)
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt_attempt").get()).toEqual({ n: 1 })
  })

  it("retains unknown receipt identity and never re-sends it, including a different execution run", async () => {
    const h = await setup()
    const plan = await planned(h)
    let hits = 0
    const transport: OpenAiCompatibleTransport = { ...h.transport, chat: async () => {
      hits++
      throw new Error("connection reset after send")
    } }
    const first = await executeExplicitAnalysis({ ...h.base, plan, transport, secretStore: h.secretStore, runId: "unknown-a", isFixture: true })
    expect(first).toHaveProperty("analyze.ok", false)
    const rows = await new IntelAnalysisRepository(h.db).listForVersion(h.saved.itemId, h.saved.versionId)
    expect(rows[0]).toMatchObject({ status: "unknown", errorCode: "receipt_unknown" })
    expect(rows[0]!.receiptId).toBeTruthy()
    const replanned = await prepareExplicitAnalysis({ ...h.base, limits: { maxEstimatedCost: 2 }, authorize: async () => ({ ok: true, allowedScope: "excerpt", evidenceFingerprint: "renewed-fixture-review" }) })
    if (!replanned.ok) throw new Error(replanned.reason)
    expect(replanned.plan.fingerprint).not.toBe(plan.fingerprint)
    expect(replanned.plan.requests.map(request => request.logicalKey)).toEqual(plan.requests.map(request => request.logicalKey))
    await executeExplicitAnalysis({ ...h.base, plan: replanned.plan, authorize: async () => ({ ok: true, allowedScope: "excerpt", evidenceFingerprint: "renewed-fixture-review" }), transport, secretStore: h.secretStore, runId: "unknown-b", isFixture: true })
    expect(hits).toBe(1)
  })

  it("does not turn a clear rejection into an automatic or explicit paid retry", async () => {
    const h = await setup()
    const plan = await planned(h)
    let hits = 0
    const transport: OpenAiCompatibleTransport = { ...h.transport, chat: async () => {
      hits++
      throw new ProviderRejectedError("definitely not accepted", 401, false)
    } }
    await executeExplicitAnalysis({ ...h.base, plan, transport, secretStore: h.secretStore, runId: "failed-a", isFixture: true })
    const replanned = await prepareExplicitAnalysis({ ...h.base, limits: { maxEstimatedCost: 2, timeoutMs: 40_000 } })
    if (!replanned.ok) throw new Error(replanned.reason)
    expect(replanned.plan.requests.map(request => request.logicalKey)).toEqual(plan.requests.map(request => request.logicalKey))
    await executeExplicitAnalysis({ ...h.base, plan: replanned.plan, transport, secretStore: h.secretStore, runId: "failed-b", isFixture: true })
    expect(hits).toBe(1)
  })

  it.each(["failed", "unknown"] as const)("price-only and estimate-only re-plans cannot re-send a %s request", async (outcome) => {
    const h = await setup()
    const plan = await planned(h)
    let hits = 0
    const transport: OpenAiCompatibleTransport = { ...h.transport, chat: async () => {
      hits++
      if (outcome === "failed") throw new ProviderRejectedError("not accepted", 401, false)
      throw new Error("sent outcome unavailable")
    } }
    await executeExplicitAnalysis({ ...h.base, plan, transport, secretStore: h.secretStore, runId: `price-${outcome}-a`, isFixture: true })
    h.native.prepare("UPDATE llm_model SET unit_price_in = 2, unit_price_out = 3 WHERE id = ?").run(h.model.id)
    const repriced = await prepareExplicitAnalysis(h.base)
    if (!repriced.ok) throw new Error(repriced.reason)
    expect(repriced.plan.fingerprint).not.toBe(plan.fingerprint)
    expect(repriced.plan.requests.map(request => request.logicalKey)).toEqual(plan.requests.map(request => request.logicalKey))
    await executeExplicitAnalysis({ ...h.base, plan: repriced.plan, transport, secretStore: h.secretStore, runId: `price-${outcome}-b`, isFixture: true })
    const reestimated = await prepareExplicitAnalysis({ ...h.base, limits: { maxEstimatedCost: 2, maxInputTokens: 100_000, maxExtractBytes: 4096 } })
    if (!reestimated.ok) throw new Error(reestimated.reason)
    expect(reestimated.plan.requests.map(request => request.logicalKey)).toEqual(plan.requests.map(request => request.logicalKey))
    await executeExplicitAnalysis({ ...h.base, plan: reestimated.plan, transport, secretStore: h.secretStore, runId: `price-${outcome}-c`, isFixture: true })
    expect(hits).toBe(1)
    expect(h.native.prepare("SELECT COUNT(*) n FROM paid_receipt_attempt").get()).toEqual({ n: 1 })
  })

  it("changing only scoring output caps preserves already purchased prefilter and extraction identities", async () => {
    const h = await setup()
    const plan = await planned(h)
    const changed = await prepareExplicitAnalysis({ ...h.base, limits: { maxEstimatedCost: 1, severityMaxTokens: 512 } })
    if (!changed.ok) throw new Error(changed.reason)
    expect(changed.plan.requests.slice(0, 2).map(request => request.logicalKey)).toEqual(plan.requests.slice(0, 2).map(request => request.logicalKey))
    expect(changed.plan.requests[2]!.logicalKey).not.toBe(plan.requests[2]!.logicalKey)
  })
})
