# R3 单条真实样本准备与最小零付费接线

> 当前单次授权更新：用户已就蛇口港标题＋147字符摘录批准单次材料例外、准备和0.06 USD执行范围；本次不再要求第三方证明。后续CNY10授权下实际完成4次分析、保存及新进程精确读回，见[当前结果](../r3-shekou-real-first-run-20261117/README.md)。下文缺材料依据/执行未批准描述保留原阶段边界，不延伸到这一已批准精确例外。

2026-11-17（Asia/Shanghai）。用户已回传 **`11b6a89bad0a418431647a07dee75da1f4ddbd09` 零付费接线及环境绑定窄修限定 PASS，上轮问题 CLOSED**，见[审查记录](../r3-execution-environment-20261117/review-acceptance.md)。真实样本送模依据仍缺，真实执行未批准；R3整体未通过、S7 NOT_RUN。原实现与离线证据保留，当前仅做[单条试跑确认单](../r3-real-trial-preparation-20261117/README.md)，不继续扩展接线或防御机制。

## 基线与隔离

- 已审代码基线：`51f5ad717dc5825fbabb4b78100c575f60686ee5`；原 `r3-explicit-analysis-20261117` 工作树保留上轮未提交的9个状态/审批文档。本轮显式复制这9个文档到新副本承接，没有修改原副本。
- 本轮分支：`codex/shipping-hot-r3-real-ingress-20261117`；工作树 `D:\try one\Shipping HOT\.tmp\worktrees\r3-real-ingress-20261117`，从上述已审SHA建立。独立构建=`<本工作树>\dist`，原创夹具/日志仅在其 `.tmp` 下。
- 5173使用的原工作树 `r3-1-llm-registry-20261027@781146e4e8302f092ffacc932247fde286ba16e7` 的构建/运行环境未重建、启停或切换，`.tmp/local-preview-r3` 保留库未打开；不声明运行中的保留库字节不变。
- 无新依赖/Provider SDK、表/迁移、认证、服务、页面、后台任务或GET触发。真实审定与执行批准记录为空，不配置任何真实key/预算。不推送、合并、部署或进入R4/R5。

## 样本结论及下一次执行审批

[蛇口港定向材料核查](sample-shekou.md)给出已存历史运营通知、当前脱敏后文件hash、147字符运营摘录与202字符Feed summary的不同hash、原取证/存读依据及人工预期。没有循环扫描全部来源。

**当前仍缺送模原始使用依据，发送范围为0。** Feed `excerpt_only`不是AI许可；本轮不追齐旧Feed/article ID。候选限定为对应标题＋已核147字符单段摘录。获准导入后再形成并复核Intel itemId/versionId/contentHash和最终plan；本轮没有伪造身份、桥接旧ID或导入材料。

首条可以是这类港口资讯：验证真实分析、保存与重启精确读回，非政策按类型跳过，不要求policy created。MY-C01第3项仅保留默认拒绝对照，**关闭新增metadata送模合同选项**；其旧价格算例和0.08 USD建议不能用于本条。官方天气预警继续走规则路径，私人/权利未知/未核验剪藏不重新包装。

外部依据可统一审定为“Shipping HOT航运资讯分析”，映射既有四类步骤，不要求四份流程。后续已按候选标题/147字符摘录及2026-11-17官方DeepSeek报价完成[费用投影及执行确认单](../r3-real-trial-preparation-20261117/README.md)；当前仍缺材料依据，未形成真实plan/批准，支出0。下文实现门禁是原验证记录，不冒称本轮重跑。

拟定真实试跑独立DB（**未创建**）：`D:\try one\Shipping HOT\.tmp\worktrees\r3-real-ingress-20261117\.tmp\explicit-analysis-runs\shekou-1199-001\analysis.sqlite3`。只允许新的专用目录/库与其独立SecretStore；所有source/Runtime关闭，不复制5173保留库、预算或密钥。

## 代码接线及默认拒绝

- `explicit-real-evidence.ts`：单次外部审定记录入口，实际登记表为空。明确的包外决定、审定人/日期、原始使用依据文件及hash、原材料文件/定位/hash、精确Intel版本、来源、实际payload hash、指定模型服务、范围和有效/撤销条件均须绑定。脚本没有写入/自批接口；包内approved/permitted、fixture、hash和操作员勾选不能填充可信记录。
- 单一分析用途映射为预筛/抽取/评分/追加评分；复用原A2只读核验、原私人材料硬拒和 `readIntelMaterial` 有效范围，不修改A2的metadata/disallowed拒绝合同。返回范围和审计指纹，不颁发可消费license或写授权表。
- 费用批准与材料资格分开：额外执行决定绑定executionId、精确plan指纹、时间、币种/金额与最多5次；没有即拒绝。费用批准字段不进入材料证据指纹，避免“批准plan又改变plan”的循环；重新批准不改变原付费请求语义键，不为failed/unknown买到重试。
- CLI新增显式 `--mode real`，读取固定隔离目录的 `real.json`：定位信息不具备授权能力。默认仍fixture；real plan先核外部材料记录，real execute在读SecretStore/构造HTTP之前核具体执行批准，并在发送前继续精确版本/范围/预算检查。真实execute与policy-only明确 `isFixture:false`，用实际时钟。**当前登记为空，所以无真实命令可放行。**
- plan/show/policy-only不构造HTTP；show只读，并显示 `productionAuthorized:false` 和 `not_revalidated_on_show`，登记存在不等于当前可执行。policy-only仍复用完整成功精确run且0模型，不要求再次付款。
- plan新增固定HTTP政策：响应256KiB、严格响应model匹配、禁止重定向，timeout与计划一致；限制进入plan审批指纹，不进入付费去重语义。最多1次预筛、1次抽取、3次评分；自动和新增付费重试仍0。原逐步原子预算、缓存和精确回执对账复用。

## 取消、收尾与持久化边界

`SIGINT/SIGTERM → CLI AbortController → executor/pipeline → client.chat → bounded HTTP` 贯通。显式入口由bounded transport执行计划deadline，receipt不再用较早的Promise.race提前结束；旧调用者保留原超时/错误/重试约定。停止后不再开始下一分析/政策步骤。

`openai-compatible-http.ts` 的race仅决定错误原因；返回/抛错之前仍等待底层fetch settle、reader.cancel、reader.closed和releaseLock完成。取消不能证明供应商未计费，仍unknown保守占用。不配合取消的底层工作保持pending，等待期间用本地ref计时句柄防止CLI无结果自然退出；清理失败固定脱敏码 `llm_cleanup_incomplete`，`isDrained=false`保持阻塞。

owner只在以下都已完成后释放：transport可确认drain、receipt/attempt终态及usage占用落盘、当前回执对应分析终态精确读回、结果文件成功写入、DB成功关闭。cleanup不完整、回执/analysis/结果落盘或close失败均保留owner；强杀也保留，不按PID/年龄删除。不覆盖原结果文件。已持久成功分析但政策落库失败仍可随后零模型policy-only补写。

有效usage但业务JSON无效/截断仍收费并失败；无法核实usage、断连、超时/取消保持unknown；未证明不计费的HTTP状态不当成0。回执先于analysis失败仍按logicalKey/attempt精确读回费用；同/换executionId不能自动重发。

## 验证与交审

专项含真实模式默认拒绝及只读show、包外审定合同、HTTP取消/drain、完整execute→client→HTTP fake-fetch时序和owner/持久化故障。全部用原创合成材料、假密钥/Provider或注入fake-fetch；没有调用真实模型。完整门禁与最终数量见[acceptance.json](acceptance.json)，真实知识收尾见[closeout](closeout.md)。

最终全新frozen offline install（scripts启用）、build/typecheck/full lint均exit0；完整Vitest **183 files / 2342 passed / 10 skipped / 0 failed**，相对已审SHA新增39项，没有排除文件或修改阈值。专项：外部审定19、real CLI拒绝4、完整HTTP取消集成4、CLI跨进程16、bounded HTTP13、显式core15及既有pipeline13/policy18。原始完整日志保留于新副本 `.tmp/real-ingress-checks/`，日志与最终源文件SHA256见acceptance.json；子任务专项日志在`.tmp/receipts-transport/`，取消阶段SQL证据在`.tmp/explicit-http-cancellation/`，均保留复核。

S7整包与上一轮浏览专项本轮NOT_RUN：没有Shell/page/route改动，按用户要求不重开已通过的无关验收；完整Vitest保留分析/政策/翻译/回执回归，不降阈值或排除文件。原历史堆叠空白检查FAIL保留，不改写旧材料为绿。独立代码审查与真实闭环尚未完成。

## 可复制的零付费命令

以下只创建原创合成资料与虚构服务配置，不是蛇口原件，不授予真实使用或费用权限；使用新目录，已有目录拒绝覆盖。

```powershell
Set-Location 'D:\try one\Shipping HOT\.tmp\worktrees\r3-real-ingress-20261117'
$run = Join-Path (Get-Location).Path '.tmp\explicit-analysis-runs\offline-port-demo-001'
$loader = @('--import', 'tsx/esm', '--experimental-loader', './scripts/tsx-alias-loader.mjs')
node @loader ./scripts/intel-analysis-fixture.ts --directory $run --scenario nonpolicy
node @loader ./scripts/intel-analyze.ts plan --directory $run --execution-id offline-port-001 --max-cost 1 --currency USD
node @loader ./scripts/intel-analyze.ts execute --directory $run --execution-id offline-port-001
node @loader ./scripts/intel-analyze.ts show --directory $run --execution-id offline-port-001
```

这里的1 USD仅合成费用池的测试上限。`--mode real` 不会创建接纳；缺少包外审定登记和精确执行批准时默认拒绝。本轮不提供真实执行命令或导入动作。
