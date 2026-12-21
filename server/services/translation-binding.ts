import type { Database } from "db0"
import type { OpenAiChatRequest, OpenAiChatResponse, OpenAiCompatibleTransport } from "#/intel/llm/openai-compatible"
import { createBoundedOpenAiHttpTransport } from "#/intel/llm/openai-compatible-http"
import { type ResolveBindingResult, estimateTokenCost, resolveStepBinding } from "#/intel/llm/registry"
import { DEEPSEEK_BASE_URL, buildDeepSeekChatMessages } from "#/providers/translation/deepseek-provider"
import { ARTICLE_TRANSLATION_MAX_OUTPUT_TOKENS } from "#/services/article-translation-source"
import { protectTranslationText } from "#/services/translation-protection"
import type { PreparedTranslationSource } from "#/services/translation-service"

export type BoundTranslation = Extract<ResolveBindingResult, { ok: true }>

export function readBoundTranslation(db: Database): Promise<ResolveBindingResult> {
  return resolveStepBinding(db, "translation")
}

export function sameBoundTranslation(current: ResolveBindingResult, previous: BoundTranslation): boolean {
  return current.ok
    && current.provider.id === previous.provider.id
    && current.provider.baseUrl === previous.provider.baseUrl
    && current.provider.secretRef === previous.provider.secretRef
    && current.model.id === previous.model.id
    && current.model.modelName === previous.model.modelName
    && current.model.unitPriceIn === previous.model.unitPriceIn
    && current.model.unitPriceOut === previous.model.unitPriceOut
    && current.model.currency === previous.model.currency
}

export function buildBoundTranslationRequest(binding: BoundTranslation, source: PreparedTranslationSource, protectedText: string): OpenAiChatRequest {
  const isDeepSeek = new URL(binding.provider.baseUrl).origin === DEEPSEEK_BASE_URL
  return {
    model: binding.model.modelName,
    messages: buildDeepSeekChatMessages({ sourceText: protectedText, targetLanguage: source.targetLanguage }),
    max_tokens: source.maxTokens ?? ARTICLE_TRANSLATION_MAX_OUTPUT_TOKENS,
    ...(isDeepSeek ? { thinking: { type: "disabled" as const } } : {}),
  }
}

export function boundTranslationProjectedCost(binding: BoundTranslation, source: PreparedTranslationSource): number {
  const { protectedText } = protectTranslationText(source.sourceText, source.protectedTerms)
  const request = buildBoundTranslationRequest(binding, source, protectedText)
  // Price the same protected prompt and capped output the transport will send.
  // A UTF-8 byte count plus margin is a local estimate, not provider usage.
  const inputTokens = Math.ceil(new TextEncoder().encode(JSON.stringify(request)).length * 1.5)
  return estimateTokenCost(binding.model, inputTokens, request.max_tokens!)
}

export function createBoundTranslationTransport(binding: BoundTranslation, timeoutMs: number): OpenAiCompatibleTransport {
  return createBoundedOpenAiHttpTransport({
    baseUrl: binding.provider.baseUrl,
    fetch: globalThis.fetch,
    timeoutMs,
    maxResponseBytes: 256 * 1024,
  })
}

function translationOutputError(response: OpenAiChatResponse): string | undefined {
  if (response.validationError) return response.validationError
  switch (response.choices[0]?.finish_reason) {
    case "stop": return undefined
    case "length": return "translation_output_truncated"
    case "content_filter": return "translation_content_filtered"
    case "tool_calls":
    case "function_call": return "translation_tool_calls_not_supported"
    default: return "llm_output_invalid"
  }
}

export async function translateWithBinding(input: {
  binding: BoundTranslation
  source: PreparedTranslationSource
  protectedText: string
  apiKey: string
  transport: OpenAiCompatibleTransport
}) {
  const { binding, source, protectedText, apiKey, transport } = input
  const response = await transport.chat(binding.provider.baseUrl, apiKey, buildBoundTranslationRequest(binding, source, protectedText))
  return {
    requestId: response.id,
    translatedText: response.choices[0]?.message.content ?? "",
    usage: {
      promptTokens: response.usage?.prompt_tokens,
      completionTokens: response.usage?.completion_tokens,
      totalTokens: response.usage?.total_tokens,
    },
    outputError: translationOutputError(response),
  }
}
