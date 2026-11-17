import { createHash } from "node:crypto"
import { Buffer } from "node:buffer"
import type { IntelContentScope } from "#/database/intel"
import type { IntelAnalysisStep } from "#/database/intel-analysis"
import { licensedBlocks } from "#/intel/content-license"
import type { IntelMaterial } from "#/intel/material-read"
import { stableJson } from "#/intel/llm/receipts"
import type { OpenAiChatRequest } from "#/intel/llm/openai-compatible"

export interface AnalyzeStepService {
  providerId: string
  baseUrl: string
  modelId: string
  modelName: string
}

export interface AnalyzeStepAuthorizationRequest {
  itemId: string
  versionId: string
  contentHash: string
  step: IntelAnalysisStep
  service: AnalyzeStepService
  readableScope: IntelContentScope
}

export type AnalyzeStepAuthorization =
  | { ok: true, allowedScope: IntelContentScope, evidenceFingerprint: string }
  | { ok: false, code: string }

export type AnalyzeStepAuthorizationResult = AnalyzeStepAuthorization

export type AnalyzeStepAuthorizer = (request: AnalyzeStepAuthorizationRequest) => Promise<AnalyzeStepAuthorization>

export interface ExplicitAnalysisLimits {
  maxInputTokens: number
  prefilterMaxTokens: number
  extractMaxTokens: number
  severityMaxTokens: number
  /** Independent byte limit on extraction response, including a received/truncated response. */
  maxExtractBytes: number
  /** A deliberately supplied one-execution estimate ceiling; never a monthly pool. */
  maxEstimatedCost: number
  timeoutMs: number
  maxResponseBytes: number
}

export const DEFAULT_EXPLICIT_ANALYSIS_LIMITS: ExplicitAnalysisLimits = {
  maxInputTokens: 65_536,
  prefilterMaxTokens: 256,
  extractMaxTokens: 2048,
  severityMaxTokens: 256,
  maxExtractBytes: 8192,
  maxEstimatedCost: 0,
  timeoutMs: 30_000,
  maxResponseBytes: 256 * 1024,
}

export interface ExplicitAnalysisRequestDescriptor {
  step: IntelAnalysisStep
  attemptIndex: number
  providerId: string
  providerSecretRef: string
  baseUrl: string
  modelId: string
  modelName: string
  currency: string
  promptHash: string
  contentScope: IntelContentScope
  evidenceFingerprint: string
  maxInputTokens: number
  maxOutputTokens: number
  thinking?: OpenAiChatRequest["thinking"]
  estimatedCost: number
  capability: "intel_prefilter" | "intel_extract"
  purpose: string
  attemptTag: string
  identity: Record<string, unknown>
  logicalKey: string
}

export interface ExplicitAnalysisPlan {
  contract: "shipping-explicit-analysis-v1"
  fingerprint: string
  /** Request semantics exclude approval/budget/deadline metadata, so those cannot buy a retry. */
  requestFingerprint: string
  itemId: string
  versionId: string
  contentHash: string
  sourceId: string
  catalogId: string
  readableScope: IntelContentScope
  readableHash: string
  bindingFingerprint: string
  limits: ExplicitAnalysisLimits
  requests: ExplicitAnalysisRequestDescriptor[]
  currency: string
  worstCaseCost: number
  maximumRequests: 5
  httpPolicy: {
    maxResponseBytes: number
    timeoutMs: number
    modelRule: "exact"
    redirect: "error"
  }
}

export interface ExplicitPipelineControls {
  plan: ExplicitAnalysisPlan
  authorize: AnalyzeStepAuthorizer
  /** An audit callback before paidRequest's claim, never a replacement budget/rights gate. */
  beforeRequest?: (request: ExplicitAnalysisRequestDescriptor) => Promise<void>
}

export function contractHash(value: unknown): string {
  return createHash("sha256").update(stableJson(value)).digest("hex")
}

export function narrowContentScope(a: IntelContentScope, b: IntelContentScope): IntelContentScope {
  const scopes = ["metadata_only", "excerpt", "full_text"] as const
  const ai = scopes.indexOf(a)
  const bi = scopes.indexOf(b)
  return scopes[Math.max(0, Math.min(ai, bi))]!
}

export function scopedMaterialPayload(material: IntelMaterial, allowed: IntelContentScope): { title: string, bodyText: string | null } {
  const scope = narrowContentScope(material.contentScope, allowed)
  const blocks = licensedBlocks(scope, material.title, material.bodyText ?? "")
  return { title: material.title, bodyText: blocks.filter(block => block.type !== "title").map(block => block.text).join("") || null }
}

/** This slice pins DeepSeek only; it adds no setting and leaves other services unchanged. */
export function explicitAnalysisThinking(baseUrl: string): OpenAiChatRequest["thinking"] {
  return new URL(baseUrl).origin === "https://api.deepseek.com" ? { type: "disabled" } : undefined
}

/** Deliberately conservative byte bound over the full serialized system/user request, plus framing. */
export function estimateChatInputTokens(system: string, user: string, modelName: string, maxTokens: number, thinking?: OpenAiChatRequest["thinking"]): number {
  return Buffer.byteLength(JSON.stringify({ model: modelName, temperature: 0, max_tokens: maxTokens, ...(thinking ? { thinking } : {}), messages: [{ role: "system", content: system }, { role: "user", content: user }] }), "utf8") + 128
}

export function materialReadableHash(material: IntelMaterial): string {
  return contractHash({ title: material.title, bodyText: material.bodyText, scope: material.contentScope })
}
