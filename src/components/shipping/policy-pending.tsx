import { useState } from "react"
import type { FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { type PolicyDeclaredStatus, type PolicyListResponse, type PolicyPendingItem, type PolicyPendingListResponse, type PolicyPendingResolveInput, type PolicyPendingResolveResult, type PolicyPlatform, type PolicyTimezone, policyCountries, policyDeclaredStatuses, policyPlatforms, policyTimezones } from "@shared/policy"
import { myFetch } from "~/utils"

const pendingKey = ["policy-pending"] as const
const targetListKey = ["policies", ""] as const
const actions = [
  { value: "new", label: "作为新政策保存", confirm: "确认保存" },
  { value: "revise", label: "作为已有政策的修订", confirm: "确认修订" },
  { value: "ignore", label: "忽略", confirm: "确认忽略" },
] as const
type Action = typeof actions[number]["value"]

const reasonLabels: Record<string, string> = {
  ambiguous_identity: "找到多条可能对应的政策，需要人工选定。",
  missing_document_number: "公告缺少可核实的文号。",
  missing_publisher: "公告缺少可核实的发布方。",
  platform_evidence_insufficient: "现有依据无法确认公告所属平台。",
  status_evidence_insufficient: "现有依据无法确认政策状态。",
}

const errorLabels: Record<string, string> = {
  effective_date_required: "已发布待生效的政策需要填写生效日。",
  effective_status_before_effective_date: "生效日尚未到达，请核对状态和日期。",
  entered_by_required: "请填写确认人。",
  fixture_flag_immutable: "示例公告只能修订示例政策。",
  official_full_text_required: "保存政府公告需要已留存的原文。此条公告仍待确认。",
  platform_excerpt_required: "保存平台规则需要已留存的原文摘录。此条公告仍待确认。",
  platform_required: "请核对并选择公告所属平台。",
  policy_not_found: "找不到该政策。请刷新后重新选择。",
  policy_terminal: "已经废止或被修订替代的政策不能新增版本。",
  policy_version_changed: "目标政策已有新版本，请重新选择。",
  policy_target_mismatch: "所选政策与公告的国家或平台不符。",
  published_after_effective: "生效日早于发布日，请核对日期。",
  source_url_required: "缺少可用的 HTTPS 原文链接。",
  timezone_required: "请选择政策适用时区。",
}

function pendingErrorCode(error: unknown): string | undefined {
  const e = error as { data?: { statusMessage?: string }, statusMessage?: string, message?: string } | null
  return e?.data?.statusMessage ?? e?.statusMessage ?? e?.message
}

interface ReviewForm {
  id: string
  action: Action
  enteredBy: string
  publisher: string
  documentNumber: string
  status: PolicyDeclaredStatus | ""
  platform: PolicyPlatform | ""
  effectiveAt: string
  applicableTimezone: PolicyTimezone | ""
  policyId: string
  expectedVersionId: string | null
}

export function PendingPolicies({ onSaved }: { onSaved: (policyId: string) => void }) {
  const client = useQueryClient()
  const [form, setForm] = useState<ReviewForm | null>(null)
  const [message, setMessage] = useState("")
  const pending = useQuery({
    queryKey: pendingKey,
    queryFn: () => myFetch<PolicyPendingListResponse>("/shipping/policies/pending"),
    retry: false,
    refetchOnWindowFocus: false,
  })
  const targets = useQuery({
    queryKey: targetListKey,
    queryFn: () => myFetch<PolicyListResponse>("/shipping/policies"),
    enabled: form?.action === "revise",
    retry: false,
    refetchOnWindowFocus: false,
  })
  const resolve = useMutation({
    mutationFn: ({ id, body }: { id: string, body: PolicyPendingResolveInput }) =>
      myFetch<PolicyPendingResolveResult>(`/shipping/policies/pending/${encodeURIComponent(id)}/resolve`, { method: "POST", body }),
    onSuccess: (result, { id, body }) => {
      setForm(null)
      client.setQueryData<PolicyPendingListResponse>(pendingKey, current => current && { items: current.items.filter(item => item.id !== id) })
      void client.invalidateQueries({ queryKey: pendingKey })
      const actionMessages = { new: "已保存为新政策。", revise: "已保存为修订，旧版本仍可查看。", ignore: "已忽略该公告。" }
      setMessage(result.alreadyHandled ? "这条公告已处理。" : actionMessages[body.action])
      if (result.policyId) onSaved(result.policyId)
    },
    onError: (error) => {
      if (pendingErrorCode(error) === "policy_version_changed") {
        setForm(current => current ? { ...current, policyId: "", expectedVersionId: null } : null)
        void client.invalidateQueries({ queryKey: targetListKey })
      }
    },
  })
  const errorCode = pendingErrorCode(resolve.error)

  function choose(item: PolicyPendingItem, action: Action) {
    resolve.reset()
    setMessage("")
    setForm({
      id: item.id,
      action,
      enteredBy: "",
      publisher: item.publisher ?? "",
      documentNumber: item.documentNumber ?? "",
      status: item.sourceType === "media" ? "rumor" : item.status ?? "",
      platform: item.platform ?? "",
      effectiveAt: item.effectiveAt ?? "",
      applicableTimezone: item.applicableTimezone ?? "",
      policyId: "",
      expectedVersionId: null,
    })
  }

  function change<K extends keyof ReviewForm>(key: K, value: ReviewForm[K]) {
    setForm(current => current ? { ...current, [key]: value } : null)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form || resolve.isPending) return
    const enteredBy = form.enteredBy.trim()
    if (!enteredBy) return
    const { action } = form
    if (action === "ignore") {
      resolve.mutate({ id: form.id, body: { action, enteredBy } })
      return
    }

    const body: PolicyPendingResolveInput = {
      action,
      enteredBy,
      publisher: form.publisher.trim() || null,
      documentNumber: form.documentNumber.trim() || null,
      status: form.status || null,
      platform: form.platform || null,
      effectiveAt: form.effectiveAt || null,
      applicableTimezone: form.applicableTimezone || null,
    }
    if (action === "revise") {
      if (!form.policyId) return
      body.policyId = form.policyId
      body.expectedVersionId = form.expectedVersionId
    }
    resolve.mutate({ id: form.id, body })
  }

  return (
    <section className="annual-panel pol-pending" data-testid="policy-pending" aria-labelledby="policy-pending-heading">
      <h2 id="policy-pending-heading">
        待确认政策
        {pending.isSuccess && <span className="pol-pending-count" data-testid="policy-pending-count">{pending.data.items.length}</span>}
      </h2>
      {pending.isPending && <p role="status">正在读取待确认政策…</p>}
      {pending.isError && (
        <div role="alert">
          <p>待确认政策读取失败。</p>
          <button type="button" onClick={() => pending.refetch()}>重试待确认列表</button>
        </div>
      )}
      {pending.isSuccess && pending.data.items.length === 0 && <p data-testid="policy-pending-empty">暂无待确认政策。</p>}
      {message && <p role="status" data-testid="policy-pending-message">{message}</p>}
      {pending.data?.items.map((item) => {
        const availableTargets = form?.action === "revise" && form.id === item.id
          ? targets.data?.records.filter(record => record.isFixture === item.isFixture
            && record.countryCode === item.countryCode
            && record.status !== "revised"
            && record.status !== "repealed"
            && !record.supersededByPolicyId
            && (!form.platform || !record.platform || record.platform === form.platform)) ?? []
          : []
        const draft = form?.id === item.id ? form : null
        const target = availableTargets.find(record => record.id === draft?.policyId)
        const statuses = item.sourceType === "media" ? ["rumor"] as const : ["draft", "published", "effective"] as const
        return (
          <article key={item.id} className="pol-pending-item" data-testid="policy-pending-item" data-id={item.id}>
            {item.isFixture && <p className="pol-fixture">示例 · 非真实公告</p>}
            <h3>{item.title}</h3>
            <p data-testid="policy-pending-publisher">{`发布方：${item.publisher ?? "未确认"}`}</p>
            <p data-testid="policy-pending-reason">{`待确认原因：${reasonLabels[item.reason] ?? item.reason}`}</p>
            {item.sourceUrl
              ? <a data-testid="policy-pending-source" href={item.sourceUrl} target="_blank" rel="noreferrer">查看原文 ↗</a>
              : <p>原文链接不可用。</p>}
            <div className="pol-actions pol-pending-actions">
              {actions.map(({ value, label }) => (
                <button
                  type="button"
                  key={value}
                  data-testid={`policy-pending-${value}`}
                  aria-expanded={draft?.action === value}
                  disabled={resolve.isPending}
                  onClick={() => choose(item, value)}
                >
                  {label}
                </button>
              ))}
            </div>
            {draft && (
              <form className="pol-pending-form" onSubmit={submit}>
                <fieldset disabled={resolve.isPending}>
                  <div className="pol-pending-fields">
                    <label className="annual-option">
                      确认人
                      <input data-testid="policy-pending-enteredBy" autoComplete="off" required maxLength={100} value={draft.enteredBy} onChange={event => change("enteredBy", event.target.value)} />
                    </label>
                    {draft.action !== "ignore" && (
                      <>
                        <label className="annual-option">
                          发布方
                          <input data-testid="policy-pending-publisher-input" placeholder={target?.publisher ? `沿用：${target.publisher}` : undefined} maxLength={200} value={draft.publisher} onChange={event => change("publisher", event.target.value)} />
                        </label>
                        <label className="annual-option">
                          文号
                          <input data-testid="policy-pending-documentNumber" placeholder={target?.documentNumber ? `沿用：${target.documentNumber}` : undefined} maxLength={200} value={draft.documentNumber} onChange={event => change("documentNumber", event.target.value)} />
                        </label>
                        <label className="annual-option">
                          政策状态
                          <select data-testid="policy-pending-status" required value={draft.status} onChange={event => change("status", event.target.value as ReviewForm["status"])}>
                            <option value="">选择政策状态</option>
                            {statuses.map(value => <option key={value} value={value}>{policyDeclaredStatuses[value]}</option>)}
                          </select>
                        </label>
                        <label className="annual-option">
                          生效日
                          <input data-testid="policy-pending-effectiveAt" type="date" required={draft.status === "published"} value={draft.effectiveAt} onChange={event => change("effectiveAt", event.target.value)} />
                        </label>
                        {(item.category === "ecommerce_platform" || item.sourceType === "platform" || item.platform) && (
                          <label className="annual-option">
                            平台
                            <select
                              data-testid="policy-pending-platform"
                              required={item.category === "ecommerce_platform" || item.sourceType === "platform"}
                              value={draft.platform}
                              onChange={(event) => {
                                setForm(current => current ? { ...current, platform: event.target.value as ReviewForm["platform"], policyId: "", expectedVersionId: null } : null)
                              }}
                            >
                              <option value="">选择平台</option>
                              {Object.entries(policyPlatforms).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                            </select>
                          </label>
                        )}
                        <label className="annual-option">
                          适用时区
                          <select data-testid="policy-pending-applicableTimezone" required={item.countryCode === "ID"} value={draft.applicableTimezone} onChange={event => change("applicableTimezone", event.target.value as ReviewForm["applicableTimezone"])}>
                            <option value="">{item.countryCode === "ID" ? "选择适用时区" : "按国家默认时区"}</option>
                            {Object.entries(policyTimezones)
                              .filter(([, zone]) => (zone.countries as readonly string[]).includes(item.countryCode))
                              .map(([value, zone]) => <option key={value} value={value}>{zone.label}</option>)}
                          </select>
                        </label>
                      </>
                    )}
                    {draft.action === "revise" && (
                      <label className="annual-option">
                        选择已有政策
                        <select
                          data-testid="policy-pending-target"
                          required
                          disabled={targets.isPending || targets.isError || !availableTargets.length}
                          value={draft.policyId}
                          onChange={(event) => {
                            const selected = availableTargets.find(record => record.id === event.target.value)
                            setForm(current => current ? { ...current, policyId: selected?.id ?? "", expectedVersionId: selected?.currentVersionId ?? null } : null)
                          }}
                        >
                          <option value="">{targets.isPending ? "正在读取已有政策…" : availableTargets.length ? "选择要修订的政策" : "没有可选的政策"}</option>
                          {availableTargets.map(record => <option key={record.id} value={record.id}>{`${record.title} · ${policyCountries[record.countryCode]} · v${record.currentVersionNumber}`}</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                  {draft.action === "revise" && targets.isError && (
                    <p role="alert">
                      已有政策读取失败。
                      <button type="button" onClick={() => targets.refetch()}>重试</button>
                    </p>
                  )}
                  {errorCode && <p role="alert" data-testid="policy-pending-error">{`处理失败：${errorLabels[errorCode] ?? errorCode}`}</p>}
                  <div className="pol-actions">
                    <button
                      type="submit"
                      data-testid="policy-pending-submit"
                      disabled={!draft.enteredBy.trim() || (draft.action === "revise" && !target)}
                    >
                      {resolve.isPending ? "正在处理…" : actions.find(({ value }) => value === draft.action)?.confirm}
                    </button>
                    <button type="button" onClick={() => setForm(null)}>取消</button>
                  </div>
                </fieldset>
              </form>
            )}
          </article>
        )
      })}
    </section>
  )
}
