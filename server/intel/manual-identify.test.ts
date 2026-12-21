import type { ManualIdentifyInput } from "@shared/manual-identify"
import { describe, expect, it, vi } from "vitest"
import type { SecretStore } from "#/providers/contracts"
import { LlmRegistryRepository } from "#/database/llm-registry"
import { defaultShippingSettings } from "#/database/runtime"
import { ShippingRepository, initShippingTables } from "#/database/shipping"
import { open } from "#/intel/__fixtures__/isolated-db"
import { licensedBlocks } from "#/intel/content-license"
import { contractHash } from "#/intel/llm/explicit-analysis-contract"
import type { OpenAiCompatibleTransport } from "#/intel/llm/openai-compatible"
import { identifyManualNotice, parseManualIdentifyInput } from "#/intel/manual-identify"
import type { ManualIdentifyDependencies } from "#/intel/manual-identify"
import { createManualIdentifyAdmissionReader } from "#/intel/manual-identify-authority"
import type { IntelMaterial } from "#/intel/material-read"

const title = "泊位调整通知"
const disclosure = "Published 18 November 2026"
const effective = "Effective November 20, 2026"
const basis = "现行预报窗口改为三小时。"
const body = [title, disclosure, effective, "类型：业务公告", basis].join("\n")
const input: ManualIdentifyInput = { sourceId: "intel:authored", url: "https://authored.invalid/notice", body }
const now = () => new Date("2026-11-30T12:00:00.000Z")
const suggestions = {
  title,
  publicationDate: "2026-11-18",
  effectiveDate: "2026-11-20",
  documentNumber: "文号未出现在原文",
  noticeType: "业务公告",
  summaryZh: "公告说明预报窗口改为三小时。",
  evidence: { publicationDate: disclosure, effectiveDate: effective, summaryZh: basis },
}

async function fixture(text = body) {
  const state = open()
  await initShippingTables(state.database, "real")
  const settings = new ShippingRepository(state.database, "real")
  const budget = (monthlyBudget: number) => settings.saveSettings({ ...defaultShippingSettings, sharedLlmBudget: { monthlyBudget, currency: "CNY" } })
  await budget(1)
  const registry = new LlmRegistryRepository(state.database)
  const provider = await registry.createProvider({ id: "fixture-manual-notice", name: "Authored local fixture", baseUrl: "https://provider-fixture.invalid/v1" })
  const model = await registry.createModel({ providerId: provider.id, modelName: "fixture-identifier", purpose: "chat", currency: "CNY", unitPriceIn: 2, unitPriceOut: 8 })
  await registry.upsertBinding({ step: "extract", modelId: model.id, updatedBy: "fixture" })
  const material: IntelMaterial = {
    itemId: "authored-item",
    canonicalUrl: input.url,
    source: { id: input.sourceId, catalogId: "FIXTURE-NEWS", name: "Authored fixture only", kind: "rss", url: input.url, persistence: "full" },
    version: {
      id: "authored-version",
      itemId: "authored-item",
      contentHash: contractHash(text),
      dateEvidence: null,
      sourcePublishedAt: null,
      sourceUpdatedAt: null,
      fetchedAt: now().toISOString(),
      createdAt: now().toISOString(),
      extractorVersion: "fixture",
    },
    storedContentScope: "full_text",
    contentScope: "full_text",
    title,
    blocks: licensedBlocks("full_text", title, text),
    bodyText: text,
  }
  const response = () => ({
    id: "fake-manual-response",
    model: model.modelName,
    choices: [{ finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(suggestions) } }],
    usage: { prompt_tokens: 100, completion_tokens: 40 },
  })
  const chat = vi.fn<OpenAiCompatibleTransport["chat"]>(async () => response())
  const get = vi.fn<SecretStore["get"]>(async () => "authored-offline-fixture-not-a-credential")
  const deps: ManualIdentifyDependencies = {
    db: state.database,
    secretStore: { get, has: async () => true, set: async () => {}, delete: async () => {}, source: async () => "file" },
    transport: () => ({ chat, embeddings: async () => {
      throw new Error("embeddings_disabled")
    } }),
    findAdmission: async () => ({ material, authorize: async () => ({ ok: true, allowedScope: "full_text", evidenceFingerprint: "fixture" }) }),
    now,
  }
  const count = (table: string) => (state.native.prepare(`SELECT COUNT(*) n FROM ${table}`).get() as { n: number }).n
  return { ...state, deps, chat, get, material, budget, count, response }
}

describe("manual notice identification", () => {
  it("uses one paid claim, sends only the exact approved body, and caches suggestions without an Intel write", async () => {
    const h = await fixture()
    try {
      const result = await identifyManualNotice(input, h.deps)
      expect(result).toEqual({ ok: true, suggestions: {
        title,
        publicationDate: "2026-11-18",
        effectiveDate: "2026-11-20",
        documentNumber: null,
        noticeType: "业务公告",
        summaryZh: suggestions.summaryZh,
      } })
      expect(await identifyManualNotice(input, h.deps)).toEqual(result)
      expect(h.chat).toHaveBeenCalledTimes(1)
      const sent = h.chat.mock.calls[0]![2]
      expect(sent.messages[1]).toEqual({ role: "user", content: body })
      expect(JSON.stringify(sent)).not.toContain(input.url)
      expect(h.count("paid_receipt_attempt")).toBe(1)
      expect(h.count("intel_item")).toBe(0)
      expect(h.count("intel_manual_action")).toBe(0)
      expect(h.native.prepare("SELECT request FROM paid_receipt").get()).not.toHaveProperty("request", expect.stringContaining(body))
      await h.budget(0)
      expect(await identifyManualNotice(input, h.deps)).toEqual({ ok: false, code: "paid_budget_zero" })
      expect(h.get).toHaveBeenCalledTimes(2)
      expect(h.chat).toHaveBeenCalledTimes(1)
    } finally {
      h.native.close()
    }
  })

  it("leaves omitted or ambiguous fields blank even when the model proposes them", async () => {
    const published = "发布日期：2026年11月5日"
    const ambiguous = "Effective 11/12/2026"
    const text = [published, ambiguous, basis].join("\n")
    const h = await fixture(text)
    try {
      const response = h.response()
      response.choices[0]!.message.content = JSON.stringify({
        ...suggestions,
        publicationDate: "2026-11-05",
        effectiveDate: "2026-11-12",
        evidence: { publicationDate: published, effectiveDate: ambiguous, summaryZh: "不存在的依据" },
      })
      h.chat.mockResolvedValueOnce(response)
      expect(await identifyManualNotice({ ...input, body: text }, h.deps)).toEqual({ ok: true, suggestions: {
        title: null,
        publicationDate: "2026-11-05",
        effectiveDate: null,
        documentNumber: null,
        noticeType: null,
        summaryZh: null,
      } })
    } finally {
      h.native.close()
    }
  })

  it("denies unreviewed materials, changed pastes, and zero budgets before any model, secret or receipt", async () => {
    const h = await fixture()
    try {
      const own = createManualIdentifyAdmissionReader(h.repository, "unused-without-an-external-review.sqlite3")
      expect(await identifyManualNotice(input, { ...h.deps, findAdmission: own })).toEqual({ ok: false, code: "no_model_permission" })
      expect(await identifyManualNotice({ ...input, body: `${body}\n未获批准的尾部。` }, h.deps)).toEqual({ ok: false, code: "no_model_permission" })
      expect(parseManualIdentifyInput({ ...input, approved: true })).toBeNull()
      await h.budget(0)
      expect(await identifyManualNotice(input, h.deps)).toEqual({ ok: false, code: "paid_budget_zero" })
      expect(h.get).not.toHaveBeenCalled()
      expect(h.chat).not.toHaveBeenCalled()
      expect(h.count("paid_receipt_attempt")).toBe(0)
      expect(h.count("intel_item")).toBe(0)
    } finally {
      h.native.close()
    }
  })
})
