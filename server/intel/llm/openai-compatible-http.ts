/**
 * Explicitly constructed, pinned OpenAI-compatible transport. Nothing imports/enables this on a read path.
 * Its fetch dependency is required so offline acceptance cannot silently fall back to networking.
 * No status code is assumed to mean "unbilled"; unverifiable responses remain unknown.
 */
import type { OpenAiChatResponse, OpenAiCompatibleTransport, OpenAiEmbeddingResponse, OpenAiTransportCallOptions } from "#/intel/llm/openai-compatible"

export type BoundedHttpErrorCode =
  | "llm_request_invalid"
  | "llm_endpoint_mismatch"
  | "llm_http_unknown"
  | "llm_response_oversize"
  | "llm_response_unverifiable"
  | "llm_timeout_unknown"
  | "llm_cancelled_unknown"
  | "llm_network_unknown"
  | "llm_cleanup_incomplete"
  | "llm_embeddings_unavailable"

/** Fixed public code only. Response bodies, headers, endpoints and credentials never enter errors. */
export class BoundedHttpError extends Error {
  constructor(readonly code: BoundedHttpErrorCode, readonly transportDrained = true, readonly httpStatus?: number) {
    super(code)
    this.name = "BoundedHttpError"
  }
}

export interface BoundedOpenAiHttpOptions {
  baseUrl: string
  fetch: typeof globalThis.fetch
  timeoutMs: number
  maxResponseBytes: number
  allowEmbeddings?: boolean
}

export type DrainedOpenAiHttpTransport = OpenAiCompatibleTransport & { isDrained: () => boolean }

/** A missing marker must never release an owner for a supposedly real external call. */
export function isTransportDrained(transport: OpenAiCompatibleTransport): boolean {
  try {
    return transport.isDrained?.() === true
  } catch {
    return false
  }
}

function httpBaseUrl(base: string): string {
  try {
    const url = new URL(base)
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw new Error("invalid")
    return url.href.replace(/\/$/, "")
  } catch {
    throw new BoundedHttpError("llm_request_invalid")
  }
}

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
}

function object(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value))
}

function validatedResponse(raw: unknown, model: string, maxTokens: number): OpenAiChatResponse {
  if (!object(raw) || typeof raw.id !== "string" || !raw.id || raw.id.length > 256 || raw.model !== model || !object(raw.usage)) {
    throw new BoundedHttpError("llm_response_unverifiable")
  }
  const { prompt_tokens: promptTokens, completion_tokens: completionTokens, total_tokens: totalTokens } = raw.usage
  if (!count(promptTokens) || !count(completionTokens) || (totalTokens !== undefined && (!count(totalTokens) || totalTokens !== promptTokens + completionTokens))) {
    throw new BoundedHttpError("llm_response_unverifiable")
  }
  const result: OpenAiChatResponse = {
    id: raw.id,
    model,
    choices: [],
    usage: { prompt_tokens: promptTokens, completion_tokens: completionTokens, total_tokens: promptTokens + completionTokens },
  }
  // Valid usage is returned for accounting before the caller rejects malformed/truncated business output.
  const choice = Array.isArray(raw.choices) && raw.choices.length === 1 ? raw.choices[0] : null
  if (!object(choice) || !object(choice.message) || choice.message.role !== "assistant" || typeof choice.message.content !== "string" || typeof choice.finish_reason !== "string") {
    result.validationError = "llm_output_invalid"
  } else {
    result.choices = [{ message: { role: "assistant", content: choice.message.content }, finish_reason: choice.finish_reason }]
  }
  if (completionTokens > maxTokens) result.validationError = "llm_output_limit_exceeded"
  return result
}

function validatedEmbeddingResponse(raw: unknown, model: string): OpenAiEmbeddingResponse {
  if (!object(raw) || raw.model !== model || !object(raw.usage)) {
    throw new BoundedHttpError("llm_response_unverifiable")
  }
  const { prompt_tokens: promptTokens, total_tokens: totalTokens } = raw.usage
  if (!count(promptTokens) || (totalTokens !== undefined && totalTokens !== promptTokens)) {
    throw new BoundedHttpError("llm_response_unverifiable")
  }

  const entry: unknown = Array.isArray(raw.data) && raw.data.length === 1 ? raw.data[0] : null
  const usage = { prompt_tokens: promptTokens, total_tokens: promptTokens }
  if (!object(entry) || entry.index !== 0 || !Array.isArray(entry.embedding) || !entry.embedding.length
    || !entry.embedding.every(value => typeof value === "number" && Number.isFinite(value))) {
    return { model, data: [], usage, validationError: "llm_output_invalid" }
  }
  return { model, data: [{ index: 0, embedding: entry.embedding }], usage }
}

export function createBoundedOpenAiHttpTransport(options: BoundedOpenAiHttpOptions): DrainedOpenAiHttpTransport {
  const pinnedBaseUrl = httpBaseUrl(options.baseUrl)
  if (!Number.isSafeInteger(options.timeoutMs) || options.timeoutMs < 1 || options.timeoutMs > 300_000
    || !Number.isSafeInteger(options.maxResponseBytes) || options.maxResponseBytes < 1 || options.maxResponseBytes > 4 * 1024 * 1024
    || typeof options.fetch !== "function") {
    throw new BoundedHttpError("llm_request_invalid")
  }
  const { fetch: sendFetch, timeoutMs, maxResponseBytes, allowEmbeddings } = options
  let activeRequests = 0
  let unsafeCleanup = false
  async function request<T>(path: string, apiKey: string, requestBody: string, validate: (raw: unknown) => T, callOptions?: OpenAiTransportCallOptions): Promise<T> {
    activeRequests++
    let cleanupFailed = false
    const controller = new AbortController()
    let timedOut = false
    const cancel = () => controller.abort()
    const abortPromise = new Promise<never>((_resolve, reject) => {
      controller.signal.addEventListener("abort", () => reject(new BoundedHttpError(timedOut ? "llm_timeout_unknown" : "llm_cancelled_unknown")), { once: true })
    })
    if (callOptions?.signal?.aborted) controller.abort()
    callOptions?.signal?.addEventListener("abort", cancel, { once: true })
    const timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)
    const send = async () => {
      if (controller.signal.aborted) throw new BoundedHttpError("llm_cancelled_unknown")
      const response = await sendFetch(pinnedBaseUrl + path, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: requestBody,
        redirect: "error",
        signal: controller.signal,
      })
      let reader: ReadableStreamDefaultReader<Uint8Array> | undefined
      try {
        reader = response.body?.getReader()
      } catch {
        cleanupFailed = true
        throw new BoundedHttpError("llm_cleanup_incomplete", false)
      }
      let readerTerminal = false
      const readerClosed = reader?.closed.then(() => {
        readerTerminal = true
      }, () => {
        readerTerminal = true
      })
      let cancelWork: Promise<void> | undefined
      const cancelReader = () => {
        if (!reader || readerTerminal || cancelWork) return
        try {
          cancelWork = reader.cancel().catch(() => {
            cleanupFailed = true
          })
        } catch {
          cleanupFailed = true
        }
      }
      controller.signal.addEventListener("abort", cancelReader, { once: true })
      const chunks: Uint8Array[] = []
      let length = 0
      try {
        if (controller.signal.aborted) throw new BoundedHttpError(timedOut ? "llm_timeout_unknown" : "llm_cancelled_unknown")
        // Redirects and all non-2xx outcomes need provider-specific proof before anyone may call them unpaid.
        if (!response.ok || response.redirected) throw new BoundedHttpError("llm_http_unknown", true, response.status)
        const declaredLength = response.headers.get("content-length")
        if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > maxResponseBytes)) {
          throw new BoundedHttpError("llm_response_oversize")
        }
        if (!reader) throw new BoundedHttpError("llm_response_unverifiable")
        while (true) {
          const next = await reader.read()
          if (next.done) break
          length += next.value.byteLength
          if (length > maxResponseBytes) throw new BoundedHttpError("llm_response_oversize")
          chunks.push(next.value)
        }
      } finally {
        controller.signal.removeEventListener("abort", cancelReader)
        cancelReader()
        // Never return to the owner while fetch/reader cancellation is still pending.
        // A fetch or stream that ignores cancellation intentionally keeps this promise blocked.
        await cancelWork
        await readerClosed
        try {
          reader?.releaseLock()
        } catch {
          cleanupFailed = true
        }
      }
      const bytes = new Uint8Array(length)
      let offset = 0
      for (const chunk of chunks) {
        bytes.set(chunk, offset)
        offset += chunk.byteLength
      }
      let raw: unknown
      try {
        raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes))
      } catch {
        throw new BoundedHttpError("llm_response_unverifiable")
      }
      return validate(raw)
    }
    const work = send()
    let failed = false
    let failure: unknown
    let result: T | undefined
    try {
      result = await Promise.race([work, abortPromise])
    } catch (error) {
      failed = true
      failure = error
    } finally {
      clearTimeout(timer)
      callOptions?.signal?.removeEventListener("abort", cancel)
      controller.abort()
      // Race only chooses a reason. It does not release the call before local work settles.
      // A pending Promise alone does not keep a CLI alive. Retain a local handle until drain,
      // so an uncooperative fetch cannot turn an unfinished operation into a natural exit(0).
      const drainHold = setInterval(() => undefined, 1000)
      try {
        await work.catch(() => undefined)
      } finally {
        clearInterval(drainHold)
      }
      unsafeCleanup ||= cleanupFailed
      activeRequests--
    }
    if (cleanupFailed) throw new BoundedHttpError("llm_cleanup_incomplete", false)
    if (failure instanceof BoundedHttpError) throw failure
    if (failed) throw new BoundedHttpError(timedOut ? "llm_timeout_unknown" : callOptions?.signal?.aborted ? "llm_cancelled_unknown" : "llm_network_unknown")
    return result!
  }

  return {
    isDrained: () => activeRequests === 0 && !unsafeCleanup,
    async chat(baseUrl, apiKey, body, callOptions) {
      if (httpBaseUrl(baseUrl) !== pinnedBaseUrl) throw new BoundedHttpError("llm_endpoint_mismatch")
      if (!apiKey || typeof body.model !== "string" || !body.model || !Array.isArray(body.messages) || !body.messages.length
        || !body.messages.every(message => ["system", "user", "assistant"].includes(message.role) && typeof message.content === "string")
        || !Number.isSafeInteger(body.max_tokens) || body.max_tokens! < 1 || body.max_tokens! > 65_536) {
        throw new BoundedHttpError("llm_request_invalid")
      }
      const requestedModel = body.model
      const outputLimit = body.max_tokens!
      return request("/chat/completions", apiKey, JSON.stringify(body), raw => validatedResponse(raw, requestedModel, outputLimit), callOptions)
    },
    async embeddings(baseUrl, apiKey, body) {
      if (!allowEmbeddings) throw new BoundedHttpError("llm_embeddings_unavailable")
      if (httpBaseUrl(baseUrl) !== pinnedBaseUrl) throw new BoundedHttpError("llm_endpoint_mismatch")
      if (!apiKey || typeof body.model !== "string" || !body.model || typeof body.input !== "string" || !body.input) {
        throw new BoundedHttpError("llm_request_invalid")
      }
      const requestedModel = body.model
      return request("/embeddings", apiKey, JSON.stringify(body), raw => validatedEmbeddingResponse(raw, requestedModel))
    },
  }
}
