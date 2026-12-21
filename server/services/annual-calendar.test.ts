import { describe, expect, it, vi } from "vitest"
import { annualEventScope, annualMonthDays, annualSourceLabel, annualSourcePublishedLabel, annualTypes } from "@shared/annual-calendar"
import { getAnnualCalendar } from "./annual-calendar"

describe("annual reference calendar", () => {
  it("serves six isolated datasets without network and returns detached copies", () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network forbidden"))
    try {
      const data = getAnnualCalendar(2026)
      expect(data.datasets.map(d => d.events.length)).toEqual([25, 23, 15, 21, 16, 39])
      expect(data.datasets.flatMap(d => d.events)).toHaveLength(139)
      expect(fetch).not.toHaveBeenCalled()
      data.datasets[0].events.length = 0
      expect(getAnnualCalendar(2026).datasets[0].events).toHaveLength(25)
      expect(getAnnualCalendar(2027).datasets).toEqual([])
    } finally {
      fetch.mockRestore()
    }
  })
  it("validates every date, type, identity and source link", () => {
    const ids = new Set<string>()
    for (const dataset of getAnnualCalendar(2026).datasets) {
      const sources = new Set(dataset.sourceDocuments.map(s => s.id))
      expect(sources.size).toBe(dataset.sourceDocuments.length)
      for (const event of dataset.events) {
        expect(ids.has(event.id)).toBe(false)
        ids.add(event.id)
        expect(event.countryCode).toBe(dataset.countryCode)
        expect(new Date(`${event.date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(event.date)
        expect(event.date.startsWith("2026-")).toBe(true)
        expect(annualTypes[event.type]).toBeDefined()
        expect(event.sourceDocumentIds.length).toBeGreaterThan(0)
        expect(event.sourceDocumentIds.every(s => sources.has(s))).toBe(true)
      }
      expect(dataset.sourceDocuments.every(s => new URL(s.url).protocol === "https:")).toBe(true)
    }
  })
  it("keeps applicability, incomplete coverage and non-holidays explicit", () => {
    const data = getAnnualCalendar(2026).datasets
    const thailand = data.find(d => d.countryCode === "TH")!
    expect(thailand.warning).toContain("23 条参考事项，全国主依据仍待核验")
    expect(thailand.events.map(event => event.date)).toEqual(expect.arrayContaining(["2026-05-31", "2026-06-01", "2026-12-05", "2026-12-07"]))
    expect(thailand.events.find(event => event.date === "2026-06-01")?.type).toBe("government_office_substitute_holiday")
    expect(thailand.events.find(event => event.date === "2026-05-31")?.holidaySubtype).toBe("weekend_original")
    expect(thailand.events.find(event => event.date === "2026-10-16")?.geographicScope).toContain("Bangkok only")
    expect(thailand.events.some(event => event.verificationStatus.includes("primary_pending"))).toBe(true)
    expect(annualTypes.government_office_substitute_holiday.label).toBe("政府机关补休")
    const soc = thailand.sourceDocuments.find(source => source.id === "TH-SOC-HOLIDAYS-2569")!
    expect(soc.publishedAt).toBeNull()
    expect(annualSourceLabel(soc)).toBe("待核验入口")
    expect(annualSourcePublishedLabel(soc)).toBe("发布日期未知")
    const substitute = data.find(d => d.countryCode === "VN")?.events.find(e => e.date === "2026-04-27")
    expect(substitute?.type).toBe("conditional_substitute_day")
    expect(substitute?.subjectAndConditionsZh).toContain("周休日重合")
    expect(annualTypes.special_working_day.work).toBe(true)
    expect(annualTypes.civil_service_makeup_workday.work).toBe(true)
    const deepavali = data.find(d => d.countryCode === "MY")!.events.find(e => e.date === "2026-11-08")!
    expect(annualEventScope(deepavali)).toBe("不含砂拉越")
  })
  it("exposes 2026 and 2027 as selectable years with formal datasets and lightweight country-year statuses", () => {
    const asked2026 = getAnnualCalendar(2026)
    expect(asked2026.availableYears).toEqual([2026, 2027])
    expect(asked2026.datasets).toHaveLength(6)
    expect(asked2026.statuses.every(status => status.status === "available")).toBe(true)

    const asked2027 = getAnnualCalendar(2027)
    expect(asked2027.datasets).toEqual([])
    const byCountry = new Map(asked2027.statuses.map(status => [status.countryCode, status.status]))
    expect(byCountry).toEqual(new Map([
      ["ID", "not_published"],
      ["TH", "sector_evidence_only"],
      ["MY", "published_not_imported"],
      ["PH", "not_published"],
      ["VN", "proposal_not_effective"],
      ["CN", "published_not_imported"],
    ]))
    expect(asked2027.statuses.every(status => status.detailZh.length > 0)).toBe(true)
  })

  it("serves all seven holiday periods and the six expressly listed Chinese makeup workdays", () => {
    const data = getAnnualCalendar(2026).datasets.find(dataset => dataset.countryCode === "CN")!
    const holidays = data.events.filter(event => event.type === "public_holiday_arrangement")
    const workdays = data.events.filter(event => event.type === "makeup_workday")
    expect(holidays.map(event => event.date)).toEqual([
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
      "2026-02-15",
      "2026-02-16",
      "2026-02-17",
      "2026-02-18",
      "2026-02-19",
      "2026-02-20",
      "2026-02-21",
      "2026-02-22",
      "2026-02-23",
      "2026-04-04",
      "2026-04-05",
      "2026-04-06",
      "2026-05-01",
      "2026-05-02",
      "2026-05-03",
      "2026-05-04",
      "2026-05-05",
      "2026-06-19",
      "2026-06-20",
      "2026-06-21",
      "2026-09-25",
      "2026-09-26",
      "2026-09-27",
      "2026-10-01",
      "2026-10-02",
      "2026-10-03",
      "2026-10-04",
      "2026-10-05",
      "2026-10-06",
      "2026-10-07",
    ])
    expect(new Set(holidays.map(event => event.nameZh)).size).toBe(7)
    expect(workdays.map(event => event.date)).toEqual([
      "2026-01-04",
      "2026-02-14",
      "2026-02-28",
      "2026-05-09",
      "2026-09-20",
      "2026-10-10",
    ])
    expect(data.events.find(event => event.date === "2026-01-03")).toMatchObject({
      nameZh: "元旦放假",
      type: "public_holiday_arrangement",
    })
    expect(data.events.find(event => event.date === "2026-01-04")).toMatchObject({
      nameZh: "元旦调休上班",
      type: "makeup_workday",
    })
    expect(annualTypes.makeup_workday.work).toBe(true)
    expect(data.sourceDocuments).toMatchObject([{
      officialInstitutions: ["国务院办公厅"],
      documentNumbers: ["国办发明电〔2025〕7号"],
      url: "https://www.gov.cn/gongbao/2025/issue_12406/material/gwygb202532.pdf",
      publishedAt: "2025-11-04",
    }])
    expect(data.warning).toContain("港口、海关作业以各自公告为准")
  })

  it("constructs Monday-first grids without timezone offsets including leap years", () => {
    expect(annualMonthDays(2026, 1)[0].date).toBe("2026-01-26")
    expect(annualMonthDays(2026, 1).filter(d => !d.outside)).toHaveLength(28)
    expect(annualMonthDays(2028, 1).filter(d => !d.outside)).toHaveLength(29)
    expect(annualMonthDays(2026, 11).some(d => d.date === "2027-01-01")).toBe(true)
  })
})
