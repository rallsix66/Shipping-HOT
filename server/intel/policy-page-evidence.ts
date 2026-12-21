import type { Database } from "db0"
import type { PolicyDetail, PolicyFields, PolicyPageChange, PolicyPageComparison, PolicyVersionView } from "@shared/policy"
import { httpsUrl } from "@shared/policy"
import { isCivilDate } from "@shared/promo-calendar"
import { type DatedParagraph, datedParagraphHash, diffDatedParagraphs, pageContentFingerprint } from "#/intel/policy-page-diff"

export interface PageParagraphIdentity {
  date: string
  hash: string
  excerpt?: { start: number, end: number }
}

function isParagraphIdentity(value: unknown): value is PageParagraphIdentity {
  if (!value || typeof value !== "object") return false
  const paragraph = value as Partial<PageParagraphIdentity>
  return isCivilDate(paragraph.date) && typeof paragraph.hash === "string" && /^[a-f0-9]{64}$/.test(paragraph.hash)
}

/** No paragraph text is saved here. An offset can point only inside the version's already permitted excerpt. */
export function capturePolicyPageEvidence(paragraphs: DatedParagraph[] | undefined, bodyExcerpt: string | null | undefined): PageParagraphIdentity[] | undefined {
  if (!paragraphs?.length || !paragraphs.every(p => isParagraphIdentity(p) && typeof p.text === "string" && p.hash === datedParagraphHash(p.date, p.text))) return undefined
  return paragraphs.map(({ date, hash, text }) => {
    const start = text ? (bodyExcerpt?.indexOf(text) ?? -1) : -1
    return { date, hash, ...(start >= 0 ? { excerpt: { start, end: start + text.length } } : {}) }
  })
}

function pageUrl(value: string): string | null {
  const valid = httpsUrl(value)
  if (!valid) return null
  const url = new URL(valid)
  url.hash = ""
  return url.href
}

function isTikTokPage(snapshot: PolicyFields | null): boolean {
  return snapshot?.category === "ecommerce_platform" && snapshot.platform === "tiktok_shop" && snapshot.sourceType === "platform"
}

interface PageAuditRow {
  version_id: string | null
  source_url: string | null
  detail_json: string | null
}

function excerptFromSnapshot(paragraph: PageParagraphIdentity, savedExcerpt: string | null | undefined): string {
  if (!paragraph.excerpt || !savedExcerpt) return ""
  const { start, end } = paragraph.excerpt
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end <= start || end > savedExcerpt.length) return ""
  const text = savedExcerpt.slice(start, end)
  return paragraph.hash === datedParagraphHash(paragraph.date, text) ? text : ""
}

/** Keep authoritative dated hashes, and only offsets still valid in the exact policy excerpt. */
export function narrowPolicyPageEvidence(
  evidence: readonly PageParagraphIdentity[],
  bodyExcerpt: string | null | undefined,
): PageParagraphIdentity[] | undefined {
  if (!evidence.length || !evidence.every(isParagraphIdentity)) return undefined
  return evidence.map(({ date, hash, excerpt }) => ({
    date,
    hash,
    ...(excerpt && excerptFromSnapshot({ date, hash, excerpt }, bodyExcerpt) ? { excerpt } : {}),
  }))
}

function readVersionParagraphs(row: PageAuditRow | undefined, version: PolicyVersionView): DatedParagraph[] | undefined {
  if (!row?.detail_json || httpsUrl(row.source_url) !== httpsUrl(version.sourceUrl)) return undefined
  try {
    const detail = JSON.parse(row.detail_json) as { pageFingerprint?: unknown, pageEvidence?: unknown }
    const evidence = detail?.pageEvidence
    if (!Array.isArray(evidence) || !evidence.length || !evidence.every(isParagraphIdentity)) return undefined
    const paragraphs = evidence.map(p => ({ date: p.date, hash: p.hash, text: excerptFromSnapshot(p, version.snapshot?.bodyExcerpt) }))
    return detail.pageFingerprint === pageContentFingerprint(paragraphs) ? paragraphs : undefined
  } catch {
    return undefined
  }
}

function compareVersion(
  version: PolicyVersionView,
  previous: PolicyVersionView | undefined,
  audits: Map<string, PageAuditRow>,
): PolicyPageComparison {
  if (!previous) return { state: "unavailable", reason: "no_previous_version" }
  if (!isTikTokPage(version.snapshot) || !isTikTokPage(previous.snapshot)) return { state: "unavailable", reason: "missing_page_evidence" }
  const url = pageUrl(version.sourceUrl)
  if (!url || url !== pageUrl(previous.sourceUrl)) return { state: "unavailable", reason: "different_page" }
  const before = readVersionParagraphs(audits.get(previous.id), previous)
  const after = readVersionParagraphs(audits.get(version.id), version)
  if (!before || !after) return { state: "unavailable", reason: "missing_page_evidence" }
  const diff = diffDatedParagraphs(before, after)
  const changes: PolicyPageChange[] = [
    ...diff.modified.map(({ after }) => ({ kind: "modified" as const, date: after.date, excerpt: after.text || null })),
    ...diff.added.map(added => ({ kind: "added" as const, date: added.date, excerpt: added.text || null })),
  ]
  return {
    state: "compared",
    previousVersionId: previous.id,
    previousVersionNumber: previous.versionNumber,
    changes: changes.sort((a, b) => a.date.localeCompare(b.date)),
  }
}

/** Query-only projection for the existing policy detail endpoint. */
export async function readPolicyPageComparisons(database: Database, { record, versions }: Pick<PolicyDetail, "record" | "versions">): Promise<PolicyVersionView[]> {
  const isTikTokVersion = (version: PolicyVersionView) => isTikTokPage(version.snapshot)
    || (!version.snapshot && version.id === record.currentVersionId && isTikTokPage(record))
  if (!versions.some(isTikTokVersion)) return versions
  const rows = await database.prepare(
    `SELECT version_id, source_url, detail_json FROM policy_auto_audit
     WHERE policy_id = ? AND version_id IS NOT NULL AND outcome IN ('created','updated')
     ORDER BY created_at, rowid`,
  ).all(record.id) as PageAuditRow[]
  const audits = new Map(rows.flatMap(row => row.version_id ? [[row.version_id, row] as const] : []))
  return versions.map((version, index) => isTikTokVersion(version)
    ? { ...version, pageComparison: compareVersion(version, versions[index - 1], audits) }
    : version)
}
