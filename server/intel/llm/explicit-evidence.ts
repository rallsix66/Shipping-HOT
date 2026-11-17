/** Reviewed-file binding for the offline CLI. No production admission/issuer. */
import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { basename } from "node:path"
import type { IntelRepository } from "#/database/intel"
import { readIntelMaterial } from "#/intel/material-read"
import { readClipAudit } from "#/intel/manual-license"
import {
  tryVerifyExactVersionEvidence,
  validateTrustedEvidenceShape,
} from "#/intel/llm/exact-version-evidence-verifier"
import type { TrustedModelUseEvidence } from "#/intel/llm/exact-version-evidence-verifier"
import type { AnalyzeStepAuthorizationRequest, AnalyzeStepAuthorizationResult } from "#/intel/llm/explicit-analysis-contract"

export const EVIDENCE_BUNDLE_SCHEMA = "shipping-hot-explicit-evidence-v1"
export const FIXTURE_REVIEW_SCHEMA = "shipping-hot-fixture-review-v1"
export const FIXTURE_REVIEW_BASIS = "authored_synthetic_fixture_for_offline_acceptance"

export function modelServiceIdFor(service: AnalyzeStepAuthorizationRequest["service"]): string {
  return JSON.stringify({
    providerId: service.providerId,
    baseUrl: service.baseUrl,
    modelId: service.modelId,
    modelName: service.modelName,
  })
}

export function evidenceFileHash(bytes: Uint8Array | string): string {
  return createHash("sha256").update(bytes).digest("hex")
}

interface EvidenceBundle {
  schema: typeof EVIDENCE_BUNDLE_SCHEMA
  records: TrustedModelUseEvidence[]
}

export interface FixtureEvidenceReview {
  schema: typeof FIXTURE_REVIEW_SCHEMA
  reviewId: string
  reviewBasis: typeof FIXTURE_REVIEW_BASIS
  reviewedFile: string
  reviewedSha256: string
  evidenceIds: string[]
}

export interface ExplicitEvidenceInput {
  /** Only the isolated fake-provider harness may use fixture mode. Real always denies. */
  mode: "fixture" | "real"
  bundlePath: string
  bundleSha256: string
  reviewPath: string
  reviewSha256: string
  intelRepo: Pick<IntelRepository, "getItem" | "getSource" | "getVersion" | "readVersionBlocks" | "getManualVersionAction">
  now?: () => Date
}

const rank = { metadata_only: 0, excerpt: 1, full_text: 2 } as const

async function readPinnedJson(path: string, expected: string): Promise<unknown> {
  if (!/^[a-f0-9]{64}$/.test(expected)) throw new Error("evidence_digest_invalid")
  const bytes = await readFile(path)
  if (bytes.byteLength > 65536) throw new Error("evidence_file_too_large")
  if (evidenceFileHash(bytes) !== expected) throw new Error("evidence_file_changed")
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown
}

function shapeBundle(value: unknown): EvidenceBundle | null {
  if (!value || typeof value !== "object") return null
  const row = value as EvidenceBundle
  if (row.schema !== EVIDENCE_BUNDLE_SCHEMA || !Array.isArray(row.records) || !row.records.length || row.records.length > 40) return null
  const records: TrustedModelUseEvidence[] = []
  for (const raw of row.records) {
    const shaped = validateTrustedEvidenceShape(raw)
    if (!shaped.ok || records.some(r => r.evidenceId === shaped.evidence.evidenceId)) return null
    records.push(shaped.evidence)
  }
  return { schema: EVIDENCE_BUNDLE_SCHEMA, records }
}

/**
 * A separate, pinned fixture review is necessary for a fixture test, never a real grant.
 * Neither package flags, a fixture marker nor a digest can enable real admission.
 * Real acceptance requires a later separately reviewed authority/ingress contract.
 */
export function createExplicitEvidenceAuthorizer(input: ExplicitEvidenceInput) {
  return async (request: AnalyzeStepAuthorizationRequest): Promise<AnalyzeStepAuthorizationResult> => {
    if (input.mode !== "fixture") return { ok: false, code: "real_evidence_admission_pending" }
    try {
      const bundle = shapeBundle(await readPinnedJson(input.bundlePath, input.bundleSha256))
      const rawReview = await readPinnedJson(input.reviewPath, input.reviewSha256)
      if (!bundle || !rawReview || typeof rawReview !== "object") return { ok: false, code: "evidence_review_invalid" }
      const review = rawReview as FixtureEvidenceReview
      if (review.schema !== FIXTURE_REVIEW_SCHEMA
        || !review.reviewId?.trim()
        || review.reviewBasis !== FIXTURE_REVIEW_BASIS
        || review.reviewedFile !== basename(input.bundlePath)
        || review.reviewedSha256 !== input.bundleSha256
        || !Array.isArray(review.evidenceIds)
        || review.evidenceIds.some(id => typeof id !== "string" || !id)) {
        return { ok: false, code: "evidence_review_invalid" }
      }
      const materialRead = await readIntelMaterial(input.intelRepo, request.itemId, request.versionId)
      if (!materialRead.ok) return { ok: false, code: `material_${materialRead.code}` }
      const material = materialRead.material
      if (material.version.contentHash !== request.contentHash) return { ok: false, code: "license_mismatch" }
      // Fixture mode cannot admit arbitrary real-source rows even to the test bridge.
      if (material.source.catalogId !== "FIXTURE-NEWS" || !material.title.startsWith("[SYNTHETIC]")) {
        return { ok: false, code: "fixture_material_required" }
      }
      const serviceId = modelServiceIdFor(request.service)
      const evidence = bundle.records.find(row => review.evidenceIds.includes(row.evidenceId)
        && row.itemId === request.itemId && row.versionId === request.versionId
        && row.contentHash === request.contentHash && row.modelServiceId === serviceId
        && row.allowedSteps.includes(request.step))
      if (!evidence) return { ok: false, code: "rights_missing" }
      const allowedScope = rank[evidence.allowedContentScope] <= rank[material.contentScope]
        ? evidence.allowedContentScope
        : material.contentScope
      const manual = await input.intelRepo.getManualVersionAction(material.source.id, material.itemId, material.version.id)
      const verified = await tryVerifyExactVersionEvidence({
        itemId: request.itemId,
        versionId: request.versionId,
        contentHash: request.contentHash,
        modelServiceId: serviceId,
        step: request.step,
        requestedContentScope: allowedScope,
        evidenceId: evidence.evidenceId,
        clipAudit: readClipAudit(manual),
        evidenceSource: { getById: id => bundle.records.find(row => row.evidenceId === id) ?? null },
        materialSource: {
          getExact: async (ref) => {
            const reread = await readIntelMaterial(input.intelRepo, ref.itemId, ref.versionId)
            if (!reread.ok) return null
            return {
              itemId: reread.material.itemId,
              versionId: reread.material.version.id,
              contentHash: reread.material.version.contentHash,
              readableScope: reread.material.contentScope === "full_text"
                ? "full" as const
                : reread.material.contentScope === "excerpt" ? "excerpt_only" as const : "disallowed" as const,
            }
          },
        },
        now: input.now,
      })
      if (!verified.ok) return { ok: false, code: verified.code }
      return {
        ok: true,
        allowedScope,
        evidenceFingerprint: evidenceFileHash(JSON.stringify({
          mode: "synthetic_fixture_only",
          bundle: input.bundleSha256,
          review: input.reviewSha256,
          evidenceRef: verified.evidenceRef,
        })),
      }
    } catch {
      return { ok: false, code: "evidence_read_or_integrity_failed" }
    }
  }
}
