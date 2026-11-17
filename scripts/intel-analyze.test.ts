import type { Buffer } from "node:buffer"
import { spawnSync } from "node:child_process"
import { createHash, randomUUID } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import process from "node:process"
import { pathToFileURL } from "node:url"
import NativeDatabase from "better-sqlite3"
import { describe, expect, it } from "vitest"
import { licensedBlocks } from "../server/intel/content-license"

const hash = (text: string | Buffer) => createHash("sha256").update(text).digest("hex")
const root = resolve(process.cwd())
const EXPLICIT_RUN_ROOT = resolve(root, ".tmp/explicit-analysis-runs")

function run(directory: string, script: string, args: string[]) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/API_KEY|TOKEN|SECRET|^SHIPPING_|^NODE_OPTIONS$/.test(key)))
  const result = spawnSync(process.execPath, [
    "--import",
    pathToFileURL(resolve(root, "test/explicit-analysis-offline-guard.mjs")).href,
    "--import",
    "tsx/esm",
    "--experimental-loader",
    "./scripts/tsx-alias-loader.mjs",
    script,
    ...args,
  ], { cwd: root, env: { ...env, SHIPPING_RUNTIME_ENABLED: "false", EXPLICIT_OFFLINE_GUARD_LEDGER: join(directory, "outbound-attempts.jsonl") }, encoding: "utf8", timeout: 25000, maxBuffer: 4 * 1024 * 1024 })
  expect(result.error, result.stderr).toBeUndefined()
  let value: any
  try {
    value = JSON.parse(result.stdout)
  } catch {
    value = { stdout: result.stdout, stderr: result.stderr }
  }
  expect(existsSync(join(directory, "outbound-attempts.jsonl"))).toBe(false)
  return { ...result, value }
}

function fixture(scenario = "normal") {
  mkdirSync(EXPLICIT_RUN_ROOT, { recursive: true })
  const directory = join(EXPLICIT_RUN_ROOT, `cli-test-${randomUUID()}`)
  const seeded = run(directory, "scripts/intel-analysis-fixture.ts", ["--directory", directory, "--scenario", scenario])
  expect(seeded.status, JSON.stringify(seeded.value)).toBe(0)
  return directory
}

function cli(directory: string, command: string, executionId = "run-001", extra: string[] = []) {
  return run(directory, "scripts/intel-analyze.ts", [command, "--directory", directory, "--execution-id", executionId, ...extra])
}

function plan(directory: string, executionId = "run-001") {
  const result = cli(directory, "plan", executionId, ["--max-cost", "1", "--currency", "USD"])
  expect(result.status, JSON.stringify(result.value)).toBe(0)
  expect(result.value.ok, JSON.stringify(result.value)).toBe(true)
  return result.value.plan
}

function ledger(directory: string) {
  const path = join(directory, "fake-provider-ledger.jsonl")
  return existsSync(path) ? readFileSync(path, "utf8").trim().split("\n").filter(Boolean).map(line => JSON.parse(line)) : []
}

function fixtureWithRuntimeScenario(scenario: string) {
  const directory = fixture()
  const path = join(directory, "fixture.json")
  const marker = JSON.parse(readFileSync(path, "utf8"))
  marker.scenario = scenario
  writeFileSync(path, JSON.stringify(marker, null, 2))
  return directory
}

describe("explicit CLI subprocess acceptance (fake provider, network denied)", () => {
  it.each(["SIGINT", "SIGTERM"])("%s cancels the active request, drains before releasing owner, and starts no next step", (signal) => {
    const directory = fixtureWithRuntimeScenario("cancel-drain")
    plan(directory)
    const wrapper = `
      import { existsSync, readFileSync } from 'node:fs';
      import { join } from 'node:path';
      const { runExplicitAnalysisCli } = await import(${JSON.stringify(pathToFileURL(join(root, "scripts/intel-analyze.ts")).href)});
      const directory = ${JSON.stringify(directory)};
      let emitted = false;
      let ownerDuringDrain = false;
      const monitor = setInterval(() => {
        if (!emitted && existsSync(join(directory, 'fake-provider-ledger.jsonl'))) {
          emitted = true;
          process.emit(${JSON.stringify(signal)});
        }
        if (existsSync(join(directory, 'fixture-draining.json')) && !existsSync(join(directory, 'fixture-drained.json'))) {
          ownerDuringDrain ||= existsSync(join(directory, 'execute-owner.json'));
        }
      }, 5);
      try {
        const value = await runExplicitAnalysisCli(['execute', '--directory', directory, '--execution-id', 'run-001']);
        console.log(JSON.stringify({ value, emitted, ownerDuringDrain }));
      } finally { clearInterval(monitor); }
    `
    const finished = run(directory, "--input-type=module", ["-e", wrapper])
    expect(finished.status, JSON.stringify(finished.value)).toBe(0)
    expect(finished.value.emitted).toBe(true)
    expect(finished.value.ownerDuringDrain).toBe(true)
    expect(finished.value.value.execution.analyze.ok).toBe(false)
    expect(ledger(directory)).toHaveLength(1)
    expect(existsSync(join(directory, "fixture-drained.json"))).toBe(true)
    expect(JSON.parse(readFileSync(join(directory, "fixture-draining.json"), "utf8")).ownerPresentDuringDrain).toBe(true)
    expect(existsSync(join(directory, "execute-owner.json"))).toBe(false)
    const shown = cli(directory, "show").value
    expect(shown.receipts[0].status).toBe("unknown")
    expect(shown.analyses[0].receiptId).toBe(shown.receipts[0].id)
    expect(shown.receipts[0].attempts[0].usageRecorded).toBe(true)
  }, 90000)

  it("retains owner when the provider cleanup cannot be certified", () => {
    const directory = fixtureWithRuntimeScenario("cleanup-failed")
    plan(directory)
    expect(cli(directory, "execute").status).toBe(2)
    expect(existsSync(join(directory, "execute-owner.json"))).toBe(true)
    expect(ledger(directory)).toHaveLength(1)
    const shown = cli(directory, "show").value
    expect(shown.receipts[0].status).toBe("unknown")
    expect(cli(directory, "execute").value.duplicateExecution).toBe(true)
    expect(ledger(directory)).toHaveLength(1)
  }, 90000)

  it("retains owner and reconciles the receipt if analysis persistence fails after billing", () => {
    const directory = fixture()
    plan(directory)
    const native = new NativeDatabase(join(directory, "analysis.sqlite3"))
    native.exec("CREATE TRIGGER fixture_analysis_failure BEFORE INSERT ON intel_analysis BEGIN SELECT RAISE(ABORT, 'fixture_analysis_write_failure'); END")
    native.close()
    expect(cli(directory, "execute").status).toBe(2)
    expect(existsSync(join(directory, "execute-owner.json"))).toBe(true)
    const shown = cli(directory, "show").value
    expect(shown.analyses).toHaveLength(0)
    expect(shown.receipts).toHaveLength(1)
    expect(shown.receipts[0].analysisMissing).toBe(true)
    expect(ledger(directory)).toHaveLength(1)
  }, 90000)

  it("retains owner when durable final result storage fails after all business rows are terminal", () => {
    const directory = fixture()
    plan(directory)
    writeFileSync(join(directory, "operations/run-001.result.json"), "preexisting output must survive")
    expect(cli(directory, "execute").status).toBe(2)
    expect(readFileSync(join(directory, "operations/run-001.result.json"), "utf8")).toBe("preexisting output must survive")
    expect(existsSync(join(directory, "execute-owner.json"))).toBe(true)
    const shown = cli(directory, "show").value
    expect(shown.analyses).toHaveLength(4)
    expect(shown.receipts).toHaveLength(4)
    expect(ledger(directory)).toHaveLength(4)
  }, 90000)
  it("persists four calls, reopens read-only, reuses same/new execution, and applies policy-only with zero calls", () => {
    const directory = fixture()
    plan(directory)
    expect(ledger(directory)).toHaveLength(0)
    const result = cli(directory, "execute")
    expect(result.status, JSON.stringify(result.value)).toBe(0)
    expect(result.value.execution.analyze.ok).toBe(true)
    expect(ledger(directory)).toHaveLength(4)
    const before = hash(readFileSync(join(directory, "analysis.sqlite3")))
    const shown = cli(directory, "show")
    expect(shown.status, JSON.stringify(shown.value)).toBe(0)
    expect(shown.value.analyses).toHaveLength(4)
    expect(shown.value.receipts).toHaveLength(4)
    expect(hash(readFileSync(join(directory, "analysis.sqlite3")))).toBe(before)
    expect(ledger(directory)).toHaveLength(4)
    expect(cli(directory, "execute").value.duplicateExecution).toBe(true)
    plan(directory, "run-002")
    const reused = cli(directory, "execute", "run-002")
    expect(reused.status, JSON.stringify(reused.value)).toBe(0)
    expect(ledger(directory)).toHaveLength(4)
    expect(reused.value.result.receipts.every((r: any) => r.ownership === "historical_reuse")).toBe(true)
    expect(cli(directory, "execute", "run-001", ["--policy-only"]).status).toBe(0)
    expect(ledger(directory)).toHaveLength(4)
  }, 90000)

  it.each([["tiebreak", 5], ["block", 1], ["nonpolicy", 4]] as const)("counts %s actual calls and true outcome", (scenario, count) => {
    const directory = fixture(scenario)
    plan(directory)
    const result = cli(directory, "execute")
    expect(result.status, JSON.stringify(result.value)).toBe(0)
    expect(ledger(directory)).toHaveLength(count)
    if (scenario === "block") expect(result.value.execution.analyze.status).toBe("skipped_block")
    if (scenario === "nonpolicy") expect(result.value.execution.policySkippedReason).toBe("event_type_not_policy")
    if (scenario === "tiebreak") expect(result.value.execution.analyze.severity.aggregation).toBe("median3")
  }, 90000)

  it.each(["failed", "unknown"])("never resends %s under same or different execution id", (scenario) => {
    const directory = fixture(scenario)
    plan(directory)
    cli(directory, "execute")
    expect(ledger(directory)).toHaveLength(1)
    cli(directory, "execute")
    plan(directory, "different-execution")
    cli(directory, "execute", "different-execution")
    expect(ledger(directory)).toHaveLength(1)
    const shown = cli(directory, "show").value
    expect(shown.receipts).toHaveLength(1)
    expect(shown.receipts[0].attempts).toHaveLength(1)
    expect(shown.analyses[0].receiptId).toBe(shown.receipts[0].id)
  }, 90000)

  it("reconciles receipt-before-analysis process exit by exact key and retains owner marker", () => {
    const directory = fixture("crash-after-receipt")
    plan(directory)
    expect(cli(directory, "execute").status).toBe(86)
    const shown = cli(directory, "show")
    expect(shown.status, JSON.stringify(shown.value)).toBe(0)
    expect(shown.value.analyses).toHaveLength(0)
    expect(shown.value.receipts).toHaveLength(1)
    expect(shown.value.receipts[0].analysisMissing).toBe(true)
    expect(shown.value.receipts[0].ownership).toBe("current_execution")
    expect(cli(directory, "execute").value.duplicateExecution).toBe(true)
    expect(ledger(directory)).toHaveLength(1)
    expect(existsSync(join(directory, "execute-owner.json"))).toBe(true)
  }, 90000)

  it("retains valid-usage truncated output as charged and failed", () => {
    const directory = fixture("truncated")
    plan(directory)
    const result = cli(directory, "execute")
    expect(result.value.execution.analyze.ok).toBe(false)
    expect(ledger(directory)).toHaveLength(2)
    const shown = cli(directory, "show").value
    expect(shown.receipts).toHaveLength(2)
    expect(shown.receipts.some((r: any) => r.status === "failed" && r.attempts.some((a: any) => a.status === "received"))).toBe(true)
  }, 90000)

  it("recovers a real policy persistence failure through policy-only without buying another request", () => {
    const directory = fixture()
    plan(directory)
    const native = new NativeDatabase(join(directory, "analysis.sqlite3"))
    native.exec("CREATE TRIGGER fixture_policy_failure BEFORE INSERT ON policy_record BEGIN SELECT RAISE(ABORT, 'fixture_policy_write_failure'); END")
    native.close()
    const failed = cli(directory, "execute")
    expect(failed.value.execution.analyze.ok).toBe(true)
    expect(failed.value.execution.policyError).toBeTruthy()
    expect(ledger(directory)).toHaveLength(4)
    const reopened = new NativeDatabase(join(directory, "analysis.sqlite3"))
    reopened.exec("DROP TRIGGER fixture_policy_failure")
    reopened.close()
    const recovered = cli(directory, "execute", "run-001", ["--policy-only"])
    expect(recovered.status, JSON.stringify(recovered.value)).toBe(0)
    expect(recovered.value.result.policy.records).toHaveLength(1)
    expect(ledger(directory)).toHaveLength(4)
  }, 90000)

  it("sends the exact approved excerpt despite full-readable storage", () => {
    const directory = fixture()
    const markerPath = join(directory, "fixture.json")
    const marker = JSON.parse(readFileSync(markerPath, "utf8"))
    const bundle = JSON.parse(readFileSync(join(directory, "evidence.json"), "utf8"))
    bundle.records.forEach((record: any) => {
      record.allowedContentScope = "excerpt"
    })
    const bundleText = JSON.stringify(bundle, null, 2)
    writeFileSync(join(directory, "evidence.json"), bundleText)
    marker.bundleSha256 = hash(bundleText)
    const review = JSON.parse(readFileSync(join(directory, "review.json"), "utf8"))
    review.reviewedSha256 = marker.bundleSha256
    const reviewText = JSON.stringify(review, null, 2)
    writeFileSync(join(directory, "review.json"), reviewText)
    marker.reviewSha256 = hash(reviewText)
    writeFileSync(markerPath, JSON.stringify(marker, null, 2))
    plan(directory)
    cli(directory, "execute")
    const native = new NativeDatabase(join(directory, "analysis.sqlite3"), { readonly: true })
    const stored = native.prepare("SELECT text FROM intel_item_block WHERE version_id = ? AND block_type <> 'title' ORDER BY block_order").all(marker.versionId) as Array<{ text: string }>
    native.close()
    const full = stored.map(row => row.text).join("")
    const expected = licensedBlocks("excerpt", "unused", full).filter(block => block.type !== "title").map(block => block.text).join("")
    expect(full.length).toBeGreaterThan(280)
    expect(ledger(directory)).toHaveLength(4)
    for (const request of ledger(directory)) {
      expect(JSON.parse(request.body.messages[1].content).bodyText).toBe(expected)
      expect(request.body.max_tokens).toBeGreaterThan(0)
      expect(request.body.messages.some((message: any) => message.content.includes(full))).toBe(false)
    }
  }, 90000)

  it("refuses config drift and insufficient whole-chain monthly budget before any call", () => {
    const directory = fixture()
    plan(directory)
    const native = new NativeDatabase(join(directory, "analysis.sqlite3"))
    native.prepare("UPDATE llm_model SET unit_price_in = unit_price_in + 1").run()
    native.close()
    expect(cli(directory, "execute").value.execution.ok).toBe(false)
    expect(ledger(directory)).toHaveLength(0)
    const other = fixture()
    const db = new NativeDatabase(join(other, "analysis.sqlite3"))
    const data = JSON.parse((db.prepare("SELECT data FROM settings WHERE id = 'default'").get() as { data: string }).data)
    data.sharedLlmBudget.monthlyBudget = 0.00000001
    db.prepare("UPDATE settings SET data = ? WHERE id = 'default'").run(JSON.stringify(data))
    db.close()
    expect(cli(other, "plan", "low-budget", ["--max-cost", "1", "--currency", "USD"]).value.ok).toBe(false)
    expect(ledger(other)).toHaveLength(0)
  }, 90000)
})
