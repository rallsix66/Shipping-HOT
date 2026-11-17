# Explicit analysis CLI — execution-side offline handoff

Date: 2026-11-17 (Asia/Shanghai). **Independent review passed for code and zero-paid offline acceptance at `51f5ad717dc5825fbabb4b78100c575f60686ee5`, as relayed by the user.** [Limited acceptance record](review-acceptance.md). R3 overall and the real-material/model/cost closed loop remain incomplete; S7 stays NOT_RUN. No real package, import, credential, budget or external-call approval is implied.

## Baseline and isolation

- Verified input worktree: `D:\try one\Shipping HOT\.tmp\worktrees\r3-1-llm-registry-20261027`, branch `codex/shipping-hot-r3-1-llm-registry-20261027`, clean HEAD `781146e4e8302f092ffacc932247fde286ba16e7`.
- Implementation: `D:\try one\Shipping HOT\.tmp\worktrees\r3-explicit-analysis-20261117`, branch `codex/shipping-hot-r3-explicit-analysis-20261117`, based directly on that explicitly approved R3 tip. No merge/push/deploy.
- Own build in this worktree's `dist`; own fixture runs in `.tmp/explicit-analysis-runs`; browser acceptance used a separate `.tmp/r3-explicit-browser-20261117` cwd and port 4596. The existing 5173 worktree/build and `.tmp/local-preview-r3` were not operated or switched.
- No schema/migration, dependency, authentication, service, background activation, source fetch or production HTTP trigger was added. Fixture initialization runs existing migrations against a new synthetic database only.

## Contract and CLI

[Approved contract and copyable PowerShell examples](../../design/r3-explicit-analysis-cli-contract.md). Delivered commands: `plan`, `execute`, `show`, and `execute --policy-only`. Setup is a separate explicit authored-fixture script. All fixture runtime calls use the fixed `EXPLICIT_FIXTURE_NOW`; no ambient credentials are used.

Key implementation mapping:

- `server/intel/llm/explicit-evidence.ts`: separate pinned review/file/digest/basis checks, effective stored scope and A2 verification; real mode unconditionally refuses. A2 itself remains verification-only. Package approval flags and matching hashes never establish production rights.
- `explicit-analysis.ts` / `explicit-analysis-contract.ts`: official-alert routing, exact version/readable-content binding, resolved service/model/price/prompt/request plan, five-step worst estimate and shared-month preflight. Every send rechecks current state and uses the chain's common narrowest scope, preventing extract-derived full-text leakage into scoring.
- `analyze-pipeline.ts`: stable caller runId, actual scoped prompts, full serialized system/user estimates, bounded derived extraction and output tokens, per-step atomic budget/receipt usage, typed failure linkage. Existing offline callers retain their behavior.
- `receipts.ts`: `retryFailed:false` is enforced inside the existing atomic claim. Default callers retain their previous retry/error classification. Step request keys exclude execution, authorization, price and estimate-only changes; actual model/prompt/payload/output-cap changes remain distinct.
- `openai-compatible-http.ts`: explicitly injected fetch only, pinned HTTPS endpoint, no redirects/retries, timeout/AbortController, response-size bound and fixed errors. Valid usage with invalid/truncated output remains charged and failed; unverifiable replies remain unknown. This factory is not enabled by the CLI or a read path.
- `scripts/intel-analyze.ts`: initial immutable plan/step registration before claims; exclusive isolated execution; same-id repeats read back only; show opens the existing DB with readonly/fileMustExist/query_only, never migration/recovery. Policy-only uses the existing exact successful-run verifier with zero model calls.
- `explicit-analysis-readback.ts`: exact logical-key/attempt reconciliation including receipt-before-analysis interruption; per-step stable request identity establishes ownership across replans. It separates current execution, historical reuse and unattributed entries, planned/booked/reserved estimates and missing actual amounts.

## Acceptance and gates

- Fresh independent dependency installation: `pnpm install --frozen-lockfile --offline`, Node 24.15.0 / ABI 137, pnpm 10.30.3; 1336 packages installed from the cache, scripts enabled, no copied node_modules/native binary. A later frozen-install gate was recorded in [install.txt](install.txt).
- Build, complete typecheck, full lint and this slice's whitespace checks against the approved `781146e4` baseline: exit 0. [build](build.txt), [typecheck](typecheck.txt), [lint](lint.txt), [diff check](diff-check.txt). The separate whole-stack `origin/main...781146e4` whitespace check exits 2 with **4363 pre-existing findings in 372 files**; it is not marked PASS or repaired by rewriting historical evidence. The approved slice is based on R3, not a merge of that old stack.
- The committed build display copy strips terminal trailing spaces only; its unmodified raw log stays at `.tmp/explicit-cli-checks/build.txt`, with SHA256 in [acceptance.json](acceptance.json). Historical material/evidence bytes were not normalized.
- Full Vitest: **180 files / 2303 passed / 10 skipped**, all files included; [raw output](vitest-full.txt). Four workers were used after concurrent build pressure exposed the existing eval subprocess's 5-second timeout; no timeout/threshold or file exclusion was changed. Compared with the input A2 record, 68 tests were added and none removed.
- CLI subprocess acceptance: **11 cases**, including normal four/fifth scoring calls, BLOCK/non-policy, zero-call plan/show, same/new execution reuse, failed/unknown, actual excerpt payload, config/whole-chain budget denies, process exit after receipt commit, and policy DB-write failure followed by zero-call policy-only recovery. Every subprocess blocks HTTP/TCP/DNS; only the exact tsx parent IPC pipe is allowed. [Guard positive control](guard-negative-probe.txt) proves attempted fetch is refused.
- Evidence/fixture/readback acceptance: **20 evidence + 8 fixture/readback cases**; real self-approved/fixture-marked packages still deny, review integrity/basis and all existing restrictions are checked, costs survive interrupted business persistence and replans.
- Core explicit + legacy pipeline/policy tests: **44 cases**. Receipt/transport/translation/Search-Fetch regressions are included in the full suite.
- Existing R3 browse harness: **48/48 PASS**, including independent spy probe/reset, actual data-query waits, label/policy details, zero usage/receipt/attempt delta, zero provider attempts after probe reset, and no browser external requests. [Evidence](browse-evidence.json), [raw result](browse.txt).
- **S7 whole-package NOT_RUN**: no Shell/page/route behavior was changed by this CLI slice. Existing R3 browsing and full analysis/policy/translation/receipt tests cover the affected behavior. This does not upgrade the previously unrun R3 S7 or claim full R3 acceptance. Docker remains outside this local slice.

## Repairs and warnings retained honestly

The first full test run caught a real regression from wrapping legacy provider errors. It was repaired by retaining original legacy error objects/type/code while adding receipt identity; strict wrapping remains specific to the new entry. The full final suite passed. The initial failure log remains in the ignored local evidence directory.

A pre-existing JS provider-spy assignment narrowed global fetch types during a clean typecheck. The equivalent `Reflect.set` assignment avoids declaring a replacement global type; the existing 48-check browser probe validates unchanged spy behavior. Old generated incremental type cache was archived locally, not deleted. No product network rule was weakened.

Installer prepare reports `simple-git-hooks` ENOTDIR because this is a git worktree (`.git` is a file), although installation exits 0. The shared existing pre-commit hook is present; the delivery receipt records its actual execution. No skip-hook setting was used. Existing chunk-size/Browserslist/unimport warnings and Windows symlink skips remain; no dependency refresh or OS permission change was made to hide them.

## Real trial decisions still required

Current follow-up: [zero-paid real-ingress/cancellation implementation and targeted Shekou sample check](../r3-real-ingress-20261117/README.md). It supersedes the earlier “not yet threaded” implementation gap below; no actual material or execution decision is registered, and real use remains unapproved.

The earlier documentation-only [approval preparation](../r3-real-trial-preparation-20261117/README.md) recorded the then-fixture-only CLI and missing cancellation wiring. The current follow-up above supplies that zero-paid code; actual material rights, exact real versions, current prices and execution approval are still missing.

There is currently no accepted real information sample for this entry. TMD/BMKG official warnings are zero-call routing tests. Private/unknown clips remain hard denied, and public readability or local storage permission does not grant model use.

A later trial needs an independently accepted exact information-material version and original use basis, trusted admission authority, named model/service/endpoint and price, explicit credential setup and transmission/spending approval, currency and monthly/execution ceilings, plus approved isolated import/run paths. Actual invoice amounts remain unknown unless returned or reconciled as provider-billed amounts. No real test, R4/R5, merge, deployment or deferred source/weather work was performed.

[Real Neat Freak closeout](closeout.md). Temporary evidence, fixture DBs, ownership markers and worktrees are retained for review; no cleanup is authorized by this handoff.
