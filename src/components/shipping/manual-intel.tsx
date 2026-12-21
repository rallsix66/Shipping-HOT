import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRef, useState } from "react"
import { annualCountries } from "@shared/annual-calendar"
import type { IntelVersionAnalysis } from "@shared/intel-version-analysis"
import type { ClipAudit } from "@shared/manual-clip"
import { MANUAL_CLIP_SOURCE_ID } from "@shared/manual-clip"
import { MANUAL_IDENTIFY_BODY_MAX, type ManualIdentifyResponse } from "@shared/manual-identify"
import { MANUAL_NOTICE_LIMITS, type ManualNoticeMetadata } from "@shared/manual-notice"
import { shippingChainStageLabels } from "@shared/shipping-chain-stages"
import { ShippingShell } from "./app"
import { ClipImporter } from "./clip-import"
import { FeedPage } from "./pages"
import { myFetch } from "~/utils"
import "./manual-intel.css"

interface Action {
  operator: string
  entered_at: string
  action: string
  outcome: string
}
interface Source {
  id: string
  catalogId: string
  name: string
  urls: string[]
  grade: string
  cadence: string
  focus: string
  historicalOnly: boolean
  persistence: string
  recentActions: Action[]
}
interface Item {
  manualEntry?: { operator: string, enteredAt: string } | null
  id: string
  sourceId: string
  title: string
  canonicalUrl: string | null
  publishedAt: string | null
  firstSeenAt: string
}
interface Detail {
  clip?: ClipAudit | null
  manualLabel: string | null
  manualEntry?: { operator: string, enteredAt: string } | null
  item: Item
  source: { name: string, persistence: string }
  manualActions: Action[]
  selectedVersion: { id: string, publishedAt: string | null, noticeMetadata?: ManualNoticeMetadata | null, analysis?: IntelVersionAnalysis | null, blocks: { blockKey: string, text: string }[] } | null
  versions: { items: { id: string, createdAt: string }[] }
}

const emptyNotice: ManualNoticeMetadata = {
  publicationDate: null,
  effectiveDate: null,
  documentNumber: null,
  noticeType: null,
  summaryZh: null,
}

const noticeFields = [
  { key: "publicationDate", id: "publication-date", label: "发布日期", type: "date" },
  { key: "effectiveDate", id: "effective-date", label: "生效日期", type: "date" },
  { key: "documentNumber", id: "document-number", label: "文号", type: "text", maxLength: MANUAL_NOTICE_LIMITS.documentNumber },
  { key: "noticeType", id: "notice-type", label: "类型", type: "text", maxLength: MANUAL_NOTICE_LIMITS.noticeType },
] as const

const identifyMessages: Record<string, string> = {
  no_model_permission: "这条公告的正文未获准送模。可继续手动填写。",
  paid_budget_zero: "识别预算为零。可继续手动填写。",
  paid_budget_unconfigured: "未设置可用的识别预算。可继续手动填写。",
  paid_budget_exhausted: "识别预算余额不足。可继续手动填写。",
}

const prefilterLabels = { PASS: "通过", BLOCK: "未通过", UNKNOWN: "未确定" } as const

function SavedVersionAnalysis({ analysis }: { analysis?: IntelVersionAnalysis | null }) {
  const conclusion = analysis?.conclusion
  return (
    <section className="manual-analysis" data-testid="intel-manual-analysis" aria-label="已保存的 AI 分析">
      <h4>AI 分析</h4>
      {analysis
        ? (
            <>
              <p className="manual-analysis-note">AI 判断，仅供参考</p>
              <dl className="manual-analysis-values">
                {analysis.eventType && (
                  <>
                    <dt>事件类型</dt>
                    <dd data-testid="intel-manual-analysis-event-type">{analysis.eventType}</dd>
                  </>
                )}
                {analysis.severity !== null && (
                  <>
                    <dt>严重度</dt>
                    <dd data-testid="intel-manual-analysis-severity">{analysis.severity}</dd>
                  </>
                )}
                {analysis.prefilter && (
                  <>
                    <dt>预筛判断</dt>
                    <dd>{prefilterLabels[analysis.prefilter]}</dd>
                  </>
                )}
                <dt>国家</dt>
                <dd data-testid="intel-manual-analysis-countries">
                  {conclusion?.countries.map(code => annualCountries[code as keyof typeof annualCountries] ?? code).join("、") || "未识别"}
                </dd>
                <dt>港口</dt>
                <dd data-testid="intel-manual-analysis-ports">
                  {conclusion?.ports.map(port => port.nameZh ? `${port.nameZh}（${port.unlocode}）` : port.unlocode).join("、") || "未识别"}
                </dd>
                <dt>运输环节</dt>
                <dd data-testid="intel-manual-analysis-chain-stages">
                  {conclusion?.chainStages.map(mark => shippingChainStageLabels.get(mark) ?? mark).join("、") || "未识别"}
                </dd>
                {conclusion?.effectiveFrom && (
                  <>
                    <dt>生效开始</dt>
                    <dd data-testid="intel-manual-analysis-effective-from">
                      <time dateTime={conclusion.effectiveFrom}>{conclusion.effectiveFrom.replace("T", " ")}</time>
                    </dd>
                  </>
                )}
                {conclusion?.effectiveUntil && (
                  <>
                    <dt>生效结束</dt>
                    <dd data-testid="intel-manual-analysis-effective-until">
                      <time dateTime={conclusion.effectiveUntil}>{conclusion.effectiveUntil.replace("T", " ")}</time>
                    </dd>
                  </>
                )}
                {conclusion && conclusion.operationalScope.length > 0 && (
                  <>
                    <dt>措施与例外</dt>
                    <dd data-testid="intel-manual-analysis-operational-scope">
                      {conclusion.operationalScope.map(phrase => <div key={phrase} className="manual-text">{phrase}</div>)}
                    </dd>
                  </>
                )}
              </dl>
              {(analysis.modelNames.length > 0 || analysis.evidence) && (
                <details data-testid="intel-manual-analysis-detail">
                  <summary>模型与原文依据</summary>
                  {analysis.modelNames.length > 0 && <p data-testid="intel-manual-analysis-model">{`模型名称：${analysis.modelNames.join("、")}`}</p>}
                  {analysis.evidence && (
                    <div data-testid="intel-manual-analysis-evidence">
                      <p>所选版本原文摘录</p>
                      <blockquote className="manual-text">{analysis.evidence}</blockquote>
                    </div>
                  )}
                </details>
              )}
            </>
          )
        : <p data-testid="intel-manual-analysis-empty">暂无分析</p>}
    </section>
  )
}

export function FeedRoutePage() {
  const [legacy, setLegacy] = useState(false)
  if (legacy) {
    return (
      <>
        <button type="button" className="chip" onClick={() => setLegacy(false)}>返回资讯录入与记录</button>
        <FeedPage />
      </>
    )
  }
  return <ManualIntelPage onLegacy={() => setLegacy(true)} />
}

export function ManualIntelPage({ onLegacy }: { onLegacy: () => void }) {
  const client = useQueryClient()
  const [sourceId, setSourceId] = useState("")
  const [operator, setOperator] = useState("")
  const [url, setUrl] = useState("")
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [publishedAt, setPublishedAt] = useState("")
  const [selected, setSelected] = useState("")
  const [version, setVersion] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState<{ requestId: string, fingerprint: string } | null>(null)
  const [noticeMetadata, setNoticeMetadata] = useState<ManualNoticeMetadata>(emptyNotice)
  const [identifying, setIdentifying] = useState(false)
  const [identifyMessage, setIdentifyMessage] = useState("")
  const draftRevision = useRef(0)
  const identifyInFlight = useRef(false)
  const sources = useQuery({ queryKey: ["intel-manual"], queryFn: () => myFetch<{ items: Source[] }>("/shipping/intel/manual"), retry: false })
  const items = useQuery({ queryKey: ["intel-items", sourceId], queryFn: () => myFetch<{ items: Item[], hasMore: boolean }>(`/shipping/intel/items?limit=50${sourceId ? `&sourceId=${encodeURIComponent(sourceId)}` : ""}`), retry: false })
  const detail = useQuery({ queryKey: ["intel-item", selected, version], queryFn: () => myFetch<Detail>(`/shipping/intel/items/${encodeURIComponent(selected)}${version ? `?versionId=${encodeURIComponent(version)}` : ""}`), enabled: Boolean(selected), retry: false })
  const source = sources.data?.items.find(row => row.id === sourceId)
  const canEnter = Boolean(source && !source.historicalOnly && sourceId !== MANUAL_CLIP_SOURCE_ID)
  const canIdentify = canEnter && !!url.trim() && !!body.trim()
  const savedNotice = detail.data?.selectedVersion?.noticeMetadata

  function draftEdited() {
    draftRevision.current++
    setIdentifyMessage("")
  }

  function resetNoticeDraft() {
    draftEdited()
    setUrl("")
    setBody("")
    setTitle("")
    setPublishedAt("")
    setNoticeMetadata(emptyNotice)
  }

  function editNotice(key: keyof ManualNoticeMetadata, value: string) {
    draftEdited()
    setNoticeMetadata({ ...noticeMetadata, [key]: value || null })
  }

  async function identify() {
    if (!canIdentify || busy || identifyInFlight.current) return
    if (body.trim().length > MANUAL_IDENTIFY_BODY_MAX) {
      setIdentifyMessage(`每次可识别最多 ${MANUAL_IDENTIFY_BODY_MAX} 字的正文。可缩短正文或继续手动填写。`)
      return
    }
    const revision = draftRevision.current
    identifyInFlight.current = true
    setIdentifying(true)
    setIdentifyMessage("")
    try {
      const result = await myFetch<ManualIdentifyResponse>("/shipping/intel/manual/identify", { method: "POST", body: { sourceId, url, body }, timeout: 35_000 })
      if (revision !== draftRevision.current) {
        setIdentifyMessage("表单已修改，本次识别结果没有填入。")
        return
      }
      if (!result.ok) {
        setIdentifyMessage(identifyMessages[result.code] ?? "未能识别。可继续手动填写。")
        return
      }
      const { title: suggestedTitle, ...suggestedNotice } = result.suggestions
      setTitle(suggestedTitle ?? "")
      setNoticeMetadata(suggestedNotice)
      setIdentifyMessage("已填入识别建议。请核对或修改后保存。")
    } catch {
      if (revision === draftRevision.current) setIdentifyMessage("未能识别。可继续手动填写。")
    } finally {
      identifyInFlight.current = false
      setIdentifying(false)
    }
  }

  async function save(action: "submit" | "checked_empty") {
    if (busy || !canEnter) return
    draftEdited()
    const revision = draftRevision.current
    const data = action === "submit"
      ? {
          sourceId,
          operator,
          action,
          url,
          title,
          publishedAt,
          ...(source?.persistence === "disallowed" ? {} : { body }),
          ...(Object.values(noticeMetadata).some(value => value?.trim()) ? { noticeMetadata } : {}),
        }
      : { sourceId, operator, action }
    const fingerprint = JSON.stringify(data)
    const requestId = pending?.fingerprint === fingerprint ? pending.requestId : crypto.randomUUID()
    setPending({ requestId, fingerprint })
    setBusy(true)
    setMessage("")
    try {
      const result = await myFetch<{ outcome: string, itemId?: string }>("/shipping/intel/manual", { method: "POST", body: { ...data, requestId } })
      const savedMessage = result.outcome === "checked_empty" ? "已记录：查看后无新内容。不是抓取成功或来源已验证。" : `已保存：${result.outcome}。人工录入不代表已核实港口影响。`
      setMessage(savedMessage)
      setPending(null)
      if (result.itemId && revision === draftRevision.current) {
        resetNoticeDraft()
        setSelected(result.itemId)
        setVersion("")
      }
      try {
        await client.invalidateQueries({ queryKey: ["intel-manual"] }, { throwOnError: true })
        await client.invalidateQueries({ queryKey: ["intel-items"] }, { throwOnError: true })
        await client.invalidateQueries({ queryKey: ["intel-item"] }, { throwOnError: true })
      } catch {
        setMessage(`${savedMessage} 读取刷新失败，请刷新页面查看已存记录。`)
      }
    } catch {
      setMessage("保存未确认，请检查字段或重试；输入保留，重试沿用同一提交编号。")
    } finally {
      setBusy(false)
    }
  }
  return (
    <ShippingShell title="资讯录入与记录">
      <div className="manual-intel">
        <div className="console-head">
          <h2 className="console-title">资讯录入与记录</h2>
          <button type="button" className="chip" onClick={onLegacy}>已有 Feed 与天气预警</button>
        </div>
        <p>先选来源，再粘贴公告。可直接手填，也可点「识别」生成建议。核对后点「保存人工条目」。正文保存范围由已核实的精确 Feed 产品 URL 决定；同域其他页面仅保存元数据。录入人由本地操作者填写。</p>
        <ClipImporter onSaved={(id) => {
          setSelected(id)
          setVersion("")
          void client.invalidateQueries({ queryKey: ["intel-items"] })
          void client.invalidateQueries({ queryKey: ["intel-item"] })
          void client.invalidateQueries({ queryKey: ["intel-manual"] })
        }}
        />
        <div className="manual-grid">
          <aside className="filter-panel">
            <h3>人工信源检查清单</h3>
            {sources.isPending && <p>读取中</p>}
            {sources.isError && <p role="alert">检查清单读取失败，不能当作没有来源。</p>}
            {!sources.isError && sources.data?.items.map(row => (
              <div key={row.id} className="manual-source">
                <button
                  type="button"
                  className={`fbtn${sourceId === row.id ? " active" : ""}`}
                  data-testid="intel-manual-source"
                  data-source-id={row.id}
                  onClick={() => {
                    if (row.id === sourceId) return
                    resetNoticeDraft()
                    setSourceId(row.id)
                    setMessage("")
                    setSelected("")
                    setVersion("")
                  }}
                >
                  {row.catalogId}
                  {" "}
                  ·
                  {" "}
                  {row.name}
                </button>
                <p>{row.focus}</p>
                <p>
                  建议：
                  {row.cadence}
                  {" "}
                  ·
                  {row.historicalOnly ? "仅历史回放，不开放录入" : `保存许可：${row.persistence}`}
                </p>
                {row.urls.map(link => <a key={link} href={link} target="_blank" rel="noreferrer">自行打开原站</a>)}
                <p>{row.recentActions[0] ? `上次${row.recentActions[0].action === "checked_empty" ? "查看（无新内容）" : "录入"}：${row.recentActions[0].entered_at} · ${row.recentActions[0].operator}` : "尚无查看或录入记录（不是失败）"}</p>
              </div>
            ))}
          </aside>
          <section className="glass-panel">
            <h3>显式人工录入</h3>
            <p>{source ? `${source.catalogId} · 保存许可：${source.persistence}；官方通知/报道属性来自目录，人工提交尚未独立核实。` : "请先选择目录中的来源。"}</p>
            <form onSubmit={(event) => {
              event.preventDefault()
              void save("submit")
            }}
            >
              <label>
                录入人
                <input
                  data-testid="intel-manual-operator"
                  required
                  maxLength={80}
                  value={operator}
                  onChange={(event) => {
                    draftEdited()
                    setOperator(event.target.value)
                  }}
                />
              </label>
              <label>
                原文链接（HTTPS）
                <input
                  data-testid="intel-manual-url"
                  required
                  type="url"
                  maxLength={2048}
                  value={url}
                  onChange={(event) => {
                    draftEdited()
                    setUrl(event.target.value)
                  }}
                />
              </label>
              <label>
                公告正文（纯文本，不接受 HTML）
                <textarea
                  data-testid="intel-manual-body"
                  disabled={!canEnter}
                  maxLength={100000}
                  value={body}
                  onChange={(event) => {
                    draftEdited()
                    setBody(event.target.value)
                  }}
                />
              </label>
              {source?.persistence === "disallowed" && canEnter && <p>此来源仅保存填表字段，正文仅保留在当前表单。</p>}
              {sourceId === MANUAL_CLIP_SOURCE_ID && <p>人工剪藏资料请使用上方插件导入。</p>}
              <div>
                <button
                  className="chip"
                  data-testid="intel-manual-recognize"
                  disabled={busy || identifying || !canIdentify}
                  type="button"
                  onClick={() => void identify()}
                >
                  {identifying ? "识别中…" : "识别"}
                </button>
                <p role="status" data-testid="intel-manual-recognize-message">{identifyMessage}</p>
              </div>
              <label>
                标题
                <input
                  data-testid="intel-manual-title"
                  required
                  maxLength={MANUAL_NOTICE_LIMITS.title}
                  value={title}
                  onChange={(event) => {
                    draftEdited()
                    setTitle(event.target.value)
                  }}
                />
              </label>
              <div className="manual-notice-fields">
                {noticeFields.map(field => (
                  <label key={field.key}>
                    {field.label}
                    <input
                      data-testid={`intel-manual-${field.id}`}
                      type={field.type}
                      maxLength={"maxLength" in field ? field.maxLength : undefined}
                      value={noticeMetadata[field.key] ?? ""}
                      onChange={event => editNotice(field.key, event.target.value)}
                    />
                  </label>
                ))}
              </div>
              <label>
                中文摘要
                <textarea data-testid="intel-manual-summary-zh" className="manual-notice-summary" rows={3} maxLength={MANUAL_NOTICE_LIMITS.summaryZh} value={noticeMetadata.summaryZh ?? ""} onChange={event => editNotice("summaryZh", event.target.value)} />
              </label>
              <label>
                原文发布时间（带时区 ISO；未知留空）
                <input
                  placeholder="2026-10-14T12:00:00+07:00"
                  value={publishedAt}
                  onChange={(event) => {
                    draftEdited()
                    setPublishedAt(event.target.value)
                  }}
                />
              </label>
              <button className="chip" data-testid="intel-manual-save" disabled={busy || !canEnter} type="submit">{busy ? "保存中" : "保存人工条目"}</button>
              <button className="chip" disabled={busy || !canEnter || !operator.trim()} type="button" onClick={() => void save("checked_empty")}>已查看，无新内容</button>
            </form>
            <p role="status">{message}</p>
            <h3>持久化资讯（最多 50 条）</h3>
            {items.isPending && <p>读取中</p>}
            {items.isError && <p role="alert">资讯读取失败；已存记录未删除。</p>}
            {!items.isError && items.data?.items.length === 0 && <p>此筛选暂无已存条目。</p>}
            {!items.isError && items.data?.items.map(item => (
              <article key={item.id} className="manual-source">
                <button
                  type="button"
                  className="fbtn"
                  data-testid="intel-manual-item"
                  onClick={() => {
                    setSelected(item.id)
                    setVersion("")
                  }}
                >
                  {item.title}
                </button>
                <p>
                  原文发布时间：
                  {item.publishedAt ?? "未知"}
                  {" "}
                  · 首次入库：
                  {item.firstSeenAt}
                  （不是发布时间）
                </p>
                {item.manualEntry && <p>{`人工录入 · ${item.manualEntry.operator} · 操作者录入时间：${item.manualEntry.enteredAt}（不是发布时间）`}</p>}
                {item.canonicalUrl && <a href={item.canonicalUrl} target="_blank" rel="noreferrer">原文</a>}
              </article>
            ))}
            {items.data?.hasMore && <p>还有更多记录，本片仅展示前 50 条。</p>}
            {selected && (
              <section>
                <h3>正文与旧版本</h3>
                {detail.isPending && <p>读取中</p>}
                {detail.isError && <p role="alert">详情读取失败</p>}
                {!detail.isError && detail.data && (
                  <>
                    <p>{`所选版本原文发布时间：${detail.data.selectedVersion?.publishedAt ?? "未知"}（不以录入时间代替）`}</p>
                    {detail.data.manualEntry && <p>{`所选版本录入人：${detail.data.manualEntry.operator} · 录入时间：${detail.data.manualEntry.enteredAt}`}</p>}
                    <p>{detail.data.manualLabel ? `${detail.data.manualLabel} · 真实性未独立核验` : "未记录人工提交，保留原有来源"}</p>
                    {detail.data.clip && (
                      <div className="manual-text">
                        <p>{`实际来源地址：${detail.data.clip.actualUrl}`}</p>
                        <p>{`剪藏方式：${detail.data.clip.mode}；浏览器提取时间：${detail.data.clip.capturedAt}（不是发布时间）`}</p>
                        <p>{`原时间证据：${detail.data.clip.date.raw || "未知"}；字段：${detail.data.clip.date.field || "未知"}；角色：${detail.data.clip.date.role}`}</p>
                        {detail.data.clip.verification === "manual_capture_unverified"
                          ? <p>人工私人资料；权利状态未知，未经独立核验。不授予自动采集、公开发布或模型训练许可。</p>
                          : <p>{`权利依据：${detail.data.clip.rights.basis}；范围：${detail.data.clip.rights.scope}；说明：${detail.data.clip.rights.evidence || "无"}；声明人：${detail.data.clip.declaredBy}；声明时间：${detail.data.clip.declaredAt}。用户声明未经独立核验，不授予自动采集、转发或模型使用权限。`}</p>}
                      </div>
                    )}
                    {detail.data.manualActions.map((action, index) => (
                      <p key={index}>
                        录入人：
                        {action.operator}
                        {" "}
                        · 操作者录入时间：
                        {action.entered_at}
                        {" "}
                        ·
                        {action.outcome}
                      </p>
                    ))}
                    <label>
                      版本
                      <select data-testid="intel-manual-version" value={version || detail.data.selectedVersion?.id || ""} onChange={event => setVersion(event.target.value)}>
                        {detail.data.versions.items.map(row => (
                          <option key={row.id} value={row.id}>
                            {row.createdAt}
                            {" "}
                            ·
                            {" "}
                            {row.id}
                          </option>
                        ))}
                      </select>
                    </label>
                    {savedNotice && noticeFields.map(({ key, id, label }) => savedNotice[key] && (
                      <p key={key} className="manual-text" data-testid={`intel-manual-saved-${id}`}>{`${label}：${savedNotice[key]}`}</p>
                    ))}
                    {savedNotice?.summaryZh && <p className="manual-text" data-testid="intel-manual-saved-summary-zh">{`中文摘要：${savedNotice.summaryZh}`}</p>}
                    <SavedVersionAnalysis key={detail.data.selectedVersion?.id} analysis={detail.data.selectedVersion?.analysis} />
                    {detail.data.selectedVersion?.blocks.map(block => <p key={block.blockKey} className="manual-text">{block.text}</p>)}
                  </>
                )}
              </section>
            )}
          </section>
        </div>
      </div>
    </ShippingShell>
  )
}
