#!/usr/bin/env node
/** Explicit, synthetic-only setup for the offline CLI; never imports real material. */
import { mkdir } from "node:fs/promises"
import process from "node:process"
import { seedExplicitAnalysisFixture } from "../server/intel/llm/explicit-analysis-fixture"
import type { ExplicitFixtureScenario } from "../server/intel/llm/explicit-analysis-fixture"
import { EXPLICIT_RUN_ROOT, explicitRuntimeDirectory } from "./intel-analyze"

async function main() {
  const args = process.argv.slice(2)
  const values = new Map<string, string>()
  for (let index = 0; index < args.length; index += 2) {
    const key = args[index]!
    if (!["--directory", "--scenario"].includes(key) || values.has(key) || !args[index + 1]) throw new Error("fixture_arguments_invalid")
    values.set(key, args[index + 1]!)
  }
  const scenario = values.get("--scenario") ?? "normal"
  if (!["normal", "tiebreak", "block", "nonpolicy", "failed", "unknown", "truncated", "crash-after-receipt"].includes(scenario)) throw new Error("fixture_scenario_invalid")
  if (!values.get("--directory")) throw new Error("fixture_directory_required")
  await mkdir(EXPLICIT_RUN_ROOT, { recursive: true })
  const directory = await explicitRuntimeDirectory(values.get("--directory")!, false)
  const result = await seedExplicitAnalysisFixture(directory, { scenario: scenario as ExplicitFixtureScenario })
  console.log(JSON.stringify({ fixtureOnly: true, ...result }, null, 2))
}

main().catch(() => {
  console.error(JSON.stringify({ ok: false, code: "fixture_setup_refused_or_failed" }))
  process.exitCode = 2
})
