import type { Port, SharedLlmBudgetSettings, ShippingSettings, TranslationSettings } from "@shared/shipping"
import { updateShippingSettings } from "#/shipping-store"
import { clearBlockedTranslationCircuitBestEffort } from "#/services/translation-recovery"
import { SharedLlmBudgetSettingsError } from "#/services/shared-llm-budget-settings"
import { isSupportedLlmCurrency } from "#/intel/llm/shared-budget"

const congestionLevels: Port["congestionLevel"][] = ["low", "medium", "high", "critical"]
type SettingsPatch = Partial<Omit<ShippingSettings, "eventThresholds" | "translation" | "sharedLlmBudget">> & {
  eventThresholds?: Partial<ShippingSettings["eventThresholds"]>
  translation?: Partial<TranslationSettings>
  sharedLlmBudget?: Partial<SharedLlmBudgetSettings> | null
}

function positiveInteger(value: unknown, name: string, max: number) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > max) throw createError({ statusCode: 400, message: `${name} must be an integer from 1 to ${max}` })
  return value
}

export default defineEventHandler(async (event) => {
  const body = await readBody<SettingsPatch>(event)
  if (!body || typeof body !== "object" || Array.isArray(body)) throw createError({ statusCode: 400, message: "settings object is required" })
  const next: SettingsPatch = {}
  if (body.refreshInterval !== undefined) next.refreshInterval = positiveInteger(body.refreshInterval, "refreshInterval", 1440)
  if (body.retentionDays !== undefined) next.retentionDays = positiveInteger(body.retentionDays, "retentionDays", 3650)
  if (body.sourceEnabled !== undefined) {
    if (typeof body.sourceEnabled !== "boolean") throw createError({ statusCode: 400, message: "sourceEnabled must be boolean" })
    next.sourceEnabled = body.sourceEnabled
  }
  if (body.providerEnabled !== undefined) {
    if (typeof body.providerEnabled !== "boolean") throw createError({ statusCode: 400, message: "providerEnabled must be boolean" })
    next.providerEnabled = body.providerEnabled
  }
  if (body.eventThresholds) {
    const thresholds = body.eventThresholds
    next.eventThresholds = {}
    if (thresholds.anchoredHours !== undefined) next.eventThresholds.anchoredHours = positiveInteger(thresholds.anchoredHours, "anchoredHours", 720)
    if (thresholds.delayMinutes !== undefined) next.eventThresholds.delayMinutes = positiveInteger(thresholds.delayMinutes, "delayMinutes", 525600)
    if (thresholds.congestionLevel !== undefined) {
      if (!congestionLevels.includes(thresholds.congestionLevel)) throw createError({ statusCode: 400, message: "congestionLevel is invalid" })
      next.eventThresholds.congestionLevel = thresholds.congestionLevel
    }
  }
  if (body.translation !== undefined) {
    const translation = body.translation as Partial<TranslationSettings> | undefined
    if (!translation || typeof translation !== "object" || Array.isArray(translation)) throw createError({ statusCode: 400, message: "translation must be an object" })
    if (translation.enabled !== undefined && typeof translation.enabled !== "boolean") throw createError({ statusCode: 400, message: "translation.enabled must be boolean" })
    if (translation.providerId !== undefined && translation.providerId !== "deepseek") throw createError({ statusCode: 400, message: "translation.providerId is invalid" })
    if (translation.model !== undefined && translation.model !== "deepseek-v4-flash") throw createError({ statusCode: 400, message: "translation.model is invalid" })
    if (translation.targetLanguage !== undefined && (typeof translation.targetLanguage !== "string" || !translation.targetLanguage.trim())) throw createError({ statusCode: 400, message: "translation.targetLanguage is invalid" })
    if (translation.monthlyBudget !== undefined && (typeof translation.monthlyBudget !== "number" || !Number.isFinite(translation.monthlyBudget) || translation.monthlyBudget < 0)) throw createError({ statusCode: 400, message: "translation.monthlyBudget is invalid" })
    if (translation.budgetCurrency !== undefined && (translation.monthlyBudget === undefined || !isSupportedLlmCurrency(translation.budgetCurrency))) throw createError({ statusCode: 400, message: "translation.budgetCurrency requires a monthly budget and supported currency" })
    next.translation = translation
  }
  if (body.sharedLlmBudget !== undefined) {
    // Saving the shared pool alone must NOT trigger translation circuit recovery
    // (recovery runs only when next.translation has keys below).
    if (body.sharedLlmBudget === null) {
      next.sharedLlmBudget = null
    } else if (!body.sharedLlmBudget || typeof body.sharedLlmBudget !== "object" || Array.isArray(body.sharedLlmBudget)) {
      throw createError({ statusCode: 400, message: "sharedLlmBudget must be an object" })
    } else {
      next.sharedLlmBudget = body.sharedLlmBudget
    }
  }
  let updated
  try {
    updated = await updateShippingSettings(next)
  } catch (error) {
    if (error instanceof SharedLlmBudgetSettingsError) {
      throw createError({ statusCode: 400, message: error.message })
    }
    throw error
  }
  // Saving Translation settings is the operator's deliberate "try translation
  // again" action, so it also releases a blocked Translation circuit. Only a patch
  // that actually carries a translation field counts: an empty `translation: {}`
  // is a no-op read-back and each clear buys one paid retry. Best-effort: the
  // settings write is already committed, so a recovery failure must not turn a
  // successful save into an error response.
  if (next.translation && Object.keys(next.translation).length > 0) await clearBlockedTranslationCircuitBestEffort(useDatabase(), "translation_settings_updated")
  return updated
})
