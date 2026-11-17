# 零付费可完成的代码接线缺口与最小下一片 — 2026-11-02

**2026-11-17 current follow-up:** [conditional real ingress and cancellation/drain are implemented for zero-paid offline review](../r3-real-ingress-20261117/README.md). Actual external material/spend registrations remain empty. The targeted Shekou archive is not an admitted exact Intel version; original AI-use basis and final payload are missing. MY-C01 remains a refusal control with no metadata-contract extension. Older “unwired” rows below retain their historical dates. R3 overall remains incomplete; S7 NOT_RUN.

先交复核，**不直接扩范围**。需要真实模型/人工/费用的单项标 **BLOCKED**。

**2026-11-17 current slice:** approved fixture-only local CLI `plan/execute/show` and explicit policy-only recovery are implemented and locally checked in a separate worktree. [Current contract/evidence](../r3-explicit-cli-20261117/README.md) supersede the older A3 entry's “no script” state only. There is still no production HTTP trigger, real evidence admission/issuer, real import, key/budget approval or external execution; A2 remains verification-only. The older rows below retain their original acceptance date.

**2026-11-17 review update:** user relayed independent code/offline PASS at `51f5ad717dc5825fbabb4b78100c575f60686ee5`; [limited record](../r3-explicit-cli-20261117/review-acceptance.md). [Real-trial approval preparation](../r3-real-trial-preparation-20261117/README.md) is docs-only and pending review, including trusted real admission and end-to-end HTTP timeout/cancel wiring. R3 overall remains incomplete; S7 NOT_RUN is unchanged.

**更新（A1 + A2 verifier）**：离线显式分析→政策编排已接线；retry 完整成功终态闸已补；生产仍未启用；A2 **只读 fail-closed 核验接口+夹具已实现**；**可信生产证据接入/颁发仍未完成**；RC tighten：无 license 返回、严格时间、persistence 收窄（`rc-tighten/`）。

## A. 仍可零付费完成的接线缺口

| # | 缺口 | 现状 | 最小建议（需 dots 批准后再做） | 风险 |
|---|---|---|---|---|
| A1 | 分析完成 → 政策自动入库 | **已交付 + RC**：`runOfflineAnalyzeThenPolicy` + `retryPolicyApplyFromExactRun`（持久完整成功终态校验）；默认关；单测 15/15；证据 `…/r3-a1-offline-analyze-policy-20261102/` + `rc-retry-success-gate/` | 完成：离线显式编排。**生产仍未启用** | 勿接到 GET/浏览；勿开默认生产开关；**A2 仍未接通** |
| A2 | ExactVersion 核验/颁发（进程内） | **只读核验已实现**（`exact-version-evidence-verifier.ts` + 夹具 24）；证据边界 Draft 仍有效（`…/r3-a2-evidence-boundary-20261102/`）；现有 clip/persistence **不得**升级为 `permitted:true`；**保留** clip 硬拒；证据 `…/r3-a2-failclosed-verifier-20261102/` | **生产证据接入/颁发仍未完成**。核验只验证调用方提供的可信证据；无授权写入/HTTP/Provider；夹具≠生产有权 | 防止 bare `modelUsePermitted=true`；测试夹具≠生产许可；未认证勾选≠核验 |
| A3 | 受控分析触发入口（非浏览） | 无 HTTP/任务 | 增加显式 operator-only `POST`（或脚本）调用 `runOfflineAnalyze`，强制 license+预算闸；GET 仍零分析 | 需权限模型；默否认 |
| A4 | 标注 enroll 批量/筛选辅助 | 单条 enroll API 已有 | 只读「候选入队」列表（已有 intel item、已授权摘录），仍人工点选 enroll | 不自动爬取 |
| A5 | 评测报告诚实字段 | offline eval INCOMPLETE | 固化缺失样本/类别/语言计数面板（只读） | 不填假数据 |

## B. BLOCKED（需真实模型 / 人工 / 费用）

| # | 项 | 原因 |
|---|---|---|
| B1 | R3-1 真实双厂商测连 + 向量 | 真实密钥与外呼 |
| B2 | R3-2 真实 200 人工集 | 人工复核与授权素材 |
| B3 | R3-3/R3-4 真实效果 | 依赖 B2 + 真实模型 |
| B4 | R3-5 真实费用与月度外推 | 用户确认预算 + 真实调用 |
| B5 | S7 整包集成 | 明示 NOT_RUN；另批 |
| B6 | 生产启用分析/抓取/付费 | 超出本收口；另批 |

## C. 建议的最小下一片（供复核，不执行）

**A1 已执行**（离线编排已接线，生产仍未启用）。
**A2 只读核验已实现（含 RC tighten）**；生产证据接入/颁发、真实授权仍待单列批准。A3 默否认另批。
**不含**：R4、真实预算、真实 200 集、merge/deploy、开放浏览触发、默认生产开。

若 dots 希望先只合并文档收口、接线另开切片，本包亦可止于矩阵+证据。
