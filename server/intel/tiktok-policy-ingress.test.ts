import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { open } from "./__fixtures__/isolated-db"
import { IntelAnalysisRepository, type IntelAnalysisWrite } from "#/database/intel-analysis"
import { PolicyRepository } from "#/database/policy"
import { initShippingTables } from "#/database/shipping"
import { collectIntelSource } from "#/intel/collect"
import { retryPolicyApplyFromExactRun } from "#/intel/llm/offline-analyze-policy"
import { PolicyAutoService } from "#/intel/policy-auto"
import { readPolicyPageComparisons } from "#/intel/policy-page-evidence"
import type { IntelSourceSeed } from "#/intel/sources"

const PAGE: IntelSourceSeed = {
  id: "intel:xx-f02",
  catalogId: "XX-F02",
  name: "TikTok Shop policy fixture",
  kind: "web_list",
  tiktokPolicyPage: true,
  url: "https://seller-vn.tiktok.com/university/essay?knowledge_id=8831988245645057&lang=en",
  persistence: "excerpt_only",
  enabled: false,
  allowedHosts: ["seller-vn.tiktok.com"],
  allowedContentTypes: ["text/html"],
  intervalMs: 3_600_000,
}
const SUMMARY: IntelSourceSeed = {
  ...PAGE,
  id: "fixture:tiktok-policy-summary",
  catalogId: "FIXTURE-TIKTOK-SUMMARY",
  name: "TikTok Shop summary fixture",
  kind: "rss",
  tiktokPolicyPage: undefined,
  url: "https://seller-vn.tiktok.com/fixture/feed",
  allowedContentTypes: ["application/rss+xml"],
}
const NOW = new Date("2026-10-12T02:00:00.000Z")

async function saveFinishedAnalysis(analysis: IntelAnalysisRepository, identity: Pick<IntelAnalysisWrite, "itemId" | "versionId" | "contentHash">) {
  const runId = `fixture:${identity.versionId}`
  const row = { ...identity, runId, status: "completed", provenance: "ai", basis: "fixture" } as const
  await analysis.insert({ ...row, step: "prefilter", output: { decision: "PASS" } })
  await analysis.insert({
    ...row,
    step: "extract",
    output: {
      extract: {
        eventType: "platform_rule",
        countries: ["VN"],
        ports: [],
        cities: [],
        chainStages: [],
        namedEntity: null,
        occurredAt: "2026-03-01",
        effectiveFrom: "2026-03-01",
        effectiveUntil: null,
        numbers: {},
        isOfficialStatement: false,
        isFirstParty: true,
        dimensions: { impact: 1, scope: 1, urgency: 1, actionability: 1 },
        publisher: "TikTok Shop fixture",
        documentNumber: "TIKTOK-POLICY-INGRESS",
        status: "published",
        platform: "tiktok_shop",
      },
    },
  })
  for (const attemptIndex of [1, 2]) await analysis.insert({ ...row, step: "severity", attemptIndex, output: { basis: { severity: 2 } } })
  return runId
}

describe("normal TikTok Shop policy ingress", () => {
  it("binds whole-page dated hashes and saved analysis to each policy version and keeps summary-only versions incomparable", async () => {
    const { native, database, repository: intelRepo } = open()
    await initShippingTables(database, "real")
    const analysis = new IntelAnalysisRepository(database)
    const policies = new PolicyRepository(database)
    const policyAuto = new PolicyAutoService(database, policies)

    async function collectAndPrepare(seed: IntelSourceSeed, body: string) {
      await intelRepo.upsertSource(seed, NOW.toISOString())
      const collected = await collectIntelSource(intelRepo, seed, {
        lookup: async () => [{ address: "93.184.216.34", family: 4 }],
        transport: async (url) => {
          expect(url.href).toBe(seed.url)
          return { status: 200, headers: { "content-type": seed.allowedContentTypes[0]! }, body }
        },
      }, NOW)
      expect(collected.status).toBe("ok_items")
      const [item] = await intelRepo.listItems(seed.id)
      const version = (await intelRepo.getVersion(item!.id, item!.currentVersionId!))!
      const identity = { itemId: item!.id, versionId: version.id, contentHash: version.contentHash }
      const runId = await saveFinishedAnalysis(analysis, identity)
      return { ...identity, db: database, intelRepo, policyAuto, runId, now: () => NOW, isFixture: true }
    }

    try {
      const v1 = await collectAndPrepare(PAGE, readFileSync("server/intel/__fixtures__/tiktok-shop-policy-page-v1.html", "utf8"))
      const first = await retryPolicyApplyFromExactRun(v1)
      const v2 = await collectAndPrepare(PAGE, readFileSync("server/intel/__fixtures__/tiktok-shop-policy-page-v2.html", "utf8"))
      const second = await retryPolicyApplyFromExactRun(v2)
      expect(first.outcome).toBe("created")
      expect(second).toMatchObject({ outcome: "updated", policyId: first.policyId })
      expect(v1.itemId).toBe(v2.itemId)
      expect(v1.versionId).not.toBe(v2.versionId)
      expect(v1.contentHash).not.toBe(v2.contentHash)
      expect(second.record?.fullText).toBeNull()
      expect(second.record!.bodyExcerpt!.length).toBeLessThanOrEqual(280)
      expect(await intelRepo.readPolicyPageEvidence(v2.itemId, v2.versionId, v1.contentHash)).toBeUndefined()
      expect(await intelRepo.readPolicyPageEvidence(v2.itemId, v2.versionId, v2.contentHash)).toHaveLength(3)
      expect(await retryPolicyApplyFromExactRun(v2)).toMatchObject({ versionId: second.versionId })

      const summaryBody = `<rss version="2.0"><channel><title>Fixture feed</title><link>${SUMMARY.url}</link><description>Fixture feed</description><item><title>TikTok Shop policy summary</title><link>${PAGE.url.replace("&", "&amp;")}</link><description>2026-10-03 Short summary with a date, without the source page.</description></item></channel></rss>`
      const summary = await collectAndPrepare(SUMMARY, summaryBody)
      expect(await intelRepo.readPolicyPageEvidence(summary.itemId, summary.versionId, summary.contentHash)).toBeUndefined()
      const third = await retryPolicyApplyFromExactRun(summary)
      expect(third).toMatchObject({ outcome: "updated", policyId: first.policyId })

      const detail = (await policies.detail(first.policyId!, NOW))!
      const versions = await readPolicyPageComparisons(database, detail)
      expect(versions).toHaveLength(3)
      expect(versions.map(version => version.sourceUrl)).toEqual([PAGE.url, PAGE.url, PAGE.url])
      expect(versions[0]?.pageComparison).toEqual({ state: "unavailable", reason: "no_previous_version" })
      const compared = versions[1]?.pageComparison
      expect(compared).toMatchObject({
        state: "compared",
        previousVersionId: first.versionId,
        changes: [
          { kind: "modified", date: "2026-06-15" },
          { kind: "added", date: "2026-10-01" },
        ],
      })
      if (compared?.state === "compared") {
        const excerpt = versions[1]?.snapshot?.bodyExcerpt
        expect(compared.changes.every(change => change.excerpt === null || excerpt?.includes(change.excerpt))).toBe(true)
      }
      expect(versions[2]?.pageComparison).toEqual({ state: "unavailable", reason: "missing_page_evidence" })
      const audit = await policyAuto.listAudit(first.policyId)
      expect(audit.map(row => row.intel_version_id)).toEqual([v1.versionId, v2.versionId, summary.versionId])
      expect(JSON.stringify(audit)).not.toContain("Fixture paragraph C added in v2.")
      expect(native.prepare("SELECT COUNT(*) AS n FROM paid_receipt").get()).toEqual({ n: 0 })
      expect(native.prepare("SELECT COUNT(*) AS n FROM provider_usage").get()).toEqual({ n: 0 })
      expect(native.prepare("SELECT COUNT(*) AS n FROM intel_label_decision").get()).toEqual({ n: 0 })
    } finally {
      native.close()
    }
  })
})
