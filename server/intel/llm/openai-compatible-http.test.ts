import { describe, expect, it, vi } from "vitest"
import { type OpenAiChatRequest, createOpenAiCompatibleClient } from "#/intel/llm/openai-compatible"
import { BoundedHttpError, createBoundedOpenAiHttpTransport, isTransportDrained } from "#/intel/llm/openai-compatible-http"

const baseUrl = "https://fixture.example/v1"
const body: OpenAiChatRequest = { model: "fixture-model", max_tokens: 80, messages: [{ role: "system", content: "fixture-system" }, { role: "user", content: "fixture-user" }] }
const reply = () => ({ id: "fixture-id", model: "fixture-model", choices: [{ message: { role: "assistant", content: "{\"decision\":\"PASS\"}" }, finish_reason: "stop" }], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 } })

function transport(send: typeof fetch, extra: Partial<{ timeoutMs: number, maxResponseBytes: number }> = {}) {
  return createBoundedOpenAiHttpTransport({ baseUrl, fetch: send, timeoutMs: 1000, maxResponseBytes: 4096, ...extra })
}

function fakeResponse(value: unknown) {
  return Response.json(value)
}

describe("explicit bounded chat HTTP transport (injected fetch, zero network)", () => {
  it("sends one pinned request with the planned cap and no redirects/retries", async () => {
    const calls: Array<{ url: string, init?: RequestInit }> = []
    const send: typeof fetch = async (url, init) => {
      calls.push({ url: String(url), init })
      return fakeResponse(reply())
    }
    const result = await transport(send).chat(baseUrl, "fixture-only-placeholder", body)
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe(`${baseUrl}/chat/completions`)
    expect(calls[0].init).toMatchObject({ method: "POST", redirect: "error" })
    expect(JSON.parse(String(calls[0].init?.body))).toEqual(body)
    expect(result.usage?.completion_tokens).toBe(5)
    expect(result.choices[0].finish_reason).toBe("stop")
  })

  it("requires the planned output cap and endpoint before fetch", async () => {
    let hits = 0
    const client = transport(async () => {
      hits++
      return fakeResponse(reply())
    })
    await expect(client.chat(baseUrl, "fixture", { ...body, max_tokens: undefined })).rejects.toMatchObject({ code: "llm_request_invalid" })
    await expect(client.chat("https://different.example/v1", "fixture", body)).rejects.toMatchObject({ code: "llm_endpoint_mismatch" })
    await expect(client.embeddings(baseUrl, "fixture", { model: "fixture", input: "fixture" })).rejects.toMatchObject({ code: "llm_embeddings_unavailable" })
    expect(hits).toBe(0)
  })

  it("keeps valid usage when content is malformed, missing or truncated", async () => {
    for (const raw of [
      { ...reply(), choices: [] },
      { ...reply(), choices: [{ message: { role: "assistant", content: null }, finish_reason: "stop" }] },
      { ...reply(), choices: [{ message: { role: "assistant", content: "truncated" }, finish_reason: "length" }] },
    ]) {
      const result = await transport(async () => fakeResponse(raw)).chat(baseUrl, "fixture", body)
      expect(result.usage).toEqual(reply().usage)
      expect(result.validationError === "llm_output_invalid" || result.choices[0]?.finish_reason === "length").toBe(true)
    }
  })

  it("retains reported usage above the cap for accounting and marks the contract failure", async () => {
    const raw = reply()
    raw.usage.completion_tokens = 81
    raw.usage.total_tokens = 91
    const result = await transport(async () => fakeResponse(raw)).chat(baseUrl, "fixture", body)
    expect(result.usage?.completion_tokens).toBe(81)
    expect(result.validationError).toBe("llm_output_limit_exceeded")
  })

  it("treats missing/illegal usage, model mismatch, invalid JSON and UTF8 as unverifiable", async () => {
    const raws = [
      { ...reply(), usage: undefined },
      { ...reply(), usage: { prompt_tokens: -1, completion_tokens: 5 } },
      { ...reply(), usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 17 } },
      { ...reply(), model: "unexpected-model" },
    ]
    for (const raw of raws) await expect(transport(async () => fakeResponse(raw)).chat(baseUrl, "fixture", body)).rejects.toMatchObject({ code: "llm_response_unverifiable" })
    await expect(transport(async () => new Response("not-json")).chat(baseUrl, "fixture", body)).rejects.toMatchObject({ code: "llm_response_unverifiable" })
    await expect(transport(async () => new Response(new Uint8Array([0xFF]))).chat(baseUrl, "fixture", body)).rejects.toMatchObject({ code: "llm_response_unverifiable" })
  })

  it("enforces both declared and streamed response byte ceilings", async () => {
    await expect(transport(async () => new Response("small", { headers: { "content-length": "9000" } })).chat(baseUrl, "fixture", body)).rejects.toMatchObject({ code: "llm_response_oversize" })
    let cancelled = false
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(4097))
      },
      cancel() {
        cancelled = true
      },
    })
    await expect(transport(async () => new Response(stream)).chat(baseUrl, "fixture", body)).rejects.toMatchObject({ code: "llm_response_oversize" })
    expect(cancelled).toBe(true)
  })

  it("pins configured response limits instead of observing later object edits", async () => {
    const options = { baseUrl, fetch: (async () => new Response("oversize")) as typeof fetch, timeoutMs: 1000, maxResponseBytes: 4 }
    const client = createBoundedOpenAiHttpTransport(options)
    options.maxResponseBytes = 4096
    options.fetch = async () => fakeResponse(reply())
    await expect(client.chat(baseUrl, "fixture", body)).rejects.toMatchObject({ code: "llm_response_oversize" })
  })

  it("cancels fetch on deadline, without a second attempt", async () => {
    vi.useFakeTimers()
    try {
      let hits = 0
      let signal: AbortSignal | null | undefined
      let releaseFetch!: (response: Response) => void
      const client = transport(async (_url, init) => {
        hits++
        signal = init?.signal
        return new Promise<Response>((resolve) => {
          releaseFetch = resolve
        })
      }, { timeoutMs: 10 })
      let settled = false
      const pending = client.chat(baseUrl, "fixture", body)
      void pending.then(() => {
        settled = true
      }, () => {
        settled = true
      })
      await vi.advanceTimersByTimeAsync(11)
      expect(hits).toBe(1)
      expect(signal?.aborted).toBe(true)
      expect(settled).toBe(false)
      expect(client.isDrained()).toBe(false)
      // A deliberately uncooperative fake fetch must keep the owner blocked until it settles.
      releaseFetch(fakeResponse(reply()))
      await expect(pending).rejects.toMatchObject({ code: "llm_timeout_unknown", transportDrained: true })
      expect(client.isDrained()).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it("cancels response reading on caller abort", async () => {
    let cancelled = false
    const stream = new ReadableStream<Uint8Array>({ cancel() {
      cancelled = true
    } })
    const controller = new AbortController()
    const pending = transport(async () => new Response(stream)).chat(baseUrl, "fixture", body, { signal: controller.signal })
    await Promise.resolve()
    await Promise.resolve()
    controller.abort()
    await expect(pending).rejects.toMatchObject({ code: "llm_cancelled_unknown" })
    expect(cancelled).toBe(true)
  })

  it("does not send when cancellation precedes invocation", async () => {
    let hits = 0
    const controller = new AbortController()
    controller.abort()
    await expect(transport(async () => {
      hits++
      return fakeResponse(reply())
    }).chat(baseUrl, "fixture", body, { signal: controller.signal })).rejects.toMatchObject({ code: "llm_cancelled_unknown" })
    expect(hits).toBe(0)
  })

  it("forwards the client signal and awaits delayed reader cancellation before returning", async () => {
    let releaseCancel!: () => void
    let cancellationStarted = false
    const stream = new ReadableStream<Uint8Array>({ cancel() {
      cancellationStarted = true
      return new Promise<void>((resolve) => {
        releaseCancel = resolve
      })
    } })
    const external = new AbortController()
    const wire = transport(async () => new Response(stream))
    const client = createOpenAiCompatibleClient({ baseUrl, apiKey: "fixture", transport: wire })
    let settled = false
    const pending = client.chat(body, { signal: external.signal })
    void pending.then(() => {
      settled = true
    }, () => {
      settled = true
    })
    await Promise.resolve()
    await Promise.resolve()
    external.abort()
    await Promise.resolve()
    await Promise.resolve()
    expect(cancellationStarted).toBe(true)
    expect(settled).toBe(false)
    expect(isTransportDrained(wire)).toBe(false)
    releaseCancel()
    await expect(pending).rejects.toMatchObject({ code: "llm_cancelled_unknown", transportDrained: true })
    expect(isTransportDrained(wire)).toBe(true)
  })

  it("marks cleanup failures unsafe instead of releasing a possibly active owner", async () => {
    const stream = new ReadableStream<Uint8Array>({ cancel() {
      throw new Error("sensitive-cleanup-failure")
    } })
    const external = new AbortController()
    const wire = transport(async () => new Response(stream))
    const pending = wire.chat(baseUrl, "fixture", body, { signal: external.signal })
    await Promise.resolve()
    await Promise.resolve()
    external.abort()
    await expect(pending).rejects.toMatchObject({ code: "llm_cleanup_incomplete", message: "llm_cleanup_incomplete", transportDrained: false })
    expect(isTransportDrained(wire)).toBe(false)
    expect(isTransportDrained({ chat: wire.chat, embeddings: wire.embeddings })).toBe(false)
    expect(isTransportDrained({ ...wire, isDrained: () => {
      throw new Error("fixture-marker-failure")
    } })).toBe(false)
  })

  it("uses fixed redacted errors for all uncertain statuses and transport failures", async () => {
    for (const status of [401, 429, 500]) {
      let hits = 0
      const error = await transport(async () => {
        hits++
        return new Response("sensitive response", { status })
      }).chat(baseUrl, "sensitive-key", body).catch(error => error)
      expect(error).toBeInstanceOf(BoundedHttpError)
      expect(error.message).toBe("llm_http_unknown")
      expect(hits).toBe(1)
    }
    await expect(transport(async () => {
      throw new Error("sensitive-key sensitive-response")
    }).chat(baseUrl, "sensitive-key", body)).rejects.toThrow("llm_network_unknown")
  })
})
