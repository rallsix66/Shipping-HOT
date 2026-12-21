/**
 * OpenAI-compatible chat/embeddings client interface for the LLM registry.
 * Production transport is injected; default path uses the mock for offline tests.
 */
export interface OpenAiCompatibleMessage {
  role: "system" | "user" | "assistant"
  content: string
}

export interface OpenAiChatRequest {
  model: string
  messages: OpenAiCompatibleMessage[]
  temperature?: number
  /** Required by the bounded HTTP transport; legacy offline transports remain compatible. */
  max_tokens?: number
  /** Fixed non-thinking mode for explicit analysis against DeepSeek's official endpoint. */
  thinking?: { type: "disabled" }
}

export interface OpenAiChatResponse {
  id: string
  model: string
  choices: Array<{ message: { role: string, content: string }, finish_reason?: string }>
  usage?: { prompt_tokens?: number, completion_tokens?: number, total_tokens?: number }
  /** Valid usage is still payable even when the business payload is unusable. */
  validationError?: "llm_output_invalid" | "llm_output_limit_exceeded"
}

export interface OpenAiTransportCallOptions {
  signal?: AbortSignal
}

export interface OpenAiEmbeddingRequest {
  model: string
  input: string | string[]
}

export interface OpenAiEmbeddingResponse {
  model: string
  data: Array<{ embedding: number[], index: number }>
  usage?: { prompt_tokens?: number, total_tokens?: number }
  validationError?: "llm_output_invalid"
}

export interface OpenAiCompatibleTransport {
  chat: (baseUrl: string, apiKey: string, body: OpenAiChatRequest, options?: OpenAiTransportCallOptions) => Promise<OpenAiChatResponse>
  embeddings: (baseUrl: string, apiKey: string, body: OpenAiEmbeddingRequest) => Promise<OpenAiEmbeddingResponse>
  /** Local fetch/body work has settled; absence is not proof that an external transport drained. */
  isDrained?: () => boolean
}

export interface OpenAiCompatibleClientOptions {
  baseUrl: string
  apiKey: string
  transport: OpenAiCompatibleTransport
}

export function createOpenAiCompatibleClient(options: OpenAiCompatibleClientOptions) {
  return {
    async chat(body: OpenAiChatRequest, callOptions?: OpenAiTransportCallOptions): Promise<OpenAiChatResponse> {
      return options.transport.chat(options.baseUrl, options.apiKey, body, callOptions)
    },
    async embeddings(body: OpenAiEmbeddingRequest): Promise<OpenAiEmbeddingResponse> {
      return options.transport.embeddings(options.baseUrl, options.apiKey, body)
    },
  }
}
