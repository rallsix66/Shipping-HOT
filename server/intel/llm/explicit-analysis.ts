/** Explicit local execution planning. No HTTP route, source fetch, migration, or grant store. */
import type { Database } from "db0"
import type { AnalyzePipelineInput } from "#/intel/llm/analyze-pipeline"
import { type OfflineAnalyzePolicyResult, runOfflineAnalyzeThenPolicy } from "#/intel/llm/offline-analyze-policy"
import { readIntelMaterial } from "#/intel/material-read"
import { readClipAudit } from "#/intel/manual-license"
import { admitModelPayload } from "#/intel/llm/model-payload-gate"
import { estimateTokenCost, resolveStepBinding } from "#/intel/llm/registry"
import { aggregatePaidMonthSpend } from "#/intel/llm/budget-aggregate"
import { logicalKeyFor } from "#/intel/llm/receipts"
import { decidePaidBudget } from "#/services/paid-budget"
import { type PaidClaimBudgetConfig, createPaidClaimBudgetResolver } from "#/services/shared-llm-budget-settings"
import { EXTRACT_PROMPT, PREFILTER_PROMPT, SEVERITY_SCORE_PROMPT, buildExtractUserMessage, buildPrefilterUserMessage, buildSeverityUserMessage } from "#/intel/industry/prompts"
import {
  type AnalyzeStepAuthorizer,
  DEFAULT_EXPLICIT_ANALYSIS_LIMITS,
  type ExplicitAnalysisLimits,
  type ExplicitAnalysisPlan,
  type ExplicitAnalysisRequestDescriptor,
  contractHash,
  estimateChatInputTokens,
  explicitAnalysisThinking,
  materialReadableHash,
  narrowContentScope,
  scopedMaterialPayload,
} from "#/intel/llm/explicit-analysis-contract"

export type * from "#/intel/llm/explicit-analysis-contract"

export interface PrepareExplicitAnalysisInput {
  db: Database
  intelRepo: AnalyzePipelineInput["intelRepo"]
  itemId: string
  versionId: string
  authorize: AnalyzeStepAuthorizer
  limits?: Partial<ExplicitAnalysisLimits>
  resolveClaimConfig?: (db: Database) => Promise<PaidClaimBudgetConfig>
  now?: () => Date
}

export interface ExplicitAnalysisDenied {
  ok: false
  code: string
  reason: string
}
export type PrepareExplicitAnalysisResult = { ok: true, plan: ExplicitAnalysisPlan } | ExplicitAnalysisDenied

export function explicitBindingFingerprint(prefilter: Awaited<ReturnType<typeof resolveStepBinding>>, extract: Awaited<ReturnType<typeof resolveStepBinding>>): string {
  const config = (binding: typeof prefilter) => binding.ok
    ? {
        providerId: binding.provider.id,
        baseUrl: binding.provider.baseUrl,
        apiCompat: binding.provider.apiCompat,
        secretRef: binding.provider.secretRef,
        modelId: binding.model.id,
        modelName: binding.model.modelName,
        currency: binding.model.currency,
        unitPriceIn: binding.model.unitPriceIn,
        unitPriceOut: binding.model.unitPriceOut,
      }
    : { error: binding.code }
  return contractHash({ prefilter: config(prefilter), extract: config(extract) })
}

/** Read-only monthly availability check; paidRequest remains the atomic per-request authority. */
async function assertPlanBudget(input: PrepareExplicitAnalysisInput, currency: string, nextEstimate: number): Promise<void> {
  const claim = await (input.resolveClaimConfig ?? createPaidClaimBudgetResolver({ mode: "registry" }))(input.db)
  if (claim.enabled === false) throw new Error("paid_capability_disabled")
  if (claim.sharedBudget.currency !== currency) throw new Error("budget_currency_mismatch")
  const now = input.now ? input.now() : new Date()
  const spend = await aggregatePaidMonthSpend(input.db, { currency, capabilities: claim.sharedBudget.capabilities }, now)
  const code = decidePaidBudget(claim.sharedBudget.monthlyBudget, spend.total, nextEstimate)
  if (code) throw new Error(code)
  if (claim.monthlyBudget !== undefined) {
    const sub = decidePaidBudget(claim.monthlyBudget, spend.total, nextEstimate)
    if (sub) throw new Error(sub)
  }
}

export async function prepareExplicitAnalysis(input: PrepareExplicitAnalysisInput): Promise<PrepareExplicitAnalysisResult> {
  try {
    const limits = { ...DEFAULT_EXPLICIT_ANALYSIS_LIMITS, ...input.limits }
    for (const [key, value] of Object.entries(limits)) {
      if (!Number.isFinite(value) || value <= 0 || (key !== "maxEstimatedCost" && !Number.isInteger(value))) {
        return { ok: false, code: "invalid_limits", reason: `${key} must be explicitly positive and bounded` }
      }
    }
    if (limits.maxInputTokens > 1_000_000 || limits.maxExtractBytes > 65_536 || limits.timeoutMs > 120_000
      || limits.maxResponseBytes > 4 * 1024 * 1024
      || [limits.prefilterMaxTokens, limits.extractMaxTokens, limits.severityMaxTokens].some(n => n > 8192)) {
      return { ok: false, code: "invalid_limits", reason: "execution limits exceed local contract bounds" }
    }
    const read = await readIntelMaterial(input.intelRepo, input.itemId, input.versionId)
    if (!read.ok) return { ok: false, code: read.code, reason: "exact material unavailable" }
    const material = read.material
    // These sources already have a deterministic operational warning path; they never enter this chain.
    if (["TH-W01", "ID-W01"].includes(material.source.catalogId)) {
      return { ok: false, code: "official_warning_no_llm", reason: "official warnings use their existing deterministic path" }
    }
    const prefilter = await resolveStepBinding(input.db, "prefilter")
    const extract = await resolveStepBinding(input.db, "extract")
    if (!prefilter.ok || !extract.ok) return { ok: false, code: "binding_missing", reason: "prefilter and extract bindings are required" }
    if (prefilter.model.currency !== extract.model.currency) return { ok: false, code: "budget_currency_mismatch", reason: "one execution cannot mix currencies" }
    const ref = { itemId: material.itemId, versionId: material.version.id, contentHash: material.version.contentHash }
    const manual = await input.intelRepo.getManualVersionAction(material.source.id, material.itemId, material.version.id)
    const clipGate = admitModelPayload({ clipAudit: readClipAudit(manual), license: { ...ref, permitted: true }, materialRef: ref })
    if (!clipGate.allow) return { ok: false, code: clipGate.code, reason: clipGate.reason }

    const specs = [
      { step: "prefilter", attemptIndex: 1, binding: prefilter, prompt: PREFILTER_PROMPT, maxTokens: limits.prefilterMaxTokens, capability: "intel_prefilter", purpose: "intel_prefilter", attemptTag: "prefilter-1" },
      { step: "extract", attemptIndex: 1, binding: extract, prompt: EXTRACT_PROMPT, maxTokens: limits.extractMaxTokens, capability: "intel_extract", purpose: "intel_extract", attemptTag: "extract-1" },
      { step: "severity", attemptIndex: 1, binding: extract, prompt: SEVERITY_SCORE_PROMPT, maxTokens: limits.severityMaxTokens, capability: "intel_extract", purpose: "intel_severity_score", attemptTag: "severity-1" },
      { step: "severity", attemptIndex: 2, binding: extract, prompt: SEVERITY_SCORE_PROMPT, maxTokens: limits.severityMaxTokens, capability: "intel_extract", purpose: "intel_severity_score", attemptTag: "severity-2" },
      { step: "severity_tiebreak", attemptIndex: 3, binding: extract, prompt: SEVERITY_SCORE_PROMPT, maxTokens: limits.severityMaxTokens, capability: "intel_extract", purpose: "intel_severity_score", attemptTag: "severity-3" },
    ] as const
    const authorizations = []
    let chainScope = material.contentScope
    for (const spec of specs) {
      const service = { providerId: spec.binding.provider.id, baseUrl: spec.binding.provider.baseUrl, modelId: spec.binding.model.id, modelName: spec.binding.model.modelName }
      const auth = await input.authorize({ ...ref, step: spec.step, service, readableScope: material.contentScope })
      if (!auth.ok) return { ok: false, code: auth.code, reason: `qualification failed for ${spec.step}` }
      if (!auth.evidenceFingerprint?.trim()) return { ok: false, code: "evidence_missing", reason: "authorization must carry its verified evidence fingerprint" }
      authorizations.push(auth)
      chainScope = narrowContentScope(chainScope, auth.allowedScope)
    }
    const requests: ExplicitAnalysisRequestDescriptor[] = []
    for (const [index, spec] of specs.entries()) {
      const service = { providerId: spec.binding.provider.id, baseUrl: spec.binding.provider.baseUrl, modelId: spec.binding.model.id, modelName: spec.binding.model.modelName }
      const auth = authorizations[index]!
      // Derived extraction fields also enter scoring prompts. A single least-privilege chain scope
      // prevents a full-text extraction from leaking into an excerpt-only scoring permission.
      const contentScope = chainScope
      const payload = scopedMaterialPayload(material, contentScope)
      const user = spec.step === "prefilter"
        ? buildPrefilterUserMessage({ ...payload, contentMissing: !payload.bodyText })
        : spec.step === "extract"
          ? buildExtractUserMessage(payload)
          : buildSeverityUserMessage({ ...payload, extract: null, attemptIndex: spec.attemptIndex })
      // Extraction JSON is independently limited in bytes. Sixfold expansion bounds JSON escaping
      // of any accepted derived object, with room for normalized fixed schema keys.
      const derivedBound = spec.step.startsWith("severity") ? limits.maxExtractBytes * 6 + 4096 : 0
      const thinking = explicitAnalysisThinking(service.baseUrl)
      const maxInputTokens = estimateChatInputTokens(spec.prompt.text, user, service.modelName, spec.maxTokens, thinking) + derivedBound
      if (maxInputTokens > limits.maxInputTokens) return { ok: false, code: "input_limit_exceeded", reason: `${spec.step} worst input exceeds the approved limit` }
      const estimatedCost = estimateTokenCost(spec.binding.model, maxInputTokens, spec.maxTokens)
      requests.push({ ...service, providerSecretRef: spec.binding.provider.secretRef, step: spec.step, attemptIndex: spec.attemptIndex, currency: spec.binding.model.currency, promptHash: spec.prompt.hash, contentScope, evidenceFingerprint: auth.evidenceFingerprint, maxInputTokens, maxOutputTokens: spec.maxTokens, ...(thinking ? { thinking } : {}), estimatedCost, capability: spec.capability, purpose: spec.purpose, attemptTag: spec.attemptTag, identity: {}, logicalKey: "" })
    }
    const worstCaseCost = Number(requests.reduce((sum, request) => sum + request.estimatedCost, 0).toFixed(8))
    if (worstCaseCost > limits.maxEstimatedCost) return { ok: false, code: "run_budget_insufficient", reason: "five-request worst estimate exceeds the explicit execution ceiling" }
    const bindingFingerprint = explicitBindingFingerprint(prefilter, extract)
    // Only transmitted request semantics determine a paid logical identity. Prices/currency,
    // authorization, estimates, deadlines and execution ids remain plan/audit metadata.
    // Each scoring slot depends on the stable extraction request (and its persisted response),
    // so all five identities can be registered before the first request without a fresh nonce.
    const payload = scopedMaterialPayload(material, chainScope)
    const semantics = requests.map(request => ({
      contract: "shipping-explicit-analysis-request-v1",
      ...ref,
      payload,
      baseUrl: request.baseUrl,
      modelName: request.modelName,
      promptHash: request.promptHash,
      temperature: 0,
      ...(request.thinking ? { thinking: request.thinking } : {}),
      maxOutputTokens: request.maxOutputTokens,
      step: request.step,
      attemptIndex: request.attemptIndex,
    }))
    const extractRequestFingerprint = contractHash(semantics[1])
    for (const [index, request] of requests.entries()) {
      const requestFingerprint = contractHash({ ...semantics[index], ...(request.step.startsWith("severity") ? { extractRequestFingerprint } : {}) })
      request.identity = { contract: "shipping-explicit-analysis-request-v1", requestFingerprint, step: request.step, attemptIndex: request.attemptIndex }
      request.logicalKey = logicalKeyFor({ providerId: request.providerSecretRef, model: request.modelName, capability: request.capability, purpose: request.purpose, identity: request.identity, attemptTag: request.attemptTag, estimatedCost: request.estimatedCost })
    }
    const requestFingerprint = contractHash(requests.map(request => request.identity))
    const planCore = {
      contract: "shipping-explicit-analysis-v1" as const,
      ...ref,
      sourceId: material.source.id,
      catalogId: material.source.catalogId,
      readableScope: material.contentScope,
      readableHash: materialReadableHash(material),
      bindingFingerprint,
      requestFingerprint,
      limits,
      requests,
      currency: prefilter.model.currency,
      worstCaseCost,
      maximumRequests: 5 as const,
      httpPolicy: { maxResponseBytes: limits.maxResponseBytes, timeoutMs: limits.timeoutMs, modelRule: "exact" as const, redirect: "error" as const },
    }
    const fingerprint = contractHash(planCore)
    await assertPlanBudget(input, planCore.currency, worstCaseCost)
    return { ok: true, plan: { ...planCore, fingerprint } }
  } catch (error) {
    return { ok: false, code: "plan_denied", reason: error instanceof Error ? error.message : "planning failed" }
  }
}

export interface ExecuteExplicitAnalysisInput extends Omit<AnalyzePipelineInput, "modelUseLicense" | "explicit" | "runId" | "itemId" | "versionId"> {
  plan: ExplicitAnalysisPlan
  authorize: AnalyzeStepAuthorizer
  runId: string
  enablePolicyAuto?: boolean
  isFixture: boolean
  beforeRequest?: (request: ExplicitAnalysisRequestDescriptor) => Promise<void>
}

export async function executeExplicitAnalysis(input: ExecuteExplicitAnalysisInput): Promise<OfflineAnalyzePolicyResult | ExplicitAnalysisDenied> {
  if (input.signal?.aborted) return { ok: false, code: "execution_cancelled", reason: "execution cancelled before any paid claim" }
  if (!/^[\w:.-]{1,160}$/.test(input.runId)) return { ok: false, code: "invalid_run_id", reason: "a persistent execution runId is required" }
  const prepared = await prepareExplicitAnalysis({ ...input, itemId: input.plan.itemId, versionId: input.plan.versionId, limits: input.plan.limits })
  if (!prepared.ok) return prepared
  if (prepared.plan.fingerprint !== input.plan.fingerprint
    || contractHash(prepared.plan) !== contractHash(input.plan)) {
    return { ok: false, code: "plan_changed", reason: "material, evidence, model, prompt or execution limits changed; re-plan is required" }
  }
  // No runtime/grant side effect: admission has already been independently resolved by the injected
  // trusted authority. The production adapter for this slice always denies real admission.
  return await runOfflineAnalyzeThenPolicy({
    ...input,
    itemId: input.plan.itemId,
    versionId: input.plan.versionId,
    runId: input.runId,
    modelUseLicense: { itemId: input.plan.itemId, versionId: input.plan.versionId, contentHash: input.plan.contentHash, permitted: true },
    explicit: { plan: input.plan, authorize: input.authorize, beforeRequest: input.beforeRequest },
    timeoutMs: input.plan.limits.timeoutMs,
    enablePolicyAuto: input.enablePolicyAuto === true,
    isFixture: input.isFixture,
  })
}
