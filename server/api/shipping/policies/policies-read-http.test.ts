import { type Server, createServer } from "node:http"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import process from "node:process"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import {
  createApp,
  createError,
  createRouter,
  defineEventHandler,
  getQuery,
  getRouterParam,
  toNodeListener,
} from "h3"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { PolicyDetail, PolicyPendingListResponse } from "@shared/policy"
import { PolicyRepository } from "#/database/policy"
import { initShippingTables } from "#/database/shipping"
import {
  type PolicyAutoCandidate,
  PolicyAutoService,
  policyAutoInvokeCount,
  resetPolicyAutoInvokeCount,
} from "#/intel/policy-auto"
import { extractDatedParagraphs } from "#/intel/policy-page-diff"

/**
 * Real HTTP GET against policies list/detail handlers (h3 + toNodeListener).
 * Browse path must not invoke PolicyAutoService and must not grow paid_receipt / provider_usage.
 */

const T0 = new Date("2026-10-12T02:00:00.000Z")

function tikTokCandidate(version: 1 | 2, excerptDate: string): PolicyAutoCandidate {
  const html = readFileSync(join(process.cwd(), "server/intel/__fixtures__", `tiktok-shop-policy-page-v${version}.html`), "utf8")
  const pageParagraphs = extractDatedParagraphs(html)
  return {
    eventType: "platform_rule",
    countryCode: "TH",
    publisher: "TikTok Shop（验收示例）",
    documentNumber: "TIKTOK-PAGE-HTTP",
    title: "同一页政策（验收示例）",
    sourceType: "platform",
    platform: "tiktok_shop",
    sourceUrl: `https://policies.invalid/tiktok?article=42#v${version}`,
    status: "published",
    effectiveAt: "2026-03-01",
    bodyExcerpt: pageParagraphs.find(p => p.date === excerptDate)!.text,
    basisText: "整页比对夹具",
    contentScope: "excerpt",
    pageParagraphs,
    analysisIds: [],
    isFixture: true,
  }
}

function memoryDb() {
  const native = new NativeDatabase(":memory:")
  const database = createDatabase({
    name: "sqlite",
    dialect: "sqlite",
    getInstance: () => native,
    exec: (sql: string) => native.exec(sql),
    prepare: (sql: string) => {
      const statement = native.prepare(sql)
      return {
        all: async (...params: unknown[]) => statement.all(...params as never[]),
        get: async (...params: unknown[]) => statement.get(...params as never[]),
        run: async (...params: unknown[]) => {
          const result = statement.run(...params as never[])
          return { success: result.changes > 0, changes: result.changes, lastInsertRowid: result.lastInsertRowid }
        },
      }
    },
    dispose: () => native.close(),
  } as never)
  return { native, database }
}

describe("policies actual HTTP GET zero-model guard", () => {
  let native: ReturnType<typeof memoryDb>["native"]
  let database: ReturnType<typeof memoryDb>["database"]
  let server: Server
  let base: string
  let policyId: string
  let pendingId: string
  let beforeReceipts: number
  let beforeProvider: number
  const originalFetch = globalThis.fetch
  let outbound: string[]

  beforeEach(async () => {
    vi.resetModules()
    const opened = memoryDb()
    native = opened.native
    database = opened.database
    await initShippingTables(database, "real")
    const policies = new PolicyRepository(database)
    const auto = new PolicyAutoService(database, policies)
    const created = await auto.apply({
      eventType: "customs_rule",
      countryCode: "VN",
      publisher: "示例机关（fixture）",
      documentNumber: "HTTP-GET-1",
      title: "[FIXTURE] HTTP GET policy",
      sourceUrl: "https://example.org/fixture/http-get-1",
      sourceType: "official",
      status: "published",
      publishedAt: "2026-10-01",
      effectiveAt: "2026-11-01",
      fullText: "fixture body",
      basisText: "fixture",
      analysisIds: ["an-http"],
      intelItemId: "item-http",
      intelVersionId: "ver-http",
      contentHash: "hash-http",
      contentScope: "full_text",
      isFixture: true,
      enteredBy: "policy-auto-http-test",
    }, T0)
    expect(created.outcome).toBe("created")
    policyId = created.policyId!
    const pending = await auto.apply({
      eventType: "customs_rule",
      countryCode: "VN",
      publisher: "待确认示例发布方",
      documentNumber: null,
      title: "待确认示例公告",
      sourceUrl: "https://example.org/fixture/pending-notice",
      sourceType: "official",
      status: "published",
      effectiveAt: "2026-11-01",
      basisText: "pending fixture",
      analysisIds: ["an-pending"],
      intelVersionId: "ver-pending",
      contentHash: "hash-pending",
      contentScope: "full_text",
      fullText: "full text is not needed by the pending list",
      isFixture: true,
    }, T0)
    expect(pending.outcome).toBe("needs_human_confirm")
    pendingId = pending.pendingId!

    beforeReceipts = (native.prepare("SELECT COUNT(*) AS c FROM paid_receipt").get() as { c: number }).c
    beforeProvider = (native.prepare("SELECT COUNT(*) AS c FROM provider_usage").get() as { c: number }).c

    vi.doMock("#/shipping-store", () => ({
      getPolicyRepository: async () => new PolicyRepository(database),
    }))
    // Nitro/unimport globals used by policies handlers + policy-api utils
    vi.stubGlobal("defineEventHandler", defineEventHandler)
    vi.stubGlobal("getQuery", getQuery)
    vi.stubGlobal("getRouterParam", getRouterParam)
    vi.stubGlobal("createError", createError)
    vi.stubGlobal("useDatabase", () => database)

    const listHandler = (await import("./index.get")).default
    const detailHandler = (await import("./[id]/index.get")).default
    const pendingHandler = (await import("./pending/index.get")).default

    const app = createApp({ debug: false })
    const router = createRouter()
      .get("/api/shipping/policies", listHandler)
      .get("/api/shipping/policies/pending", pendingHandler)
      .get("/api/shipping/policies/:id", detailHandler)
    app.use(router)
    server = createServer(toNodeListener(app))
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
    base = `http://127.0.0.1:${(server.address() as { port: number }).port}`
    outbound = []
    const passthroughFetch = originalFetch as (input: Parameters<typeof fetch>[0], init?: RequestInit) => ReturnType<typeof fetch>
    vi.stubGlobal("fetch", ((input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      if (new URL(String(input)).origin !== base) {
        outbound.push(String(input))
        throw new Error("External fetch forbidden")
      }
      return passthroughFetch(input, init)
    }) as typeof fetch)
    native.exec("PRAGMA query_only=ON")
    resetPolicyAutoInvokeCount()
  })

  afterEach(async () => {
    server?.closeAllConnections()
    await new Promise<void>(resolve => server?.close(() => resolve()))
    expect(outbound).toEqual([])
    native.close()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("list, detail and pending GET do not grow receipts/provider usage or invoke policy-auto", async () => {
    expect(policyAutoInvokeCount()).toBe(0)
    const listRes = await fetch(`${base}/api/shipping/policies`) as Response
    expect(listRes.status).toBe(200)
    const listBody = await listRes.json() as { records: Array<{ id: string }> }
    expect(listBody.records.some(r => r.id === policyId)).toBe(true)

    const detailRes = await fetch(`${base}/api/shipping/policies/${encodeURIComponent(policyId)}`) as Response
    expect(detailRes.status).toBe(200)
    const detailBody = await detailRes.json() as PolicyDetail
    expect(detailBody.record).toMatchObject({ id: policyId, entryMethod: "auto", sourceType: "official" })

    const pendingRes = await fetch(new URL("/api/shipping/policies/pending", base))
    expect(pendingRes.status).toBe(200)
    const pendingBody = await pendingRes.json() as PolicyPendingListResponse
    expect(pendingBody.items).toHaveLength(1)
    expect(pendingBody.items[0]).toMatchObject({
      id: pendingId,
      title: "待确认示例公告",
      publisher: "待确认示例发布方",
      sourceUrl: "https://example.org/fixture/pending-notice",
      reason: "missing_document_number",
    })
    expect(JSON.stringify(pendingBody)).not.toContain("full text is not needed by the pending list")

    expect(policyAutoInvokeCount()).toBe(0)
    expect(outbound).toEqual([])

    native.exec("PRAGMA query_only=OFF")
    const afterReceipts = (native.prepare("SELECT COUNT(*) AS c FROM paid_receipt").get() as { c: number }).c
    const afterProvider = (native.prepare("SELECT COUNT(*) AS c FROM provider_usage").get() as { c: number }).c
    expect(afterReceipts).toBe(beforeReceipts)
    expect(afterProvider).toBe(beforeProvider)
  })

  it("shows consecutive same-page results with only an exact authorized excerpt and per-version URLs", async () => {
    native.exec("PRAGMA query_only=OFF")
    const auto = new PolicyAutoService(database, new PolicyRepository(database))
    const v1 = tikTokCandidate(1, "2026-06-15")
    const v2 = tikTokCandidate(2, "2026-06-15")
    const first = await auto.apply(v1, T0)
    const second = await auto.apply(v2, T0)
    expect(second).toMatchObject({ outcome: "updated", policyId: first.policyId })
    const table = () => native.prepare("SELECT detail_json FROM policy_auto_audit WHERE policy_id = ? ORDER BY rowid").all(first.policyId)
    const auditBefore = table()
    const disallowed = v2.pageParagraphs!.find(p => p.date === "2026-10-01")!.text
    expect(JSON.stringify(auditBefore)).not.toContain(disallowed)
    native.exec("PRAGMA query_only=ON")
    resetPolicyAutoInvokeCount()

    const url = `${base}/api/shipping/policies/${encodeURIComponent(first.policyId!)}`
    const result = await fetch(url)
    expect(result.status).toBe(200)
    const body = await result.json() as PolicyDetail
    expect(body.versions.map(v => v.sourceUrl)).toEqual([v1.sourceUrl, v2.sourceUrl])
    expect(body.versions[0]?.pageComparison).toEqual({ state: "unavailable", reason: "no_previous_version" })
    expect(body.versions[1]?.pageComparison).toEqual({
      state: "compared",
      previousVersionId: first.versionId,
      previousVersionNumber: 1,
      changes: [
        { kind: "modified", date: "2026-06-15", excerpt: v2.bodyExcerpt },
        { kind: "added", date: "2026-10-01", excerpt: null },
      ],
    })
    expect(JSON.stringify(body)).not.toContain(disallowed)
    expect(JSON.stringify(body)).not.toContain("pageEvidence")
    expect(await (await fetch(url)).json()).toEqual(body)
    expect(table()).toEqual(auditBefore)
    expect(policyAutoInvokeCount()).toBe(0)
  })

  it("distinguishes a historical fingerprint without paragraph evidence and never compares a different page", async () => {
    native.exec("PRAGMA query_only=OFF")
    const auto = new PolicyAutoService(database, new PolicyRepository(database))
    const v1 = tikTokCandidate(1, "2026-06-15")
    const v2 = tikTokCandidate(2, "2026-06-15")
    const first = await auto.apply(v1, T0)
    const second = await auto.apply(v2, T0)
    await auto.apply({ ...v1, sourceUrl: "https://policies.invalid/tiktok?article=43" }, T0)
    // Simulate a previously accepted fingerprint-only audit record.
    native.prepare("UPDATE policy_auto_audit SET detail_json = json_remove(detail_json, '$.pageEvidence') WHERE version_id = ?").run(second.versionId)
    native.exec("PRAGMA query_only=ON")
    resetPolicyAutoInvokeCount()

    const result = await fetch(`${base}/api/shipping/policies/${encodeURIComponent(first.policyId!)}`)
    expect(result.status).toBe(200)
    const body = await result.json() as PolicyDetail
    expect(body.versions.map(v => v.pageComparison)).toEqual([
      { state: "unavailable", reason: "no_previous_version" },
      { state: "unavailable", reason: "missing_page_evidence" },
      { state: "unavailable", reason: "different_page" },
    ])
    expect(policyAutoInvokeCount()).toBe(0)
  })
})
