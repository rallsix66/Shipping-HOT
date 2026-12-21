import { type Server, createServer } from "node:http"
import { createApp, createRouter, toNodeListener } from "h3"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ShutdownCalendarEvent, ShutdownCalendarResponse } from "@shared/shutdown-calendar"
import { shutdownAffectsDay } from "@shared/shutdown-calendar"
import readShutdowns from "./index.get"
import saveShutdown from "./index.post"
import { PromoCalendarRepository } from "#/database/promo-calendar"
import { initShippingTables } from "#/database/shipping"
import { open } from "#/intel/__fixtures__/isolated-db"

const scope = {
  countryCode: "CN",
  facilityKind: "port",
  facilityName: "合成示例码头",
  operation: "暂停提空箱，重箱和其他业务正常。",
  startsAt: "2026-12-31T22:30",
  endsAt: "2027-01-01T04:30",
  sourceUrl: "https://notice-fixture.invalid/notice-1",
} as const
const localPath = "/api/shipping/calendar/shutdowns"
const currentTime = "2026-11-18T00:00:00.000Z"
const originalFetch = globalThis.fetch
let state: ReturnType<typeof open>
let server: Server
let origin: string

async function read(year: number): Promise<ShutdownCalendarResponse> {
  return (await originalFetch(`${origin}${localPath}?year=${year}`)).json() as Promise<ShutdownCalendarResponse>
}

function save(body: Record<string, unknown>): Promise<Response> {
  return originalFetch(`${origin}${localPath}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Origin": origin },
    body: JSON.stringify(body),
  })
}

beforeEach(async () => {
  state = open(":memory:")
  await initShippingTables(state.database, "mock")
  vi.stubGlobal("useDatabase", () => state.database)
  vi.stubGlobal("fetch", vi.fn(async () => {
    throw new Error("outbound_forbidden")
  }))
  const app = createApp({ debug: false })
  app.use(createRouter().get(localPath, readShutdowns).post(localPath, saveShutdown))
  server = createServer(toNodeListener(app))
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
  origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`
})

afterEach(async () => {
  expect(globalThis.fetch).not.toHaveBeenCalled()
  server.closeAllConnections()
  await new Promise<void>(resolve => server.close(() => resolve()))
  state.native.close()
  vi.unstubAllGlobals()
})

describe("manual shutdown calendar HTTP", () => {
  it("reads the same saved scoped order across the year boundary and isolates it from promotions", async () => {
    const promos = new PromoCalendarRepository(state.database)
    const originalPromo = await promos.insertManual({
      countryCode: "VN",
      platform: "shopee",
      title: "合成大促",
      startsAt: "2026-12-31",
      endsAt: "2027-01-01",
    }, currentTime)

    const saved = await save(scope)
    expect(saved.status).toBe(200)
    const event = await saved.json() as ShutdownCalendarEvent
    expect(event).toMatchObject(scope)
    expect(await (await save(scope)).json()).toEqual(event)
    expect(state.native.prepare("SELECT category, notes, basis_ref FROM ops_calendar_event WHERE id = ?").get(event.id)).toEqual({
      category: "port_shutdown",
      notes: scope.operation,
      basis_ref: scope.sourceUrl,
    })
    expect(state.native.prepare("SELECT COUNT(*) n FROM ops_calendar_event").get()).toEqual({ n: 2 })
    await expect(promos.confirm({ id: event.id, countryCode: "CN", platform: "unspecified", evidenceSourceId: "manual_url", evidenceRef: scope.sourceUrl }, currentTime)).rejects.toMatchObject({ code: "promo_not_found" })
    await expect(promos.editManually(event.id, { title: "不应改变" }, currentTime)).rejects.toMatchObject({ code: "promo_not_found" })

    state.native.exec("PRAGMA query_only=ON")
    expect((await read(2026)).events).toEqual([event])
    expect((await read(2027)).events).toEqual([event])
    expect(shutdownAffectsDay(event, "2026-12-30")).toBe(false)
    expect(shutdownAffectsDay(event, "2026-12-31")).toBe(true)
    expect(shutdownAffectsDay(event, "2027-01-01")).toBe(true)
    expect(shutdownAffectsDay(event, "2027-01-02")).toBe(false)
    expect(await promos.get(event.id)).toBeUndefined()
    expect(await promos.listForYear(2026)).toEqual([originalPromo])
    expect(await promos.listForYear(2027)).toEqual([originalPromo])
    expect(state.native.prepare("SELECT COUNT(*) n FROM paid_receipt").get()).toEqual({ n: 0 })
  })

  it("includes date-only end days while excluding the end-at-midnight day of a timed window", async () => {
    const midnight = await (await save({ ...scope, endsAt: "2027-01-01T00:00:00" })).json() as ShutdownCalendarEvent
    const dayOnly = await (await save({ ...scope, facilityKind: "customs", facilityName: "合成示例海关", startsAt: "2026-12-31", endsAt: "2027-01-01" })).json() as ShutdownCalendarEvent
    const single = await (await save({ ...scope, startsAt: "2027-01-01T00:00", endsAt: null })).json() as ShutdownCalendarEvent
    state.native.exec("PRAGMA query_only=ON")
    expect((await read(2026)).events).toEqual([dayOnly, midnight])
    expect((await read(2027)).events).toEqual([dayOnly, single])
    expect(shutdownAffectsDay(midnight, "2027-01-01")).toBe(false)
    expect(shutdownAffectsDay(dayOnly, "2027-01-01")).toBe(true)
    expect(shutdownAffectsDay(single, "2027-01-01")).toBe(true)
    expect(shutdownAffectsDay(single, "2027-01-02")).toBe(false)
  })

  it("requires exact facility and operations, legal civil times, and an HTTPS notice URL before writing", async () => {
    for (const override of [
      { facilityName: "" },
      { operation: "  " },
      { countryCode: "toString" },
      { startsAt: "2026-02-30" },
      { endsAt: "2027-01-01T24:00" },
      { endsAt: "2026-12-31T22:30:00" },
      { endsAt: "2026-12-31T21:00" },
      { endsAt: "2027-01-01" },
      { sourceUrl: "http://notice-fixture.invalid/unsafe" },
      { sourceUrl: "https://example.invalid/notice?token=should-not-store" },
    ]) {
      expect((await save({ ...scope, ...override })).status).toBe(422)
    }
    expect((await originalFetch(`${origin}${localPath}?year=2026&year=2027`)).status).toBe(400)
    expect(state.native.prepare("SELECT COUNT(*) n FROM ops_calendar_event").get()).toEqual({ n: 0 })
  })
})
