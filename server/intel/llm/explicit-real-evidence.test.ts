/** All records/files below are authored simulations, never real approval or imported material. */
import { randomUUID } from "node:crypto"
import { mkdirSync, realpathSync, statSync, writeFileSync } from "node:fs"
import { join, normalize } from "node:path"
import { describe, expect, it, vi } from "vitest"
import type { IntelItemRecord, IntelRepository, IntelSourceRecord, IntelVersionRecord } from "#/database/intel"
import { licensedBlocks } from "#/intel/content-license"
import { contractHash } from "#/intel/llm/explicit-analysis-contract"
import type { AnalyzeStepAuthorizationRequest, ExplicitAnalysisPlan } from "#/intel/llm/explicit-analysis-contract"
import { EVIDENCE_BUNDLE_SCHEMA, evidenceFileHash, modelServiceIdFor } from "#/intel/llm/explicit-evidence"
import { MODEL_USE_VERIFY_STEPS } from "#/intel/llm/exact-version-evidence-verifier"
import { MANUAL_IDENTIFY_PURPOSE, REAL_ANALYSIS_PURPOSE, checkReviewedRealExecution, createReviewedRealEvidenceAuthorizer, getApprovedRealAdmission } from "#/intel/llm/explicit-real-evidence"
import type { ReviewedRealAdmission } from "#/intel/llm/explicit-real-evidence"

const now = () => new Date("2026-11-17T00:00:00.000Z")
const title = "Authored offline test: port gate resumes service"
const body = `${"Authored synthetic material, not a real source. ".repeat(10)}DO-NOT-SEND-TAIL`
const service = { providerId: "test-reviewed", modelId: "test-chat", modelName: "test-model", baseUrl: "https://authored.invalid/v1" }

function setup() {
  const directory = join(process.cwd(), ".tmp", "real-approval-tests", randomUUID())
  mkdirSync(directory, { recursive: true })
  const materialPath = join(directory, "authored-source.txt")
  const basisPath = join(directory, "authored-external-decision.txt")
  const bundlePath = join(directory, "evidence.json")
  writeFileSync(materialPath, body)
  writeFileSync(basisPath, "Authored offline simulation of an external decision; NOT production authorization.")
  const source: IntelSourceRecord = { id: "intel:test-reviewed", catalogId: "TEST-REVIEWED-PORT", name: "Authored test only", kind: "rss", url: "https://authored.invalid/feed", persistence: "full", enabled: false, status: "never_run", consecutiveFailures: 0, nextSyncAt: null, lastRunAt: null, lastOkAt: null, lastErrorCode: null }
  const item: IntelItemRecord = { id: "test-item", sourceId: source.id, canonicalUrl: "https://authored.invalid/notice", title, publishedAt: null, firstSeenAt: now().toISOString(), lastSeenAt: now().toISOString(), currentVersionId: "test-version" }
  const version: IntelVersionRecord = { id: "test-version", itemId: item.id, contentHash: evidenceFileHash(body), contentScope: "full_text", extractorVersion: "authored-test", fetchedAt: now().toISOString(), createdAt: now().toISOString(), sourcePublishedAt: null, sourceUpdatedAt: null, dateEvidence: null }
  const repo = {
    getItem: vi.fn(async () => item),
    getSource: vi.fn(async () => source),
    getVersion: vi.fn(async () => version),
    readVersionBlocks: vi.fn(async () => licensedBlocks("full_text", title, body)),
    getManualVersionAction: vi.fn(async () => undefined as Record<string, unknown> | undefined),
  } satisfies Pick<IntelRepository, "getItem" | "getSource" | "getVersion" | "readVersionBlocks" | "getManualVersionAction">
  const record: ReviewedRealAdmission = {
    approvalId: "authored-review",
    reviewedBy: "offline test reviewer",
    externalDecisionRef: "authored-test-decision-not-real",
    approvedAt: "2026-11-16T00:00:00Z",
    // This unit test never opens SQLite; the separate environment regression uses an actual fixture DB.
    runtimeBinding: {
      directoryRealPath: normalize(realpathSync.native(directory)),
      databaseRealPath: normalize(realpathSync.native(materialPath)),
      databaseIdentity: { dev: statSync(materialPath, { bigint: true }).dev.toString(), ino: statSync(materialPath, { bigint: true }).ino.toString() },
    },
    originalUseBasis: { path: basisPath, sha256: evidenceFileHash("Authored offline simulation of an external decision; NOT production authorization."), summary: "Test simulation covering the unified analysis purpose" },
    originalMaterial: { path: materialPath, sha256: evidenceFileHash(body), locator: "authored paragraph" },
    sourceCatalogId: source.catalogId,
    itemId: item.id,
    versionId: version.id,
    contentHash: version.contentHash,
    payloadHash: contractHash({ title, bodyText: licensedBlocks("excerpt", title, body)[1]!.text }),
    bundleSha256: "",
    evidenceId: "authored-evidence",
    modelServiceId: modelServiceIdFor(service),
    purpose: REAL_ANALYSIS_PURPOSE,
    allowedContentScope: "excerpt",
    validFrom: "2026-11-16T00:00:00Z",
    validUntil: "2026-12-01T00:00:00Z",
    revokedAt: null,
    executionApproval: null,
  }
  const request: AnalyzeStepAuthorizationRequest = { itemId: item.id, versionId: version.id, contentHash: version.contentHash, step: "prefilter", service, readableScope: "full_text" }
  function pinBundle(alter: (raw: Record<string, unknown>) => void = () => {}) {
    const evidence: Record<string, unknown> = {
      evidenceId: record.evidenceId,
      itemId: record.itemId,
      versionId: record.versionId,
      contentHash: record.contentHash,
      modelServiceId: record.modelServiceId,
      allowedSteps: [...MODEL_USE_VERIFY_STEPS],
      allowedContentScope: record.allowedContentScope,
      validFrom: record.validFrom,
      validUntil: record.validUntil,
      revokedAt: record.revokedAt,
    }
    alter(evidence)
    const bytes = JSON.stringify({ schema: EVIDENCE_BUNDLE_SCHEMA, records: [evidence], approved: true, permitted: true })
    writeFileSync(bundlePath, bytes)
    record.bundleSha256 = evidenceFileHash(bytes)
  }
  pinBundle()
  const input = { approvalId: record.approvalId, intelRepo: repo, bundlePath, get bundleSha256() {
    return record.bundleSha256
  }, now, getApproval: () => record }
  return { directory, record, repo, source, version, request, input, pinBundle, materialPath, basisPath }
}

describe("externally reviewed single-material admission (authored simulations only)", () => {
  it("keeps the actual approval registry empty and ignores a self-approved package before any read", async () => {
    const state = setup()
    expect(getApprovedRealAdmission(state.record.approvalId)).toBeNull()
    const { getApproval: _getApproval, ...untrusted } = state.input
    expect(await createReviewedRealEvidenceAuthorizer(untrusted)(state.request)).toEqual({ ok: false, code: "real_evidence_admission_pending" })
    expect(state.repo.getItem).not.toHaveBeenCalled()
  })

  it("maps one externally reviewed purpose to four steps while keeping full-readable payload excerpt-only", async () => {
    const state = setup()
    const sender = vi.fn()
    const authorize = createReviewedRealEvidenceAuthorizer(state.input)
    for (const step of MODEL_USE_VERIFY_STEPS) {
      const result = await authorize({ ...state.request, step })
      expect(result).toMatchObject({ ok: true, allowedScope: "excerpt", evidenceFingerprint: expect.stringMatching(/^[a-f0-9]{64}$/) })
      expect(result).not.toHaveProperty("license")
      expect(result).not.toHaveProperty("permitted")
    }
    expect(sender).not.toHaveBeenCalled()
  })

  it("isolates a reviewed form purpose to extraction and refuses to borrow the CLI approval", async () => {
    const state = setup()
    const form = () => createReviewedRealEvidenceAuthorizer({ ...state.input, reviewPurpose: MANUAL_IDENTIFY_PURPOSE })
    const extract = { ...state.request, step: "extract" as const }
    expect(await form()(extract)).toEqual({ ok: false, code: "real_approval_invalid" })

    state.record.purpose = MANUAL_IDENTIFY_PURPOSE
    state.pinBundle((row) => {
      row.allowedSteps = ["extract"]
    })
    expect(await form()(extract)).toMatchObject({ ok: true, allowedScope: "excerpt" })
    expect(await form()(state.request)).toEqual({ ok: false, code: "purpose_out_of_scope" })
    expect(await createReviewedRealEvidenceAuthorizer(state.input)(extract)).toEqual({ ok: false, code: "real_approval_invalid" })
  })

  it.each(["originalMaterial", "originalUseBasis"] as const)("rejects changed %s bytes despite matching package flags", async (key) => {
    const state = setup()
    writeFileSync(state.record[key].path, "changed authored file")
    expect(await createReviewedRealEvidenceAuthorizer(state.input)(state.request)).toEqual({ ok: false, code: "real_evidence_integrity_failed" })
  })

  it.each([
    ["missing external decision", (r: ReviewedRealAdmission) => {
      r.externalDecisionRef = ""
    }],
    ["missing basis", (r: ReviewedRealAdmission) => {
      r.originalUseBasis.summary = ""
    }],
    ["fixture purpose", (r: ReviewedRealAdmission) => {
      r.purpose = "authored_synthetic_fixture" as never
    }],
    ["future review", (r: ReviewedRealAdmission) => {
      r.approvedAt = "2027-01-01T00:00:00Z"
    }],
  ] as const)("denies %s without creating a grant", async (_label, alter) => {
    const state = setup()
    alter(state.record)
    expect(await createReviewedRealEvidenceAuthorizer(state.input)(state.request)).toEqual({ ok: false, code: "real_approval_invalid" })
  })

  it.each([
    ["wrong version", (s: ReturnType<typeof setup>) => {
      s.request.versionId = "other-version"
    }, "license_mismatch"],
    ["wrong service", (s: ReturnType<typeof setup>) => {
      s.request.service = { ...service, modelName: "other-model" }
    }, "service_mismatch"],
    ["wrong payload", (s: ReturnType<typeof setup>) => {
      s.record.payloadHash = "0".repeat(64)
    }, "real_payload_mismatch"],
    ["revoked", (s: ReturnType<typeof setup>) => {
      s.record.revokedAt = now().toISOString()
      s.pinBundle()
    }, "license_revoked"],
    ["expired", (s: ReturnType<typeof setup>) => {
      s.record.validUntil = now().toISOString()
      s.pinBundle()
    }, "license_revoked"],
    ["package changes use", (s: ReturnType<typeof setup>) => {
      s.pinBundle((e) => {
        e.allowedSteps = ["prefilter"]
      })
    }, "real_evidence_invalid"],
    ["fixture source", (s: ReturnType<typeof setup>) => {
      s.source.catalogId = "FIXTURE-NEWS"
      s.record.sourceCatalogId = s.source.catalogId
    }, "real_material_source_mismatch"],
  ] as const)("denies %s", async (_label, alter, code) => {
    const state = setup()
    alter(state)
    expect(await createReviewedRealEvidenceAuthorizer(state.input)(state.request)).toEqual({ ok: false, code })
  })

  it("retains the A2 metadata/disallowed refusal without introducing metadata model use", async () => {
    const state = setup()
    state.source.persistence = "disallowed"
    expect(await createReviewedRealEvidenceAuthorizer(state.input)(state.request)).toEqual({ ok: false, code: "content_scope_exceeded" })
  })

  it.each(["private", "unverified"])("retains %s clip hard denial even with an externally pinned test record", async (kind) => {
    const state = setup()
    const draft = { protocol: "shipping-hot-clip-v1", actualUrl: "https://authored.invalid/notice", title, body: "", mode: "article", date: { raw: "", field: "", role: "unknown" }, capturedAt: now().toISOString(), extractorVersion: "authored-test" }
    const audit = kind === "private"
      ? { ...draft, capture: "manual_user_capture", usage: "private_material", rightsStatus: "unknown", recordedBy: "test", recordedAt: now().toISOString(), verification: "manual_capture_unverified" }
      : { ...draft, rights: { basis: "permission", scope: "excerpt", evidence: "unverified assertion", applicableUrl: draft.actualUrl }, declaredBy: "test", declaredAt: now().toISOString(), verification: "user_declaration_unverified" }
    state.repo.getManualVersionAction.mockResolvedValue({ operator: "test", entered_at: now().toISOString(), metadata_json: JSON.stringify(audit) })
    expect(await createReviewedRealEvidenceAuthorizer(state.input)(state.request)).toMatchObject({ ok: false, code: kind === "private" ? "private_material" : "rights_unknown" })
  })

  it("requires a separate exact execution decision and does not recursively change material fingerprints", async () => {
    const state = setup()
    const plan = { fingerprint: "authored-plan", itemId: state.record.itemId, versionId: state.record.versionId, contentHash: state.record.contentHash, currency: "USD", worstCaseCost: 0.05, limits: { maxEstimatedCost: 0.08 } } as ExplicitAnalysisPlan
    const args = { approvalId: state.record.approvalId, executionId: "run-001", plan, now, getApproval: () => state.record }
    const authorize = createReviewedRealEvidenceAuthorizer(state.input)
    const before = await authorize(state.request)
    expect(checkReviewedRealExecution(args)).toEqual({ ok: false, code: "real_execution_approval_missing" })
    state.record.executionApproval = { executionId: "run-001", planFingerprint: plan.fingerprint, externalDecisionRef: "authored-spend-decision", approvedAt: "2026-11-16T00:00:00Z", validUntil: "2026-11-18T00:00:00Z", maxEstimatedCost: 0.08, currency: "USD", maximumRequests: 5 }
    expect(checkReviewedRealExecution(args)).toEqual({ ok: true })
    expect(await authorize(state.request)).toEqual(before)
    expect(checkReviewedRealExecution({ ...args, executionId: "run-002" })).toEqual({ ok: false, code: "real_execution_approval_mismatch" })
    expect(checkReviewedRealExecution({ ...args, plan: { ...plan, fingerprint: "changed" } })).toEqual({ ok: false, code: "real_execution_approval_mismatch" })
    state.record.executionApproval.maxEstimatedCost = 0.04
    expect(checkReviewedRealExecution(args)).toEqual({ ok: false, code: "real_execution_approval_mismatch" })
  })
})
