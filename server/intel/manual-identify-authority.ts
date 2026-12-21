import { dirname } from "node:path"
import type { IntelRepository } from "#/database/intel"
import {
  MANUAL_IDENTIFY_PURPOSE,
  checkReviewedRealRuntime,
  createReviewedRealEvidenceAuthorizer,
} from "#/intel/llm/explicit-real-evidence"
import type { ReviewedRealAdmission } from "#/intel/llm/explicit-real-evidence"
import { contractHash } from "#/intel/llm/explicit-analysis-contract"
import { readIntelMaterial } from "#/intel/material-read"
import type { ManualIdentifyDependencies } from "#/intel/manual-identify"
import { readClipAudit } from "#/intel/manual-license"

interface ReviewedManualIdentification {
  sourceId: string
  url: string
  /** Hash of the exact normalized paste as used by the form request. */
  bodyHash: string
  bundlePath: string
  approval: ReviewedRealAdmission & { purpose: typeof MANUAL_IDENTIFY_PURPOSE }
}

/** Only independently reviewed grants scoped to form identification belong here. */
const APPROVED_MANUAL_IDENTIFICATION: readonly ReviewedManualIdentification[] = []

export function createManualIdentifyAdmissionReader(repo: IntelRepository, databasePath: string): ManualIdentifyDependencies["findAdmission"] {
  return async ({ sourceId, url, body }) => {
    const bodyHash = contractHash(body)
    const entry = APPROVED_MANUAL_IDENTIFICATION.find(review => review.sourceId === sourceId && review.url === url && review.bodyHash === bodyHash)
    if (!entry) return null
    const { approval, bundlePath } = entry
    const getApproval = (id: string) => id === approval.approvalId ? approval : null
    const checked = await checkReviewedRealRuntime({
      approvalId: approval.approvalId,
      directory: dirname(databasePath),
      databasePath,
      getApproval,
    })
    if (!checked.ok) return null
    const read = await readIntelMaterial(repo, approval.itemId, approval.versionId)
    if (!read.ok) return null
    const clip = await repo.getManualVersionAction(read.material.source.id, approval.itemId, approval.versionId)
    return {
      material: read.material,
      clipAudit: readClipAudit(clip),
      authorize: createReviewedRealEvidenceAuthorizer({
        approvalId: approval.approvalId,
        bundlePath,
        bundleSha256: approval.bundleSha256,
        intelRepo: repo,
        reviewPurpose: MANUAL_IDENTIFY_PURPOSE,
        getApproval,
      }),
    }
  }
}
