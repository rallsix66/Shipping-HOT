import type { PolicyPendingListResponse } from "@shared/policy"
import { getPolicyReviewService } from "#/utils/policy-api"

/** Read the saved queue without invoking policy analysis or exposing candidate bodies. */
export default defineEventHandler(async (): Promise<PolicyPendingListResponse> => ({
  items: await (await getPolicyReviewService()).listPendingForReview(),
}))
