import { readFileSync } from "node:fs"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import type { PolicyRecordView, PolicyVersionView } from "@shared/policy"
import { PolicyFacts, PolicyHistory, PolicyRows } from "../src/components/shipping/policy-view"
import { consoleNavigation } from "../src/components/shipping/console-navigation"
import { CountryOverviewContent } from "../src/components/shipping/country-overview"

vi.mock("../src/components/shipping/app", () => ({ ShippingShell: () => null }))

const record: PolicyRecordView = {
  id: "fixture-policy",
  category: "customs_tax",
  countryCode: "ID",
  platform: null,
  title: "示例政策 <script>不可执行</script>",
  documentNumber: null,
  publisher: null,
  publishedAt: "2025-01-01",
  effectiveAt: null,
  expiresAt: null,
  status: "published",
  applicableTimezone: null,
  scopeText: null,
  stage: null,
  sourceType: "official",
  sourceUrl: "https://example.org/fixture",
  bodyExcerpt: null,
  fullText: "示例全文",
  basisText: "示例依据",
  enteredBy: "tester",
  isFixture: true,
  entryMethod: "manual",
  currentVersionId: "v2",
  currentVersionNumber: 2,
  displayStatus: "published",
  autoActivated: false,
  datePosition: "timezone_unconfirmed",
  localToday: null,
  supersedesPolicyId: null,
  supersedesRelationKind: null,
  supersededByPolicyId: null,
  supersededByRelationKind: null,
  supersedeSwitchAt: null,
  supersedeSwitchTimezone: null,
  supersedeSwitched: false,
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
}
function version(number: number): PolicyVersionView {
  return {
    id: `v${number}`,
    versionNumber: number,
    status: "published",
    title: `原版本 ${number}`,
    effectiveAt: null,
    changeSummary: `修订 ${number}`,
    sourceUrl: record.sourceUrl,
    createdAt: record.createdAt,
    supersededByVersionId: number === 1 ? "v2" : null,
    enteredBy: "tester",
    snapshot: { ...record, basisText: `独立依据 ${number}`, bodyExcerpt: `版本摘录 ${number}` },
  }
}

describe("policy console honest rendering", () => {
  it.each(["published", "effective"] as const)("renders the actual %s status with a corresponding style", (status) => {
    const html = renderToString(PolicyRows({ records: [{ ...record, displayStatus: status, status }], selectedId: "", state: "ready", onSelect: () => {} }))
    expect(html).toContain(`class="ps ${status}"`)
    const css = readFileSync("src/components/shipping/risk-console.css", "utf8")
    expect(css).toMatch(new RegExp(`\\.ps\\.${status}\\s*\\{[^}]*background:`))
    expect(html).toContain(status === "published" ? "已发布待生效" : "已生效")
  })
  it.each(["loading", "error", "ready"] as const)("keeps %s distinguishable from a successful empty list", (state) => {
    const html = renderToString(PolicyRows({ records: [], selectedId: "", state, onSelect: () => {} }))
    expect(html).toContain(state === "loading" ? "正在读取" : state === "error" ? "无法确认记录数量" : "无记录不代表没有政策变化")
    expect(html).not.toContain("正常")
  })
  it("uses native selected buttons, labels fixtures, and escapes source text", () => {
    const html = renderToString(PolicyRows({ records: [record], selectedId: record.id, state: "ready", onSelect: () => {} }))
    expect(html).toContain("<button type=\"button\"")
    expect(html).toContain("aria-pressed=\"true\"")
    expect(html).toContain("示例 fixture · 非真实公告")
    expect(html).toContain("未定生效日")
    expect(html).toContain("&lt;script&gt;")
    expect(html).not.toContain("<script>")
  })
  it("does not turn a past publication date or unknown zone into current activation", () => {
    const html = renderToString(PolicyFacts({ record }))
    expect(html).toContain("2025-01-01")
    expect(html).toContain("未确认，不自动生效")
    expect(html).toContain("未定")
    expect(html).not.toContain("已生效")
  })
  it.each([
    ["manual", "official", "人工录入", "官方原文"],
    ["auto", "platform", "自动生成", "平台原文"],
    ["auto", "media", "自动生成", "媒体报道"],
  ] as const)("renders %s provenance separately from %s source", (entryMethod, sourceType, method, source) => {
    const html = renderToString(PolicyFacts({ record: { ...record, entryMethod, sourceType } }))
    expect(html).toContain(`<dd data-testid="policy-entry-method">${method}</dd>`)
    expect(html).toMatch(new RegExp(`<dd data-testid="policy-source-type">[^<]*${source}`))
  })

  it("does not label manually entered real records as fixtures", () => {
    const html = renderToString(PolicyRows({ records: [{ ...record, isFixture: false }], selectedId: "", state: "ready", onSelect: () => {} }))
    expect(html).not.toContain("非真实公告")
    expect(html).toContain("aria-pressed=\"false\"")
  })
  it("preserves old version evidence and does not activate a future supersession", () => {
    const html = renderToString(PolicyHistory({ record: { ...record, supersededByPolicyId: "future-policy", supersededByRelationKind: "revised", supersedeSwitchAt: "2026-11-01", supersedeSwitchTimezone: "Asia/Jakarta" }, versions: [version(2), version(1)] }))
    expect(html).toContain("尚未生效，当前状态不变")
    expect(html).toContain("独立依据 1")
    expect(html).toContain("独立依据 2")
    expect(html).toContain("版本摘录 1")
    expect(html).toContain("版本摘录 2")
    expect(html).toContain("data-version=\"1\"")
    expect(html).toContain("data-version=\"2\"")
    expect(html).toContain("已被新版本取代")
  })
  it("shows only the current version's AI explanation and marks independently unsupported sections", () => {
    const older = version(1)
    const current = version(2)
    older.snapshot!.aiExplanation = { summary: { text: "旧摘要专用", quote: "旧版模拟原文" }, impact: null }
    current.snapshot!.aiExplanation = { summary: { text: "新摘要专用", quote: "新版模拟原文" }, impact: null }
    const html = renderToString(PolicyHistory({ record, versions: [older, current] }))
    expect(html).toContain("AI 判断，仅供参考")
    expect(html).toContain("新摘要专用")
    expect(html).toContain("新版模拟原文")
    expect(html).toContain("<p data-testid=\"policy-ai-impact\">依据不足</p>")
    expect(html).not.toContain("旧摘要专用")
    const legacy = renderToString(PolicyHistory({ record, versions: [version(2)] }))
    expect(legacy).toContain("<p data-testid=\"policy-ai-summary\"></p>")
    expect(legacy).not.toContain("依据不足")
  })

  it("does not guess unknown historical relationship types", () => {
    const html = renderToString(PolicyHistory({ record: { ...record, supersedesPolicyId: "legacy", supersedesRelationKind: "unknown" }, versions: [] }))
    expect(html).toContain("关系类型未知")
  })

  it("shows the saved TikTok Shop changes and both version links", () => {
    const platformRecord: PolicyRecordView = { ...record, category: "ecommerce_platform", platform: "tiktok_shop", sourceType: "platform", fullText: null }
    const previous: PolicyVersionView = { ...version(1), sourceUrl: "https://example.org/policy#v1", snapshot: platformRecord }
    const current: PolicyVersionView = {
      ...version(2),
      sourceUrl: "https://example.org/policy#v2",
      snapshot: platformRecord,
      pageComparison: {
        state: "compared",
        previousVersionId: previous.id,
        previousVersionNumber: previous.versionNumber,
        changes: [
          { kind: "modified", date: "2026-06-15", excerpt: "TH、VN、MY <规则>" },
          { kind: "added", date: "2026-10-01", excerpt: null },
        ],
      },
    }
    const html = renderToString(PolicyHistory({ record: platformRecord, versions: [current, previous] }))
    expect(html).toContain("与上一版比较（v1）")
    expect(html).toContain("2026-06-15")
    expect(html).toContain("2026-10-01")
    expect(html).toContain("data-change=\"modified\"")
    expect(html).toContain("data-change=\"added\"")
    expect(html).toContain("TH、VN、MY &lt;规则&gt;")
    expect(html.match(/原文摘录：/g)).toHaveLength(1)
    expect(html).toContain("href=\"https://example.org/policy#v1\"")
    expect(html).toContain("href=\"https://example.org/policy#v2\"")
  })

  it.each(["no_previous_version", "missing_page_evidence"] as const)("explains the unavailable TikTok Shop comparison (%s)", (reason) => {
    const platformRecord: PolicyRecordView = { ...record, category: "ecommerce_platform", platform: "tiktok_shop", sourceType: "platform", fullText: null }
    const current: PolicyVersionView = { ...version(1), snapshot: platformRecord, pageComparison: { state: "unavailable", reason } }
    const html = renderToString(PolicyHistory({ record: platformRecord, versions: [current] }))
    expect(html).toContain("无法比较")
    expect(html).not.toContain("data-testid=\"policy-page-change\"")
  })
})

describe("gradual module opening", () => {
  it("opens only existing routes while retaining all currently usable routes", () => {
    const opened = consoleNavigation.filter(i => i.available).map(i => i.to)
    expect(new Set(opened)).toEqual(new Set(["/", "/ports", "/events", "/feed", "/calendar", "/policies", "/label", "/settings"]))
    for (const route of opened) expect(readFileSync(`src/routes/${route === "/" ? "index" : route.slice(1)}.tsx`, "utf8")).toContain("createFileRoute")
    const unopened = consoleNavigation.filter(i => !i.available)
    expect(new Set(opened).size).toBe(opened.length)
    expect(unopened.map(i => i.label)).toEqual(["天气"])
    for (const item of unopened) expect(item).not.toHaveProperty("to")
  })
  it("mounts the demo overview framework without old HOT statistics or invented risk values", () => {
    const html = renderToString(CountryOverviewContent())
    expect(html.match(/data-testid="country-card"/g)).toHaveLength(6)
    for (const country of ["中国（起运）", "马来西亚", "菲律宾", "越南", "泰国", "印尼"]) expect(html).toContain(country)
    expect(html).toContain("判断来源")
    expect(html).toContain("确认状态")
    expect(html).toContain("未评估")
    expect(html).toContain("不提供延误天数")
    expect(html).not.toMatch(/活跃 HOT|港口概览|资讯快讯|需要关注事项|\+1|[1-5]\/5/)
    const route = readFileSync("src/routes/index.tsx", "utf8")
    expect(route).toContain("<CountryOverviewPage />")
    expect(route).not.toContain("HotPage")
  })
})
