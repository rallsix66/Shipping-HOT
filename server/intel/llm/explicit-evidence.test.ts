/** Independent adapter contract tests: authored fixtures only, retained under this worktree's .tmp. */
import { randomUUID } from "node:crypto"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import { afterEach, describe, expect, it, vi } from "vitest"
import { IntelRepository } from "#/database/intel"
import { LlmRegistryRepository } from "#/database/llm-registry"
import { readIntelMaterial } from "#/intel/material-read"
import { EXPLICIT_FIXTURE_NOW, seedExplicitAnalysisFixture } from "#/intel/llm/explicit-analysis-fixture"
import type { AnalyzeStepAuthorizationRequest } from "#/intel/llm/explicit-analysis-contract"
import type { TrustedModelUseEvidence } from "#/intel/llm/exact-version-evidence-verifier"
import { createExplicitEvidenceAuthorizer, evidenceFileHash } from "#/intel/llm/explicit-evidence"
import type { ExplicitEvidenceInput, FixtureEvidenceReview } from "#/intel/llm/explicit-evidence"

const closeConnections: Array<() => void> = []
afterEach(() => {
  while (closeConnections.length) closeConnections.pop()!()
  vi.restoreAllMocks()
})

type Fixture = Awaited<ReturnType<typeof seedExplicitAnalysisFixture>>
interface Bundle {
  schema: string
  records: TrustedModelUseEvidence[]
  approved?: boolean
  permitted?: boolean
  fixture?: boolean
}

function readonlyDatabase(path: string) {
  const native = new NativeDatabase(path, { readonly: true })
  native.exec("PRAGMA query_only = ON")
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
  closeConnections.push(() => native.close())
  return { db, native }
}

async function authoredCase(label: string, setupDatabase?: (native: InstanceType<typeof NativeDatabase>, fixture: Fixture) => void) {
  const root = join(process.cwd(), ".tmp", "explicit-evidence-tests")
  mkdirSync(root, { recursive: true })
  const fixture = await seedExplicitAnalysisFixture(join(root, `${label}-${randomUUID()}`))
  if (setupDatabase) {
    const setup = new NativeDatabase(fixture.databasePath)
    try {
      setupDatabase(setup, fixture)
    } finally {
      setup.close()
    }
  }
  const { db, native } = readonlyDatabase(fixture.databasePath)
  const intel = new IntelRepository(db)
  const registry = new LlmRegistryRepository(db)
  const provider = (await registry.getProvider(fixture.providerId))!
  const model = (await registry.getModel(fixture.modelId))!
  const request: AnalyzeStepAuthorizationRequest = {
    itemId: fixture.itemId,
    versionId: fixture.versionId,
    contentHash: fixture.contentHash,
    step: "prefilter",
    readableScope: "full_text",
    service: { providerId: provider.id, baseUrl: provider.baseUrl, modelId: model.id, modelName: model.modelName },
  }
  const input: ExplicitEvidenceInput = {
    mode: "fixture",
    bundlePath: fixture.bundlePath,
    bundleSha256: fixture.bundleSha256,
    reviewPath: fixture.reviewPath,
    reviewSha256: fixture.reviewSha256,
    intelRepo: intel,
    now: () => new Date(EXPLICIT_FIXTURE_NOW),
  }
  const bundle = JSON.parse(readFileSync(fixture.bundlePath, "utf8")) as Bundle
  const review = JSON.parse(readFileSync(fixture.reviewPath, "utf8")) as FixtureEvidenceReview
  function retainInput() {
    writeFileSync(join(fixture.directory, "adapter-test-input.json"), `${JSON.stringify({
      label,
      itemId: input.intelRepo ? fixture.itemId : null,
      versionId: fixture.versionId,
      contentHash: fixture.contentHash,
      mode: input.mode,
      bundlePath: input.bundlePath,
      bundleSha256: input.bundleSha256,
      reviewPath: input.reviewPath,
      reviewSha256: input.reviewSha256,
      now: EXPLICIT_FIXTURE_NOW,
    }, null, 2)}\n`)
  }
  function pinReview() {
    const bytes = `${JSON.stringify(review, null, 2)}\n`
    writeFileSync(input.reviewPath, bytes)
    input.reviewSha256 = evidenceFileHash(bytes)
    retainInput()
  }
  function pinBundle() {
    const bytes = `${JSON.stringify(bundle, null, 2)}\n`
    writeFileSync(input.bundlePath, bytes)
    input.bundleSha256 = evidenceFileHash(bytes)
    review.reviewedSha256 = input.bundleSha256
    pinReview()
  }
  retainInput()
  return { fixture, db, native, intel, input, request, bundle, review, pinBundle, pinReview, retainInput }
}

/** A denied authorization must leave a guarded downstream sender unused. */
async function expectDenied(input: ExplicitEvidenceInput, request: AnalyzeStepAuthorizationRequest, code: string) {
  const sender = vi.fn()
  const result = await createExplicitEvidenceAuthorizer(input)(request)
  if (result.ok) sender()
  expect(result).toEqual({ ok: false, code })
  expect(sender).not.toHaveBeenCalled()
}

describe("explicit reviewed evidence adapter", () => {
  it("verifies each explicitly allowed fixture step with a readonly repository and no Provider work", async () => {
    const state = await authoredCase("normal")
    const fetch = vi.spyOn(globalThis, "fetch").mockImplementation(() => {
      throw new Error("network forbidden")
    })
    const authorize = createExplicitEvidenceAuthorizer(state.input)
    for (const step of ["prefilter", "extract", "severity", "severity_tiebreak"] as const) {
      const result = await authorize({ ...state.request, step })
      expect(result).toMatchObject({ ok: true, allowedScope: "full_text", evidenceFingerprint: expect.stringMatching(/^[a-f0-9]{64}$/) })
      expect(result).not.toHaveProperty("license")
      expect(result).not.toHaveProperty("permitted")
    }
    expect(state.native.prepare("SELECT total_changes() AS n").get()).toEqual({ n: 0 })
    expect(state.native.prepare("SELECT COUNT(*) AS n FROM paid_receipt").get()).toEqual({ n: 0 })
    expect(state.native.prepare("SELECT COUNT(*) AS n FROM intel_analysis").get()).toEqual({ n: 0 })
    expect(fetch).not.toHaveBeenCalled()
  })

  it("denies real mode before reading the repo despite pinned review and package approval flags", async () => {
    const state = await authoredCase("real-denied")
    Object.assign(state.bundle, { approved: true, permitted: true, fixture: true })
    state.pinBundle()
    let repositoryReads = 0
    const forbiddenRepo = new Proxy({}, { get() {
      repositoryReads++
      throw new Error("real-mode repo must not be read")
    } }) as ExplicitEvidenceInput["intelRepo"]
    const input = { ...state.input, mode: "real" as const, intelRepo: forbiddenRepo }
    await expectDenied(input, state.request, "real_evidence_admission_pending")
    expect(repositoryReads).toBe(0)
  })

  it("requires a separate readable review even when the fixture evidence package is otherwise valid", async () => {
    const state = await authoredCase("review-missing")
    state.input.reviewPath = join(state.fixture.directory, "review-not-provided.json")
    state.retainInput()
    await expectDenied(state.input, state.request, "evidence_read_or_integrity_failed")
  })

  it.each([
    ["review-file", (review: FixtureEvidenceReview) => {
      review.reviewedFile = "other-package.json"
    }],
    ["review-pinned-bundle-hash", (review: FixtureEvidenceReview) => {
      review.reviewedSha256 = "0".repeat(64)
    }],
    ["review-basis", (review: FixtureEvidenceReview) => {
      review.reviewBasis = "operator_checkbox" as never
    }],
    ["review-schema", (review: FixtureEvidenceReview) => {
      review.schema = "bundle-self-approval" as never
    }],
  ] as const)("rejects a digest-pinned but invalid %s", async (label, alter) => {
    const state = await authoredCase(label)
    alter(state.review)
    state.pinReview()
    await expectDenied(state.input, state.request, "evidence_review_invalid")
  })

  it("rejects a changed review file even when its new contents still claim the correct bundle", async () => {
    const state = await authoredCase("review-byte-drift")
    writeFileSync(state.input.reviewPath, `${readFileSync(state.input.reviewPath, "utf8")}\n`)
    await expectDenied(state.input, state.request, "evidence_read_or_integrity_failed")
  })

  it("rejects a caller supplied incorrect review digest", async () => {
    const state = await authoredCase("review-input-hash")
    state.input.reviewSha256 = "0".repeat(64)
    state.retainInput()
    await expectDenied(state.input, state.request, "evidence_read_or_integrity_failed")
  })

  it("rejects evidence package drift without silently accepting a semantically identical replacement", async () => {
    const state = await authoredCase("bundle-byte-drift")
    writeFileSync(state.input.bundlePath, `${readFileSync(state.input.bundlePath, "utf8")}\n`)
    await expectDenied(state.input, state.request, "evidence_read_or_integrity_failed")
  })

  it("honors revocation even in a correctly re-pinned fixture package", async () => {
    const state = await authoredCase("revoked")
    state.bundle.records[0]!.revokedAt = EXPLICIT_FIXTURE_NOW
    state.pinBundle()
    await expectDenied(state.input, state.request, "license_revoked")
  })

  it.each([
    ["wrong-evidence-version", (row: TrustedModelUseEvidence) => {
      row.versionId = "another-version"
    }],
    ["wrong-evidence-hash", (row: TrustedModelUseEvidence) => {
      row.contentHash = "0".repeat(64)
    }],
  ] as const)("rejects %s without falling back to another identity", async (label, alter) => {
    const state = await authoredCase(label)
    alter(state.bundle.records[0]!)
    state.pinBundle()
    await expectDenied(state.input, state.request, "rights_missing")
  })

  it("rejects a nonexistent requested version rather than falling back to current", async () => {
    const state = await authoredCase("wrong-request-version")
    await expectDenied(state.input, { ...state.request, versionId: "not-the-version" }, "material_version_not_found")
  })

  it("rejects a requested hash different from the actual readonly material", async () => {
    const state = await authoredCase("wrong-request-hash")
    await expectDenied(state.input, { ...state.request, contentHash: "0".repeat(64) }, "license_mismatch")
  })

  it.each(["severity", "severity_tiebreak"] as const)("does not infer %s permission from extract permission", async (step) => {
    const state = await authoredCase(`purpose-${step}`)
    state.bundle.records[0]!.allowedSteps = ["prefilter", "extract"]
    state.pinBundle()
    await expectDenied(state.input, { ...state.request, step }, "rights_missing")
  })

  it("does not transfer permission to a different model endpoint", async () => {
    const state = await authoredCase("different-service")
    await expectDenied(state.input, { ...state.request, service: { ...state.request.service, baseUrl: "https://other-fixture.invalid/v1" } }, "rights_missing")
  })

  it.each(["stored-excerpt", "current-excerpt"] as const)("uses effective readable scope for %s instead of a bare full persistence flag", async (kind) => {
    const state = await authoredCase(kind, (native, fixture) => {
      if (kind === "stored-excerpt") native.prepare("UPDATE intel_item_version SET content_scope='excerpt' WHERE id=?").run(fixture.versionId)
      else native.prepare("UPDATE intel_source SET persistence='excerpt_only' WHERE id='intel:fixture-news'").run()
    })
    const read = await readIntelMaterial(state.intel, state.fixture.itemId, state.fixture.versionId)
    expect(read.ok).toBe(true)
    if (!read.ok) throw new Error(read.code)
    expect(read.material.contentScope).toBe("excerpt")
    expect(read.material.bodyText!.length).toBeLessThanOrEqual(280)
    expect(read.material.bodyText).not.toContain("这段尾文只能在完整正文范围内被读取和发送")
    if (kind === "stored-excerpt") expect(read.material.source.persistence).toBe("full")
    else expect(read.material.storedContentScope).toBe("full_text")
    expect(await createExplicitEvidenceAuthorizer(state.input)(state.request)).toMatchObject({ ok: true, allowedScope: "excerpt" })
    expect(state.native.prepare("SELECT total_changes() AS n").get()).toEqual({ n: 0 })
  })
})
