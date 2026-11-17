/** Single-run external approval ingress. No grant writer, importer, default approval or HTTP. */
import { readFile, realpath, stat } from "node:fs/promises"
import { dirname, isAbsolute, normalize } from "node:path"
import type { IntelRepository } from "#/database/intel"
import { readIntelMaterial } from "#/intel/material-read"
import { readClipAudit } from "#/intel/manual-license"
import { EVIDENCE_BUNDLE_SCHEMA, evidenceFileHash, modelServiceIdFor } from "#/intel/llm/explicit-evidence"
import { MODEL_USE_VERIFY_STEPS, parseStrictInstant, tryVerifyExactVersionEvidence, validateTrustedEvidenceShape } from "#/intel/llm/exact-version-evidence-verifier"
import type { TrustedModelUseEvidence } from "#/intel/llm/exact-version-evidence-verifier"
import { contractHash, narrowContentScope, scopedMaterialPayload } from "#/intel/llm/explicit-analysis-contract"
import type { AnalyzeStepAuthorizer, ExplicitAnalysisPlan } from "#/intel/llm/explicit-analysis-contract"

export const REAL_ANALYSIS_PURPOSE = "shipping_intelligence_analysis"

interface PinnedApprovalFile {
  path: string
  sha256: string
}

/** Stable main-file identity survives normal SQLite writes; a copied/replaced file does not. */
export interface RealRuntimeBinding {
  directoryRealPath: string
  databaseRealPath: string
  databaseIdentity: { dev: string, ino: string }
}

/** Populated only after an external decision has reviewed the actual source/use basis. */
export interface ReviewedRealAdmission {
  approvalId: string
  reviewedBy: string
  externalDecisionRef: string
  approvedAt: string
  /** One exact local environment, not every child of the permitted runtime root. */
  runtimeBinding: RealRuntimeBinding
  originalUseBasis: PinnedApprovalFile & { summary: string }
  originalMaterial: PinnedApprovalFile & { locator: string }
  sourceCatalogId: string
  itemId: string
  versionId: string
  contentHash: string
  /** Hash of the exact scoped {title,bodyText}, not of a whole readable body. */
  payloadHash: string
  bundleSha256: string
  evidenceId: string
  modelServiceId: string
  /** One external purpose maps to the four existing analysis steps, never four approvals. */
  purpose: typeof REAL_ANALYSIS_PURPOSE
  allowedContentScope: "excerpt" | "full_text"
  validFrom: string
  validUntil: string | null
  revokedAt: string | null
  /** Separate, explicit permission to spend on this exact execution/plan. */
  executionApproval: null | {
    executionId: string
    planFingerprint: string
    externalDecisionRef: string
    approvedAt: string
    validUntil: string
    maxEstimatedCost: number
    currency: string
    maximumRequests: 5
  }
}

/**
 * Intentionally empty: no real material or spending decision has been supplied.
 * A later reviewed change may register the single externally approved snapshot.
 * Neither the CLI manifest nor an evidence package can populate this authority.
 */
const APPROVED_REAL_ADMISSIONS: readonly ReviewedRealAdmission[] = Object.freeze([])

export function getApprovedRealAdmission(approvalId: string): ReviewedRealAdmission | null {
  return APPROVED_REAL_ADMISSIONS.find(record => record.approvalId === approvalId) ?? null
}

type ApprovalSource = (approvalId: string) => ReviewedRealAdmission | null
type MaterialRepo = Pick<IntelRepository, "getItem" | "getSource" | "getVersion" | "readVersionBlocks" | "getManualVersionAction">

export interface ReviewedRealEvidenceInput {
  approvalId: string
  bundlePath: string
  bundleSha256: string
  intelRepo: MaterialRepo
  now?: () => Date
  /** Dependency injection for authored offline tests; CLI never accepts a source from its package. */
  getApproval?: ApprovalSource
}

function nonempty(value: unknown): value is string {
  return typeof value === "string" && Boolean(value.trim())
}

function digest(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value)
}

function canonicalPath(value: unknown): value is string {
  return typeof value === "string" && isAbsolute(value) && normalize(value) === value
}

function validRuntimeBinding(binding: RealRuntimeBinding | undefined): binding is RealRuntimeBinding {
  return Boolean(binding && canonicalPath(binding.directoryRealPath) && canonicalPath(binding.databaseRealPath)
    && dirname(binding.databaseRealPath) === binding.directoryRealPath
    && /^(?:0|[1-9]\d*)$/.test(binding.databaseIdentity?.dev)
    && /^[1-9]\d*$/.test(binding.databaseIdentity?.ino))
}

/** Filesystem metadata only: never opens SQLite, reads a key, claims work or grants permission. */
export async function readRealRuntimeBinding(directory: string, databasePath: string): Promise<RealRuntimeBinding> {
  if (!isAbsolute(directory) || !isAbsolute(databasePath)) throw new Error("real_runtime_identity_unverified")
  const directoryRealPath = normalize(await realpath(directory))
  const databaseRealPath = normalize(await realpath(databasePath))
  const directoryInfo = await stat(directoryRealPath)
  const databaseInfo = await stat(databaseRealPath, { bigint: true })
  if (!directoryInfo.isDirectory() || !databaseInfo.isFile() || dirname(databaseRealPath) !== directoryRealPath
    || databaseInfo.dev < 0n || databaseInfo.ino <= 0n) {
    throw new Error("real_runtime_identity_unverified")
  }
  return { directoryRealPath, databaseRealPath, databaseIdentity: { dev: databaseInfo.dev.toString(), ino: databaseInfo.ino.toString() } }
}

/** Checked before every real plan/execute/policy-only database open, including after owner claim. */
export async function checkReviewedRealRuntime(input: { approvalId: string, directory: string, databasePath: string, getApproval?: ApprovalSource }): Promise<{ ok: true, binding: RealRuntimeBinding } | { ok: false, code: string }> {
  try {
    const record = (input.getApproval ?? getApprovedRealAdmission)(input.approvalId)
    if (!record) return { ok: false, code: "real_evidence_admission_pending" }
    if (!validRuntimeBinding(record.runtimeBinding)) return { ok: false, code: "real_runtime_approval_missing" }
    const binding = await readRealRuntimeBinding(input.directory, input.databasePath)
    if (binding.directoryRealPath !== record.runtimeBinding.directoryRealPath
      || binding.databaseRealPath !== record.runtimeBinding.databaseRealPath
      || binding.databaseIdentity.dev !== record.runtimeBinding.databaseIdentity.dev
      || binding.databaseIdentity.ino !== record.runtimeBinding.databaseIdentity.ino) {
      return { ok: false, code: "real_runtime_approval_mismatch" }
    }
    return { ok: true, binding }
  } catch {
    return { ok: false, code: "real_runtime_identity_unverified" }
  }
}

function validApproval(record: ReviewedRealAdmission, id: string, nowMs: number): boolean {
  const approved = parseStrictInstant(record.approvedAt, "approvedAt")
  return record.approvalId === id && nonempty(record.reviewedBy) && nonempty(record.externalDecisionRef)
    && approved.ok && approved.ms <= nowMs
    && validRuntimeBinding(record.runtimeBinding)
    && nonempty(record.originalUseBasis?.path) && digest(record.originalUseBasis?.sha256) && nonempty(record.originalUseBasis?.summary)
    && nonempty(record.originalMaterial?.path) && digest(record.originalMaterial?.sha256) && nonempty(record.originalMaterial?.locator)
    && nonempty(record.sourceCatalogId) && nonempty(record.itemId) && nonempty(record.versionId) && digest(record.contentHash)
    && digest(record.payloadHash) && digest(record.bundleSha256) && nonempty(record.evidenceId) && nonempty(record.modelServiceId)
    && record.purpose === REAL_ANALYSIS_PURPOSE && ["excerpt", "full_text"].includes(record.allowedContentScope)
}

async function pinnedBytes(file: PinnedApprovalFile): Promise<Uint8Array> {
  const bytes = await readFile(file.path)
  if (bytes.length > 2 * 1024 * 1024 || evidenceFileHash(bytes) !== file.sha256) throw new Error("real_evidence_integrity_failed")
  return bytes
}

function expectedEvidence(record: ReviewedRealAdmission): TrustedModelUseEvidence {
  return {
    evidenceId: record.evidenceId,
    itemId: record.itemId,
    versionId: record.versionId,
    contentHash: record.contentHash,
    modelServiceId: record.modelServiceId,
    allowedSteps: [...MODEL_USE_VERIFY_STEPS],
    allowedContentScope: record.allowedContentScope,
    validFrom: record.validFrom,
    validUntil: record.validUntil,
    revokedAt: record.revokedAt,
  }
}

/** Verifies external authority + original files + actual material; does not issue/write a license. */
export function createReviewedRealEvidenceAuthorizer(input: ReviewedRealEvidenceInput): AnalyzeStepAuthorizer {
  return async (request) => {
    try {
      // Refuse before reading a package/repo when no external authority exists.
      const record = (input.getApproval ?? getApprovedRealAdmission)(input.approvalId)
      if (!record) return { ok: false, code: "real_evidence_admission_pending" }
      const now = input.now ? input.now() : new Date()
      if (!Number.isFinite(now.getTime()) || !validApproval(record, input.approvalId, now.getTime())) return { ok: false, code: "real_approval_invalid" }
      if (record.itemId !== request.itemId || record.versionId !== request.versionId || record.contentHash !== request.contentHash) return { ok: false, code: "license_mismatch" }
      if (record.modelServiceId !== modelServiceIdFor(request.service)) return { ok: false, code: "service_mismatch" }
      if (!MODEL_USE_VERIFY_STEPS.includes(request.step)) return { ok: false, code: "purpose_out_of_scope" }
      if (input.bundleSha256 !== record.bundleSha256) return { ok: false, code: "real_evidence_integrity_failed" }
      await pinnedBytes(record.originalUseBasis)
      await pinnedBytes(record.originalMaterial)
      const bytes = await pinnedBytes({ path: input.bundlePath, sha256: record.bundleSha256 })
      const raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as { schema?: unknown, records?: unknown[] }
      if (raw.schema !== EVIDENCE_BUNDLE_SCHEMA || !Array.isArray(raw.records) || raw.records.length !== 1) return { ok: false, code: "real_evidence_invalid" }
      const shaped = validateTrustedEvidenceShape(raw.records[0])
      const evidence = expectedEvidence(record)
      if (!shaped.ok || contractHash(shaped.evidence) !== contractHash(evidence)) return { ok: false, code: "real_evidence_invalid" }
      const read = await readIntelMaterial(input.intelRepo, request.itemId, request.versionId)
      if (!read.ok) return { ok: false, code: `material_${read.code}` }
      const material = read.material
      if (material.source.catalogId !== record.sourceCatalogId || material.source.catalogId === "FIXTURE-NEWS") return { ok: false, code: "real_material_source_mismatch" }
      if (material.version.contentHash !== record.contentHash) return { ok: false, code: "license_mismatch" }
      const allowedScope = narrowContentScope(material.contentScope, record.allowedContentScope)
      const manual = await input.intelRepo.getManualVersionAction(material.source.id, material.itemId, material.version.id)
      const verified = await tryVerifyExactVersionEvidence({
        itemId: request.itemId,
        versionId: request.versionId,
        contentHash: request.contentHash,
        modelServiceId: record.modelServiceId,
        step: request.step,
        evidenceId: record.evidenceId,
        requestedContentScope: allowedScope,
        clipAudit: readClipAudit(manual),
        evidenceSource: { getById: id => id === record.evidenceId ? evidence : null },
        materialSource: {
          getExact: async (ref) => {
            const current = await readIntelMaterial(input.intelRepo, ref.itemId, ref.versionId)
            if (!current.ok) return null
            return {
              itemId: current.material.itemId,
              versionId: current.material.version.id,
              contentHash: current.material.version.contentHash,
              readableScope: current.material.contentScope === "full_text" ? "full" as const : current.material.contentScope === "excerpt" ? "excerpt_only" as const : "disallowed" as const,
            }
          },
        },
        now: () => now,
      })
      if (!verified.ok) return { ok: false, code: verified.code }
      if (contractHash(scopedMaterialPayload(material, allowedScope)) !== record.payloadHash) return { ok: false, code: "real_payload_mismatch" }
      // The later spend approval binds this plan; it must not recursively change that plan's rights fingerprint.
      return { ok: true, allowedScope, evidenceFingerprint: contractHash({ externalApproval: { ...record, executionApproval: null }, evidenceRef: verified.evidenceRef }) }
    } catch {
      return { ok: false, code: "real_evidence_integrity_failed" }
    }
  }
}

/** This is a separate spend/transmission decision; valid material rights alone cannot execute. */
export function checkReviewedRealExecution(input: { approvalId: string, executionId: string, plan: ExplicitAnalysisPlan, now?: () => Date, getApproval?: ApprovalSource }): { ok: true } | { ok: false, code: string } {
  try {
    const record = (input.getApproval ?? getApprovedRealAdmission)(input.approvalId)
    if (!record) return { ok: false, code: "real_evidence_admission_pending" }
    const permission = record.executionApproval
    if (!permission) return { ok: false, code: "real_execution_approval_missing" }
    const now = input.now ? input.now() : new Date()
    const approved = parseStrictInstant(permission.approvedAt, "executionApprovedAt")
    const until = parseStrictInstant(permission.validUntil, "executionValidUntil")
    if (!Number.isFinite(now.getTime()) || !validApproval(record, input.approvalId, now.getTime())
      || !approved.ok || !until.ok || approved.ms > now.getTime() || until.ms <= now.getTime() || !nonempty(permission.externalDecisionRef)
      || permission.maximumRequests !== 5 || permission.executionId !== input.executionId || permission.planFingerprint !== input.plan.fingerprint
      || permission.currency !== input.plan.currency || !Number.isFinite(permission.maxEstimatedCost) || permission.maxEstimatedCost <= 0
      || input.plan.limits.maxEstimatedCost > permission.maxEstimatedCost || input.plan.worstCaseCost > permission.maxEstimatedCost
      || record.itemId !== input.plan.itemId || record.versionId !== input.plan.versionId || record.contentHash !== input.plan.contentHash) {
      return { ok: false, code: "real_execution_approval_mismatch" }
    }
    return { ok: true }
  } catch {
    return { ok: false, code: "real_execution_approval_invalid" }
  }
}
