import { createHash } from "node:crypto"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import { afterEach, describe, expect, it } from "vitest"
import { initShippingTables } from "#/database/shipping"
import { IntelRepository } from "#/database/intel"
import { IntelAnalysisRepository } from "#/database/intel-analysis"
import { LlmRegistryRepository } from "#/database/llm-registry"
import { licensedBlocks } from "#/intel/content-license"
import { intelSourceSeeds } from "#/intel/sources"
import { createPaidClaimBudgetResolver } from "#/services/shared-llm-budget-settings"
import { resolveSharedLlmBudgetGate } from "#/intel/llm/shared-budget"
import { ProviderRejectedError } from "#/intel/llm/receipts"
import { type AnalyzeStepAuthorizer, type ExplicitAnalysisPlan, executeExplicitAnalysis, prepareExplicitAnalysis } from "#/intel/llm/explicit-analysis"
import type { OpenAiChatRequest, OpenAiCompatibleTransport } from "#/intel/llm/openai-compatible"
import type { SecretStore } from "#/providers/contracts"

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

async function setup(options: { monthly?: number, scope?: "metadata_only" | "excerpt" | "full_text", catalogId?: string } = {}) {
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
  const provider = await registry.createProvider({ id: "fixture-explicit", name: "Fixture only", baseUrl: "https://fixture.example.test/v1" })
  await secretStore.set(provider.secretRef, "fixture-only-test-key")
  const model = await registry.createModel({ providerId: provider.id, modelName: "fixture-model", purpose: "chat", currency: "USD", unitPriceIn: 1, unitPriceOut: 2 })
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
  return { native, db, repo, saved, body, contentHash, secretStore, registry, provider, model, inputs, transport, base }
}

async function planned(h: Awaited<ReturnType<typeof setup>>): Promise<ExplicitAnalysisPlan> {
  const prepared = await prepareExplicitAnalysis(h.base)
  expect(prepared).toMatchObject({ ok: true })
  if (!prepared.ok) throw new Error(prepared.reason)
  return prepared.plan
}

describe("explicit fixture execution contract", () => {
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
