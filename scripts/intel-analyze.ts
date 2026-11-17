#!/usr/bin/env node
/** Explicit isolated CLI. Real mode requires separately reviewed admission and exact execution anchors. */
import { randomUUID } from "node:crypto"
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
import { checkReviewedRealExecution, checkReviewedRealRuntime, createReviewedRealEvidenceAuthorizer, getApprovedRealAdmission } from "../server/intel/llm/explicit-real-evidence"
import { executeExplicitAnalysis, prepareExplicitAnalysis } from "../server/intel/llm/explicit-analysis"
import type { ExplicitAnalysisPlan } from "../server/intel/llm/explicit-analysis"
import { readExplicitAnalysisResult } from "../server/intel/llm/explicit-analysis-readback"
import { EXPLICIT_FIXTURE_NOW } from "../server/intel/llm/explicit-analysis-fixture"
import { retryPolicyApplyFromExactRun } from "../server/intel/llm/offline-analyze-policy"
import { ProviderRejectedError } from "../server/intel/llm/receipts"
import type { OpenAiCompatibleTransport } from "../server/intel/llm/openai-compatible"
import { createBoundedOpenAiHttpTransport } from "../server/intel/llm/openai-compatible-http"
import { EXTRACT_PROMPT, PREFILTER_PROMPT } from "../server/intel/industry/prompts"

export const EXPLICIT_CLI_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)))
export const EXPLICIT_RUN_ROOT = resolve(EXPLICIT_CLI_ROOT, ".tmp/explicit-analysis-runs")
const fixtureNow = () => new Date(EXPLICIT_FIXTURE_NOW)

interface FixtureMarker {
  schema: string
  fixture: true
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

interface RealMarker {
  schema: "shipping-hot-explicit-real-environment-v1"
  fixture: false
  database: "analysis.sqlite3"
  itemId: string
  versionId: string
  contentHash: string
  bundleFile: "evidence.json"
  bundleSha256: string
  approvalId: string
  secretFile: "provider-secrets.json"
}

interface ExecutionEnvelope {
  schema: "shipping-hot-explicit-execution-v1"
  executionId: string
  markerHash: string
  currency: string
  plan: ExplicitAnalysisPlan
  mode?: "fixture" | "real"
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
    if (!["--directory", "--execution-id", "--max-cost", "--currency", "--mode"].includes(key) || values.has(key) || !args[index + 1] || args[index + 1]!.startsWith("--")) throw new Error("invalid_cli_arguments")
    values.set(key, args[++index]!)
  }
  const executionId = values.get("--execution-id") ?? ""
  if (!/^[\w-]{1,80}$/.test(executionId)) throw new Error("execution_id_required")
  if (!values.get("--directory")) throw new Error("isolated_fixture_directory_required")
  if (command !== "execute" && values.has("--policy-only")) throw new Error("policy_only_requires_execute")
  if (command !== "plan" && (values.has("--max-cost") || values.has("--currency"))) throw new Error("execution_limits_belong_to_plan")
  const mode = values.get("--mode") ?? "fixture"
  if (mode !== "fixture" && mode !== "real") throw new Error("invalid_cli_mode")
  return { command, values, executionId, mode: mode as "fixture" | "real" }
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

async function readRealMarker(directory: string): Promise<{ marker: RealMarker, hash: string }> {
  const bytes = await readFile(resolve(directory, "real.json"))
  if (bytes.length > 16384) throw new Error("real_environment_invalid")
  const marker = JSON.parse(bytes.toString("utf8")) as RealMarker
  if (marker.schema !== "shipping-hot-explicit-real-environment-v1" || marker.fixture !== false
    || marker.database !== "analysis.sqlite3" || marker.bundleFile !== "evidence.json" || marker.secretFile !== "provider-secrets.json"
    || typeof marker.approvalId !== "string" || !/^[\w:.-]{1,160}$/.test(marker.approvalId)
    || ![marker.itemId, marker.versionId].every(value => typeof value === "string" && /^[\w:.-]{1,160}$/.test(value))
    || !/^[a-f0-9]{64}$/.test(marker.contentHash) || !/^[a-f0-9]{64}$/.test(marker.bundleSha256)) {
    throw new Error("real_environment_invalid")
  }
  // A manifest only locates isolated files. It cannot create either an admission or execution grant.
  return { marker, hash: evidenceFileHash(bytes) }
}

async function assertRuntimeFilesIsolated(directory: string, marker: FixtureMarker | RealMarker, includeSecret = true): Promise<void> {
  const root = await realpath(directory)
  for (const file of [marker.database, marker.bundleFile, ...(includeSecret ? [marker.secretFile] : [])]) {
    if (!childOf(root, await realpath(resolve(directory, file)))) throw new Error("isolated_runtime_file_required")
  }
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
  let active = 0
  let cleanupFailed = false
  return {
    isDrained: () => active === 0 && !cleanupFailed,
    async chat(_baseUrl, _key, body, options) {
      active++
      try {
        hits++
        await appendFile(resolve(directory, "fake-provider-ledger.jsonl"), `${JSON.stringify({ executionId, requestIndex: hits, body })}\n`, "utf8")
        if (scenario === "cancel-drain") {
          await new Promise<void>((resolveAbort) => {
            if (options?.signal?.aborted) resolveAbort()
            else options?.signal?.addEventListener("abort", () => resolveAbort(), { once: true })
          })
          await writeFile(resolve(directory, "fixture-draining.json"), JSON.stringify({ ownerPresentDuringDrain: await readFile(resolve(directory, "execute-owner.json")).then(() => true, () => false) }))
          await new Promise(resolveDelay => setTimeout(resolveDelay, 100))
          await writeFile(resolve(directory, "fixture-drained.json"), JSON.stringify({ drained: true }))
          throw new Error("fixture_cancelled_after_drain")
        }
        if (scenario === "failed") throw new ProviderRejectedError("fixture_unaccepted_unbilled", 429, false)
        if (scenario === "unknown") throw new Error("fixture_network_unknown")
        if (scenario === "cleanup-failed") {
          cleanupFailed = true
          throw Object.assign(new Error("fixture_cleanup_incomplete"), { transportDrained: false })
        }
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
      } finally {
        active--
      }
    },
    async embeddings() {
      throw new Error("fixture_embeddings_not_allowed")
    },
  }
}

/** Test dependencies are in-process only; JSON, flags and env cannot supply authority. */
export interface ExplicitCliDependencies {
  getApproval?: typeof getApprovedRealAdmission
  transport?: OpenAiCompatibleTransport
  openDatabase?: typeof openExplicitFixtureDatabase
  now?: () => Date
}

export async function runExplicitAnalysisCli(args: string[], dependencies: ExplicitCliDependencies = {}): Promise<unknown> {
  const { command, values, executionId, mode } = parseArgs(args)
  const directory = await explicitRuntimeDirectory(values.get("--directory")!)
  const { marker, hash: markerHash } = mode === "fixture" ? await readFixtureMarker(directory) : await readRealMarker(directory)
  const clock = mode === "fixture" ? fixtureNow : dependencies.now ?? (() => new Date())
  const approvalSource = dependencies.getApproval ?? getApprovedRealAdmission
  const openDatabase = dependencies.openDatabase ?? openExplicitFixtureDatabase
  const isFixture = marker.fixture
  const authorizeFor = (intelRepo: IntelRepository) => marker.fixture
    ? createExplicitEvidenceAuthorizer({ mode: "fixture", intelRepo, bundlePath: resolve(directory, marker.bundleFile), bundleSha256: marker.bundleSha256, reviewPath: resolve(directory, marker.reviewFile), reviewSha256: marker.reviewSha256, now: clock })
    : createReviewedRealEvidenceAuthorizer({ intelRepo, approvalId: marker.approvalId, bundlePath: resolve(directory, marker.bundleFile), bundleSha256: marker.bundleSha256, now: clock, getApproval: approvalSource })
  const operationDirectory = resolve(directory, "operations")
  const planPath = resolve(operationDirectory, `${executionId}.plan.json`)
  const startedPath = resolve(operationDirectory, `${executionId}.started.json`)
  const resultPath = resolve(operationDirectory, `${executionId}.result.json`)
  const databasePath = resolve(directory, marker.database)
  const approvedDatabase = async (): Promise<{ ok: true, path: string } | { ok: false, code: string }> => {
    if (marker.fixture) return { ok: true, path: databasePath }
    const checked = await checkReviewedRealRuntime({ approvalId: marker.approvalId, directory, databasePath, getApproval: approvalSource })
    return checked.ok ? { ok: true, path: checked.binding.databaseRealPath } : checked
  }
  const show = async (envelope: ExecutionEnvelope, readonlyPath = databasePath) => {
    const { native, db } = openDatabase(readonlyPath, true)
    try {
      const registered = marker.fixture ? null : approvalSource(marker.approvalId)
      return {
        ...await readExplicitAnalysisResult({ db, plan: envelope.plan, executionId }),
        evidenceReview: {
          admission: marker.fixture ? "synthetic_fixture_only" : "not_revalidated_on_show",
          productionAuthorized: false,
          bundleFile: marker.bundleFile,
          bundleSha256: marker.bundleSha256,
          ...(marker.fixture
            ? { reviewFile: marker.reviewFile, reviewSha256: marker.reviewSha256 }
            : {
                approvalId: marker.approvalId,
                recordRegistered: Boolean(registered),
                permissionStatus: "not_revalidated_on_show",
                externalDecisionRef: registered?.externalDecisionRef ?? null,
                originalUseBasis: registered ? { summary: registered.originalUseBasis.summary, sha256: registered.originalUseBasis.sha256 } : null,
              }),
        },
      }
    } finally {
      native.close()
    }
  }

  if (command === "plan") {
    const approved = await approvedDatabase()
    if (!approved.ok) return approved
    await assertRuntimeFilesIsolated(directory, marker, false)
    const ceiling = Number(values.get("--max-cost"))
    const currency = values.get("--currency")
    if (!values.has("--max-cost") || !Number.isFinite(ceiling) || ceiling <= 0 || !["USD", "CNY"].includes(currency ?? "")) throw new Error("explicit_cost_and_currency_required")
    const { native, db } = openDatabase(approved.path, true)
    try {
      const intelRepo = new IntelRepository(db)
      const authorize = authorizeFor(intelRepo)
      const prepared = await prepareExplicitAnalysis({ db, intelRepo, itemId: marker.itemId, versionId: marker.versionId, authorize, limits: { maxEstimatedCost: ceiling }, now: clock })
      if (!prepared.ok) return prepared
      if (prepared.plan.currency !== currency) return { ok: false, code: "budget_currency_mismatch" }
      if (prepared.plan.contentHash !== marker.contentHash) return { ok: false, code: "version_hash_mismatch" }
      const envelope: ExecutionEnvelope = { schema: "shipping-hot-explicit-execution-v1", executionId, markerHash, currency, plan: prepared.plan, mode }
      await mkdir(operationDirectory, { recursive: true })
      if (!childOf(await realpath(directory), await realpath(operationDirectory))) throw new Error("isolated_operation_directory_required")
      try {
        await writeFile(planPath, JSON.stringify(envelope, null, 2), { encoding: "utf8", flag: "wx" })
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error
        if (JSON.stringify(await jsonFile(planPath)) !== JSON.stringify(envelope)) return { ok: false, code: "execution_plan_exists_use_new_id" }
      }
      return { ok: true, executionId, fixtureOnly: isFixture, plan: prepared.plan }
    } finally {
      native.close()
    }
  }

  if (!childOf(await realpath(directory), await realpath(operationDirectory))) throw new Error("isolated_operation_directory_required")
  const envelope = await jsonFile(planPath) as ExecutionEnvelope
  if (envelope.schema !== "shipping-hot-explicit-execution-v1" || envelope.executionId !== executionId || envelope.markerHash !== markerHash || (envelope.mode ?? "fixture") !== mode) throw new Error("execution_environment_changed_replan")
  if (command === "show") {
    await assertRuntimeFilesIsolated(directory, marker, false)
    return await show(envelope)
  }
  const policyOnly = values.has("--policy-only")
  const approved = await approvedDatabase()
  if (!approved.ok) return approved
  if (!marker.fixture) {
    if (policyOnly) {
      const admission = approvalSource(marker.approvalId)
      if (!admission) return { ok: false, code: "real_evidence_admission_pending" }
      if (admission.itemId !== envelope.plan.itemId || admission.versionId !== envelope.plan.versionId
        || admission.contentHash !== envelope.plan.contentHash || admission.bundleSha256 !== marker.bundleSha256) {
        return { ok: false, code: "real_policy_recovery_material_mismatch" }
      }
    } else {
      const executionApproval = checkReviewedRealExecution({ approvalId: marker.approvalId, executionId, plan: envelope.plan, now: clock, getApproval: approvalSource })
      if (!executionApproval.ok) return executionApproval
      if (new Set(envelope.plan.requests.map(request => request.baseUrl)).size !== 1) return { ok: false, code: "real_single_endpoint_required" }
    }
    await assertRuntimeFilesIsolated(directory, marker, !policyOnly)
  }
  if (!policyOnly) {
    try {
      await readFile(startedPath)
      return { duplicateExecution: true, result: await show(envelope, approved.path) }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
    }
  }

  const ownerPath = resolve(directory, "execute-owner.json")
  await writeFile(ownerPath, JSON.stringify({ executionId, fixtureOnly: isFixture }), { encoding: "utf8", flag: "wx" }).catch(() => {
    throw new Error("exclusive_execution_busy_or_recovery_required")
  })
  const controller = new AbortController()
  const cancel = () => controller.abort()
  process.on("SIGINT", cancel)
  process.on("SIGTERM", cancel)
  let releaseOwner = false
  let unsafeShutdown = false
  let transport: OpenAiCompatibleTransport | undefined
  try {
    // Recheck after the exclusive owner claim; any changed file leaves that owner blocked.
    const current = await approvedDatabase()
    if (!current.ok) throw new Error(current.code)
    const { native, db } = openDatabase(current.path, false)
    let completed: unknown
    try {
      const intelRepo = new IntelRepository(db)
      if (policyOnly) {
        if (controller.signal.aborted) throw new Error("execution_cancelled_before_policy")
        const policy = await retryPolicyApplyFromExactRun({ db, intelRepo, itemId: envelope.plan.itemId, versionId: envelope.plan.versionId, contentHash: envelope.plan.contentHash, runId: executionId, isFixture, enteredBy: isFixture ? "explicit-fixture-cli" : "explicit-reviewed-real-cli", now: clock })
        completed = { policyOnly: true, policy, result: await readExplicitAnalysisResult({ db, plan: envelope.plan, executionId }) }
      } else {
        // All five stable identities are durable before any receipt claim or provider invocation.
        await writeFile(startedPath, JSON.stringify({ executionId, fingerprint: envelope.plan.fingerprint, requests: envelope.plan.requests }), { encoding: "utf8", flag: "wx" })
        const authorize = authorizeFor(intelRepo)
        const analysisRepo = new IntelAnalysisRepository(db)
        if (marker.fixture && marker.scenario === "crash-after-receipt") {
          analysisRepo.insert = async () => {
            process.exit(86)
          }
        }
        transport = dependencies.transport ?? (marker.fixture
          ? fixtureTransport(directory, executionId, marker.scenario)
          : createBoundedOpenAiHttpTransport({ baseUrl: envelope.plan.requests[0]!.baseUrl, fetch: globalThis.fetch, timeoutMs: envelope.plan.httpPolicy.timeoutMs, maxResponseBytes: envelope.plan.httpPolicy.maxResponseBytes }))
        const result = await executeExplicitAnalysis({
          db,
          intelRepo,
          analysisRepo,
          plan: envelope.plan,
          runId: executionId,
          authorize,
          isFixture,
          now: clock,
          signal: controller.signal,
          onUnsafeShutdown: () => {
            unsafeShutdown = true
          },
          secretStore: new FileSecretStore({ path: resolve(directory, marker.secretFile), environment: {} }),
          transport,
          enablePolicyAuto: true,
        })
        completed = { execution: result, result: await readExplicitAnalysisResult({ db, plan: envelope.plan, executionId }) }
      }
      const readback = (completed as { result: Awaited<ReturnType<typeof readExplicitAnalysisResult>> }).result
      if (transport && transport.isDrained?.() !== true) throw new Error("provider_cleanup_incomplete_owner_retained")
      if (readback.receipts.some(receipt => receipt.status === "pending"
        || receipt.attempts.some(attempt => attempt.status === "pending" || !attempt.usageRecorded)
        || (receipt.ownership === "current_execution" && receipt.analysisMissing))) {
        throw new Error("execution_terminal_state_unverified_owner_retained")
      }
      if (unsafeShutdown) throw new Error("execution_shutdown_unsafe_owner_retained")
      const durablePath = policyOnly ? resolve(operationDirectory, `${executionId}.policy-${randomUUID()}.result.json`) : resultPath
      await writeFile(durablePath, JSON.stringify(completed, null, 2), { encoding: "utf8", flag: "wx" })
    } finally {
      native.close()
    }
    // No return/unlink until provider drain, terminal receipt+analysis readback, durable result and DB close.
    releaseOwner = true
    return completed
  } finally {
    process.removeListener("SIGINT", cancel)
    process.removeListener("SIGTERM", cancel)
    // A killed process or any cleanup/persistence failure leaves the owner for explicit review.
    if (releaseOwner) await unlink(ownerPath)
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
