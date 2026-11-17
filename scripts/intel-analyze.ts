#!/usr/bin/env node
/** Explicit fixture-only CLI. Real material admission and external execution remain disabled. */
import { appendFile, mkdir, readFile, realpath, unlink, writeFile } from "node:fs/promises"
import { dirname, isAbsolute, relative, resolve } from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"
import NativeDatabase from "better-sqlite3"
import { createDatabase } from "db0"
import { IntelRepository } from "../server/database/intel"
import { IntelAnalysisRepository } from "../server/database/intel-analysis"
import { FileSecretStore } from "../server/secrets/file-secret-store"
import { createExplicitEvidenceAuthorizer, evidenceFileHash } from "../server/intel/llm/explicit-evidence"
import { executeExplicitAnalysis, prepareExplicitAnalysis } from "../server/intel/llm/explicit-analysis"
import type { ExplicitAnalysisPlan } from "../server/intel/llm/explicit-analysis"
import { readExplicitAnalysisResult } from "../server/intel/llm/explicit-analysis-readback"
import { EXPLICIT_FIXTURE_NOW } from "../server/intel/llm/explicit-analysis-fixture"
import { retryPolicyApplyFromExactRun } from "../server/intel/llm/offline-analyze-policy"
import { ProviderRejectedError } from "../server/intel/llm/receipts"
import type { OpenAiCompatibleTransport } from "../server/intel/llm/openai-compatible"
import { EXTRACT_PROMPT, PREFILTER_PROMPT } from "../server/intel/industry/prompts"

export const EXPLICIT_CLI_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)))
export const EXPLICIT_RUN_ROOT = resolve(EXPLICIT_CLI_ROOT, ".tmp/explicit-analysis-runs")
const fixtureNow = () => new Date(EXPLICIT_FIXTURE_NOW)

interface FixtureMarker {
  schema: string
  fixture: boolean
  database: string
  itemId: string
  versionId: string
  contentHash: string
  bundleFile: string
  bundleSha256: string
  reviewFile: string
  reviewSha256: string
  secretFile: string
  scenario: string
}

interface ExecutionEnvelope {
  schema: "shipping-hot-explicit-execution-v1"
  executionId: string
  markerHash: string
  currency: string
  plan: ExplicitAnalysisPlan
}

function childOf(root: string, target: string): boolean {
  const rel = relative(root, target)
  return Boolean(rel && rel !== ".." && !rel.startsWith(`..${process.platform === "win32" ? "\\" : "/"}`) && !isAbsolute(rel))
}

/** No default DB, cwd database resolution, preview path, or symlink escape. */
export async function explicitRuntimeDirectory(value: string, mustExist = true): Promise<string> {
  const directory = resolve(EXPLICIT_CLI_ROOT, value)
  if (!childOf(EXPLICIT_RUN_ROOT, directory)) throw new Error("isolated_fixture_directory_required")
  const parentReal = await realpath(mustExist ? directory : dirname(directory))
  const workspaceReal = await realpath(EXPLICIT_CLI_ROOT)
  const temporaryReal = await realpath(resolve(EXPLICIT_CLI_ROOT, ".tmp"))
  const rootReal = await realpath(EXPLICIT_RUN_ROOT)
  if (!childOf(workspaceReal, temporaryReal) || !childOf(temporaryReal, rootReal)) throw new Error("isolated_fixture_directory_required")
  if ((mustExist && !childOf(rootReal, parentReal)) || (!mustExist && parentReal !== rootReal && !childOf(rootReal, parentReal))) {
    throw new Error("isolated_fixture_directory_required")
  }
  return directory
}

function parseArgs(args: string[]) {
  const command = args[0]
  if (!["plan", "execute", "show"].includes(command ?? "")) throw new Error("usage_plan_execute_show")
  const values = new Map<string, string>()
  for (let index = 1; index < args.length; index++) {
    const key = args[index]!
    if (key === "--policy-only") {
      values.set(key, "true")
      continue
    }
    if (!["--directory", "--execution-id", "--max-cost", "--currency"].includes(key) || values.has(key) || !args[index + 1] || args[index + 1]!.startsWith("--")) throw new Error("invalid_cli_arguments")
    values.set(key, args[++index]!)
  }
  const executionId = values.get("--execution-id") ?? ""
  if (!/^[\w-]{1,80}$/.test(executionId)) throw new Error("execution_id_required")
  if (!values.get("--directory")) throw new Error("isolated_fixture_directory_required")
  if (command !== "execute" && values.has("--policy-only")) throw new Error("policy_only_requires_execute")
  if (command !== "plan" && (values.has("--max-cost") || values.has("--currency"))) throw new Error("execution_limits_belong_to_plan")
  return { command, values, executionId }
}

async function jsonFile(path: string): Promise<unknown> {
  const bytes = await readFile(path)
  if (bytes.length > 1024 * 1024) throw new Error("local_manifest_oversize")
  return JSON.parse(bytes.toString("utf8")) as unknown
}

async function readFixtureMarker(directory: string): Promise<{ marker: FixtureMarker, hash: string }> {
  const bytes = await readFile(resolve(directory, "fixture.json"))
  if (bytes.length > 16384) throw new Error("fixture_environment_invalid")
  const marker = JSON.parse(bytes.toString("utf8")) as FixtureMarker
  if (marker.schema !== "shipping-hot-explicit-fixture-environment-v1" || marker.fixture !== true
    || marker.database !== "analysis.sqlite3" || marker.bundleFile !== "evidence.json"
    || marker.reviewFile !== "review.json" || marker.secretFile !== "provider-secrets.json") {
    throw new Error("real_execution_not_approved")
  }
  // Marker is environment isolation only. Separate pinned review+evidence are checked by the authorizer.
  for (const file of [marker.database, marker.bundleFile, marker.reviewFile, marker.secretFile]) {
    if (!childOf(await realpath(directory), await realpath(resolve(directory, file)))) throw new Error("fixture_environment_invalid")
  }
  return { marker, hash: evidenceFileHash(bytes) }
}

export function openExplicitFixtureDatabase(path: string, readonly: boolean) {
  const native = new NativeDatabase(path, { readonly, fileMustExist: true } as { readonly: boolean })
  if (readonly) native.exec("PRAGMA query_only = ON")
  const db = createDatabase({
    name: "sqlite",
    dialect: "sqlite",
    getInstance: () => native,
    exec: (sql: string) => native.exec(sql),
    prepare: (sql: string) => {
      const statement = native.prepare(sql)
      return {
        all: async (...params: (string | number | boolean | null | undefined)[]) => statement.all(...params),
        get: async (...params: (string | number | boolean | null | undefined)[]) => statement.get(...params),
        run: async (...params: (string | number | boolean | null | undefined)[]) => {
          const result = statement.run(...params)
          return { success: result.changes > 0, changes: result.changes, lastInsertRowid: result.lastInsertRowid }
        },
      }
    },
    dispose: () => native.close(),
  } as never)
  return { native, db }
}

/** Synthetic-only scripted provider. No HTTP transport or ambient credentials are constructed. */
function fixtureTransport(directory: string, executionId: string, scenario: string): OpenAiCompatibleTransport {
  let hits = 0
  let scores = 0
  return {
    async chat(_baseUrl, _key, body) {
      hits++
      await appendFile(resolve(directory, "fake-provider-ledger.jsonl"), `${JSON.stringify({ executionId, requestIndex: hits, body })}\n`, "utf8")
      if (scenario === "failed") throw new ProviderRejectedError("fixture_unaccepted_unbilled", 429, false)
      if (scenario === "unknown") throw new Error("fixture_network_unknown")
      const system = body.messages[0]?.content
      let content: string
      let finishReason = "stop"
      if (system === PREFILTER_PROMPT.text) {
        content = JSON.stringify({ decision: scenario === "block" ? "BLOCK" : "PASS" })
      } else if (system === EXTRACT_PROMPT.text) {
        content = JSON.stringify({
          eventType: scenario === "nonpolicy" ? "port_congestion" : "customs_rule",
          countries: ["VN"],
          ports: [],
          cities: [],
          chainStages: [],
          namedEntity: null,
          occurredAt: null,
          effectiveFrom: "2026-11-17",
          effectiveUntil: null,
          numbers: {},
          isOfficialStatement: true,
          isFirstParty: true,
          publisher: "Synthetic fixture publisher",
          documentNumber: "FIXTURE-CLI-001",
          status: "published",
          platform: null,
          dimensions: { impact: 6, scope: 6, urgency: 6, actionability: 6 },
        })
        if (scenario === "truncated") finishReason = "length"
      } else {
        scores++
        const score = scenario === "tiebreak" ? [2, 10, 6][scores - 1] ?? 6 : 6
        content = JSON.stringify({ dimensions: { impact: score, scope: score, urgency: score, actionability: score }, rumourOnly: false })
      }
      return { id: `fake-${executionId}-${hits}`, model: body.model, choices: [{ message: { role: "assistant", content }, finish_reason: finishReason }], usage: { prompt_tokens: 100, completion_tokens: 100, total_tokens: 200 } }
    },
    async embeddings() {
      throw new Error("fixture_embeddings_not_allowed")
    },
  }
}

export async function runExplicitAnalysisCli(args: string[]): Promise<unknown> {
  const { command, values, executionId } = parseArgs(args)
  const directory = await explicitRuntimeDirectory(values.get("--directory")!)
  const { marker, hash: markerHash } = await readFixtureMarker(directory)
  const operationDirectory = resolve(directory, "operations")
  const planPath = resolve(operationDirectory, `${executionId}.plan.json`)
  const startedPath = resolve(operationDirectory, `${executionId}.started.json`)
  const resultPath = resolve(operationDirectory, `${executionId}.result.json`)
  const databasePath = resolve(directory, marker.database)
  const show = async (envelope: ExecutionEnvelope) => {
    const { native, db } = openExplicitFixtureDatabase(databasePath, true)
    try {
      return {
        ...await readExplicitAnalysisResult({ db, plan: envelope.plan, executionId }),
        evidenceReview: {
          admission: "synthetic_fixture_only",
          productionAuthorized: false,
          bundleFile: marker.bundleFile,
          bundleSha256: marker.bundleSha256,
          reviewFile: marker.reviewFile,
          reviewSha256: marker.reviewSha256,
        },
      }
    } finally {
      native.close()
    }
  }

  if (command === "plan") {
    const ceiling = Number(values.get("--max-cost"))
    const currency = values.get("--currency")
    if (!values.has("--max-cost") || !Number.isFinite(ceiling) || ceiling <= 0 || !["USD", "CNY"].includes(currency ?? "")) throw new Error("explicit_cost_and_currency_required")
    const { native, db } = openExplicitFixtureDatabase(databasePath, true)
    try {
      const intelRepo = new IntelRepository(db)
      const authorize = createExplicitEvidenceAuthorizer({ mode: "fixture", intelRepo, bundlePath: resolve(directory, marker.bundleFile), bundleSha256: marker.bundleSha256, reviewPath: resolve(directory, marker.reviewFile), reviewSha256: marker.reviewSha256, now: fixtureNow })
      const prepared = await prepareExplicitAnalysis({ db, intelRepo, itemId: marker.itemId, versionId: marker.versionId, authorize, limits: { maxEstimatedCost: ceiling }, now: fixtureNow })
      if (!prepared.ok) return prepared
      if (prepared.plan.currency !== currency) return { ok: false, code: "budget_currency_mismatch" }
      if (prepared.plan.contentHash !== marker.contentHash) return { ok: false, code: "version_hash_mismatch" }
      const envelope: ExecutionEnvelope = { schema: "shipping-hot-explicit-execution-v1", executionId, markerHash, currency, plan: prepared.plan }
      await mkdir(operationDirectory, { recursive: true })
      if (!childOf(await realpath(directory), await realpath(operationDirectory))) throw new Error("isolated_operation_directory_required")
      try {
        await writeFile(planPath, JSON.stringify(envelope, null, 2), { encoding: "utf8", flag: "wx" })
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error
        if (JSON.stringify(await jsonFile(planPath)) !== JSON.stringify(envelope)) return { ok: false, code: "execution_plan_exists_use_new_id" }
      }
      return { ok: true, executionId, fixtureOnly: true, plan: prepared.plan }
    } finally {
      native.close()
    }
  }

  if (!childOf(await realpath(directory), await realpath(operationDirectory))) throw new Error("isolated_operation_directory_required")
  const envelope = await jsonFile(planPath) as ExecutionEnvelope
  if (envelope.schema !== "shipping-hot-explicit-execution-v1" || envelope.executionId !== executionId || envelope.markerHash !== markerHash) throw new Error("execution_environment_changed_replan")
  if (command === "show") return await show(envelope)
  const policyOnly = values.has("--policy-only")
  if (!policyOnly) {
    try {
      await readFile(startedPath)
      return { duplicateExecution: true, result: await show(envelope) }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
    }
  }

  const ownerPath = resolve(directory, "execute-owner.json")
  await writeFile(ownerPath, JSON.stringify({ executionId, fixtureOnly: true }), { encoding: "utf8", flag: "wx" }).catch(() => {
    throw new Error("exclusive_execution_busy_or_recovery_required")
  })
  try {
    const { native, db } = openExplicitFixtureDatabase(databasePath, false)
    try {
      const intelRepo = new IntelRepository(db)
      if (policyOnly) {
        const policy = await retryPolicyApplyFromExactRun({ db, intelRepo, itemId: envelope.plan.itemId, versionId: envelope.plan.versionId, contentHash: envelope.plan.contentHash, runId: executionId, isFixture: true, enteredBy: "explicit-fixture-cli", now: fixtureNow })
        return { policyOnly: true, policy, result: await readExplicitAnalysisResult({ db, plan: envelope.plan, executionId }) }
      }
      // Full stable plan/step identities exist before any receipt claim or fake-provider invocation.
      await writeFile(startedPath, JSON.stringify({ executionId, fingerprint: envelope.plan.fingerprint, requests: envelope.plan.requests }), { encoding: "utf8", flag: "wx" })
      const authorize = createExplicitEvidenceAuthorizer({ mode: "fixture", intelRepo, bundlePath: resolve(directory, marker.bundleFile), bundleSha256: marker.bundleSha256, reviewPath: resolve(directory, marker.reviewFile), reviewSha256: marker.reviewSha256, now: fixtureNow })
      const analysisRepo = new IntelAnalysisRepository(db)
      if (marker.scenario === "crash-after-receipt") {
        analysisRepo.insert = async () => {
          process.exit(86)
        }
      }
      const result = await executeExplicitAnalysis({
        db,
        intelRepo,
        analysisRepo,
        plan: envelope.plan,
        runId: executionId,
        authorize,
        isFixture: true,
        now: fixtureNow,
        secretStore: new FileSecretStore({ path: resolve(directory, marker.secretFile), environment: {} }),
        transport: fixtureTransport(directory, executionId, marker.scenario),
        enablePolicyAuto: true,
      })
      await writeFile(resultPath, JSON.stringify(result, null, 2), { encoding: "utf8", flag: "wx" })
      return { execution: result, result: await readExplicitAnalysisResult({ db, plan: envelope.plan, executionId }) }
    } finally {
      native.close()
    }
  } finally {
    // Release only after the work drained. A killed process leaves its owner file for explicit review.
    await unlink(ownerPath)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  runExplicitAnalysisCli(process.argv.slice(2)).then((result) => {
    console.log(JSON.stringify(result, null, 2))
    if (result && typeof result === "object" && "ok" in result && result.ok === false) process.exitCode = 2
    if (result && typeof result === "object" && "execution" in result) {
      const execution = result.execution as { ok?: boolean, analyze?: { ok: boolean }, policyError?: string | null }
      if (execution.ok === false || execution.analyze?.ok === false || execution.policyError) process.exitCode = 2
    }
  }).catch(() => {
    console.error(JSON.stringify({ ok: false, code: "explicit_cli_refused_or_failed" }))
    process.exitCode = 2
  })
}
