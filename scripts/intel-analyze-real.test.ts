/** Real-mode rejection/readonly checks use authored fixture bytes only. No real import or secret. */
import { spawnSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { describe, expect, it } from "vitest"
import { seedExplicitAnalysisFixture } from "../server/intel/llm/explicit-analysis-fixture"
import { evidenceFileHash } from "../server/intel/llm/explicit-evidence"

const root = resolve(process.cwd())

function cli(directory: string, command: string, mode: string, extra: string[] = []) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/API_KEY|TOKEN|SECRET|^SHIPPING_|^NODE_OPTIONS$/.test(key)))
  const result = spawnSync(process.execPath, ["--import", pathToFileURL(join(root, "test/explicit-analysis-offline-guard.mjs")).href, "--import", "tsx/esm", "--experimental-loader", "./scripts/tsx-alias-loader.mjs", "scripts/intel-analyze.ts", command, "--directory", directory, "--execution-id", "authored-run", "--mode", mode, ...extra], {
    cwd: root,
    env: { ...env, SHIPPING_RUNTIME_ENABLED: "false", EXPLICIT_OFFLINE_GUARD_LEDGER: join(directory, "outbound-attempts.jsonl") },
    encoding: "utf8",
    timeout: 25000,
    maxBuffer: 4 * 1024 * 1024,
  })
  expect(result.error, result.stderr).toBeUndefined()
  expect(existsSync(join(directory, "outbound-attempts.jsonl"))).toBe(false)
  const output = result.stdout.trim() || result.stderr.trim().split(/\r?\n/).at(-1)!
  return { status: result.status, value: JSON.parse(output) }
}

async function authoredDirectory(withPlan = false) {
  const runtimeRoot = join(root, ".tmp", "explicit-analysis-runs")
  mkdirSync(runtimeRoot, { recursive: true })
  const state = await seedExplicitAnalysisFixture(join(runtimeRoot, `real-refusal-${randomUUID()}`))
  if (withPlan) expect(cli(state.directory, "plan", "fixture", ["--max-cost", "1", "--currency", "USD"]).status).toBe(0)
  const marker = {
    schema: "shipping-hot-explicit-real-environment-v1",
    fixture: false,
    database: "analysis.sqlite3",
    itemId: state.itemId,
    versionId: state.versionId,
    contentHash: state.contentHash,
    bundleFile: "evidence.json",
    bundleSha256: state.bundleSha256,
    approvalId: "self-asserted-not-an-authority",
    secretFile: "provider-secrets.json",
    approved: true,
    permitted: true,
    review: { approved: true, originalBasis: "operator checkbox" },
  }
  function writeMarker() {
    const bytes = JSON.stringify(marker)
    writeFileSync(join(state.directory, "real.json"), bytes)
    if (withPlan) {
      const path = join(state.directory, "operations", "authored-run.plan.json")
      const envelope = JSON.parse(readFileSync(path, "utf8"))
      writeFileSync(path, JSON.stringify({ ...envelope, mode: "real", markerHash: evidenceFileHash(bytes) }))
    }
  }
  writeMarker()
  return { ...state, marker, writeMarker }
}

describe("real CLI has no implicit approval (network blocked)", () => {
  it("does not turn self-approved evidence or fixture identity into a real plan", async () => {
    const state = await authoredDirectory()
    const before = evidenceFileHash(readFileSync(state.databasePath))
    const result = cli(state.directory, "plan", "real", ["--max-cost", "1", "--currency", "USD"])
    expect(result).toEqual({ status: 2, value: { ok: false, code: "real_evidence_admission_pending" } })
    expect(existsSync(join(state.directory, "operations"))).toBe(false)
    expect(existsSync(join(state.directory, "execute-owner.json"))).toBe(false)
    expect(existsSync(join(state.directory, "fake-provider-ledger.jsonl"))).toBe(false)
    expect(evidenceFileHash(readFileSync(state.databasePath))).toBe(before)
  }, 30000)

  it("refuses a fabricated real execution envelope and policy-only before claiming or sending", async () => {
    const state = await authoredDirectory(true)
    const before = evidenceFileHash(readFileSync(state.databasePath))
    for (const extra of [[], ["--policy-only"]]) {
      const result = cli(state.directory, "execute", "real", extra)
      expect(result.status).toBe(2)
      expect(result.value).toEqual({ ok: false, code: "real_evidence_admission_pending" })
    }
    expect(existsSync(join(state.directory, "operations", "authored-run.started.json"))).toBe(false)
    expect(existsSync(join(state.directory, "execute-owner.json"))).toBe(false)
    expect(existsSync(join(state.directory, "fake-provider-ledger.jsonl"))).toBe(false)
    expect(evidenceFileHash(readFileSync(state.databasePath))).toBe(before)
  }, 60000)

  it("can show exact existing data without authorizing a call or writing to its database", async () => {
    const state = await authoredDirectory(true)
    const before = evidenceFileHash(readFileSync(state.databasePath))
    const result = cli(state.directory, "show", "real")
    expect(result.status).toBe(0)
    expect(result.value.evidenceReview).toMatchObject({ admission: "not_revalidated_on_show", recordRegistered: false, productionAuthorized: false })
    expect(result.value.receipts).toHaveLength(0)
    expect(result.value.analyses).toHaveLength(0)
    expect(evidenceFileHash(readFileSync(state.databasePath))).toBe(before)
    expect(existsSync(join(state.directory, "execute-owner.json"))).toBe(false)
  }, 30000)

  it("refuses arbitrary database paths rather than opening a retained database", async () => {
    const state = await authoredDirectory()
    Object.assign(state.marker, { database: "../retained.sqlite3" })
    state.writeMarker()
    expect(cli(state.directory, "plan", "real", ["--max-cost", "1", "--currency", "USD"])).toEqual({ status: 2, value: { ok: false, code: "explicit_cli_refused_or_failed" } })
    expect(existsSync(join(state.directory, "execute-owner.json"))).toBe(false)
  }, 30000)
})
