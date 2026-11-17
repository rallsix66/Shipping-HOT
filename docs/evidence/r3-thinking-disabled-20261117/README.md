# DeepSeek 显式分析：关闭思考最小参数适配

2026-11-17（Asia/Shanghai）。代码基准及当前HEAD：`11b6a89bad0a418431647a07dee75da1f4ddbd09`；分支 `codex/shipping-hot-r3-real-ingress-20261117`。开始时已有上轮12项未提交文档，已先保留diff/hash后承接。**用户已回传本轮最小适配限定PASS、无需返工；不是该片自身授予的实际执行批准。** 前版确认单的费用/材料范围/状态记录由用户回传PASS，既有接线及环境绑定限定PASS、问题CLOSED保持。

## 改了什么

- `openai-compatible.ts` 只增加可选类型 `thinking?:{type:"disabled"}`。通用client/HTTP不自动注入参数。
- `explicit-analysis-contract.ts` 用固定helper对DeepSeek官方origin `https://api.deepseek.com` 返回关闭思考参数；没有设置项或新配置系统。descriptor保存该参数，完整JSON字节估算包含它。
- `explicit-analysis.ts` 将参数用于每步descriptor、费用估算和真实请求语义身份；预筛1、抽取1、评分最多3全部覆盖。模式变更会改变plan及该请求的语义指纹，旧默认思考plan在付费claim前`plan_changed`，不能复用成关闭思考结果。
- `analyze-pipeline.ts` 在原逐步核对中核实同一参数，实际输入估算及发送取descriptor的同一值。仅显式DeepSeek受影响，其他provider的身份/估算/发送及非显式DeepSeek保持原约定。HTTP、owner/started/receipt、权限/预算/去重机制未修改。
- 输出上限仍256/2048/256，最多5次，自动及新增付费重试0；failed/unknown仍不因执行编号或预算变化重发。无新表、Provider、依赖、授权平台、后台入口或页面改动。

## 离线效果和验证

实际经过bounded HTTP＋注入fake fetch，断言真实`init.body`含`thinking:{type:"disabled"}`；正常4次及分歧追加第5次均完整解析并保存analysis/receipt。另覆盖旧plan/5个请求身份变化及零调用拒绝、其他provider/混合provider、非显式DeepSeek旧合同。不是仅检查mock.chat参数，也不是真实外呼或供应商兼容性实测。

- 新增专项所在文件 `explicit-analysis.test.ts`：**20/20**（相对基准新增5例）；日志 `.tmp/thinking-disabled-20261117/explicit-analysis-test.log`。
- 最终受影响专项：**7 files / 92 passed / 0 failed**，覆盖显式分析、原分析、政策编排、bounded HTTP、取消/drain、fixture、跨进程CLI。CLI16例包含重启只读读回、重复执行、failed/unknown、中断对账、政策补写零调用、范围/预算拒绝。日志 `affected-tests.txt`。
- 完整typecheck、完整lint及独立工作树build均exit0；版本Node24.15.0/ABI137/pnpm10.30.3。无依赖变更，复用既有隔离安装；不冒称本轮新装。
- 用户要求复用未受影响验收：完整Vitest与S7本轮NOT_RUN；原已审2344 passed/10 skipped等范围见[既有门禁](../r3-execution-environment-20261117/acceptance.json)。没有删除/排除测试或改变阈值。原堆叠空白FAIL不升级为绿。

代码/日志摘要、文档核对及原有证据复用状态见[acceptance.json](acceptance.json)；真实[Neat Freak Closeout](closeout.md)。执行侧交叉自检没有发现实质问题，不替代独立审查。

## 更新费用建议与未决项

沿用上轮已核实、用户认可的2026-11-17官方高峰未命中价格（USD/M input0.30、output1.20），本轮没有外部查询/API请求。候选仍为蛇口港对应38字符标题＋147字符单段摘录；不混用202字符summary，不改变或复制受限原文。

新增字段使每步完整JSON增加31 bytes，输入保守投影为 **1303 / 3682 / 54591 / 54591 / 54591**，输出cap不变。正常四次上界 **0.03762930 USD**，最多五次 **0.05431380 USD**；这不是分词实测或真实账单。**单次执行上限与专用共享月池各0.06 USD仍只是建议**，月池可用余量须覆盖五步投影；没有配置或批准。关闭思考不等于保证业务输出有效，usage有效但截断/无效仍记费用并失败，不付费重试。

[更新执行确认单](../r3-real-trial-preparation-20261117/README.md)和[逐步投影](../r3-real-trial-preparation-20261117/cost-projection.json)集中记录材料、来源、端点、价格日期、建议目录及人工预期。原始送模使用依据仍缺，等待用户提供；不循环寻找或自行认定。获准导入后再形成真实Intel版本、数据库身份和最终plan，申请后续具体批准。

后续用户另行授权一次精确试跑及CNY10额度，现已完成4次真实分析、保存及新进程读回，见[实际记录](../r3-shekou-real-first-run-20261117/README.md)。下文是本技术片结束时的事实：当时真实接纳/执行登记为空，支出0。未导入真实材料、未读取/配置真实密钥或预算、未调用真实模型；没有操作5173工作树构建/运行环境或保留库。R3整体未通过、真实闭环未完成、S7 NOT_RUN；无推送、合并、部署或R4/R5。源码/文档留在本工作树待审，未提交，复核现场保留。
