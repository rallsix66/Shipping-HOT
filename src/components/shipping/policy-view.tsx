import { useState } from "react"
import { type PolicyRecordView, type PolicyVersionView, httpsUrl, policyCategories, policyCountries, policyDeclaredStatuses, policyDisplayLabels, policyPlatforms, policyRelationVerb, policySourceTypes } from "@shared/policy"

export function PolicyRows({ records, selectedId, state, onSelect }: { records: PolicyRecordView[], selectedId: string, state: "loading" | "error" | "ready", onSelect: (id: string) => void }) {
  if (state === "loading") return <p role="status">正在读取政策…</p>
  if (state === "error") return <p role="alert">政策读取失败，请重试。无法确认记录数量。</p>
  if (!records.length) return <p role="status">没有符合条件的记录。无记录不代表没有政策变化。</p>
  return (
    <div className="pol-list">
      {records.map(r => (
        <button type="button" key={r.id} className={`pol-row${r.id === selectedId ? " sel" : ""}`} data-testid="policy-row" data-id={r.id} data-status={r.displayStatus} aria-pressed={r.id === selectedId} onClick={() => onSelect(r.id)}>
          <span className="d">
            {r.effectiveAt ?? "—"}
            <small>{r.effectiveAt ? "生效日" : "未定生效日"}</small>
          </span>
          <span className="who">
            {policyCountries[r.countryCode]}
            {r.platform ? ` · ${policyPlatforms[r.platform]}` : ""}
            <small>{policyCategories[r.category]}</small>
          </span>
          <span className="ttl">
            {r.isFixture && <span className="pol-fixture">示例 fixture · 非真实公告</span>}
            {r.title}
            <small>
              {r.publisher ?? "发布方未填"}
              {" "}
              ·
              {" "}
              {r.documentNumber ?? "文号未填"}
            </small>
          </span>
          <span className={`ps ${r.displayStatus}`}>
            {policyDisplayLabels[r.displayStatus]}
            {r.autoActivated ? "（⚙ 到生效日自动）" : ""}
          </span>
        </button>
      ))}
    </div>
  )
}

export function PolicyFacts({ record: r }: { record: PolicyRecordView }) {
  return (
    <dl className="pol-kv">
      <dt>国家 / 平台</dt>
      <dd>
        {policyCountries[r.countryCode]}
        {" "}
        ·
        {" "}
        {r.platform ? policyPlatforms[r.platform] : "无平台"}
        {" "}
        ·
        {" "}
        {policyCategories[r.category]}
      </dd>
      <dt>发布方</dt>
      <dd>{r.publisher ?? "未填"}</dd>
      <dt>文号</dt>
      <dd>{r.documentNumber ?? "未填"}</dd>
      <dt>发布日</dt>
      <dd>{r.publishedAt ?? "未填"}</dd>
      <dt>生效日</dt>
      <dd>{r.effectiveAt ?? "未定"}</dd>
      <dt>适用时区</dt>
      <dd>{r.applicableTimezone ?? "未确认，不自动生效"}</dd>
      <dt>适用范围</dt>
      <dd>{r.scopeText ?? "未填"}</dd>
      <dt>环节</dt>
      <dd>{r.stage ?? "未填"}</dd>
      <dt>来源类型</dt>
      <dd data-testid="policy-source-type">{policySourceTypes[r.sourceType]}</dd>
      <dt>录入方式</dt>
      <dd data-testid="policy-entry-method">{r.entryMethod === "auto" ? "自动生成" : r.entryMethod === "manual" ? "人工录入" : "未记录"}</dd>
      <dt>录入人</dt>
      <dd>{r.enteredBy}</dd>
    </dl>
  )
}

const pageComparisonReasons = {
  no_previous_version: "无法比较：没有上一版。",
  missing_page_evidence: "无法比较：缺少两个版本的整页比较依据。",
  different_page: "无法比较：两个版本的原文不是同一页面。",
}

function PolicyPageComparison({ comparison, versions }: { comparison: NonNullable<PolicyVersionView["pageComparison"]>, versions: PolicyVersionView[] }) {
  if (comparison.state === "unavailable") {
    return <p data-testid="policy-page-comparison-unavailable">{pageComparisonReasons[comparison.reason]}</p>
  }
  const previousUrl = httpsUrl(versions.find(version => version.id === comparison.previousVersionId)?.sourceUrl)
  return (
    <details data-testid="policy-page-comparison">
      <summary>{`与上一版比较（v${comparison.previousVersionNumber}）`}</summary>
      {previousUrl && <a href={previousUrl} target="_blank" rel="noreferrer">查看上一版原文 ↗</a>}
      {comparison.changes.length
        ? (
            <ul>
              {comparison.changes.map((change, index) => (
                <li key={`${change.kind}-${change.date}-${index}`} data-testid="policy-page-change" data-change={change.kind}>
                  <time dateTime={change.date}>{change.date}</time>
                  {` · ${change.kind === "added" ? "新增" : "修改"}`}
                  {change.excerpt && <p>{`原文摘录：${change.excerpt}`}</p>}
                </li>
              ))}
            </ul>
          )
        : <p>带日期的条款没有新增或修改。</p>}
    </details>
  )
}

function PolicyVersionExplanation({ versions, currentVersionId }: { versions: PolicyVersionView[], currentVersionId: string | null }) {
  const [selectedId, setSelectedId] = useState("")
  const version = versions.find(v => v.id === selectedId)
    ?? versions.find(v => v.id === currentVersionId)
    ?? versions.at(-1)
  if (!version) return null

  const explanation = version.snapshot?.aiExplanation
  const sourceUrl = httpsUrl(version.sourceUrl)
  const quotes = [...new Set([explanation?.summary?.quote, explanation?.impact?.quote].filter(Boolean))]
  return (
    <section className="pol-explanation" data-testid="policy-ai-explanation" aria-label="按版本查看政策解读">
      <div className="pol-explanation-header">
        <label>
          查看版本
          {" "}
          <select data-testid="policy-ai-version" value={version.id} onChange={event => setSelectedId(event.target.value)}>
            {versions.map(row => <option key={row.id} value={row.id}>{`v${row.versionNumber}`}</option>)}
          </select>
        </label>
        {explanation && <span>AI 判断，仅供参考</span>}
      </div>
      <h3>政策摘要</h3>
      <p data-testid="policy-ai-summary">{explanation ? explanation.summary?.text ?? "依据不足" : ""}</p>
      <h3>对我们的影响</h3>
      <p data-testid="policy-ai-impact">{explanation ? explanation.impact?.text ?? "依据不足" : ""}</p>
      <details key={version.id} data-testid="policy-ai-evidence">
        <summary>查看该版本原文依据</summary>
        {quotes.map(quote => <blockquote key={quote}>{quote}</blockquote>)}
        {sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer">查看此版本原文 ↗</a>}
      </details>
    </section>
  )
}

export function PolicyHistory({ record, versions }: { record: PolicyRecordView, versions: PolicyVersionView[] }) {
  return (
    <>
      {(record.supersedesPolicyId || record.supersededByPolicyId) && (
        <p data-testid="policy-relation">
          {record.supersedesPolicyId && `本条${policyRelationVerb(record.supersedesRelationKind)}：${record.supersedesPolicyId}。 `}
          {record.supersededByPolicyId && `${record.supersedeSwitched ? "已被" : `将于 ${record.supersedeSwitchAt}（${record.supersedeSwitchTimezone}）起被`} ${record.supersededByPolicyId} ${policyRelationVerb(record.supersededByRelationKind)}${record.supersedeSwitched ? "" : "（尚未生效，当前状态不变）"}`}
        </p>
      )}
      <PolicyVersionExplanation key={record.id} versions={versions} currentVersionId={record.currentVersionId} />
      <h3>{`版本（${versions.length}，旧版本永久保留）`}</h3>
      {versions.map((v) => {
        const originalUrl = httpsUrl(v.sourceUrl)
        const excerpt = v.snapshot?.bodyExcerpt
        const governmentCopy = v.snapshot?.sourceType === "official" ? v.snapshot.fullText : null
        return (
          <article key={v.id} data-testid="policy-version" data-version={v.versionNumber}>
            <strong>{`v${v.versionNumber} · ${policyDeclaredStatuses[v.status]} · 生效日 ${v.effectiveAt ?? "未定"} · ${v.createdAt.slice(0, 19)}Z · ${v.enteredBy ?? ""}${v.supersededByVersionId ? " · 已被新版本取代" : " · 当前版本"}`}</strong>
            <p>{`标题：${v.title} · 变更：${v.changeSummary ?? ""}`}</p>
            {v.snapshot && <p>{`该版本依据：${v.snapshot.basisText}`}</p>}
            {originalUrl && <a href={originalUrl} target="_blank" rel="noreferrer">查看此版本原文 ↗</a>}
            {v.pageComparison && <PolicyPageComparison comparison={v.pageComparison} versions={versions} />}
            {(excerpt || governmentCopy) && (
              <details data-testid="policy-version-content">
                <summary>查看此版本保留的文本</summary>
                {excerpt && <p>{`原文摘录：${excerpt}`}</p>}
                {governmentCopy && <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{governmentCopy}</pre>}
              </details>
            )}
          </article>
        )
      })}
    </>
  )
}
