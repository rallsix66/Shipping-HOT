import type { PolicyPendingResolveInput } from "@shared/policy"
import { policyClock } from "#/services/policy-clock"
import { getPolicyReviewService, withPolicyErrors } from "#/utils/policy-api"

/** Apply one explicit human decision to an existing pending item. */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id", { decode: true })
  if (!id || !/^[\w:.-]{1,160}$/.test(id)) throw createError({ statusCode: 400, statusMessage: "invalid_id" })
  const body = await readBody<PolicyPendingResolveInput>(event)
  if (!body || typeof body !== "object" || Array.isArray(body)) throw createError({ statusCode: 400, statusMessage: "body_required" })
  const service = await getPolicyReviewService()
  return await withPolicyErrors(() => service.resolvePending(id, body, policyClock().now))
})
