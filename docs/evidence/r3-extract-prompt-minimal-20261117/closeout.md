# Neat Freak：抽取提示词三项最小修正收尾

2026-11-17（Asia/Shanghai）。实际使用`C:\Users\Administrator\.agents\skills\neat-freak\SKILL.md`及已读verification/governance/sync-matrix/agent-paths；执行原`audit-inventory.sh`，本轮初始盘点exit0、379个Markdown。代码基准fdb12e49，承接9项未提交登记/文档。本轮为最小知识收尾，不是发布或清场。

- **代码 — changed-and-verified**：生产只改prompts.ts的EXTRACT_TEMPLATE追加三段通用规则及extract-v3 id，原模板前缀hash精确不变。国家/港口规则、分类枚举/优先级、schema、parser、预算/权限/重试/回执/owner流程不改。两个现有测试文件验证文本/hash及请求/plan/落盘链、合法旧plan零调用拒绝和现有numbers承载能力；未增加任何产品函数或功能。
- **运行态 — verified-current仅离线；真实pending/NOT_RUN**：bounded假HTTP四/五步的实际序列化请求使用新system，落盘promptHash一致，完整JSON输入估算增加1384字节。只有人为给定的响应经过解析与持久化，不证明真实模型遵守三条规则。真实模型调用/额外支出0，未读写真实密钥、预算、标签或业务库，不重新execute/show六条样本。build只在本工作树，不启动产品服务、浏览/切换5173或运行S7，不声称保留库实时字节不变。
- **文档 — changed-and-verified**：本轮README/acceptance集中记录三项、hash及验证边界；status新增本轮状态，CLI合同和旧六条结果README只加短指针。旧source登记、批准、samples.json、execution-results.json及旧closeout字节不变；3处加指针的旧文档原正文核对保留。30个旧plan/started/result/stdout hash不变，旧promptHash/24次/0.034976 CNY估算与实际账单未知仍原样。人工参考未确认，不写标签或准确率。
- **规则 — verified-current**：本项目/本工作树AGENTS及路径规则核对，没有更深override；仅本轮提示文本和验证调整，遵守不重构、不增表/类别/映射/Provider/接口/配置。现有平铺numbers足以承载短措施/例外，结构与事实核实限制如实记录；无ADR、AGENTS或路线图新增功能更新需要。旧单次执行授权不扩成新prompt复测许可。
- **记忆 — generated-read-only/out-of-scope**：未读rollout、未写长期记忆；本轮不制造新记忆条目。
- **工作区 — verified-current，保留**：基准HEAD及分支不变，继承9项未提交成果保留，索引为空；本轮3项源码/测试及现役指针/交审文档均未提交。构建生成routeTree只有行尾差异，经与本轮原快照正文一致核对后恢复原字节，未用git重置。用户现场、原始数据、快照及本轮日志保留，没有删除旧库、锁、密钥或原文，没有清场。5173仍使用原工作树，不触及其构建、配置或库。

实际验证：直接2文件36/36、受影响7文件95/95，typecheck、完整只读lint、独立build全部exit0；Node24.15.0/ABI137/pnpm10.30.3。依赖无变化，沿用现有安装；完整Vitest与S7未重跑，无关验收按原范围复用，不宣称新全量门禁或真实准确性通过。源码及日志摘要在acceptance.json，离线日志在.tmp/prompt-minimal-20261117。

尚待真实复测的是：模型是否实际保持缺年ISO null、按拥堵事实分类、保留局部例外及numbers原措辞。本轮没有确定性语义修复器，parser仅验类型/日历，numbers不支持嵌套且受既有长度/输出上限约束；不扩大结构。天气/暂停/节假日优先级和国家/港口推断不是本次修正项。

保留既有unimport重复导入、Browserslist/构建工具提示及历史堆叠空白4363处/372文件FAIL，不顺手修复或写成全绿。文件链接/JSON/本轮增量空白、源/日志hash、敏感内容与旧证据保留作适用文档核对，发布/部署/GUI均out-of-scope。全部复核现场保留，未发起删除。

最终盘点exit0、381个Markdown；文档核对PASS：12项源码/日志摘要、30个旧原始结果文件摘要相符，6项继承文件字节不变、3处原文档正文只增指针且保留；9个本地链接有效，JSON及增量空白通过，7个扫描阳性对照有效、实际敏感命中0。明细见acceptance.json的documentationVerification及.tmp/prompt-minimal-20261117/final-verification.json。

**提示词最小修正已完成并离线验证，真实模型改进效果待后续批准复测。** 变更待独立审查；R3整体未通过，S7 NOT_RUN。无自动提交、推送、合并、部署、R4/R5或追加任务。
