import process from "node:process"
import { initShippingTables } from "#/database/shipping"
import { testConfiguredModel } from "#/intel/llm/test-configured-model"
import { FileSecretStore } from "#/secrets/file-secret-store"

export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown>>(event)
  if (!body || typeof body !== "object" || Array.isArray(body)
    || Object.keys(body).length !== 2
    || typeof body.providerId !== "string" || !body.providerId || body.providerId.length > 160
    || typeof body.modelId !== "string" || !body.modelId || body.modelId.length > 160) {
    throw createError({ statusCode: 400, message: "invalid_payload" })
  }
  const db = useDatabase()
  const dataMode = process.env.SHIPPING_DATA_MODE === "real" ? "real" : "mock"
  await initShippingTables(db, dataMode)
  return testConfiguredModel({
    db,
    secretStore: new FileSecretStore(),
    providerId: body.providerId,
    modelId: body.modelId,
    fetch: globalThis.fetch,
  })
})
