/** Full explicit executor -> pipeline -> client -> bounded HTTP cancellation, with no real network. */
import { randomUUID } from "node:crypto"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import { afterEach, describe, expect, it, vi } from "vitest"
import { IntelRepository } from "#/database/intel"
import { FileSecretStore } from "#/secrets/file-secret-store"
import { EXPLICIT_FIXTURE_NOW, seedExplicitAnalysisFixture } from "#/intel/llm/explicit-analysis-fixture"
import { createExplicitEvidenceAuthorizer } from "#/intel/llm/explicit-evidence"
import { executeExplicitAnalysis, prepareExplicitAnalysis } from "#/intel/llm/explicit-analysis"
import { createBoundedOpenAiHttpTransport, isTransportDrained } from "#/intel/llm/openai-compatible-http"

const closeConnections: Array<() => void> = []
afterEach(() => {
  vi.useRealTimers()
  while (closeConnections.length) closeConnections.pop()!()
})

function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((yes, no) => {
    resolve = yes
    reject = no
  })
  return { promise, resolve, reject }
}

function open(path: string) {
  const native = new NativeDatabase(path)
  const db = createDatabase({
    name: "sqlite",
    dialect: "sqlite",
    getInstance: () => native,
    exec: (sql: string) => native.exec(sql),
    prepare: (sql: string) => {
      const statement = native.prepare(sql)
      return {
        all: async (...values: Array<string | number | boolean | null | undefined>) => statement.all(...values),
        get: async (...values: Array<string | number | boolean | null | undefined>) => statement.get(...values),
        run: async (...values: Array<string | number | boolean | null | undefined>) => {
          const result = statement.run(...values)
          return { success: result.changes > 0, changes: result.changes, lastInsertRowid: result.lastInsertRowid }
        },
      }
    },
    dispose: () => native.close(),
  } as never)
  closeConnections.push(() => native.close())
  return { native, db }
}

function snapshot(native: InstanceType<typeof NativeDatabase>) {
  return {
    receipts: native.prepare("SELECT id, status, estimated_cost, actual_cost, error FROM paid_receipt ORDER BY id").all(),
    attempts: native.prepare("SELECT receipt_id, status, estimated_cost, actual_cost, usage_recorded FROM paid_receipt_attempt ORDER BY id").all(),
    analyses: native.prepare("SELECT item_id, version_id, content_hash, run_id, step, status, error_code, receipt_id FROM intel_analysis ORDER BY id").all(),
    policyCount: native.prepare("SELECT COUNT(*) AS n FROM policy_record").get(),
  }
}

async function setup(label: string, timeoutMs = 1000) {
  const root = join(process.cwd(), ".tmp", "explicit-http-cancellation")
  mkdirSync(root, { recursive: true })
  const fixture = await seedExplicitAnalysisFixture(join(root, `${label}-${randomUUID()}`))
  const { native, db } = open(fixture.databasePath)
  const intelRepo = new IntelRepository(db)
  const authorize = createExplicitEvidenceAuthorizer({ mode: "fixture", ...fixture, intelRepo, now: () => new Date(EXPLICIT_FIXTURE_NOW) })
  const base = {
    db,
    intelRepo,
    itemId: fixture.itemId,
    versionId: fixture.versionId,
    authorize,
    limits: { maxEstimatedCost: 1, timeoutMs },
    now: () => new Date(EXPLICIT_FIXTURE_NOW),
  }
  const prepared = await prepareExplicitAnalysis(base)
  expect(prepared.ok).toBe(true)
  if (!prepared.ok) throw new Error(prepared.reason)
  return {
    fixture,
    native,
    base,
    plan: prepared.plan,
    secretStore: new FileSecretStore({ path: fixture.secretPath, environment: {} }),
  }
}

function assertPending(native: InstanceType<typeof NativeDatabase>) {
  const state = snapshot(native)
  expect(state.receipts).toEqual([expect.objectContaining({ status: "pending", actual_cost: null })])
  expect(state.attempts).toEqual([expect.objectContaining({ status: "pending", usage_recorded: 0, actual_cost: null })])
  expect(state.analyses).toEqual([])
  expect(state.policyCount).toEqual({ n: 0 })
  return state
}

function assertDurableUnknown(h: Awaited<ReturnType<typeof setup>>, runId: string) {
  const readonly = new NativeDatabase(h.fixture.databasePath, { readonly: true })
  try {
    readonly.exec("PRAGMA query_only = ON")
    const state = snapshot(readonly)
    expect(state.receipts).toEqual([expect.objectContaining({ status: "unknown", actual_cost: null })])
    expect(state.attempts).toEqual([expect.objectContaining({ status: "unknown", usage_recorded: 1, actual_cost: null })])
    expect(state.analyses).toEqual([expect.objectContaining({
      item_id: h.fixture.itemId,
      version_id: h.fixture.versionId,
      content_hash: h.fixture.contentHash,
      run_id: runId,
      step: "prefilter",
      status: "unknown",
      error_code: "receipt_unknown",
    })])
    const receipt = state.receipts[0] as { id: string, estimated_cost: number }
    expect(receipt.estimated_cost).toBeGreaterThan(0)
    expect(state.analyses[0]).toMatchObject({ receipt_id: receipt.id })
    expect(state.policyCount).toEqual({ n: 0 })
    return state
  } finally {
    readonly.close()
  }
}

function validPrefilterResponse() {
  return Response.json({
    id: "synthetic-late-prefilter-response",
    model: "synthetic-fixture-chat-v1",
    choices: [{ message: { role: "assistant", content: JSON.stringify({ decision: "PASS", reason: "synthetic only" }) }, finish_reason: "stop" }],
    usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 },
  })
}

describe("explicit executor HTTP cancellation integration", () => {
  it.each(["caller", "deadline"] as const)("keeps paid state pending until delayed fetch drains after %s cancellation", async (kind) => {
    const h = await setup(`fetch-${kind}`, kind === "deadline" ? 20 : 1000)
    const fetchStarted = deferred<void>()
    const releaseFetch = deferred<Response>()
    const controller = new AbortController()
    const unsafe = vi.fn()
    const requests: Array<{ url: string, init?: RequestInit }> = []
    let fetchSignal: AbortSignal | null | undefined
    const send: typeof globalThis.fetch = async (url, init) => {
      requests.push({ url: String(url), init })
      fetchSignal = init?.signal
      fetchStarted.resolve()
      // Intentionally ignores the abort until the test releases it.
      return await releaseFetch.promise
    }
    const wire = createBoundedOpenAiHttpTransport({
      baseUrl: h.plan.requests[0]!.baseUrl,
      fetch: send,
      timeoutMs: h.plan.limits.timeoutMs,
      maxResponseBytes: h.plan.limits.maxResponseBytes,
    })
    const runId = `http-fetch-${kind}`
    if (kind === "deadline") vi.useFakeTimers()
    let settled = false
    const execution = executeExplicitAnalysis({ ...h.base, plan: h.plan, transport: wire, secretStore: h.secretStore, runId, isFixture: true, enablePolicyAuto: true, signal: controller.signal, onUnsafeShutdown: unsafe })
    void execution.then(() => {
      settled = true
    }, () => {
      settled = true
    })
    try {
      await Promise.race([fetchStarted.promise, execution.then(() => {
        throw new Error("execution returned before reaching HTTP")
      })])
      expect(fetchSignal).toBeInstanceOf(AbortSignal)
      expect(fetchSignal?.aborted).toBe(false)
      expect(requests[0]).toMatchObject({ url: `${h.plan.requests[0]!.baseUrl}/chat/completions`, init: { method: "POST", redirect: "error" } })
      if (kind === "deadline") await vi.advanceTimersByTimeAsync(21)
      else controller.abort()
      await Promise.resolve()
      await Promise.resolve()
      expect(fetchSignal?.aborted).toBe(true)
      expect(controller.signal.aborted).toBe(kind === "caller")
      expect(settled).toBe(false)
      expect(isTransportDrained(wire)).toBe(false)
      const pending = assertPending(h.native)
      releaseFetch.resolve(validPrefilterResponse())
      const result = await execution
      expect(result).toHaveProperty("analyze.ok", false)
      expect(result).toHaveProperty("analyze.code", "receipt_unknown")
      expect(result).toHaveProperty("policy", null)
      const terminal = assertDurableUnknown(h, runId)
      expect(isTransportDrained(wire)).toBe(true)
      expect(unsafe).not.toHaveBeenCalled()
      expect(requests).toHaveLength(1)
      writeFileSync(join(h.fixture.directory, "cancellation-result.json"), `${JSON.stringify({ kind, phase: "delayed_fetch", pending, terminal, requestCount: requests.length, drained: wire.isDrained() }, null, 2)}\n`)
    } finally {
      controller.abort()
      releaseFetch.resolve(validPrefilterResponse())
      await execution.catch(() => undefined)
      vi.useRealTimers()
    }
  })

  it.each(["settles", "rejects"] as const)("waits for reader.cancel that %s before recording unknown, retaining an unsafe drain marker on rejection", async (cleanup) => {
    const h = await setup(`reader-${cleanup}`)
    const fetchStarted = deferred<void>()
    const cancelStarted = deferred<void>()
    const releaseCancel = deferred<void>()
    const controller = new AbortController()
    const unsafe = vi.fn()
    let fetchSignal: AbortSignal | null | undefined
    let requestCount = 0
    const stream = new ReadableStream<Uint8Array>({
      cancel() {
        cancelStarted.resolve()
        return releaseCancel.promise
      },
    })
    const send: typeof globalThis.fetch = async (_url, init) => {
      requestCount++
      fetchSignal = init?.signal
      fetchStarted.resolve()
      return new Response(stream)
    }
    const wire = createBoundedOpenAiHttpTransport({ baseUrl: h.plan.requests[0]!.baseUrl, fetch: send, timeoutMs: h.plan.limits.timeoutMs, maxResponseBytes: h.plan.limits.maxResponseBytes })
    const runId = `http-reader-${cleanup}`
    let settled = false
    const execution = executeExplicitAnalysis({ ...h.base, plan: h.plan, transport: wire, secretStore: h.secretStore, runId, isFixture: true, enablePolicyAuto: true, signal: controller.signal, onUnsafeShutdown: unsafe })
    void execution.then(() => {
      settled = true
    }, () => {
      settled = true
    })
    try {
      await Promise.race([fetchStarted.promise, execution.then(() => {
        throw new Error("execution returned before reaching HTTP")
      })])
      controller.abort()
      await Promise.race([cancelStarted.promise, execution.then(() => {
        throw new Error("execution returned before cancelling its reader")
      })])
      expect(fetchSignal?.aborted).toBe(true)
      expect(settled).toBe(false)
      expect(isTransportDrained(wire)).toBe(false)
      const pending = assertPending(h.native)
      if (cleanup === "rejects") releaseCancel.reject(new Error("synthetic-private-cleanup-diagnostic"))
      else releaseCancel.resolve()
      const result = await execution
      expect(result).toHaveProperty("analyze.code", "receipt_unknown")
      expect(result).toHaveProperty("policy", null)
      const terminal = assertDurableUnknown(h, runId)
      expect(requestCount).toBe(1)
      if (cleanup === "rejects") {
        expect(unsafe).toHaveBeenCalledExactlyOnceWith("paid_transport_cleanup_incomplete")
        expect(isTransportDrained(wire)).toBe(false)
        expect(wire.isDrained()).toBe(false)
      } else {
        expect(unsafe).not.toHaveBeenCalled()
        expect(isTransportDrained(wire)).toBe(true)
      }
      expect(JSON.stringify(terminal)).not.toContain("synthetic-private-cleanup-diagnostic")
      writeFileSync(join(h.fixture.directory, "cancellation-result.json"), `${JSON.stringify({ cleanup, phase: "reader_cancel", pending, terminal, requestCount, drained: wire.isDrained(), unsafeCodes: unsafe.mock.calls }, null, 2)}\n`)
    } finally {
      controller.abort()
      releaseCancel.resolve()
      await execution.catch(() => undefined)
    }
  })
})
