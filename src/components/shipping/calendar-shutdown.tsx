import { useRef, useState } from "react"
import type { FormEvent } from "react"
import { SHUTDOWN_CALENDAR_MAX_YEAR, SHUTDOWN_CALENDAR_MIN_YEAR, SHUTDOWN_FIELD_LIMITS, type ShutdownCalendarEvent, type ShutdownCalendarInput, shutdownCountries, shutdownFacilityKinds } from "@shared/shutdown-calendar"
import { myFetch } from "~/utils"

const firstDate = `${SHUTDOWN_CALENDAR_MIN_YEAR}-01-01`
const lastDate = `${SHUTDOWN_CALENDAR_MAX_YEAR}-12-31`

export function ShutdownEntry({ onSaved }: { onSaved: (event: ShutdownCalendarEvent) => void }) {
  const [precision, setPrecision] = useState<"date" | "time">("date")
  const [feedback, setFeedback] = useState<{ error: boolean, text: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const inFlight = useRef(false)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return
    const form = event.currentTarget
    const values = new FormData(form)
    const read = (name: string) => String(values.get(name) ?? "").trim()
    const startDate = read("startDate")
    const endDate = read("endDate")
    const endTime = read("endTime")
    if (precision === "time" && Boolean(endDate) !== Boolean(endTime)) {
      setFeedback({ error: true, text: "请填写完整的结束日期和时刻。公告未注明时可都留空。" })
      return
    }
    const startsAt = precision === "time" ? `${startDate}T${read("startTime")}` : startDate
    const endsAt = precision === "time" && endDate ? `${endDate}T${endTime}` : endDate || null
    const body: ShutdownCalendarInput = {
      countryCode: read("countryCode") as ShutdownCalendarInput["countryCode"],
      facilityKind: read("facilityKind") as ShutdownCalendarInput["facilityKind"],
      facilityName: read("facilityName"),
      operation: read("operation"),
      startsAt,
      endsAt,
      sourceUrl: read("sourceUrl"),
    }
    inFlight.current = true
    setSaving(true)
    setFeedback(null)
    try {
      const saved = await myFetch<ShutdownCalendarEvent>("/shipping/calendar/shutdowns", { method: "POST", body })
      form.reset()
      setPrecision("date")
      setFeedback({ error: false, text: `已保存。月历已选中 ${saved.startsAt.slice(0, 10)}。` })
      onSaved(saved)
    } catch {
      setFeedback({ error: true, text: "停工安排保存失败。请检查设施、业务范围、日期时段及 HTTPS 原文链接后重试。" })
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  return (
    <details className="annual-panel annual-shutdown-entry">
      <summary data-testid="calendar-shutdown-open">录入停工安排</summary>
      <form className="annual-shutdown-form" data-testid="calendar-shutdown-form" onSubmit={event => void save(event)}>
        <p>填写公告明确暂停的具体业务及例外。</p>
        <fieldset disabled={saving}>
          <div className="annual-shutdown-fields">
            <label>
              国家
              <select name="countryCode" data-testid="calendar-shutdown-country" required defaultValue="">
                <option value="" disabled>选择国家</option>
                {Object.entries(shutdownCountries).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </label>
            <label>
              设施类型
              <select name="facilityKind" data-testid="calendar-shutdown-facility-kind" required defaultValue="">
                <option value="" disabled>选择港口或海关</option>
                {Object.entries(shutdownFacilityKinds).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
              </select>
            </label>
            <label className="annual-shutdown-wide">
              具体港口、码头或海关
              <input name="facilityName" data-testid="calendar-shutdown-facility-name" maxLength={SHUTDOWN_FIELD_LIMITS.facilityName} required placeholder="按公告填写具体设施名称" />
            </label>
            <label className="annual-shutdown-wide">
              受影响的业务
              <textarea name="operation" data-testid="calendar-shutdown-affected-work" maxLength={SHUTDOWN_FIELD_LIMITS.operation} required rows={2} placeholder="例如：仅暂停提空箱，提重箱照常" />
            </label>
            <label>
              公告时间精度
              <select data-testid="calendar-shutdown-all-day" value={precision} onChange={event => setPrecision(event.target.value === "time" ? "time" : "date")}>
                <option value="date">仅日期</option>
                <option value="time">有起止时刻（公告当地时间）</option>
              </select>
            </label>
            <label>
              开始日期
              <input name="startDate" data-testid="calendar-shutdown-start-date" type="date" required min={firstDate} max={lastDate} />
            </label>
            <label>
              {precision === "time" ? "结束日期（公告未注明可留空）" : "结束日期（同一天可留空）"}
              <input name="endDate" data-testid="calendar-shutdown-end-date" type="date" min={firstDate} max={lastDate} />
            </label>
            {precision === "time" && (
              <>
                <label>
                  开始时刻
                  <input name="startTime" data-testid="calendar-shutdown-start-time" type="time" step={1} required />
                </label>
                <label>
                  结束时刻
                  <input name="endTime" data-testid="calendar-shutdown-end-time" type="time" step={1} />
                </label>
              </>
            )}
            <label className="annual-shutdown-wide">
              公告原文链接（HTTPS）
              <input name="sourceUrl" data-testid="calendar-shutdown-source-url" maxLength={SHUTDOWN_FIELD_LIMITS.sourceUrl} type="url" required />
            </label>
          </div>
          <button type="submit" className="annual-button" data-testid="calendar-shutdown-save">{saving ? "保存中…" : "保存停工安排"}</button>
        </fieldset>
        {feedback && <p role={feedback.error ? "alert" : "status"} data-testid="calendar-shutdown-feedback">{feedback.text}</p>}
      </form>
    </details>
  )
}

export function ShutdownDetails({ events, pending, error, retry }: { events: ShutdownCalendarEvent[], pending: boolean, error: boolean, retry: () => void }) {
  return (
    <section className="annual-shutdown-details" data-testid="calendar-shutdown-details" aria-label="港口与海关停工安排">
      <h3>{`港口与海关停工安排 · ${pending ? "读取中…" : error ? "数量未知" : `${events.length} 项`}`}</h3>
      {pending && <p>正在读取停工安排…</p>}
      {error && (
        <p role="alert">
          停工安排读取失败。
          <button type="button" onClick={retry}>重试</button>
        </p>
      )}
      {!pending && !error && events.length === 0 && <p>所选日期没有符合筛选的已录入停工安排。</p>}
      {events.map((record) => {
        const time = record.startsAt.includes("T")
        const interval = record.endsAt && record.startsAt !== record.endsAt
          ? `${record.startsAt.replace("T", " ")} 至 ${record.endsAt.replace("T", " ")}`
          : record.startsAt.replace("T", " ")
        return (
          <article key={record.id} data-testid="calendar-shutdown-item">
            <div className="annual-detail-label">
              <span className={`annual-dot annual-${record.countryCode}`} />
              {`${shutdownCountries[record.countryCode]} · ${shutdownFacilityKinds[record.facilityKind]}`}
            </div>
            <h3>{record.facilityName}</h3>
            <p data-testid="calendar-shutdown-operation">{`受影响的业务：${record.operation}`}</p>
            <p>{`${time ? "公告时段（当地时间）" : "公告所列日期"}：${interval}`}</p>
            <a href={record.sourceUrl} target="_blank" rel="noreferrer" data-testid="calendar-shutdown-source">查看公告原文 ↗</a>
          </article>
        )
      })}
    </section>
  )
}
