import type { IntelVersionAnalysis } from "@shared/intel-version-analysis"
import { isNoticeDate } from "@shared/manual-notice"
import { shippingChainStageLabels } from "@shared/shipping-chain-stages"
import type { IntelAnalysisRecord } from "#/database/intel-analysis"
import type { IntelVersionRecord } from "#/database/intel"
import type { PortDirectoryRepository } from "#/database/port-directory"
import { isEventType, median3 } from "#/intel/industry/selection"
import { selectConsistentAnalysisRun } from "#/intel/label-service"

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null
}

function storedObject(json: string | null): Record<string, unknown> | null {
  if (!json) return null
  try {
    return object(JSON.parse(json))
  } catch {
    return null
  }
}

function savedDate(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 64) return null
  const date = value.trim()
  const iso = /^\d{4}-\d{2}-\d{2}(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:(?:0\d|1[0-3]):?[0-5]\d|14:?00))?)?$/
  return iso.test(date) && isNoticeDate(date.slice(0, 10)) ? date : null
}

/** The extraction contract keeps verbatim operational details in flat 'numbers' strings. */
function operationalScope(numbers: unknown, evidence: string | null): string[] {
  if (!evidence) return []
  const descriptiveKey = /业务范围|受影响|影响范围|提空箱|提重箱|措施|例外|affected|operations?|scope|measures?|exceptions?|restrictions?/i
  const actionInText = /暂停|停办|停止|停运|关闭|恢复|限制|不受影响|照常|正常|继续|除外|例外|豁免|\b(?:suspend(?:ed|s)?|paus(?:e|ed)|resume[sd]?|except(?:ion)?|unaffected|normal)\b/i
  const excerpts = new Map<string, number>()
  for (const [key, value] of Object.entries(object(numbers) ?? {})) {
    if (typeof value !== "string") continue
    const text = value.trim()
    if (!text || (!descriptiveKey.test(key) && !actionInText.test(text))) continue
    const position = evidence.indexOf(text)
    if (position >= 0) excerpts.set(text, position)
  }
  return [...excerpts].sort((a, b) => a[1] - b[1]).map(([text]) => text)
}

function score(row: IntelAnalysisRecord | undefined): number | null {
  if (!row) return null
  for (const value of [storedObject(row.basis)?.severity, object(storedObject(row.outputJson)?.basis)?.severity]) {
    if (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5) return value
  }
  return null
}

function savedCodes(value: unknown, valid: (code: string) => boolean): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((code): code is string => typeof code === "string")
    .map(code => code.trim().toUpperCase())
    .filter(valid)
}

type PortLookup = Pick<PortDirectoryRepository, "getPortByUNLocode">

async function projectRun(rows: IntelAnalysisRecord[], evidence: string | null, portDirectory: PortLookup): Promise<IntelVersionAnalysis | null> {
  const usable = rows.filter(row => row.provenance === "ai" && (row.status === "completed" || row.status === "reused"))
  const prefilterRow = usable.findLast(row => row.step === "prefilter")
  const decision = storedObject(prefilterRow?.outputJson ?? null)?.decision
  const prefilter = decision === "PASS" || decision === "BLOCK" || decision === "UNKNOWN" ? decision : null

  const extracted = prefilter === "BLOCK" ? undefined : usable.findLast(row => row.step === "extract")
  const storedExtract = object(storedObject(extracted?.outputJson ?? null)?.extract)
  const rawEventType = storedExtract?.eventType
  const eventType = isEventType(rawEventType) ? rawEventType : null
  const countries = savedCodes(storedExtract?.countries, code => /^[A-Z]{2}$/.test(code))
  const unlocodes = savedCodes(storedExtract?.ports, code => /^[A-Z]{2}[A-Z0-9]{3}$/.test(code))
  const chainStages = savedCodes(storedExtract?.chainStages, code => shippingChainStageLabels.has(code))
  const conclusion = {
    effectiveFrom: savedDate(storedExtract?.effectiveFrom),
    effectiveUntil: savedDate(storedExtract?.effectiveUntil),
    operationalScope: operationalScope(storedExtract?.numbers, evidence),
  }
  const first = prefilter === "BLOCK" ? undefined : usable.findLast(row => row.step === "severity" && row.attemptIndex === 1)
  const second = prefilter === "BLOCK" ? undefined : usable.findLast(row => row.step === "severity" && row.attemptIndex === 2)
  const firstScore = score(first)
  const secondScore = score(second)
  const needsTiebreak = firstScore !== null && secondScore !== null && Math.abs(firstScore - secondScore) > 1
  const tiebreak = needsTiebreak ? usable.findLast(row => row.step === "severity_tiebreak" && row.attemptIndex === 3) : undefined
  const thirdScore = score(tiebreak)
  const severity = firstScore === null || secondScore === null
    ? null
    : needsTiebreak
      ? thirdScore === null ? null : median3(firstScore, secondScore, thirdScore)
      : firstScore

  if (eventType === null && severity === null && prefilter === null) return null
  const hasExtractConclusion = eventType !== null || conclusion.effectiveFrom !== null || conclusion.effectiveUntil !== null || conclusion.operationalScope.length > 0
    || countries.length > 0 || unlocodes.length > 0 || chainStages.length > 0
  const included = [
    prefilter === null ? undefined : prefilterRow,
    hasExtractConclusion ? extracted : undefined,
    ...(severity === null ? [] : [first, second, tiebreak]),
  ]
  const modelNames = included.flatMap((row) => {
    const modelName = row?.modelName?.trim()
    return modelName && modelName.length <= 200 ? [modelName] : []
  })
  const ports = await Promise.all(unlocodes.map(async unlocode => ({
    unlocode,
    nameZh: (await portDirectory.getPortByUNLocode(unlocode))?.nameZh || null,
  })))
  return { eventType, severity, prefilter, modelNames: [...new Set(modelNames)], evidence, conclusion: { ...conclusion, countries, ports, chainStages } }
}

export async function projectSavedIntelAnalysis(
  rows: IntelAnalysisRecord[],
  version: Pick<IntelVersionRecord, "id" | "itemId" | "contentHash">,
  evidence: string | null,
  portDirectory: PortLookup,
): Promise<IntelVersionAnalysis | null> {
  let remaining = rows
  while (remaining.length) {
    const selected = selectConsistentAnalysisRun(remaining)
    if (!selected.runId) break
    if (selected.rows.every(row => row.itemId === version.itemId && row.versionId === version.id && row.contentHash === version.contentHash)) {
      const analysis = await projectRun(selected.rows, evidence, portDirectory)
      if (analysis) return analysis
    }
    remaining = remaining.filter(row => row.runId !== selected.runId)
  }
  return null
}
