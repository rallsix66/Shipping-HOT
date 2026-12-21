import { Buffer } from "node:buffer"
import { randomUUID } from "node:crypto"
import type { Database } from "db0"
import { LlmRegistryError, LlmRegistryRepository } from "#/database/llm-registry"
import { BoundedHttpError, createBoundedOpenAiHttpTransport } from "#/intel/llm/openai-compatible-http"
import { type OpenAiChatRequest, type OpenAiEmbeddingRequest, createOpenAiCompatibleClient } from "#/intel/llm/openai-compatible"
import {
  PaidGateError,
  ReceiptBusyError,
  ReceiptUnknownError,
  completeReceipt,
  paidRequest,
  rejectReceivedResponse,
  stableJson,
} from "#/intel/llm/receipts"
import { estimateTokenCost } from "#/intel/llm/registry"
import type { SecretStore } from "#/providers/contracts"
import { createPaidClaimBudgetResolver } from "#/services/shared-llm-budget-settings"

const TEST_INPUT = "shipping-hot-llm-registry-test"
const MAX_CHAT_TOKENS = 16
const TEST_PURPOSE = "llm_registry_test_configured_model"

interface ConfiguredModelTestOptions {
  db: Database
  secretStore: SecretStore
  providerId: string
  modelId: string
  fetch: typeof globalThis.fetch
}

export interface ConfiguredModelTestResult {
  kind: "test_result"
  transport: "configured_model_http"
  ok: boolean
  providerId: string
  modelId: string
  modelName?: string
  purpose?: "chat" | "embedding"
  receiptId?: string
  code?: string
  outcomeUnknown?: boolean
}

function connectionErrorCode(error: BoundedHttpError): string {
  if (error.httpStatus === 401 || error.httpStatus === 403) return "llm_provider_auth_failed"
  if (error.httpStatus === 404) return "llm_provider_model_unavailable"
  if (error.httpStatus === 429) return "llm_provider_rate_limited"
  return error.code
}

/** Each explicit click gets a fresh receipt. Mock receipts and earlier clicks are never evidence of a new connection. */
export async function testConfiguredModel({ db, secretStore, providerId, modelId, fetch }: ConfiguredModelTestOptions): Promise<ConfiguredModelTestResult> {
  const context = { kind: "test_result", transport: "configured_model_http", providerId, modelId } as const
  const repo = new LlmRegistryRepository(db)
  const provider = await repo.getProvider(providerId)
  if (!provider?.enabled) return { ...context, ok: false, code: "provider_not_found" }
  const model = await repo.getModel(modelId)
  if (!model?.enabled || model.providerId !== providerId) return { ...context, ok: false, code: "model_not_found" }
  const selection = { ...context, modelName: model.modelName, purpose: model.purpose }
  const isChat = model.purpose === "chat"
  const body: OpenAiChatRequest | OpenAiEmbeddingRequest = isChat
    ? { model: model.modelName, messages: [{ role: "user", content: TEST_INPUT }], max_tokens: MAX_CHAT_TOKENS }
    : { model: model.modelName, input: TEST_INPUT }
  // Conservative fixed-input reservation. The receipt is settled from the provider's verified usage.
  const estimatedCost = estimateTokenCost(model, Buffer.byteLength(JSON.stringify(body), "utf8") + 128, isChat ? MAX_CHAT_TOKENS : 0)
  const resolveBudget = createPaidClaimBudgetResolver({ mode: "registry" })
  const configuration = stableJson({ provider, model })
  let sentFailure: string | undefined
  let receiptId: string | undefined

  try {
    const transport = createBoundedOpenAiHttpTransport({
      baseUrl: provider.baseUrl,
      allowEmbeddings: !isChat,
      timeoutMs: 20_000,
      maxResponseBytes: 256 * 1024,
      fetch,
    })
    const result = await paidRequest({
      db,
      secretStore,
      monthlyBudget: undefined,
      currency: model.currency,
      retryFailed: false,
      awaitProviderSettlement: true,
      resolveClaimConfig: async (claimDb) => {
        const registry = new LlmRegistryRepository(claimDb)
        const currentProvider = await registry.getProvider(providerId)
        const currentModel = await registry.getModel(modelId)
        if (stableJson({ provider: currentProvider, model: currentModel }) !== configuration) {
          throw new LlmRegistryError("configured_model_changed")
        }
        return resolveBudget(claimDb)
      },
    }, {
      providerId: provider.secretRef,
      capability: isChat ? "llm_test_configured_chat" : "llm_test_configured_embedding",
      purpose: TEST_PURPOSE,
      subject: `llm-test:${providerId}:${modelId}`,
      model: model.modelName,
      attemptTag: randomUUID(),
      identity: { configuration, body, transport: context.transport },
      requestSummary: { ...selection, kind: TEST_PURPOSE },
      estimatedCost,
    }, async (apiKey) => {
      const client = createOpenAiCompatibleClient({ baseUrl: provider.baseUrl, apiKey, transport })
      const response = await ("input" in body ? client.embeddings(body) : client.chat(body)).catch((error: unknown) => {
        if (error instanceof BoundedHttpError) sentFailure = connectionErrorCode(error)
        throw error
      })
      const hasTextOrVector = "choices" in response
        ? Boolean(response.choices[0]?.message.content.trim())
        : Boolean(response.data[0]?.embedding.length)
      const code = response.validationError ?? (hasTextOrVector ? undefined : "llm_output_invalid")
      const tokensIn = response.usage?.prompt_tokens
      const tokensOut = "choices" in response ? response.usage?.completion_tokens : 0
      const usage = tokensIn !== undefined && tokensOut !== undefined ? { tokensIn, tokensOut } : undefined
      return {
        response: { ok: !code, code },
        requestId: "id" in response ? response.id : undefined,
        usage,
        cost: usage ? { amount: estimateTokenCost(model, usage.tokensIn, usage.tokensOut), currency: model.currency, basis: "estimated" } : undefined,
      }
    })
    receiptId = result.receiptId
    const probe = result.response as { ok: boolean, code?: string }
    if (probe.ok) {
      await completeReceipt(db, receiptId)
      return { ...selection, ok: true, receiptId }
    }
    const code = probe.code ?? "llm_output_invalid"
    await rejectReceivedResponse(db, receiptId, code)
    return { ...selection, ok: false, receiptId, code }
  } catch (error) {
    if (error instanceof PaidGateError || error instanceof LlmRegistryError || error instanceof BoundedHttpError) {
      return { ...selection, ok: false, code: error.code }
    }
    if (error instanceof ReceiptUnknownError) {
      const code = error.message === "paid_receipt_persist_failed" ? "paid_result_unknown" : sentFailure ?? "paid_result_unknown"
      return { ...selection, ok: false, code, receiptId: error.receiptId, outcomeUnknown: true }
    }
    if (error instanceof ReceiptBusyError) return { ...selection, ok: false, code: "paid_receipt_busy", receiptId: error.receiptId }
    return { ...selection, ok: false, code: "test_connection_failed", receiptId }
  }
}
