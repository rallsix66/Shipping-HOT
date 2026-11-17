/** Query-only reconciliation by pre-registered request keys, including receipt-before-analysis crashes. */
import type { Database } from "db0"
import { IntelAnalysisRepository } from "#/database/intel-analysis"
import { IntelRepository } from "#/database/intel"
import { readIntelMaterial } from "#/intel/material-read"
import type { ExplicitAnalysisPlan, ExplicitAnalysisRequestDescriptor } from "#/intel/llm/explicit-analysis-contract"
import { stableJson } from "#/intel/llm/receipts"

type Row = Record<string, unknown>
export type ReceiptOwnership = "current_execution" | "historical_reuse" | "unattributed"

export interface ExplicitAttemptView {
  id: string
  attempt: number
  status: string
  providerId: string
  capability: string
  modelName: string | null
  requestId: string | null
  usage: unknown
  estimatedCost: number | null
  /** Only a provider returned amount with cost_basis=actual; never substituted with zero. */
  actualCost: number | null
  currency: string | null
  costBasis: "actual" | "estimated" | null
  error: string | null
  usageRecorded: boolean
  startedAt: string | null
  finishedAt: string | null
}

export interface ExplicitReceiptView {
  id: string
  logicalKey: string
  step: string
  attemptIndex: number
  ownership: ReceiptOwnership
  originatingExecutionId: string | null
  originatingPlanFingerprint: string | null
  requestIdentityMatches: boolean
  status: string
  providerId: string
  modelId: string
  modelName: string | null
  promptHash: string
  contentScope: string
  evidenceFingerprint: string
  requestId: string | null
  usage: unknown
  /** Pinned plan prediction, kept separate from paid/reserved attempt accounting. */
  plannedEstimatedCost: number
  estimatedCost: number | null
  actualCost: number | null
  currency: string | null
  costBasis: "actual" | "estimated" | null
  error: string | null
  analysisIds: string[]
  /** Receipt is accounted for even when its business analysis was never persisted. */
  analysisMissing: boolean
  attempts: ExplicitAttemptView[]
}

export interface ExplicitCurrencyCosts {
  currency: string | null
  receiptCount: number
  attemptCount: number
  plannedEstimatedCost: number
  bookedEstimatedCost: number | null
  reservedEstimatedCost: number | null
  estimatedCost: number | null
  knownActualCost: number | null
  /** Null unless every attempt has an actual provider billed amount. */
  completeActualCost: number | null
  actualAmountCount: number
  actualAmountMissingCount: number
  unknownOutcomeCount: number
  provenUnbilledCount: number
}

function text(value: unknown): string | null {
  return value == null ? null : String(value)
}

function nonnegative(value: unknown): number | null {
  if (value == null) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function json(value: unknown): unknown {
  if (typeof value !== "string") return null
  try {
    return JSON.parse(value) as unknown
  } catch {
    return null
  }
}

function object(value: unknown): Row | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Row : null
}

function stringIds(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []
}

function costBasis(value: unknown): "actual" | "estimated" | null {
  return value === "actual" || value === "estimated" ? value : null
}

function actualCost(row: Row): number | null {
  return row.cost_basis === "actual" ? nonnegative(row.actual_cost) : null
}

function mapAttempt(row: Row, receiptCurrency: string | null): ExplicitAttemptView {
  return {
    id: String(row.id),
    attempt: Number(row.attempt),
    status: String(row.status),
    providerId: String(row.provider_id),
    capability: String(row.capability),
    modelName: text(row.model),
    requestId: text(row.request_id),
    usage: json(row.usage),
    estimatedCost: nonnegative(row.estimated_cost),
    actualCost: actualCost(row),
    currency: text(row.currency) ?? receiptCurrency,
    costBasis: costBasis(row.cost_basis),
    error: text(row.error),
    usageRecorded: row.usage_recorded === 1,
    startedAt: text(row.started_at),
    finishedAt: text(row.finished_at),
  }
}

function identityMatches(summary: Row | null, plan: ExplicitAnalysisPlan, descriptor: ExplicitAnalysisRequestDescriptor): boolean {
  return summary !== null
    && summary.kind === "intel_analyze"
    && summary.itemId === plan.itemId
    && summary.versionId === plan.versionId
    && summary.contentHash === plan.contentHash
    && typeof descriptor.identity.requestFingerprint === "string"
    && summary.requestFingerprint === descriptor.identity.requestFingerprint
    && stableJson(summary.requestIdentity) === stableJson(descriptor.identity)
    && summary.step === descriptor.step
    && summary.attemptIndex === descriptor.attemptIndex
    && summary.providerId === descriptor.providerId
    && summary.modelId === descriptor.modelId
}

function sumCosts(receipts: ExplicitReceiptView[], ownership: ReceiptOwnership): ExplicitCurrencyCosts[] {
  const byCurrency = new Map<string | null, { receipts: Map<string, number>, attempts: ExplicitAttemptView[] }>()
  const seenAttempts = new Set<string>()
  for (const receipt of receipts.filter(row => row.ownership === ownership)) {
    // A receipt without an attempt still appears with unknown costs, rather than vanishing as zero spend.
    if (!receipt.attempts.length) {
      const entry = byCurrency.get(receipt.currency) ?? { receipts: new Map<string, number>(), attempts: [] }
      entry.receipts.set(receipt.id, receipt.plannedEstimatedCost)
      byCurrency.set(receipt.currency, entry)
    }
    for (const attempt of receipt.attempts) {
      if (seenAttempts.has(attempt.id)) continue
      seenAttempts.add(attempt.id)
      const entry = byCurrency.get(attempt.currency) ?? { receipts: new Map<string, number>(), attempts: [] }
      entry.receipts.set(receipt.id, receipt.plannedEstimatedCost)
      entry.attempts.push(attempt)
      byCurrency.set(attempt.currency, entry)
    }
  }
  const rounded = (value: number) => Number(value.toFixed(8))
  const sumKnown = (values: Array<number | null>) => values.length && values.every(n => n !== null)
    ? rounded(values.reduce<number>((total, n) => total + n!, 0))
    : null
  return [...byCurrency.entries()].map(([currency, entry]) => {
    const actual = entry.attempts.filter(a => a.actualCost !== null)
    const estimated = entry.attempts.map(a => a.status === "failed" ? 0 : a.estimatedCost)
    const knownActual = actual.length ? rounded(actual.reduce((total, a) => total + a.actualCost!, 0)) : null
    return {
      currency,
      receiptCount: entry.receipts.size,
      attemptCount: entry.attempts.length,
      plannedEstimatedCost: rounded([...entry.receipts.values()].reduce((total, value) => total + value, 0)),
      bookedEstimatedCost: sumKnown(entry.attempts.filter(a => a.status === "received" && a.usageRecorded).map(a => a.estimatedCost)),
      reservedEstimatedCost: sumKnown(entry.attempts.filter(a => a.status === "pending" || a.status === "unknown").map(a => a.estimatedCost)),
      estimatedCost: sumKnown(estimated),
      knownActualCost: knownActual,
      completeActualCost: actual.length && actual.length === entry.attempts.length ? knownActual : null,
      actualAmountCount: actual.length,
      actualAmountMissingCount: entry.attempts.length - actual.length,
      unknownOutcomeCount: entry.attempts.filter(a => a.status === "pending" || a.status === "unknown").length,
      provenUnbilledCount: entry.attempts.filter(a => a.status === "failed").length,
    }
  }).sort((a, b) => (a.currency ?? "").localeCompare(b.currency ?? ""))
}

/** No initialization, migrations, recovery, Provider or writes. Database errors propagate; they are never zero cost. */
export async function readExplicitAnalysisResult(input: { db: Database, plan: ExplicitAnalysisPlan, executionId: string }) {
  const { db, plan, executionId } = input
  if (typeof executionId !== "string" || !/^[\w:.-]{1,160}$/.test(executionId)) throw new Error("execution_id_invalid")
  const materialRead = await readIntelMaterial(new IntelRepository(db), plan.itemId, plan.versionId)
  const material = materialRead.ok && materialRead.material.version.contentHash === plan.contentHash
    ? materialRead.material
    : null
  const allExact = (await new IntelAnalysisRepository(db).listForVersion(plan.itemId, plan.versionId))
    .filter(row => row.itemId === plan.itemId && row.versionId === plan.versionId && row.contentHash === plan.contentHash)
  const analyses = allExact.filter(row => row.runId === executionId)
  const currentIds = new Set(analyses.map(row => row.id))
  const receipts: ExplicitReceiptView[] = []
  const missingRequestKeys: string[] = []
  const seenReceiptIds = new Set<string>()
  for (const descriptor of plan.requests) {
    const row = await db.prepare("SELECT * FROM paid_receipt WHERE logical_key = ?").get(descriptor.logicalKey) as Row | undefined
    if (!row) {
      missingRequestKeys.push(descriptor.logicalKey)
      continue
    }
    if (seenReceiptIds.has(String(row.id))) continue
    seenReceiptIds.add(String(row.id))
    const summary = object(json(row.request))
    const matched = identityMatches(summary, plan, descriptor)
    const originatingExecutionId = matched ? text(summary?.runId) : null
    const ownership: ReceiptOwnership = !originatingExecutionId ? "unattributed" : originatingExecutionId === executionId ? "current_execution" : "historical_reuse"
    const linked = analyses.filter(analysis => analysis.receiptId === row.id).map(analysis => analysis.id)
    const currency = text(row.currency)
    const attempts = await db.prepare("SELECT * FROM paid_receipt_attempt WHERE receipt_id = ? ORDER BY attempt, id").all(String(row.id)) as Row[]
    receipts.push({
      id: String(row.id),
      logicalKey: String(row.logical_key),
      step: descriptor.step,
      attemptIndex: descriptor.attemptIndex,
      ownership,
      originatingExecutionId,
      originatingPlanFingerprint: text(summary?.planFingerprint),
      requestIdentityMatches: matched,
      status: String(row.status),
      providerId: String(row.provider_id),
      modelId: descriptor.modelId,
      modelName: text(row.model),
      promptHash: descriptor.promptHash,
      contentScope: descriptor.contentScope,
      evidenceFingerprint: descriptor.evidenceFingerprint,
      requestId: text(row.request_id),
      usage: json(row.usage),
      plannedEstimatedCost: descriptor.estimatedCost,
      estimatedCost: nonnegative(row.estimated_cost),
      actualCost: actualCost(row),
      currency,
      costBasis: costBasis(row.cost_basis),
      error: text(row.error),
      analysisIds: linked,
      analysisMissing: linked.length === 0,
      attempts: attempts.map(attempt => mapAttempt(attempt, currency)),
    })
  }
  const audits = await db.prepare(`SELECT * FROM policy_auto_audit
    WHERE intel_item_id = ? AND intel_version_id = ? AND content_hash = ? ORDER BY created_at, rowid`).all(plan.itemId, plan.versionId, plan.contentHash) as Row[]
  const auditViews = audits.map(row => ({
    id: String(row.id),
    policyId: text(row.policy_id),
    policyVersionId: text(row.version_id),
    outcome: String(row.outcome),
    reason: text(row.reason),
    sourceUrl: text(row.source_url),
    modelId: text(row.model_id),
    modelName: text(row.model_name),
    promptHash: text(row.prompt_hash),
    analysisIds: stringIds(json(row.analysis_ids_json)),
    detail: json(row.detail_json),
    createdAt: text(row.created_at),
    belongsToExecution: stringIds(json(row.analysis_ids_json)).some(id => currentIds.has(id)),
  }))
  const pendingRows = await db.prepare("SELECT * FROM policy_auto_pending ORDER BY created_at, id").all() as Row[]
  const pending = pendingRows.flatMap((row) => {
    const candidate = object(json(row.candidate_json))
    if (!candidate || candidate.intelItemId !== plan.itemId || candidate.intelVersionId !== plan.versionId || candidate.contentHash !== plan.contentHash) return []
    return [{
      id: String(row.id),
      status: String(row.status),
      reason: String(row.reason),
      resolvedPolicyId: text(row.resolved_policy_id),
      createdAt: text(row.created_at),
      analysisIds: stringIds(candidate.analysisIds),
      belongsToExecution: stringIds(candidate.analysisIds).some(id => currentIds.has(id)),
    }]
  })
  const policies: Row[] = []
  for (const policyId of new Set(auditViews.map(a => a.policyId).filter((id): id is string => id !== null))) {
    const row = await db.prepare(`SELECT id, category, country_code, title, document_number, publisher,
      status, source_url, source_type, current_version_id, is_fixture FROM policy_record WHERE id = ?`).get(policyId) as Row | undefined
    if (row) policies.push(row)
  }
  return {
    schema: "shipping-hot-explicit-analysis-readback-v1" as const,
    executionId,
    planFingerprint: plan.fingerprint,
    materialRef: { itemId: plan.itemId, versionId: plan.versionId, contentHash: plan.contentHash },
    material,
    materialError: material ? null : materialRead.ok ? "material_hash_mismatch" : materialRead.code,
    analyses,
    receipts,
    missingRequestKeys,
    costs: {
      currentExecution: sumCosts(receipts, "current_execution"),
      historicalReuse: sumCosts(receipts, "historical_reuse"),
      unattributed: sumCosts(receipts, "unattributed"),
    },
    policy: { audits: auditViews, pending, records: policies },
  }
}
