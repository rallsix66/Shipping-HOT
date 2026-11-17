# R3 单条真实试跑审批包（零付费准备）

**后续决定与现役入口：** 用户已批准[必要零付费接线](../r3-real-ingress-20261117/README.md)，并指定优先核查既有蛇口Feed运营摘录。MY-C01第3项仅保留拒绝对照，**不新增metadata送模合同**；下文有关metadata变更和0.08 USD的内容只保留为当时未执行的历史算例/选项，不再是待实施建议，不得用于蛇口试跑。真实材料接纳、导入、密钥、预算和模型调用仍未批准。

日期：2026-11-17（Asia/Shanghai）。**方案待审；当前不具备真实试跑放行条件。** 用户回传的独立审查通过仅覆盖 `51f5ad717dc5825fbabb4b78100c575f60686ee5` 的代码与离线验收，见[限定记录](../r3-explicit-cli-20261117/review-acceptance.md)。R3 整体未通过，真实闭环未完成，S7 整包 NOT_RUN。

本轮只同步文档、读取已有证据/获准隔离原件并做本地算术。未运行分析入口、未导入真实正文、未打开保留库、未读写密钥、未改预算、未外呼；未操作或切换 5173。以下路径、配置和金额都是提案，没有创建或启用。

## 1. 一条预选材料及使用依据

**预选：MY-C01 马来西亚海关公告 RSS 的第 3 项，运输/清关相关的承运人政策通知索引。业务相关，但未接纳；当前获准送模内容为空。** 它只有标题索引，不是完整政策文件；不能用来保证政策成功入库或证明用户货物适用。

- 已存原件：`D:\try one\Shipping HOT\.tmp\r2-three-rss-2026-10-15-private\MY-C01.response.bin:29`，XPath `/rss/channel/item[3]`（原字段审计 index=2）。现有获准私有原件可就地核对，没有复制到新的运行库或 Git。
- 原产品：目录 `https://www.customs.gov.my/ms/arkib/pengumuman?format=feed&type=rss`。具体文章的原标题和链接保留在上述原件；遵守原批次远端只保留其 hash 的约定，本包不复制原标题、文章链接、XML 或正文。
- 原件精确版本：2026-10-15 既有有界取样，7,619 bytes；SHA256 **`a53ae6ded69ef3a0a64bd64c8824d69392592e00a6f87a97425ea82636c4858f`**，本轮只读重算相符。标题 UTF-8 SHA256：`82b632047519a3a89e2884da7f6acaec15f95620426eabd38a7ba10a20a7c0b0`；条目链接 SHA256：`03a4e83cacd952987e853c6c2e7716a24e3645f6483beae51f8f7334aa1dc7f8`，本轮也相符。
- 源时间：`Mon, 28 Sep 2026 20:32:19 +0800` → `2026-09-28T12:32:19.000Z`。仅为历史 RSS 发布时间，不是生效日，不证明现行有效；本轮没有重新取样或核查源站现状。
- 可读内容：该 item 的 description 为空，现有业务存读合同是 `persistence=disallowed / metadata_only`，可保存/读回标题、链接与源时间，不能读出未存正文。原始整份 RSS 的私有取证保存不扩大业务存读范围。
- 原始批准依据：[manifest](../r2-three-rss-2026-10-15/manifest.json) 的 `authorized` 记录为 2026-10-15 对三项指定 RSS 的有界取样、私有完整字节取证和离线回放；`details/retries/redirectsFollowed=0`、`rawRedistributed=false`。原边界与 26 个 metadata-only 版本见[report](../r2-three-rss-2026-10-15/report.md)；第 3 项对应[字段审计](../r2-three-rss-2026-10-15/MY-C01-field-audit.json) index=2。**这不是向模型服务发送材料的权利依据或费用批准。**
- 真实 Intel 身份仍缺：原报告证明旧隔离库曾有版本，但本轮未打开数据库；没有核实该条的 itemId/versionId/normalized contentHash，也未在拟用试跑库创建版本。文件/标题 hash 不冒充 normalized contentHash。未来批准导入后，须输出并复核精确三元组，再生成绑定它的审批 plan；不得用 current/latest 代替。

**送模范围与缺项分别核实：** 当前为零。即使未来有权利证据，这条 `metadata_only/disallowed` 仍会被当前 A2 拒绝：适配器将其映射为 `readableScope:disallowed`（`explicit-evidence.ts:138–140`），verifier 的 `persistenceCeiling(disallowed)=null` 并返回 `content_scope_exceeded`（`exact-version-evidence-verifier.ts:334–337,682–687`）。**仅添加真实证据适配器不能放行此条；推荐保留为零调用对照，另选有合格可读内容的资讯材料，不改 A2 范围合同。** 若用户仍要标题-only诊断，须另审一个明确的 metadata 读取/送模范围合同与专项；不得伪装成 excerpt/full 或绕过私人材料硬拒。下述标题-only payload 和费用仅为该另审选项的研究，不是当前最小实现路径。

无论换样本还是另审范围，仍缺：有权授权者及原始依据、受审文件/摘取范围、指定服务、`prefilter/extract/severity/severity_tiebreak` 四类用途、有效期/撤销条件、传输同意，以及精确真实材料版本。完整 system/user 加上前步受限抽取结果须列入被审 payload；URL、源时间不因保存在本地就自动送出。用户对软件操作的批准与材料权利、费用批准分开，不以包内 approved/permitted、正确 hash 或 fixture 身份自证。

其他已检查项：XX-F01 最近单次取样 HTTP 504、无 sample.raw，不能提供现成政策内容（[证据](../xx-f01-oneshot-r3-2026-10-22/README.md)）；CN-T01 #8 原件存在，但技术出口主题对本轮运输业务的适用性较弱、原批准限身份/metadata 对照，亦无送模资格（[原批准](../r2-cn-t01-item8-https-20261026/launch.json)）。TMD/BMKG 官方预警继续走规则路径，作为零模型调用负例。私人/权利未知/未核验剪藏保持硬拒，不能改来源或重新包装洗成合格材料。

## 2. 人工预期结果与“成功”的边界

以下是待人工审定的预期草案，不是已经取得的人工作业标注：

1. 当前条件下应在接纳/版本核对前停止，**0 模型调用、0 新费用、0 政策写入**。
2. 当前应保持第1项的拒绝结果；以下第2–5项只是假如另行审定 metadata 合同及真实权利后的预期研究。源记录/只读 show 保留 MY-C01、精确源时间、URL 与版本身份；标题-only选项的模型只收到标题、bodyText=null、预筛 contentMissing=true。源目录的 MY/JKDM/日期并未传入现有 prompt，不能要求模型从未收到的信息补造这些抽取字段。
3. 预筛人工倾向“可能相关，但内容不足”，PASS/UNKNOWN 须有理由；正文缺失时不能据此判 BLOCK（现 parser 将此种 BLOCK 归为 UNKNOWN）。未知的规则条款、适用货物/港口、生效日期、发布者/文号/国家具体证据保留 null/[]，不把 RSS 发布时间写成生效日。评分仅作 AI 推断，不预设一个“正确严重度”，也不当作已实施事实。
4. 完整成功分析应有同一 runId 的预筛、抽取、两次评分（必要时第三次），每行带精确版本、model/prompt、provenance/basis 和 receipt/attempt。新进程 show 能精确读回；本次新增、历史复用、估算与 unknown 分列，供应商实际金额缺失保持 null。
5. 对这条元数据样本，**预期不产生已确认政策记录**。按真实输出：非政策类型 → `event_type_not_policy` 跳过；政策类型但无国家证据 → `rejected / country_evidence_insufficient`；有国家但缺状态/文号等 → 既有 `needs_human_confirm` 分支。show 应显示真实 skipped/rejected/pending/audit，不承诺一定出现 pending，更不补造文号促成 created。见 `policy-auto.ts:477–508,585–591,786–821`。
6. 若希望验收“真实政策 created + 重复 unchanged”，必须另有权利合格、可发送内容明确含国家/发布者/文号/状态与必要日期的原始通知，再重新做人工预期和 plan。本条索引不能承担该正向政策验收；**不建议仅为元数据不足案例立即付费**。

## 3. 拟用服务及尚未确定的配置

- 推荐延续 ADR-007 主 chat=DeepSeek，首条样本的 prefilter/extract/全部 scoring 使用同一已批准 chat 服务；本轮不需要 embedding、Qwen、Search/Fetch 或测连诊断。最多五次已包含全部分析请求，额外诊断/重试均为 0。
- 本地可核实的候选配置：翻译代码 `server/providers/translation/deepseek-provider.ts:5–20` 固定 modelName=`deepseek-v4-flash`、baseUrl=`https://api.deepseek.com`、请求端点=`https://api.deepseek.com/chat/completions`。推荐作为**待确认候选**复用同一厂商/端点；它不是本轮已生效 registry binding，也未证明当前账户可用/响应 model 完全一致/上下文及 max_tokens 合同适配。不能拿旧翻译凭证自动跑分析。
- 本地价格快照标识为 `deepseek-official-2026-09-02`，高峰 cache-miss 输入 **0.44 USD / 1M tokens**、输出 **1.32 USD / 1M tokens**。只作为下面算例；**当前价格、币种、模型可用性和计费口径未核实，不能写入真实配置**。本轮按禁止外呼要求未上网查价，不假定 cache-hit 或低峰优惠。
- 实际 registry 的 providerId/modelId、两步 binding、endpoint、价格、enabled、secretRef、共享月池及余量未核实：本轮没有打开 5173 保留库、secret 文件或 `.env`。夹具 `.invalid`、输入1/输出2 USD和10 USD月池不是真实设置。共享池权威仍是 `settings.sharedLlmBudget`；registry 凭证 namespace 是 `llm-registry:<providerId>`，与固定翻译 key 分开。
- 必须补齐的批准参数：当前服务报价及日期/来源、精确可用 modelName/响应 model 规则、账户地域/端点、输入/输出单价与计费 token 范围、统一币种、明确的整轮上限/月度额度，以及后续独立 SecretStore 配置和外呼权限。缺任一关键项，真实 execute 保持拒绝。

## 4. 五次请求的费用投影和建议上限

本轮只读计算了“上述 item 仅标题、bodyText=null、候选 modelName 和当前 prompt”的 what-if，**没有调用 CLI plan、导入材料或形成可执行计划**。数值和 hash 见[本地算术证据](cost-projection.json)。

估算复用当前代码完整请求公式（`explicit-analysis-contract.ts:121–123`）：序列化 model/temperature/max_tokens/完整 system+user 的 UTF-8 字节数 +128；评分再加 `6×8192+4096=53,248`，覆盖受限抽取输出 JSON 的最坏衍生输入。每步输入须 ≤65,536，输出 caps 分别 256/2048/256/256/256，抽取响应 ≤8,192 bytes。金额按每步 `(I×Pin+O×Pout)/1,000,000` 舍入8位再求和，见 `registry.ts:54–57`。

- 预筛1：输入估算上界 **887**、输出cap **256**；旧价格算例 **0.00072820 USD**。
- 抽取1：输入估算上界 **3,267**、输出cap **2,048**；旧价格算例 **0.00414084 USD**。
- 评分1 / 评分2 / 追加评分3：每步输入估算上界 **54,176**、输出cap **256**；每步旧价格算例 **0.02417536 USD**。
- 通常四次旧价格投影 **0.05321976 USD**；最大五次 **0.07739512 USD**。BLOCK/失败提前结束、receipt 缓存复用据实减少；全缓存时新增0，历史费用仍展示。自动重试和新增付费重试为0。
- **附条件单次样本执行上限算例：只有另审通过 metadata 范围合同、真实接纳与权利，且当前报价核实不高于上述费率、仍是相同标题-only payload/model/prompt/限制时，才可提请 `maxEstimatedCost=0.08 USD`。当前推荐不为本条付费，保持支出0。** 每一 HTTP 的核对上限为其计划项金额（本算例最大0.02417536 USD）；不是额外允许的重试额度。月度池额度由用户另定，执行前当月余量至少覆盖完整五步 W；本轮没有设置任何金额。推荐的新合格样本须单独重算，不能沿用此条0.08金额。
- 价格未定时通用投影：`W=Σ round8((I_j×P_j_in+O_j×P_j_out)/1e6)`。如所有步骤同模型，则输入cap安全包络 `W ≤ 0.327680×Pin +0.003072×Pout`（各步8位小数舍入误差另计；旧价对应0.14823424 USD）。这不是此条具体 plan，也不是0.08上限允许扩大正文的依据；批准内容改变必须重新计算。
- 首发前检查五步 W、整轮 cap、每项限制、币种和当月余量；之后每步照走既有原子预算检查。独占隔离库没有其他付费入口，不新增全链预算表。该预算是估算/占用约束，不是供应商账单硬保证；真实 usage/计费方式或 token 上限不符应失败并保留费用，不能放宽预算继续。

## 5. 独立目录提案（尚未创建）

- 后续实现副本：`D:\try one\Shipping HOT\.tmp\worktrees\r3-real-trial-20261117`，从经确认的代码基线另开分支；独立 build=`<该副本>\dist`，不重建或替换5173所用构建。
- 运行 cwd：`D:\try one\Shipping HOT\.tmp\worktrees\r3-real-trial-20261117\.tmp\explicit-analysis-runs\my-c01-001`。
- **独立 DB：`D:\try one\Shipping HOT\.tmp\worktrees\r3-real-trial-20261117\.tmp\explicit-analysis-runs\my-c01-001\analysis.sqlite3`**；本轮仅核查拟用工作树尚不存在，没有建目录/库。新库仅用既有迁移；不复制保留库，不从旧库迁移密钥/预算/其他材料。
- runtime 与所有 sources 保持关闭，CLI 单入口独占；复用当前 realpath/固定根/拒绝路径逃逸、owner、首发前五步身份登记和只读 show。运行目录同时放独立 operations/证据审批清单/SecretStore（密钥后续另批），绝不使用 `.tmp/local-preview-r3` 或其 `.data`。

## 6. 从夹具到真实入口的最小改动提案（本轮未实施）

1. **单次可信接纳桥，不建通用授权平台。** 推荐路径以另选合格可读资讯样本为前提，保持 A2 对本条 disallowed 的拒绝；本条标题-only合同调整不包含在该最小路径。在现有 authorizer 旁增加仅本次审批来源的只读适配器：受信审定记录必须来自包外的明确批准，绑定审定人/日期/依据定位与摘要、精确原文件及选中内容hash、真实 item/version/contentHash、服务、四步骤用途、有效范围与撤销条件。脚本只加载已被明确批准的那个记录/hash并调用现有 A2 verifier；A2仍只核验、不颁发/写授权。只把 `mode:fixture` 改为 real 或读取自填 approved 绝不算接纳。沿用私人/未知/未核验剪藏硬拒和有效 readIntelMaterial 范围，存读许可不升级成 AI 许可。当前断点：`explicit-evidence.ts:81–108`。
2. **保留 fixture 分支；增加严格显式真实运行清单。** `scripts/intel-analyze.ts` 目前绑定 fixture.json/fixed clock/fake transport，且 execute 和 policy-only 都传 true。后续真实分支仅接受经批准的新目录/库/清单；两处明确 `isFixture:false`，用实际可注入时钟；先批准导入精确内容，输出 normalized 身份供复核，再 plan，批准 plan 指纹后 execute。默认不构造真实 transport，plan/show/policy-only始终不构造。复用已实现的稳定请求身份/failed禁重发/unknown保守占用与政策补写成功闸，不开放任意库路径或通用 HTTP入口。
3. **timeout/cancel贯通。** 现 `explicit-analysis.ts:221` → pipeline → receipt 的 timeout 仅 Promise.race（`receipts.ts:441–449`），不能取消底层。HTTP factory已有独立 AbortController/deadline/reader cancel（`openai-compatible-http.ts:96–164`），但 client.chat不接收转发options（`openai-compatible.ts:53–56`），pipeline调用也无signal（`analyze-pipeline.ts:610–618`）。最小增加显式入口可选 signal：CLI执行 AbortController → executor/pipeline → client.chat(body,{signal}) → bounded HTTP。让计划 timeout 驱动同一请求 deadline，避免外层先返回/owner先释放而底层仍在请求；取消后须等待 transport/reader drain、回执与分析终态落盘，再关闭库释放 owner，停止后续步骤。旧调用者原约定保持。
4. **固定请求与退出边界。** 推荐每请求30秒、响应上限256 KiB、redirect/retry=0；maxResponseBytes和响应model校验合同也须锁入计划审批指纹，不能悄悄变化（不加入付费请求去重语义）。Ctrl-C/SIGTERM只触发停止+abort+drain；强杀留owner/started及pending/unknown，show只读，不按PID/年龄删锁或自动重发。五次请求最多约150秒只是请求等待合计，不是整个进程硬期限。
5. **费用按既有回执分类。** 收到有效usage但业务JSON无效/截断 → 收费并失败；usage不可核实、断连、超时/取消、非2xx未证明不计费 → unknown、保守占用、零重发。不能把401/429自然当成免费。只有明确未接纳且不计费的证据才可0。收到回执却analysis落库失败，继续按logicalKey+attempt精确归属，不按时间猜；政策补写只复用既有精确成功run，零模型。

预计改动：`scripts/intel-analyze.ts`、`server/intel/llm/explicit-evidence.ts`（或一个单次真实审定适配器）、`explicit-analysis-contract.ts`、`explicit-analysis.ts`、`analyze-pipeline.ts`、`openai-compatible.ts`，以及必要的显式取消收尾（`receipts.ts`或显式调用边界）和对应既有测试。离线导入帮助脚本如需要，严格限已批准文件与新库。复用 bounded HTTP/SecretStore/预算/回执/政策模块，无新增依赖/表/迁移、服务、认证、页面或后台任务；具体代码再交审。

## 7. 后续验收和审批事项

若另行批准，先做零付费补接线与假fetch/Provider专项：真实模式默认拒绝、自批包/版本/范围/撤销/用途/预算不足零调用；精确实际payload；30秒deadline与Ctrl-C中断fetch和reader，drain后才释放owner；强杀/unknown/received-before-analysis恢复读回；同/换executionId及失败不得新增付费；政策补写、plan/show/浏览零模型。执行相应完整门禁、真实Neat Freak和状态同步。此提案未改页面/路由，S7仍NOT_RUN，未来按实际影响决定，不能继承为PASS。

真实试跑仅在以下事项各自明确后申请一次执行：

- **材料决定**：推荐另提供/指定有合格可读内容、业务适用且权利明确的信息或政策材料；当前没有合格真实正向样本。此条 metadata 索引保留为拒绝对照；若坚持付费标题诊断，需另审 A2 范围合同，额外复杂度不划算。原始使用依据与可信接纳审定仍不可由费用批准替代。
- **技术决定**：是否批准上述最小零付费接纳/取消补接线、独立副本/目录及稍后精确导入？本轮只交方案，没有实施或导入。
- **服务与费用决定**：确认具体服务/模型/端点/当前价格/币种/输出和上下文合同；再确认凭证配置、五步plan、整轮金额/月池/余量和最多5请求的显式外呼。0.08 USD仅是附条件建议，不是现已批准的金额。任何测连都须另计请求，不能塞在五步之外。
- **结果决定**：此条只能验“诚实不足/政策拒绝或待人工”的真实分析保存读回，不能宣布政策created正向验收、R3整体或真实闭环通过。真实政策正向验收须换合格样本重做审批包。

本包交审终态：**方案待审**；接纳/价格/真实版本缺项未解除，外呼继续禁止。5173与其保留数据、原件、既有证据和所有工作树均保留；无推送/合并/部署、R4/R5或延后事项动作。[本轮文档与Neat Freak核对](closeout.md)。
