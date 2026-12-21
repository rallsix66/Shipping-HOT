/**
 * Translation paid bridge (R3-1 / ADR-007).
 *
 * Routes a translation Provider call through paidRequest + shared LLM budget
 * (ShippingSettings.sharedLlmBudget) so registry chat/embedding and translation
 * share one same-currency pool; translation.monthlyBudget stays a stricter sub-limit.
 * Reservation ownership stays on paid_receipt (BEGIN IMMEDIATE); this module
 * does not invent a second ledger. Search/Fetch omit sharedBudget (ADR-011).
 *
 * Billing branches:
 * - Clear unpaid reject (auth/entitlement/forbidden/rate_limit) -> ProviderRejected -> 0-cost release, retryable.
 * - HTTP success with usage but business validation fail -> book usage/cost, keep received/completed failure payload (no free release; same key reuses business failure without calling Provider again). Search/Fetch keep rejectReceivedResponse for their own fresh-attempt semantics.
 * - Ambiguous / no usage on post-call failure -> unknown, keep reservation.
 *
 * Usage: paidRequest records provider_usage once on success/unknown/reject.
 * Callers that still pass a finalize providerUsage patch must use request:false
 * and estimatedCost 0 (characters metadata only) to avoid double-billing.
 */
import type { Database } from "db0"
import type { SharedLlmBudgetSettings } from "@shared/shipping"
import type { OpenAiCompatibleTransport } from "#/intel/llm/openai-compatible"
import type { SecretStore, TranslationProvider, TranslationUsage } from "#/providers/contracts"
import { ProviderError } from "#/providers/contracts"
import { estimateDeepSeekCost } from "#/providers/translation/deepseek-provider"
import {
  PaidGateError,
  ProviderRejectedError,
  ReceiptBusyError,
  ReceiptUnknownError,
  completeReceipt,
  paidRequest,
} from "#/intel/llm/receipts"
import { resolveSharedLlmBudgetGate } from "#/intel/llm/shared-budget"
import { estimateTokenCost } from "#/intel/llm/registry"
import {
  createPaidClaimBudgetResolver,
  readShippingSettingsData,
  resolveSharedLlmBudgetFromSettings,
} from "#/services/shared-llm-budget-settings"
import { type BoundTranslation, readBoundTranslation, sameBoundTranslation, translateWithBinding } from "#/services/translation-binding"
import { TranslationValidationError, protectTranslationText, restoreAndValidateProtectedTranslation } from "#/services/translation-protection"
import {
  type PreparedTranslationSource,
  type TranslationExecutionResult,
  hasExplicitTranslationWrapper,
} from "#/services/translation-service"
import {
  TRANSLATION_CAPABILITY,
  TRANSLATION_CURRENCY,
  TRANSLATION_MODEL,
  TRANSLATION_PROVIDER_ID,
  normalizeTranslationSettings,
} from "#/services/translation-settings"

class TranslationPaidReject extends ProviderRejectedError {
  readonly translationCode: string
  constructor(code: string, message: string, status: number | null, retryable: boolean) {
    super(message, status, retryable)
    this.name = "TranslationPaidReject"
    this.translationCode = code
  }
}

/** Business validation failed after the provider returned, but usage was absent — billing unknown. */
class TranslationBusinessUnknownError extends Error {
  readonly translationCode: string
  constructor(code: string, message: string) {
    super(message)
    this.name = "TranslationBusinessUnknownError"
    this.translationCode = code
  }
}

/** Explicit unpaid / not-accepted rejects only — model output quality is never this. */
const UNPAID_PROVIDER_REJECT_CODES = new Set([
  "auth_failed",
  "entitlement_missing",
  "provider_forbidden",
  "rate_limited",
])

interface TranslationPaidResponse {
  translatedText: string
  usage?: TranslationUsage
  businessFailure?: { code: string, message: string }
}

interface PaidTranslationConfig {
  db: Database
  secretStore: SecretStore
  /** Translation sub-limit (translation.monthlyBudget). Checked inside the claim; pool cannot relax it. */
  monthlyBudget: number | null | undefined
  /**
   * Outer non-authoritative hint only (pre-claim UI/estimate).
   * Claim authority is the DB row via resolveClaimConfig — never a production fallback.
   * Tests that need isolated fakes must pass sharedPoolMonthlyBudget (override) or seed settings.
   */
  sharedLlmBudget?: SharedLlmBudgetSettings | null
  /** Test-only explicit pool override (isolated fake amounts). */
  sharedPoolMonthlyBudget?: number | null
  sharedPoolCurrency?: string
  /**
   * Test-only translation enable override for claim-time barrier.
   * Production paths re-read ShippingSettings.translation.enabled inside the claim.
   */
  translationEnabled?: boolean
  source: PreparedTranslationSource
  /** Pre-call reserve; must be finite >= 0. */
  estimatedCost: number
  now?: () => Date
  timeoutMs?: number
  /** Distinguishes diagnostic retries from durable cache receipts (paidRequest logical key). */
  attemptTag?: string
}

export type PaidTranslationOptions = PaidTranslationConfig & (
  | { provider: TranslationProvider, binding?: never, transport?: never }
  | { provider?: never, binding: BoundTranslation, transport: OpenAiCompatibleTransport }
)

export type PaidTranslationResult = TranslationExecutionResult & {
  receiptId?: string
  reused?: boolean
  /** True when paidRequest already wrote provider_usage (skip cost on finalize). */
  usageRecordedByPaidRequest: boolean
  paidGateCode?: string
}

function unpaidProviderReject(error: ProviderError): boolean {
  return UNPAID_PROVIDER_REJECT_CODES.has(error.code)
}

/**
 * Execute one translation field via paidRequest + sharedBudget.
 * Cache hits and same-language short-circuits belong outside this helper.
 */
export async function executeTranslationViaPaidRequest(options: PaidTranslationOptions): Promise<PaidTranslationResult> {
  const clock = options.now ?? (() => new Date())
  const source = options.source
  const binding = options.binding
  const credential = binding?.provider.secretRef ?? TRANSLATION_PROVIDER_ID
  const model = binding?.model.modelName ?? TRANSLATION_MODEL
  const callCurrency = binding?.model.currency ?? TRANSLATION_CURRENCY
  // Translation entry: missing sub-limit => null (unconfigured reject). Never undefined
  // (undefined would skip the sub-gate, which is reserved for registry).
  const translationSubLimit: number | null = options.monthlyBudget === undefined ? null : options.monthlyBudget
  // Production entries pass no override/fallback: claim re-reads DB only.
  // Tests that need a fake pool use sharedPoolMonthlyBudget (explicit test injection).
  const resolveClaimConfig = options.sharedPoolMonthlyBudget !== undefined
    ? createPaidClaimBudgetResolver({
        mode: "translation",
        overridePool: resolveSharedLlmBudgetGate(
          options.sharedPoolMonthlyBudget,
          options.sharedPoolCurrency ?? callCurrency,
        ),
        overrideSubLimit: translationSubLimit,
        ...(options.translationEnabled !== undefined
          ? { overrideEnabled: options.translationEnabled }
          : {}),
      })
    : createPaidClaimBudgetResolver({
        mode: "translation",
        ...(options.translationEnabled !== undefined
          ? { overrideEnabled: options.translationEnabled }
          : {}),
      })
  // Outer sharedBudget is a non-authoritative hint only; claim resolver is the gate.
  const sharedBudgetHint = options.sharedPoolMonthlyBudget !== undefined
    ? resolveSharedLlmBudgetGate(options.sharedPoolMonthlyBudget, options.sharedPoolCurrency ?? callCurrency)
    : resolveSharedLlmBudgetFromSettings(options.sharedLlmBudget)

  try {
    const paid = await paidRequest(
      {
        db: options.db,
        secretStore: options.secretStore,
        // Sub-limit hint; authoritative value comes from resolveClaimConfig inside claim.
        monthlyBudget: translationSubLimit,
        currency: callCurrency,
        sharedBudget: sharedBudgetHint,
        resolveClaimConfig: async (db) => {
          const settings = await readShippingSettingsData(db)
          if ((settings?.translation?.budgetCurrency ?? TRANSLATION_CURRENCY) !== callCurrency) throw new PaidGateError("paid_budget_currency_mismatch")
          if (binding && (
            normalizeTranslationSettings(settings?.translation).targetLanguage !== source.targetLanguage
            || !sameBoundTranslation(await readBoundTranslation(db), binding)
          )) {
            throw new PaidGateError("paid_translation_binding_changed")
          }
          return resolveClaimConfig(db)
        },
        now: clock,
        timeoutMs: options.timeoutMs,
        ...(binding ? { monthlyBudgetScope: "capability", awaitProviderSettlement: true, retryFailed: false } : {}),
      },
      {
        providerId: credential,
        capability: TRANSLATION_CAPABILITY,
        model,
        purpose: "translation",
        subject: `${source.entityType}:${source.entityId}:${source.fieldName}`,
        identity: {
          entityType: source.entityType,
          entityId: source.entityId,
          fieldName: source.fieldName,
          sourceHash: source.sourceHash,
          targetLanguage: source.targetLanguage,
          provider: binding?.provider.id ?? TRANSLATION_PROVIDER_ID,
          model,
        },
        requestSummary: {
          entityType: source.entityType,
          fieldName: source.fieldName,
          targetLanguage: source.targetLanguage,
          sourceChars: source.sourceText.length,
          ...(binding ? { registryProviderId: binding.provider.id, registryModelId: binding.model.id } : {}),
        },
        estimatedCost: options.estimatedCost,
        attemptTag: options.attemptTag,
      },
      async (apiKey) => {
        const protectedSource = protectTranslationText(source.sourceText, source.protectedTerms)
        let result: { translatedText: string, usage?: TranslationUsage, requestId?: string, outputError?: string }
        try {
          result = options.binding
            ? await translateWithBinding({ binding: options.binding, source, protectedText: protectedSource.protectedText, apiKey, transport: options.transport })
            : await options.provider.translate({
              sourceText: protectedSource.protectedText,
              sourceLanguage: source.sourceLanguage,
              targetLanguage: source.targetLanguage,
              entityType: source.entityType,
              entityId: source.entityId,
              fieldName: source.fieldName,
              maxTokens: source.maxTokens,
            })
        } catch (error) {
          if (error instanceof ProviderError && unpaidProviderReject(error)) {
            throw new TranslationPaidReject(
              error.code,
              error.message,
              error.code === "rate_limited" ? 429 : (error.status ?? 400),
              error.code === "rate_limited",
            )
          }
          // Timeouts, 5xx, contract-parse failures without a usable body, etc.:
          // billing may already have happened -> unknown (keep reservation).
          throw error
        }

        const usage = result.usage
        const estimated = binding
          ? estimateTokenCost(binding.model, usage?.promptTokens ?? 0, usage?.completionTokens ?? 0)
          : estimateDeepSeekCost(usage, clock())
        const usagePayload = usage
          ? { tokensIn: usage.promptTokens, tokensOut: usage.completionTokens }
          : undefined
        const costPayload = usage && (binding || estimated > 0)
          ? { amount: estimated, currency: callCurrency, basis: "estimated" as const }
          : undefined

        let businessFailure: { code: string, message: string } | undefined
        let translatedText = result.translatedText
        if (result.outputError) {
          businessFailure = { code: result.outputError, message: result.outputError }
        } else if (!result.translatedText.trim()) {
          businessFailure = { code: "provider_contract_changed", message: "translation_provider_empty_result" }
        } else if (hasExplicitTranslationWrapper(result.translatedText)) {
          businessFailure = { code: "provider_contract_changed", message: "translation_provider_wrapper_output" }
        } else {
          try {
            translatedText = restoreAndValidateProtectedTranslation(
              protectedSource,
              result.translatedText,
              source.protectedTerms ?? [],
            )
          } catch (error) {
            if (error instanceof TranslationValidationError) {
              businessFailure = { code: error.code, message: error.message }
            } else {
              throw error
            }
          }
        }

        if (businessFailure) {
          // With usage: book real cost then mark received unusable (no free release).
          // Without usage: cannot tell if billed -> unknown, keep reservation.
          if (!usage) {
            throw new TranslationBusinessUnknownError(businessFailure.code, businessFailure.message)
          }
          return {
            requestId: result.requestId,
            response: {
              translatedText: source.sourceText,
              usage,
              businessFailure,
            } satisfies TranslationPaidResponse,
            usage: usagePayload,
            cost: costPayload ?? { amount: options.estimatedCost, currency: callCurrency, basis: "estimated" },
          }
        }

        const outcome: {
          response: TranslationPaidResponse
          requestId?: string
          usage?: { tokensIn?: number, tokensOut?: number }
          cost?: { amount: number, currency: string, basis: "estimated" }
        } = {
          response: { translatedText, usage },
          requestId: result.requestId,
          usage: usagePayload,
        }
        if (costPayload) outcome.cost = costPayload
        return outcome
      },
    )

    const payload = paid.response as TranslationPaidResponse | null
    if (payload?.businessFailure) {
      // Keep reusable received/completed failure payload: do NOT rejectReceivedResponse
      // (that would mark failed and allow paidRequest to open a new attempt on the same key).
      // Search/Fetch may still call rejectReceivedResponse for explicit fresh attempts.
      if (!paid.reused) {
        await completeReceipt(options.db, paid.receiptId, clock())
      }
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: payload.businessFailure.code,
        errorMessage: payload.businessFailure.message,
        usage: payload.usage,
        providerCalled: !paid.reused,
        receiptId: paid.receiptId,
        reused: paid.reused,
        usageRecordedByPaidRequest: true,
      }
    }

    const translatedText = typeof payload?.translatedText === "string" ? payload.translatedText : source.sourceText
    return {
      sourceText: source.sourceText,
      translatedText,
      sourceHash: source.sourceHash,
      status: "succeeded",
      usage: payload?.usage,
      providerCalled: !paid.reused,
      receiptId: paid.receiptId,
      reused: paid.reused,
      usageRecordedByPaidRequest: true,
    }
  } catch (error) {
    if (error instanceof PaidGateError) {
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: error.code,
        errorMessage: error.message,
        providerCalled: false,
        usageRecordedByPaidRequest: false,
        paidGateCode: error.code,
      }
    }
    if (error instanceof ReceiptUnknownError) {
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: "paid_result_unknown",
        errorMessage: error.message,
        providerCalled: true,
        usageRecordedByPaidRequest: true,
        receiptId: error.receiptId,
      }
    }
    if (error instanceof ReceiptBusyError) {
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: "paid_receipt_busy",
        errorMessage: error.message,
        providerCalled: false,
        usageRecordedByPaidRequest: false,
        receiptId: error.receiptId,
      }
    }
    if (error instanceof TranslationPaidReject) {
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: error.translationCode,
        errorMessage: error.message,
        providerCalled: true,
        usageRecordedByPaidRequest: true,
      }
    }
    if (error instanceof ProviderRejectedError) {
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: error.message,
        errorMessage: error.message,
        providerCalled: true,
        usageRecordedByPaidRequest: true,
      }
    }
    if (error instanceof ProviderError) {
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: error.code,
        errorMessage: error.message,
        providerCalled: true,
        usageRecordedByPaidRequest: true,
      }
    }
    if (error instanceof TranslationBusinessUnknownError) {
      return {
        sourceText: source.sourceText,
        translatedText: source.sourceText,
        sourceHash: source.sourceHash,
        status: "failed",
        errorCode: error.translationCode,
        errorMessage: error.message,
        providerCalled: true,
        usageRecordedByPaidRequest: true,
      }
    }
    const message = error instanceof Error ? error.message : String(error)
    const errorCode = error && typeof error === "object" && "code" in error && typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code
      : "provider_unavailable"
    return {
      sourceText: source.sourceText,
      translatedText: source.sourceText,
      sourceHash: source.sourceHash,
      status: "failed",
      errorCode,
      errorMessage: message,
      providerCalled: true,
      usageRecordedByPaidRequest: true,
    }
  }
}

/** Characters-only usage patch after paidRequest already booked cost (no double-bill). */
export function translationCharactersUsagePatch(input: {
  sourceText: string
  translatedText: string
  scope: "feed" | "article"
  now: string
  providerId?: string
  currency?: string
}): {
    providerId: string
    capability: string
    request: false
    succeeded: false
    failed: false
    records: 1
    charactersIn: number
    charactersOut: number
    estimatedCost: 0
    currency: string
    sourceScope: "feed" | "article"
    calledAt: string
  } {
  return {
    providerId: input.providerId ?? TRANSLATION_PROVIDER_ID,
    capability: TRANSLATION_CAPABILITY,
    request: false,
    succeeded: false,
    failed: false,
    records: 1,
    charactersIn: input.sourceText.length,
    charactersOut: input.translatedText.length,
    estimatedCost: 0,
    currency: input.currency ?? TRANSLATION_CURRENCY,
    sourceScope: input.scope,
    calledAt: input.now,
  }
}
