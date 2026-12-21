import type { Database } from "db0"
import { type ShippingSettings, type TranslationSettings, defaultTranslationSettings } from "@shared/shipping"
import { TranslationRepository } from "#/database/translation"
import { RuntimeRepository, isProviderCircuitBlocked } from "#/database/runtime-jobs"
import { canonicalLanguage } from "#/services/translation-service"
import type { ProviderCircuitBlockCode } from "#/database/runtime-jobs"
import type { SecretSource, SecretStore } from "#/providers/contracts"
import { decidePaidBudget, paidBudgetWindow } from "#/services/paid-budget"
import { BudgetAggregateError, aggregatePaidMonthSpend } from "#/intel/llm/budget-aggregate"
import { resolveStepBinding } from "#/intel/llm/registry"
import { readSharedLlmBudgetSettings, readSharedLlmBudgetStatus } from "#/services/shared-llm-budget-settings"

export const TRANSLATION_CAPABILITY = "translation"
export const TRANSLATION_PROVIDER_ID = "deepseek"
export const TRANSLATION_MODEL = "deepseek-v4-flash"
export const TRANSLATION_CURRENCY = "USD"

export type TranslationGateCode = "translation_disabled" | "translation_provider_not_allowed" | "translation_model_not_allowed" | "translation_budget_zero" | "translation_budget_exhausted" | "translation_budget_currency_mismatch" | "translation_secret_missing"

export class TranslationGateError extends Error {
  readonly code: TranslationGateCode
  readonly statusCode: number

  constructor(code: TranslationGateCode, statusCode = code === "translation_budget_exhausted" ? 429 : code === "translation_secret_missing" ? 503 : 409) {
    super(code)
    this.name = "TranslationGateError"
    this.code = code
    this.statusCode = statusCode
  }
}

export interface TranslationUsageAggregate {
  requestCount: number
  successCount: number
  failureCount: number
  cacheHitCount: number
  charactersIn: number
  charactersOut: number
  tokensIn: number
  tokensOut: number
  estimatedCost: number
  currency: string
}

export interface TranslationStatus {
  enabled: boolean
  providerId: typeof TRANSLATION_PROVIDER_ID
  model: typeof TRANSLATION_MODEL
  targetLanguage: string
  configured: boolean
  secretSource: SecretSource
  maskedLast4?: string
  monthlyBudget: number
  estimatedMonthSpend: number
  currency: string
  cache: {
    total: number
    succeeded: number
    pending: number
    failed: number
  }
  usage: TranslationUsageAggregate
  lastCallAt?: string
  lastErrorCode?: string
  state: "disabled" | "budget_zero" | "budget_exhausted" | "secret_missing" | "provider_blocked" | "ready"
  gateCode?: TranslationGateCode
  providerBlockCode?: ProviderCircuitBlockCode
}

export function normalizeTranslationSettings(value?: Partial<TranslationSettings> | null): TranslationSettings {
  const candidate = value ?? {}
  return {
    enabled: candidate.enabled === true,
    providerId: "deepseek",
    model: "deepseek-v4-flash",
    targetLanguage: canonicalLanguage(candidate.targetLanguage, defaultTranslationSettings.targetLanguage),
    monthlyBudget: typeof candidate.monthlyBudget === "number" && Number.isFinite(candidate.monthlyBudget) && candidate.monthlyBudget >= 0
      ? candidate.monthlyBudget
      : defaultTranslationSettings.monthlyBudget,
    ...(candidate.budgetCurrency !== undefined && { budgetCurrency: candidate.budgetCurrency }),
  }
}

export function mergeTranslationSettings(current: TranslationSettings | undefined, patch: Partial<TranslationSettings>): TranslationSettings {
  return normalizeTranslationSettings({ ...current, ...patch })
}

export function translationBudgetWindow(now = new Date()): { from: string, to: string } {
  return paidBudgetWindow(now)
}

export async function currentTranslationUsage(database: Database, now = new Date()): Promise<TranslationUsageAggregate> {
  const window = translationBudgetWindow(now)
  const aggregate = await new RuntimeRepository(database).aggregateProviderUsage({ providerId: TRANSLATION_PROVIDER_ID, capability: TRANSLATION_CAPABILITY, windowStartFrom: window.from, windowStartTo: window.to })
  return {
    requestCount: aggregate.requestCount,
    successCount: aggregate.successCount,
    failureCount: aggregate.failureCount,
    cacheHitCount: aggregate.cacheHitCount,
    charactersIn: aggregate.charactersIn,
    charactersOut: aggregate.charactersOut,
    tokensIn: aggregate.tokensIn,
    tokensOut: aggregate.tokensOut,
    estimatedCost: aggregate.estimatedCost,
    currency: aggregate.currency ?? TRANSLATION_CURRENCY,
  }
}

async function secretMetadata(secretStore: SecretStore) {
  const secret = await secretStore.get(TRANSLATION_PROVIDER_ID)
  const source = await secretStore.source(TRANSLATION_PROVIDER_ID)
  return {
    configured: Boolean(secret),
    source,
    maskedLast4: secret ? `****${secret.slice(-4)}` : undefined,
  }
}

export async function assertTranslationReady(settingsValue: TranslationSettings | undefined, secretStore: SecretStore, monthSpend: number): Promise<{ settings: TranslationSettings, apiKey: string }> {
  const raw = settingsValue as Partial<TranslationSettings> | undefined
  if (raw?.enabled !== true) throw new TranslationGateError("translation_disabled")
  if (raw?.providerId !== undefined && raw.providerId !== TRANSLATION_PROVIDER_ID) throw new TranslationGateError("translation_provider_not_allowed")
  if (raw?.model !== undefined && raw.model !== TRANSLATION_MODEL) throw new TranslationGateError("translation_model_not_allowed")
  const settings = normalizeTranslationSettings(settingsValue)
  if (settings.budgetCurrency !== undefined && settings.budgetCurrency !== TRANSLATION_CURRENCY) {
    throw new TranslationGateError("translation_budget_currency_mismatch")
  }
  const budget = decidePaidBudget(settings.monthlyBudget, monthSpend)
  if (budget === "budget_zero" || budget === "budget_unconfigured") throw new TranslationGateError("translation_budget_zero")
  if (budget === "budget_exhausted") throw new TranslationGateError("translation_budget_exhausted")
  const apiKey = (await secretStore.get(TRANSLATION_PROVIDER_ID))?.trim()
  if (!apiKey) throw new TranslationGateError("translation_secret_missing")
  return { settings, apiKey }
}

export async function readTranslationStatus(database: Database, settingsValue: ShippingSettings | undefined, secretStore: SecretStore, now = new Date()): Promise<TranslationStatus> {
  const raw = settingsValue?.translation
  const settings = normalizeTranslationSettings(raw)
  const usage = await currentTranslationUsage(database, now)
  const cache = await new TranslationRepository(database).getStatistics(TRANSLATION_PROVIDER_ID)
  const metadata = await secretMetadata(secretStore)
  let state: TranslationStatus["state"] = "ready"
  let gateCode: TranslationGateCode | undefined
  if (!settings.enabled) {
    state = "disabled"
    gateCode = "translation_disabled"
  } else if (decidePaidBudget(settings.monthlyBudget, usage.estimatedCost) === "budget_zero") {
    state = "budget_zero"
    gateCode = "translation_budget_zero"
  } else if (decidePaidBudget(settings.monthlyBudget, usage.estimatedCost) === "budget_exhausted") {
    state = "budget_exhausted"
    gateCode = "translation_budget_exhausted"
  } else if (!metadata.configured) {
    state = "secret_missing"
    gateCode = "translation_secret_missing"
  }
  const runtimeRepository = new RuntimeRepository(database)
  const latestError = await runtimeRepository.findLatestProviderUsage({
    providerId: TRANSLATION_PROVIDER_ID,
    capability: TRANSLATION_CAPABILITY,
    errorsOnly: true,
  })
  const latestUsage = await runtimeRepository.aggregateProviderUsage({
    providerId: TRANSLATION_PROVIDER_ID,
    capability: TRANSLATION_CAPABILITY,
  })
  const runtime = await runtimeRepository.getProviderRuntime(TRANSLATION_PROVIDER_ID, TRANSLATION_CAPABILITY)
  const providerBlocked = isProviderCircuitBlocked(runtime)
  const providerBlockCode = providerBlocked && runtime?.errorCode
    ? runtime.errorCode as ProviderCircuitBlockCode
    : undefined
  if (providerBlocked && state === "ready") {
    state = "provider_blocked"
  }
  return {
    enabled: settings.enabled,
    providerId: TRANSLATION_PROVIDER_ID,
    model: TRANSLATION_MODEL,
    targetLanguage: settings.targetLanguage,
    configured: metadata.configured,
    secretSource: metadata.source,
    maskedLast4: metadata.maskedLast4,
    monthlyBudget: settings.monthlyBudget,
    estimatedMonthSpend: usage.estimatedCost,
    currency: usage.currency,
    cache,
    usage,
    lastCallAt: latestUsage.lastCalledAt,
    lastErrorCode: latestError?.errorCode,
    state,
    gateCode,
    providerBlockCode,
  }
}

/** Operator status for automatic translation. The legacy diagnostic has its own fixed status contract. */
export async function readBoundTranslationStatus(database: Database, settingsValue: ShippingSettings | undefined, secretStore: SecretStore, now = new Date()) {
  const settings = normalizeTranslationSettings(settingsValue?.translation)
  const currency = settings.budgetCurrency ?? TRANSLATION_CURRENCY
  const sharedBudgetCurrency = readSharedLlmBudgetSettings(settingsValue?.sharedLlmBudget).currency
  const binding = await resolveStepBinding(database, "translation")
  const window = translationBudgetWindow(now)
  const runtimeRepository = new RuntimeRepository(database)
  const usageScope = binding.ok ? { providerId: binding.provider.secretRef, capability: TRANSLATION_CAPABILITY } : undefined
  const [cache, usage, circuit, latestError, configured, secretSource] = await Promise.all([
    new TranslationRepository(database).getStatistics(binding.ok ? binding.provider.id : undefined),
    usageScope && runtimeRepository.aggregateProviderUsage({ ...usageScope, windowStartFrom: window.from, windowStartTo: window.to }),
    usageScope && runtimeRepository.getProviderRuntime(usageScope.providerId, TRANSLATION_CAPABILITY),
    usageScope && runtimeRepository.findLatestProviderUsage({ ...usageScope, errorsOnly: true }),
    usageScope ? secretStore.has(usageScope.providerId) : false,
    usageScope ? secretStore.source(usageScope.providerId) : "missing" as const,
  ])
  const providerBlockCode = isProviderCircuitBlocked(circuit) ? circuit?.errorCode : undefined
  let state: TranslationStatus["state"] | "binding_unavailable" | "budget_unavailable" = "ready"
  let gateCode: string | undefined
  let estimatedMonthSpend: number | null = null
  if (binding.ok && binding.model.currency === currency) {
    try {
      estimatedMonthSpend = (await aggregatePaidMonthSpend(database, { currency, capabilities: [TRANSLATION_CAPABILITY] }, now)).total
    } catch (error) {
      if (!(error instanceof BudgetAggregateError)) throw error
      gateCode = `paid_${error.code}`
    }
  }
  if (!settings.enabled) {
    state = "disabled"
    gateCode = "translation_disabled"
  } else if (!binding.ok) {
    state = "binding_unavailable"
    gateCode = `translation_${binding.code}`
  } else if (settings.monthlyBudget === 0) {
    state = "budget_zero"
    gateCode = "translation_budget_zero"
  } else if (!configured) {
    state = "secret_missing"
    gateCode = "paid_secret_missing"
  } else if (binding.model.currency !== currency) {
    state = "budget_unavailable"
    gateCode = "paid_budget_currency_mismatch"
  } else if (gateCode) {
    state = "budget_unavailable"
  } else {
    const pool = await readSharedLlmBudgetStatus(database, settingsValue, now)
    if (pool.state === "budget_zero" || pool.state === "budget_exhausted") {
      state = pool.state
      gateCode = `paid_${pool.state}`
    } else if (pool.state !== "ready" || pool.currency !== currency) {
      state = "budget_unavailable"
      gateCode = pool.gateCode ? `paid_${pool.gateCode}` : "paid_budget_currency_mismatch"
    } else if (estimatedMonthSpend !== null && decidePaidBudget(settings.monthlyBudget, estimatedMonthSpend) === "budget_exhausted") {
      state = "budget_exhausted"
      gateCode = "translation_budget_exhausted"
    } else if (providerBlockCode) {
      state = "provider_blocked"
    }
  }
  return {
    enabled: settings.enabled,
    providerId: binding.ok ? binding.provider.id : null,
    model: binding.ok ? binding.model.modelName : null,
    targetLanguage: settings.targetLanguage,
    configured,
    secretSource,
    monthlyBudget: settings.monthlyBudget,
    estimatedMonthSpend,
    currency,
    sharedBudgetCurrency,
    cache,
    usage: {
      requestCount: usage?.requestCount ?? 0,
      successCount: usage?.successCount ?? 0,
      failureCount: usage?.failureCount ?? 0,
      cacheHitCount: usage?.cacheHitCount ?? 0,
      estimatedCost: !usage || usage.currency === currency ? usage?.estimatedCost ?? 0 : null,
      currency,
    },
    lastCallAt: usage?.lastCalledAt,
    lastErrorCode: latestError?.errorCode,
    state,
    gateCode,
    providerBlockCode,
    bindingReason: binding.ok ? undefined : binding.code,
  }
}
