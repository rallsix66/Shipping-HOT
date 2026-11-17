# R3 explicit analysis CLI — approved offline contract

Environment-binding repair: [one exact directory/database per external approval](../evidence/r3-execution-environment-20261117/README.md), checked before real plan/execute/policy-only opens SQLite. It reuses existing owner/started/receipts and does not change paid request deduplication. Real registrations remain empty; this code repair is pending independent review.

Current follow-up: [real ingress and cancellation implementation](../evidence/r3-real-ingress-20261117/README.md) is authorized for zero-paid code and offline verification, pending independent review. Real-material and spending approval registrations are empty. MY-C01 remains a refusal control; no metadata model-use contract is added. The earlier approved fixture contract and `51f5ad7` acceptance below retain their original scope.

Status: APPROVED for implementation and zero-paid offline acceptance (2026-11-17). Real material admission/import, credentials, budgets and external calls remain unapproved. R3 overall and its real end-to-end acceptance remain incomplete.

Code/offline independent review: user relayed PASS at `51f5ad717dc5825fbabb4b78100c575f60686ee5` on 2026-11-17; [limited record](../evidence/r3-explicit-cli-20261117/review-acceptance.md). The earlier [real-trial preparation](../evidence/r3-real-trial-preparation-20261117/README.md) records the then-unwired state. The follow-up above implements conditional ingress/cancellation, but actual real admission/import, keys, budget and execution remain unapproved.

## Scope and ownership

Use a separate worktree, build and exclusive isolated database. Preserve the existing R3 preview worktree and `127.0.0.1:5173` environment. Reuse IntelRepository, the existing analysis/policy orchestration, SecretStore, shared budget and paid receipts. No migration, new table, authentication system, background trigger or new service.

`plan` reads the exact stored version and reviewed evidence contract; `execute` is the only analysis command; `show` is always read-only. `execute --policy-only` only reuses `retryPolicyApplyFromExactRun` and never calls a model. TMD/BMKG official alerts are business-routed away from this AI workflow.

## Admission and payload

A2 remains a read-only verifier. A self-declared approval, fixture marker or matching file digest is not a rights grant. This slice implements reviewed-file binding and fixture-only admission; there is no real-package acceptance or production issuer. Private/unknown/unverified clips remain hard denied.

Every actual prompt is constrained by exact-version evidence, the effective `readIntelMaterial.contentScope`, and the resolved model service. Plan and send both enforce scope; full-readable/excerpt-sendable material must never leak its remaining body into prompts, including scoring prompts.

## Requests and accounting

At most one prefilter, one extract and three scoring HTTP calls. BLOCK, cache reuse and failures reduce actual calls. Automatic and additional paid retries are zero for this entry, enforced inside the existing atomic receipt claim without changing other callers' retry policy.

Plan covers all system/user input, bounded extract output used by scoring, output-token caps, worst-case five-step cost, currency, execution cap and monthly remaining budget. Each send retains the existing atomic shared-budget check. Material, evidence, endpoint/model/prices, prompt or request-limit drift requires a new plan. Budget controls are estimates and reservations, not a provider invoice guarantee.

Before sending, persist the stable execution/run identity and exact step request identities. Reconcile by paid-receipt logical keys and attempts, never time windows. Do not add executionId to the request deduplication key. Preserve accounting across a crash between receipt and analysis persistence. Unknown outcomes retain conservative accounting and are not resent; valid usage with invalid/truncated business output stays paid and failed. Only a proven unaccepted/unbilled rejection may book zero.

## Acceptance and later approval

Use fixtures and fake providers for complete analysis, persistence, process restart, exact readback, four/five-call chains, early stop, reuse, qualification/budget denies, actual-payload scope, same/new execution identity, failed/unknown/crash, receipt-before-analysis reconciliation and policy-only recovery. plan/show/browser reads must make zero analysis calls. Preserve analysis, policy, translation and receipt regressions. Complete full local gates, applicable S7, independent review and the real Neat Freak closeout before reporting delivery. All unrun items retain their true state.

Real trials additionally require business-eligible information material with reviewed exact-version use evidence, explicitly approved model/service configuration, credentials, currency and budget. No merge, deployment, R4/R5 or resumption of deferred source/weather work is included.

## Copyable offline CLI

Run from the new implementation worktree, never the preview worktree. The setup creates only authored material, a fictional model, a dummy SecretStore value and a fixture budget in a new directory; the fixture flag is not production authorization. Use a new directory/execution name for another independent demonstration; existing fixture directories are never overwritten.

```powershell
Set-Location 'D:\try one\Shipping HOT\.tmp\worktrees\r3-explicit-analysis-20261117'
$run = Join-Path (Get-Location).Path '.tmp\explicit-analysis-runs\demo-001'
$loader = @('--import', 'tsx/esm', '--experimental-loader', './scripts/tsx-alias-loader.mjs')
node @loader ./scripts/intel-analysis-fixture.ts --directory $run --scenario normal
node @loader ./scripts/intel-analyze.ts plan --directory $run --execution-id demo-001 --max-cost 1 --currency USD
node @loader ./scripts/intel-analyze.ts execute --directory $run --execution-id demo-001
node @loader ./scripts/intel-analyze.ts show --directory $run --execution-id demo-001
node @loader ./scripts/intel-analyze.ts execute --directory $run --execution-id demo-001 --policy-only
```

`--max-cost 1 / USD` above is a synthetic test ceiling against the fixture pool, not permission to spend real money. Scenarios: normal, tiebreak, block, nonpolicy, failed (proven unaccepted fake request), unknown, truncated, crash-after-receipt. The last deliberately exits after a committed receipt and leaves the ownership marker; show still reads the exact receipt. No age/PID cleanup or automatic crash resume is provided.

## Real admission is still pending

No real information material has been accepted for this slice. TMD/BMKG alerts are business-routing negatives rather than AI candidates. Private/unknown clips stay hard denied. A future real evidence source must establish external review authority and the actual original use basis, exact file/version/content identity, named service, purposes, scope, validity and revocation; the separate approval for spending/transmission is also required. The current fixture-review format and correct hashes cannot enable real mode. Do not import a real package as a fixture.

Results first live in `show` JSON, re-read from the isolated database: exact source/version/hash and allowed stored material, per-step analysis/model/prompt, receipts/attempts and policy audits/pending/records. Fees are separated into this execution, historical reuse and unattributed records; planned estimates, booked estimates, unknown reservations and actual provider amounts are distinct. Missing actual cost remains null. Existing preview pages are not switched to this database. Future page work needs an explicit mutation endpoint, execution/readback UI and a separately reviewed operator authorization boundary.
