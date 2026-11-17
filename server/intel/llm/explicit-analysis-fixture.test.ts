import { createHash, randomUUID } from "node:crypto"
import { existsSync, mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import { IntelRepository } from "#/database/intel"
import { IntelAnalysisRepository } from "#/database/intel-analysis"
import { LlmRegistryRepository } from "#/database/llm-registry"
import { FileSecretStore } from "#/secrets/file-secret-store"
import { readIntelMaterial } from "#/intel/material-read"
import { EXPLICIT_FIXTURE_NOW, seedExplicitAnalysisFixture } from "#/intel/llm/explicit-analysis-fixture"
import { createExplicitEvidenceAuthorizer } from "#/intel/llm/explicit-evidence"
import { readExplicitAnalysisResult } from "#/intel/llm/explicit-analysis-readback"
import type { ExplicitAnalysisPlan, ExplicitAnalysisRequestDescriptor } from "#/intel/llm/explicit-analysis-contract"

const cleanup: Array<() => void> = []
afterEach(() => {
  while (cleanup.length) cleanup.pop()!()
})

function directory() {
  const root = join(process.cwd(), ".tmp")
  mkdirSync(root, { recursive: true })
  const target = join(root, `explicit-fixture-test-${randomUUID()}`)
  return target
}

function open(path: string) {
  if (!existsSync(path)) throw new Error("fixture_database_missing")
  const native = new NativeDatabase(path)
  const db = createDatabase({
    name: "sqlite",
    dialect: "sqlite",
    getInstance: () => native,
    exec: (sql: string) => native.exec(sql),
    prepare: (sql: string) => {
      const st = native.prepare(sql)
      return {
        all: async (...params: Array<string | number | boolean | null | undefined>) => st.all(...params),
        get: async (...params: Array<string | number | boolean | null | undefined>) => st.get(...params),
        run: async (...params: Array<string | number | boolean | null | undefined>) => {
          const result = st.run(...params)
          return { success: result.changes > 0, changes: result.changes, lastInsertRowid: result.lastInsertRowid }
        },
      }
    },
    dispose: () => native.close(),
  } as never)
  cleanup.push(() => native.close())
  return { db, native }
}

type Fixture = Awaited<ReturnType<typeof seedExplicitAnalysisFixture>>
function makePlan(fixture: Fixture): ExplicitAnalysisPlan {
  const descriptor = (step: ExplicitAnalysisRequestDescriptor["step"], index: number, key: string, currency = "USD"): ExplicitAnalysisRequestDescriptor => ({
    step,
    attemptIndex: index,
    providerId: fixture.providerId,
    providerSecretRef: "fixture-only",
    baseUrl: "https://fixture-explicit.invalid/v1",
    modelId: fixture.modelId,
    modelName: "synthetic-fixture-chat-v1",
    currency,
    promptHash: "fixture-prompt-hash",
    contentScope: "full_text",
    evidenceFingerprint: "fixture-evidence-hash",
    maxInputTokens: 1000,
    maxOutputTokens: 256,
    estimatedCost: 0.5,
    capability: step === "prefilter" ? "intel_prefilter" : "intel_extract",
    purpose: `fixture-${step}`,
    attemptTag: "0",
    identity: { step, index, requestFingerprint: `fixture-request-${key}` },
    logicalKey: key,
  })
  return {
    contract: "shipping-explicit-analysis-v1",
    fingerprint: "fixture-plan-fingerprint",
    requestFingerprint: "fixture-request-fingerprint",
    itemId: fixture.itemId,
    versionId: fixture.versionId,
    contentHash: fixture.contentHash,
    sourceId: "intel:fixture-news",
    catalogId: "FIXTURE-NEWS",
    readableScope: "full_text",
    readableHash: "fixture-readable-hash",
    bindingFingerprint: "fixture-binding-hash",
    limits: { maxInputTokens: 1000, prefilterMaxTokens: 256, extractMaxTokens: 2048, severityMaxTokens: 256, maxExtractBytes: 8192, maxEstimatedCost: 3, timeoutMs: 1000, maxResponseBytes: 256 * 1024 },
    requests: [descriptor("prefilter", 1, "fixture-key-prefilter"), descriptor("extract", 1, "fixture-key-extract"), descriptor("severity", 1, "fixture-key-score1"), descriptor("severity", 2, "fixture-key-score2")],
    currency: "USD",
    worstCaseCost: 2,
    maximumRequests: 5,
    httpPolicy: { maxResponseBytes: 256 * 1024, timeoutMs: 1000, modelRule: "exact", redirect: "error" },
  }
}

function addReceipt(native: InstanceType<typeof NativeDatabase>, plan: ExplicitAnalysisPlan, descriptor: ExplicitAnalysisRequestDescriptor, options: {
  runId?: string
  id: string
  status?: "received" | "failed" | "unknown"
  actual?: number
  currency?: string
  malformedSummary?: boolean
}) {
  const status = options.status ?? "received"
  const currency = options.currency ?? "USD"
  const summary = options.malformedSummary
    ? "not-json"
    : JSON.stringify({
        kind: "intel_analyze",
        itemId: plan.itemId,
        versionId: plan.versionId,
        contentHash: plan.contentHash,
        planFingerprint: plan.fingerprint,
        requestFingerprint: descriptor.identity.requestFingerprint,
        requestIdentity: descriptor.identity,
        runId: options.runId,
        step: descriptor.step,
        attemptIndex: descriptor.attemptIndex,
        providerId: descriptor.providerId,
        modelId: descriptor.modelId,
      })
  native.prepare(`INSERT INTO paid_receipt (id, logical_key, provider_id, capability, model, purpose, status,
    request, estimated_cost, actual_cost, currency, cost_basis, attempts, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`)
    .run(options.id, descriptor.logicalKey, descriptor.providerId, descriptor.capability, descriptor.modelName, descriptor.purpose, status, summary, 0.5, options.actual ?? null, currency, options.actual === undefined ? null : "actual", "2099-01-01T00:00:00Z", "2099-01-01T00:00:00Z")
  native.prepare(`INSERT INTO paid_receipt_attempt (id, receipt_id, attempt, provider_id, capability, model,
    status, estimated_cost, actual_cost, currency, cost_basis, usage_recorded, started_at)
    VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`)
    .run(`${options.id}-attempt`, options.id, descriptor.providerId, descriptor.capability, descriptor.modelName, status, 0.5, options.actual ?? null, currency, options.actual === undefined ? null : "actual", EXPLICIT_FIXTURE_NOW)
}

describe("explicit authored fixture environment", () => {
  it("persists only authored information, dummy secrets and separate pinned evidence/review, then reopens", async () => {
    const seeded = await seedExplicitAnalysisFixture(directory())
    const marker = JSON.parse(readFileSync(join(seeded.directory, "fixture.json"), "utf8"))
    const bundleBytes = readFileSync(seeded.bundlePath)
    const reviewBytes = readFileSync(seeded.reviewPath)
    const digest = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex")
    expect(marker).toMatchObject({ fixture: true, scenario: "normal", bundleSha256: digest(bundleBytes), reviewSha256: digest(reviewBytes) })
    const bundle = JSON.parse(bundleBytes.toString("utf8"))
    const review = JSON.parse(reviewBytes.toString("utf8"))
    expect(bundle).not.toHaveProperty("approved")
    expect(bundle).not.toHaveProperty("permitted")
    expect(review).toMatchObject({ reviewedFile: "evidence.json", reviewedSha256: marker.bundleSha256, reviewBasis: "authored_synthetic_fixture_for_offline_acceptance" })
    const { db, native } = open(seeded.databasePath)
    const intel = new IntelRepository(db)
    const read = await readIntelMaterial(intel, seeded.itemId, seeded.versionId)
    expect(read.ok).toBe(true)
    if (!read.ok) throw new Error(read.code)
    expect(read.material).toMatchObject({ source: { catalogId: "FIXTURE-NEWS" }, contentScope: "full_text" })
    expect(read.material.title).toContain("原创合成")
    expect(read.material.bodyText).toContain("不是现实中的法律")
    expect(native.prepare("SELECT COUNT(*) AS n FROM intel_source WHERE enabled <> 0").get()).toEqual({ n: 0 })
    expect(native.prepare("SELECT COUNT(*) AS n FROM intel_item WHERE source_id <> 'intel:fixture-news'").get()).toEqual({ n: 0 })
    expect(native.prepare("SELECT COUNT(*) AS n FROM paid_receipt").get()).toEqual({ n: 0 })
    const registry = new LlmRegistryRepository(db)
    const provider = await registry.getProvider(seeded.providerId)
    const model = await registry.getModel(seeded.modelId)
    expect(provider?.baseUrl).toBe("https://fixture-explicit.invalid/v1")
    expect(await new FileSecretStore({ path: seeded.secretPath, environment: {} }).get(provider!.secretRef)).toBe("synthetic-offline-key-never-a-real-credential")
    const request = {
      itemId: seeded.itemId,
      versionId: seeded.versionId,
      contentHash: seeded.contentHash,
      step: "prefilter" as const,
      readableScope: "full_text" as const,
      service: { providerId: provider!.id, baseUrl: provider!.baseUrl, modelId: model!.id, modelName: model!.modelName },
    }
    const authorizer = createExplicitEvidenceAuthorizer({ mode: "fixture", ...seeded, intelRepo: intel, now: () => new Date(EXPLICIT_FIXTURE_NOW) })
    expect(await authorizer(request)).toMatchObject({ ok: true, allowedScope: "full_text" })
    expect(await createExplicitEvidenceAuthorizer({ mode: "real", ...seeded, intelRepo: intel })(request)).toMatchObject({ ok: false, code: "real_evidence_admission_pending" })
  })

  it("refuses existing directories without replacing their completed marker", async () => {
    const target = directory()
    const seeded = await seedExplicitAnalysisFixture(target, { scenario: "unknown" })
    const before = readFileSync(join(target, "fixture.json"))
    await expect(seedExplicitAnalysisFixture(target)).rejects.toMatchObject({ code: "EEXIST" })
    expect(readFileSync(join(target, "fixture.json"))).toEqual(before)
    expect(seeded.scenario).toBe("unknown")
  })

  it("refuses unsupported scenarios before creating an environment", async () => {
    const target = directory()
    await expect(seedExplicitAnalysisFixture(target, { scenario: "real" as never })).rejects.toThrow("fixture_scenario_invalid")
    expect(existsSync(target)).toBe(false)
  })
})

describe("explicit exact execution readback", () => {
  it("reconciles current, historical, unknown and crash receipts by registered keys, with query-only reads", async () => {
    const seeded = await seedExplicitAnalysisFixture(directory())
    const { db, native } = open(seeded.databasePath)
    const plan = makePlan(seeded)
    const executionId = "fixture-execution-current"
    addReceipt(native, plan, plan.requests[0]!, { id: "receipt-current", runId: executionId, actual: 0.25 })
    addReceipt(native, plan, plan.requests[1]!, { id: "receipt-prior", runId: "old-execution", actual: 0.75 })
    addReceipt(native, plan, plan.requests[2]!, { id: "receipt-crash", runId: executionId, status: "unknown", currency: "CNY" })
    addReceipt(native, plan, plan.requests[3]!, { id: "receipt-unattributed", malformedSummary: true, status: "unknown" })
    const repo = new IntelAnalysisRepository(db)
    const saved = await repo.insert({
      itemId: seeded.itemId,
      versionId: seeded.versionId,
      contentHash: seeded.contentHash,
      runId: executionId,
      step: "prefilter",
      status: "completed",
      output: { decision: "PASS" },
      provenance: "ai",
      basis: "fixture",
      receiptId: "receipt-current",
      createdAt: "1900-01-01T00:00:00Z",
    })
    await repo.insert({
      itemId: seeded.itemId,
      versionId: seeded.versionId,
      contentHash: seeded.contentHash,
      runId: executionId,
      step: "extract",
      status: "reused",
      output: { eventType: "trade_policy" },
      provenance: "ai",
      basis: "fixture",
      receiptId: "receipt-prior",
    })
    await repo.insert({ itemId: seeded.itemId, versionId: seeded.versionId, contentHash: "wrong-hash", runId: executionId, step: "extract", status: "completed", provenance: "ai", basis: "wrong hash" })
    await repo.insert({ itemId: seeded.itemId, versionId: seeded.versionId, contentHash: seeded.contentHash, runId: "unrelated-run", step: "extract", status: "completed", provenance: "ai", basis: "wrong run" })
    native.prepare(`INSERT INTO policy_auto_audit (id, outcome, intel_item_id, intel_version_id, content_hash, analysis_ids_json, created_at)
      VALUES ('audit-exact', 'needs_human_confirm', ?, ?, ?, ?, ?)`)
      .run(seeded.itemId, seeded.versionId, seeded.contentHash, JSON.stringify([saved.id]), EXPLICIT_FIXTURE_NOW)
    native.prepare(`INSERT INTO policy_auto_audit (id, outcome, intel_item_id, intel_version_id, content_hash, analysis_ids_json, created_at)
      VALUES ('audit-wrong', 'rejected', ?, ?, 'wrong-hash', '[]', ?)`)
      .run(seeded.itemId, seeded.versionId, EXPLICIT_FIXTURE_NOW)
    native.prepare(`INSERT INTO policy_auto_pending (id,country_code,reason,candidate_json,created_at) VALUES ('pending-exact','VN','fixture',?,?)`)
      .run(JSON.stringify({ intelItemId: seeded.itemId, intelVersionId: seeded.versionId, contentHash: seeded.contentHash, analysisIds: [saved.id] }), EXPLICIT_FIXTURE_NOW)
    native.exec("PRAGMA query_only = ON")
    const before = native.prepare("SELECT COUNT(*) AS n FROM intel_analysis").get()
    // A duplicate descriptor must not count the same receipt/attempt twice.
    plan.requests.push(plan.requests[0]!)
    const result = await readExplicitAnalysisResult({ db, plan, executionId })
    expect(result.analyses).toHaveLength(2)
    expect(result.receipts).toHaveLength(4)
    expect(result.receipts.find(r => r.id === "receipt-crash")).toMatchObject({ ownership: "current_execution", analysisMissing: true, actualCost: null })
    expect(result.receipts.find(r => r.id === "receipt-prior")).toMatchObject({ ownership: "historical_reuse", analysisMissing: false })
    expect(result.costs.currentExecution).toEqual([
      expect.objectContaining({ currency: "CNY", attemptCount: 1, estimatedCost: 0.5, knownActualCost: null, completeActualCost: null, unknownOutcomeCount: 1, reservedEstimatedCost: 0.5, bookedEstimatedCost: null }),
      expect.objectContaining({ currency: "USD", attemptCount: 1, estimatedCost: 0.5, knownActualCost: 0.25, completeActualCost: 0.25 }),
    ])
    expect(result.costs.historicalReuse).toEqual([expect.objectContaining({ currency: "USD", knownActualCost: 0.75 })])
    expect(result.costs.unattributed).toEqual([expect.objectContaining({ currency: "USD", knownActualCost: null, unknownOutcomeCount: 1 })])
    expect(result.policy.audits).toEqual([expect.objectContaining({ id: "audit-exact", belongsToExecution: true })])
    expect(result.policy.pending).toEqual([expect.objectContaining({ id: "pending-exact", belongsToExecution: true })])
    expect(native.prepare("SELECT COUNT(*) AS n FROM intel_analysis").get()).toEqual(before)
  })

  it("keeps missing actual cost null for proven rejection and propagates storage failure", async () => {
    const seeded = await seedExplicitAnalysisFixture(directory())
    const { db, native } = open(seeded.databasePath)
    const plan = makePlan(seeded)
    addReceipt(native, plan, plan.requests[0]!, { id: "receipt-rejected", runId: "run-rejected", status: "failed" })
    const result = await readExplicitAnalysisResult({ db, plan, executionId: "run-rejected" })
    expect(result.costs.currentExecution).toEqual([expect.objectContaining({ plannedEstimatedCost: 0.5, estimatedCost: 0, bookedEstimatedCost: null, knownActualCost: null, completeActualCost: null, provenUnbilledCount: 1 })])
    expect(result.missingRequestKeys).toHaveLength(3)
    const failingDb = { prepare() {
      throw new Error("storage failed")
    } } as unknown as typeof db
    await expect(readExplicitAnalysisResult({ db: failingDb, plan, executionId: "run-rejected" })).rejects.toThrow("storage failed")
  })

  it("retains paid usage when the received response failed business validation", async () => {
    const seeded = await seedExplicitAnalysisFixture(directory())
    const { db, native } = open(seeded.databasePath)
    const plan = makePlan(seeded)
    addReceipt(native, plan, plan.requests[0]!, { id: "receipt-bad-output", runId: "run-bad-output" })
    native.prepare("UPDATE paid_receipt SET status='failed', error='invalid business output' WHERE id='receipt-bad-output'").run()
    native.prepare("UPDATE paid_receipt_attempt SET cost_basis='estimated' WHERE receipt_id='receipt-bad-output'").run()
    const result = await readExplicitAnalysisResult({ db, plan, executionId: "run-bad-output" })
    expect(result.receipts[0]).toMatchObject({ status: "failed", actualCost: null, analysisMissing: true })
    expect(result.costs.currentExecution).toEqual([expect.objectContaining({
      estimatedCost: 0.5,
      bookedEstimatedCost: 0.5,
      knownActualCost: null,
      completeActualCost: null,
      provenUnbilledCount: 0,
      unknownOutcomeCount: 0,
    })])
  })

  it.each(["same-execution", "new-execution"] as const)("preserves request fee ownership after budget/timeout-only replanning with %s", async (kind) => {
    const seeded = await seedExplicitAnalysisFixture(directory())
    const { db, native } = open(seeded.databasePath)
    const original = makePlan(seeded)
    addReceipt(native, original, original.requests[0]!, { id: "receipt-before-replan", runId: "original-execution", actual: 0.25 })
    const replan: ExplicitAnalysisPlan = {
      ...original,
      fingerprint: "new-plan-with-different-budget-and-timeout",
      limits: { ...original.limits, maxEstimatedCost: 2.5, timeoutMs: 3000 },
    }
    const result = await readExplicitAnalysisResult({ db, plan: replan, executionId: kind === "same-execution" ? "original-execution" : "reused-execution" })
    const ownership = kind === "same-execution" ? "current_execution" : "historical_reuse"
    expect(result.receipts[0]).toMatchObject({
      ownership,
      requestIdentityMatches: true,
      originatingPlanFingerprint: original.fingerprint,
      originatingExecutionId: "original-execution",
    })
    expect(result.costs.unattributed).toEqual([])
    const costs = kind === "same-execution" ? result.costs.currentExecution : result.costs.historicalReuse
    expect(costs).toEqual([expect.objectContaining({ currency: "USD", knownActualCost: 0.25, attemptCount: 1 })])
  })
})
