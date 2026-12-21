import type { IntelPersistence } from "#/database/intel"
import type { WebListConfig } from "#/intel/sources/config-keys"
import type { JsonListConfig } from "#/intel/sources/json-list"
import type { SourceCaConfig, SourceHeaderLimitConfig } from "#/services/article-fetch-security"
import type { IntelAdaptiveBounds } from "#/intel/adaptive"

/**
 * R2 first-slice seeds. ADR-008: docs/intel-source-catalog.md is the only seed list; every entry here
 * must carry a catalog ID and the exact catalog URL (enforced by test). Persistence is the license scope
 * for stored body text: full = licensed full text, excerpt_only = excerpt, disallowed = metadata only.
 */
export interface IntelSourceSeed {
  id: string
  catalogId: string
  name: string
  kind: "rss" | "atom" | "rdf" | "web_list" | "json_list"
  webList?: WebListConfig
  /** Server-side opt-in for the exact allowed TikTok Shop whole-page source. */
  tiktokPolicyPage?: true
  jsonList?: JsonListConfig
  sourceCa?: SourceCaConfig
  /** Existing secureFetch validator accepts only the fixed Maersk source/URL/32KiB opt-in. */
  sourceHeaderLimit?: SourceHeaderLimitConfig
  url: string
  persistence: IntelPersistence
  enabled: boolean
  allowedHosts: string[]
  allowedContentTypes: string[]
  intervalMs: number
  adaptive?: IntelAdaptiveBounds
}

export const FEED_CONTENT_TYPES = ["application/rss+xml", "application/atom+xml", "application/rdf+xml", "application/xml", "text/xml"]
// Catalog §9b XX-F02. These identities do not register or activate a source.
export const TIKTOK_POLICY_PAGE_SOURCE = {
  id: "intel:xx-f02",
  catalogId: "XX-F02",
  url: "https://seller-vn.tiktok.com/university/essay?knowledge_id=8831988245645057&lang=en",
} as const
export const TIKTOK_POLICY_PAGE_EXTRACTOR = "intel-tiktok-policy-page-v1"

export function isTikTokPolicyPageSource(source: { id: string, catalogId: string, kind: string, url: string, persistence: string }): boolean {
  return source.id === TIKTOK_POLICY_PAGE_SOURCE.id && source.catalogId === TIKTOK_POLICY_PAGE_SOURCE.catalogId
    && source.kind === "web_list" && source.url === TIKTOK_POLICY_PAGE_SOURCE.url && source.persistence === "excerpt_only"
}

const HOUR = 60 * 60 * 1000

export const intelSourceSeeds: readonly IntelSourceSeed[] = [
  {
    id: "intel:th-w01",
    catalogId: "TH-W01",
    name: "TMD CAP alerts",
    kind: "rss",
    url: "https://www.tmd.go.th/en/api/xml/CAP",
    // Feed declares <copyright>public domain</copyright>.
    persistence: "full",
    enabled: true,
    allowedHosts: ["www.tmd.go.th"],
    allowedContentTypes: FEED_CONTENT_TYPES,
    intervalMs: HOUR,
  },
  {
    id: "intel:id-w01",
    catalogId: "ID-W01",
    name: "BMKG nowcast alerts",
    kind: "rss",
    url: "https://www.bmkg.go.id/alerts/nowcast/en/rss.xml",
    // Catalog note: attribution required and rate limited; keep excerpts only until licensing is reviewed.
    persistence: "excerpt_only",
    enabled: true,
    allowedHosts: ["www.bmkg.go.id"],
    allowedContentTypes: FEED_CONTENT_TYPES,
    intervalMs: HOUR,
  },
]
