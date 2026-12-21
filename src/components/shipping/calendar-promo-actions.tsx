import { useRef, useState } from "react"
import type { FormEvent } from "react"
import { type PromoCalendarEvent, promoEvidenceSources } from "@shared/promo-calendar"
import { myFetch } from "~/utils"

interface GenerateResult {
  year: number
  created: number
  updated: number
  protected: number
  rejected: number
}

const confirmationErrors: Record<string, string> = {
  country_platform_mismatch: "活动的国家或平台已变更，请重新打开该活动。",
  evidence_host_mismatch: "链接域名与所选依据来源不符。",
  evidence_not_applicable: "所选依据来源不适用于该活动的国家、平台或规则。",
  evidence_ref_required: "请填写可用的 HTTPS 公告链接。",
  evidence_source_required: "请选择依据来源。",
  promo_not_found: "活动不存在，请刷新日历。",
  window_pending_not_confirmable: "该活动的促销窗口仍待定。",
}

export function PromoGenerateAction({ year, onGenerated }: { year: number, onGenerated: () => void }) {
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ error: boolean, text: string } | null>(null)
  const inFlight = useRef(false)

  async function generate() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setFeedback(null)
    try {
      const result = await myFetch<GenerateResult>("/shipping/calendar/promotions/generate", { method: "POST", body: { year } })
      setFeedback({
        error: false,
        text: `${result.year} 年大促安排已生成。新增 ${result.created} 项，更新 ${result.updated} 项。${result.protected ? `保留 ${result.protected} 项已确认或人工录入、编辑的安排。` : ""}${result.rejected ? `${result.rejected} 项未通过校验。` : ""}`,
      })
      onGenerated()
    } catch {
      setFeedback({ error: true, text: "未收到生成结果。可刷新查看已保存的安排。" })
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <div className="annual-promo-actions">
      <button type="button" className="annual-button" data-testid="promo-generate" disabled={busy} onClick={() => void generate()}>{busy ? "生成中…" : "生成本年大促安排"}</button>
      {feedback && <p role={feedback.error ? "alert" : "status"} data-testid="promo-generate-feedback">{feedback.text}</p>}
    </div>
  )
}

export function PromoConfirmAction({ event, onConfirmed }: { event: PromoCalendarEvent, onConfirmed: (saved: PromoCalendarEvent) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const inFlight = useRef(false)
  const sources = Object.entries(promoEvidenceSources).filter(([, source]) =>
    (!source.hostsByCountry || Object.keys(source.hostsByCountry).includes(event.countryCode))
    && (!source.countries || (source.countries as readonly string[]).includes(event.countryCode))
    && (!source.platforms || source.platforms.includes(event.platform))
    && (!source.ruleIds || (event.ruleId !== null && (source.ruleIds as readonly string[]).includes(event.ruleId))),
  )

  async function confirm(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    if (inFlight.current) return
    const values = new FormData(formEvent.currentTarget)
    inFlight.current = true
    setBusy(true)
    setError("")
    try {
      const saved = await myFetch<PromoCalendarEvent>("/shipping/calendar/promotions/confirm", {
        method: "POST",
        body: {
          id: event.id,
          countryCode: event.countryCode,
          platform: event.platform,
          evidenceSourceId: String(values.get("evidenceSourceId") ?? ""),
          evidenceRef: String(values.get("evidenceRef") ?? "").trim(),
        },
      })
      onConfirmed(saved)
    } catch (failure) {
      const response = failure as { data?: { statusMessage?: string }, statusMessage?: string }
      const code = response?.data?.statusMessage ?? response?.statusMessage ?? ""
      setError(confirmationErrors[code] ?? "未收到确认结果。请检查公告链接或刷新查看活动状态。")
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <details className="annual-promo-confirm">
      <summary data-testid="promo-confirm-open">确认活动</summary>
      <form onSubmit={event => void confirm(event)}>
        <fieldset disabled={busy}>
          <label>
            依据来源
            <select name="evidenceSourceId" data-testid="promo-confirm-source" required defaultValue="">
              <option value="" disabled>选择依据来源</option>
              {sources.map(([id, source]) => <option key={id} value={id}>{source.label}</option>)}
            </select>
          </label>
          <label>
            公告链接（HTTPS）
            <input name="evidenceRef" data-testid="promo-confirm-link" type="url" required />
          </label>
          <button type="submit" className="annual-button" data-testid="promo-confirm-submit">{busy ? "保存中…" : "保存确认"}</button>
        </fieldset>
        {error && <p role="alert" data-testid="promo-confirm-feedback">{error}</p>}
      </form>
    </details>
  )
}
