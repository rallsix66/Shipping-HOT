import { Link } from "@tanstack/react-router"
import { motion } from "framer-motion"
import { type ReactNode, useEffect, useState } from "react"
import type { ArticleBlock, ArticleCompletenessStatus, ArticleTranslationBlockSource, ArticleTranslationViewStatus } from "@shared/article"
import { type CalendarEvent, calendarCountries, daysUntilCalendarEvent } from "@shared/calendar"
import { type FeedItem, type Severity as SeverityValue, type ShippingEvent, type WeatherDetail, defaultTranslationSettings } from "@shared/shipping"
import { ErrorState, LoadingState, Severity, ShippingShell, StatusBadge } from "./app"
import { LlmSettingsPanel } from "./llm-settings"
import { type ShippingResponse, type TranslationStatusResponse, useFeedArticle, useShipping, useTranslationSecret, useTranslationStatus, useTropicalCyclones } from "./data"
import { PortWeatherPanelSection } from "./port-weather"
import { FeedItemDisplayText } from "./feed-display"
import { formatDate, formatPortMetric, formatStatus, severityTone } from "./format"
import { TropicalCycloneWindCircles } from "./tropical-cyclone-wind-circles"
import { AnimatedNumber, EmptyState, Marquee, ProvenanceBadge, ProviderChip, Reveal, Segmented, StatusDot } from "./ui"
import { myFetch } from "~/utils"

const countryFlags: Record<string, string> = {
  TH: "🇹🇭",
  ID: "🇮🇩",
  MY: "🇲🇾",
  PH: "🇵🇭",
  VN: "🇻🇳",
}

/* ================= 共享子组件 ================= */

function SecHead({ eyebrow, title, description, right }: { eyebrow?: string, title: string, description?: string, right?: ReactNode }) {
  return (
    <div className="console-head">
      <div>
        {eyebrow && <p className="eyebrow-sh">{eyebrow}</p>}
        <h2 className="console-title">{title}</h2>
        {description && <p className="console-desc">{description}</p>}
      </div>
      {right && <div className="console-head-right">{right}</div>}
    </div>
  )
}

function StatCell({ label, value, tone = "" }: { label: string, value: number | string, tone?: "" | "stat-critical" | "stat-warning" }) {
  return (
    <div className="glass-panel stat-cell">
      <span className={`v ${tone}`}>{typeof value === "number" ? <AnimatedNumber value={value} /> : value}</span>
      <span className="l">{label}</span>
    </div>
  )
}

const congestionLevels = { low: 25, medium: 50, high: 75, critical: 100 } as const

function CongestionGauge({ level }: { level?: "low" | "medium" | "high" | "critical" }) {
  return (
    <div className="gauge-track">
      <motion.div
        className={`gauge-fill gauge-${level ?? "unknown"}`}
        initial={{ width: 0 }}
        whileInView={{ width: `${level ? congestionLevels[level] : 0}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </div>
  )
}

function eventTimestampLabel(event: ShippingEvent) {
  const labels = [`首次发现：${formatDate(event.firstDetectedAt)}`]
  if (event.firstDetectedAt !== event.lastDetectedAt) labels.push(`最近确认：${formatDate(event.lastDetectedAt)}`)
  if (event.resolvedAt) labels.push(`解决于：${formatDate(event.resolvedAt)}`)
  return labels.join(" · ")
}

function EventMini({ event }: { event: ShippingEvent }) {
  return (
    <article className={`glass-panel hot-glow ${event.severity} mini-event`}>
      <div className="hot-top">
        <Severity value={event.severity} />
        <StatusBadge stale={event.stale ?? event.sourceStatus !== "healthy"} sourceStatus={event.sourceStatus} />
      </div>
      <h4>{event.title}</h4>
      <p>{event.summary}</p>
      <p className="hot-meta">
        <span className="i-ph-clock" />
        <span>{eventTimestampLabel(event)}</span>
      </p>
    </article>
  )
}

function WeatherChips({ weather }: { weather: WeatherDetail }) {
  const [weatherWindow, setWeatherWindow] = useState<"h24" | "h72" | "d7">("h72")
  const selected = weather.windows?.[weatherWindow]
  const waveHeightM = selected?.maxWaveHeightM ?? weather.waveHeightM
  const swellWaveHeightM = selected?.maxSwellWaveHeightM ?? weather.swellWaveHeightM
  const swellPeriodSeconds = selected?.maxSwellPeriodSeconds ?? weather.swellPeriodSeconds
  const windSpeedKmh = selected?.maxWindSpeedKmh ?? weather.windSpeedKmh
  const windGustKmh = selected?.maxWindGustKmh ?? weather.windGustKmh
  const waveDirectionDeg = selected?.waveDirectionDeg ?? weather.waveDirectionDeg
  const swellDirectionDeg = selected?.swellDirectionDeg ?? weather.swellDirectionDeg ?? weather.swellWaveDirectionDeg
  return (
    <div className="weather-chips">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="chip">{weather.riskSource === "official" ? "官方预警" : "模型预报"}</span>
        {weather.windows && (
          ([
            ["h24", "24 小时"],
            ["h72", "72 小时"],
            ["d7", "7 天"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`chip${weatherWindow === key ? " on" : ""}`}
              onClick={() => setWeatherWindow(key)}
            >
              {label}
            </button>
          ))
        )}
        {weather.forecastWindowHours && !weather.windows && (
          <span className="chip">
            未来
            {" "}
            {weather.forecastWindowHours}
            {" "}
            小时
          </span>
        )}
        {weather.alertState && (
          <span className="chip">
            预警状态：
            {weather.alertState === "active" ? "生效" : weather.alertState === "expired" ? "已过期" : "未知"}
          </span>
        )}
        {weather.validityStatus === "unknown" && <span className="chip">有效性待确认</span>}
        {weather.timezoneStatus === "unconfirmed" && <span className="chip">时区未确认</span>}
        {weather.officialSeverity === "not_provided" && <span className="chip">{weather.noticeRaw ? "原文风险级别：未提供" : "官方级别：未提供"}</span>}
        {weather.lifecycleStatus === "unknown" && <span className="chip">生命周期未知</span>}
        {weather.originalRiskLevel && <span className="chip">{`原文风险级别：${weather.originalRiskLevel}（原始级别，标准化严重度未映射；非系统级别）`}</span>}
      </div>
      {weather.noticeRaw && (
        <div className="flex flex-col gap-0.5 text-xs op-70" data-testid="official-notice-raw">
          <span>{`官方原始时间（原文文本，时区未确认，未换算）：列表时间 ${weather.noticeRaw.listTimeText ?? "未提供"} · 正文发布时间 ${weather.noticeRaw.bodyPublishText ?? "未提供"}`}</span>
          <span>{`下一期发布时间（不等于有效期）：${weather.noticeRaw.nextIssueText ?? "未提供"}`}</span>
          {weather.noticeRaw.originalLevelText && <span>{`原文级别句：${weather.noticeRaw.originalLevelText}`}</span>}
          <span>{`来源 ${weather.noticeRaw.sourceUrl} · postId ${weather.noticeRaw.postId} · 抓取时间 ${formatDate(weather.noticeRaw.fetchedAt)} · 首次接收 ${formatDate(weather.noticeRaw.firstReceivedAt)}${weather.noticeRaw.contentUpdatedAt ? ` · 内容更新于 ${formatDate(weather.noticeRaw.contentUpdatedAt)}` : ""}`}</span>
          <span>{`原文：${weather.noticeRaw.bodyText.length > 400 ? `${weather.noticeRaw.bodyText.slice(0, 400)}…` : weather.noticeRaw.bodyText}`}</span>
        </div>
      )}
      {weather.cnNoticeRaw && (
        <div className="flex flex-col gap-0.5 text-xs op-70" data-testid="cn-notice-raw">
          {weather.cnNoticeRaw.historicalProductNotice && <span className="chip" data-testid="cn-historical-notice">{`历史产品提示（页面原文）：${weather.cnNoticeRaw.historicalProductNotice}。这是过去时刻产品，不是新生效预警。`}</span>}
          {weather.cnNoticeRaw.liftStatement && <span data-testid="cn-lift-statement">{`官方主句：“${weather.cnNoticeRaw.liftStatement.sentence}” → 本条为解除通知（对象：${weather.cnNoticeRaw.liftStatement.object}），不撤销其他记录`}</span>}
          <span>{`官方原始发布时间（原文文本，时区未确认，未换算）：${weather.cnNoticeRaw.publishTimeText ?? "未提供"}${weather.cnNoticeRaw.numberText ? ` · 期号 ${weather.cnNoticeRaw.numberText}` : ""}`}</span>
          {weather.cnNoticeRaw.nextIssueText && <span>{`下次更新时间（不等于有效期）：${weather.cnNoticeRaw.nextIssueText}`}</span>}
          <span data-testid="cn-raw-levels">{`原文颜色等级：${weather.cnNoticeRaw.rawColorLevel ?? "未提供"} · 台风强度等级原文：${weather.cnNoticeRaw.typhoonIntensityText ?? "未提供"} · 中心位置原文：${weather.cnNoticeRaw.centerPositionText ?? "未提供"}（均未映射为系统级别，不代表港口覆盖）`}</span>
          {weather.cnNoticeRaw.typhoonObjects.length > 0 && <span>{`涉及台风对象（各自原文分段）：${weather.cnNoticeRaw.typhoonObjects.map(o => o.object).join("、")}`}</span>}
          <span>{`关联港口：0 · 来源 ${weather.cnNoticeRaw.sourceUrl} · 身份 ${weather.cnNoticeRaw.column}:${weather.cnNoticeRaw.identityKey} · 最近抓取 ${formatDate(weather.cnNoticeRaw.fetchedAt)} · 首次接收 ${formatDate(weather.cnNoticeRaw.firstReceivedAt)}${weather.cnNoticeRaw.contentUpdatedAt ? ` · 内容更新于 ${formatDate(weather.cnNoticeRaw.contentUpdatedAt)}` : ""}`}</span>
          <span>{`原文：${weather.cnNoticeRaw.bodyText.length > 400 ? `${weather.cnNoticeRaw.bodyText.slice(0, 400)}…` : weather.cnNoticeRaw.bodyText}`}</span>
        </div>
      )}
      {weather.alertRaw && (
        <div className="flex flex-col gap-0.5 text-xs op-70" data-testid="official-alert-raw">
          <span>
            {`官方原始时间（时区未确认，未换算）：issued ${weather.alertRaw.issued ?? "null"} · valid_from ${weather.alertRaw.validFrom ?? "null"} · valid_to ${weather.alertRaw.validTo ?? "null"}`}
          </span>
          <span>{`来源 ${weather.alertRaw.sourceUrl} · 抓取时间 ${formatDate(weather.alertRaw.fetchedAt)}`}</span>
          {weather.alertRaw.textEn && <span>{`原文：${weather.alertRaw.textEn}`}</span>}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
      </div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs op-70">
        {waveHeightM !== undefined && (
          <span>
            浪高
            {waveHeightM.toFixed(1)}
            {" "}
            m
          </span>
        )}
        {swellWaveHeightM !== undefined && (
          <span>
            涌浪
            {swellWaveHeightM.toFixed(1)}
            {" "}
            m
          </span>
        )}
        {swellPeriodSeconds !== undefined && (
          <span>
            涌浪周期
            {swellPeriodSeconds.toFixed(1)}
            {" "}
            s
          </span>
        )}
        {windSpeedKmh !== undefined && (
          <span>
            风速
            {windSpeedKmh.toFixed(1)}
            {" "}
            km/h
          </span>
        )}
        {windGustKmh !== undefined && (
          <span>
            阵风
            {windGustKmh.toFixed(1)}
            {" "}
            km/h
          </span>
        )}
        {waveDirectionDeg !== undefined && (
          <span>
            浪向
            {waveDirectionDeg.toFixed(0)}
            °
          </span>
        )}
        {swellDirectionDeg !== undefined && (
          <span>
            涌浪向
            {swellDirectionDeg.toFixed(0)}
            °
          </span>
        )}
        {(selected?.forecastStartAt ?? weather.forecastStartAt) && (selected?.forecastEndAt ?? weather.forecastEndAt) && (
          <span>
            风险窗
            {" "}
            {formatDate(selected?.forecastStartAt ?? weather.forecastStartAt)}
            {" – "}
            {formatDate(selected?.forecastEndAt ?? weather.forecastEndAt)}
          </span>
        )}
        {weather.alertExpiresAt && (
          <span>
            截至
            {formatDate(weather.alertExpiresAt)}
          </span>
        )}
      </div>
    </div>
  )
}

export function WatchChip({ id, watched, onSaved }: { id: string, watched: boolean, onSaved: () => void }) {
  const [busy, setBusy] = useState(false)
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      disabled={busy}
      className={`watch-chip ${watched ? "on" : ""}`}
      onClick={async () => {
        setBusy(true)
        try {
          await myFetch("/shipping/watch", { method: "POST", body: { kind: "port", id } })
          await onSaved()
        } finally {
          setBusy(false)
        }
      }}
    >
      <span className={`${watched ? "i-ph-star-fill" : "i-ph-star"} text-sm`} />
      {watched ? "已关注" : "关注"}
    </motion.button>
  )
}

function relatedLabel(event: ShippingEvent, data: ShippingResponse) {
  if (event.portId) return data.ports.find(p => p.id === event.portId)?.name
  return undefined
}

/* ================= HOT 首页 ================= */

export function HotPage() {
  const { data, isLoading, isError } = useShipping()
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const portList = data.ports.slice(0, 8)
  const feed = data.feedItems.slice(0, 10)
  const today = new Date().toISOString().slice(0, 10)
  const upcomingCalendar = (data.calendarEvents ?? []).filter((event) => {
    const days = daysUntilCalendarEvent(event.date, today)
    return days >= 0 && days <= 14
  }).slice(0, 5)
  const stats = [
    { label: "活跃 HOT", value: data.hot.length as number, tone: "stat-critical" as const },
    { label: "港口", value: data.ports.length as number, tone: "" as const },
    { label: "资讯", value: data.feedItems.length as number, tone: "stat-warning" as const },
    { label: "数据源", value: `港口 ${data.provider.port} / 天气 ${data.provider.weather} / 预警 ${data.provider.weatherAlerts}` as string, tone: "" as const },
  ]
  return (
    <ShippingShell title="运营态势 · 首页">
      <div className="console-dash">
        <section>
          <SecHead
            eyebrow="优先信号"
            title="需要关注的事项"
            description="按严重程度排序的运营信号，聚合事件与资讯去重后的关键项。"
            right={(
              <span className="chip">
                {data.hot.length}
                {" "}
                项
              </span>
            )}
          />
          {data.hot.length === 0
            ? <div className="glass-panel"><EmptyState icon="i-ph-check-circle" text="当前没有需要关注的事项" /></div>
            : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {data.hot.map((item, index) => (
                    <Reveal key={item.id} delay={Math.min(index, 6) * 0.06}>
                      <article className={`glass-panel hot-glow ${item.severity} hot-card`}>
                        <div className="hot-top">
                          <Severity value={item.severity} />
                          <div className="hot-badges">
                            <ProvenanceBadge provenance={item.provenance} />
                            <StatusBadge stale={item.freshness === "stale"} sourceStatus={item.sourceStatus} unknown={item.freshness === "unknown"} />
                          </div>
                        </div>
                        <h3>{item.title}</h3>
                        <p className="hot-sum">{item.summary}</p>
                        <p className="hot-meta">
                          <span className="i-ph-clock" />
                          {item.relatedLabel ?? "航运信号"}
                          {" · "}
                          {formatDate(item.occurredAt)}
                        </p>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
        </section>

        <div className="stat-strip">
          {stats.map(stat => <StatCell key={stat.label} label={stat.label} value={stat.value} tone={stat.tone} />)}
        </div>

        <div className="grid gap-4">
          <Reveal delay={0.08} className="glass-panel p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">港口概览</h2>
              <Link to="/ports" className="link-more">
                查看全部
                <span className="i-ph-arrow-right" />
              </Link>
            </div>
            {portList.length === 0
              ? <EmptyState icon="i-ph-lighthouse" text="暂无港口数据" />
              : portList.map(p => (
                  <Link key={p.id} to="/ports/$id" params={{ id: p.id }} className="list-row group">
                    <span className="flex min-w-0 items-center gap-2 font-semibold">
                      <StatusDot tone={p.congestionLevel === undefined ? "dim" : p.congestionLevel === "critical" ? "failed" : p.congestionLevel === "high" ? "watch" : "fresh"} />
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="gauge-cell">
                      <CongestionGauge level={p.congestionLevel} />
                      <span className={`g-lbl ${p.congestionLevel ?? "unknown"}`}>{formatStatus(p.congestionLevel ?? "unknown")}</span>
                    </span>
                  </Link>
                ))}
          </Reveal>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal delay={0.12} className="glass-panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">资讯快讯</h2>
              <Link to="/feed" className="link-more">
                查看全部
                <span className="i-ph-arrow-right" />
              </Link>
            </div>
            {feed.length === 0
              ? <EmptyState icon="i-ph-newspaper" text="暂无资讯" />
              : (
                  <Marquee>
                    {feed.map(item => (
                      <a key={item.id} href={item.sourceUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 whitespace-nowrap text-sm">
                        <StatusDot tone={severityTone(item.severity)} />
                        <span className="font-semibold">{item.displayTitle ?? item.title}</span>
                        <span className="op-60">{item.publicationTimeKnown === false ? "发布时间未知" : item.weather?.timeBasis === "received_at" ? `首次接收 ${formatDate(item.publishedAt)}` : formatDate(item.publishedAt)}</span>
                      </a>
                    ))}
                  </Marquee>
                )}
          </Reveal>
          <Reveal delay={0.16} className="glass-panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">近期国家日历</h2>
              <Link to="/calendar" className="link-more">
                查看日历
                <span className="i-ph-arrow-right" />
              </Link>
            </div>
            {upcomingCalendar.length === 0
              ? <EmptyState icon="i-ph-calendar-blank" text="未来 14 天暂无已缓存日历提醒" />
              : upcomingCalendar.map(event => <CalendarListRow key={event.id} event={event} today={today} />)}
          </Reveal>
        </div>
      </div>
    </ShippingShell>
  )
}

/* ================= 港口 ================= */

const congestionOptions = [
  { value: "all", label: "全部" },
  { value: "low", label: "低" },
  { value: "medium", label: "中" },
  { value: "high", label: "高" },
  { value: "critical", label: "严重" },
]

export function PortsPage() {
  const { data, isLoading, isError, refetch } = useShipping()
  const [filter, setFilter] = useState("all")
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const ports = data.ports.filter(p => filter === "all" || p.congestionLevel === filter)
  return (
    <ShippingShell title="港口">
      <SecHead
        eyebrow="运营数据"
        title="港口"
        description="关注港口的拥堵态势、等待船舶与数据新鲜度，拥堵以量表内联展示。"
        right={<Segmented id="port-congestion" options={congestionOptions} value={filter} onChange={setFilter} />}
      />
      {ports.length === 0
        ? <div className="glass-panel"><EmptyState icon="i-ph-lighthouse" text="当前筛选条件下没有港口" /></div>
        : (
            <div className="glass-panel vt ports">
              <div className="vt-head">
                <span className="c-name">港口</span>
                <span className="c-country">国家</span>
                <span className="c-cong">拥堵</span>
                <span className="c-vessels">等待</span>
                <span className="c-watch">关注</span>
                <span className="c-fresh">数据</span>
              </div>
              {ports.map(p => (
                <div key={p.id} className="vt-row">
                  <Link to="/ports/$id" params={{ id: p.id }} className="nm c-name">
                    {p.name}
                    <small>
                      {p.nameEn}
                      {" · "}
                      {p.unlocode}
                    </small>
                  </Link>
                  <span className="c-country">{p.country}</span>
                  <span className="gauge-cell c-cong">
                    <CongestionGauge level={p.congestionLevel} />
                    <span className={`g-lbl ${p.congestionLevel ?? "unknown"}`}>{formatStatus(p.congestionLevel ?? "unknown")}</span>
                  </span>
                  <span className="c-vessels">
                    {formatPortMetric(p.waitingVessels, "艘")}
                  </span>
                  <span className="c-watch">
                    <WatchChip id={p.id} watched={p.isWatched} onSaved={() => refetch()} />
                  </span>
                  <span className="fr c-fresh">
                    <ProvenanceBadge provenance={p.provenance} />
                    <StatusBadge stale={p.stale} sourceStatus={p.sourceStatus} />
                    <span className="i-ph-arrow-right op-50" />
                  </span>
                </div>
              ))}
            </div>
          )}
    </ShippingShell>
  )
}

function TropicalCyclonePathChart({ cycloneId, trackHistory, current, forecast }: {
  cycloneId: string
  trackHistory: Array<{ lat: number, lon: number }>
  current?: { lat: number, lon: number, at: string }
  forecast: Array<{ lat: number, lon: number, at: string }>
}) {
  const points = [
    ...trackHistory.map(p => ({ ...p, kind: "history" as const })),
    ...(current ? [{ lat: current.lat, lon: current.lon, kind: "current" as const, at: current.at }] : []),
    ...forecast.map(p => ({ ...p, kind: "forecast" as const })),
  ]
  if (!points.length) return null
  const lats = points.map(p => p.lat)
  const lons = points.map(p => p.lon)
  const pad = 0.8
  const minLat = Math.min(...lats) - pad
  const maxLat = Math.max(...lats) + pad
  const minLon = Math.min(...lons) - pad
  const maxLon = Math.max(...lons) + pad
  const w = 280
  const h = 140
  const project = (lat: number, lon: number) => {
    const x = ((lon - minLon) / (maxLon - minLon || 1)) * (w - 16) + 8
    const y = ((maxLat - lat) / (maxLat - minLat || 1)) * (h - 16) + 8
    return { x, y }
  }
  const historyLine = trackHistory.map(p => project(p.lat, p.lon))
  const historyPath = historyLine.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
  return (
    <div className="mt-2" data-testid={`tropical-cyclone-path-${cycloneId}`}>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-sm h-auto rounded bg-black/20" role="img" aria-label="台风路径示意">
        {historyPath && <path d={historyPath} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="4 3" />}
        {points.map((p, index) => {
          const { x, y } = project(p.lat, p.lon)
          const fill = p.kind === "current" ? "#f59e0b" : p.kind === "forecast" ? "#38bdf8" : "#94a3b8"
          return <circle key={`${p.kind}-${index}`} cx={x} cy={y} r={p.kind === "current" ? 4 : 3} fill={fill} />
        })}
      </svg>
      <ul className="text-xs op-60 mt-1 space-y-0.5">
        {current && (
          <li data-testid={`tropical-cyclone-current-${cycloneId}`}>
            当前中心
            {" "}
            {current.lat.toFixed(1)}
            °N
            {" "}
            {current.lon.toFixed(1)}
            °E ·
            {" "}
            {formatDate(current.at)}
          </li>
        )}
        {forecast.map((p, index) => (
          <li key={`fc-${index}`} data-testid={`tropical-cyclone-forecast-${cycloneId}`}>
            预报
            {" "}
            {formatDate(p.at)}
            ：
            {p.lat.toFixed(1)}
            °N
            {" "}
            {p.lon.toFixed(1)}
            °E
          </li>
        ))}
      </ul>
    </div>
  )
}

export function TropicalCyclonePanelSection() {
  const { data, isLoading, isError } = useTropicalCyclones()
  if (isLoading) return <div className="glass-panel d-panel mt-4"><p className="text-sm op-60">加载台风路径…</p></div>
  if (isError || !data) return null
  return (
    <div className="glass-panel d-panel mt-4" data-testid="tropical-cyclone-panel">
      <div className="panel-h">
        <h3>热带气旋（JMA）</h3>
        <span className="text-xs op-60">路径 · 距港参考</span>
      </div>
      <p className="text-sm op-80">{data.messageZh}</p>
      <p className="text-xs op-65 mt-1" data-testid="tropical-cyclone-counts">
        活跃
        {" "}
        {data.activeCount}
        {" · 历史摘要 "}
        {data.historicalSummaryCount}
        {data.sync.lastCheckedAt ? ` · 最近尝试 ${formatDate(data.sync.lastCheckedAt)}` : null}
        {data.sync.lastFullSuccessAt ? ` · 完整成功 ${formatDate(data.sync.lastFullSuccessAt)}` : null}
      </p>
      {data.seasonHintZh && <p className="text-xs op-60 mt-1">{data.seasonHintZh}</p>}
      {(data.sync.outcome === "failed" || data.sync.outcome === "partial" || data.sync.stale) && (
        <p className="text-xs op-70 mt-2" data-testid="tropical-cyclone-sync-notice">
          {data.sync.outcome === "failed" && `同步失败：${data.sync.errorMessage ?? data.sync.errorCode ?? "未知"}`}
          {data.sync.outcome === "partial" && `部分气旋详情失败${data.sync.failedTcIds?.length ? `（${data.sync.failedTcIds.join(", ")}）` : ""}`}
          {data.sync.stale && ` · 数据过期（完整成功 ${data.sync.lastFullSuccessAt ?? data.sync.lastSuccessAt ?? "—"}）`}
        </p>
      )}
      {data.cyclones.length === 0
        ? null
        : (
            <ul className="mt-3 space-y-4 text-sm">
              {data.cyclones.map(cyclone => (
                <li
                  key={cyclone.id}
                  className="border-t border-white/5 pt-2"
                  data-testid={cyclone.lifecycleStatus === "active" || !cyclone.lifecycleStatus
                    ? `tropical-cyclone-active-${cyclone.id}`
                    : `tropical-cyclone-historical-${cyclone.id}`}
                >
                  <p className="font-medium">
                    {cyclone.nameEn ?? cyclone.nameJp ?? cyclone.jmaId}
                    {cyclone.typhoonNumber ? ` (#${cyclone.typhoonNumber})` : ""}
                    {cyclone.lifecycleStatus && cyclone.lifecycleStatus !== "active" && <span className="text-xs op-65" data-testid="tropical-cyclone-history-label"> · 历史资料</span>}
                  </p>
                  {cyclone.summaryZh && <p className="text-xs op-70">{cyclone.summaryZh}</p>}
                  <p className="text-xs op-60">
                    显示距八港约
                    {" "}
                    {cyclone.minDistanceKm !== undefined ? `${Math.round(cyclone.minDistanceKm)} km` : "—"}
                    {" · WR-S03 参考 "}
                    {cyclone.wrS03DistanceKm !== undefined ? `${Math.round(cyclone.wrS03DistanceKm)} km` : "未评估"}
                    {" · 历史点 "}
                    {cyclone.trackHistory.length}
                    {" / 预报点 "}
                    {cyclone.forecast.length}
                    {" · 路径获取 "}
                    {formatDate(cyclone.pathFetchedAt)}
                  </p>
                  <TropicalCyclonePathChart
                    cycloneId={cyclone.id}
                    trackHistory={cyclone.trackHistory}
                    current={cyclone.current}
                    forecast={cyclone.forecast}
                  />
                  {cyclone.windCircles && <TropicalCycloneWindCircles data={cyclone.windCircles} />}
                </li>
              ))}
            </ul>
          )}
    </div>
  )
}

export function PortDetailPage({ id }: { id: string }) {
  const { data, isLoading, isError, refetch } = useShipping()
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const port = data.ports.find(p => p.id === id)
  if (!port) return <ShippingShell><ErrorState /></ShippingShell>
  const relatedEvents = data.events.filter(e => e.portId === id)
  const relatedFeed = data.feedItems.filter(item => item.relatedPortIds.includes(id)).slice(0, 4)
  return (
    <ShippingShell title={`港口详情 · ${port.name}`}>
      <Link to="/ports" className="back-link">
        <span className="i-ph-arrow-left" />
        返回港口列表
      </Link>
      <div className="detail-two">
        <div className="glass-panel d-panel">
          <div className="d-head">
            <span className="d-avatar"><span className="i-ph-lighthouse" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="d-title">{port.name}</h2>
              <p className="d-sub">
                {port.nameEn}
                {" · "}
                {port.country}
                {" · "}
                {port.unlocode}
              </p>
            </div>
            <div className="d-chips">
              <StatusBadge stale={port.stale} sourceStatus={port.sourceStatus} />
              <ProvenanceBadge provenance={port.provenance} />
              <WatchChip id={port.id} watched={port.isWatched} onSaved={() => refetch()} />
            </div>
          </div>
          <dl className="kv">
            <dt>运营状态</dt>
            <dd className="flex items-center gap-2">
              <StatusDot tone={port.operationalStatus === undefined ? "dim" : port.operationalStatus === "normal" ? "fresh" : port.operationalStatus === "closed" ? "failed" : "watch"} />
              {formatStatus(port.operationalStatus ?? "unknown")}
            </dd>
            <dt>拥堵态势</dt>
            <dd>
              <span className="gauge-cell">
                <CongestionGauge level={port.congestionLevel} />
                <span className={`g-lbl ${port.congestionLevel ?? "unknown"}`}>{formatStatus(port.congestionLevel ?? "unknown")}</span>
              </span>
            </dd>
            <dt>等待船舶</dt>
            <dd>
              {formatPortMetric(port.waitingVessels, "艘")}
            </dd>
            <dt>其中集装箱船</dt>
            <dd>
              {formatPortMetric(port.containerWaitingVessels, "艘")}
            </dd>
            <dt>等待时长</dt>
            <dd>
              {formatPortMetric(port.waitingHours, "小时")}
            </dd>
            <dt>公开拥堵数据</dt>
            <dd>
              {port.congestionDetail?.coverageStatus === "no_public_data"
                ? "无公开数据"
                : port.congestionDetail?.coverageStatus === "public"
                  ? "Portcast 公共页面"
                  : "未记录"}
            </dd>
            <dt>中位等待</dt>
            <dd>{port.congestionDetail?.medianWaitingHours === undefined ? "—" : `${port.congestionDetail.medianWaitingHours.toFixed(1)} 小时`}</dd>
            <dt>上周中位等待</dt>
            <dd>{port.congestionDetail?.previousMedianWaitingHours === undefined ? "—" : `${port.congestionDetail.previousMedianWaitingHours.toFixed(1)} 小时`}</dd>
            <dt>周变化</dt>
            <dd>{port.congestionDetail?.weekOverWeekChangePct === undefined ? "—" : `${port.congestionDetail.weekOverWeekChangePct > 0 ? "+" : ""}${port.congestionDetail.weekOverWeekChangePct.toFixed(0)}%`}</dd>
            <dt>最后更新</dt>
            <dd>{formatDate(port.updatedAt)}</dd>
            <dt>来源更新时间</dt>
            <dd>{formatDate(port.sourceUpdatedAt)}</dd>
            {port.provenance?.sourceUrl && (
              <>
                <dt>来源链接</dt>
                <dd>
                  <a className="text-teal-600 underline decoration-teal-500/40 underline-offset-3 dark:text-teal-300" href={port.provenance.sourceUrl} target="_blank" rel="noreferrer">
                    Portcast 公共页面
                  </a>
                </dd>
              </>
            )}
          </dl>
        </div>
        <div className="flex flex-col gap-4">
          <div className="glass-panel d-panel">
            <div className="panel-h">
              <h3>关联事件</h3>
              <Link to="/events" className="link-more">
                全部
                <span className="i-ph-arrow-right" />
              </Link>
            </div>
            {relatedEvents.length === 0
              ? <p className="text-sm op-60">暂无关联事件</p>
              : relatedEvents.slice(0, 3).map(event => <EventMini key={event.id} event={event} />)}
          </div>
          <div className="glass-panel d-panel">
            <div className="panel-h">
              <h3>关联资讯</h3>
              <Link to="/feed" className="link-more">
                资讯
                <span className="i-ph-arrow-right" />
              </Link>
            </div>
            {relatedFeed.length === 0
              ? <p className="text-sm op-60">暂无关联资讯</p>
              : relatedFeed.map(item => (
                  <a key={item.id} href={item.sourceUrl} target="_blank" rel="noreferrer" className="list-row">
                    <span className="flex min-w-0 items-center gap-2">
                      <StatusDot tone={severityTone(item.severity)} />
                      <span className="truncate font-semibold">{item.displayTitle ?? item.title}</span>
                    </span>
                    <span className="shrink-0 text-xs op-60">{item.publicationTimeKnown === false ? "发布时间未知" : item.weather?.timeBasis === "received_at" ? `首次接收 ${formatDate(item.publishedAt)}` : formatDate(item.publishedAt)}</span>
                  </a>
                ))}
          </div>
        </div>
      </div>
      <PortWeatherPanelSection portId={id} />
      <TropicalCyclonePanelSection />
    </ShippingShell>
  )
}

/* ================= 事件 ================= */

const eventStatusOptions = [
  { value: "active", label: "进行中" },
  { value: "resolved", label: "已解决" },
]

const eventSeverityOptions: { value: "all" | SeverityValue, label: string }[] = [
  { value: "all", label: "全部严重度" },
  { value: "critical", label: "严重" },
  { value: "warning", label: "警告" },
  { value: "watch", label: "关注" },
  { value: "info", label: "信息" },
]

export function EventsPage() {
  const { data, isLoading, isError } = useShipping()
  const [tab, setTab] = useState("active")
  const [severity, setSeverity] = useState<"all" | SeverityValue>("all")
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const events = data.events.filter(e => e.status === tab && (severity === "all" || e.severity === severity))
  return (
    <ShippingShell title="事件">
      <SecHead
        eyebrow="事件生命周期"
        title="事件"
        description="包含证据、去重、严重程度变化和明确解决状态的运营异常，按时间线展示。"
        right={(
          <>
            <Segmented id="event-status" options={eventStatusOptions} value={tab} onChange={setTab} />
            <Segmented id="event-severity" options={eventSeverityOptions} value={severity} onChange={setSeverity} />
          </>
        )}
      />
      {events.length === 0
        ? <div className="glass-panel"><EmptyState icon="i-ph-bell-ringing" text={tab === "active" ? "当前没有进行中的事件" : "暂无已解决的事件"} /></div>
        : (
            <div className="glass-panel tl">
              {events.map(e => (
                <div key={e.id} className={`tl-item${e.status === "resolved" ? " resolved" : ""}`}>
                  <div className="tl-sev">
                    <StatusDot tone={severityTone(e.severity)} pulse={e.status === "active" && e.severity === "critical"} />
                    <span className="tl-line" />
                  </div>
                  <div className="tl-body">
                    <div className="tl-title-row">
                      <h4>{e.title}</h4>
                      <span className="chip">{e.status === "active" ? "进行中" : "已解决"}</span>
                    </div>
                    <p className="tl-sum">{e.summary}</p>
                    <div className="tl-chips">
                      <Severity value={e.severity} />
                      <ProvenanceBadge provenance={e.provenance} />
                      <StatusBadge stale={e.stale ?? e.sourceStatus !== "healthy"} sourceStatus={e.sourceStatus} />
                      <span className="tl-time">
                        {eventTimestampLabel(e)}
                      </span>
                      {relatedLabel(e, data) && <span className="chip">{relatedLabel(e, data)}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
    </ShippingShell>
  )
}

/* ================= 资讯 ================= */

const categoryOptions = [
  { value: "all", label: "全部" },
  { value: "shipping_news", label: "航运新闻" },
  { value: "carrier_notice", label: "船公司通知" },
  { value: "weather", label: "天气" },
  { value: "port_notice", label: "港口通知" },
]

export function FeedPage() {
  const { data, isLoading, isError } = useShipping()
  const [filter, setFilter] = useState("all")
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const items = data.feedItems.filter(item => filter === "all" || item.category === filter)
  const countOf = (value: string) => value === "all" ? data.feedItems.length : data.feedItems.filter(item => item.category === value).length
  const sourceRows = [
    { label: "官方", tone: "failed" as const, count: data.feedItems.filter(item => item.provenance?.sourceType === "official").length },
    { label: "第三方", tone: "info" as const, count: data.feedItems.filter(item => item.provenance?.sourceType === "third_party").length },
    { label: "模拟数据", tone: "dim" as const, count: data.feedItems.filter(item => item.provenance?.sourceType === "mock").length },
  ]
  const issuingCountryOf = (item: FeedItem) => item.tags?.find(tag => tag.startsWith("issuing_country_"))?.slice("issuing_country_".length)
  const issuingCountryRows = Object.entries(data.feedItems.reduce<Record<string, number>>((acc, item) => {
    const code = issuingCountryOf(item)
    if (code) acc[code] = (acc[code] ?? 0) + 1
    return acc
  }, {})).sort(([a], [b]) => a.localeCompare(b))
  // Experimental official notices are grouped by issuing country (country of the issuing agency, never impact area).
  const sortedItems = [...items].sort((a, b) => (issuingCountryOf(a) ?? "~").localeCompare(issuingCountryOf(b) ?? "~"))
  return (
    <ShippingShell title="航运资讯">
      <SecHead
        eyebrow="信息资讯"
        title="航运资讯"
        description="普通航运资讯留在 Feed；明确运营影响的官方公告和预警才会进入 HOT。"
      />
      <div className="feed-wrap">
        <aside className="filter-panel">
          <h4>分类</h4>
          {categoryOptions.map(option => (
            <button key={option.value} type="button" className={`fbtn${filter === option.value ? " active" : ""}`} onClick={() => setFilter(option.value)}>
              {option.label}
              <em>{countOf(option.value)}</em>
            </button>
          ))}
          <h4>来源</h4>
          {sourceRows.map(row => (
            <div key={row.label} className="sf-row frow">
              <StatusDot tone={row.tone} />
              <span className="lbl grow">{row.label}</span>
              <span className="val">{row.count}</span>
            </div>
          ))}
          {issuingCountryRows.length > 0 && <h4>官方预警·发布国家（实验）</h4>}
          {issuingCountryRows.map(([code, count]) => (
            <div key={code} className="sf-row frow" data-testid="issuing-country-row">
              <span className="lbl grow">{`发布国家 ${code}`}</span>
              <span className="val">{count}</span>
            </div>
          ))}
        </aside>
        {items.length === 0
          ? <div className="glass-panel"><EmptyState icon="i-ph-newspaper" text="当前分类下暂无资讯" /></div>
          : (
              <div className="glass-panel tl">
                {sortedItems.map(item => (
                  <div key={item.id} className="tl-item">
                    <div className="tl-sev">
                      <StatusDot tone={severityTone(item.severity)} pulse={item.severity === "critical"} />
                      <span className="tl-line" />
                    </div>
                    <div className="tl-body">
                      <FeedItemDisplayText item={item} />
                      <div className="tl-chips">
                        <Link to="/feed/$id" params={{ id: item.id }} className="chip">查看详情</Link>
                        <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="chip">打开来源</a>
                        <span className="chip">{formatStatus(item.category)}</span>
                        <ProvenanceBadge provenance={item.provenance} />
                        <StatusBadge stale={item.stale} sourceStatus={item.sourceStatus} />
                        {issuingCountryOf(item) && <span className="chip" data-testid="issuing-country-chip">{`发布国家：${issuingCountryOf(item)}`}</span>}
                        <span className="tl-time">
                          {item.publicationTimeKnown === false ? "发布时间未知" : item.weather?.timeBasis === "received_at" ? `首次接收 ${formatDate(item.publishedAt)}` : formatDate(item.publishedAt)}
                        </span>
                        {item.hotReason && (
                          <span className="chip text-amber-600 dark:text-amber-300">
                            HOT 原因：
                            {item.hotReason}
                          </span>
                        )}
                        {item.tags?.map(tag => <span key={tag} className="chip">{tag}</span>)}
                      </div>
                      {item.weather && <WeatherChips weather={item.weather} />}
                    </div>
                  </div>
                ))}
              </div>
            )}
      </div>
    </ShippingShell>
  )
}

/* ================= 资讯详情（原文阅读，仅结构化 React 渲染） ================= */

const articleCompletenessCopy: Record<ArticleCompletenessStatus, { label: string, tone: string }> = {
  complete: { label: "完整原文", tone: "text-emerald-600 dark:text-emerald-300" },
  summary_only: { label: "仅保存有限摘录（未持久化全文）", tone: "text-amber-600 dark:text-amber-300" },
  incomplete: { label: "正文提取不完整", tone: "text-amber-600 dark:text-amber-300" },
  policy_disallowed: { label: "来源政策未保存正文", tone: "text-rose-600 dark:text-rose-300" },
  authorization_required: { label: "需要授权后才能保存正文", tone: "text-rose-600 dark:text-rose-300" },
  unsupported: { label: "当前内容格式不支持", tone: "text-rose-600 dark:text-rose-300" },
  source_unavailable: { label: "本次无法获取或解析", tone: "text-rose-600 dark:text-rose-300" },
}

const articleTranslationStatusCopy: Record<ArticleTranslationViewStatus, { label: string, tone: string }> = {
  complete: { label: "全文翻译完成", tone: "text-emerald-600 dark:text-emerald-300" },
  partial: { label: "部分翻译（全文尚未完成）", tone: "text-amber-600 dark:text-amber-300" },
  untranslated: { label: "尚未翻译", tone: "text-slate-600 dark:text-slate-300" },
  ineligible: { label: "当前正文不参与翻译", tone: "text-slate-600 dark:text-slate-300" },
}

// Same-language reuse is original text, never a model translation; each fallback
// keeps the original visible instead of hiding or faking a translated block.
// `historical` marks a cached string produced by a different provider/model than
// the one now configured, so it is never presented as the current model's output.
// `rejected` marks a cached string whose list/table skeleton no longer matches the
// stored block: the original is shown and the badge must not claim the call failed.
const articleBlockSourceCopy: Record<ArticleTranslationBlockSource, string | undefined> = {
  translation: undefined,
  historical: "历史缓存（非当前模型）",
  original: "原文已是目标语言",
  pending: "翻译中",
  failed: "翻译失败",
  rejected: "译文结构不符",
  missing: "尚未翻译",
}

/**
 * Renders one block from its original ArticleBlock metadata (heading level,
 * list ordering, table header, caption/href). `text` only substitutes the
 * displayed string, so a translated block keeps the exact source structure.
 */
function ArticleBlockView({ block, text }: { block: ArticleBlock, text?: string }) {
  const href = typeof block.metadata?.href === "string" ? block.metadata.href : undefined
  const display = text ?? block.text
  switch (block.type) {
    case "heading": {
      const level = Number(block.metadata?.level ?? 2)
      if (level <= 1) return <h1 className="article-h">{display}</h1>
      if (level === 2) return <h2 className="article-h">{display}</h2>
      if (level === 3) return <h3 className="article-h">{display}</h3>
      if (level === 4) return <h4 className="article-h">{display}</h4>
      if (level === 5) return <h5 className="article-h">{display}</h5>
      return <h6 className="article-h">{display}</h6>
    }
    case "list": {
      const items = display.split(" • ").filter(Boolean)
      const ordered = block.metadata?.ordered === true
      if (ordered) return <ol className="article-list">{items.map((entry, index) => <li key={index}>{entry}</li>)}</ol>
      return <ul className="article-list">{items.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
    }
    case "table": {
      const rows = display.split("\n").filter(Boolean).map(row => row.split(" | "))
      const hasHeader = block.metadata?.header === true
      return (
        <table className="article-table">
          <tbody>
            {rows.map((cells, rowIndex) => (
              <tr key={rowIndex}>
                {cells.map((cell, cellIndex) => hasHeader && rowIndex === 0
                  ? <th key={cellIndex}>{cell}</th>
                  : <td key={cellIndex}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )
    }
    case "caption":
      return (
        <p className="article-caption">
          {display}
          {href && (
            <>
              {" "}
              <a href={href} target="_blank" rel="noreferrer">链接</a>
            </>
          )}
        </p>
      )
    default:
      return (
        <p className="article-p">
          {display}
          {href && (
            <>
              {" "}
              <a href={href} target="_blank" rel="noreferrer">链接</a>
            </>
          )}
        </p>
      )
  }
}

type ArticleReadingMode = "original" | "zh" | "bilingual"

export function FeedArticlePage({ id }: { id: string }) {
  const [versionId, setVersionId] = useState<string | undefined>(undefined)
  const [mode, setMode] = useState<ArticleReadingMode>("original")
  const { data, isLoading, isError } = useFeedArticle(id, versionId)
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const item = data.feedItem
  const article = data.article
  const translation = article?.translation ?? null
  const version = article?.currentVersion
  // Defence in depth: only pair block translations that belong to the version
  // actually being displayed, so a server-side mixing bug cannot render another
  // version's string inside this version's structure.
  const translationByKey = new Map((translation && version && translation.versionId === version.id ? translation.blocks : []).map(block => [block.blockKey, block]))
  const isCurrent = !versionId || versionId === article?.state.currentVersionId
  const displayedStatus = article ? (isCurrent ? article.state.completenessStatus : article.currentVersion?.completenessStatus) : undefined
  const copy = displayedStatus ? articleCompletenessCopy[displayedStatus] : undefined
  const blocks = article?.blocks ?? []
  const statusCopy = translation && translation.eligible ? articleTranslationStatusCopy[translation.status] : undefined
  const readingMode: ArticleReadingMode = translation?.eligible ? mode : "original"
  return (
    <ShippingShell title={item.title}>
      <SecHead eyebrow="资讯详情" title={item.title} description={item.summary} />
      <div className="glass-panel article-detail">
        <div className="tl-chips">
          <Link to="/feed" className="chip">返回列表</Link>
          <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="chip">打开来源</a>
          <span className="chip">{formatStatus(item.category)}</span>
          <ProvenanceBadge provenance={item.provenance} />
          <span className="tl-time">{item.publicationTimeKnown === false ? "发布时间未知" : item.weather?.timeBasis === "received_at" ? `首次接收 ${formatDate(item.publishedAt)}` : formatDate(item.publishedAt)}</span>
        </div>
        {copy
          ? (
              <p className={copy.tone}>
                正文状态：
                {copy.label}
              </p>
            )
          : <p className="muted">正文尚未获取/未配置，以下为 Feed 摘要。</p>}
        {article && (
          <p className="muted">
            {`抓取时间 ${version ? formatDate(version.fetchedAt) : "-"} · extractor ${version?.extractorVersion ?? "-"} · hash ${(version?.contentHash ?? "").slice(0, 16)}`}
            {!isCurrent ? " · 正在查看历史版本" : ""}
          </p>
        )}
        {isCurrent && article?.state.completenessStatus === "source_unavailable" && version && (
          <p className="text-rose-600 dark:text-rose-300">当前抓取失败，以下仍显示上一次成功版本，并非最新成功结果。</p>
        )}
        {article && blocks.length > 0 && (translation?.eligible
          ? (
              <div className="tl-chips">
                <button type="button" className={`fbtn${readingMode === "original" ? " active" : ""}`} onClick={() => setMode("original")}>原文</button>
                <button type="button" className={`fbtn${readingMode === "zh" ? " active" : ""}`} onClick={() => setMode("zh")}>中文</button>
                <button type="button" className={`fbtn${readingMode === "bilingual" ? " active" : ""}`} onClick={() => setMode("bilingual")}>原文 / 中文</button>
              </div>
            )
          : translation && (
            <p className="muted">本版本不参与翻译：正文不完整或来源仅允许摘录，以下始终显示原文。</p>
          ))}
        {translation && statusCopy && (
          <p className={statusCopy.tone}>
            {`翻译进度：已完成 ${translation.completedCount} / ${translation.total} · ${statusCopy.label}`}
            {translation.originalSameLanguage > 0 ? ` · 其中原文已是目标语言 ${translation.originalSameLanguage}` : ""}
            {translation.historical > 0 ? ` · 其中历史缓存（非当前模型）${translation.historical}` : ""}
          </p>
        )}
        {blocks.length > 0
          ? (
              <article className="article-body">
                {blocks.map((block) => {
                  const blockView = translationByKey.get(block.blockKey)
                  const source: ArticleTranslationBlockSource = blockView?.source ?? "missing"
                  const attribution = blockView?.translatedText ? blockView.translationModel : undefined
                  const badge = [
                    translation ? articleBlockSourceCopy[source] : undefined,
                    attribution && `译文模型：${attribution.model}（${attribution.providerId}）`,
                  ].filter(Boolean).join(" · ")
                  if (readingMode === "zh" && translation?.eligible) {
                    return (
                      <div className="article-block" key={`${block.blockKey}-${block.order}`}>
                        <ArticleBlockView block={block} text={blockView?.translatedText ?? block.text} />
                        {badge && <p className="muted article-block-status">{badge}</p>}
                      </div>
                    )
                  }
                  if (readingMode === "bilingual" && translation?.eligible) {
                    return (
                      <div className="article-block" key={`${block.blockKey}-${block.order}`}>
                        <ArticleBlockView block={block} />
                        <ArticleBlockView block={block} text={blockView?.translatedText ?? block.text} />
                        {badge && <p className="muted article-block-status">{badge}</p>}
                      </div>
                    )
                  }
                  return <ArticleBlockView key={`${block.blockKey}-${block.order}`} block={block} />
                })}
              </article>
            )
          : <p className="article-p">{item.summary}</p>}
        {article && article.versions.length > 0 && (
          <div className="tl-chips">
            <button type="button" className={`fbtn${!versionId ? " active" : ""}`} onClick={() => setVersionId(undefined)}>当前版本</button>
            {article.versions.filter(entry => entry.id !== article.state.currentVersionId).map(entry => (
              <button key={entry.id} type="button" className={`fbtn${versionId === entry.id ? " active" : ""}`} onClick={() => setVersionId(entry.id)}>
                {`${formatDate(entry.fetchedAt)} · ${entry.completenessStatus}`}
              </button>
            ))}
          </div>
        )}
      </div>
    </ShippingShell>
  )
}

/* ================= 国家日历 ================= */

const calendarCountryOptions = [
  { value: "all", label: "全部国家" },
  ...Object.entries(calendarCountries).map(([value, label]) => ({ value, label: `${countryFlags[value] ?? ""} ${label}` })),
]
const calendarYearOptions = (() => {
  const currentYear = new Date().getUTCFullYear()
  return [currentYear - 1, currentYear, currentYear + 1].map(value => ({ value: String(value), label: `${value} 年` }))
})()
const calendarMonthOptions = [
  { value: "all", label: "全年" },
  ...Array.from({ length: 12 }, (_, index) => ({ value: String(index + 1).padStart(2, "0"), label: `${index + 1} 月` })),
]
const calendarTypeOptions = [
  { value: "all", label: "全部类型" },
  { value: "public_holiday", label: "公共假日" },
  { value: "religious", label: "宗教日期" },
  { value: "government_special", label: "政府临时" },
  { value: "observance", label: "纪念/观察日" },
  { value: "company_custom", label: "公司自定义" },
]
const calendarImpactOptions = [
  { value: "all", label: "全部影响" },
  { value: "low", label: "低影响" },
  { value: "medium", label: "中影响" },
  { value: "high", label: "高影响" },
  { value: "critical", label: "关键影响" },
]
const calendarVerificationOptions = [
  { value: "all", label: "全部验证" },
  { value: "verified", label: "已验证" },
  { value: "unverified", label: "待核验" },
]

const calendarSyncStatusLabels: Record<string, string> = {
  synced: "已同步",
  partial_failure: "部分失败",
  uncovered: "未覆盖",
}

const calendarCacheStatusLabels: Record<string, string> = {
  fresh: "缓存新鲜",
  stale: "缓存过期",
  missing: "无缓存",
}

const calendarProviderStatusLabels: Record<string, string> = {
  complete: "Provider 完整",
  partial: "Provider 部分覆盖",
  unknown: "Provider 覆盖未知",
}

export function CalendarPage() {
  const { data, isLoading, isError, refetch } = useShipping()
  const [country, setCountry] = useState("all")
  const [selectedYear, setSelectedYear] = useState(String(new Date().getUTCFullYear()))
  const [month, setMonth] = useState("all")
  const [type, setType] = useState("all")
  const [impact, setImpact] = useState("all")
  const [verification, setVerification] = useState("all")
  const [publicOnly, setPublicOnly] = useState(false)
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "done" | "error">("idle")
  const year = Number(selectedYear)
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const today = new Date().toISOString().slice(0, 10)
  const events = (data.calendarEvents ?? []).filter(event => event.date.startsWith(String(year)) && (month === "all" || event.date.slice(5, 7) === month) && (country === "all" || event.countryCode === country) && (type === "all" || event.type === type) && (impact === "all" || event.businessImpact === impact) && (verification === "all" || (verification === "verified" ? event.verified : !event.verified)) && (!publicOnly || event.isPublicHoliday))
  const coverageStatus = (data.calendarCoverageStatus ?? []).filter(item => item.year === year && (country === "all" || item.countryCode === country))
  const sync = async () => {
    setSyncState("syncing")
    try {
      await myFetch("/shipping/calendar/sync", { method: "POST", body: { year, countries: country === "all" ? undefined : [country] } })
      await refetch()
      setSyncState("done")
    } catch {
      setSyncState("error")
    }
  }
  return (
    <ShippingShell title="国家日历">
      <SecHead
        eyebrow="市场日历"
        title="国家日历"
        description="缓存 CN / TH / ID / MY / PH / VN 的国家假日与运营提醒；宗教日期不默认等同于停工。"
        right={(
          <button type="button" className="btn-gradient" disabled={syncState === "syncing"} onClick={sync}>
            <span className="i-ph-cloud-arrow-down" />
            {syncState === "syncing" ? "同步中…" : "同步年度缓存"}
          </button>
        )}
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs op-65">
        <span>{data.provider.calendar === "mock" ? "当前为 Mock 日历；配置 Calendarific Key 后可同步年度第三方缓存。" : `Provider：${data.provider.calendar}${data.provider.calendarSourceIds?.length ? `（${data.provider.calendarSourceIds.join(" + ")}）` : ""}`}</span>
        {data.calendarAttribution && <a className="text-teal-600 underline decoration-teal-500/40 underline-offset-3 dark:text-teal-300" href="https://calendarific.com/" target="_blank" rel="noreferrer">{data.calendarAttribution}</a>}
      </div>
      {syncState === "error" && <p className="mb-4 text-sm text-rose-600 dark:text-rose-300">同步失败，继续显示本地缓存。</p>}
      <div className="mb-4 rounded-xl border border-slate-200/70 bg-white/50 p-3 text-xs dark:border-white/10 dark:bg-white/5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <strong>覆盖状态</strong>
          <span className="op-65">自动维护当前年＋下一年；Calendarific 的 Provider 覆盖不等同于官方 / Manual 完整覆盖。</span>
        </div>
        {coverageStatus.length === 0
          ? <p className="op-65">当前年份尚无覆盖记录；显示为未覆盖，不代表已验证接口失败。</p>
          : (
              <div className="flex flex-wrap gap-2">
                {coverageStatus.map(item => (
                  <span key={`${item.countryCode}-${item.year}`} className="chip">
                    <span>{item.countryCode}</span>
                    <span>
                      ：
                      {calendarSyncStatusLabels[item.syncStatus] ?? item.syncStatus}
                    </span>
                    <span>
                      {" "}
                      ·
                      {calendarCacheStatusLabels[item.cacheStatus] ?? item.cacheStatus}
                    </span>
                    <span>
                      {" "}
                      ·
                      {calendarProviderStatusLabels[item.providerStatus] ?? item.providerStatus}
                    </span>
                    <span>
                      {" "}
                      ·
                      {item.eventCount}
                      {" "}
                      条
                    </span>
                    {item.errors.length > 0 && (
                      <span>
                        {" "}
                        ·
                        {item.errors.length}
                        {" "}
                        个错误
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}
      </div>
      <div className="cal-wrap">
        <aside className="filter-panel">
          <h4>国家</h4>
          {calendarCountryOptions.map(option => (
            <button key={option.value} type="button" className={`fbtn${country === option.value ? " active" : ""}`} onClick={() => setCountry(option.value)}>
              {option.label}
            </button>
          ))}
          <h4>年份</h4>
          {calendarYearOptions.map(option => (
            <button key={option.value} type="button" className={`fbtn${selectedYear === option.value ? " active" : ""}`} onClick={() => setSelectedYear(option.value)}>
              {option.label}
            </button>
          ))}
          <h4>月份</h4>
          {calendarMonthOptions.map(option => (
            <button key={option.value} type="button" className={`fbtn${month === option.value ? " active" : ""}`} onClick={() => setMonth(option.value)}>
              {option.label}
            </button>
          ))}
          <h4>类型</h4>
          {calendarTypeOptions.map(option => (
            <button key={option.value} type="button" className={`fbtn${type === option.value ? " active" : ""}`} onClick={() => setType(option.value)}>
              {option.label}
            </button>
          ))}
          <h4>影响</h4>
          {calendarImpactOptions.map(option => (
            <button key={option.value} type="button" className={`fbtn${impact === option.value ? " active" : ""}`} onClick={() => setImpact(option.value)}>
              {option.label}
            </button>
          ))}
          <h4>验证状态</h4>
          {calendarVerificationOptions.map(option => (
            <button key={option.value} type="button" className={`fbtn${verification === option.value ? " active" : ""}`} onClick={() => setVerification(option.value)}>
              {option.label}
            </button>
          ))}
          <button type="button" className={`fbtn${publicOnly ? " active" : ""}`} onClick={() => setPublicOnly(value => !value)}>
            仅公共假日
          </button>
        </aside>
        {events.length === 0
          ? <div className="glass-panel"><EmptyState icon="i-ph-calendar-blank" text="当前筛选下暂无已缓存事件" /></div>
          : <div className="cal-grid">{events.map(event => <CalendarCard key={event.id} event={event} today={today} />)}</div>}
      </div>
    </ShippingShell>
  )
}

/* ================= 设置 ================= */

const settingsCongestionOptions = [
  { value: "low", label: "低" },
  { value: "medium", label: "中" },
  { value: "high", label: "高" },
  { value: "critical", label: "严重" },
]

const translationStateLabels: Record<TranslationStatusResponse["state"], { label: string, tone: "fresh" | "watch" | "failed" | "dim" }> = {
  disabled: { label: "已关闭", tone: "dim" },
  binding_unavailable: { label: "翻译绑定不可用", tone: "watch" },
  budget_unavailable: { label: "翻译预算不可用", tone: "watch" },
  budget_zero: { label: "预算为零", tone: "watch" },
  budget_exhausted: { label: "预算耗尽", tone: "watch" },
  secret_missing: { label: "服务商密钥未配置", tone: "watch" },
  provider_blocked: { label: "服务商已暂停", tone: "failed" },
  ready: { label: "可用", tone: "fresh" },
}

const translationErrorLabels: Record<string, string> = {
  translation_disabled: "请先开启自动翻译",
  translation_budget_zero: "请先设置月度预算",
  translation_budget_exhausted: "本月预算已用完",
  translation_secret_missing: "请先配置 DeepSeek API Key",
  translation_provider_not_allowed: "历史诊断要求使用 DeepSeek",
  translation_model_not_allowed: "历史诊断要求使用 deepseek-v4-flash",
  binding_missing: "请先在步骤绑定中为「翻译」选择模型",
  model_missing: "绑定的模型已不存在",
  model_disabled: "绑定的模型已禁用",
  provider_missing: "绑定的服务商已不存在",
  provider_disabled: "绑定的服务商已禁用",
  purpose_mismatch: "翻译步骤需要聊天模型",
  paid_budget_zero: "共享月池或翻译子额度为零",
  paid_budget_exhausted: "本月共享月池或翻译子额度的余量不足",
  paid_budget_unconfigured: "请先配置共享 LLM 月池",
  paid_budget_currency_mismatch: "模型计价、共享月池和翻译子额度需使用相同币种",
  paid_budget_currency_mixed: "本月已有多币种费用，无法核对预算",
  paid_budget_currency_unknown: "本月有币种未知的费用，无法核对预算",
  paid_budget_scope_invalid: "翻译月度子额度无效",
  paid_secret_missing: "请在模型服务商设置中配置绑定服务商的密钥",
  auth_failed: "API Key 无效",
  provider_forbidden: "服务权限不足",
  entitlement_missing: "服务权限不足",
  provider_timeout: "服务商请求超时",
  provider_unavailable: "服务商暂时不可用",
  provider_contract_changed: "服务商返回格式异常",
  managed_by_environment: "API Key 已由服务器环境变量管理",
  secret_required: "请输入 API Key",
  secret_too_long: "API Key 长度超出限制",
  secret_payload_invalid: "API Key 请求格式无效",
  secret_store_failed: "API Key 保存失败",
  request_failed: "请求失败，请稍后重试",
}

function translationErrorLabel(code?: string) {
  return translationErrorLabels[code ?? "request_failed"] ?? translationErrorLabels.request_failed
}

function apiErrorCode(error: unknown): string {
  if (error && typeof error === "object") {
    const value = error as { data?: unknown, response?: { _data?: unknown } }
    const payload = value.data ?? value.response?._data
    if (payload && typeof payload === "object" && typeof (payload as { message?: unknown }).message === "string") {
      const message = (payload as { message: string }).message
      return /^[a-z0-9_]+$/.test(message) ? message : "request_failed"
    }
  }
  return "request_failed"
}

function formatTranslationAmount(value: number | null | undefined, currency: string | null | undefined) {
  if (value == null || !currency) return "—"
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 6 })} ${currency}`
}

export function SettingsPage() {
  const { data, isLoading, isError, refetch } = useShipping()
  const { data: translationStatus, isLoading: translationStatusLoading, isError: translationStatusError, refetch: refetchTranslationStatus } = useTranslationStatus()
  const { data: translationSecret, isLoading: translationSecretLoading, refetch: refetchTranslationSecret } = useTranslationSecret()
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [refreshInterval, setRefreshInterval] = useState(15)
  const [retentionDays, setRetentionDays] = useState(30)
  const [congestionLevel, setCongestionLevel] = useState("high")
  const [translationEnabled, setTranslationEnabled] = useState(defaultTranslationSettings.enabled)
  const [translationBudgetDraft, setTranslationBudgetDraft] = useState<{ amount: string, currency: string }>()
  const [secretInput, setSecretInput] = useState("")
  const [secretActionState, setSecretActionState] = useState<"idle" | "saving" | "saved" | "deleting" | "error">("idle")
  const [deleteConfirmation, setDeleteConfirmation] = useState(false)
  const [testState, setTestState] = useState<"idle" | "testing" | "success" | "error">("idle")
  const [testResult, setTestResult] = useState<{ providerId: string, model: string, cacheHit: boolean, providerCalled: boolean }>()
  const [testError, setTestError] = useState<string>()
  useEffect(() => {
    if (data) {
      setRefreshInterval(data.settings.refreshInterval)
      setRetentionDays(data.settings.retentionDays)
      setCongestionLevel(data.settings.eventThresholds.congestionLevel)
      const translation = data.settings.translation ?? defaultTranslationSettings
      setTranslationEnabled(translation.enabled)
    }
  }, [data])
  if (isLoading) return <ShippingShell><LoadingState /></ShippingShell>
  if (isError || !data) return <ShippingShell><ErrorState /></ShippingShell>
  const staleBudgetCurrency = translationBudgetDraft && translationStatus?.sharedBudgetCurrency
    && translationBudgetDraft.currency !== translationStatus.sharedBudgetCurrency
  const saveSettings = async () => {
    const monthlyBudget = Number(translationBudgetDraft?.amount)
    if (translationBudgetDraft && (
      !translationBudgetDraft.amount.trim() || !Number.isFinite(monthlyBudget) || monthlyBudget < 0 || staleBudgetCurrency
    )) {
      setSaveState("error")
      return
    }
    setSaveState("saving")
    try {
      await myFetch("/shipping/settings", {
        method: "POST",
        body: {
          refreshInterval,
          retentionDays,
          eventThresholds: {
            anchoredHours: data.settings.eventThresholds.anchoredHours,
            delayMinutes: data.settings.eventThresholds.delayMinutes,
            congestionLevel,
          },
          translation: {
            enabled: translationEnabled,
            ...(translationBudgetDraft && { monthlyBudget, budgetCurrency: translationBudgetDraft.currency }),
          },
        },
      })
      await Promise.all([refetch(), refetchTranslationStatus(), refetchTranslationSecret()])
      setTranslationBudgetDraft(undefined)
      setSaveState("saved")
    } catch {
      setSaveState("error")
    }
  }
  const refreshTranslationData = async () => {
    await Promise.all([refetchTranslationStatus(), refetchTranslationSecret()])
  }
  const saveSecret = async () => {
    if (translationSecret?.source === "environment") return
    setSecretActionState("saving")
    try {
      await myFetch("/shipping/translation/secret", { method: "POST", body: { apiKey: secretInput } })
      setSecretInput("")
      await refreshTranslationData()
      setSecretActionState("saved")
    } catch {
      setSecretActionState("error")
    }
  }
  const deleteSecret = async () => {
    if (translationSecret?.source !== "file") return
    if (!deleteConfirmation) {
      setDeleteConfirmation(true)
      return
    }
    setSecretActionState("deleting")
    setDeleteConfirmation(false)
    try {
      await myFetch("/shipping/translation/secret", { method: "DELETE" })
      setSecretInput("")
      await refreshTranslationData()
      setSecretActionState("saved")
    } catch {
      setSecretActionState("error")
    }
  }
  const testTranslation = async () => {
    setTestState("testing")
    setTestResult(undefined)
    setTestError(undefined)
    try {
      const result = await myFetch<{ ok: boolean, providerId: string, model: string, cacheHit: boolean, providerCalled: boolean }>("/shipping/translation/test", { method: "POST", body: {} })
      setTestResult(result)
      setTestState("success")
      await refetchTranslationStatus()
    } catch (error) {
      setTestError(apiErrorCode(error))
      setTestState("error")
      await refetchTranslationStatus()
    }
  }
  const weatherAlertLabel = data.provider.weatherAlerts === "public" && data.providerFreshness?.weatherAlerts?.sourceStatus === "never_succeeded"
    ? "public · 无已验证来源"
    : data.provider.weatherAlerts
  const currentTranslation = data.settings.translation ?? defaultTranslationSettings
  const statusPresentation = translationStatus
    ? translationStateLabels[translationStatus.state]
    : { label: translationStatusLoading ? "读取中…" : "状态不可用", tone: "dim" as const }
  const statusReason = translationStatus?.bindingReason ?? translationStatus?.gateCode ?? translationStatus?.providerBlockCode
  const environmentManaged = translationSecret?.source === "environment"
  const savedBudgetCurrency = currentTranslation.budgetCurrency ?? "USD"
  const sharedBudgetCurrency = translationStatus?.sharedBudgetCurrency ?? savedBudgetCurrency
  const budgetInputLabel = `翻译月度子额度（${translationBudgetDraft?.currency ?? savedBudgetCurrency}）`
  return (
    <ShippingShell title="设置">
      <SecHead eyebrow="本地配置" title="设置" description="配置刷新间隔、港口拥堵事件阈值与数据保留。港口关注在港口列表/详情中单独保存。" />
      <div className="glass-panel max-w-2xl p-6">
        <label className="setting-row">
          <span>
            <strong>刷新间隔</strong>
            <small>本地数据刷新间隔（分钟）</small>
          </span>
          <input className="setting-input" value={refreshInterval} onChange={e => setRefreshInterval(Number(e.target.value))} type="number" min="1" />
        </label>
        <label className="setting-row">
          <span>
            <strong>拥堵阈值</strong>
            <small>达到或超过此港口等级时告警</small>
          </span>
          <Segmented id="settings-congestion" options={settingsCongestionOptions} value={congestionLevel} onChange={setCongestionLevel} />
        </label>
        <label className="setting-row">
          <span>
            <strong>数据保留</strong>
            <small>事件和资讯的保留天数</small>
          </span>
          <input className="setting-input" value={retentionDays} onChange={e => setRetentionDays(Number(e.target.value))} type="number" min="1" />
        </label>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <motion.button
            whileTap={{ scale: 0.96 }}
            disabled={saveState === "saving"}
            className={`btn-gradient ${saveState === "saved" ? "saved" : saveState === "error" ? "error" : ""}`}
            onClick={saveSettings}
          >
            {saveState === "saved"
              ? (
                  <>
                    <span className="i-ph-check-circle" />
                    已在本地保存
                  </>
                )
              : saveState === "error"
                ? (
                    <>
                      <span className="i-ph-warning-circle" />
                      保存失败，点击重试
                    </>
                  )
                : saveState === "saving"
                  ? (
                      <>
                        <span className="i-ph-circle-notch animate-spin" />
                        保存中…
                      </>
                    )
                  : (
                      <>
                        <span className="i-ph-floppy-disk" />
                        保存设置
                      </>
                    )}
          </motion.button>
          <div className="flex flex-wrap gap-2">
            <ProviderChip label="天气" value={data.provider.weather} />
            <ProviderChip label="官方预警" value={weatherAlertLabel} />
            <ProviderChip label="港口" value={data.provider.port} />
            <ProviderChip label="资讯" value={data.provider.feed} />
            <ProviderChip label="日历" value={data.provider.calendar} />
          </div>
        </div>
        <p className="mt-4 text-xs op-60">数据源：Open-Meteo Marine（天气模型）、JMA / TMD / BMKG（官方天气预警，可选 public / experimental）、Portcast 公共港口页面（低频公开字段）、Shipping Feed（默认 Mock，可选公开 RSS/官方公告）与内置国家日历参考。</p>
      </div>
      <SecHead eyebrow="可选增强" title="AI 翻译" description="模型由下方「模型服务商」的「翻译」步骤绑定选择。" />
      <section className="glass-panel translation-panel max-w-2xl p-6" aria-label="AI 翻译设置">
        <div className="translation-status-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider op-60">当前状态</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusDot tone={statusPresentation.tone} />
                <strong>{statusPresentation.label}</strong>
              </div>
            </div>
            {translationStatus?.providerId && translationStatus.model && (
              <span className="chip" data-testid="translation-active-model">{`${translationStatus.providerId} · ${translationStatus.model}`}</span>
            )}
          </div>
          {translationStatusError
            ? <p className="mt-3 text-sm text-rose-600 dark:text-rose-300">翻译状态暂时无法读取。</p>
            : statusReason && <p className="mt-3 text-sm" data-testid="translation-status-reason">{translationErrorLabel(statusReason)}</p>}
        </div>

        <div className="setting-row">
          <span>
            <strong>自动翻译</strong>
            <small>后台自动翻译符合条件的资讯，费用计入共享 LLM 月池。</small>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={translationEnabled}
            aria-label="自动翻译"
            className={`translation-switch${translationEnabled ? " on" : ""}`}
            onClick={() => setTranslationEnabled(value => !value)}
          >
            <span className="translation-switch-thumb" />
            <span>{translationEnabled ? "ON" : "OFF"}</span>
          </button>
        </div>
        <div className="setting-row">
          <span>
            <strong>目标语言</strong>
            <small>当前仅支持简体中文。</small>
          </span>
          <span className="setting-readonly">简体中文（zh-CN）</span>
        </div>
        <div className="setting-row">
          <span>
            <strong>{budgetInputLabel}</strong>
            <small>共享 LLM 月池内的翻译支出上限。</small>
            {staleBudgetCurrency
              ? <small>{`共享月池币种已变更为 ${sharedBudgetCurrency}，请重新填写金额。`}</small>
              : sharedBudgetCurrency !== savedBudgetCurrency && !translationBudgetDraft
                ? <small>{`编辑金额时按共享月池币种 ${sharedBudgetCurrency} 保存。`}</small>
                : null}
          </span>
          <input
            className="setting-input"
            value={translationBudgetDraft?.amount ?? currentTranslation.monthlyBudget}
            onChange={event => setTranslationBudgetDraft({ amount: event.target.value, currency: sharedBudgetCurrency })}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            aria-label={budgetInputLabel}
          />
        </div>

        <div className="translation-usage-grid">
          <div>
            <strong>
              {formatTranslationAmount(translationStatus?.estimatedMonthSpend, translationStatus?.currency)}
              {" "}
              /
              {" "}
              {formatTranslationAmount(currentTranslation.monthlyBudget, savedBudgetCurrency)}
            </strong>
            <small>本月已计及预留 / 翻译子额度</small>
          </div>
          <div>
            <strong>{translationStatus?.usage.requestCount ?? 0}</strong>
            <small>当前服务商本月翻译请求</small>
          </div>
          <div>
            <strong>
              {translationStatus?.usage.successCount ?? 0}
              {" "}
              /
              {" "}
              {translationStatus?.usage.failureCount ?? 0}
            </strong>
            <small>成功 / 失败</small>
          </div>
          <div>
            <strong>
              {translationStatus?.cache.succeeded ?? 0}
              {" "}
              /
              {" "}
              {translationStatus?.cache.pending ?? 0}
              {" "}
              /
              {" "}
              {translationStatus?.cache.failed ?? 0}
            </strong>
            <small>缓存成功 / 等待 / 失败</small>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            className="btn-gradient"
            disabled={saveState === "saving"}
            onClick={saveSettings}
          >
            <span className={saveState === "saving" ? "i-ph-circle-notch animate-spin" : "i-ph-floppy-disk"} />
            {saveState === "saving" ? "保存中…" : saveState === "saved" ? "翻译设置已保存" : "保存翻译设置"}
          </motion.button>
        </div>
        <details className="mt-6">
          <summary className="text-sm font-semibold">历史 DeepSeek 诊断</summary>
          <p className="mt-2 text-xs op-65">此工具使用固定的 deepseek-v4-flash 与服务端测试文本。</p>
          <div className="setting-row">
            <span>
              <strong>API Key</strong>
              <small>{environmentManaged ? "API Key 已由服务器环境变量管理。" : "输入新的 Key 时才会提交，旧 Key 不会回填到输入框。"}</small>
            </span>
            <div className="translation-control">
              <span className="text-sm font-semibold">{translationSecretLoading ? "读取中…" : translationSecret?.configured ? `已配置 · ${translationSecret.maskedLast4 ?? "****"}` : "未配置"}</span>
              <input
                className="setting-input translation-secret-input"
                type="password"
                value={secretInput}
                autoComplete="new-password"
                placeholder="输入新的 DeepSeek API Key"
                aria-label="DeepSeek API Key"
                disabled={environmentManaged || secretActionState === "saving" || secretActionState === "deleting"}
                onChange={event => setSecretInput(event.target.value)}
              />
              <div className="translation-actions-row">
                <button type="button" className="btn-ghost" disabled={environmentManaged || !secretInput.trim() || secretActionState === "saving"} onClick={saveSecret}>
                  {secretActionState === "saving" ? "保存中…" : "修改密钥"}
                </button>
                <button type="button" className="btn-ghost" disabled={environmentManaged || translationSecret?.source !== "file" || secretActionState === "deleting"} onClick={deleteSecret}>
                  {secretActionState === "deleting" ? "删除中…" : deleteConfirmation ? "确认删除" : "删除"}
                </button>
              </div>
              {environmentManaged && <small className="text-xs op-65">网页不能修改或删除环境变量 Secret。</small>}
              {secretActionState === "saved" && <small className="text-xs text-emerald-600 dark:text-emerald-300">API Key 状态已更新。</small>}
              {secretActionState === "error" && <small className="text-xs text-rose-600 dark:text-rose-300">{translationErrorLabel("secret_store_failed")}</small>}
            </div>
          </div>
          <button type="button" className="btn-ghost" disabled={testState === "testing"} onClick={testTranslation}>
            <span className={testState === "testing" ? "i-ph-circle-notch animate-spin" : "i-ph-plug"} />
            {testState === "testing" ? "测试中…" : "运行历史诊断"}
          </button>
          {testState === "success" && testResult && (
            <p className="mt-2 text-sm text-emerald-600 dark:text-emerald-300">
              连接测试成功 ·
              {testResult.providerId}
              {" "}
              ·
              {testResult.model}
              {" "}
              ·
              {testResult.cacheHit ? "使用缓存测试结果" : testResult.providerCalled ? "已连接 Provider" : "测试完成"}
            </p>
          )}
          {testState === "error" && <p className="mt-2 text-sm text-rose-600 dark:text-rose-300">{translationErrorLabel(testError)}</p>}
        </details>
      </section>
      <LlmSettingsPanel />
    </ShippingShell>
  )
}

/* ================= 日历共享子组件 ================= */

const calendarTypeLabels: Record<string, string> = {
  public_holiday: "公共假日",
  observance: "观察日",
  religious: "宗教日期",
  commercial: "商业日期",
  government_special: "政府临时假日",
  company_custom: "公司自定义",
}

const calendarImpactLabels: Record<string, string> = { low: "低影响", medium: "中影响", high: "高影响", critical: "关键" }
const calendarScopeLabels: Record<string, string> = { national: "全国范围", subdivision: "地方范围", unknown: "范围待核实" }

function formatCalendarDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
}

function CalendarListRow({ event, today }: { event: CalendarEvent, today: string }) {
  const days = daysUntilCalendarEvent(event.date, today)
  return (
    <div className="list-row">
      <span className="flex min-w-0 items-center gap-2">
        <StatusDot tone={event.businessImpact === "critical" || event.businessImpact === "high" ? "failed" : event.businessImpact === "medium" ? "watch" : "info"} />
        <span className="truncate font-semibold">{event.name}</span>
      </span>
      <span className="shrink-0 text-xs op-65">
        {days === 0 ? "今天" : `${days} 天后`}
        {" · "}
        {event.countryCode}
      </span>
    </div>
  )
}

function CalendarCard({ event, today }: { event: CalendarEvent, today: string }) {
  const days = daysUntilCalendarEvent(event.date, today)
  const parts = event.date.split("-")
  return (
    <div className="glass-panel tile cal-card">
      <div className="cal-head">
        <span className="cal-date">
          {parts[2]}
          <span>
            {Number(parts[1])}
            月
          </span>
        </span>
        <span className="cal-flag">
          {countryFlags[event.countryCode] ?? ""}
          {" "}
          {calendarCountries[event.countryCode]}
        </span>
      </div>
      <h4>{event.name}</h4>
      <div className="cal-chips">
        <span className="chip">{calendarTypeLabels[event.type] ?? event.type}</span>
        {event.scope && (
          <span className="chip">
            {calendarScopeLabels[event.scope] ?? event.scope}
            {event.scope === "subdivision" && event.scopeLabel ? ` · ${event.scopeLabel}` : ""}
          </span>
        )}
        <span className="chip">{calendarImpactLabels[event.businessImpact] ?? event.businessImpact}</span>
        <span className="chip">{event.verified ? "已验证" : "待核验"}</span>
      </div>
      <p className="cal-note">
        {formatCalendarDate(event.date)}
        {" · "}
        {days < 0 ? "已过期" : days === 0 ? "今天" : `${days} 天后`}
        {event.scope === "national" ? " · 全国公共假日" : event.scope === "subdivision" ? " · 地方公共假日" : event.scope === "unknown" ? " · 范围待核实" : event.isPublicHoliday ? " · 公共假日" : ""}
        {event.conflictFlag ? " · 存在来源冲突" : ""}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs op-70">
        <ProvenanceBadge provenance={event.provenance} />
        <StatusBadge stale={event.stale} sourceStatus={event.sourceStatus} />
        {event.sourceUrl && <a className="text-teal-600 underline decoration-teal-500/40 underline-offset-3 dark:text-teal-300" href={event.sourceUrl} target="_blank" rel="noreferrer">来源</a>}
      </div>
    </div>
  )
}
