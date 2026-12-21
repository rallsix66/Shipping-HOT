# 抽取提示词三项最小修正 — 离线交审

2026-11-17（Asia/Shanghai）。代码基准及当前HEAD为`fdb12e49bb674e0ee3215610c1d0e283f384e25e`，分支`codex/shipping-hot-r3-real-ingress-20261117`。承接9项未提交登记/文档，已先保存摘要及源码快照，保留原现场。

**提示词最小修正已完成并离线验证，真实模型改进效果待后续批准复测。** 本轮真实模型调用/新增支出0；未重新执行六条样本，未读写真实密钥、预算、人工标签或业务库。变更待独立审查，不报告准确率；R3整体未通过，S7 NOT_RUN。

## 三项改动

生产代码仅[现有prompts.ts](../../../server/intel/industry/prompts.ts)：

1. **日期只依据实际发送的title/bodyText**。缺年或无法确定完整日期时，对应ISO字段为null，月日时刻原文可留numbers；禁止借用当前年、未发送列表日/元数据、事件名知识或背景猜测补年。同一明确且无歧义时间区间已有年份，允许另一端继承。未改变时区/日历解析合同。
2. **拥堵须有明确事实**。只有文本明确给出实际拥堵、排队、积压或相关等待/延误，才用port_congestion；单独调整接收窗口、作业规则或预防等待建议不成立。按现有类别匹配，无法匹配用other；没有规定天气、闸口暂停、节假日之间的新优先级。
3. **范围、例外与数字原措辞分开保留**。使用现有numbers平铺字符串记载受影响操作、措施/时刻，以及明确的正常业务或例外，不把局部限制写成全面停工。ISO日期标准化与numbers原文分离，即使ISO端点可继承年，也不向numbers原句补年、改写或转述。

没有样本、URL或编号专用答案；原抽取模板前缀逐字保留。schema、枚举、解析器、国家/港口规则、预筛和评分提示、请求上限与付费重试约定均未改变，无新增功能或通用平台。

## 新版本及请求接线

- 版本：`extract-v2` → **`extract-v3`**，仍由现有SHA256(text)机制生成hash。
- 旧hash：`4a8ac43c50846774b0be6d22009734f11a32b92e9c2880997da76142ec89c5f7`。
- 新hash：**`17eaf3df25c3c01b2e43372c793a47384ecd3e6848c030db2fc85e4938f68fb2`**。
- 预筛hash仍`8e2ec3066fbdf01ad27b64cfb56a70e6cc0461b41e7d7665bc3cf70c9077a7cd`；评分hash仍`ae5da46ca3b296c7e6955d3e63bb2409340df48fb7140df3c5d1c23d6a47bdd0`。
- 新增三段裸prompt为1,381 UTF8字节；三个换行经过JSON转义后，实际完整抽取请求增加**1,384字节**，现有估算函数自动覆盖。预筛请求身份不变；抽取及依赖其指纹的三个评分身份变化。评分自身提示及输入储备不变。旧费用投影绑定旧prompt，不改写为新版本投影。
- 已通过bounded假HTTP四/五步链核对：实际序列化抽取system为新text，descriptor.promptHash、实际system摘要和持久化extract行的promptHash一致；完整请求字节估算、thinking.disabled及输出限制保持。
- 一个**自洽的旧版本plan**（重新构造旧输入估算、语义身份、费用及指纹，而非破坏hash）会在读取密钥或付费claim之前以plan_changed拒绝，假Provider/secret读取/receipt/attempt均0。没有对六条真实plan调用execute来试验这一点。

后续新prompt需要新plan及对应的具体执行批准，不能用已用完的旧单次/批次授权重跑。旧分析、回执和输出继续保留旧promptHash，不迁移、不改预测、不重计费用。

## 实际离线验证

相关验证只在现有两个文件调整：

- [analyze-pipeline.test.ts](../../../server/intel/llm/analyze-pipeline.test.ts)：旧前缀hash不变、新hash/id和三条通用规则、现有flat numbers承载措施/例外与原措辞、日期null及归一日期分离。
- [explicit-analysis.test.ts](../../../server/intel/llm/explicit-analysis.test.ts)：四/五步实际假HTTP JSON、plan/落盘hash一致、输入费用投影及合法旧plan零调用拒绝。

直接两文件 **36/36**；受影响7文件 **95/95**（较原92项新增3项），覆盖原分析、显式执行、政策编排、bounded HTTP、取消/drain、fixture及跨进程CLI。完整typecheck、完整只读lint、当前独立工作树build均exit0。Node24.15.0 / ABI137 / pnpm10.30.3，依赖未改、复用已有安装。未跑完整Vitest、S7或旧真实样本；未受影响的原证据按原范围复用。

构建只写本工作树dist，未启停或切换5173。构建生成的路由树仅行尾变化，核对与本轮开始快照内容一致后恢复原字节，未用git重置或清理用户现场。

## 证据边界与结构限制

离线测试的脚本化Provider输出是人为给定的数据，**只能证明提示文字、版本传递、解析/保存及既有拒绝流程正确，不能证明真实模型已改善**。parser仅校验ISO形状/日历和字段结构，不会判定年份/拥堵是否有原文依据，也不会确定性纠正不遵守提示的模型回复。

现有numbers支持描述性key及平铺string/number/null，可存短的局部措施和例外；没有专用的操作生命周期或范围字段，也不支持嵌套对象。沿用单字符串8192字符、抽取8192字节及输出token等限制，超限仍按原约定拒绝，不扩容、不加schema。未确认的国家/港口gold及天气/暂停/节假日优先级不在本次改动中。

[六条旧真实结果](../r3-small-sample-preparation-20261117/README.md)仍为24次/零重试、0.034976 CNY用量估算、实际账单未知；其原始结果/plan/started等30个文件摘要保持。原登记、批准、samples.json、execution-results.json和旧收尾记录保留，只有现役入口增加本版本短指针。人工参考仍未确认，不写human_confirmed，不运行评测来制造准确率。

[acceptance.json](acceptance.json)列源码/日志摘要和门禁，[真实Neat Freak Closeout](closeout.md)记录核对及保留项。本轮到此交审；真实三项遵守效果仍NOT_RUN，不消费剩余预算、不追加样本、模型调用、提交/推送/合并/部署或R4/R5。
