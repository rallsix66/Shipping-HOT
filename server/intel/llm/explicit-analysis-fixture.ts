/** Authored, provider-free fixture environment. Never imports or admits real material. */
import { createHash } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import { join, resolve } from "node:path"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import { defaultTranslationSettings } from "@shared/shipping"
import { IntelRepository } from "#/database/intel"
import { LlmRegistryRepository } from "#/database/llm-registry"
import { defaultShippingSettings } from "#/database/runtime"
import { ShippingRepository, initShippingTables } from "#/database/shipping"
import { licensedBlocks } from "#/intel/content-license"
import { FileSecretStore } from "#/secrets/file-secret-store"
import { MODEL_USE_VERIFY_STEPS } from "#/intel/llm/exact-version-evidence-verifier"
import { EVIDENCE_BUNDLE_SCHEMA, FIXTURE_REVIEW_BASIS, FIXTURE_REVIEW_SCHEMA, modelServiceIdFor } from "#/intel/llm/explicit-evidence"

export const EXPLICIT_FIXTURE_SCHEMA = "shipping-hot-explicit-fixture-environment-v1"
export const EXPLICIT_FIXTURE_NOW = "2026-11-17T00:00:00.000Z"
export const EXPLICIT_FIXTURE_SCENARIOS = ["normal", "tiebreak", "block", "nonpolicy", "failed", "unknown", "truncated", "crash-after-receipt"] as const
export type ExplicitFixtureScenario = (typeof EXPLICIT_FIXTURE_SCENARIOS)[number]

export interface ExplicitAnalysisFixtureMarker {
  schema: typeof EXPLICIT_FIXTURE_SCHEMA
  database: "analysis.sqlite3"
  itemId: string
  versionId: string
  contentHash: string
  bundleFile: "evidence.json"
  bundleSha256: string
  reviewFile: "review.json"
  reviewSha256: string
  secretFile: "provider-secrets.json"
  fixture: true
  scenario: ExplicitFixtureScenario
  providerId: string
  modelId: string
}

const fixtureTitle = "[SYNTHETIC] 【原创合成】示例贸易资料申报规则 SH-FIXTURE-001"
const fixtureBody = [
  "本材料为 Shipping HOT 离线验收原创合成文本，不是现实中的法律、官方通知或来源抓取。",
  "示例发布方 Fixture Trade Desk 于 2026-11-17 说明，越南进口贸易资料自 2026-12-01 起增加一个虚构的申报参考字段。",
  "虚构文件编号 SH-FIXTURE-001。此处不设真实处罚或现实业务义务，所有国家、时间和风险判断仅用于测试持久化与政策候选流程。",
  "本段是用于摘录范围验收的原创补充。阅读许可缩窄时，后面的正文不得进入模型评分提示。",
  "FIXTURE-TAIL-MUST-NOT-LEAK-UNDER-EXCERPT：这段尾文只能在完整正文范围内被读取和发送。",
].join("\n\n")

function hash(bytes: string): string {
  return createHash("sha256").update(bytes, "utf8").digest("hex")
}

function fixtureDatabase(path: string) {
  const native = new NativeDatabase(path)
  const db = createDatabase({
    name: "sqlite",
    dialect: "sqlite",
    getInstance: () => native,
    exec: (sql: string) => native.exec(sql),
    prepare: (sql: string) => {
      const statement = native.prepare(sql)
      return {
        all: async (...values: Array<string | number | boolean | null | undefined>) => statement.all(...values),
        get: async (...values: Array<string | number | boolean | null | undefined>) => statement.get(...values),
        run: async (...values: Array<string | number | boolean | null | undefined>) => {
          const result = statement.run(...values)
          return { success: result.changes > 0, changes: result.changes, lastInsertRowid: result.lastInsertRowid }
        },
      }
    },
    dispose: () => native.close(),
  } as never)
  return { db, native }
}

/** Caller validates its isolated root. An existing directory is always refused, never reused or cleared. */
export async function seedExplicitAnalysisFixture(directory: string, options: { scenario?: ExplicitFixtureScenario } = {}) {
  const scenario = options.scenario ?? "normal"
  if (!(EXPLICIT_FIXTURE_SCENARIOS as readonly string[]).includes(scenario)) throw new Error("fixture_scenario_invalid")
  const target = resolve(directory)
  await mkdir(target)
  const databasePath = join(target, "analysis.sqlite3")
  const secretPath = join(target, "provider-secrets.json")
  const bundlePath = join(target, "evidence.json")
  const reviewPath = join(target, "review.json")
  const { db, native } = fixtureDatabase(databasePath)
  let marker: ExplicitAnalysisFixtureMarker
  try {
    await initShippingTables(db, "real")
    // Existing migrations may seed source-directory rows; none is runnable in this fixture.
    await db.prepare("UPDATE intel_source SET enabled = 0").run()
    await new ShippingRepository(db, "real").saveSettings({
      ...structuredClone(defaultShippingSettings),
      sourceEnabled: false,
      providerEnabled: false,
      translation: { ...structuredClone(defaultTranslationSettings), enabled: false, monthlyBudget: 0 },
      sharedLlmBudget: { monthlyBudget: 10, currency: "USD" },
    })
    const registry = new LlmRegistryRepository(db)
    const provider = await registry.createProvider({
      id: "fixture-explicit-vendor",
      name: "Offline Synthetic Fixture",
      baseUrl: "https://fixture-explicit.invalid/v1",
    })
    const model = await registry.createModel({
      id: "fixture-explicit-chat",
      providerId: provider.id,
      modelName: "synthetic-fixture-chat-v1",
      purpose: "chat",
      unitPriceIn: 1,
      unitPriceOut: 2,
      currency: "USD",
    })
    for (const step of ["prefilter", "extract"] as const) {
      await registry.upsertBinding({ step, modelId: model.id, updatedBy: "authored-offline-fixture" })
    }
    // No inherited environment secrets, and no writes outside this new fixture directory.
    await new FileSecretStore({ path: secretPath, environment: {} }).set(provider.secretRef, "synthetic-offline-key-never-a-real-credential")
    const intel = new IntelRepository(db)
    await intel.upsertSource({
      id: "intel:fixture-news",
      catalogId: "FIXTURE-NEWS",
      name: "Authored synthetic information fixture",
      kind: "rss",
      url: "https://fixture-news.invalid/feed.xml",
      persistence: "full",
      enabled: false,
    }, EXPLICIT_FIXTURE_NOW)
    const contentHash = hash(`${fixtureTitle}\n${fixtureBody}`)
    const saved = await intel.writeEntry({
      sourceId: "intel:fixture-news",
      canonicalUrl: "https://fixture-news.invalid/authored/sh-fixture-001",
      title: fixtureTitle,
      contentHash,
      contentScope: "full_text",
      extractorVersion: "authored-explicit-fixture-v1",
      blocks: licensedBlocks("full_text", fixtureTitle, fixtureBody),
      fetchedAt: EXPLICIT_FIXTURE_NOW,
    })
    const evidenceId = "fixture-authored-exact-version-v1"
    const bundle = {
      schema: EVIDENCE_BUNDLE_SCHEMA,
      records: [{
        evidenceId,
        itemId: saved.itemId,
        versionId: saved.versionId,
        contentHash,
        modelServiceId: modelServiceIdFor({ providerId: provider.id, baseUrl: provider.baseUrl, modelId: model.id, modelName: model.modelName }),
        allowedSteps: [...MODEL_USE_VERIFY_STEPS],
        allowedContentScope: "full_text",
        validFrom: EXPLICIT_FIXTURE_NOW,
        validUntil: null,
        revokedAt: null,
      }],
    }
    const bundleBytes = `${JSON.stringify(bundle, null, 2)}\n`
    const bundleSha256 = hash(bundleBytes)
    const reviewBytes = `${JSON.stringify({
      schema: FIXTURE_REVIEW_SCHEMA,
      reviewId: "synthetic-author-review-v1",
      reviewBasis: FIXTURE_REVIEW_BASIS,
      reviewedFile: "evidence.json",
      reviewedSha256: bundleSha256,
      evidenceIds: [evidenceId],
    }, null, 2)}\n`
    await writeFile(bundlePath, bundleBytes, { encoding: "utf8", flag: "wx" })
    await writeFile(reviewPath, reviewBytes, { encoding: "utf8", flag: "wx" })
    marker = {
      schema: EXPLICIT_FIXTURE_SCHEMA,
      database: "analysis.sqlite3",
      itemId: saved.itemId,
      versionId: saved.versionId,
      contentHash,
      bundleFile: "evidence.json",
      bundleSha256,
      reviewFile: "review.json",
      reviewSha256: hash(reviewBytes),
      secretFile: "provider-secrets.json",
      fixture: true,
      scenario,
      providerId: provider.id,
      modelId: model.id,
    }
    // Completion marker is written last; a partial seed can never look ready.
    await writeFile(join(target, "fixture.json"), `${JSON.stringify(marker, null, 2)}\n`, { encoding: "utf8", flag: "wx" })
  } finally {
    native.close()
  }
  return { ...marker, directory: target, databasePath, secretPath, bundlePath, reviewPath }
}
