/** Exact environment approvals exercised with authored bytes and in-process test dependencies only. */
import { spawnSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { existsSync, mkdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { describe, expect, it } from "vitest"

const root = resolve(process.cwd())

function offlineHarness(body: string) {
  const caseRoot = join(root, ".tmp", "runtime-binding-regression", randomUUID())
  mkdirSync(caseRoot, { recursive: true })
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/API_KEY|TOKEN|SECRET|^SHIPPING_|^NODE_OPTIONS$/.test(key)))
  const setup = `
    import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
    import { dirname, join } from 'node:path';
    import { randomUUID } from 'node:crypto';
    import NativeDatabase from 'better-sqlite3';
    const { seedExplicitAnalysisFixture, EXPLICIT_FIXTURE_NOW } = await import(${JSON.stringify(pathToFileURL(join(root, "server/intel/llm/explicit-analysis-fixture.ts")).href)});
    const { evidenceFileHash } = await import(${JSON.stringify(pathToFileURL(join(root, "server/intel/llm/explicit-evidence.ts")).href)});
    const { contractHash } = await import(${JSON.stringify(pathToFileURL(join(root, "server/intel/llm/explicit-analysis-contract.ts")).href)});
    const { EXTRACT_PROMPT, PREFILTER_PROMPT } = await import(${JSON.stringify(pathToFileURL(join(root, "server/intel/industry/prompts.ts")).href)});
    const { REAL_ANALYSIS_PURPOSE, readRealRuntimeBinding, checkReviewedRealRuntime, getApprovedRealAdmission } = await import(${JSON.stringify(pathToFileURL(join(root, "server/intel/llm/explicit-real-evidence.ts")).href)});
    const { EXPLICIT_RUN_ROOT, runExplicitAnalysisCli, openExplicitFixtureDatabase } = await import(${JSON.stringify(pathToFileURL(join(root, "scripts/intel-analyze.ts")).href)});
    mkdirSync(EXPLICIT_RUN_ROOT, { recursive: true });
    const directoryA = join(EXPLICIT_RUN_ROOT, 'authored-environment-A-' + randomUUID());
    const fixture = await seedExplicitAnalysisFixture(directoryA);
    const native = new NativeDatabase(fixture.databasePath);
    native.prepare("UPDATE intel_source SET catalog_id = 'TEST-REVIEWED-NEWS' WHERE id = 'intel:fixture-news'").run();
    const blocks = native.prepare('SELECT block_type, text FROM intel_item_block WHERE version_id = ? ORDER BY block_order').all(fixture.versionId);
    native.close();
    const title = blocks.find(block => block.block_type === 'title').text;
    const bodyText = blocks.filter(block => block.block_type !== 'title').map(block => block.text).join('');
    const materialBytes = title + '\\n' + bodyText;
    const useBasis = 'AUTHORED OFFLINE AUTHORITY SIMULATION ONLY; no actual material or spending grant.';
    const materialPath = join(directoryA, 'authored-source.txt');
    const useBasisPath = join(directoryA, 'authored-external-basis.txt');
    writeFileSync(materialPath, materialBytes);
    writeFileSync(useBasisPath, useBasis);
    const evidence = JSON.parse(readFileSync(fixture.bundlePath, 'utf8')).records[0];
    const record = {
      approvalId: 'authored-directory-binding', reviewedBy: 'offline test reviewer',
      externalDecisionRef: 'authored-runtime-decision-not-real', approvedAt: '2026-11-16T00:00:00Z',
      runtimeBinding: await readRealRuntimeBinding(directoryA, fixture.databasePath),
      originalUseBasis: { path: useBasisPath, sha256: evidenceFileHash(useBasis), summary: useBasis },
      originalMaterial: { path: materialPath, sha256: evidenceFileHash(materialBytes), locator: 'authored test paragraphs' },
      sourceCatalogId: 'TEST-REVIEWED-NEWS', itemId: fixture.itemId, versionId: fixture.versionId,
      contentHash: fixture.contentHash, payloadHash: contractHash({ title, bodyText }),
      bundleSha256: fixture.bundleSha256, evidenceId: evidence.evidenceId,
      modelServiceId: evidence.modelServiceId, purpose: REAL_ANALYSIS_PURPOSE,
      allowedContentScope: 'full_text', validFrom: EXPLICIT_FIXTURE_NOW, validUntil: null,
      revokedAt: null, executionApproval: null
    };
    const marker = {
      schema: 'shipping-hot-explicit-real-environment-v1', fixture: false, database: 'analysis.sqlite3',
      itemId: fixture.itemId, versionId: fixture.versionId, contentHash: fixture.contentHash,
      bundleFile: 'evidence.json', bundleSha256: fixture.bundleSha256,
      approvalId: record.approvalId, secretFile: 'provider-secrets.json'
    };
    writeFileSync(join(directoryA, 'real.json'), JSON.stringify(marker));
    const getApproval = id => id === record.approvalId ? record : null;
    const counters = { databaseOpens: 0, providerCalls: 0 };
    const fake = {
      isDrained: () => true,
      async chat(_base, _key, request) {
        counters.providerCalls++;
        const system = request.messages[0].content;
        const output = system === PREFILTER_PROMPT.text ? { decision: 'PASS' }
          : system === EXTRACT_PROMPT.text ? {
            eventType: 'customs_rule', countries: ['VN'], ports: [], cities: [], chainStages: [], namedEntity: null,
            occurredAt: null, effectiveFrom: '2026-12-01', effectiveUntil: null, numbers: {},
            isOfficialStatement: true, isFirstParty: true, publisher: 'Authored Environment Test Desk',
            documentNumber: 'AUTHORED-ENV-001', status: 'published', platform: null,
            dimensions: { impact: 4, scope: 4, urgency: 4, actionability: 4 }
          } : { dimensions: { impact: 4, scope: 4, urgency: 4, actionability: 4 }, rumourOnly: false };
        return { id: 'authored-env-' + counters.providerCalls, model: request.model,
          choices: [{ message: { role: 'assistant', content: JSON.stringify(output) }, finish_reason: 'stop' }],
          usage: { prompt_tokens: 100, completion_tokens: 100, total_tokens: 200 } };
      },
      async embeddings() { throw new Error('unexpected-embedding'); }
    };
    const deps = {
      getApproval, transport: fake, now: () => new Date(EXPLICIT_FIXTURE_NOW),
      openDatabase: (...args) => { counters.databaseOpens++; return openExplicitFixtureDatabase(...args); }
    };
    const executionId = 'authored-environment-run';
    const cli = (directory, command, extra = []) => runExplicitAnalysisCli([
      command, '--directory', directory, '--execution-id', executionId, '--mode', 'real', ...extra
    ], deps);
    const fileHash = path => evidenceFileHash(readFileSync(path));
    const staticAuthorityEmpty = getApprovedRealAdmission(record.approvalId) === null;
    ${body}
  `
  const result = spawnSync(process.execPath, [
    "--import",
    pathToFileURL(join(root, "test/explicit-analysis-offline-guard.mjs")).href,
    "--import",
    "tsx/esm",
    "--experimental-loader",
    "./scripts/tsx-alias-loader.mjs",
    "--input-type=module",
    "-e",
    setup,
  ], {
    cwd: root,
    env: { ...env, SHIPPING_RUNTIME_ENABLED: "false", EXPLICIT_OFFLINE_GUARD_LEDGER: join(caseRoot, "outbound-attempts.jsonl") },
    encoding: "utf8",
    timeout: 30000,
    maxBuffer: 4 * 1024 * 1024,
  })
  expect(result.error, result.stderr).toBeUndefined()
  expect(result.status, result.stderr || result.stdout).toBe(0)
  expect(existsSync(join(caseRoot, "outbound-attempts.jsonl"))).toBe(false)
  return JSON.parse(result.stdout) as any
}

describe("real CLI approvals stay bound to one authored local environment (zero network)", () => {
  it("rejects an unexecuted approved A copied into legal B before opening B, while A execute/repeat/show remain usable", () => {
    const result = offlineHarness(`
      const planned = await cli(directoryA, 'plan', ['--max-cost', '1', '--currency', 'USD']);
      if (!planned.ok) throw new Error('A-plan-failed:' + JSON.stringify(planned));
      record.executionApproval = { executionId, planFingerprint: planned.plan.fingerprint,
        externalDecisionRef: 'authored-spend-decision-not-real', approvedAt: '2026-11-16T00:00:00Z',
        validUntil: '2026-11-18T00:00:00Z', maxEstimatedCost: 1, currency: 'USD', maximumRequests: 5 };
      const directoryB = join(EXPLICIT_RUN_ROOT, 'authored-environment-B-' + randomUUID());
      cpSync(directoryA, directoryB, { recursive: true });
      const databaseB = join(directoryB, 'analysis.sqlite3');
      const planB = join(directoryB, 'operations', executionId + '.plan.json');
      const beforeB = { databaseHash: fileHash(databaseB), planHash: fileHash(planB), ...counters };
      const denied = [];
      for (const [command, extra] of [
        ['plan', ['--max-cost', '1', '--currency', 'USD']], ['execute', []], ['execute', ['--policy-only']]
      ]) denied.push(await cli(directoryB, command, extra));
      const afterB = { databaseHash: fileHash(databaseB), planHash: fileHash(planB), ...counters };
      const checkB = new NativeDatabase(databaseB, { readonly: true, fileMustExist: true });
      const bCounts = {
        receipts: checkB.prepare('SELECT COUNT(*) n FROM paid_receipt').get().n,
        attempts: checkB.prepare('SELECT COUNT(*) n FROM paid_receipt_attempt').get().n,
        analyses: checkB.prepare('SELECT COUNT(*) n FROM intel_analysis').get().n
      };
      checkB.close();
      const bOwner = existsSync(join(directoryB, 'execute-owner.json'));
      const bStarted = existsSync(join(directoryB, 'operations', executionId + '.started.json'));
      const completedA = await cli(directoryA, 'execute');
      const callsAfterA = counters.providerCalls;
      const repeatedA = await cli(directoryA, 'execute');
      const beforeShow = fileHash(fixture.databasePath);
      const shownA = await cli(directoryA, 'show');
      const afterShow = fileHash(fixture.databasePath);
      const policyA = await cli(directoryA, 'execute', ['--policy-only']);
      console.log(JSON.stringify({ beforeB, afterB, denied, bCounts, bOwner, bStarted,
        completedA, repeatedA, shownA, beforeShow, afterShow, policyA, callsAfterA,
        finalCalls: counters.providerCalls, staticAuthorityEmpty,
        bindingAfterWrites: await readRealRuntimeBinding(directoryA, fixture.databasePath), approvedBinding: record.runtimeBinding }));
    `)
    expect(result.denied).toEqual([
      { ok: false, code: "real_runtime_approval_mismatch" },
      { ok: false, code: "real_runtime_approval_mismatch" },
      { ok: false, code: "real_runtime_approval_mismatch" },
    ])
    expect(result.afterB).toEqual(result.beforeB)
    expect(result.bCounts).toEqual({ receipts: 0, attempts: 0, analyses: 0 })
    expect(result.bOwner).toBe(false)
    expect(result.bStarted).toBe(false)
    expect(result.completedA.execution.analyze.ok).toBe(true)
    expect(result.callsAfterA).toBe(4)
    expect(result.repeatedA.duplicateExecution).toBe(true)
    expect(result.shownA.analyses).toHaveLength(4)
    expect(result.beforeShow).toBe(result.afterShow)
    expect(result.policyA.policyOnly).toBe(true)
    expect(result.finalCalls).toBe(4)
    expect(result.bindingAfterWrites).toEqual(result.approvedBinding)
    expect(result.staticAuthorityEmpty).toBe(true)
  }, 40000)

  it("rejects a different database at the same approved path while preserving the authored original", () => {
    const result = offlineHarness(`
      const args = { approvalId: record.approvalId, directory: directoryA, databasePath: fixture.databasePath, getApproval };
      const before = await checkReviewedRealRuntime(args);
      const preserved = join(directoryA, 'authored-original-preserved.sqlite3');
      if (dirname(fixture.databasePath) !== directoryA || dirname(preserved) !== directoryA) throw new Error('test-path-escape');
      renameSync(fixture.databasePath, preserved);
      cpSync(preserved, fixture.databasePath);
      const replacementBinding = await readRealRuntimeBinding(directoryA, fixture.databasePath);
      const after = await checkReviewedRealRuntime(args);
      console.log(JSON.stringify({ before, after, replacementBinding, approvedBinding: record.runtimeBinding,
        originalPreserved: existsSync(preserved), sameBytes: fileHash(preserved) === fileHash(fixture.databasePath),
        staticAuthorityEmpty, counters }));
    `)
    expect(result.before.ok).toBe(true)
    expect(result.replacementBinding.directoryRealPath).toBe(result.approvedBinding.directoryRealPath)
    expect(result.replacementBinding.databaseRealPath).toBe(result.approvedBinding.databaseRealPath)
    expect(result.replacementBinding.databaseIdentity).not.toEqual(result.approvedBinding.databaseIdentity)
    expect(result.after).toEqual({ ok: false, code: "real_runtime_approval_mismatch" })
    expect(result.originalPreserved).toBe(true)
    expect(result.sameBytes).toBe(true)
    expect(result.counters).toEqual({ databaseOpens: 0, providerCalls: 0 })
    expect(result.staticAuthorityEmpty).toBe(true)
  }, 40000)
})
