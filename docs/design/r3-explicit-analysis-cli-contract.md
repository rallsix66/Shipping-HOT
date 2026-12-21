# R3 explicit analysis CLI — approved offline contract

Current extract prompt: `extract-v4` adds grounded summary and impact for policy events to the existing extract call. Each section needs a verbatim quote from the actual permitted payload. These sections do not enter severity scoring. The new hash changes dependent request identities and plans. Stored results and receipts retain their original hash, and past exact-run approvals do not authorize the new plan. The [extract-v3 evidence and wording revision](../evidence/r3-extract-prompt-minimal-20261117/README.md) remains historical evidence. This change was verified with a local simulated model.

Earlier one-off outcome: the exact Shekou title plus 147-character excerpt ran once under the user material exception and the later CNY10 run/pool decision. Four real requests completed, then a new CLI process read back the exact results and usage-based CNY0.00603 estimate. One fixed record was registered for that run; no test DI or new authorization mechanism was used. [Single-run result and business limits](../evidence/r3-shekou-real-first-run-20261117/README.md).

Initial six-sample outcome: the user separately approved A02-A07 exact title/excerpt scopes, CNY0.40 each / CNY2.40 total, maximum30 requests and zero paid retries. Six additional fixed records bind their real versions, exclusive databases and exact plans; existing verifier/execution functions remain unchanged. Actual24 model requests completed and six new CLI processes read back the exact saved results; CNY0.034976 is usage-derived estimated accounting, not a supplier invoice. Reference years/countries were corrected before execution, but human reference answers remain unconfirmed and no accuracy is reported. [Results and remaining limits](../evidence/r3-small-sample-preparation-20261117/README.md). Neither run establishes a website license or full R3 acceptance.

Environment-binding repair: [one exact directory/database per external approval](../evidence/r3-execution-environment-20261117/README.md), checked before real plan/execute/policy-only opens SQLite. It reuses existing owner/started/receipts and does not change paid request deduplication. The user relayed limited independent-review PASS at `11b6a89bad0a418431647a07dee75da1f4ddbd09`; prior issues are CLOSED. [Review record](../evidence/r3-execution-environment-20261117/review-acceptance.md). Real registrations are limited to the earlier one-off and six exact records for this separately approved batch.

Current follow-up: [real ingress and cancellation implementation](../evidence/r3-real-ingress-20261117/README.md) is included in that limited code/offline PASS. No further wiring or defensive mechanism is added for these runs. The [current execution records](../status.md) list the separately approved Shekou executions. Unregistered materials remain denied. MY-C01 remains a refusal control; no metadata model-use contract is added. The earlier approved fixture contract and `51f5ad7` acceptance below retain their original scope.

Current minimal parameter adaptation: [explicit DeepSeek thinking disabled](../evidence/r3-thinking-disabled-20261117/README.md) fixes `thinking:{type:"disabled"}` for the official DeepSeek origin only. It is carried by each descriptor into semantic request identity, plan, input projection and the actual HTTP JSON; old default-thinking plans require re-planning. Other providers and non-explicit callers keep their existing contract. No configuration, authorization or retry mechanism is added. The prior trial-confirmation document and this minimal code adaptation both received user-relayed limited PASS; no rework is required.

Status: APPROVED for implementation and zero-paid offline acceptance (2026-11-17), with individually registered Shekou executions admitted within their exact scopes. Default/general admission and paid paths remain closed. R3 overall and human accuracy acceptance remain incomplete; S7 NOT_RUN.

Code/offline independent review: user relayed PASS at `51f5ad717dc5825fbabb4b78100c575f60686ee5` on 2026-11-17; [earlier limited record](../evidence/r3-explicit-cli-20261117/review-acceptance.md). That earlier code approval did not itself authorize real material or spending; subsequent exact user decisions and their results are linked above. No broader material/batch permission is inferred.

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
