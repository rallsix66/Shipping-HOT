import { useQuery } from "@tanstack/react-query"
import type { ArticleBlock, ArticleState, ArticleTranslationView, ArticleVersion, ArticleVersionSummary } from "@shared/article"
import type { FeedItem, FeedItemDisplay, HotItem, PortWeatherPanelResponse, ShippingSnapshot, TropicalCyclonePanelResponse } from "@shared/shipping"
import type { CalendarCoverageStatusSummary } from "@shared/calendar"
import { myFetch } from "~/utils"

export interface ShippingResponse extends Omit<ShippingSnapshot, "feedItems"> {
  feedItems: FeedItemDisplay[]
  hot: HotItem[]
  provider: { port: string, weather: string, weatherAlerts: "off" | "public" | "experimental", feed: string, calendar: string, calendarSourceIds?: string[] }
  realProviders: { port: string, weather: string, weatherAlerts: string, feed: string, calendar: string }
  calendarAttribution?: string
  calendarCoverageStatus: CalendarCoverageStatusSummary[]
}

export interface TranslationStatusResponse {
  enabled: boolean
  providerId: string | null
  model: string | null
  targetLanguage: string
  configured: boolean
  secretSource: "environment" | "file" | "missing"
  maskedLast4?: string
  monthlyBudget: number
  estimatedMonthSpend: number | null
  currency: string | null
  sharedBudgetCurrency?: string | null
  cache: { total: number, succeeded: number, pending: number, failed: number }
  usage: { requestCount: number, successCount: number, failureCount: number, cacheHitCount: number, estimatedCost: number | null, currency: string | null }
  lastCallAt?: string
  lastErrorCode?: string
  state: "disabled" | "binding_unavailable" | "budget_unavailable" | "budget_zero" | "budget_exhausted" | "secret_missing" | "provider_blocked" | "ready"
  bindingReason?: string
  gateCode?: string
  providerBlockCode?: string
}

export interface TranslationSecretResponse {
  providerId: "deepseek"
  configured: boolean
  source: "environment" | "file" | "missing"
  maskedLast4?: string
}

export interface TranslationTestResponse {
  ok: boolean
  providerId: "deepseek"
  model: "deepseek-v4-flash"
  cacheHit: boolean
  diagnosticMode: boolean
  providerCalled: boolean
  errorCode?: string
}

export function useShipping() {
  return useQuery({
    queryKey: ["shipping"],
    queryFn: () => myFetch<ShippingResponse>("/shipping"),
    staleTime: 10_000,
    refetchInterval: data => data.state.data ? data.state.data.settings.refreshInterval * 60 * 1000 : false,
  })
}

export interface FeedArticleResponse {
  feedItem: FeedItem
  article: {
    feedItemId: string
    state: ArticleState
    currentVersion?: ArticleVersion
    blocks: ArticleBlock[]
    versions: ArticleVersionSummary[]
    translation?: ArticleTranslationView | null
  } | null
}

export function usePortWeather(portId: string) {
  return useQuery({
    queryKey: ["port-weather", portId],
    queryFn: () => myFetch<PortWeatherPanelResponse>(`/shipping/ports/${encodeURIComponent(portId)}/weather`),
    staleTime: 30_000,
    enabled: Boolean(portId),
  })
}

export function useTropicalCyclones() {
  return useQuery({
    queryKey: ["tropical-cyclones"],
    queryFn: () => myFetch<TropicalCyclonePanelResponse>("/shipping/tropical-cyclones"),
    staleTime: 60_000,
  })
}

export function useFeedArticle(id: string, versionId?: string) {
  return useQuery({
    queryKey: ["feed-article", id, versionId ?? null],
    queryFn: () => myFetch<FeedArticleResponse>(`/shipping/feed/${encodeURIComponent(id)}${versionId ? `?versionId=${encodeURIComponent(versionId)}` : ""}`),
    staleTime: 30_000,
    enabled: Boolean(id),
    retry: false,
  })
}

export function useTranslationStatus() {
  return useQuery({
    queryKey: ["translation-status"],
    queryFn: () => myFetch<TranslationStatusResponse>("/shipping/translation/status"),
    staleTime: 10_000,
  })
}

export function useTranslationSecret() {
  return useQuery({
    queryKey: ["translation-secret"],
    queryFn: () => myFetch<TranslationSecretResponse>("/shipping/translation/secret"),
    staleTime: 10_000,
  })
}

export interface SharedLlmBudgetStatusResponse {
  configured: boolean
  monthlyBudget: number | null
  currency: string | null
  estimatedUsage: number
  pendingUnknownReserve: number
  estimatedTotal: number
  windowFrom: string
  windowTo: string
  capabilities: readonly string[]
  state: "unconfigured" | "budget_zero" | "budget_exhausted" | "currency_invalid" | "ready"
  gateCode?: string
  rejectionReason?: string
  controlBasis: "estimated_usage_plus_pending_unknown_reserve"
  notAHardInvoiceCap: true
}

export function useSharedLlmBudgetStatus() {
  return useQuery({
    queryKey: ["shared-llm-budget-status"],
    queryFn: () => myFetch<SharedLlmBudgetStatusResponse>("/shipping/llm/shared-budget"),
    staleTime: 10_000,
  })
}
