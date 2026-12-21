## 政策详情按版本查看 AI 摘要和影响（2026-11-19，本地隔离验收）

- §4.11 的政策摘要和对我们的影响随现有 `extract-v4` 抽取请求一起生成。段落短引文先核对实际送模范围，入库时再核对政策版本的保留材料。解读写入现有版本快照，详情可切换该版解读和原文依据，并标示「AI 判断，仅供参考」。引文缺失或越界的段落显示「依据不足」，未存解读的旧版本留空。
- 合成 TikTok Shop 政策经正常采集与显式分析创建 v1、修订 v2。Chrome 切换和刷新确认 v1 为泰国及越南的带电商品订单补充申报、v2 增加马来西亚，两版解读与各自摘录一致。两版各 4 次本机模拟请求，重放新增 0 次。证据位于 `.tmp/policy-ai-reading/preview-KA6czA/` 的 `browser-evidence.json` 和 `capture-analysis-policy.json`。专项测试 152/152，类型检查、lint、独立构建及 Neat Freak 通过。真实支出和人工标注均为 0，真实模型效果待验证。R3 整体未通过，S7 NOT_RUN。

## 统一试用版串联资讯、政策和日历（2026-11-19，本地隔离验收）

- 新入口 `http://127.0.0.1:56628/feed` 使用已验收的隔离构建和 `.tmp/unified-preview-20261119/preview-C5QYbo/.data/shipping-hot-v3.sqlite3`。复用原统一夹具，带入 `SYN-TTS-VN-2026-001` 的两个资讯版本、已保存分析和两个政策版本。既有待确认政策、跨日停工和中国 2026 年历可继续试用，大促保持空白。
- Windows PowerShell 5.1 执行 `.tmp/unified-preview-20261119/restart.ps1` 后，服务以同一端口和数据库读回同一政策及两个版本。重启后 Chrome 10/10：资讯显示保存的分析，政策 v2 显示 6 月 15 日修改及 10 月 1 日新增，越南政策生效日图层在 2026-10-01 显示 v2。证据在 `preview-C5QYbo` 的 `preview-runtime.json` 和 `browser-evidence-12672.json`。产品代码无需调整，只读浏览期间业务表一致，模型调用、真实抓取、支出和新增人工标注均为 0。旧 50443 及数据库、5173 保留。

## 资讯详情显示已保存的国家、港口和运输环节（2026-11-18，本地隔离验收）

- 现有 `/feed` 详情读取所选公告版本、同一次已展示的抽取结果。国家与运输环节沿用项目中文名称，港口按保存的 UN/LOCODE 精确读取本地港口目录。目录没有匹配时保留已保存的代码。各项沿用保存顺序，空项显示「未识别」。公告标题和来源不用于填补这些字段。
- 用两条合成公告和已保存分析验收。刷新后「马来西亚到港与申报通知」显示「马来西亚」「巴生港（MYPKG）」「④ 目的港、⑤ 海关与政策」；切到「巴生港栏目办事指引」，空港口显示「未识别」。Chrome 4/4，资讯与政策相关专项 90/90，类型检查、lint、隔离构建及 Neat Freak 通过。
- 证据位于 `.tmp/feed-analysis-geo-browser/preview-Rqj517/browser-evidence.json`。打开、刷新和切换仅作读取，模型调用、支出和人工标注均为 0。5173 与统一试用库保留。

## 自动生成政策保留运输环节（2026-11-18，本地隔离验收）

- 自动政策入口从该资讯版本已保存的抽取结果读取 `chainStages`，将识别出的全部不同环节按原顺序写入现有 `policy_record.stage`，政策详情沿用「环节」位置。新建政策在抽取为空时保存空值并显示「未填」。历史记录保留。
- 用两条原创合成公告和已落盘的成功分析，经 `retryPolicyApplyFromExactRun` 正常生成两条政策。Chrome 4/4。刷新后「进口申报字段调整公告」显示「⑤ 海关与政策」，「报关附件格式说明」显示「未填」。多环节测试确认同时保留「⑤ 海关与政策、④ 目的港」。模型调用、支出和人工标注均为 0。
- 政策专项 65/65、类型检查、lint、隔离构建及 Neat Freak 通过。证据位于 `.tmp/policy-chain-stage-browser/preview-L0wb2s/browser-evidence.json`，同目录保存准确分析和政策身份。5173 与统一试用库保留。

## R3-1 抽取模型切换（2026-11-18，本地隔离验收 PASS）

- 设置页先保存「抽取」绑定 A，再仅将「抽取」改为 B，预筛保持 A。两条原创合成公告经现有显式计划、精确版本核验和分析入口执行，模型响应在有界 HTTP 发送处用本机模拟。青岬港北闸口维护公告的抽取请求、回执和保存结果均记录 `r3-switch-chat-a`。白桥港东泊位拥堵公告的三处记录均为 `r3-switch-chat-b`。
- 刷新 `/feed` 后，两条公告的「模型与原文依据」分别显示 A 和 A、B，并保留各自的摘录。第二条预筛使用 A，抽取及评分使用 B。每条 4 次本机模拟请求。浏览仅作读取，模型请求、回执和分析写入均无增量，真实外呼、支出和人工标注均为 0。
- Chrome 7/7，相关离线测试 102/102。验收未产生产品代码改动，沿用了现有隔离构建。证据位于 `.tmp/r3-model-switch-browser/preview-Vox0te/browser-evidence.json`。5173 与统一试用库保留。R3 整体未通过，S7 NOT_RUN。

## 设置页测试已配置模型（2026-11-18，本地隔离验收）

- R3 §4.10 / ADR-007。设置页由用户选定服务商和聊天或向量模型，点击「测试已配置模型」后才按登记的 HTTPS 地址、SecretStore 密钥和模型名发送一次固定请求。实测入口复用共享月池和新测试回执，保留原模拟入口和旧回执。成功要求可核验的模型及用量，以及有效文本或非空有限数值向量。无效输出按返回用量估算后标记失败，发送后无法核实的结果保留未知占用。零自动重试。
- Chrome 隔离验收 7/7。正常应用后端在最终 HTTP 边界使用本机模拟响应，聊天和向量各一次。页面结果、所选登记配置、用量及各自回执一致，估算分别为 0.000020 USD、0.000024 USD，实际支出为 0。原模拟回执独立。打开、选择、刷新和零预算点击均为零模型 HTTP 请求，零新增连接回执。证据位于 `.tmp/model-connection-browser/preview-b7f412/browser-evidence.json`。
- 相关测试 302/302，类型检查、lint、独立构建与 Neat Freak 通过。测试密钥限隔离库，真实外呼、支出和人工标注均为 0。5173 和统一试用库保留。R3 整体未通过，S7 NOT_RUN。

## JMA 台风卡风圈历史回放（2026-11-18，本地隔离验收）

- `/ports` 的现有台风卡按资料有效时间显示实况和预报风圈，保留方向、来源半径和单位。缺失半径显示「未提供」。离线同步仅在台风编号和发布时间与路径对应时，将风圈写入同一条路径记录的 `track_json`。实时同步仍沿用原有路径流程，港口停工继续以各自公告为准。
- 用 TC2637、TC2636 的现有 JMA 风圈摘录和既有证据中的实况点，经正常同步作业写入隔离库。完整历史轨迹原件未定位。回放用既有空清单夹具切入历史视图。Chrome 5/5，独立进程读回及刷新通过。TC2637 实况强风区为西南 220 公里、东北 165 公里，TC2636 实况暴风区显示「未提供」，两张卡均可查看路径区域。
- 专项 44/44、类型检查、lint、独立构建和 Neat Freak 通过。证据位于 `.tmp/jma-wind-ring-browser/preview-4YmUY7/browser-evidence.json`，同步证据位于同目录 `sync-evidence.json`。真实外联、模型调用和人工标注均为 0，5173 及统一试用库保留。R3 整体未通过，S7 NOT_RUN。

## TikTok Shop 资讯入库到政策比较（2026-11-18，本地隔离验收）

- 现有资讯采集入口在明确配置 XX-F02 完整政策页且现行许可允许摘录时处理完整 HTML。整页仅在内存处理，保存正文沿用 280 字符摘录，段落日期、哈希和可核对的摘录位置写入该资讯版本的内部证据 JSON。资讯正常读取仍只返回原有公开字段。上线源和授权配置不随本次实现启用，数据库结构不变。
- 已保存分析生成或修订政策时按 `itemId`、`versionId`、`contentHash` 读取整页依据。原两份 HTML 从 `collectIntelSource` 进入，再用各自已保存的合成分析走 `retryPolicyApplyFromExactRun`。v2 显示 2026-06-15 修改、2026-10-01 新增；重放 v2 仍为两版。普通 RSS 摘要走原流程，详情显示缺少整页依据。超出许可摘录的段落只显示变化日期，完整正文未保存。
- Chrome 验收 5/5、相关测试 180/180，类型检查、lint、独立构建与 Neat Freak 通过。9 次浏览请求均为 GET，应用表一致。证据位于 `.tmp/tiktok-policy-intel-browser/preview-ny81f6/browser-evidence.json`，原输入及持久化核对见同目录 `synthetic-inputs-and-persistence.json`。真实抓取、模型调用和人工标注均为 0，5173 和统一试用库保留。R3 整体未通过，S7 NOT_RUN。

- 2026-11-19 R3-8 完整链路隔离验收 PASS。两份既有 HTML 的合成副本在可发送标题中写明越南（VN）、TikTok Shop 和同一合成文号 `SYN-TTS-VN-2026-001`。两次采集均经 `collectIntelSource`，随后显式分析，模拟 HTTP 从实际请求标题读取身份，正常流程自动创建 v1 并修订为 v2。合计 8 次本机模拟模型请求，重放 v2 复用回执，新增请求为 0，仍只有一条政策和两个版本。Chrome 刷新后确认 2026-06-15 修改、2026-10-01 新增。比较仅展示许可范围内的内容。
- 相关离线测试 157/157、类型检查、lint 及 Neat Freak 通过，沿用现有隔离构建。持久化、请求和浏览器证据位于 `.tmp/tiktok-policy-full-flow/preview-RfXLU4/` 下的 `capture-analysis-policy.json` 与 `browser-evidence.json`。产品代码无需调整。真实来源继续关闭，真实支出和人工标注均为 0，5173 与统一试用库保留。R3 整体未通过，S7 NOT_RUN。

## TikTok Shop 政策版本比较（2026-11-18，本地隔离验收）

- §4.11 / R3-8 范围。现有政策详情按相邻版本和同一来源页面展示带日期条款的新增、修改及两版原文链接。现有成功审计保存段落日期、哈希和已准许摘录位置；展示文字从该版本原有摘录取得。单版、不同页面或缺少逐段依据时显示无法比较，历史指纹仍保留。
- 两份既有合成页面经 `PolicyAutoService.apply` 写为 v1 与 v2。v2 显示 2026-06-15 修改和 2026-10-01 新增；重放 v2 保持两版和原有审计。验收 Chrome 6/6、相关测试 85/85，类型检查、lint、独立构建和 Neat Freak 通过。9 次浏览 API 请求均为 GET，浏览前后应用表一致。证据位于 `.tmp/tiktok-policy-version-browser/preview-3Xug6V/browser-evidence.json`。
- 本轮仅合成材料，抓取、模型和标注均为 0。5173 与统一试用库保留；R3 整体未通过，S7 NOT_RUN。

## 资讯翻译使用设置页模型绑定（2026-11-18，本地隔离验收）

- R3 §4.10 / ADR-007 翻译接线。现有 `translation-sync` 处理 Feed 标题、摘要及符合原权限的正文块，使用「模型服务商 → 步骤绑定 → 翻译」选定的服务商、凭据引用和远端模型。绑定缺失、停用等情况给出原因并停止调用。未改变 `article-faithful-v1`、文本保护及版本隔离。切换后成功缓存保留原服务商和模型，相同内容继续使用原译文，新内容使用新绑定。
- 回执记录实际模型并按注册单价估算返回用量，现有原子申请同时核对共享月池和跨服务商的翻译子额度。旧子额度默认 USD，明确编辑时可采用共享月池币种。历史 DeepSeek 诊断沿用固定模型及已封存证据。
- Chrome 隔离验收 7/7。真实设置页面绑定模拟 A 后运行正常任务，再绑定 B 处理新内容。A、B 各 3 次模拟请求，分别生成标题、摘要和正文译文，缓存、回执和请求归属一致。用量折算估算分别为 0.000147 USD 与 0.000294 USD，实际支出 0。刷新读取旧译文和旧模型，翻译业务表与回执无变化，旧正文详情初始化只更新迁移检查时间。未绑定、停用模型及共享预算为零均为零模型请求。证据位于 `.tmp/translation-binding-browser/preview-XcDff4/browser-evidence.json`，复现入口位于同级 `.tmp/translation-binding-browser/translation-browser.mjs`。
- 相关测试 204/204，类型检查、lint、独立构建及 Neat Freak 通过。真实密钥、真实模型和人工标注使用均为 0，5173 与统一试用库保留。R3 整体未通过，S7 NOT_RUN。

## 日历大促生成与依据确认（2026-11-18，本地隔离验收）

- `/calendar` 的「电商大促」图层在用户点击后按页面年份调用既有生成接口。日期已确定的待确认活动可选择适用依据来源、提交 HTTPS 公告链接，沿用现有国家、平台和来源校验。保存后显示确认状态及证据链接。促销窗口待定项只展示锚点。
- Chrome 隔离验收 7/7。从空库生成 2026 年 488 条待确认记录，只确认 11 月 11 日的越南 Shopee 活动。刷新读回状态和合成链接，同日其他活动保持待确认。再次生成新增 0 条，保留 1 条确认，记录总数及摘要一致。打开、切年份和刷新只读；证据位于 `.tmp/calendar-promo-actions-browser/run-1j7GXW/browser-evidence.json`。
- 相关测试 33/33、类型检查、lint、独立构建和 Neat Freak 通过。本轮沿用已有接口与规则，模型调用、抓取和人工标注均为 0，5173 保留。

## 中国 2026 年度节假日参考日历（2026-11-18，本地隔离验收）

- `/calendar` 的现有国家筛选加入中国。按国办发明电〔2025〕7号录入七个放假区间，共 33 个放假日及 6 个明确调休上班日。月历分别标记「放假」和「调休上班」，当天详情链接到国务院公报。港口、海关作业以各自公告为准。[国务院公报原文](https://www.gov.cn/gongbao/2025/issue_12406/material/gwygb202532.pdf)
- Chrome 隔离验收 7/7。只选中国时，1 月 3 日显示元旦放假，1 月 4 日显示元旦调休上班，两个日期均有同一通知链接，刷新后可读回，普通工作日 1 月 5 日无误标。证据位于 `.tmp/calendar-cn-2026-browser/run-tbPM3c/browser-evidence.json`。
- 相关测试 36/36、类型检查、lint、独立构建和 Neat Freak 通过。年度资料走现有只读 GET，隔离库运营表、费用记录和标注无新增，模型调用 0，5173 保留。

## 日历人工录入港口与海关停工安排（2026-11-18，本地隔离验收）

- `/calendar` 的「录入停工安排」将国家、港口或海关具体名称、受影响业务及例外、公告当地日期或时段和 HTTPS 原文链接保存到现有 `ops_calendar_event` 原有字段。按已知日期画日历标记，点击日期可查看；仅有当地日期时包含公告所列结束日，时段在结束时刻停止，未给结束时只显示已知开始日。停工与大促、节假日独立查询和展示。
- 隔离 Chrome 验收 8/8。合成港口公告从 11 月 30 日 22:00 跨至 12 月 1 日 04:00，刷新后两日均读回「仅暂停提空箱；提重箱照常」和原文链接，相邻日期及普通假日未显示该停工。11 月 30 日的大促、博尼法西奥日和停工均各自显示。运营表只新增一条停工，证据位于 `.tmp/calendar-stoppage-browser-20261118/run-QgGWtM/browser-evidence.json`。
- 相关测试 36/36、类型检查、lint、独立构建和 Neat Freak 通过。无迁移，模型调用和人工标注均为 0，5173 保留。R3 整体未通过，S7 NOT_RUN。

## 资讯录入辅助填表（2026-11-18，本地隔离验收）

- `/feed` 的资讯录入在用户点「识别」后请求标题、发布日期、生效日期、文号、类型与中文摘要建议。原文缺失或无法核对的字段留空。打开页面、粘贴和保存均不触发模型。用户修改后显式保存，使用最终字段和原有正文保存规则；重新打开所选版本可读回，未知精确发布时间保持空。
- 识别复用抽取模型绑定、独立用途的精确材料证据、SecretStore、共享月池和费用回执。只发送与已审可读版本及范围一致的正文，每次最多一次模型请求，零自动重试。未获准、零预算或预算不够均可手填。真实填表识别登记为空，既有 CLI 单次授权仍限原用途。识别建议可复用费用回执，资讯版本只在「保存」后入库。
- 独立 Chrome 验收 9/9。打开、粘贴和保存的识别请求均为 0；点击识别触发 1 次模拟调用，文号留空；手改摘要保存后重开读回；未获准与零预算均无模型调用，且零预算可手动保存。证据位于 `.tmp/manual-identify-browser-20261118/run-5jIjLo/browser-evidence.json`。独立构建、typecheck、lint、全量 Vitest 2369 通过 / 10 跳过及 Neat Freak 盘点通过。实际付费调用 0、人工标注 0，5173 保留，未提交或发布。R3 整体未通过，S7 NOT_RUN。
- 连续录入修复。保存确认后清空公告字段，保留录入人和来源；实际切换来源时清空旧公告。识别或保存失败保留当前草稿，迟到的保存确认也保留提交后新输入。Chrome 同一页面不刷新验收 13/13，A 保存后保留手改摘要，B 在零预算下仅保存手填内容，缺失字段留空。旧构建复现串填。证据位于 `.tmp/manual-sequential-browser-20261118/run-YC98sy/browser-evidence.json`。相关测试 26/26、类型检查、定向 lint、独立构建及 Neat Freak 盘点通过。真实模型调用 0，未改材料权限。
- 持久化资讯详情按所选公告版本展示最近一次有可展示结论的已保存分析。最新一次没有结论时回退到此前有结论的同版本分析；事件类型、严重度、预筛判断和模型名取自同一次，缺项留空，无结果显示「暂无分析」。展开可见该版本在当前许可范围内的原文摘录。详情 GET 只读，沿用既有严重度取值规则。单个离线 HTTP 回归复现旧行为并通过修复验证，覆盖同版本先成功后失败、未分析版本和其他公告隔离。证据位于 `.tmp/saved-analysis-fallback-20261118/`。
- 分析详情通过 Chrome 隔离验收 10/10。合成公告新版无分析、旧版有分析，切换公告、切换版本和刷新结果均正确；既有 Shell 初始化完成后，数据库、WAL 及全部应用表摘要一致。证据位于 `.tmp/manual-analysis-view-browser-20261118/run-onkdNb/browser-evidence.json`。相关测试 123/123、类型检查、lint、独立构建和 Neat Freak 通过。真实模型调用和人工标注均为 0，未搬真实试跑库，5173 保留。
- 已保存分析的生效时段与措施例外。详情从同一版公告、同一次可展示分析读取 `effectiveFrom`、`effectiveUntil`，保留所存日期和时区偏移，缺少年份或结束时间时相应值留空。措施与例外取自该次抽取的已保存原句，且须出现在所选版本当前获准展示的摘录中。沿用现有失败回退和只读详情。
- 本次 Chrome 隔离验收 10/10，合成公告明确显示 11 月 30 日至 12 月 1 日和「仅暂停提空箱；提重箱照常」。另验证开始日期单独显示、无分析版本的「暂无分析」、保存分析回退和刷新读回。浏览请求均为 GET，详情读取前后业务表与文件摘要一致，模型调用和人工标注均为 0。证据位于 `.tmp/feed-analysis-scope-browser/run-6ugY59/browser-evidence.json`。相关测试 51/51，类型检查、lint、独立构建和 Neat Freak 核对通过。5173 保留，R3 整体未通过，S7 NOT_RUN。

## 政策库待确认公告（2026-11-18，本地隔离验收）

- 政策详情分别读取并显示记录的录入方式与原文来源。人工入口保存为人工录入，自动入库保留自动生成，确认修订沿用已有记录的录入方式。
- 政策库「待确认政策」展示已保存的标题、发布方、原文链接和原因。用户填写确认人后可新建、修订既有政策或忽略。修订在原记录上追加版本，空白文号或发布方沿用既有值，旧版和新版可分别展开查看保留的文本。已处理待办刷新后不会再出现，同一待办重复提交复用处理结果。
- 沿用现有政策校验。政府公告缺少已留存原文时无法保存，仍可保持待确认或忽略。政策、版本、处理状态和审计使用现存 SQLite 表，无迁移。
- 真实 Chrome 隔离示例 14/14。三条待办分别保存、修订、忽略，刷新后待办 0、政策 4→5、版本 4→6，模型请求、费用回执和浏览器外网请求均为 0。浏览器日志、数据库及截图保留于 .tmp/policies-pending-browser-20261118/e2e-JbSdDb。全量 Vitest 2360 通过、10 跳过，独立构建、typecheck 和 Neat Freak 盘点通过。5173 保留，未提交或发布，本片不提升 R3 整体验收，S7 NOT_RUN。

## A03、A04、A06 抽取提示词真实复测（2026-11-18）

- 用户单次批准三条各自原标题和摘录，新增三个精确接纳和执行登记，分别绑定新隔离库及其 plan 指纹。旧批准、结果及回执保留。模型为 DeepSeek 官方 deepseek-flash（关闭思考）和 extract-v3，最坏计划分别 0.365450、0.364870、0.364090 CNY，合计 1.094410 CNY，低于单条 0.40 和总额 1.20 CNY。
- 实际各 4 次，共 12 次请求，零付费重试。三条保存后由三个全新 CLI 进程精确读回。费用按返回用量及官方高峰费率折算，分别为 0.007394、0.006642、0.006766 CNY，合计 0.020802 CNY；实际账单未知，模型结果未知 0 次。
- 本轮独立审查限定 PASS。A03 已修正。缺年生效日期由填入 2022 年改为 null，且保留提重箱服务正常的例外。A04 已修正。保留收箱窗口 ETB-7 调为 ETB-10，分类由 port_congestion 改为 other。A06 的跨午夜时间和原文保留均通过。完整原时间区间存于 `numbers.暂停时段`，终点原文未补写年份，无独立 `endTime` 键。
- 原始 run 文件和数据库在受限的 .tmp/explicit-analysis-runs/r3-extract-retest-20261118 下；三份 plan、读回对账及旧证据摘要核对见受限的 .tmp/r3-extract-retest-20261118。接纳专项 19/19、登记 lint、typecheck、Neat Freak 盘点通过；沿用上一轮构建证据。人工标签 0，无准确率判断。R3 整体未通过，S7 NOT_RUN。5173 未操作，无提交或发布。

## 现有抽取提示词三项最小修正（2026-11-17；离线交审）

**提示词最小修正已完成并离线验证，真实模型改进效果待后续批准复测。**

- 基准/当前HEAD仍`fdb12e49bb674e0ee3215610c1d0e283f384e25e`，承接9项未提交登记/文档并保存本轮前快照。仅改`prompts.ts`的通用抽取规则及两个现有测试文件，无schema、类别、港口映射、页面、接口、配置或其他功能，不改天气/暂停/节假日优先级。
- 三项规则：ISO日期只依实际title/bodyText，缺年保持null、同一明确区间可继承年；无明确拥堵事实不能用port_congestion，无法匹配用现有other；用现有numbers平铺文字保留局部措施/正常例外及原数字措辞，ISO归一不补写numbers原句。
- `extract-v3`新hash为`17eaf3df25c3c01b2e43372c793a47384ecd3e6848c030db2fc85e4938f68fb2`，旧前缀及预筛/评分提示不变。实际假HTTP system、plan及持久化promptHash一致；合法旧plan在secret/付费claim前plan_changed，均0调用。旧真实结果/回执不迁hash，不用旧批准重跑。
- 直接离线36/36、受影响7文件95/95、typecheck/完整只读lint/独立build通过；真实Neat Freak、摘要/链接/增量空白核对见[交审证据](evidence/r3-extract-prompt-minimal-20261117/README.md)。假Provider只能证明接线/结构，不能证明模型已遵守规则；parser不验证事实依据，numbers仍受既有平铺及长度/输出限制。
- 原六条24次真实结果、0.034976 CNY估算/实际账单未知、登记/批准及全部原始证据保留；本轮真实调用/新增支出0，未读写真实密钥/预算/业务库，不写人工标签、不报告准确率。5173保留，不重跑六条、完整Vitest或S7，不提交/推送/合并/部署或进入R4/R5。**变更待独立审查，R3整体未通过、S7 NOT_RUN。**

## R3首批小样本实际结果对照（2026-11-17；人工参考待确认）

- 代码基准/当前HEAD为`fdb12e49bb674e0ee3215610c1d0e283f384e25e`，分支`codex/shipping-hot-r3-real-ingress-20261117`，承接未提交的准备文档。用户[明确批准](evidence/r3-small-sample-preparation-20261117/user-batch-execution-decision.md)A02—A07精确标题/摘录本批一次性分析、每条0.40 CNY、总2.40 CNY、最多30次、零付费重试；允许先执行，人工参考答案另行确认。
- 执行前修正参考：A02/A03/A05实际payload缺年份，ISO时间参考改未知，不用未发送列表日期补年；A04—A07及A08国家参考改未知/[]，不由目录补入；A01—A03有深圳市依据，A06正文明确2023年可保留。批准payload/提示/费用限制不变，未将参考或列表日送模，未写人工标签。
- [同一张人工核对/结果对照表](evidence/r3-small-sample-preparation-20261117/README.md)、[范围与参考](evidence/r3-small-sample-preparation-20261117/samples.json)、[实际身份/费用/读回证据](evidence/r3-small-sample-preparation-20261117/execution-results.json)记录10条：A01旧结果复用，A02—A07实际各4次、共24次模型请求，6条均completed；24条analysis/receipt/attempt精确关联，零付费重试、追加评分0、unknown0、历史复用0。A08—A10含预筛均0新增调用。
- 每条execute进程结束后用全新进程show，6条共同读回字段逐项一致；另只读核对actual Intel版本/payload、DB身份及logicalKey/runId/planFingerprint/attempt/usage，owner均正常释放、政策记录0，非政策按event_type_not_policy跳过。六个新独立库各专用月池0.40 CNY，未搬/打开蛇口旧库或使用旧10元预算；凭据仅安全复用到新受限Store，余额GET1次非模型请求，无额外模型测连。
- 六个最终plan五步合计2.170712 CNY（四步1.503700），在批准总额2.40内；实际返回输入11,396/输出1,523 tokens，按登记2/8 CNY每百万折算**0.034976 CNY，estimated**。供应商实际账单仍未知/null，与unknown模型结果0区分；本批一次性执行已完成，不因未用额度追加调用。
- 具体差异：A02/A03输出weather_hazard并补2022年；A03保留两阶段停止时间，但未结构化保留提重箱仍正常，未明确宣称全港全停；A04输出port_congestion而原文未直接证明拥堵；A05输出other，缺年时间保持null；A06节假日/2023区间有依据但numbers终点措辞补年；A04—A06的CN为待核外推，6条ports空不计映射正误。全部人工参考仍待用户确认，**不报告准确率**；不新增分类、港口映射或功能。
- 仅在既有real常量追加六条精确批准记录，旧批准值及全部核验/去重/执行函数保持。登记只读lint、typecheck、既有核验专项19/19通过；已审92/92及构建/全量证据按未受影响逻辑复用，不重跑无关全量、build或S7。实际Neat Freak、文档/JSON/摘要/算术/链接/增量空白收尾见[closeout](evidence/r3-small-sample-preparation-20261117/closeout.md)；新批结果尚未独立审查或人工准确性验收。
- 5173、旧库、原密钥及既有证据保留；不提交/推送/合并/部署或进入R4/R5。**R3整体未通过、S7 NOT_RUN。** 待用户另行确认参考答案；政策正文正例、英文运营正例及规范港口gold缺项保持，下方单条既有独立审查限定PASS与历史记录不改写。

## 蛇口港单条真实试跑 — 独立审查限定 PASS（2026-11-17）

**本轮独立审查限定 PASS：单条真实材料的模型调用、分析保存及退出后新进程精确读回通过，无需重跑。**

- 用户针对精确标题＋147字符摘录授予单次例外，随后明确“试用就用10块”；按前述两项可同额约定，独立库单次/月池均10 CNY。新key/CNY账户条件核实通过；官方高峰价2/8 CNY每百万输入/输出，五步保守plan为0.362092 CNY。不是旧USD金额换算，不扩展网站许可或其他批次。
- 本次真实执行`shekou-1199-real-001`完成：**4模型请求（预筛1＋抽取1＋评分2），4 analysis/receipt/attempt，追加评分0、付费重试0、unknown0**；owner排空后释放。原进程退出，再用**全新CLI进程show精确读回通过**；非政策按`event_type_not_policy`跳过，policy_record=0。
- 返回usage合计输入1959/输出264，按登记费率折算**0.00603 CNY（estimated）**；供应商实际账单仍未知，保留null，不称为实扣。历史复用费用0、未知占用0。识别2022-11-03 SCT/CCT/MCT历史恢复交提箱；模型输出`port_closure`，恢复与关闭尚未结构化区分，规范港口ID尚未映射（`ports:[]`），严重度3不能作为当前风险，不能据此判断当前封港。
- 已导入一条真实excerpt版本并绑定实际item/version/hash、唯一目录/DB dev/ino和最终plan；仅在既有real登记常量加入该一条用户审定快照/执行锚，不用测试DI，不改verifier/去重逻辑。原件/DB/完整结果留在受限忽略目录，密钥与147字符原文不进入Git。
- [真实结果/精确身份/费用](evidence/r3-shekou-real-first-run-20261117/README.md)、[执行确认单](evidence/r3-real-trial-preparation-20261117/README.md)。原登记lint、typecheck、专项19/19通过，已审92/92及build/full lint证据复用；本次仅同步独立审查结论、核对相关文档/JSON一致性和增量空白，完成适用的真实Neat Freak文档收尾，未重跑测试、构建、S7或模型调用。**R3整体未通过、S7 NOT_RUN**。
- 5173工作树/构建/运行库/配置未操作；本次单条已执行完，不追加调用/新任务。本次提交以11b6a89为基线，已审关闭思考适配、精确单次例外/执行登记及对应文档纳入一次本地提交，无推送/合并/部署/R4/R5；全部证据保留。

### 已审关闭思考适配记录

- 代码基准/当前HEAD仍为 **`11b6a89bad0a418431647a07dee75da1f4ddbd09`**；保留上轮12项未提交文档。用户回传**前版执行确认单PASS**（费用计算、材料范围及状态记录）；既有零付费接线及环境绑定限定PASS、上轮问题CLOSED保持。用户后续回传本轮最小适配限定PASS、无需返工；原问题CLOSED保持。
- 仅对DeepSeek官方origin的显式预筛/抽取/评分固定加入`thinking:{type:"disabled"}`；计划descriptor、语义请求身份、plan指纹、输入估算及实际HTTP JSON一致。其他服务和非显式调用保持原行为，无新配置/授权平台；输出上限256/2048/256、最多5次、付费重试0。
- 原标题38字符＋147字符单段摘录范围/hash不变；后续按用户精确单次例外完成真实试跑，第三方许可并未取得或冒称。每请求新增31字节，四次保守费用上界**0.03762930 USD**、五次**0.05431380 USD**；0.06 USD是当时金额；后续CNY10授权及实际结果以页首为准。[更新确认单](evidence/r3-real-trial-preparation-20261117/README.md)、[最小适配及验证](evidence/r3-thinking-disabled-20261117/README.md)。
- 以下门禁属于已审最小适配；该片没有导入材料、配置真实密钥/预算、登记真实批准或调用模型。当前实际尝试见页首，R3整体未通过、真实闭环未完成、S7 NOT_RUN。不推送/合并/部署/R4/R5。完整typecheck/lint及独立build通过，受影响专项7文件/92项通过；真实Neat Freak与文档核对完成。未受影响的既有验收复用，完整Vitest/S7本轮NOT_RUN，不宣称本轮全量门禁通过。

### 已审实现及原验证证据

- **本轮窄修（基线`75bab2345e1bdbfa7fe7f90238537c1424fa8678`）**：包外批准必填唯一规范运行目录/DB路径与主文件dev/ino；real plan/execute/policy-only开库前核对，owner后再核，复制到允许根下的B仍拒绝。复用owner/started/receipt，不改付费请求identity/logicalKey；真实登记为空、支出0、5173不变。[交审与验收](evidence/r3-execution-environment-20261117/README.md)。
- 窄修门禁：frozen offline安装核对（沿用已隔离依赖，不冒称新装）、build/typecheck/lint通过；受影响专项**25/25**，完整Vitest **184 files / 2344 passed / 10 skipped / 0 failed**（新增2项）。真实Neat Freak及状态同步完成，现获用户回传限定审查PASS；本片空白通过，历史堆叠FAIL保留，S7 NOT_RUN。本轮只复用这些证据，没有重跑产品门禁。

- 从已独立审查通过的 `51f5ad717dc5825fbabb4b78100c575f60686ee5` 建立独立 `r3-real-ingress-20261117` 工作树 / `codex/shipping-hot-r3-real-ingress-20261117` 分支，承接上轮9项未提交文档，原副本保留。5173所用构建/运行库未操作或切换。
- 实现单次包外审定记录适配器和显式 `--mode real` 合同；实际材料/执行批准登记仍为空，默认拒绝。绑定原使用依据、原文件与精确版本/actual payload/service；一项资讯分析用途映射四类步骤。A2仍只核验，MY-C01只作拒绝对照，不新增metadata合同，不包装私人剪藏。
- 取消贯通CLI→pipeline→client→HTTP；HTTP等待fetch/reader取消和清理完成后才返回，receipt随后落终态。只有drain、回执/分析终态、结果文件及DBclose均成功才释放owner；未完成/落盘失败保留阻塞。最多5次、禁止付费重试、unknown保守占用、旧调用者约定不变；HTTP响应上限/超时/model规则进入plan指纹。
- 定向找到[蛇口港运营通知摘录](evidence/r3-real-ingress-20261117/sample-shekou.md)的既有存档与精确hash，但仍缺送模原始依据；候选标题/147字符摘录和官方现价已核算，见当前确认单。获准导入后形成Intel精确版本及最终plan，不要求追齐旧Feed/article身份。港口资讯可验分析/保存/重启读回，非政策不强求created；当前没有实际发送许可，旧MY-C01金额不沿用。
- 本轮仅原创合成资料/假Provider/fake-fetch测试，未导入真实材料、未读写真实密钥/预算、未调用真实模型或扩大抓取。专项、完整门禁及真实Neat Freak记录见[交审证据](evidence/r3-real-ingress-20261117/README.md)。上述实现现获限定独立审查PASS，不等于R3整体PASS；**R3整体未通过、真实闭环未完成、S7 NOT_RUN**。按用户指示不重跑上轮无关浏览验收，不推送/合并/部署/R4/R5。
- 上轮`75bab234`门禁：全新frozen offline install（scripts启用）/build/typecheck/lint通过；完整Vitest **183 files / 2342 passed / 10 skipped / 0 failed**（相对已审SHA新增39测试）。HTTP集成取消4、外部依据19、real CLI拒绝4、CLI跨进程16等专项纳入全量。真实Neat Freak已执行；增量空白通过，历史origin/main堆叠仍4363处/372文件FAIL，未升级整个旧堆叠G状态。

## 本机显式分析 CLI — 零付费实现限定通过；真实试跑准备历史（2026-11-17）

- 用户回传独立审查通过，审查基准 **`51f5ad717dc5825fbabb4b78100c575f60686ee5`**。**本机 CLI 代码与零付费离线验收限定 PASS；R3 整体未通过。** 本结论不授予真实材料接纳/导入、密钥、预算或外呼权限。[限定审查记录](evidence/r3-explicit-cli-20261117/review-acceptance.md)。
- 基线工作树 `r3-1-llm-registry-20261027` 分支/HEAD 核对为 `codex/shipping-hot-r3-1-llm-registry-20261027@781146e4e8302f092ffacc932247fde286ba16e7`、干净；在独立 `r3-explicit-analysis-20261117` 副本及 `codex/shipping-hot-r3-explicit-analysis-20261117` 分支开发。5173 原工作树/构建与 `.tmp/local-preview-r3` 未操作或切换。
- 交付 `scripts/intel-analyze.ts` 的 plan/execute/show 和 execute --policy-only；独立 fixture 初始化；逐步实际 payload 范围、五步费用投影/输出限制、稳定请求身份、原子禁止 failed 重发、unknown 保守占用、回执先于 analysis 中断后的精确读回。A2 verifier 仍只核验；真实接纳始终拒绝。TMD/BMKG 官方预警移出 AI 候选，作业务分流零调用用例。
- 复用既有分析/政策/SecretStore/共享预算/回执，无迁移、依赖、新服务、认证、HTTP 触发或后台启用。旧翻译和 Search/Fetch 错误分类回归已修；既有测试 spy 全局类型污染作等价赋值修正，不放宽网络守卫。
- 门禁：新副本全新 offline frozen install（scripts 启用）、build/typecheck/lint exit 0；全 Vitest **180 files / 2303 passed / 10 skipped**（4 workers；不改阈值/不排除文件）；CLI 跨进程 **11**、证据 **20**、fixture/readback **8**、核心+既有 pipeline/policy **44**；最终全量覆盖这些专项。既有 R3 浏览专项 **48/48**、Provider 尝试与台账增量均 0。**S7 整包 NOT_RUN**（无 Shell/page/route 改动），不替代此前未完成的 R3 S7；Docker 未验证状态不变。
- 空白检查：本轮相对明确批准的 `781146e4` 增量通过；整个历史 `origin/main...781146e4` 实测 exit 2、4363 处/372 文件既有空白问题，保留 FAIL，不改原始材料或 hash，不宣称整个旧堆叠 G 全绿。
- 已执行真实 Neat Freak 完整路径和盘点；文档/架构/当前缺口入口同步，AGENTS 已核对无需扩写。安装 worktree hook 提示、既有打包/工具警告、Windows skip 均留证；临时材料、崩溃标记和工作树保留，未清场。真实效果/费用、真实材料闭环、R3 整体验收继续未完成；R4/R5、合并/部署与延后事项未执行。
- [批准合同与可复制 CLI](design/r3-explicit-analysis-cli-contract.md) / [证据与待决](evidence/r3-explicit-cli-20261117/README.md) / [真实 Neat Freak](evidence/r3-explicit-cli-20261117/closeout.md)。
- 早期MY-C01审批研究已由页首的蛇口港确认单取代；MY-C01仅保留拒绝对照，不新增metadata送模合同、不沿用旧价或0.08 USD建议。真实版本及最终plan在获准导入后形成；当前接线限定PASS，真实接纳与执行仍未批准。

## A2 fail-closed 核验 RC tighten（无 license / 严格时间 / 素材范围）(2026-11-02)

- Baseline tip：`264d80809440a36349d968a3e5fd245fb9218639`；dots REQUEST CHANGES ts `1793611831.715999`。
- 三点落地：① 成功**不**返回可消费 `ExactVersionModelLicense`，仅 `evidenceRef` + `licenseIssued:false`，正向测证明不可送入既有 `admitModelPayload`；不放宽旧 gate。② `parseStrictInstant` 真实日历+显式时区；溢出/无时区/非法时区/撤销畸形/now 异常 → BLOCKED；显式 null 开放期限保留。③ 要求只读 `persistence`；缺失 → `material_scope_unverified`；有效范围 = evidence ∩ persistence；disallowed/excerpt_only 不得因 full-text evidence 整体放行；存储只收窄。
- 测试 DB 改到项目独立 `.tmp`；夹具单测 **24/24**；**不**写授权记录、**不**接 HTTP/Provider/生产证据源。
- Evidence: `docs/evidence/r3-a2-failclosed-verifier-20261102/rc-tighten/`。
- Gates: typecheck / lint / build / related+full Vitest（见该证据目录）；S7 **NOT_RUN**；R3-5 **BLOCKED**；未 merge/deploy；未打扰用户；未发 Slack。

## A2 fail-closed 证据核验接口 + 夹具（零付费）(2026-11-02)

- Baseline tip：`3e985da224484da86da135622919e1659084b3ca`（A2 Draft 文档已接受）。
- 范围确认：dots/用户 ts `1793610779.487829` — 仅零付费进程内核验 + 夹具；**不是**实际授权/真实调用/生产颁发。
- Delivered: `tryVerifyExactVersionEvidence` / `createFixtureTrustedEvidenceSource`（`exact-version-evidence-verifier.ts`）；夹具单测 **17/17**。
- 复用 `admitModelPayload` / `ExactVersionModelLicense`；clip private/unknown/unverified **硬拒不放宽**；无可信源/记录 → BLOCKED。
- **不**写授权记录；**不**开 HTTP/UI/cron/自动 grant；**不**接 Provider；夹具 ≠ 生产有权；核验结果 ≠ 新创建授权。
- **口径：只读核验接口已实现；可信生产证据接入/颁发仍未完成。**
- Evidence: `docs/evidence/r3-a2-failclosed-verifier-20261102/`；方案交叉 `docs/evidence/r3-a2-evidence-boundary-20261102/`。
- Gates: typecheck / lint / build / full Vitest（见该证据目录）；S7 **NOT_RUN**；R3-5 **BLOCKED**；未 merge/deploy；未打扰用户；未发 Slack。

## A2 ExactVersion 送模证据边界方案（docs-only Draft；RC 收紧）(2026-11-02)

- Parent tip（本 RC 相对）：`3e42053630d098d76e07dd36e415fedc665e39a8`；A1 限定接受 tip 保持：`b507306fcae81828cc9446ac0b65b96a179fe0da`.
- **仅文档**；草案保持 **Draft**；盘点「现有证据不足」**接受**；**未**实现 A2 颁发器/核验接口；**未**开 HTTP/定时/自动 grant；**未**写入授权记录；**未**把 clip / persistence / `evidenceId` 升级为 `permitted:true`。
- RC 三处收紧：① 保留现有 clip private/unverified **硬拒**，不预留更高证据绕过；未认证「有权+同意」勾选仍是声明。② 用途须覆盖 `prefilter`/`extract`/`severity`/`severity_tiebreak`；embeddings/训练/二次分享不自动包含；缺步拒步。③ 取消 A–G 问卷 → **推荐设计**；下一步仅一项用户决定（零付费、无授权记录写入、无 HTTP 的 fail-closed 核验接口+夹具；决定前不编码）。
- Evidence: `docs/evidence/r3-a2-evidence-boundary-20261102/`（含 `rc-docs-tighten/`）；草案 `docs/design/r3-a2-exactversion-evidence-boundary-draft.md`。
- Gates: docs-only；S7 **NOT_RUN**；R3-5 **BLOCKED**；未 merge/deploy；未打扰用户；未发 Slack。

## A1 离线显式分析→政策编排 (2026-11-02)

- Baseline tip（R3-6 隔离浏览专项限定接受）：`da2ea5a40658056c74a234e882b005bf1be3f206`.
- Delivered: `runOfflineAnalyzeThenPolicy` / `retryPolicyApplyFromExactRun` / `decidePolicyApplyAfterAnalyze` / `verifyPersistedExactRunAnalyzeSuccess`；`enablePolicyAuto` **默认 false**；env alone 不启用；无 HTTP/cron/GET 触发。
- **RC（dots REQUEST CHANGES）**：retry 须从持久 `intel_analysis` 证明精确 run **完整成功终态**（非 extract-only、非 caller 自报）；失败/未完成/BLOCK/非政策拒绝；仅「分析已成功、政策落库失败」可补写且零新 Provider。证据 `docs/evidence/r3-a1-offline-analyze-policy-20261102/rc-retry-success-gate/`。
- Fake Provider + isolated DB 单测 **15/15**（含 severity failOnHit=3/4、BLOCK、非政策对照 vs 政策写失败重试）。
- **口径：离线编排已接线，生产仍未启用**；**A2 ExactVersion 颁发器未接通**（仍仅注入可验证 license）。
- Gates: typecheck / lint / build / full Vitest **2206 PASS** / 10 skipped；S7 **NOT_RUN**；R3-5 **BLOCKED**；未 merge/deploy；未打扰用户；未发 Slack。
- Evidence: `docs/evidence/r3-a1-offline-analyze-policy-20261102/`；矩阵/接线缺口已更新。

## R3-6 RC 补证（provider-spy + 逐页查询）(2026-11-02)

- Baseline tip before this commit: `701121eb7bfcc30b022e08e1cb9d4efaa38bbaaf`. Prior strengthen 50/50 retained as historical script result, **not** as meeting RC stronger conditions.
- Evidence: `docs/evidence/r3-acceptance-closeout-20261102/r3-6-rc/` (**48/48**). Independent `--import` provider-spy (negative probe + block + reset); ledger separate; CDP per-page data-query waits; Chrome profile under RUN_DIR; inventory「本次已核验证据范围」.
- **A1 not executed**; R3-5 **BLOCKED**; S7 **NOT_RUN**; no merge/deploy; no user disturb; no Slack send.

## R3-6 同片补强（dots 接受矩阵/缺口后）(2026-11-02)

- Baseline tip：`3313f5c0036a005cba6377a7211837d4c079e9a8`. Matrix + wiring-gaps **accepted**; R3-6 empty smoke kept as historical; strengthen under `docs/evidence/r3-acceptance-closeout-20261102/r3-6-strengthen/` (**50/50**).
- Fixes: fixture seed (policy/label/fake binding); strict route asserts; Provider ledger call count 0; inventory real-count wording; RUN_DIR fresh mkdtemp + refuse overwrite/delete.
- **A1 not executed**; R3-5 **BLOCKED**; S7 **NOT_RUN**; no merge/deploy; no user disturb; no Slack send.

## R3 验收收口（矩阵+证据交审，不进 R4）(2026-11-02)

- Baseline tip（R3-8 离线已接受）：`2258810ca02f53382f85ba29a2d96bcaeea2fe9c`. **Not** full R3 pass; **not** merge approval; no R4.
- Deliverables for dots review: acceptance matrix R3-1～R3-8 (helper vs production wiring); R3-6 isolated browse zero-pay **34/34**; label-set inventory (ops entry + gaps, no pad-to-200); zero-cost wiring gaps + minimal next-slice suggestion; BLOCKED items listed separately.
- R3-5 **BLOCKED**; S7 **NOT_RUN**; unmerged / undeployed. No user disturb; no Slack send from agent; no resume shipping-hot-dots.
- Evidence: `docs/evidence/r3-acceptance-closeout-20261102/`.

## R3-8 政策库自动生成（仅离线）(2026-11-02) — RC4 after dots REQUEST CHANGES on `c81789ec`

- Slice §4.11 / R3-8 only — **not** full R3 pass. Real 200-label set / real effect&cost still unrun; R3-5 **BLOCKED**; S7 harness **NOT_RUN** (EXPECTED_SCHEMA_VERSION=39 synced only); unmerged / undeployed.
- RC4-only fixes on tip `c81789ec`: (1) exact analysis bind without trim/fallback — select run from untrimmed set, then require every member item/version/hash match (refuse mixed-hash same-run and newest-bad/old-good without falling back); (2) PolicyRepository AsyncLocalStorage nesting vs independent connection write-queue — barrier cross-repo: A holds txn, B waits; A rollback; B commits and remains; nested outer+inner create still rolls back together.
- Gates: typecheck / lint / build / full Vitest **2191** / label browser e2e **90/90** / Neat Freak. Evidence: `docs/evidence/r3-8-policy-auto-20261102/rc4/`. Zero live crawl / paid / keys / new sources. No Slack send from agent.

## R3-8 政策库自动生成（仅离线）(2026-11-02) — RC3 after dots REQUEST CHANGES on `e180dfcf`

- Slice §4.11 / R3-8 only — **not** full R3 pass. Real 200-label set / real effect&cost still unrun; R3-5 **BLOCKED**; S7 harness **NOT_RUN** (EXPECTED_SCHEMA_VERSION=39 synced only); unmerged / undeployed.
- RC3 product fixes on tip `e180dfcf`: (1) analysis exact bind — filter itemId/versionId/contentHash before `selectConsistentAnalysisRun`, refuse mismatch without writing policy/pending body; (2) `findPriorSourceOpResult` reuses only completed outcomes (`created`/`updated`/`unchanged`/`needs_human_confirm`), rejected audit retained but retryable after txn rollback, prior versionId does not attach current B record; (3) connection-scoped `writeChain` + PolicyRepository `txDepth`/BEGIN mutex via WeakMap so two service/repository instances on same db converge.
- Evidence honesty: upgrade test injects real 038 mid-fault (UPDATE `candidate_fp` → rollback stays v37 → retry → v39); already-v38 fixture keeps legacy IFNULL unique index + NULL fp hazard proven then repaired by 039. Offline eval report retained (INCOMPLETE / missing samples).
- Gates: typecheck / lint / build / full Vitest **2190** / label browser e2e **90/90** / Neat Freak. Evidence: `docs/evidence/r3-8-policy-auto-20261102/rc3/`. Zero live crawl / paid / keys / new sources. No Slack send from agent.

## R3-8 政策库自动生成（仅离线）(2026-11-02) — RC2 after dots REQUEST CHANGES on `e3409e45`

- Slice §4.11 / R3-8 only — **not** full R3 pass. Real 200-label set / real effect&cost still unrun; R3-5 **BLOCKED**; S7 harness **NOT_RUN** (EXPECTED_SCHEMA_VERSION=39 synced only); unmerged / undeployed.
- Schema **v37** pending/audit + **v38** safe `candidate_fp` backfill before unique index + **v39** repair for already-v38 IFNULL indexes. `PolicyAutoService`: extract-v2 + `parseExtractOutput` (publisher/documentNumber/status/platform); authority entry uses parser; trust-based sourceType (no eventType→TikTok; isFirstParty≠official; expired≠repealed); `sanitizeCandidateForPersist` strips `pageParagraphs[].text` under rights; source-op idempotency by intelVersionId+contentHash (same-op replay keeps current B); nestable IMMEDIATE/SAVEPOINT + write-chain mutex; current-version fingerprint.
- GET honesty: real h3 list/detail handlers in `policies-read-http.test.ts` (paid_receipt/provider_usage flat; policy-auto invoke 0). Label e2e still stamps real Shell Link; leave-no clears `intendedHrefRef`.
- Gates: typecheck / lint / build / full Vitest 2187 / label browser e2e 90/90 / Neat Freak. Evidence: `docs/evidence/r3-8-policy-auto-20261102/rc2/`. Zero live crawl / paid / keys / new sources. No Slack send from agent.

## R3-1 §4.9 RC4 REQUEST CHANGES closeout (2026-11-02)

- Sole remaining P2 after RC3: post v35→v36 upgrade, legacy `ai_prelabel` rows still linked to NULL `run_id` analysis were returned by `LabelService.detail` and accepted by `scripts/intel-eval.ts` (contentHash-only), so old predictions and full-history receipt costs entered reports.
- Fix: shared `aiPrelabelHasSelectableRun` — every linked analysis id must exist and belong to one complete selectable `run_id` group. Detail returns `aiPrelabel: null` when not selectable (DB audit row kept). Eval CLI fail-closed skips non-selectable AI before predictions/cost aggregation (no re-enroll required). Human confirm/correct untouched.
- E2E upgrade regression: seed with AI+human → NULL `run_id` → detail/eval without and with re-enroll reject legacy prediction/costs; after new `run_id` analysis + enroll, detail/eval restore with new receipts only.
- Evidence: `.tmp/r3-1-llm-registry-20261027/r3-label-eval-rc4-20261102/`.
- Gates: typecheck/lint PASS; vitest label-service + intel-eval-readonly PASS (incl. RC4); full vitest/build recorded in evidence. Ordinary push; no Slack sent from executor.

## R3-1 §4.9 RC3 REQUEST CHANGES closeout (2026-11-02)

- Parent tip `f18ba2119049f5d4dda1986ab61e3a829e171732` (dots REQUEST CHANGES ts 1793592897.126379). Same label→eval slice; **closed RC2 items stay closed** (save txn / same-ID concurrent / operator conflict+rollback; A→B draft bind no cross-write; eval true readonly + fileMustExist). No rewrite of executed 034/035; additive schema **v36** only.
- Two fixes: (1) Analysis selection/eval identity — persistent `intel_analysis.run_id` (pipeline stamps one UUID per `runOfflineAnalyze`); `selectConsistentAnalysisRun` picks latest run_id group including failed/denied/charged steps (no latest-success-extract fallback; legacy missing run_id → complete=false); severity after extract kept in cost; per-step config fingerprint / `stepConfigsConflict` so same-config PASS+BLOCK evaluable while same-step different model/prompt still refused. Tests: old A→new BLOCK; old A→new fail; extract+dual severity fees; PASS+BLOCK evaluable. (2) SPA/Back browser proof — real Shell TanStack `Link` (`data-testid=shell-nav-*`); dirty nav must show confirm + keep URL/draft; leave-no/leave-yes to target; `history.back` via real route history must show confirm (no OR/conditional skip); product cancels POP immediately so address bar stays on `/label` while confirm is up, then leave-yes re-navigates.
- Gates: typecheck / lint / build / full Vitest **2159 PASS** / 10 skipped; label browser e2e **80/80**; Neat Freak this entry + AGENTS v36 note. S7 harness **NOT_RUN**. Unmerged / undeployed. No Slack send / no user disturb. Real 200-label set / paid re-run still not executed; R3-5 **BLOCKED**; R3-8 only after label→eval accept.
- Evidence: `.tmp/r3-1-llm-registry-20261027/r3-label-eval-rc3-20261102/`.

## R3-1 §4.9 RC2 REQUEST CHANGES closeout (2026-11-02)

- Parent tip `6eb2dc5abb85adfdf9d607a2959b8733b04b638e` (dots REQUEST CHANGES ts 1793591483.616199). Same label→eval loop; **closed RC1 items stay closed** (completed/reused projection, excerpt redaction, eval denominators/sampleVersion, per-currency cost, SQL fail≠zero, 033, offline model chain). No rewrite of executed 034/035.
- Four fixes: (1) `saveHumanDecision` BEGIN IMMEDIATE txn + unique/busy converge including operator identity; Promise.all same-id + insert/queue-fail rollback+retry tests; (2) label UI draft bound to item/version, abandonDraft on leave-yes, seed only when unbound / same-id already seeded, save blocked until `draftReady`; browser e2e strict GET notes+operator, official option `1`/`0`, real SPA leave + dirty Back, fail→retry, slow-save disable; (3) `selectConsistentAnalysisRun` for projection/analysisIds/receipts/fingerprint (latest extract + matching prefilter ≤ extract); A→B / same-extract-diff-prefilter / old-receipt isolation tests keep human; (4) `intel-eval` true readonly open (`readonly` + `fileMustExist`) with early missing-path nonzero exit — no create file/dir; schema/data hash unchanged on read.
- Gates: typecheck / lint / build / full Vitest **2155 PASS** / 10 skipped; label browser e2e **59/59**; Neat Freak this entry + AGENTS note. S7 harness **NOT_RUN**. Unmerged / undeployed. No Slack send / no user disturb. Real 200-label set / paid re-run still not executed; R3-5 **BLOCKED**; R3-8 only after label→eval accept.
- Evidence: `.tmp/r3-1-llm-registry-20261027/r3-label-eval-rc2-20261102/`.

## R3-1 §4.9 REQUEST CHANGES closeout (2026-11-02)

- Parent tip `6a8dafff8a2f39a8200fffdff023730d682370a7` (dots REQUEST CHANGES ts 1793590047.818929). Same label→eval loop; **033 mid-fail / zero-provider default path stay closed**.
- Six fixes: (1) project AI prelabel from real completed/reused `{decision,content}` / `{extract,content}`; refresh AI on re-enroll without demoting `human_confirmed`; (2) additive schema **v35** `client_request_id` real idempotency + A→B→A audit + conflict 409; (3) live rights for excerpt on all return paths — no cached-excerpt fallback; (4) SPA/`useBlocker` + beforeunload leave guard, save-in-flight / late-response draft safety; (5) eval full-target incompleteness + content-addressed `sampleVersion` + `modelPromptVersions` / mixed refuse; (6) cost from selected analysis receipts only, per-currency, SQL fail not zero; offline intel-eval read-only (no migrate / data_mode rewrite).
- Gates: typecheck / lint / build / full Vitest **2150 PASS** / 10 skipped; label browser e2e **42/42** (edit→save→GET, prev/next, leave stay/leave, Back, fail-retry, slow-save); Neat Freak this entry + AGENTS v35 note. S7 harness **NOT_RUN**. Unmerged / undeployed. No Slack send / no user disturb. Real 200-label set / paid re-run still not executed; R3-5 **BLOCKED**.
- Evidence: `.tmp/r3-1-llm-registry-20261027/r3-label-eval-rc-20261102/`.

## R3-1 §4.9 label page + offline intel-eval (2026-11-02)

- Same tip lane after limited-accept `98d28c0` (dots watermark >1793588344.661759): additive schema **v34** `intel_label_item` / `intel_label_decision`; UI `/label` + APIs under `/api/shipping/intel/labels`; `scripts/intel-eval.ts` offline (AIHOT@44578fa selection→metrics skeleton, MIT provenance); AI prelabel ≠ human; browse/save never call providers; R3-5 **BLOCKED** when shared LLM budget unconfigured.
- Opportunistic: registry mid-fail 033 after ALTER/index asserts full rollback; numbers >200 →8192 no truncate; dates reject invalid TZ (+99:99).
- Gates: `pnpm build` / `typecheck` / `lint` / full Vitest **2141 PASS** / 10 skipped; isolated label browser e2e **22/22**; Neat Freak docs sync this entry + AGENTS `/label`; S7 harness **NOT_RUN** (EXPECTED_SCHEMA_VERSION already 34). Unmerged / undeployed. No Slack send / no user disturb.
- Evidence: `.tmp/r3-1-llm-registry-20261027/r3-label-eval-20261102/`.

## R3-1 UI P2 closeout + offline payload-gate chain (2026-11-02)

- Resume same R3-1 tip `88d9ecd` (dots 1793584535): Settings UI P2 — selector/late init never clobber dirty budget draft; browser asserts enabled click + POST + status GET + selector-switch.
- Offline analyze chain: dedupe → admitModelPayload → prefilter → extract → dual severity (+ optional median); schema **v32** `intel_analysis`; reuse material auth/version, registry/paidRequest/shared budget; stop before provider on missing rights/binding/budget/version; UNKNOWN not exclusion; no double-pay; third fail ≠ forged complete.
- Gates: install/build/typecheck/lint/full Vitest 2129 PASS; isolated Settings browser 100/100 PASS; Neat Freak inventory exit 0; S7 harness **NOT_RUN** (EXPECTED_SCHEMA_VERSION bumped to 32 only). Unmerged / undeployed.
- Evidence: `.tmp/r3-1-llm-registry-20261027/resume-p2-payload-gate-20261102/`.

## 2026-10-27 — day20 events 连续性离线统计（dots 1793072775.334919）

## R3-1 billing + translation-test paid path (2026-10-27)

- REQUEST CHANGES: unpaid-only ProviderRejected; HTTP200+usage+validation fail books cost via rejectReceived; `POST /shipping/translation/test` on paidRequest+sharedBudget; wrappers reused from TranslationService; Promise.all race + unknown startup assert.
- Evidence: `.tmp/r3-1-llm-registry-20261027/request-changes-billing-test-validation/`.
- S7 / Settings UI: NOT_REQUIRED this slice.
## R3-1 shared LLM budget + translation (2026-10-27, isolation)

- Post tip `ccd32fee` (Settings UI P2 limited accept): same-currency shared atomic reserve for registry chat/embedding + translation via `paidRequest(sharedBudget)`; Search/Fetch independent (ADR-011).
- No new ledger/migration; pool limit reuses `translation.monthlyBudget` + USD (fake/isolation only). Fail-closed on missing/mismatch/zero/unconfigured budget; no FX.
- Gates: typecheck/lint PASS; targeted Vitest shared+translation/receipts/registry PASS; S7 NOT_REQUIRED (no shell/route); UI NOT_REQUIRED this slice; Neat Freak inventory exit 0. Unmerged / undeployed.
- Evidence: `.tmp/r3-1-llm-registry-20261027/shared-budget-translation/`.

- Isolation: codex/shipping-hot-r2-4-gapfill-20261025 @ worktree .tmp/worktrees/r2-4-gapfill-20261025
- **模式**：仅对现有 events.jsonl 离线统计；**不**重跑；**不**改原日志；**无**产品代码；**无**新 24h / 网络抓取 / DB 写入
- events SHA256 0983d4ec5c7aff5c4ee06484a451f3a7f820f73da8a490a902a8340866c8bfe9；n=4830；首尾 2026-10-26 10:58:16.438 Asia/Shanghai → 2026-10-27 10:58:21.391 Asia/Shanghai
- 相邻时间回退 **0**；精确重复事件对 **0**；同戳并发对 2036；最大事件间隔 **15.083 min**
- tick 代理 = job_result×95；间隔 median/max **15.03 / 15.682 min**；偏离 15min 空档（>20min 或 >1.5×median）**0**
- **overallR2Pass=false**；continuous24hAcceptance 仍 NOT_GRANTED（供独立审查，统计不自动授予）；successfulRounds=0 不作失败依据；exit=unknown 保留
- 证据：[events-continuity-stats.json](evidence/r2-day20-limited-closeout-20261027/events-continuity-stats.json) / [report](evidence/r2-day20-limited-closeout-20261027/report.md)

---
## 2026-10-27 — 限定收尾（day20 自然结束 + 人工9；dots `1793071443.735819`）

- Isolation: `codex/shipping-hot-r2-4-gapfill-20261025` @ worktree `.tmp/worktrees/r2-4-gapfill-20261025`
- **模式**：文档 + 脱敏证据封存 + 隔离分支普通 push；**无**产品代码改动；**无**新 24h / 重启 day20 / 删锁 / 触 day19；**无**重验 manual9；**无** S7；**无** merge/deploy/force；**无**生产启用
- **overallR2Pass=false**（不变；禁止伪装成 true）

### 本次限定范围结论（独立字段；≠ overallR2Pass）

1. **19 源 day20**（`day20-20261026a` / `24h-19`）运维自然结束 **ENDED_CLEAN**：start 2026-10-26 10:58:16 → end 2026-10-27 10:58:21 Asia/Shanghai；seq 1→4830 reason=`deadline`；lock 已释放；PID 已退出；exitCode=**unknown**；HTTP **488/481/7**；reservations=488；终态 **19/19 ok**；`continuous24hAcceptance` 字符串保留 **`NOT_GRANTED; clock/sleep/network gaps require independent review`**（供独立审查，不授予连续 24h 通过）
2. **人工 9** 限定能力（CN-P02 / VN-P01 / MY-P03 / MY-L01 / PH-P01 / PH-W01 / PH-W02 / XX-F01 / MY-P02）沿用既有接受；本收口**不重验**

### 原完整 R2 — 仍推迟 11 项连续验收

仅推迟 **continuous-run acceptance**；保留自动方向与已接受单次/离线证据；**不**改人工；**不**标 full R2-8 pass：

**CN-W01, CN-W02, CN-T01, VN-W01, MY-W01, XX-M01, ID-W02, XX-W01, XX-W02, XX-A01, XX-A02**

### 台账 / dirty / 计数

- 572 vs 571 = **itemsRevised=1**（seq 2318 `intel:id-w01`）；RO DB item=571 / version=572
- dirty：manifest head `e41d3145`、worktreeDirty=true（仅布尔）；19 observe codeFiles hash=HEAD → **无执行影响**；exit=unknown
- 失败 7 次均已恢复（VN-D01×6 + CN-P01×1）
- 旅程计数保持 **R2-4 32/39**、**R2-5 26/34**；numeric **3/5**（历史有限；非生产挂载）
- 证据封存：[report](evidence/r2-day20-limited-closeout-20261027/report.md) / [limited-scope-conclusion.json](evidence/r2-day20-limited-closeout-20261027/limited-scope-conclusion.json) / [reconcile-summary](evidence/r2-day20-limited-closeout-20261027/reconcile-summary.json) / [RECONCILE](evidence/r2-day20-limited-closeout-20261027/RECONCILE.md)；矩阵：[mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json)

---
## 2026-10-26 — R2 manual-9 acceptance gapfill (dots `1792999604.372009`)

- Isolation: `codex/shipping-hot-r2-4-gapfill-20261025` @ worktree `.tmp/worktrees/r2-4-gapfill-20261025`
- **product baseline (OLD, not this batch):** `f87a2626239baf049e3e0e6a9da7bd7ef4aa8c9c`
- tip before gapfill: `87002b85cdc1827a5dacee6af4ec7261e0176a7a`
- this batch tested SHA: `353886d1ff7270a6d6bff3c95ccc3c86259f6a28`
- Gaps closed: MY-L01 whole-page shared URL only; PAGASA www-only / pubfiles PDF reject; true v29→030 upgrade fixture; SHA binding
- Evidence: `docs/evidence/r2-manual-scope-gapfill-20261026/`
- day20 untouched; HTTP=0; no merge/deploy

## 2026-10-26 — 人工范围调整（用户决定；dots 1792998333.225029 + 1792998442.152949）

- **用户决定**：剩余约 8 若不能自动抓取 → 人工；同时把反复无法产出可用自动产品的源改人工。本轮确认 **9**：CN-P02 / VN-P01 / MY-P03 / MY-L01 / PH-P01 / PH-W01 / PH-W02 / XX-F01 / **MY-P02（Westports）**。
- **真接入**：复用 `manualCatalog` → `checklist` → `save`（HTTPS host allowlist + `checked_empty` + metadata-only）；migration **030** 增量种子；**不**发明第二套采集框架。XX-F01 已接线但登录/JS 可能导致人工打不开 → 诚实 **待接入（访问）**；其余 8 **已接入**。
- **MY-P02 理由**：不是“技术不能抓”——200（10/13、10/15、10/25）但 7/10 空标题、3 有效最新仍 2025-08-01；保留 R2-5 限定 PASS + R2-4 STALE。PH-W01/02 **不**改写历史“空状态可自动识别”。未因单次超时降权 PH-C01/VN-D01 等已恢复源。本轮无第 10 个额外人工。
- **调整后口径（现有证据覆盖，非新全量 PASS）**：自动分母 **30**、历史 OK **30/30**；资讯 **25/25**；数值 5 另列；历史 R2-4 **32/39**、R2-5 **26/34** 可追溯；**overallR2Pass=false**。禁止把移出自动伪装成原 34/34 PASS。
- **day20-20261026a**：PID 82336/27916/15112 **未动**；零新网络；未 merge/deploy/force/CA/生产启用。
- **全量门禁**：install/build/typecheck/lint/Vitest **PASS**（2055 passed / 9 skipped / 161 files）；S7 harness NOT_REQUIRED（无 shell/route 行为变更）。日志 .tmp/gate-manual-scope-20261026/；[gate.public.json](evidence/r2-manual-scope-20261026/gate.public.json)。
- 证据：[report](evidence/r2-manual-scope-20261026/report.md) / [scope.json](evidence/r2-manual-scope-20261026/scope.json) / [matrix](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。

## 2026-10-26 — R2 batch convergence（dots 1792994131.133459 + 1792993982.228989 + 1792994253.888519）

- **范围**：零新网络收敛一批：R2-8 coverage-diff 口径、剩余 8 可修 vs 外部缺材分类、PPA tls.connect vs secureFetch 对照、VN-P01 已存 `200.pdf` 标签身份核验（不下PDF）、day20 RO + VN-D01 自然恢复。
- **R2-8**：原合同要 P1 连续 24h；**不**强制 39 源同窗并发、**不**强制每加源全量重跑、**不**拼接 day19+day20 为连续 24h；双源提案/10s 零 HTTP 生命周期测试 **≠** 24h 通过；是否增量观察另审，本批不自开新轮。
- **剩余 8**：全部 EXTERNAL_MISSING_MATERIALS；本批 **0** 可证代码缺陷 → **无**产品代码改动。
- **PPA**：diag STRICT_TLS_OK vs 产品 UNABLE_TO_VERIFY_LEAF_SIGNATURE；有效信任来源未核实；缺产品路径证书链等证据；停止重复同一诊断。
- **VN-P01**：`200/TBHH-…` 与详情附件名文本 `200.pdf` 同页印证；未下载；日期缺口仍在；PARTIAL/PARTIAL 不变。
- **day20**：PID 82336 未动；VN-D01 于 2026-10-26 13:14:35 Asia/Shanghai `fetch_timeout` 后 13:29:50 自然 `ok_items` 恢复。
- **计数**：R2-4 **32/39**；R2-5 **26/34**；**overallR2Pass=false**；产品 SHA `f87a2626239baf049e3e0e6a9da7bd7ef4aa8c9c`；门禁 docs-only 未跑全量 gate。
- 证据：[report](evidence/r2-batch-convergence-20261026/report.md) / [r2-8-coverage-diff](evidence/r2-batch-convergence-20261026/r2-8-coverage-diff.md) / [batch-report.json](evidence/r2-batch-convergence-20261026/batch-report.json)。
## 2026-10-26 — 数值口径纠正 + R2 剩余清单盘点（dots 1792993692.018489）

- **裁定/盘点**：dots 要求纠正「数值生成 3/5 / 还缺两个生产挂载」不准确表述；只读盘点更新剩余清单（2026-10-26T05:48:12.018489Z / Asia/Shanghai 2026-10-26 13:48:12.018）。
- **数值口径**：`numericFieldsSeparate` **3/5** = **历史有限归一化字段诊断**（XX-W01/XX-A01/XX-A02），**不是**生产 attach rate。ID-W02=完整原件离线 parse（另列）；XX-W02=forecast+specifications 有限字段离线证据（另列）；均 `ProductionIntegrationRate=NOT_CLAIMED`。禁止 blanket 5/5 生产通过；禁止发明原合同外新门槛。
- **R2 剩余**：R2-4 **32/39**；R2-5 **26/34** 剩余 **8**（CN-P02/VN-P01/MY-P03/MY-L01/PH-P01/PH-W01/PH-W02/XX-F01）；R2-8 19 源 day20 运行中 **≠** 全 P1 连续验收完成；仍需既有适用集成门禁 / 独立审查 / 状态收口。不重做已接受 R2-1/2/3 与限定 6/7；Mobile/R1.5 历史/R3/go-live 范围外。
- **day20 vs 全 P1**：已覆盖 19 源（TH-W01/ID-W01/CN-T02/TH-C01/PH-C01/CN-P01/TH-C02/VN-P03/VN-T01/ID-T01/XX-K03/ID-T02/VN-D01/XX-K02/XX-K01/MY-C01/MY-T01/PH-M01/XX-M03）；公开 39 中另 20 源未进 day20。不覆盖全 P1 连续 24h、数值生产挂载、R2-5 余 8、overallR2Pass。
- **门禁**：产品代码 SHA f87a2626239baf049e3e0e6a9da7bd7ef4aa8c9c（与 tip 解耦，不作 tip 自指重绑）；**day20-20261026a（PID 82336）未动**；零新网络；**overallR2Pass=false**。证据：[remaining-inventory](evidence/r2-remaining-inventory-20261026/remaining-inventory.md) / [mapping](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。

## 2026-10-26 · CN-T01 限定 R2-5 PASS（dots 1792987108.133129）

- **裁定**：dots 接受 CN-T01 **限定** R2-5 PASS → 资讯计数 **25/34 → 26/34**（2026-10-26T03:58:28.133129Z / Asia/Shanghai 2026-10-26 11:58:28.133）。
- **范围仅**：指定未改 **20318B** 真实原件；已核的 **一条** HTTP/HTTPS 身份别名；原 **8** 项字段/入库/去重 + **真只读**重开核验。
- **不是**：放宽 HTTP 传输、生产启用、或持续运行背书；不是 blanket HTTP→HTTPS。
- **不变**：R2-4 **32/39**；数值 **3/5**；其他来源不变；**overallR2Pass=false**。
- **历史保留**：旧 7/8 PARTIAL、href-mutation 实验（NON_QUALIFYING）、先前 RW-reopen 事实（非只读证明）均保留为快照。
- **门禁绑定**产品代码 SHA f87a2626239baf049e3e0e6a9da7bd7ef4aa8c9c（非 tip 自引用连环绑定）。day20-20261026a（PID 82336）未触碰；零新网络。证据：[product-ruling](evidence/r2-cn-t01-http-https-alias-20261026/product-ruling.md) / [alias report](evidence/r2-cn-t01-http-https-alias-20261026/report.md) / [matrix](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。

## 2026-10-26 · CN-T01 exact HTTP↔HTTPS metadata alias（dots 1792984344.944339）

- **零新网络**。按 dots 对本 twin 的身份字段等价裁定落地最小默认关闭 `metadataLinkRule=mofcom_art_http_https_twin`（源作用域、metadata-only；**不是**同 allowUrlPrefixes 下的 blanket HTTP→HTTPS 升级）。
- 原 HTTP 列表 href 保持 **canonicalUrl**；已核验 HTTPS twin 仅为 alias（`entry.url`，collector 不持久化该字段）。别名在通用 URL 规范化之前、且仍须通过既有 HTTPS host/prefix/deny。
- 未改抓取白名单 / HTTP 传输放行 / 全局规范化 / TLS / SSRF / schema。标题/日期冲突合并后仍拒绝。其他 HTTP、解读链、错源/错模式、未选规则、query/hash/port/凭据/编码变体无特权。
- 原件 20318B sha `ab5e3780…515d340f` 字节未改；fromHtml→collector→隔离 SQLite→再跑→只读重开 **8/8**；二跑 0 new/0 revise；item8 保留 HTTP 身份。源日角色保持；详情页 10-26 抬头不作发布时间。
- 先前 Part B **HTML-copy href-mutation 8/8** 明确标为 **experimental / NON_QUALIFYING**。证据：[alias report](evidence/r2-cn-t01-http-https-alias-20261026/report.md) / [Part B](evidence/r2-cn-t01-item8-https-20261026/report.md)。
- **计数冻结**：R2-4 **32/39**；R2-5 **25/34**（pending review，不静默抬分）；numeric **3/5**；`overallR2Pass=false`。未合并/部署；day20 只读观察未打扰。

## 2026-10-26 — 矩阵文档一致性（dots 1792982122.073619）

- **纯文档**：统一 `lastUpdatedAt` / `lastUpdatedAtSource` 为本写语义（此前 tip e9ee10b 的 lastUpdatedAt=02:33:38.780Z，但 source 仍声称 10:31:26.773 为本写）。
- **continuous-24h**：总览由「NOT_RUN / 未启用」改为区分 —— day19 19-source observe **已尝试但不完整**（ATTEMPTED_INCOMPLETE；约 3.8h 可证事件；退出未知），**验收仍 NOT_PASSED / 未授予**；不是从未启动。
- **MY-L01**：`english_month_abbr_12h` 已于 2026-10-20 落地（3f8971e3）；**不再列待修日期语法**。当前缺口是卡片标题 **无 href**。
- **计数不变**：R2-4 **32/39**、R2-5 **25/34**、numeric **3/5**、`overallR2Pass=false`。历史快照保留。代码门禁沿用 `7a1975682078e1fb8107a7992b6a36833a293b0b`。未启动 observe、未合并/部署。
- 矩阵：[mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json) / [report.md](evidence/r2-current-source-matrix-2026-10-14/report.md)。

## 2026-10-26 — PAGASA PH-W01/PH-W02 限定产品裁定落地，公开资格 32/39

- 在零新网络前提下，按**已有官方明确空状态捕获及离线产品范围解析核验**，将 PH-W01 与 PH-W02 **各**计为**限定** R2-4 OK（`r2_4=OK`，`countedOK=true`，`scope=existing official explicit-empty captures and offline product-scoped parse verification`）。
- **依据**：两独立官方产品真实已存 explicit-empty + 严格双原件 parse replay，且 conflict/false-PASS（含 self-media residual）已关闭；**不是**仅凭 200；**不要求**捕获当时必有活动公报。
- **不是**活动公报字段、生产 ingest 启用、持续可用或 24h 通过。**显著保留**：R2-5 仍 **25/34**；数值生产分区仍 **3/5**；PPA/PH-P01 继续 BLOCKED；day19 **incomplete**；**overallR2Pass=false**；未生产启用。
- 公开资格 **30/39 → 32/39（差 0，达到 R2-4 最小 32）**。原 30/39、PARTIAL、历史 HTTP 403 及更早快照保留为**当时快照 / historical superseded**。裁定时间 `2026-10-26T02:22:19.583919Z`（`rulingMessageTs=1792981339.583919`）。证据：[product-ruling.md](evidence/r2-4-pagasa-phw-20261026/product-ruling.md) / [parsed-empty-replay.public.json](evidence/r2-4-pagasa-phw-20261026/parsed-empty-replay.public.json)；矩阵：[mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。
- 本提交**仅文档**。代码门禁沿用 `7a1975682078e1fb8107a7992b6a36833a293b0b`（不冒称重跑全量 Vitest/build）。未合并、未部署、未改 `codex/shipping-hot-r2`。

## 2026-10-26 — PAGASA PH-W01/PH-W02 P2 self-media residual（dots 1792980601.287869）

- **零新 HTTP/TLS/PDF**；复用已捕 private wire（SHA 与台账一致：`b5ecb77a40ada689...` / `8ac1546c1681d5b6...`）。
- P2：`hasResidualMeaningfulBody` 检查**当前节点自身与后代**的媒体/有义链接；空状态后直接 `img`/`iframe` 不再误判 `parsed_empty`；嵌套 media 对照 + Archive 排除不变。
- 严格双原件 `PAGASA_STRICT_PRIVATE_REPLAY=1`：**27 pass / 1 skip**；全量 Vitest **2047/7 skip**；typecheck/lint/build/git-diff-check 全 exit 0。
- 计数仍冻结 R2-4 **30/39**、R2-5 **25/34**、numeric **3/5**、`overallR2Pass=false`；`countedOK=false` 直至 dots 另裁；day19 incomplete 不变；原 observe 未触碰。
- 证据：[parsed-empty-replay.public.json](evidence/r2-4-pagasa-phw-20261026/parsed-empty-replay.public.json) / [report.md](evidence/r2-4-pagasa-phw-20261026/report.md) / [mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。

## 2026-10-26 — PAGASA PH-W01/PH-W02 P2 harden（dots 1792979708.860879）

- **零新 HTTP/TLS/PDF**：复用已存 private wire；SHA 与台账一致（`b5ecb77a40ada689...` / `8ac1546c1681d5b6...`）。
- P2-1：仅豁免**实际匹配**的空状态节点；残留 div/裸文本/嵌套/第二 h3 正文 → `active_body_conflict`；重复 product region 保守 non-empty；Archive 仍排除。
- P2-2：缺 raw 改为显式 `it.skipIf`（禁止 `expect(true)` 假 PASS）；`PAGASA_STRICT_PRIVATE_REPLAY=1` 要求双原件+台账 SHA/HTTP status，缺任一即 FAIL；不得默认 200。
- 计数仍冻结 R2-4 **30/39**、R2-5 **25/34**、numeric **3/5**、`overallR2Pass=false`；`countedOK=false` 直至 dots 裁定。day19 incomplete 不变；原 observe 未动。
- 证据：[parsed-empty-replay.public.json](evidence/r2-4-pagasa-phw-20261026/parsed-empty-replay.public.json) / [report.md](evidence/r2-4-pagasa-phw-20261026/report.md) / [mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。

## 2026-10-26 — PH-W01/PH-W02 官方页面明确空状态 parsed-empty 回放（dots 1792978528.526279）

- **零新 HTTP/TLS/PDF**：复用已存 PH-W01/PH-W02 private wire；wire SHA 与台账一致（`b5ecb77a40ada689...` / `8ac1546c1681d5b6...`）。
- 产品范围解析（**非** production collector）：`server/services/pagasa-empty-state-parse.ts` + fixtures/tests；正例 offline replay → **parsed_empty**（容器+原文引用）；负例 missing container / unknown copy / body conflict / error必须 **not_empty**。
- 用词：「法定空状态」→「官方页面明确空状态」。**不** 解读为「菲律宾无天气风险」；**不** 编造风险事件/发布时间。
- day19：**incomplete**；最后证实事件约启动后 3.8h；**退出时间/原因未知**；红行证据 [`evidence/r2-4-day19-interrupt-20261026/`](evidence/r2-4-day19-interrupt-20261026/)；原 observe 现场未动。
- **计数仍冻结** R2-4 **30/39**、R2-5 **25/34**、numeric **3/5**、`overallR2Pass=false`；PH-W01/PH-W02 `countedOK=false` 直到 dots 按既有规则裁定（上下文：explicit parsed-empty 可不要求当时必有活动公报）。
- 证据：[parsed-empty-replay.public.json](evidence/r2-4-pagasa-phw-20261026/parsed-empty-replay.public.json) / [report.md](evidence/r2-4-pagasa-phw-20261026/report.md) / [mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。

## 2026-10-25 — XX-W02 限定产品裁定落地，公开资格 30/39

- 在零新网络前提下，按已有两 TC（TC2636/TC2637）forecast+specifications 捕获及离线字段验证，将 XX-W02 计为**限定** R2-4 OK（`r2_4=OK`，`countedOK=true`，`scope=existing two-TC forecast+specifications capture and offline field verification`）。**是**已取产品的真实解析验证；**不是**生产 sync 集成或持续运行通过。
- a2e99a01 两处 P2（usable-radius / identity unknown）已关闭。**显著保留**：specifications 尚未接入生产 sync、未验证整条实时持久化/持续运行；数值生产分区仍 **3/5**；R2-5 仍 **25/34**；PH-P01/PPA 继续 BLOCKED；**overallR2Pass=false**；未生产启用。
- 公开资格 **29/39 → 30/39（差 2）**。原 29/39、forecast-only/PARTIAL 及历轮捕获结论保留为**当时快照**。裁定时间 `2026-10-25T10:08:31.869439Z`（`rulingMessageTs=1792922911.869439`）。证据：[product-ruling.md](evidence/r2-4-xxw02-windcircle-20261025/product-ruling.md) / [offline-replay.public.json](evidence/r2-4-xxw02-windcircle-20261025/offline-replay.public.json)；矩阵：[mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。
- 本提交**仅文档**。代码门禁沿用 `a2e99a01d50f21fbce87e2972eed85d6d39a7156`，不冒称重跑全量 Vitest/build。未合并、未部署、未改 `codex/shipping-hot-r2`。

## 2026-10-25 — XX-W01 列表产品裁定落地，公开资格 29/39

- 在零新网络采样前提下，按目录「当前热带气旋列表」独立产品合同，将 XX-W01 计为**限定** R2-4 OK（`r2_4=OK`，`countedOK=true`，`scope=list product only`）。**不是**整条台风同步或轨迹通过。
- 预报未取**不再**作为 XX-W01 否决条件；**保留** providerSync partial 与 trackPersistence 未验证为显著事实。XX-W02 不动；R2-5 仍 **25/34**；数值生产分区仍 **3/5**；**不能宣称 R2 完成**，未生产启用。
- 公开资格 **28/39 → 29/39（差 3）**。取样收尾的 28/39 与 PARTIAL 保留为当时快照。公开字段与裁定：[public-fields.json](evidence/r2-4-gapfill-2026-10-25/public-fields.json) / [list-product-ruling.md](evidence/r2-4-gapfill-2026-10-25/list-product-ruling.md)；矩阵：[mapping.json](evidence/r2-current-source-matrix-2026-10-14/mapping.json)。
- 本提交**仅文档**。代码门禁沿用 `4f689fd0bd557ae4f9153aeb6b8a5fbb64e81ee3` 日志，不冒称重跑全量 Vitest/build。未合并、未部署、未改 `codex/shipping-hot-r2`。

## 2026-10-25 — R2-4 四源复检取样快照（当时 28/39，XX-W01=PARTIAL）

- 独立工作树自 `e41d3145b4276a0c02aab9f00d795476aefa1608`。五源六入口共 6 次传输尝试（上限 12，无跳转跟随）；其中 PH-P01 两个入口止于 TLS、无 HTTP 响应，其余四次取得正文。MY-P02 仍 STALE（有效最新 2025-08-01）；MY-P03 原件字节未变，冲突仍拒绝入库；PH-P01 两个入口均为 TLS `UNABLE_TO_VERIFY_LEAF_SIGNATURE`，记 BLOCKED；XX-W01 列表为 HTTP 200 且严格解析 ok，但预报未取，同步仍 partial，只从 BLOCKED 改为 PARTIAL，不计 OK。备选 MY-L01 的 10 张标题卡仍无 href。
- 公开资格**当时** **28/39（差 4）**、资讯 **25/34**。R2-5 不随这次列表响应升级。该节保留为取样快照，不重写取样事实。证据：[复检报告](evidence/r2-4-gapfill-2026-10-25/report.md)。未启用来源，未合并或部署。

## 2026-10-24 — 观察执行器接入 19 源允许选择（默认关闭）

- 现有 `intel-observation` 的资格、入口 URL 和重定向边界改为现役 `PRODUCTION_ALLOW_SELECT_CATALOG_IDS` 与 `registeredIntelSources`。一次运行只放开本次显式选中的入口；CN-T01、XX-M01、MY-P03 仍拒绝。Maersk `sourceHeaderLimit` 仍只在 XX-K01。
- 子进程来源校验只读无副作用的 `server/runtime/intel-allow-select.ts`，不在应用加载前导入 registry / production。可选 `--stop-after-successful-rounds 1|2`：两轮成功或任一轮失败即停；省略时仍按原时长窗口。不新增调度器、不续跑、不清账本。
- 门禁：定向观察/生产/oneshot 测试、全量 Vitest **2012 passed / 5 skipped**、typecheck、lint、build、`git diff --check`。受控 PH-M01 两轮自然调度不在本提交内宣称。

## 2026-10-24 — DeepSeek 试点 Search 候选盘点口径修正 + PM Notice 54 单条核验

- **候选盘点**（离线元数据 + 去重）：[`docs/evidence/r2-deepseek-pilot-candidate-review-2026-10-24/README.md`](evidence/r2-deepseek-pilot-candidate-review-2026-10-24/README.md)。**18** 唯一 URL；非 MPA **7** 条（**6** 贸易媒体 + **1** 中文聚合）；六种官方详情分 **PM Notice / PM Circular / Shipping Circular**；PM Notice **107**（2026-09-08/15 维护）相对盘点日移出当前风险优先；**2021** / **nov23** 线索标待核实/可能历史。
- **PM Notice 54（RTS Link）**：对 `candidates.json` **一条精确 URL** 做只读 HTTPS 核验（**非**单次 GET 声明；物理请求次数未完整记录）；官方 **404**，**结论 C**（信息不足，未确认）；`accessedAt` **未核准**（原 11:45 估算不采信）。**不是** DeepSeek Fetch 成功。证据：[`notice-54-verification-2026-10-24/README.md`](evidence/r2-deepseek-pilot-candidate-review-2026-10-24/notice-54-verification-2026-10-24/README.md)。**不**写生产 intel、**不**增 R2 计数。
- 本片 **无**新 Search/Fetch；门禁：`pnpm lint` + `git diff --check`（文档-only，**未**重跑全量 Vitest）。

## 2026-10-24 — DeepSeek Search/Fetch 受控试点 live 收尾（默认关闭）

- **试点** `ds-pilot-2026-10-23-r1`：本机双库 live **已发生**（非 docs-only）。**Search 第 9、10 次**成功；**2** 次 Fetch（两条 MPA PMC detail URL）失败，paid **`deepseek_tools_http_404`**、**non-billable**。失败响应 **符合**官方 Fetch「未取得可用页面内容」的 404 定义；**本次记录未独立确定**具体失败原因，**不**推广为整个 Fetch 接口不可用。首轮 **8** 条 Search 仍为 **`unknown`**，ledger 保守预留合计 **≈¥0.04（40 milli）**，**不**称为已确认扣费；**未释放、未重跑**。
- **额度**：Search **10/10** 已满，**不再**调用；Fetch **2/10**、**10/50** milli-CNY，剩余额度 **不自动使用**。per-capability，非共享。
- **边界**：`need_content=true` **≠** 已取得可入库正文；`excerpt_only` **≠** 站点许可。跨两次 Search 的 URL 去重、有效候选数、逐条来源 **未核验**；不得将两次各 10 条上游结果计为 20 条独立情报。默认关闭试点 **已收尾** **≠** 生产启用 **≠** R2 整体验收通过；未启 intel 源、未 24h、未合并部署、未改 R2 28/39 / 25/34 计数。
- **证据**：[`docs/evidence/r2-deepseek-pilot-live-2026-10-24/README.md`](evidence/r2-deepseek-pilot-live-2026-10-24/README.md)；本机 `.tmp/deepseek-pilot-2026-10-23/` 账本与 JSON 交叉引用（未入库）。
- **代码（上一提交 `045467e…`）**：oneshot 脚本 + pilot `searchNeedContent`；ledger Search 键在 `searchNeedContent:true` 时可含 `need_content` 后缀（live **账本第 11 行** = Search 第 10 次，legacy query-only 键，见证据说明）。全量 Vitest **1970 passed / 4 skipped** 为该提交历史门禁，文档-only 修正 **未**重跑。

## 2026-10-23 — DeepSeek Search/Fetch 错误脱敏白名单收口（默认关闭）

- 基线 94a71bc → 本修补 tip；仍 policyVersion `ds-sf-v1.2-2026-10-23`。
- client transport/readText 不再 `instanceof` 原样透传：按固定 code 白名单重建 `OutcomeUnknown`，丢弃原 message/cause；未知码 → `request_failed` / `response_read_failed`。
- 补 typed poison（假密钥/URL/正文）→ receipt+attempt 双表负例；保留 abort / too_large / HTTP 状态语义。
- 仍默认关闭；**产品路径**未启源；**受控试点** live 见上 2026-10-24 块。日志：`.tmp/logs/deepseek-search-fetch-gapfix3-2026-10-23/`。

## 2026-10-23 — DeepSeek Search/Fetch 三缺口合并修补 v1.2（默认关闭）

- 基线 efd1e005 → 本修补 tip；policyVersion `ds-sf-v1.2-2026-10-23`。
- 三缺口：① transport/readText 未知异常统一固定码（`request_failed`/`response_read_failed` 等），receipt+attempt 不落敏感文本；② `targetReview` 必须绑定实际 `input.url`，不以其 canonical 替换请求目标；伪造/错配审核零密钥、零回执、零 HTTP；③ 入口与 dispatch 前拒绝已取消；未发送取消固定非计费，已 dispatch 才 unknown。另补默认 HTTP 适配器 ReadableStream 字节上限测试。
- 措辞：25s controller 主要约束 outbound HTTP；`secretStore.get`/DB claim 不受完整总期限约束；既有 `paidRequest` 仍是先读密钥再原子预留——不宣称端到端总期限或「先预留再读密钥」。
- 仍默认关闭；未启源、未合并部署；不联系 Guyang。R2 计数与 CN-T01/XX-M01 不变。（受控 pilot live 见 2026-10-24 块。）
- 门禁含**全量** `pnpm lint`（非仅改动文件 eslint）。日志：`.tmp/logs/deepseek-search-fetch-gapfix2-2026-10-23/`。

## 2026-10-23 — DeepSeek Search/Fetch 合同缺口修补（默认关闭）

- 基线 e11ec92 → 本修补 tip（待提交）；policyVersion ds-sf-v1.1-2026-10-23。
- 修补：URL 门禁（IPv6 括号/尾点/isBlockedAddress）、上游非空计费、无效 JSON→unknown、错误码无正文、默认时限+取消+字节上限、Fetch provenance 标签、分 capability 预算。
- 仍默认关闭；未启源、未合并部署；R2 计数不变。（受控 pilot live 见 2026-10-24 块。）
- 本地安全门禁与目标审核不声称能验证第三方实际 DNS/IP/跳转；persistence 许可不能代替目标安全审核。
- 日志：.tmp/logs/deepseek-search-fetch-gapfix-2026-10-23/。

## 2026-10-23 DeepSeek Search/Fetch 合同修正 + 默认关闭第一片（dots `1792725183.066059`）

- 方向认可基线 `a9ae16d`；同一授权内先修正方案三点，再落地默认关闭、离线可测最小接入；不另等用户批准；不联系 Guyang。
- 合同三点：①硬预算在 `paidRequest` 内原子预留（复用 BEGIN IMMEDIATE / pending / unknown；既有顺序先读 Secret 再预留；`decidePaidBudget` alone 不足）；②`third_party_markdown` 为 provenance 非 contentScope，删除 disallowed Markdown 存证例外，回执/缓存/日志无正文；③删除安全拒绝后预览绕行；Search 缓存键=规范化 query+参数+策略版本。
- 方案：[`docs/plans/r2-deepseek-search-fetch-2026-10-23.md`](plans/r2-deepseek-search-fetch-2026-10-23.md)；ADR：[`docs/adr/ADR-011-deepseek-search-fetch-intel-assist.md`](adr/ADR-011-deepseek-search-fetch-intel-assist.md)。
- 实现：`server/providers/deepseek/search-fetch-client.ts`、`server/intel/discovery/{deepseek-search-fetch-policy,candidate-trim,search-fetch-service}.ts` + 离线测试。零 schema 迁移。生产启源/R3/24h/合并部署仍未授权；**受控 pilot**（Search 第 9/10 成功、2 次 Fetch 失败、8 unknown 保留）见 2026-10-24 块。R2 28/39、25/34 与允许选择 19≠启用、CN-T01/XX-M01 不变。

## 2026-10-23 R2 生产允许选择扩展（阶段，dots 1792719565.465609）

- `server/runtime/intel-production.ts` 独立维护生产允许选择 19 个 catalogId（原 TH-W01/ID-W01 + 新 17），**不**把 registry 注册当作生产许可；按 catalogId 从 `registeredIntelSources` 查找后 `structuredClone`，再覆盖 `enabled:true` 与 `adaptive:{minMinutes:15,maxMinutes:60}`。
- 本阶段排除（非永久）：CN-T01、XX-M01；另拒 MY-P02/MY-P03、未合格/未注册及 `intel:`/`bounded:`/`the-loadstar` 形式。新增 17 源保持原 `disallowed`；原两源 `full`/`excerpt_only` 不被统一覆盖。
- 总开关默认关；空/仅逗号选择仍 `intel_source_selection_invalid`；整批失败；保留输入顺序。应用启动仍 `seeds ?? []`。未启服务、未采 live、未做 24h。R2-4 28/39、R2-5 25/34 不变。
- 证据与测试：`server/runtime/intel-production.test.ts`（disabled 路径 ownership spy 已接入 productionIntelOptions 与 bootstrap，关闭时不获取锁；XX-M03 生产链核对 UTC publishedAt / sourcePublishedAt·sourceUpdatedAt 回退 / title-only blocks；missing-config 隔离 mock；深克隆含 XX-K02 jsonList·allowedContentTypes·adaptive；BackgroundRuntime 调度零网络与生产链路隔离 SQLite）、`server/intel/sources/registry.test.ts` b 节、`maersk-mofcom.test.ts`。

## 2026-10-22 R2 XX-M01 / XX-M03 RSS 默认关闭接线（dots 1792665925.725299）

- 新增 `intel:xx-m01`、`intel:xx-m03`（既有 Feed parser，enabled:false、persistence:disallowed，与 10/15 隔离配置一致），默认关闭注册共十九个；既有 shipping feed 源 `the-loadstar` 未改、与 intel ID 分离（其 enabled=true 只说明配置存在，不证明当前实例在运行）；未来启用 `intel:xx-m01` 前须确定单一抓取责任，禁止两条链路独立抓取同一 URL。synthetic RSS（+0000）逐条核对 UTC，dateEvidence=null，sourceUpdatedAt 为 pubDate 回退值。
- 默认关闭注册 ≠ 生产启用：本轮新增 intel 来源均未启用（不泛指已有 shipping feed 或天气链路），intel 生产白名单仍仅 TH-W01/ID-W01。R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 MY-T01 / PH-M01 RSS 默认关闭接线（dots 1792665219.519459）

- 新增 `intel:my-t01`、`intel:ph-m01`（既有 Feed parser，enabled:false、persistence:disallowed，与 10/15 隔离配置一致），默认关闭注册共十七个；新编 synthetic RSS 做 Runtime→隔离 SQLite 测试，RSS 分支逐条核对 UTC，dateEvidence=null，sourceUpdatedAt 为回退 pubDate 值。
- 默认关闭注册 ≠ 生产启用：本轮新增 intel 来源均未启用，intel 生产白名单仍仅 TH-W01/ID-W01。不新增资格分子，R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 MY-C01 RSS 默认关闭接线（dots 1792664710.276179）

- 新增 RSS 关闭候选 `intel:my-c01`（既有 Feed parser，enabled:false、persistence:disallowed），接入 registry；不复用取证 ID `bounded:MY-C01`。新编 synthetic RSS 做 Runtime→隔离 SQLite 测试。三源“补原 XML 回放”建议已过时（10/15 证据已完成 26 条回放、OK/PASS）。
- 默认关闭注册共十五个（含 MY-C01）≠ 生产启用：本轮新增 intel 来源均未启用，intel 生产白名单仍仅 TH-W01/ID-W01，应用启动仍显式空 seeds。本次不新增资格分子，R2-4 28/39、R2-5 25/34 不变，未接通 live。MY-T01/PH-M01 留后续。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 CN-T01 加入默认关闭注册，不升级资格（dots 1792664101.141579 / 1792664168.380759）

- `registeredIntelSources` 新增 CN-T01（web_list，enabled:false、persistence:disallowed），默认关闭注册共十四个；`mofcomHtml` 原样移到共享 fixture。只入库两条合成 HTTPS 政策，原始 HTTP 身份与解读链接仍排除；无 header 例外；日期 day、无时区、publishedAt=null。
- CN-T01 为 R2-4 OK / R2-5 PARTIAL（7/8），注册不补足缺失身份；“默认关闭注册”不是资格声明，本轮新增 intel 来源均未启用。R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 XX-K01 加入默认关闭注册（dots 1792663523.596789）

- `registeredIntelSources` 新增 XX-K01（web_list，enabled:false、persistence:disallowed），默认关闭候选共十三个；`maerskHtml` 原样移到共享 fixture。仅 intel:xx-k01 + https://www.maersk.com/news 精确 opt-in 32768 响应头（正文 524288、10000ms、无 caPem），例外未扩大。
- CN-T01 未注册（R2-5 PARTIAL）；R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 XX-K02 加入默认关闭注册（dots 1792662529.753349 / 1792662635.586629）

- `registeredIntelSources` 新增 XX-K02（json_list，enabled:false、persistence:disallowed），默认关闭候选共十二个；新增明确标记的合成 `__NEXT_DATA__` fixture，releaseDate 保留秒精度原串、publishedAt=null；解析器、安全合同未改。
- 同时修正 VN-D01 安装记录：离线安装 exit 0，但 prepare hook setup 有报错。R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 VN-D01 加入默认关闭注册（dots 1792661910.864189）

- `registeredIntelSources` 新增 VN-D01（enabled:false、persistence:disallowed），默认关闭候选共十一个；VN-D01 合成样本逐字移到共享 fixture，原测试与负例不变。新 worktree 位于主项目 `.tmp/worktrees/r2-compat`，日志在其 `.tmp/logs/`；离线安装 exit 0，但 prepare hook setup 有报错（共享 hooks 未改）。
- 配置注册/运行接线与迁移预置 42 行目录行分开；R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 XX-K03 / ID-T02 加入默认关闭注册（dots 1792660394.720859 / 1792660460.596279）

- `registeredIntelSources` 新增 XX-K03、ID-T02（enabled:false、persistence:disallowed），默认关闭候选共十个；未新设 HTTP/重定向/许可例外。sitc_show 只是元数据身份规则，不是 HTTP 正文抓取许可；ID-T02 入口仍为 HTTPS 根路径。
- 隔离测试：副本经 Runtime→SQLite 只请求配置字面值 HTTPS 入口，metadata_only、publishedAt=null；生产拒绝、`[]` 零新增注册行、enabled=1 行回到 0 均覆盖。配置注册/运行接线与迁移预置 42 行目录行分开；R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 TH-C02 / VN-P03 / VN-T01 / ID-T01 加入默认关闭注册（dots 1792659856.878179 / 1792659922.734899）

- `registeredIntelSources` 新增四源（enabled:false、persistence:disallowed，复用候选对象），默认关闭注册候选共八个。TH-C02 `markup()` 与 VN/ID `fixtures` 逐字移到 `server/intel/sources/__fixtures__/` 共享，原测试输入与断言不变（块文本 SHA-256 前后一致）。
- 隔离测试覆盖默认不请求/不进 due、生产拒绝、`[]` 零新增注册行且迁移预置行不变、测试副本 Runtime→SQLite（metadata-only，日期证据不升级为发布时间）、enabled=1 行回到 0。配置注册/运行接线与迁移预置 42 行目录行分开；普通应用启动不自动注册。R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 PH-C01 / CN-P01 加入默认关闭注册（dots 1792659213.305219）

- `registeredIntelSources` 新增 PH-C01、CN-P01（enabled:false、persistence:disallowed，复用候选对象）；隔离测试复用 PH_SYNTHETIC/GD_SYNTHETIC 覆盖默认不请求/不进 due、生产拒绝、测试副本 Runtime→SQLite、enabled=1 行回到 0。
- 配置注册/运行接线与迁移预置的 42 行目录行分开写：后者是数据库已有目录行，本切片不改变。upsert 只在 job 实际执行且有 fetch 时发生，构造时不写库。普通应用启动仍不自动注册（runtime registry 显式 `seeds ?? []`）。R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)

## 2026-10-22 R2 CN-T02 / TH-C01 默认关闭注册（collect-job 默认接线，dots 1792657970.271849 / 1792658044.563019）

- 新增 `registeredIntelSources`（原两源不变 + CN-T02/TH-C01 enabled:false、persistence:disallowed），`createIntelCollectJob` 未传 seeds 时默认用它；显式 seeds（含 `[]`）原样优先。
- 只是 collect-job factory 的默认注册接入；普通应用启动不自动注册四源（runtime registry 仍显式 `seeds ?? []`），生产白名单、migration/manual/observation 不变。
- 隔离测试覆盖默认注册不请求、生产选择不变、`[]` 零新增注册行且迁移预置行不变、测试副本 Runtime→SQLite（metadata-only）、同 ID enabled=1 行回到 0。R2-4 28/39、R2-5 25/34 不变，未接通 live。证据：[docs/evidence/r2-registered-closed-sources-2026-10-22/README.md](evidence/r2-registered-closed-sources-2026-10-22/README.md)
## 2026-10-22 R2-7 电脑端两项补验（限定通过，dots 1792640825.474229）

- 在隔离 v2 现场按已审恢复脚本（5c484e1d…）执行一次：before、READY、startup、gui-after 全部通过；所列业务/schema/指针/计数/设置不变，只有 last_migration_at 随启动和页面 GET 前移。
- 用户做了 1280×900 截图（主审在用户会话查看，未随库）和键盘版本切换（用户自报，无录像）。
- 停止：进程已退出、4489 已释放；`shutdown-v2.json` 缺失，记为关闭事件取证不完整。
- 服务器防护未记录拦截事件；浏览器无网络记录，不声称零外联/零 POST。
- 只是 R2-7 两项电脑端的限定通过：S7、R2 整体未通过，手机端仍暂缓。证据：[docs/evidence/r2-7-desktop-closeout-2026-10-22/README.md](evidence/r2-7-desktop-closeout-2026-10-22/README.md)。

## 2026-10-22 XX-F01 第二、三次单次取样（均未取得样本）

- 第二次（10-21 17:29 UTC+8，脚本 b6249464…9c14，正文上限 512 KiB）：用户先在界面内为该主机加了精确 fake-IP 例外。DNS 1 次（5 个公网 IPv4）/ GET 1 次，`body_too_large`，没有完整响应。证据：[docs/evidence/xx-f01-oneshot-r2-2026-10-21/README.md](evidence/xx-f01-oneshot-r2-2026-10-21/README.md)。
- 第三次（10-22 09:19 UTC+8，脚本 cccb565c…4fa4，正文上限 2 MiB）：DNS 1 次（7 个公网 IPv4）/ GET 1 次，**HTTP 504**，正文为空。504 具体在哪个环节产生、原因是什么，均未确认。证据：[docs/evidence/xx-f01-oneshot-r3-2026-10-22/README.md](evidence/xx-f01-oneshot-r3-2026-10-22/README.md)。
- 两次都只运行了一次，没有重试；exit 0 只是正常记录。**XX-F01 仍未取得政策样本**，资格判断与 28/39、25/34 不变。
- 第一次的 `blocked_address` 见下方 10-21 记录。10-21 16:01 的 DNS-only 诊断返回的是配置的 fake-IP 网段地址；14:40 那次返回的地址没有留存，无法证明两者对应。

## 2026-10-21 XX-F01 单次授权取样尝试（未成功，已收口）

- 用户 14:39（UTC+8）派发，dots 准备审核通过（1792564287.178719）。一次性脚本 SHA256 b6249464…9c14 只运行了一次。
- 结果：DNS 1 次 / GET 0 次，`blocked_address`（DNS 结果未通过公网地址校验）。无响应、无原文，未重试。exit 0 不表示取样成功。
- 代理/fake-IP 只是未验证假设，不归因到站点。这次尝试不是源站失败，也不是接入通过；matrix 资格判断与 28/39、25/34 不变。
- 证据：[docs/evidence/xx-f01-oneshot-2026-10-21/README.md](evidence/xx-f01-oneshot-2026-10-21/README.md)（脱敏账本副本）。

## 当前：文档与证据收尾（2026-10-21，dots 1792556271.212689）

- 启动竞态 P2 已由 dots 关闭（160c67a/00e97518）。本节只收尾文档和证据，没有新开发，也没有发请求。
- 以远端 `00e97518` 为基线逐项对照原工作区。已推送的三个切片没有重复提交，也没有用旧文件覆盖。
- 本次提交：
  - 来源矩阵 mapping/report：CN-T01、ID-W02、XX-K01，累计 28/39、25/34。
  - catalog、handoff、final-reuse-audit：现行口径与交付指针。
  - `r2-closeout-offline-2026-10-20`：作为历史快照随库，并加了历史本地证据说明。
  - 原工作区的 status 历史记录，以及 `.gitignore` 的 `.pnpm-store/`。
- 所有相对链接都可读。文中的 `.tmp/…`、`D:\…`、私有原存档、隔离 DB 是历史本地证据，不随库交付。
- S7 未通过。R2 总体未通过：R2-4 28/39 差 4，R2-5 25/34 余 9。正预算实网、24h、R3 未运行；手机端暂缓。

## 2026-10-21 切片3补修：观察 worker 启动时序竞态（离线）

- 按 dots 1792555459.663299 与更正 1792555472.118219：`scripts/r2-intel-observe-worker.ts` 在首次异步业务导入前同步安装并锁存 stop/disconnect/SIGINT/SIGTERM。逻辑在新文件 `scripts/r2-intel-observe-worker-startup.ts`，代码身份已列入该文件。
- 有 IPC 通道时，立即检查 `process.connected`；导入屏障释放后再检查一次。已中止的信号贯穿到 `startIntelObservation`，沿用其既有的 operator_stop 收尾：只读重开、释放所有权、写 result.json。
- 测试 `scripts/r2-intel-observe-worker-startup.test.ts` 确定性、离线：
  - 主要回归：导入屏障期间父进程断连。
  - 屏障期间 connected=false 但没有事件。
  - 启动时已断连。
  - 早期 stop（屏障前/屏障中，仅作兼容性测试）。
  - 正常启动与运行期 stop/断连不回退。
- 以上中止场景都没有 DNS/HTTP、没有 source_run，锁已释放。
- DNS 无法取消导致 drain 等待仍按历史限制口径；不删锁，不强杀。未运行实网，R2 总体仍未通过。

## 2026-10-21 切片3：观察工具 + BMKG(ID-W02) 候选（离线）

- 按 dots 裁定（1792554503.258689）最小修复：win32 `windowsInjected` 加小写 `logonserver`。保证表述为“隔离后业务阶段不可见”（Node v24.15.0 / libuv 1.51.0），不是“从未收到”。
- 未扩大其它白名单，也未放宽拒绝条件。修复前失败与修复后通过的记录见 `docs/evidence/r2-observation-logonserver-2026-10-21/`。
- 本切片未对 live 网络运行观察工具，未启动 24h/R3，也未调用模型或付费服务。R2 总体仍未通过。
- mapping.json、source-matrix、intel-source-catalog、handoff、final-reuse-audit 以及 r2-closeout-offline（与 MY-L01/manual 混合）仍留在原工作区，未纳入本切片。

## 当前：人工录入/剪藏切片已单独提交（2026-10-21）

本次提交只含人工录入/剪藏这一切片，从原工作区按文件原样复制到隔离 worktree，基于切片 1 的 `1b68adcd5ebe33bc4ed655c894f8830fec7f3138` 生成：
- 代码：`src/components/shipping/manual-intel.tsx`（三处 invalidateQueries 显式 throwOnError，单独提示读取刷新失败）；`server/intel/manual-checklist.ts`（MANUAL-CLIP 说明改为保留原始出处、本地私人资料，无需填写权利声明，不代表官方确认）；`scripts/s7-local-seed.ts` 的 `--manual-only` 及其 CLI 测试；`scripts/e2e-s7-integrated.mjs` 的增量；`scripts/tsx-alias-loader.mjs` 只在候选路径是文件时才解析（s7-local-seed 的 CLI 测试必需，否则 `#/intel/sources` 会被当成目录解析失败；观察工具也用到这个修复）。
- 测试：`test/manual-intel.test.ts`、`scripts/s7-local-seed.test.ts`。
- 证据：s7-manual-preparation、manual-query-refresh-p2、manual-gui-launch、manual-gui-limited、manual-read-recovery、manual-desktop-resume、clip-copy-clash 这些目录。只含摘要、读回计数、hash 和 diff，没有原始响应全文、临时数据库或凭据；隔离数据库只在 ignored `.tmp`。

验收口径不变：人工核心流程（错误日期拒收、创建、去重、A→B 修订、旧 A 保留、刷新保留、CN-P05 仅查看记录）已验证，*不等于整个 S7 PASS*。电脑端 1280 宽布局和键盘操作未验证；手机端为用户暂缓，不算通过。R2-7 GUI/S7 仍未通过，R2 整体未通过。

不在本切片：观察工具与 BMKG（`observation_child_environment_invalid` 测试失败未查清）、r2-closeout-offline（MY-L01 回放与人工交互验收混在同一目录）、逐源矩阵和目录说明的修改。clip-copy-clash/summary.json 引用了尚未入库的本地证据目录，这些链接目前只在本机有效。

## 当前：Maersk/商务部及日期切片已单独提交（2026-10-21）

本次提交只含 Maersk（XX-K01）/商务部（CN-T01）及日期这一切片，从原工作区按文件原样复制到隔离 worktree，基于 `40629587e22d8932df105962ec214530e4054414` 生成：
- 代码：`article-fetch-security.ts` 新增显式 `SourceHeaderLimitConfig`，只允许 intel:xx-k01 ＋ 精确 `https://www.maersk.com/news` ＋ 32768 字节；collector 和 seed 类型透传；web_list 新增 `english_month_abbr_day`（Maersk 卡片显示日，role unknown、时区 missing）和 `english_month_abbr_12h`（MY-L01 卡片本地时间，无 offset）；`html-index-candidates.ts` 新增 XX-K01、CN-T01 两个默认关闭（enabled=false、persistence=disallowed）的 metadata 候选。
- 测试：maersk-mofcom、web-list-english-12h、article-fetch-header-limit，以及 article-fetch-transport、html-index-candidates 的增量。
- 证据：三 URL 诊断、Maersk header-limit／32KiB 单次 GET、三 URL 保存后验证、CN-T01 HTTPS／应用核对、MOFCOM host 追加、Maersk/MOFCOM 离线适配和限定资格这些目录。只含摘要、字段审计、hash 和 diff，没有原始响应全文、临时数据库或凭据。

资格口径（限定）：XX-K01 OK/PASS（限定），CN-T01 OK/PARTIAL（限定）。累计 28/39（至少 32，差 4）、资讯 25/34 是*本地已审结果*。逐源矩阵 `mapping.json`、累计报告和目录说明的对应修改与 ID-W02（BMKG 实现仍留本地）及其他切片混在一起，本次没有提交，仍保留在原工作区。部分随附证据（如 qualification/remaining-r2.md、cn-t01-https/summary.json）引用了尚未入库的本地证据目录，这些链接目前只在本机有效。

不在本切片：观察工具与 BMKG（`observation_child_environment_invalid` 测试失败未查清）、人工录入/剪藏、MY-L01 回放证据（r2-closeout-offline，与人工交互验收混在同一目录）。来源均默认关闭；没有实网请求或生产启用。R2 整体未通过。

## 当前：4489已按授权恢复，手机端暂缓，只补电脑端布局与键盘（2026-10-21 02:16 UTC）

父会话解除上一回合仅只读不得重启限制；先确认未恢复/旧PID已退出、同库hash未变，再按原已审方式恢复同一127.0.0.1:4489与隔离DB，无seed/清空/业务POST。31个源码SHA一致，GET页面/shipping/runtime/manual/TH与CN列表/详情均200，新PID37780/session27371，未配置后台持久化或开机启动。库仍TH1材料/2版本/4审计＋CN1查看/0材料，恢复前后计数一致、原manifest和数据库身份不变；42源全disabled、Runtime false、模型off/预算0、Provider/同步/翻译/intel执行均0，无出站/5173/生产库或Git发布操作。[恢复证据与停止标识](evidence/r2-manual-desktop-resume-2026-10-21/ready.json)。

用户2026-10-21 02:14 UTC明确手机端先不做：360验收为用户暂缓，不算通过、不阻止约定电脑端范围收尾。[有限GUI与剩余清单](evidence/r2-manual-gui-limited-2026-10-21/acceptance.md)仅剩电脑端1280 CSS宽布局截图及真实Tab/ShiftTab/方向键版本选择；创建/重复/修订/旧版/TH和CN刷新已确认，不重复写入。S7整体仍不写PASS，来源资格28/39、25/34及24h/R3不升级；下方服务不可用是此前时点。

## 当前：GUI有限证据补齐CN刷新，4489断线后不可用，宽度/键盘仍待（2026-10-21）

父会话亲审截图确认TH-W01 revised B(01:53:43.282Z)、重复B unchanged(02:01:32.014Z)、可选旧A及F5后两版本仍在；补充截图Sentinel_462c584618e48191a908175bf0721678确认CN-P05刷新后02:04:53.275Z查看时间仍保留。无选源时全局列表的TH材料不是CN材料，不要求重复写入。02:06本机只读核对：TH1材料/2版本/4审计、CN仅1查看/无材料，发布时间均null；42源全disabled、Runtime false、模型off/预算0、usage/runtime/sync/cache/intel执行计数0，GET均200。

02:09执行器offline、父于02:10确认重连；02:11GET为ECONNREFUSED，已知PID73356为ESRCH，无退出日志，终止机制未知。DB文件hash仍与02:06读回完全相同；本轮只读/不得重启，未恢复服务，未POST/seed/改代码/操作浏览器或5173。[有限证据与当前阻塞](evidence/r2-manual-gui-limited-2026-10-21/readback.json) / [剩余清单](evidence/r2-manual-gui-limited-2026-10-21/acceptance.md)。已完成保存/重复/修订/旧版及TH/CN刷新不重做；仅剩明确1280/360宽度及真实键盘操作，需4489恢复后再补。S7整体不写PASS，来源28/39、25/34及24h/R3不升级。

## 当前：4489人工测试页读取失败已恢复，原A版记录保留（2026-10-21 01:32 UTC）

只读核验昨日session88802已不存在、已知PID62716为ESRCH，4489所有GET为ECONNREFUSED；服务退出是当前读取失败直接原因，无退出日志，具体终止机制未知。按已有授权同一构建/31源码SHA、同一隔离cwd/DB恢复127.0.0.1:4489，新PID73356/session92781。页面及shipping/runtime/manual/list/detail均200；原1材料/1版本（A）/2审计created→unchanged前后不变，无B版，不替用户计修订验收。42源全disabled、Runtime false、Translation off/预算0、usage/runtime/sync/cache均0；无POST/出站/浏览器/5173/生产库操作，未seed/清理；正常初始化只更新last_migration_at。原manifest不变。[恢复证据与停服标识](evidence/r2-manual-read-recovery-2026-10-21/recovered.json)。用户可刷新、重选TH-W01打开原A版后继续，GUI/S7仍待验收；无代码/构建/提交推送部署或范围升级。

## 当前：隔离人工GUI测试页已启动，等待用户五步操作（2026-10-20 09:42 UTC）

父会话确认P2独立复审关闭、其余S7离线准备有限认可，用户批准本机测试页。最新31个覆盖源码SHA与根工作区一致并重新build退出0；从既有隔离manual-ready cwd启动，仅127.0.0.1:4489/feed。只读页面/脚本/API均200，Runtime running=false、42源全disabled、Translation off/预算0，启动前后业务/审计/usage/runtime/cache均0；未提交人工POST。启动正常更新last_migration_at与SQLite文件hash，schema29/数据库身份/空业务及原manifest保留，未seed或清理。进程限定环境无凭据/.env、进程内出站阻断，无浏览器操作或5173/生产库/网络变更。[启动与构建/计数证据](evidence/r2-manual-gui-launch-2026-10-20/ready.json)。GUI仍NOT_RUN，S7整体未验收，来源28/39、25/34及24h/R3状态不变。下方“未启动”属于此前执行快照。

## 当前：人工录入刷新错误传播P2已修复，本地通过、待独立审查（2026-10-20）

主会话复核确认前一轮弱mock测试不足：安装版React Query 5.90.21/query-core 5.90.20默认吞掉refetch异常，旧“刷新失败提示已验证”不能成立。本次三处invalidateQueries显式传{throwOnError:true}，保留保存确认、真正POST失败的输入/同ID重试及finally释放busy；提示统称读取刷新失败。

新增真实QueryClient＋活跃QueryObserver＋实际queryFn回归，修前51项中恰有清单/列表/详情三个提示失败，修后51全过；事务失败和提交后丢响应仍同ID收敛到一版本/一审计。全新隔离clone正常frozen offline安装含scripts，build/typecheck/lint均0，全量1794通过＋3既有Windows跳过/147文件；不是DOM/Chrome证据。[仅本P2完整diff及SHA](evidence/r2-manual-query-refresh-p2-2026-10-20/product-files.json) / [RED/GREEN](evidence/r2-manual-query-refresh-p2-2026-10-20/gate-evidence.json) / [报告与限界](evidence/r2-manual-query-refresh-p2-2026-10-20/report.md) / [真实Neat Freak](evidence/r2-manual-query-refresh-p2-2026-10-20/closeout.md)。旧S7快照保留，此条纠正其提示分支验证口径；S7整体/GUI仍待父审，不升级。无应用服务/浏览器/实网/生产DB/网络或Git发布操作；来源28/39、25/34及旧准备环境保持。

## 当前：R2-7离线人工准备与逻辑补缺完成，真实GUI仍NOT_RUN（2026-10-20）

普通手工页新增7个真实事件/query回调接manual/读取DTO/native SQLite用例：清单、保存/重复/修订/旧版、状态重置后读回、切源/无新内容、未知响应同ID重试/事务失败/编辑换ID、busy及非法日期；不冒充DOM、Chrome刷新或布局证据。回归发现并修复保存已确认但列表刷新失败误报未知保存，现保留确认并单独提示刷新失败，真正POST未知仍保留输入/ID。

既有S7 seed新增--manual-only，在新.tmp目录准备schema29/空业务与审计/usage/runtime/cache为0、源disabled、翻译off预算0及无Secret的合成数据/manifest，不另建harness；修正既有schema27常量及越界/覆盖flag，补5个真实CLI用例并保留原默认夹具。新隔离副本正常frozen offline安装含scripts、build/typecheck/lint全0，定向51、全量1789通过＋3既有Windows跳过/147文件；仅一次全量，类型/格式和import.meta导入失败日志保留。

[五步中文清单与启动方案](evidence/r2-s7-manual-preparation-2026-10-20/manual-checklist.md) / [准备结果](evidence/r2-s7-manual-preparation-2026-10-20/prepared-environment.json) / [完整增量及hash](evidence/r2-s7-manual-preparation-2026-10-20/product-files.json) / [覆盖/限界](evidence/r2-s7-manual-preparation-2026-10-20/coverage.md) / [报告](evidence/r2-s7-manual-preparation-2026-10-20/report.md) / [Neat Freak](evidence/r2-s7-manual-preparation-2026-10-20/closeout.md)。父审待定；应用验收服务与Chrome未启动，4489仅未探测计划，现用服务/插件未切换；360/1280/键盘与实际五步点击仍NOT_RUN。继承forum clip/已认可HTTPS保存，不重测；自建CDP拒绝不重试。来源28/39、25/34不变，R2整体未过，24h/R3未开；无实网/保留DB操作、提交推送部署或清理。

## 当前：Maersk/CN-T01限定资格已获独立审查并应用，28/39、25/34（2026-10-20）

父会话完整读取三段七文件代码及逐项补证后批准精确应用：XX-K01有限R2-4 OK/R2-5 PASS；CN-T01有限OK/PARTIAL。仅改matrix两行及对应汇总，39条其他源与countingRules原文逐字节不变；当前公开28/39（最低32，差4），资讯25/34（余9）。Maersk仅单次历史32KiB响应＋18原项完整离线回放；CN同产品HTTPS单次历史200＋8原项/7接纳，原HTTP项不改写，存储role键缺省非publication；均day、无timezone/instant、metadata-only、默认关闭，不扩大持续或生产声明。数值仍分历史3项有限诊断＋新增1项完整原件离线解析，不写4/5生产接入。

[限定认可](evidence/r2-maersk-mofcom-qualification-2026-10-20/acceptance.json) / [剩余R2与下一最小动作](evidence/r2-maersk-mofcom-qualification-2026-10-20/remaining-r2.md) / [核对与Neat Freak](evidence/r2-maersk-mofcom-qualification-2026-10-20/summary.json)。R2-4/5仍FAIL，R2-7 GUI/S7仍BLOCKED、R2-8 NOT_RUN、R3暂停；不重开R2-6限定PASS或历史回放1/10。此轮仅资格/证据文档，沿用1777＋3跳过等既有执行证据且父未重跑，无源码/实网/试跑/服务启用/提交推送部署。下方26/39、24/34与待审建议是此轮之前历史，最新以本条及当前matrix为准。

## 当前：Maersk与CN-T01离线最小适配完成，资格建议待父审（2026-10-20）

马士基新增显式d Mon YYYY严格公历day规则、unknown role/rawDate/localDate，时区missing、offset/发布时间null；默认关闭metadata候选经现有collector转交已审固定exact intel:xx-k01＋https://www.maersk.com/news＋32768 opt-in，原secureFetch及生产选源名单不改。完整46251B原件18/18与独立节点0差异，真实collector写入隔离SQLite18版本/title blocks，重复新增0/修订0，关闭重开逐项一致。

商务部完整20318B“最新政策”8项均有标题/原URL/自身日；7条相对HTTPS身份按现有规则解析/入库/重复/重开通过，1条原HTTP政策及解释链接排除，不补造HTTPS或扩大SITC例外。日期2026-10-09至10-19，role/时区/发布时间未知；保留目录原HTTP及同path已验证HTTPS证据。两个候选均false/disallowed，未加入active seeds或production IDs，无schema或新调度/库。

正常frozen offline安装含scripts、build/typecheck/lint与全量1777通过＋3既有Windows跳过（146文件），定向226/真实原件独立回放2通过。失败日志保留；网络为固定样本模拟，原生HTTP/系统DNS调用0、usage0，无实网请求或PPA/CA/TLS/Clash/服务操作。[报告](evidence/r2-maersk-mofcom-offline-2026-10-20/report.md) / [完整增量与文件hash](evidence/r2-maersk-mofcom-offline-2026-10-20/product-files.json) / [门禁](evidence/r2-maersk-mofcom-offline-2026-10-20/gate-evidence.json) / [proposed mapping](evidence/r2-maersk-mofcom-offline-2026-10-20/proposed-mapping.json) / [Neat Freak](evidence/r2-maersk-mofcom-offline-2026-10-20/closeout.md)。实际matrix不改，仍26/39、24/34；建议Maersk有限OK/PASS、CN有限OK/PARTIAL待父审，R2整体未过。GUI/S7/24h未验收、R3暂停；无生产启用、Git发布或清理。下方日期grammar/collector尚未实现与CN仅访问记录为此轮之前历史。

## 当前：保存应用后三URL验证完成，商务部200、PPA严格TLS失败（2026-10-20）

依据已确认的29项生成配置执行精确三URL各一次，07:51:35.830Z—07:51:37.012Z：商务部zcfb/index.html返回200/text-html/20318字节，原件仅ignored私有目录；PPA helpdesk与port-news均UNABLE_TO_VERIFY_LEAF_SIGNATURE，TLS阶段结束，无HTTP响应/body。DNS3/transport3/请求预算3，三次均公网地址，0重试/跳转跟随/详情/附件；10秒512KiB、原DNS全地址校验/pinning/TLS保持，不改CA/网络。未重读受拒进程数据；运行核心路径不另设为本轮门禁。无Maersk请求。

[准确账本](evidence/r2-three-url-after-save-2026-10-20/request-ledger.json) / [报告](evidence/r2-three-url-after-save-2026-10-20/report.md) / [summary](evidence/r2-three-url-after-save-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-three-url-after-save-2026-10-20/closeout.md)。200仅为一次访问证据，CN-T01字段/日期未验；PPA两个入口仍同一PH-P01。来源matrix/目录及26/39、24/34不变；Maersk日期/collector留下一轮。本轮无产品/配置实现、DB/Secret/服务/插件变更、生产启用/24h/R3或Git发布操作。下方等待截图/请求0及最小后续读取运行路径，是本轮之前状态；本条为最新访问结果。

## 补充当前：Clash生成文件已含两域名，运行核心路径读取受拒（2026-10-20）

Maersk一次GET与离线核查完成后，按父已读用户截图新增授权作最小只读诊断，无重发请求。Clash Verge注册与exe版本均2.5.8；选中脚本shf0fNvLCn9b.js保留原27及PPA/MOFCOM各1。应用数据目录clash-verge.yaml于07:32:13.019Z写入，现在filter29项、两域名各1、原27完整；已取代07:06缺项快照。enable_dns_settings=false，独立dns_config.yaml的10项filter与生成DNS不同，故当前不支持应用DNS覆写覆盖判断；选中源DNS为fake-ip，当前输出也不支持脚本条件未命中。

[只读结论](evidence/r2-maersk-32k-live-2026-10-20/clash-readonly-report.md) / [仅相关字段](evidence/r2-maersk-32k-live-2026-10-20/clash-dns-readonly.json)。WMI进程元数据/-f/-d读取被系统拒绝，未重试；运行核心实际路径/加载时间仍pending，不以磁盘文件冒充运行态。未发现其他顶层YAML生成候选，当前没有进一步改配置的依据；最小后续是获准的运行配置路径只读凭证。没有配置改写/重载/清缓存/TUN/DNS替换或PPA/MOFCOM请求。下方等待截图或生成缺项为之前检查时状态；Maersk单次请求与字段结论仍见下方本轮记录。

## 当前：Maersk固定32KiB一次真实GET200，18项字段存在、日期适配待审（2026-10-20）

父已独立只读审查三份完整diff、无P1/P2；既有92定向/1727通过＋3跳过仍为执行者证据，父未重跑。本轮请求前后交付SHA一致，未改产品源码。仅对https://www.maersk.com/news显式intel:xx-k01/32768执行一次原安全GET：2026-10-20T07:28:29.935Z开始，07:28:30.700Z接收、30.739Z结束；系统DNS1/GET1，200/text-html/46251字节、raw exit0；10秒512KiB、0跳/重试/详情/附件。参数32768实际转交，Node全局默认仍16384；实际header总字节未测，完整header/cookie/token/rawPacket未存。

真实初始HTML为News & Advisories/Latest news，18条=Latest news12＋Advisories3＋Rate announcements3、18唯一URL、18标题/自身可见日期，缺字段/冲突0，不是纯JS壳。显示日范围2026-09-28至10-20，全2026；仅day，角色为未标注卡片显示日，时区/发布时间instant未知，不来自URL/页脚/抓取时间。现有fromHtml完整原件离线探针18条title/link/rawDate与独立核查0差异，但日期18项均unsupported_format；探针1项通过只证明抽取和缺口如实保留，不是R2字段PASS。下一建议仅补显式d Mon YYYY规则、默认关闭同页配置及固定opt-in在既有collector的转交，本轮未实现。

[本轮报告](evidence/r2-maersk-32k-live-2026-10-20/report.md) / [单次账本](evidence/r2-maersk-32k-live-2026-10-20/request-ledger.json) / [逐项字段](evidence/r2-maersk-32k-live-2026-10-20/field-audit.json) / [现有parser结果](evidence/r2-maersk-32k-live-2026-10-20/parser-probe.json) / [summary](evidence/r2-maersk-32k-live-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-maersk-32k-live-2026-10-20/closeout.md)。原件仅既有ignored私有样本目录，机器矩阵/目录及26/39、24/34、数字两类型证据保持；不因200自动改判。PPA/MOFCOM等用户截图，本轮没有配置核对或请求。无试跑/24h/R3、生产启用、DB/Secret/服务/插件切换、提交推送/PR/merge/deploy或删除。下方真实Maersk未请求说法为前轮历史，本条仅证明一次有界响应，不代表持续可用。

## 当前：Maersk精确URL32KiB opt-in离线完成，生成配置差异阻止三URL验证（2026-10-20）

已按用户批准实现现有secureFetch的显式SourceHeaderLimitConfig：仅intel:xx-k01＋精确https://www.maersk.com/news＋32768字节，默认不传/不启用、其他来源保留Node原默认。非法配置或来源/URL不匹配在DNS前拒绝；配置快照、每跳精确重核，不同跳转目标不继承预算，transport另拒绝其他显式数值。DNS全地址/pinning、TLS、超时/取消、正文/Content-Type/跳转规则保持；无来源配置/Settings/Runtime激活或全局Node/环境参数。

真实Node parser合成loopback测试：默认16384拒绝20KiB header值，精确32KiB opt-in接受同一20KiB值，40KiB继续HPE_HEADER_OVERFLOW；另一来源默认、512KiB body、timeout、abort、配置隔离/跳转/安全回归均通过。TLS选项另用既有Node边界mock验证，不冒称真实TLS。新隔离副本正常frozen offline install含scripts，build/typecheck/lint/定向92/全量1727通过＋3既有跳过，六命令raw exit0。

用户报告手动应用完成后，07:06:20.811Z只读检查：脚本29项完整且PPA/MOFCOM/BMKG各1，磁盘生成PPA0/MOFCOM0/BMKG1。因此按前置条件停止post-apply三URL验证，外网DNS/HTTP0，不再次轮询或自行应用/重载。该结论是当次磁盘检查，不推断用户未操作或运行内核状态。Maersk真实GET仍NOT_RUN，待代码审查；真实头大小/32KiB能否容纳/反爬或CA均未新增结论。

[实现报告](evidence/r2-maersk-header-limit-2026-10-20/report.md) / [原生parser证据](evidence/r2-maersk-header-limit-2026-10-20/native-parser-evidence.json) / [配置必要字段](evidence/r2-maersk-header-limit-2026-10-20/configuration-apply-check.json) / [完整产品diff](evidence/r2-maersk-header-limit-2026-10-20/product.diff) / [门禁/指纹summary](evidence/r2-maersk-header-limit-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-maersk-header-limit-2026-10-20/closeout.md)。公共26/39、资讯24/34、历史3项有限数字诊断＋新增1项完整原件离线解析保持。原未提交改动/保护库/Secret/服务/插件保留；无提交推送、试跑/24h/R3或清理。下方诊断/无新能力说法为前轮历史，现役实现以本条为准。

## 当前：三URL有界诊断止步，Maersk响应头溢出、PPA地址拒绝（2026-10-20）

本轮先核对本地已有证据与前轮任务退出，再仅诊断已批准目录URL；未见这三URL已测403/401、浏览器安全警告或足够原件。Maersk前轮generic fetch_failed，本次系统DNS1/GET尝试1，真实底层HPE_HEADER_OVERFLOW（Parse Error: Header overflow），定位HTTP响应头解析阶段，无完整HTTP状态/HTML；不归因反爬或CA，也未提高header限制/更换transport。PPA helpdesk系统DNS1返回198.18.0.79，原安全链blocked_address，HTTP0且未到TLS；port-news同host据刚取得的地址安全拒绝停止，DNS0/HTTP0，明确未请求，不声称其页面返回错误。总DNS2/GET尝试1、0重试/跟随/详情/图片/分页/登录，无成功HTML或适配候选。

[逐目标报告](evidence/r2-three-url-diagnostic-2026-10-20/report.md) / [诊断原字段与限定分类](evidence/r2-three-url-diagnostic-2026-10-20/diagnostics.json) / [账本](evidence/r2-three-url-diagnostic-2026-10-20/request-ledger.json) / [前置归档核对](evidence/r2-three-url-diagnostic-2026-10-20/preflight.json) / [summary](evidence/r2-three-url-diagnostic-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-three-url-diagnostic-2026-10-20/closeout.md)。权威矩阵/目录和26/39、24/34、数字类型分列不改；PH-P01两产品仍一行，单产品诊断不算通过。没有生产源码/测试变化，产品门禁不重跑；当前不改抓取器、CA、代理、DNS/网络、安全规则、schema或来源开关。CN-T01未轮询，无浏览器探测、服务/插件切换、24h/R3、提交推送/PR/merge/deploy或清理。

## 当前：ID-W02限定OK已落地，VN-P01单HTML详情无自身日期（2026-10-20）

父独立静态源码审查BMKG纯parser无P2阻断，限定认可归档XJ001真实产品及完整原件离线解析/归一化/字段验证；前轮30定向、1688通过/3跳过、41点零差异是执行者证据，父未重跑。本轮仅资格/证据文档，无产品增量或重复门禁。权威matrix仅ID-W02由NOT_RUN改限定OK，累计26/39、至少32还差6；资讯24/34不变。数值分列历史3项有限诊断＋新增1项完整原件离线解析（分母5），不称4/5生产接入。其他40来源条目、countingRules、默认开关保持，不加先入库/注册Provider或七日逐小时门槛。

VN-P01完整已存10行中第一条200/TBHH-CHHĐTVN原href已证，无同URL请求/详情归档后，按另批上限只执行一次HTTPS HTML GET：2026-10-20T04:08:23.785Z，200/45326字节，系统DNS1/GET1、raw exit0、0重试/跟随/PDF/图片/分页/其他详情。标题及canonical与原行匹配；submitted为空，无日期属性/meta/JSON-LD，唯一29/12/2003属公共许可证页脚而排除。发布/更新时间、角色、精度、时区/instant保持未知；该源PARTIAL/PARTIAL不变，不推广其余9条、不写VN适配。

[本轮报告](evidence/r2-id-w02-qualification-vnp01-2026-10-20/report.md) / [资格认可](evidence/r2-id-w02-qualification-vnp01-2026-10-20/qualification-acceptance.json) / [现役剩余13项与10字段缺口](evidence/r2-id-w02-qualification-vnp01-2026-10-20/remaining-matrix.md) / [VN选择及归档核对](evidence/r2-id-w02-qualification-vnp01-2026-10-20/vn-p01-selection.json) / [日期审计](evidence/r2-id-w02-qualification-vnp01-2026-10-20/vn-p01-date-audit.json) / [请求账本](evidence/r2-id-w02-qualification-vnp01-2026-10-20/request-ledger.json) / [summary](evidence/r2-id-w02-qualification-vnp01-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-id-w02-qualification-vnp01-2026-10-20/closeout.md)。原件仅ignored.tmp，旧proposal/历史证据不重写。未启用来源/入库/切换服务插件，CN-T01未轮询，无浏览器探测、24h/R3、提交推送或部署；原工作区保留。下方待父审/25项等为前轮历史状态，以本条现役资格为准。

## 当前：ID-W02纯离线解析与完整41点原件回放完成，资格建议待父审（2026-10-20）

本轮仅新增`server/services/bmkg-port-forecast.ts`及测试：保留来源/原始UTC/issued/valid range、60/180分钟分组及missing/null/value，严格身份、日期、顺序/重复/跨组冲突和数值语义；原值与四项单位投影分离，无插值、时效推断或网络/DB/Provider激活。完整私有原件41点通过实际parser；328数值原值、164文本、164投影、41时间对照一致，差异0，实际缺失/null/拒收0；受控未知和拒收独立验证。

新本地隔离副本正常frozen offline install（含scripts），build/typecheck/lint/定向30项/全量1688通过＋3项既有Windows skip，六命令raw exit均0；原件回放另1项通过。既有18源码及22保护项hash保持，原件只在ignored `.tmp`，现用服务/插件未切换。真实[Neat Freak](evidence/r2-id-w02-offline-parser-2026-10-20/closeout.md)、[报告](evidence/r2-id-w02-offline-parser-2026-10-20/report.md)、[完整比较](evidence/r2-id-w02-offline-parser-2026-10-20/raw-replay.json)、[门禁与指纹](evidence/r2-id-w02-offline-parser-2026-10-20/summary.json)。

按原countingRules，R2-4不新增每数值源先入库或注册Provider条件，ID-W02的72h混合步长不套R1.5七日逐小时要求。仅[建议](evidence/r2-id-w02-offline-parser-2026-10-20/qualification-proposal.json)父审后将该项改限定OK、公共累计可能26/39；当前权威matrix/目录未改，仍25/39、资讯24/34。数字证据分列历史3项有限归一化诊断＋新增1项完整原件离线解析，不宣称4/5已接入。无新来源请求、CN-T01轮询、提交推送、24h或R3。下方单样本“无parser/待实现”为历史轮次状态，本条优先。

## 当前：ID-W02 XJ001单样本合同核对完成，离线接入设计待审（2026-10-20）

本轮只取`https://maritim.bmkg.go.id/marine2026-data/pelabuhan/XJ001.json`一次：HTTP200/application-json/11259字节，raw exit0；系统DNS1/物理GET1，10秒/512KiB，无重试/跟随/其他目标。CN-T01配置未轮询、该源DNS/HTTP0。

code/name与官方索引逐字一致；产品没有坐标，不能以索引坐标补成已返回/已比对。issued为2026-10-19 12:00 UTC，valid_from20日00至23日00 UTC，无updated字段；41点=24小时点＋17三小时点、跨度72h，抓取时源issued年龄15.5653h但仍处有效窗。null/质量码未见只是本样本，不补0/新码表或时效阈值；无7日逐小时/降水mm/swell/current实测完整覆盖。

[报告](evidence/r2-id-w02-xj001-2026-10-20/report.md) / [合同矩阵](evidence/r2-id-w02-xj001-2026-10-20/contract-matrix.md) / [聚合审计](evidence/r2-id-w02-xj001-2026-10-20/contract-audit.json) / [最小离线建议](evidence/r2-id-w02-xj001-2026-10-20/integration-design.md) / [执行摘要](evidence/r2-id-w02-xj001-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-id-w02-xj001-2026-10-20/closeout.md)。现存天气库整港替换及无source行ID不能直接并行写入，issued/分辨率/来源点合同也待审；下一轮建议仅纯parser和候选单位投影，无网络/DB/Provider激活。

本轮产品代码/测试diff为空，目录资格/分母/schema/港口坐标/来源开关/正式合同不变，产品门禁NOT_RUN；原件仅ignored.tmp，不发布完整41条。无服务/库/插件/网络变更、提交推送、24h或R3。25/39、24/34、历史数字3/5保持，单样本验证不自动计PASS。

## 当前：ID-W02官方文档/位置映射已本机取证，产品待审（2026-10-20）

本轮独立恢复BMKG小轮，旧轮零请求已核对；按最多两次GET先取`https://maritim.bmkg.go.id/apidoc`，真实文档明确base＋GET /meta/{file}＋port_province.json后才取该精确索引。两次均HTTP200/raw exit0（148259/132947字节），各系统DNS一次/物理GET一次，10秒/512KiB、无重试/跟随/额外链接或预报产品。CN-T01仍暂停，本轮不轮询其配置、不做该源DNS/HTTP。

真实索引含37省分组/659港口，唯一`$.data[6].ports[0]`为XJ001 / Pelabuhan Tanjung Priok / DK Jakarta，lat -6.103879776、lon106.882294878。文档GET /pelabuhan/{KODE}.json、UTC有效时间、day1小时/day2–4三小时及波高m、风/流速knot、能见度km已证；这是模板/位置映射，不是XJ001预报API code最终验证。候选精确产品未请求，不自动提高资格。

[报告](evidence/r2-id-w02-doc-map-2026-10-20/report.md) / [位置映射](evidence/r2-id-w02-doc-map-2026-10-20/mapping-evidence.json) / [第二步依据](evidence/r2-id-w02-doc-map-2026-10-20/document-proof.json) / [原退出码/计数/保护摘要](evidence/r2-id-w02-doc-map-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-id-w02-doc-map-2026-10-20/closeout.md)。原件只保留ignored.tmp，Git只记允许的合同事实/目标元数据；无原始全文/完整索引/凭据重分发。产品代码/测试/目录资格/分母/schema不改，产品门禁本轮NOT_RUN；现用库/服务/插件不动，无提交/推送、24h、R3或付费，25/39、24/34、历史数字3/5不变。待父审决定是否单独验证一个港口产品。

## 当前：用户已报告应用，商务部生成过滤表仍未更新（2026-10-20）

用户已明确完成保存应用；本轮随后只读核对当前关联扩展为28项，但磁盘生成fake-ip-filter仍27项、商务部0/BMKG1。原27项和enhanced-mode=fake-ip保持，fake-ip-filter-mode仍未显式写出；运行内核未访问核验。因此是“生成结果未反映新增项，生效核对未通过”，不能断言用户未操作，也不能声称已生效。

按授权前置条件立即停止，未创建请求launch/result，系统DNS/HTTP均0；没有自行保存/应用/重载、清缓存、配置或安全规则变更，也未发BMKG请求。产品代码/测试无增量，来源抓取、适配和回放BLOCKED，资格各分子不变。待父会话处理该应用结果差异；不能仅因用户此前报告已应用就跳过本轮生成表检查。

[必要核对字段](evidence/r2-cn-t01-after-apply-2026-10-20/configuration-apply-check.json) / [停止凭证](evidence/r2-cn-t01-after-apply-2026-10-20/summary.json)。前轮已写入的脚本28项、备份和用户工作区保持；未提交/推送/PR/部署、切换服务/插件、24h或R3。下方“等待用户保存应用”为上轮操作完成时状态，当前以本条为准。

## 当前：商务部单host扩展已写入，等待用户保存应用（2026-10-20）

用户当次批准先备份后仅追加`www.mofcom.gov.cn`。已确认五个Clash相关文件与刚核验快照一致，备份当前订阅扩展，再只作一次插入：脚本字面项27→28、原27顺序/继承spread保留、BMKG精确host仍一次；语法仅编译、不执行。全局扩展、profile关联、基础和生成配置摘要保持不变。操作完成时生成过滤表仍27项、商务部0/BMKG1，不能称已应用或生效。

备份与操作凭证在`.tmp/clash-mofcom-singlehost-20261020/`，详情见[结果](evidence/r2-mofcom-host-append-2026-10-20/result.json)。本轮未自动保存应用/重载内核/清缓存，CN-T01 DNS/HTTP0；BMKG只作本地预检，DNS/HTTP0，无在途请求，余步骤留下一轮。后续必须等用户明确应用完成，核对结果后才能进行已有批准范围内的解析/单次政策页请求；不提前执行。项目源码/保留库/Secret/插件/现用服务不变，无提交推送、24h或R3。

## 当前：人工剪藏提示修正与两host网络只读核对（2026-10-20，待父审）

本轮只将MANUAL-CLIP focus改为保留原始出处、本地私人资料、无需填写权利声明、非官方确认/预警/自动来源验证；不改权限、数据、保存行为、其他表单或操作者要求。现用服务/插件未替换，提示候选只在工作源码/隔离门禁中。上一MY-L01及CN-T01有限阻塞认可继承，已接受案例不重开。

新本地副本正常offline frozen install含scripts、build/typecheck/lint、5文件84相关、143文件1658全量＋3既有Windows跳过均raw0，无新测试文件或论坛/浏览器专项复验。真实Neat Freak与文档/保护收尾见[本轮报告](evidence/r2-clip-copy-clash-2026-10-20/report.md)、[原退出码/输入指纹](evidence/r2-clip-copy-clash-2026-10-20/summary.json)和[收尾](evidence/r2-clip-copy-clash-2026-10-20/closeout.md)。

只读Clash当前订阅扩展与磁盘生成fake-ip-filter均保留原27项有序指纹：商务部精确host0、maritim.bmkg.go.id精确host1，生成enhanced-mode=fake-ip，fake-ip-filter-mode未显式设置；运行内核加载未核验。未输出配置/订阅/secret/节点/控制凭据，未做DNS/HTTP、配置写入/重载/清缓存。仅追加商务部精确host的方案仍须用户单独批准，本轮不是修改授权。

既有源码/用户改动、保留数据库/Secret/插件/服务入口保持；无暂存/提交/推送/PR/部署、24h、R3/付费或生产开关。R2仍BLOCKED，25/39、24/34、历史数字3/5不变。

## 当前：CN-T01正式HTTPS单次本机取证受阻（2026-10-20，待父审）

父会话已限定认可上一MY-L01显式日期格式切片，76相关/1658通过＋3跳过为本地执行证据，非父独立运行；该源码保留未提交。CN-T01新增正式同产品HTTPS依据来自父会话官方网页研究：`https://www.mofcom.gov.cn/zcfb/index.html`，host/path与原目录HTTP相同，不是猜协议或外贸司窄栏目。此依据解除“缺正式HTTPS产品”的前置资料缺口，不证明本机可达。

本机同目标预检无已完成/在执行请求后，按授权只尝试一次既有secure fetch：系统DNS返回`198.18.0.5`，现有SSRF检查在transport前返回`blocked_address`，raw exit2；DNS1、物理HTTP派发/预留/transport均0、无TLS/来源响应/原页。已停止，不因剩余额度为1而重试，也未换工具或改网络/DNS/CA。没有原页，产品适配/collector→SQLite完整回放BLOCKED；本轮产品diff为空，未跑新产品门禁。

[本机取证与边界](evidence/r2-cn-t01-https-2026-10-20/report.md) / [原result](evidence/r2-cn-t01-https-2026-10-20/capture-result.json) / [退出码/预检/保护指纹](evidence/r2-cn-t01-https-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-cn-t01-https-2026-10-20/closeout.md)。建议CN-T01可用性由NOT_RUN改记本机DNS BLOCKED、资讯字段仍NOT_RUN，供父审；原资格矩阵/目录历史行未改判，25/39、24/34、历史数字3/5不变。BMKG、浏览器、24h、R3、生产开关/现用服务/插件、提交推送均未动。下方待审措辞按历史时点保留，上一MY-L01的当前认可以上述交接为准。

## 当前：R2离线收口候选（2026-10-20，待本轮父审）

本机 `D:\try one\Shipping HOT`，`codex/shipping-hot-r2@40629587e22d8932df105962ec214530e4054414`；保留原未提交观察启动器/Windows环境修复及用户现场。本次父会话交接确认这些观察工作已获离线限定认可、dom-v4用户实测已解决具体论坛剪藏问题；下方2026-10-19“待父审/待用户重测”是当时历史状态，不再要求重做该案例。R2-6继承aea56e72限定PASS；完整GUI/S7仍按精确剩余场景验收。

已逐项复核14个可用性非OK来源、10个资讯字段未PASS来源及前置资料/请求权限。累计仍25/39（至少32，差7）、24/34、历史数字诊断3/5；不代表当前在线率。历史天气回放1/10停止扩展，不作为本轮R2阻塞。矩阵原文件与许可/分母逐字节不改。

最小修复只在既有web-list加入显式 `english_month_abbr_12h`：MY-L01合法私有原存档10条时间均从unsupported变为原始本地日期/分钟精度，时区缺失、offset/发布时间null；该格式拒绝配置offset/佛历，不增加源配置、schema或Provider。原页文章href仍缺，collector继续failed、0材料/版本、只读重开一致；不提高任何资格分子。

新隔离副本正常冻结锁离线安装（含scripts，无忽略或复制原生模块）、build/typecheck/lint与测试raw0：相关76 passed (76)，全量1658 passed | 3 skipped (1661)（143 passed (143)）。原存档隔离SQLite回放raw0；首次构建原生异常、lint格式修正和误扩大范围的临时预检失败均保留，不冒充通过。真实Neat Freak已执行；本轮只写3个产品/测试文件及收口文档，已审观察源码逐字节未变。

[完整报告](evidence/r2-closeout-offline-2026-10-20/report.md) / [14+10逐项矩阵](evidence/r2-closeout-offline-2026-10-20/remaining-matrix.md) / [R2-7交互复用与余项](evidence/r2-closeout-offline-2026-10-20/interaction-acceptance.md) / [原退出码/指纹](evidence/r2-closeout-offline-2026-10-20/summary.json) / [真实Neat Freak](evidence/r2-closeout-offline-2026-10-20/closeout.md)。本轮待父审，未提交/推送/更新PR；R2仍BLOCKED、24h未启、R3未开、无新上游/模型/付费/浏览器/服务/插件/网络配置动作。

## 当前：剪藏插件文件已更新（2026-10-19，7770070，仅待用户Chrome重新加载）

## 2026-10-19 — observation CLI Windows environment P2 repair, offline

**未提交候选，父审 pending。** 原实际 CLI 零预算正例在环境校验前置处失败（exit1，未到 bootstrap）；诊断证明 Windows Node 在应用导入前自动补入六个系统键。已最小修复：仅容忍该有限集合、丢弃原值，业务模块加载前切到全新空白 run/.home；未知变量、输入 HOME、凭据／代理／Node 参数／CA／数据库路径／用户配置覆盖仍拒绝。Node关闭全局模块搜索，tsx固定候选仓库 tsconfig；Git元数据读取禁用系统／用户全局配置，仅对已校验精确根目录作命令内 safe.directory，不写全局配置。

独立实际 `pnpm observe:intel --execute` 两源／10秒／HTTP预算0 已走通父进程→worker→bootstrap→自动预算停止→drain/end/release→SQLite只读重开，原始exit2（预算停止预期），result的DNS/HTTP/预留均0、ownershipReleased/readOnlyReopen为true。manifest确认隔离cwd、6键已丢弃、空home、homedir匹配、moduleGlobalPaths=[]；无Secret文件、真实业务记录、付费或翻译增量。不是直接函数调用或预期拒绝替代，也不是24h／真实来源证据；worker既有live标签只表示生产依赖接线。

当前候选正常依赖基础上 `pnpm install --frozen-lockfile --offline`、build/typecheck/lint、67相关用例（新增28，含25项敏感配置反例）及142文件／1629全量通过＋3既有Windows跳过。首次CLI失败、隔离home暴露的Git全局信任依赖、typing失败、sandbox离线安装no-TTY和全量子进程用例默认5秒超时日志均保留；仅该测试增加20秒上限，子进程15秒限制及10秒窗口／零预算断言不变。核心Runtime／预算／安全抓取／schema／源目录均未因本修复改动；现用服务未变。

[修复与配置查找边界](evidence/r2-observation-env-repair-2026-10-19/report.md) / [指纹与原始门禁](evidence/r2-observation-env-repair-2026-10-19/summary.json) / [原result](evidence/r2-observation-env-repair-2026-10-19/actual-cli-result.json) / [真实Neat Freak](evidence/r2-observation-env-repair-2026-10-19/closeout.md)。R2仍BLOCKED；25/39、24/34、历史3/5不变。没有正预算来源调用、付费、24h、浏览器控制、部署或提交推送；R2-6继承限定PASS。

## 2026-10-19 — R2 TMD/BMKG bounded observation launcher, offline candidate

**本地实现与门禁已完成，父审 pending；未提交、未推送。** 基线 `codex/shipping-hot-r2@40629587e22d8932df105962ec214530e4054414`，仍在本机 `D:\try one\Shipping HOT`。显式 CLI 在新 `.tmp/r2-intel-observe-<id>` cwd/SQLite 中，只注册既有唯一 BackgroundRuntime 的 intel-collect；子进程仅系统环境白名单和固定开关，不继承 Provider 凭据、代理、Node options 或额外 CA，不复制保留库或 SecretStore。默认入口未启用。

物理 HTTP 上限逐次 transport 同步预留，失败派发和每一重定向跳分别计数；0..200 次、窗口最多24h，固定15分钟 job tick／每源自适应15–60分钟，沿用现有退避、去重、版本和许可 blocks。仅精确 TMD/BMKG URL 与另行明确的同 host HTTPS 重定向边；未审批转向在目标 DNS/HTTP 前拒绝。最后额度允许在途响应完成，截止／越界中止在途 HTTP，停止后依既有 drain→end→release，异常不删除锁、不恢复窗口。同步调用 usage 计数仍不等于物理 HTTP。修复共享 TS alias loader 的同名目录误解析，并对 Windows 绝对 loader 使用文件 URL。无 schema、依赖或网络安全策略放宽。

新干净克隆 `.tmp/intel-observation-clean-20261019`：正常 frozen install 含生命周期脚本、build、typecheck、lint、39项新增离线测试、142文件／1601全量通过＋3既有 Windows migration-copy-guard 跳过、3条隔离 SQLite smoke，成功门禁均 raw exit0。初次 EACCES、夹具／类型／CLI 及首次全量 loader 失败日志均保留。真实 Neat Freak 已加载并执行；本轮发现 Git Bash 可通过绝对路径调用，真实 inventory 脚本 exit0，不沿用历史 Bash unavailable 作为本轮结论。7个保留 SQLite 和1个 Secret 文件、现用插件8文件的前后 hash 不变；原有 dirty .gitignore 保持逐字节不变，原 status 内容完整保留。

**R2-6 已在 `aea56e72ec11fa76986deccc5c3a9797584ab157` 获父审限定 PASS**，范围是复用／去重架构，不是52行全部落地或 R2整体通过；下方历史“建议PASS待主审／cursor待裁定”不再是当前门禁。R2仍 BLOCKED，25/39、24/34、历史数字3/5不变。真实来源 DNS/HTTP、真实记录、LLM／付费、GUI/S7、真实24h、部署和生产激活均 NOT_RUN；本轮只离线合成／拒绝路径。实际观察须另批精确 URL／时窗／频率／物理总数和隔离目录，中断不拼接、不续跑；两源观察不能替代39源验收。

[实现与边界](evidence/r2-observation-launcher-offline-2026-10-19/report.md) / [命令、raw exit与源码指纹](evidence/r2-observation-launcher-offline-2026-10-19/summary.json) / [真实 Neat Freak 收尾](evidence/r2-observation-launcher-offline-2026-10-19/closeout.md)。

用户明确批准更新本地正在用的插件文件。已核实正式目录仍为`.tmp/clipper-private-abb1b99/.tmp/clipper-package`，原8文件逐项匹配abb1b99记录；P2包42项构建输入与提交`777007073f184d025147eb19f8ece86858e68362`一致，直接复用已验产物，未从带本地改动的工作区重建，也不新增干净SHA完整门禁结论。

先完整备份到`.tmp/clipper-package-update-7770070-20261019T054809Z/backup-package`，再仅原子替换`content.js`；最终8文件逐项匹配P2包，其他7文件、manifest、公开ID和三项权限不变。目录树SHA256为`9f776aa560251ce23b205986d4a7dd6832f483ac0d3b2b8ca1d73c421e00325e`（算法及逐文件hash见本机该目录的`update-result.json`/`final-verification.json`）。更新后的实际目录包通过46项Node VM/原创DOM断言，含正式HTTPS边界拒绝检查；不是Chrome/GUI证据。

6个受保护DB/Secret文件hash不变，旧新闻未修改；5173仍GET200且HTML匹配原abb1b99服务，未启停或替换服务。没有浏览器配置/权限变更或自动加载，没有push/PR/合并/部署。**用户仍需在Chrome扩展管理页对Shipping HOT点“重新加载”；未观察到该动作，也未重新读取真实新闻页。** 实页效果、完整GUI/S7、24h仍未验，R2仍BLOCKED。此为本机操作状态补记，未另行提交。

## 历史：剪藏提取结构候选（2026-10-19，两项P2限定复审通过，仅本地提交交接，未切换）

用户已在普通abb1b99包手动保存一条HTTPS新闻，本地只读确认1材料/1版本/1审计，详情API与SQLite正文一致、private_material/unknown，但正文尾部含非正文杂项；存储一致不证明原网页完整。原始页面DOM未取得，未自动抓取或浏览器控制，旧记录/版本不改写。

本轮沿用`codex/shipping-hot-r2`，提交前门禁基线为`3506e61e47d6764189c27aaaf1b69e251c150305`加受控源码快照：article快照在丢弃属性前排除明确非正文ARIA地标、HTML hidden和内联display:none，审计标签dom-v2；主审两项P2已移除aria-hidden及visibility整棵剪枝，三个视觉正文反例从删空改为精确保留，不实现computedStyle/CSS算法；没有文案/域名/class/id黑名单，选区及Defuddle/后端Readability保持原样。缺原DOM使实际新闻尾部修复仍NOT_RUN；上游既有class/id误删风险未改。[修复范围与限制](evidence/clipper-structure-2026-10-19/report.md)。

独立全新检出正常frozen install含scripts、普通app/扩展build、typecheck、lint、**217相关/1481全量通过+3既有Windows跳过、3条SQLite smoke和42项正式bundle合成DOM断言**通过。此前候选的初次安装EACCES及错误测试环境导致的首轮7失败原始日志保留；本次P2门禁全部raw0，不改产品Runtime。真实Neat Freak已执行；[结果](evidence/clipper-structure-2026-10-19/summary.json) / [收尾](evidence/clipper-structure-2026-10-19/closeout.md)。

新P2普通包仅在`.tmp/clipper-tail-p2-20261019/.tmp/clipper-package`，上轮候选包8文件也保留未变。本轮未启停或替换5173服务/用户包；原abb1b99普通HTML仍GET200，旧包/两测试库/保留库/Secret共14文件hash不变，正式记录正文hash和版本不变，usage/runtime/cache/fetch/executor仍0。未推送、PR更新、合并、部署、生产启用或付费/模型调用。

两项P2限定复审通过，用户后续明确允许仅本地提交；精确提交SHA/动作结果以本地git记录和本机交接凭证为准。上述完整门禁绑定提交前基线加受控源码快照，不是干净提交SHA验证；源码内容指纹见summary。缓存ignore改动留在工作区，不纳入本轮提交。真实页面重测、完整GUI/S7、24h未验，R2仍BLOCKED：25/39、24/34、历史3/5。下方为此前时点历史，不覆盖本条现状。

## 历史：普通私人剪藏（2026-10-16，限定复审通过，测试服务已切换，GUI待验）

用户15:46UTC+8决定取消权利/保存范围/依据及时间角色表单（Sentinel_e20d7de212748191815c0f692ae9efd9）。产品SHA **`abb1b992a7de030025b16ad06ded63211e99ff1b`**：普通剪藏为提取→预览→明确保存，页面时间自动/未知；确认正文按原100000字符/体积/纯文本限制存入原版本。独立服务端审计为manual_user_capture/private_material/rights unknown及自动保存时间，不伪造本人原创或授权。

本地人工详情按精确来源和私人审计读回正文；通用许可材料读取仍metadata_only/bodyText=null。legacy声明、旧版本和其他表单/自动来源策略保持原合同；新私人与legacy hash区分usage，防止相同正文覆盖旧声明版本。没有schema/依赖/认证/网络权限/Host/Origin/CORS/SSRF或合成URL隔离变更。[用户新决定与实现](evidence/gate-abb1b99-clip-private/report.md) / ADR-010。

精确SHA新检出`.tmp/clipper-private-abb1b99`正常frozen install含scripts、普通与合成build/typecheck/lint、**200定向/1464全量通过+3既有Windows跳过、3smoke全部raw0**；同检出的编译后普通服务在独立库/5273通过22项HTTP：无声明正文POST200/超过280字精确读回、未知日期、旧版本兼容、拒绝请求零增量和usage/runtime/cache/fetch/executor0；自己的进程树已结束。不是GUI证据。[门禁](evidence/gate-abb1b99-clip-private/summary.json) / [编译HTTP](evidence/gate-abb1b99-clip-private/compiled-http-result.json) / [真实Neat Freak](evidence/gate-abb1b99-clip-private/closeout.md)。

主会话限定复审已通过，无代码阻塞。已按审查脚本切换本轮自有测试服务到abb1b99，实际HTML/JS及合成文章匹配构建；receiver33992/source40400只监听127.0.0.1:5173/5174，GET200。继续使用原6087 run的同一个DB文件、UUID`f79f2bd2-050f-42b0-831e-6e787eb1344f`和schema29/real；08:16UTC前后材料/版本/动作/usage等0、来源42，先留一致backup，原库未清空/搬动，四个保留DB/Secret hash未变。新准确目录`.tmp/clipper-manual-abb1b99/extension-test`可交用户手动加载，旧包/ZIP保留。[切换核验](evidence/gate-abb1b99-clip-private/switch-verification.json) / [保全](evidence/gate-abb1b99-clip-private/switch-database-preservation.json) / [用户最短步骤](evidence/gate-abb1b99-clip-private/handoff.md)。PR正文发布仍被拒，未重试。

新包真实GUI/nonce/保存重开NOT_RUN，限定复审已通过；普通HTTPS浏览器、完整GUI/S7、24h未验。R2仍BLOCKED：25/39、24/34、历史3/5。无生产启用/付费/模型/合并/部署/强推/删除。下方是此前时点历史，不覆盖本条新产品决定。

## 历史：bdc7b59免填录入人（后来普通流程进一步简化，见上）

用户15:14UTC+8明确要求去掉姓名输入（Sentinel_386b8dfb40ac8191b002c84c69d904d5）。产品SHA **`bdc7b59d88d440966d8c6aff7fc68229c136dbb1`**：扩展与系统接收预览均无录入人输入/必填；剪藏专用桥接/后端把缺省或空白姓名记为`未识别人工操作（未经身份认证）`，自动保留保存时间/来源/操作审计。合法旧姓名与旧版本仍可读；畸形旧字段仍拒绝。其他人工/政策表单原要求不变，许可/URL/正文/同源/幂等/版本校验未放松，无schema/认证/权限变更。

精确SHA新检出`.tmp/clipper-no-operator-bdc7b59`正常frozen install含scripts、普通与合成build、typecheck、lint、**190定向/1454全量通过+3既有Windows跳过、3隔离smoke**全部raw0。新增17回归覆盖无姓名保存/重放/旧版本与许可拒绝，含真实H3 POST→SQLite→GET；本轮未把6087的108HTTP检查冒称重新执行。[报告](evidence/gate-bdc7b59-clip-no-operator/report.md) / [原门禁](evidence/gate-bdc7b59-clip-no-operator/summary.json) / [真实Neat Freak](evidence/gate-bdc7b59-clip-no-operator/closeout.md)。

新扩展目录`.tmp/clipper-manual-bdc7b59/extension-test`、ZIP`.tmp/Shipping-HOT-Clipper-Synthetic-bdc7b59.zip`；旧6087包8文件/ZIP hash未变。[包/hash](evidence/gate-bdc7b59-clip-no-operator/synthetic-package.json)。继续使用原`.tmp/clipper-manual-6087a16/run/.data/shipping-hot-v3.sqlite3`，UUID`f79f2bd2-050f-42b0-831e-6e787eb1344f`、schema29/real，未搬库/清空；另留一致backup。07:24UTC材料/版本/动作/usage等仍0，仅来源42；receiver10880/source40064仅loopback5173/5174，GET200且HTML/JS匹配新构建。运行证据明确区分实际代码bdc7与原隔离目录6087标记，不伪改旧标记。[保全](evidence/gate-bdc7b59-clip-no-operator/preserved-database.json) / [只读结果](evidence/gate-bdc7b59-clip-no-operator/after-update-readonly.json) / [健康](evidence/gate-bdc7b59-clip-no-operator/manual-service-health.json)。四个保留DB/Secret hash不变。

父审后用户需自行加载新目录、刷新接收页并重新提取草稿；旧目录只点重新加载不会升级。[最短步骤](evidence/gate-bdc7b59-clip-no-operator/handoff.md)。未操作浏览器，本SHA真实GUI/nonce/保存重开仍NOT_RUN；普通HTTPS/完整GUI/S7/24h未验。R2仍BLOCKED：25/39、24/34、历史3/5；无生产启用/付费/模型/合并/部署/强推/清场。

## 历史：6087a16精确来源合成包（限定父审通过，后续免姓名修正见上）

用户14:12UTC+8批准唯一额外来源`http://127.0.0.1:5174/synthetic-article.html`（Sentinel_93f0d70a11e88191be1cf2aac55064f7）。当前产品SHA **`6087a169cb2e591e3acb10d23ccc641d8212f5c0`**（实现9377cc3，随后补全只读依赖闭包审计）。仅显式编译的独立扩展/前端/后端支持该原始整串URL，均有“合成测试版”标记；普通包不能通过环境变量、请求头或Settings开启例外。复用原人工来源、schema29、Intel版本/去重/审计及许可，不改全局Host/Origin/CORS/SSRF、Readability、公开ID、三项权限或桥接。合同见ADR-010。

精确SHA新检出`.tmp/clipper-synthetic-final-6087a16`正常frozen install含scripts、普通build/typecheck/lint、普通及合成app/扩展build、**173定向/1437全量通过+3既有Windows跳过、3隔离smoke**。同检出HTTP重试**108检查通过**：普通包19个拒绝URL零库增量、合成包18变体拒绝、精确URL保存/读回/旧版本/幂等/未知时间/许可，以及Provider/Runtime/cache/fetch/executor零增量。均为程序化证据。首轮依赖闭包遗漏、首次HTTP端口冲突、Windows驱动结束子进程失败均保留；核实PID/命令/父进程后仅停止本轮测试进程。以[completion](evidence/gate-6087a16-clip-synthetic/completion.json)解释[原始门禁](evidence/gate-6087a16-clip-synthetic/summary.json)，不改写原失败。[报告](evidence/gate-6087a16-clip-synthetic/report.md) / [真实Neat Freak](evidence/gate-6087a16-clip-synthetic/closeout.md)。四个保留DB/Secret hash不变。

交接目录`.tmp/clipper-manual-6087a16/extension-test`，ZIP`.tmp/Shipping-HOT-Clipper-Synthetic-6087a16.zip`，[包哈希](evidence/gate-6087a16-clip-synthetic/package-files.json)。新库在该目录的`run/.data`，UUID`f79f2bd2-050f-42b0-831e-6e787eb1344f`；06:51UTC只读确认材料/版本/人工操作/usage等0，仅初始化来源42。接收PID58772/来源PID25368，仅127.0.0.1:5173/5174，GET均200，Runtime/intel关闭、无凭据。[零基线](evidence/gate-6087a16-clip-synthetic/manual-zero-baseline.json) / [当时健康](evidence/gate-6087a16-clip-synthetic/manual-service-health.json) / [用户步骤及只读核实](evidence/gate-6087a16-clip-synthetic/handoff.md)。使用前重读存活性，不推定PID永久有效。

ChatGPT控制扩展在未登录独立Chrome配置中商店报“此商品无法购买或下载”，未安装/登录/绕过；用户改选自行加载、点击、保存。**本包真实Chrome加载、nonce交付、首次保存/重开/截图NOT_RUN，待父审后用户操作；普通HTTPS、完整GUI/S7也NOT_RUN。** 合成剪藏不证明官方事件、自动来源资格、R2或24h。R2仍BLOCKED，25/39、24/34、历史3/5不变；无生产启用、24h、付费/模型调用、合并、部署、强推或删除现场。

## 历史：本地人工剪藏第一切片（2026-10-16，04bbc2d离线父审通过）

以下为当时历史记录。旧SHA、包及服务未启动说明不作为当前状态；当时工具Chrome阻塞由上方用户手动方案接续，不要求安装ChatGPT控制扩展。

**实际Chrome验收：BLOCKED（2026-10-16）。** 用户11:51UTC+8已明确批准独立Chrome测试配置加载已审插件，只访问原创合成页面和隔离库；此前安装/权限的待授权状态在此限定范围内已解除。受支持工具创建Chrome测试页返回`Browser is not available: chrome`，随后浏览器清单`[]`；原生控制禁用、无node_repl入口，未改用自建CDP。已备份校验8文件扩展副本、空配置目录、含段落/列表/表格/PRE的原创合成页，以及隔离schema29/real库（仅初始化配置，无材料/版本/usage）；保留DB/Secret hash未变。未启动服务、加载扩展、授予权限或模拟成功，故实际ID/manifest/点击提取/预览/真实sender与nonce/保存重开/失败显示/截图/GUI/S7全部NOT_RUN。继续需已连接的本地Chrome或原生Windows控制通道，并确定不放宽现有URL校验的有效HTTPS合成页加载方式；不新增剪藏权限或改网络安全配置。[阻塞与准备证据](evidence/clipper-browser-2026-10-16/report.md)。

**历史产品代码：`04bbc2d6c72f452fe9cf5a963659670d9b3f9f77`，两个P2已获父审关闭，离线限定通过。** 父审已复核原P2的p/br/列表/表格分隔修好，随后指出PRE被普通文本节点与最终换行整理压缩的回归。本次只将PRE子树（含行内元素）的原始空白作为独立片段保护；选区中的双空格、tab、连续/边缘换行不再被转换器压缩，危险节点移除和既有分隔断言不变。article仍先经过未改动的Defuddle0.19.2既有代码块处理（会展开tab、修剪/整理空白），测试分别固定该输出，不宣称article原始页面空白保真。新增5类精确转换断言与10条预览→保存→SQLite读回链路，DOM共36条/全链路20条；旧f95函数负对照5/5复现。干净检出`.tmp/clipper-pre-04bbc2d`正常frozen install含scripts、build/typecheck/lint、扩展build、159定向/1423全量通过/3既有Windows跳过、3隔离smoke均rawexit0；四个保留DB/Secret hash不变。无后端/schema/依赖/权限/Provider/桥接/工作流变化，真实Neat Freak已执行。最新未安装包`.tmp/Shipping-HOT-Clipper-04bbc2d.zip`；原c83/6aa/f95包和证据保留为历史。Chrome安装/权限/真实页/GUI/S7仍NOT_RUN；R2整体BLOCKED及25/39、24/34、历史3/5不变。[报告](evidence/gate-04bbc2d-manual-clip-pre/report.md) / [原始门禁](evidence/gate-04bbc2d-manual-clip-pre/summary.json) / [Neat Freak](evidence/gate-04bbc2d-manual-clip-pre/closeout.md)。

用户于2026-10-16 10:18 UTC+8确认“能写进系统里面就行了”（Sentinel_22d4c3856c0881918829ea55d72e760b），随后主会话批准本地代码/合成夹具/隔离库实现。此新授权取代下方上一轮审计的停工文字，仅限ADR-010；不是对任意网页的版权授权。代码`c83e118da17c4ebe04d42b748000d502694d3888`新增disabled人工剪藏资料来源、schema029原审计元数据、插件预览/短期草稿桥接与系统内显式保存/查看。权利未知只允许元数据，正文须明确的用户声明、依据、范围及适用URL；声明未经独立核验，不授予自动来源权限/官方预警身份/模型权利。实际URL、原日期、提取/录入时间分开保存，原Intel版本/幂等/审计复用，后端Readability/全局防护不变。

精确SHA在本机新检出`.tmp/clipper-final-c83e118`正常frozen install含scripts、build/typecheck/lint、扩展build、10文件128定向、137文件1392全量通过/3既有Windows跳过、3隔离smoke全部rawexit0；54新用例含nonce/发送身份/导航/重放、显式保存、许可、时间、旧版本、native重启及schema29回滚重试。四个保留DB/Secret文件前后hash不变。固定Web Clipper MIT提交`6d56d618b00bd970aa738d6a7a61edee27783e81`的实际代码复用清单、Defuddle0.19.2 DOM-only边界、生成包hash和真实Neat Freak均见[报告](evidence/gate-c83e118-manual-clip/report.md)、[门禁](evidence/gate-c83e118-manual-clip/summary.json)、[收尾](evidence/gate-c83e118-manual-clip/closeout.md)。无真实信源请求命令/新真实记录/LLM/付费；测试拒绝fetch和本机合成HTTP，不冒称整机逐包零外呼。首次driver clone引用错误未创建检出，原件保留，修复结构化参数后上述门禁通过。

扩展仅已打包、未安装/授予权限/读取真实页面；实际Chrome Manifest加载、sender字段、消息交付、视觉/键盘/宽度/当前GUI与S7仍`NOT_RUN`，主会话独立审查pending。接收地址严格`http://127.0.0.1:5173/feed`、公开ID`jihkanbaffodclncabodmbahbbgkjoad`，这是构建配置，不代表服务已启动。包位于`.tmp/clipper-final-c83e118/.tmp/clipper-package`，zip`.tmp/Shipping-HOT-Clipper-c83e118.zip`。未启动应用/24h、改生产开关、合并/部署/强推；原R2整体BLOCKED和25/39、24/34、历史3/5不变。临时现场未清理。

## R2 41项来源当前累计证据（2026-10-15，待独立审查）

R2-6最终文档复用审计：52行§5.3来源/代码/测试映射已完成，本地无第二Runtime/预算表/通用RSS解析器，建议PASS待主审；未概称整份上游已移植。collector完整cursor/RSS validator等差异待裁定。R2整体仍BLOCKED，25/39、24/34、历史3/5不变，GUI/S7/真实24h未验。材料读取954c831已获限定认可：仅已存intel精确版本内部合同，无业务消费者、Feed桥接或R3输入，source是当前配置而非完整历史快照。本轮产品门禁NOT_RUN，仅文档核验，业务请求/新真实记录/LLM/付费0。24h两源仅提案未启动。**推送后停止新实现和信源请求，等待主审与用户下一阶段决定。** [最终审计](evidence/r2-final-reuse-audit-2026-10-15/report.md) / [原验收与动作](evidence/r2-final-reuse-audit-2026-10-15/acceptance-and-next-actions.md)。

材料读取离线切片：已认可代码`954c831f27eff4fd4382a0ea68be3894de053759`，主会话限定审查通过、无新增P2；无业务消费者，source为当前配置。先核对固定materials.ts，复用已有版本/去重/A→B→A/审计，仅补显式item+version的内部许可材料读接口，五SELECT、无Feed正文隐式桥接/抓取/写入/R3模型。24新用例，正常新clone离线frozen install含scripts及九命令全0，134定向/1338全量通过/3跳过；源网络/新增真实记录/LLM/付费0，25/39、24/34、历史3/5不变。Readability c7ba3c6已获限定认可。[职责核对/结果](evidence/r2-material-read-2026-10-15/report.md) / [门禁](evidence/gate-954c831-material-read/summary.json)。

前轮Readability离线切片：已认可代码`c7ba3c62786a7554aeaf92ce9e4d9809fd137754`（主会话限定审查通过、未发现新增P2；不证明实时/24h或整体R2），唯一article-extractor合入固定AIHOT Readability，显式container优先且缺失失败，原安全fetch/许可/版本合同不变。正常第二份新clone九命令全0，124定向/1314全量通过/3跳过；首份0a511c0类型门禁FAIL及原件保留。业务信源/LLM/付费0，无UI/route/GUI/S7/生产/24h。本轮不改25/39、24/34、历史3/5。[实现与限制](evidence/r2-readability-offline-2026-10-15/report.md) / [门禁](evidence/gate-c7ba3c6-readability/summary.json)。

Westports 已获限定认可：R2-4仍 STALE、25/39；R2-5按既有 parser 的3条有效记录回放 PASS，累计24/34。原XML10项、7空标题排除；原XML最高日期2026-09-28，有效最新2025-08-01，两个日期不可混同。此前待审记录保留为历史，后续停止新信源请求。[认可范围](evidence/r2-westports-acceptance-2026-10-15/report.md)。

全部41项保留：34资讯/公告、5数值天气、2原定后续阶段。当前R2-4 **25/39**（至少32，差7；25 OK / 7 PARTIAL / 1 STALE / 2 BLOCKED / 4 NOT_RUN）；R2-5 **24/34**（24 PASS / 2 FAIL / 1 PARTIAL / 7 NOT_RUN），数值有限历史诊断另列 **3/5**。不是整体R2 PASS或24小时证明。[唯一当前逐源矩阵](evidence/r2-current-source-matrix-2026-10-14/mapping.json) / [41项报告](evidence/r2-current-source-matrix-2026-10-14/report.md)。以下旧批次按发生时点保留，不单独充当当前累计。

前轮MY-P02 Westports精确RSS（以下为送审时点，限定认可见上文）（执行起点3e3b2fc、产品8d0993e未改）：2026-10-15T08:46:47.628Z安全DNS1/GET1=200/36266字节，无跳转/重试/详情，完整XML仅本地ignored。全量10item里7项源title确为空（较新5项2026），正式parser既有规则跳过；3项有标题/链接/pubDate，最新有效记录仍2025-08-01。原始日期最高2026-09-28及channel时间不当有效内容新鲜度，R2-4 STALE保持；旧3派生是有效子集，不是全量XML。完整原件→collector/隔离SQLite3/3/3、重复0新0修订、query_only3字段0差异/DBhash不变，原pubDate明确+0000、秒精度、updated缺失按既有回退，RSS date_evidence仍null，不造字段/迁移。两次验收假设失败保留，最终离线TCP/DNS/fetch0、usage不变，无产品缺陷/改动。R2-5限定本地PASS待父审，不增加25/39、23/34、历史3/5；完整产品门禁/GUI/S7/生产/24h本轮NOT_RUN。本批停止新信源请求，[报告/全部10项记账](evidence/r2-westports-rss-2026-10-15/report.md)及[14项精简阻塞与最小条件](evidence/r2-westports-rss-2026-10-15/remaining-blockers.md)。

前轮CN-P02真实Location有界补证（3e3b2fc文档已复核通过，继续不尝试自指URL；执行起点45d2296、产品8d0993e未改）：精确目录2026-10-15T08:27:32.616Z返回302/207字节，DNS1公网125.124.253.156、GET1；真实Location为同一https://www.sz.msa.gov.cn/，无凭据/异常端口但与原URL相同，追加会重复请求，按零重试停止，目标DNS/GET0。只观察单次自指，不宣称实测多跳循环/根因；旧正文/btatw23_atbp/bt不当Location、不猜路径。没有实际列表，结构/字段回放NOT_RUN、规范化/入库0，CN-P02仍PARTIAL/NOT_RUN；只有ID-T02按限定过程认可升至25/39、23/34，历史3/5不变。完整产品门禁/GUI/S7/生产/24h本轮NOT_RUN，原件/旧失败保留，无网络设置改动。[请求、真实Location及终点](evidence/r2-cn-p02-location-2026-10-15/report.md)。

ID-T02独立审查限定通过（2026-10-15）：主会话未发现新增P2，明确认可R2-4 OK/R2-5 PASS，累计25/39、23/34，历史数值3/5不变。仅代码/过程证据认可，不称独立重放私有原页或CI/24h通过；来源日期角色/时区未知、publishedAt=null和原漏检更正均保留。代码仍8d0993e，本轮产品无改、完整产品门禁NOT_RUN。

前轮ID-T02有限原页更正与关闭候选（45d2296过程证据，现已按上段限定认可；代码8d0993e4164dae0b7a7f96dc531b9aac92be54b1）：前轮time/datetime/date-class及叶节点检查漏掉含SVG的span.card-tag直接日期文本，旧“卡片无日期”结论更正且原证据保留。S:1/S:4=Terkini最新、S:2/S:5=Populer热门，通过静态RC/template/按钮顺序定位；16节点身份/标识/描述标题/原日期一致归7项，日期包括08 Okt2026、20 Mei2025、16 Agu2007，不认证发布/颁布/生效或新鲜度。默认关闭第13候选（12web_list+ONEjson），原目录root不改；仅现有parser显式整串印尼月缩写公历day，raw/localDate保留、TZmissing/UTCnull。新clone代码SHA门禁9项rawexit0，315定向、1300全量/3既有跳过、3smoke；保存完整307→真实Location/home200链回放7items/versions/titleblocks、重复0新0修订、query_only7字段0差异，usage与根保留文件摘要不变。源DNS/GET0，脚本/详情0，CN-P02条件未开启0请求。代码/资格待父审，批准24/39、22/34、历史3/5不加；GUI/S7/生产/24h未验。[更正、定位及完整验收](evidence/r2-id-t02-finite-cn-p02-2026-10-15/report.md)。

前轮ID-T02真实Location有界补证（0274014初检漏掉卡片日期，已由上段更正；执行起点4ca3a77、产品0a483dd未改）：原目录07:37:48.414Z返回307/5字节，首次保存真实Location /home；解析后精确同主机HTTPS、无凭据/query/异常端口，经现有安全入口再单次GET目标/home，07:37:48.920Z返回200/212037字节。DNS2/GET2预算用尽，无自动多跳/重试/详情/其他源/网络设置改动。离线只观察16隐藏DOM卡片/7不同文档身份、重复流片段、标识与描述标题分列；卡片无明确发布日期，unknown不猜。规范化/入库0、parser/config不扩，ID-T02仍PARTIAL/NOT_RUN；仅SITC按审定升至24/39、22/34，历史3/5不变。产品全门禁/GUI/S7/生产/24h本批NOT_RUN，旧失败与原件保留。[请求、结构和适配差异](evidence/r2-id-t02-location-2026-10-15/report.md)。

SITC独立审查限定通过（2026-10-15）：主会话未发现新增P2，明确批准XX-K03 R2-4 OK、R2-5 PASS，累计24/39、22/34，历史数值仍3/5。认可基于代码及执行过程证据；20条私有原页回放由执行线程完成，主会话没有独立重放原页，不宣称CI或24h通过。代码0a483dd、证据4ca3a77保留；默认关闭、metadata-only与正文安全边界不变。本轮无产品改动，完整产品门禁NOT_RUN。

前轮SITC限定metadata修正（4ca3a77过程证据，当前资格由上段审定；代码0a483dd18a2027c73bf950cc0b948c013e29cf09）：用户已明确允许固定来源ID/disallowed/www.sitc.com/en/show.asp/单一数值id的原HTTP(S)身份，仅metadata保存；secureFetchArticle/allowHttp/HTTPS降级策略未改。显式整串发布日期: YYYY.MM.DD严格公历day/raw/localDate，timezone missing、publishedAt/offset null。新增第12个关闭候选（11web_list+ONEjson），active/production仍仅TMD/BMKG、job off。复用同一38839字节原页，源GET/DNS0，干净SHA隔离20items/20versions/20titleblocks，重复0新0修订，query_only重开20字段0差异/DBhash不变、usage不变。全新clone正常frozen install/scripts、build/typecheck/lint、284定向、1269全量通过/3既有跳过、3smoke全rawexit0，源码diff0、根保留DB/secret-file摘要不变。已批准SITCPARTIAL，OK/PASS仅建议待父复审，不增加23/39、21/34、历史3/5。原负例/脚本失败/库保留；无新实网/生产/24h/GUI/S7/付费/合并部署。[实现与完整验收](evidence/r2-sitc-metadata-2026-10-15/report.md) / [cleanSHA门禁](evidence/gate-0a483dd-sitc-metadata/summary.json)。

前轮SITC用户应用后真实索引（8be5bdd限定认可/兼容性负例，起点e37c5e4）：只读确认扩展/生成27、原26保留、SITC一次，06:32:48.737Z安全DNS1/GET1=200/38839字节，20真实新闻卡片。标题原链接全部HTTP，现有HTTPS-only web-list排除全部；发布日期点分文字规则unsupported，原串/未知时区保留，不改协议/日期或安全边界。完整原字节经既有parser/collector隔离负例两次parse_failed/no_allowed_items，items/versions/blocks0，readonly+query_only空表与DBhash一致，不冒充20字段PASS。初次脚本错表名FAIL与私有库保留，改现有表名后离线rawexit0，无重抓。只提出PARTIAL/兼容性阻塞待父审，原资格/23/39、21/34、历史3/5和其他40条不改。未加正式配置，无产品/规则/目录/生产/迁移改变，产品门禁/GUI/S7/24h本批NOT_RUN。[材料、失败与具体差异](evidence/r2-sitc-applied-2026-10-15/report.md)。

前轮SITC XX-K03主站精确索引（e37c5e4历史DNS阻断保留，起点14b6548，前批限定认可）：目录https://www.sitc.com/en/list.asp?classid=44于06:16:38.795–802Z安全DNS1返回198.18.0.64，现有入口blocked_address在transport前停止，GET0/响应0。未改网络/CA，无越南站/重试/跳转/详情/分页或其他信源请求。没有原页，配置/解析/SQLite回放NOT_RUN，业务入库0；仅追加取证BLOCKED，原资格NOT_RUN暂不改，23/39、21/34、历史数值3/5及其他40来源条目不变。无产品/目录/生产/迁移/阈值变动，产品门禁/GUI/S7/24h本批NOT_RUN。[精确目标、台账与阻塞](evidence/r2-sitc-index-2026-10-15/report.md)，待父审。

前轮JMA归属修正+BMKG doc单请求（14b6548已获限定认可，起点32c8974）：已有05:53:37.778Z targetTc404与XX-W01目录/既有provider常量完全同URL，上轮只归XX-W02遗漏已修，交叉关联同一请求不重复计数。XX-W01当前OK→BLOCKED，R2-4=23/39、差9；R2-5=21/34与历史数值3/5不变。JMA/PAGASA新请求0。BMKG精确doc/于06:05:16.816Z安全DNS1/GET1=200/1137字节，只是7PDF+7PNG+2子目录索引，未见apidoc/目标港口/KODE映射；无下载/遍历/港口JSON，业务入库0，ID-W02不升格。旧200/404/32c8974误归属版本和原件保留，无系统写入；26项与额外生成字节unknown限制沿用，不再盘点旧全文。产品/目录/生产/迁移/阈值不改，产品门禁/GUI/S7/24h本批NOT_RUN。[修正依据、单请求与下一步](evidence/r2-bmkg-doc-jma-attribution-2026-10-15/report.md)，待父审。

前轮26项过滤列表核验后官方补证（32c8974旧遗漏由上段修正，起点440affa）：用户确认应用后，只读核实扩展/生成均26、原23顺序保留、新3各一次；生成文件整体额外字节差异无法归因，未宣称其他设置完全相同。05:53:36–37Z四目标DNS4均公网/GET4：PAGASA两页403各118字节，BMKG根200/577字节目录18链接、无明确apidoc/KODE，JMA targetTc404/2203字节非JSON/空列表。条件追加0、PDF/港口JSON0、业务/入库0，不重试/跳转/改设置。原件只本地ignored，旧440affa阻断保留；真实响应与历史成功分开，资格待父审、不改24/39、21/34、数值3/5。无产品/目录/生产/迁移/阈值改变，产品门禁/GUI/S7/24h本批NOT_RUN。[本轮材料与精确下一步](evidence/r2-official-gaps-applied-2026-10-15/report.md)。

前轮官方缺口有界取证（440affa原件保留，执行起点cfce1b3，NMC前批已获限定认可）：2026-10-15 05:21:25Z对PAGASA两既定入口、BMKG海事根、JMA targetTc逐目标DNS共4次，分别198.18.0.85（两次）/198.18.0.86/198.18.2.99，均被既有安全入口blocked_address，GET0、响应0。无当前页面/空状态/结构，BMKG apidoc和JMA forecast/specifications条件未满足，追加0；无PDF/港口JSON/重试/跳转/网络设置改动。只追加尝试记录，24/39、21/34、数值3/5与所有原资格/历史证据保持；不直接升格，不把安全阻断认定来源失败。产品不改、完整门禁/GUI/S7/24h本批NOT_RUN。[精确目标、台账及下一步](evidence/r2-official-gaps-2026-10-15/report.md)，待父审查。

前轮NMC两目录合并收口（cfce1b3已获限定认可）：CN-W01/CN-W02依9.29原标准复用10/11六页实网200/六条入库及已有16专用测试，审定历史OK/字段PASS，当前24/39、21/34、数值3/5。10/13失败已核实是读旧存档、注入200、强制通用web_list a[href]/div.author的零网络适配负例，原件保留，不是后来源不可达或专用provider失效。必要最小六产品映射对照标题/固定URL/原时间期号/Feed身份一致，4历史提示/4解除通知可作为真实字段，保持unknown生命周期/TZ、无港口影响，不称今天实网或24h。其他39来源不改；VN/TH/ID及三数值仅整理已有引用，不重复测试；NCHMF部分失败、VNSGN原点缺测保留。PAGASA活动正样本、ID-W02官方KODE数值、XX-W02specifications的精确下一步有现存来源，不猜URL/不请求。[收口及下一步](evidence/r2-nmc-close-2026-10-15/report.md)。无产品/迁移/生产/付费，完整门禁/GUI/S7/24h本轮NOT_RUN；该批已获限定认可，整体R2仍未通过。

前轮MY-W01审定收尾：依据9.29原R2-4/5与已有天气表复用，MY按10/10 08:30历史200/7754完整响应文本、4条既有Feed回放认可OK/PASS；不是今天实网。目录仅将同产品URL补尾斜杠，旧301证据保留，主机/许可/生产配置不扩。unknown时区/有效性、received_at、零港口影响保持；不增加独立文章URL/已知UTC/intel表/wire hash门槛，当前22/39、19/34、数值3/5，只有MY计数增加。另有界复核13天气来源：NMC专用6/6旧证据与10/13零网络generic适配负例保留，后已更正其非实网失败性质；NCHMF8成功4失败不作全成功，已修失败传播；PAGASA只有明确官方无活动状态，无活动正样本不升格。101现有provider/存储链离线测试全通过、TCP/DNS/fetch0，其他40来源原判定不改，逐项待父审。无产品源码/迁移/阈值/生产/24h/付费，产品全门禁/GUI/S7本轮NOT_RUN。[本轮报告及逐项复用边界](evidence/r2-weather-reuse-2026-10-15/report.md)。

前轮MY-W01零网络复用核验：0754Z的7688字节probe与0830Z的7754字节integration是两次实跑，旧frontier混淆已更正；0830完整response.text()与来源/4条入库有证，wire字节/hash未认证，不预设重抓。复用既有parseMetMalaysiaRows/provider/WeatherAlertSyncJob/ShippingRepository，4个批准身份、共享来源URL、首次接收received_at、原日期未知时区/有效性、No Advisory独立性及零港口影响均保留；重启/重复/query_only重开0差异。现有14+本轮3测试17通过（初次负例期望层级失败已保留修正），TCP/DNS/fetch0。R2 generic JSON与source+URL唯一键不能纯配置保留4个既有身份，接线/验收差异只列审；intel items/versions/runs0，产品/目录/身份合同未改，21/39、18/34、数值3/5不变。MY优先不代表其他来源没有既有实现。[复用报告与最小建议](evidence/r2-my-w01-contract-2026-10-15/report.md)。产品全门禁/GUI/S7/24h本轮NOT_RUN，待父审查。

前轮Loadstar/Splash RSS有界批次（2026-10-15，待父会话审查）：本地没有可证来源的完整旧XML，各10条旧派生记录不拼原文。于04:25:58–04:26:00 UTC各一次安全DNS/精确GET，共2/2，均RSS200，20417/18929完整字节仅私有ignored。复用Feed/安全解码/collector，隔离SQLite各10条，共20items/versions/metadata-only标题块；pubDate全部秒精度且明确+0000，无独立updated，既有sourceUpdatedAt回退如实保留。逐字段原日期/时区/UTC一致，重复0新增0修订，readonly+query_only重开全部字段0差异、库字节不变，离线TCP/fetch守卫0。仅这两项R2-5升至18/34（差16），21/39不变，其他39源逐项不变，数值3/5另列。产品代码仍bebe144、执行起点1833854；证据采集1项/回放2项退出0，无产品缺陷/改动，完整产品门禁和GUI/S7本轮NOT_RUN。默认关闭、许可metadata-only、无迁移/网络设置/生产/24h/真实LLM/付费；预算2次来源GET已用尽。[本批证据](evidence/r2-two-media-2026-10-15/report.md) / [18项非OK来源的下一步边界](evidence/r2-two-media-2026-10-15/availability-frontier.md)。

前轮三源RSS有界原字节取证与回放（1833854已获父会话限定认可，16/34认可）：先盘点本地未发现旧完整原XML；按新授权于04:10:40–04:10:43 UTC对MY-C01/MY-T01/PH-M01各一次安全DNS和精确GET，总DNS3/GET3，均200、7619/6185/10179字节。完整原XML只在ignored私有区；与旧10/6/10派生记录不拼接。复用现有Feed解析/安全解码/collector，隔离SQLite实际10/6/10条、26个metadata-only版本；原pubDate全部秒精度，马来两源明确+0800、PortCalls明确+0000，无updated字段，sourceUpdatedAt按既有pubDate回退。逐字段原文/时区/UTC核对、重复0新0修订、readonly+query_only重开26条全部字段0差异、库字节不变；离线TCP/global fetch均0尝试。RSS业务date_evidence列仍null，原日期字面量/offset保存在私有XML及最小字段审计，未扩迁移。仅这三项R2-5 NOT_RUN→PASS、16/34（差18），已计R2-4的21/39不增，其他38项逐源不变，数值有限历史3/5单列。无产品代码缺陷/变更，代码仍bebe1441465adfcabb9daf93cb2a8656ec1fc796，执行起点8027aeeda436faff8eb6ac3c0f0f0dd8d763f9be；仅证据验证1采集+3回放测试退出0，install/typecheck/产品lint/全量test/build/S7本轮NOT_RUN，不继承成新门禁。无registry/生产开启、网络设置、24h、真实LLM/付费，旧GUI/S7 pending。授权3次来源请求已用尽；不自动开展下一批。[本轮报告与限制](evidence/r2-three-rss-2026-10-15/report.md) / [原始回放](evidence/r2-three-rss-2026-10-15/replay-summary.json)。

前轮ONE目录/候选落地（本轮来源DNS/HTTP0）：按批准将XX-K02 URL由/en/news改为已核实的https://www.one-line.com/en/newsroom，旧URL/实际308和依据留存；目录web_list是HTML页面形态，实现json_list显式惰性内嵌JSON模式，不是新接口。已验配置加入现有默认关闭页面候选，enabled=false/persistence=disallowed，仅metadata；现11个页面候选（10web_list mapper+ONE json_list HTML模式）全部关闭，活动TMD/BMKG及默认job开关/生产允许选择范围不变。源码bebe1441465adfcabb9daf93cb2a8656ec1fc796新clone正常frozen install/scripts/build/typecheck/lint、245定向、1230全量通过/3既有跳过、3smoke全退出0，源码diff0、根保留DB/secret-file摘要不变。正式候选复用已有635664字节HTML，10条完整原字段与前轮相同，入库10/版本10、重复0新0修订、只读重开0差异；秒精度releaseDate无时区/UTC null不变，没有新的连通性或连续可用性证明。矩阵其他40来源及全部计数/状态不变，21/39、13/34、有限数值3/5；整体R2/24h未通过。仅建议MY-C01/MY-T01/PH-M01基于既有10/6/10条RSS完整派生补原XML回放，三项已计R2-4 OK，不重复增加分子；（2026-10-22 标注：此建议已过时，已由 [r2-three-rss-2026-10-15](evidence/r2-three-rss-2026-10-15/report.md) 完成 26 条原 XML 回放、矩阵 OK/PASS；不再重找原件或重跑）本轮不探测或重找已结束失败材料，Maersk请求0。[已应用目录及建议](evidence/r2-one-catalog-candidate-2026-10-15/report.md) / [新门禁](evidence/gate-bebe144-one-catalog-candidate/summary.json) / [交接](handoffs/r2-next-execution-2026-10-15.md)。前轮ONE目标验证原件见其独立证据；此前四源/P2记录仅按历史范围保留。

用户重新应用后只读核实生成21项、原17保留，四次系统DNS均公网、各精确GET一次。CN-P02=302和ID-T02=307未跟随；VN-D01=200原183913字节4条新闻，完整title属性和同锚点末尾DMY日期；MY-L01=200原124208字节，10张标题卡片无href，真实collector探针失败/写入0。当前源码355952c0e8c01266adbe692dfcfd3bca9b3c17b2继承关闭VN候选；本轮仅修复title-dmy-date语法不匹配时的通用回退，无迁移/Provider/框架或active生产范围变化。原页→隔离SQLite4 items/versions，重复0新0修订，只读重开全字段0差异，源列表日/day、missing timezone/瞬间null，不猜发布日期或港口影响。[本批结果与边界](evidence/r2-four-reapplied-2026-10-15/report.md)。

该源码全新隔离克隆frozen install正常scripts、build/typecheck/lint、195定向、1222全量通过/3既有跳过、3smoke全退出0，测试源码diff0、根保留DB/secret-file摘要不变；[精确SHA原始门禁](evidence/gate-355952c-anchor-date-repair/summary.json)。原字节私有ignored，远端只有必要派生metadata/过程/hash。TMD/BMKG seed enabled=true与生产job默认off区分，10个HTML候选enabled=false；本轮未修改网络设置/系统配置，不启生产、24h、付费或LLM，GUI/S7 NOT_RUN且原GUI仍pending。临时stack PR8/base codex/shipping-hot-r1-5保持。

Westports独立修正e4d56116cda05fe4a8dbe151040c26874b6807c1保留，RSS最新保存日2025-08-01仍STALE；Northport冲突、VN-P01无日期、NMC旧generic适配FAIL（离线负例，后已审定专用链OK/PASS）、XX-W02仅forecast/specifications未验证、VNSGN原点缺测/约61.8km独立参考边界不变。旧四源198.18 DNS阻断已由本批公网实响取代，不能当当前阻断。R1.5历史1/10用户延后、不重找；不合并部署。

本轮P2修复严格阻止title-dmy-date不匹配后回退通用日期解析，原文留存unknown；裸DMY、ISO、单独括号日期与空白/零宽标题均有负例。仅保存原页重放，四条与修前完整字段一致，覆盖不变。CN-P02正文仅相对`/btatw23_atbp/bt`、ID-T02仅`/home`，Location未保存，不确认绝对目标/同域且未重新请求。MY-L01有十张静态卡片，详情href缺失，不判断隐藏接口。[修复与边界](evidence/r2-anchor-date-review-repair-2026-10-15/report.md)。

## R2 三域例外已应用、三索引真实原页适配（2026-10-14）

当前订阅扩展/生成配置17精确例外（旧14保留），三个系统DNS均公网；09:08本轮目录索引各GET1共HTTP3，TLS/SSRF/地址固定未弱化，无retry/redirect/detail，TH-C02不重抓。最终代码355bc861d4020ba22ddd00401de709d7cee497e3：VN-P03资讯14条、VN-T01新闻3条、ID-T01最新法规可见标题/制定日8条，默认关闭metadata候选、不加入active registry/生产允许列表。原卡片标题省略号保留、不猜完整法规标题或运营影响；显式Gregorian制定日规则，不猜timezone/发布时间。初始af38350原页回放ID7/8日期、October unknown造成harness FAIL保留；只补实页literal October别名，最终同raw14/3/8入库/版本、重复new0/revised0、只读重开全部字段/日期0差异。只有当前原页metadata有限回放通过。173定向、1200全量/3跳过、install/build/typecheck/lint/3smoke全退出0，根DB/secret-file哈希不变。39≥32/整体R2仍未通过，Northport/VN-P01缺口保留，生产/24h/付费/GUI/S7未运行。[抓取、失败、更正与范围](evidence/r2-three-after-clash-2026-10-14/report.md)，[最终门禁](evidence/gate-355bc86-post-clash/summary.json)。

## R2 下一四源核查及 TH-C02 文件日期适配（2026-10-14）

代码2acfda4c8ddab3f8064d199bb3cfcf26873ff288：VN-P03/VN-T01/ID-T01均安全DNS blocked_address、HTTP0，未取得原页，不判来源本身不合格；TH-C02原目录GET1、200、115531bytes。本批HTTP1，无retry/redirect/detail/网络配置改动。TH-C02默认关闭、仅metadata，不加入active registry；复用第3列标题/link、第4列Thai佛历“文件日期”规则，不把编号/计数当日期，不声明发布时间/时区。完整原字节现collector隔离SQLite100items/100versions、重复new0/revised0、只读重开全部字段0差异；仅该原页文件日期metadata回放有限通过。原页许可未知仍只本地。155定向、1182全量/3既有跳过、install/build/typecheck/lint/3smoke全退出0，根保留DB/secret-file哈希不变。39≥32/整体R2未通过，生产/24h/付费未启用、GUI/S7未运行。[四源事实和边界](evidence/r2-next-four-2026-10-14/report.md)，[精确SHA门禁](evidence/gate-2acfda4-thai-document/summary.json)。

## R2 三源默认关闭适配与完整原字节回放（2026-10-14）

代码ca654122bcad240f090d0e675071a5e208237e8e：CN-T02政策10条、PH-C01真实标题card11条、CN-P01真正“通知公告”tab8条加入现有HTML候选配置，全部enabled=false/persistence=disallowed，不加入active registry，production仍仅原TMD/BMKG允许。PH只取h3标题link，Read more排除；新增显式Gregorian完整英文月份day规则，无宽松Date.parse/时间推断，重复URL冲突仍fail-closed。三份完整本地原字节→现collector/隔离SQLite→重复0新0修订→只读重开全部title/URL/dateEvidence核对0差异，day precision、未知时区/publishedAtnull。VN-P01全表10行日期缺失，unknown/缺字段、不详情。本轮sourceHTTP0/DNS0，未知原页许可仍只本地，不把骨架称raw。

精确代码SHA新克隆install/build/typecheck/lint、151定向、1178全量/3既有跳过、3smoke全rawexit0，保留DB/secret-file哈希不变。限三原页离线回放通过，整体R2/39≥32与全源100%仍未通过，Northport真实冲突FAIL保留；生产/24h/付费/GUI/S7未运行。[真实回放与合成边界](evidence/r2-public-index-replay-2026-10-14/report.md)，[门禁原始日志](evidence/gate-ca65412-public-index/summary.json)。

## R2 DNS 修复后四源独立只读核查（2026-10-14）

已批准四域Clash精确例外经用户重新应用，生成filter14项（原10+新4）；只读系统DNS均公网。随后目录原URL四源各GET1，07:56本批HTTP4，均200且原字节即时本地留证，既有安全DNS/TLS/SSRF未弱化，无重试/redirect/detail。CN-P01需区分要闻样本与通告栏目；CN-T02已有同li标题/link/日期观察；VN-P01真实table标题/link存在但日期样本缺口保留；PH-C01本地容器英文日期/标题/同目标双链接已留证。四源均PARTIAL、新增PASS0、完整adapter/SQLite回放未跑；39≥32未达标。上一HTTP0/DNS198.18批为历史，不称当前阻塞。[独立四源证据与最小下一步](evidence/r2-four-after-clash-2026-10-14/report.md)。产品/目录/阈值/网络设置本批未改；Northport/Thai不重抓，生产/24h/付费未启用。

## R2 两源原字节回放及明确 DNS 事实（2026-10-14）

产品/候选配置未改。Northport与10/13同hash原页经现有适配器首次/重复均duplicate_conflict、写入0，仍FAIL；Thai完整原字节现配置解析100条、隔离SQLite100版本、重复无新版本；只读重开对全部100条完整dateEvidence/身份检查0差异，day precision/localDate，publishedAt仍null。该原页离线回放有限通过，不计全P1可用性PASS。四域各一次系统DNS分别返回198.18.2.24–27，现有SSRF均blocked_address；符合fake-IP形态但不单凭结果归因代理配置，交父处理，无HTTP或网络设置更改。[结果、许可边界和已实现规则纠正](evidence/r2-two-raw-dns-2026-10-14/report.md)。原页仍仅本地；39≥32未达标，24h/生产/付费未启用。

## R2 六源有界公开观察（2026-10-14；非生产启用）

本轮目录内六源各评估一次：CN-P01/CN-T02/VN-P01/PH-C01 在 DNS 安全检查 blocked_address，HTTP0；MY-P03/TH-C01 各 GET1、200，合计HTTP2，保存响应前置哈希和脱敏标签树/同行字段关系。两源均 PARTIAL，产品适配器 NOT_RUN、原页再分发许可未知，完整原字节仅本地忽略目录；没有新增 PASS。首次 Thai form 子树误删观察已离线纠正，不据初始0计数认定无条目。Northport 旧关联 FAIL 保留，已有原结构观察不等于产品通过。无重试/重定向/详情/换路/网络设置/LLM/付费/生产开关/24h；39公开源≥32通过仍未达标。[本批证据和下一最小适配需求](evidence/r2-six-public-2026-10-14/report.md)。

> 验收分类已批准（2026-10-14 06:31:44 UTC，用户消息 Sentinel_81b542f9f60c8191a2b32b4cc8018c61）：41 项信源全部保留；34 项资讯／公告检查真实页面解析，5 项数值天气检查数据字段；付费天气、向量接口保留在原定后续阶段。R2 的 39 项公开自动源要求至少 80% 可用，即至少 32 项通过；各项缺口照实保留。真实页面／字段验收要求仍保留，分类本身不是 PASS。本批准不授权六次实网、24h 启用、付费或网络设置；下方“分类／分母未批准”均为批准前历史记录。

# Project Status — Shipping HOT / NewsNow Foundation

## R2 default-off production wiring / upstream adaptation — 2026-10-14

- Code `e5d2f0bb0aa4651984d69d280db0c2485d9467a2` (initial70a0b80 plus integer-bound validation). Actual AIHOT commit44578fa11da55f2e863900752653e0c221f6cf70 recovered read-only from retained local Git packs: real path `packages/backend/src/sources/collect.ts`, adaptIntervals. Existing cache worktrees/HEAD were incomplete, not treated as valid source; no upstream download. Blob SHA256/raw source proof and MIT licence retained. Upstream rule:7-day non-backfill daily count/7,<=0.15 uses max, otherwise round(clamp1440/(perDay*3)); free editorial15..60min. No user-designed multiplier.
- New pure adaptation runs inside the same collection job. Minimal SQLite differences: UTC daily-window boundary rather than a second daily scheduler; initial successful import excluded using first ok_items/ok_empty fetch-run time because no backfill column; only original auto extractor lineage contributes, manual-origin and current-day discoveries excluded. Target15..60minutes for the two existing free RSS info products; failure15min exponential/24hcap still wins while failing, success resets and uses target. This is faithful formula/bounds with explicit timing/backfill adaptation, not a byte-for-byte upstream transplant. Real job tick may round due dispatch; target interval is not an exact wall-clock SLA.
- Nitro plugin now supplies productionIntelOptions to existing bootstrap/registry/Runtime. Default SHIPPING_INTEL_ENABLED absent/false = disabled/empty sources/no intel dependencies executed. Enabled requires explicit SHIPPING_INTEL_SOURCE_IDS catalog IDs limited to TH-W01/ID-W01; invalid/manual/unadapted selection or missing dependencies fails closed. Real DNS promises.lookup + existing defaultTransport retain pinned-address/security/byte/CA path. No source URL/permission or user persistent env/config changed. Existing source seeds reused;39unadapted source decision/41mapping pending and not activated or countedPASS.
- Concrete database-scoped ownership is an adjacent `.intel-owner.lock` held through Runtime drain/executor end; exclusive wx acquisition, realpath canonical DB identity, token-checked release. Concurrent same-file process cannot acquire; stale/PID-age lock is never auto-deleted. Default DB is exact Nitro cwd/.data/shipping-hot-v3.sqlite3, not SHIPPING_DATABASE_PATH override. Hard-crash lock can deliberately block restart until authorized operator recovery; no age-based bypass. Only current owner removes its own lock as lifecycle release, not workspace cleanup.
- New6offline cases: verified formula/source bounds (incl fractional reject), initial/manual/today exclusion and success/failure coordination, default/incomplete/unsupported startup, actual other-process lease competition and stale preservation, pause/drain/release/manual source-row invariance, actual Nitro default-off + query_only HTTP GET with0intel runs/executors. Tests enable only injected fake transport in isolated DB; default real dependency is constructed but never invoked. Existing9bootstrap/22collector and read security suites retained.
- Exact final new clone `.tmp/intel-production-final2-build`: frozen install/build/typecheck/lint,17files167targeted,124files1156pass/3existing Windows skips,3isolated smokes allrawexit0. Initial70a0b80 also passed; final boundary tightening reran gate. Retained DB/secret-file hashes unchanged. Raw/source proof and actual Neat Freak: `docs/evidence/gate-e5d2f0b-frontend/closeout.md`.
- **Implementation locally verified, parent wiring review pending.** Actual production enabled calls0, public6batch0, paid/LLM0,24h0. No .env/production config/schema/threshold/denominator/source permission change. GUI/S7NOT_RUN; old previews untouched and no new live server launched.41classification/39public denominator still require user confirmation, NorthportFAIL/originalmaterial gaps remain. No merge/deploy/forcepush or blanket R2PASS.

## Historical R2 原验收收敛 — 2026-10-14（接线/自适应代码事实由上方新实现替代）

- 原9.29条款不扩写：R2-1是指定格式/日期/编码等单元覆盖；真实来源配置归4/5。R2-2是SSRF与分源CA隔离测试，不另加全站实网TLS硬门槛。R2-3是发送后超时/重启不重复付费与零/未配预算零调用，不把实际对账、分钟限流、unknown UI或真实实付加入通关标准。
- 仅读代码确认：成功nextSync固定seed.intervalMs，独立成功态自适应没有实现；失败15min指数退避/24h封顶及failing/成功重置已有。生产Nitro bootstrap未提供intel seeds/fetch/acquireIntelOwnership，默认disabled/empty；测试注入不是完整生产接线。生产接线是明确未完成项；原“自适应”的算法/验收含义尚须按参考实现或用户确认，不能擅把“成功态变化算法”定义为新硬门槛。本轮未实施。
- 回执“new process”测试实际同内存DB/new fake caller/context，不称真实OS重启；已有重启语义断言和双文件连接竞争证据分开。若需补持久重开证据，可离线补原重启行为，不要求真实付费或额外进程压力门槛。
- 41项P1自动库存逐项保留，建议分为普通资讯25/天气双重8/政策整页1/运营5/付费天气1/向量1；任何类型/分母解释须用户同意后再用于覆盖率，≥80%/100%原值不改。N/A建议不是PASS，也不自动把41变34或25。Northport关联FAIL与原DOM0保留。
- 完整原条款→8707019具体代码/既有日志→缺口/决策、逐源fixture许可/脱敏、下一批精确6URL×1GET/512KiB/10s/总120s及24h准备：`docs/plans/r2-acceptance-convergence-2026-10-14.md`。提案NOT_RUN，本轮请求0、实网0、收费0、功能测试重跑0，无新实现/迁移/源启用/权限变更。现有完整链不重复。

## R2 archived Runtime → GET → page SSR chain — 2026-10-14

- Code `8707019a74ac81a698d303d852a40b3c13bed489`; only `server/intel/chain.test.ts` is new relative to the accepted79fc6c8 production tree. No business/UI/migration/provider/config/permission changes. Existing separate tests already covered real TMD collection/dedupe, Runtime scheduling/lifecycle, read-only HTTP and synthetic SSR; this test joins their interfaces in one execution rather than replacing them.
- Real approved TH-W01 TMD2026-10-10 stored bytes (fixture path/hash in adjacent chain-result evidence) travel through existing registry-generated intel job/BackgroundRuntime.runNow, secure fetch with injected DNS/transport bytes, existing Feed parser and7SQLite items. Literal Heavy Rain URL/title/publication `2026-10-09T16:00:00.000Z` and allowed full Feed body asserted. Repeated run adds0versions; one explicitly synthetic revision adds1immutable version. Synthetic503 keeps prior pointer/rows and source failing; synthetic checked_empty leaves the entire source row unchanged; valid synthetic empty RSS is ok_empty and retains prior items. Five actual local task invocations, not24hours/scheduled-live proof.
- After Runtime shutdown/ownership release, native SQLite closes/reopens without initialization/recovery. Actual H3 GET list/current/historical/checklist runs under PRAGMA query_only, before/after all-table snapshots equal. Real React Query caches are populated from actual HTTP JSON and the actual ManualIntelPage is SSR-rendered. Shell and unused legacy page only are stubbed; read query function is a throwing tripwire and is not called. HTTP data/state/query hooks are not fabricated. Stored revised title/source link/original published time appear in saved partial SSR. No actual DOM events/styles/pixels/browser acceptance.
- External TCP connects and non-loopback fetch are blocked by process-local test guards; fetch transport is bytes only and DNS is injected. No external attempts observed, no LLM/paid usage; local intel_collect capability accounting exists and is not misreported as zero Provider invocation.7source rows are archived replay, not live notifications or confirmed port impacts. Revision/503/empty/check operator are synthetic and identified as such.
- Fresh exact code clone `.tmp/intel-chain-final2-build`: install/build/typecheck/lint,13files130targeted,122files1150pass/3existing Windows skips,3isolated smokes all rawexit0. Targeted and full runs each generated chain proof. Initialde793ce gate typecheck FAIL (test imported server aliases from frontend project), later phases NOT_RUN; test moved to the server project, HTTP result types added, view loaded at runtime while production view remains app-typechecked. Failed evidence retained. Final raw logs, chain metadata and partial HTML: `docs/evidence/gate-8707019-frontend/`.
- **Offline chain parent limited review accepted; overallR2 incomplete.** Visual/keyboard/live events/widths/S7 NOT_RUN. Existing4488/feed preview still serves79fc6c8 unchanged production code; no new production build/preview switch was needed. SSR artifact is not an interactive preview. Old previews, raw/evidence logs, clones and isolated DBs retained; no network source fetch, live/paid run, merge/deploy/force-push.

### R2 remaining acceptance — final reuse audit 2026-10-15（原9/29标准不变）

当前逐条原文、范围判定和权限动作以[最终验收审计](evidence/r2-final-reuse-audit-2026-10-15/acceptance-and-next-actions.md)为准；`docs/plans/r2-acceptance-convergence-2026-10-14.md`保留作历史对照。原≥80%/100%和已批准39/34/5口径不变，本地审计建议不替代主会话正式验收。

| 项目 | 原标准/已有码证据 | 真正剩余与边界 |
| --- | --- | --- |
| R2-1 | PASS：原指定单元合同已有覆盖；RSS/Atom/RDF、HTML/JSON、显式日期/unknown、编码、URL、修订、白名单。引用954c831既有全量日志，本轮未跑测试。 | 不把真实源100%配置/回放追加为本条条件；原实际来源缺口归4/5。 |
| R2-2 | PASS：私网/跳转私网阻断与分源CA单元已有；保护沿既有secure fetch。 | scope仅该安全链/单测；实际源CA与真实TLS握手未验证，不新增全站握手门槛。 |
| R2-3 | PASS：既有fake-caller测试：零/未配预算零调用、发送后超时unknown不重发、复用已收响应、启动恢复/过期模拟。 | “restart”用例是在同一测试DB重建caller/context，不冒充真实OS重启/实付验证；双连接测试也是同进程。通用业务caller未接；不新增实付/分钟限流/unknown UI门槛。 |
| R2-4 | FAIL：批准口径41保留，公开自动39；25 OK /7 PARTIAL /1 STALE /2 BLOCKED /4 NOT_RUN，即25/39，至少32，差7。 | 14非OK逐源条件保留，必须获新的有界任务后才能复核；不靠HTTP200或本次文档审计提高分子。 |
| R2-5 | FAIL：资讯/公告24/34，24 PASS /2 FAIL /1 PARTIAL /7 NOT_RUN；历史数值3/5独立，不冒充资讯字段全覆盖。 | 还差10源真实结构字段链。unknown日期不补造，缺href/同URL冲突不绕过；完整原件只在许可范围保存。 |
| R2-6 | PASS：本次静态审计建议PASS：52行§5.3映射、唯一通用RSS/Runtime/月度预算决策且无第二预算/任务队列表。 | 仅本地审计结果/建议，主会话正式独立认可pending；不等于整份上游或整个R2已完成，collector cursor对应关系仍需裁定。 |
| R2-7 | BLOCKED：R3前允许纯手动；manualSubmit/检查清单/旧版本/精确产品许可及native/HTTP/SSR已实现、已有测试。 | 真实表单/键盘/宽度/浏览器交互及当前R2 GUI/S7未验。不得用SSR或旧S0–S8冻结S7代替；不新增本轮AI识别/真实付费条件。 |
| R2-8 | NOT_RUN：实际连续24h未启动，当前生产选择只允许TMD/BMKG且默认off。 | 需要用户独立明确授权；2源观察只能覆盖2/39，不替代原P1全体要求。完整配置/选择范围扩展须另批，见只读提案。 |

额外对账/频率上限/unknown管理/实付/多进程压力是已知限制或后续范围，不擅升为R2-1/2/3新标准。原实施要求的“自适应抓取频率、现有Runtime定时、付费回执/统一预算”仍保留，不能因删除额外门槛而漏掉真实实施缺口。原R2-3切片registry/GET未做项已被后续实现取代。历史1/10用户延后，不重找。

## R2-7 P2 license / attribution repair — 2026-10-14

- Code `79fc6c84b29497c869e029d27130ac02c8c04251` fixes the two parent-review findings in f312a00, without migration or new permission. Manual body allowance now requires an exact existing verified Feed product URL: TH-W01 `https://www.tmd.go.th/en/api/xml/CAP` (existing full) and ID-W01 `https://www.bmkg.go.id/alerts/nowcast/en/rss.xml` (existing excerpt). Existing Feed canonicalization removes tracking/fragment/trailing slash before comparison; unrelated query parameters or same-host story pages do not acquire body rights. Effective permission is the smaller of DB permission and existing product permission. Other/unknown manual sources remain metadata-only, even if a source-level policy were broader. Non-empty out-of-product body is rejected; metadata can still be saved. Checklist/UI disclose product scope. No source permission was broadened.
- Provider-free GET applies the same bound to manual versions, including formerly stored out-of-product bodies: returns metadata only while leaving immutable rows untouched. Automatic versions retain their original existing source contract; manual/automatic identity is determined from version audit, not extractor text. `getManualVersionAction(source,item,version)` queries identity independently of audit display20; current-list and historical detail use it. Selected version's actor/time are explicit in DTO/UI.23 submissions followed by automatic version prove old manual identity survives while automatic identity stays null; selected old version can be read even outside the first20 version-list page.
- Clean exact-SHA fresh clone `.tmp/manual-p2-final-build`: install/build/typecheck/lint,12files129targeted,121files1149pass/3existing Windows skips,3isolated smokes all rawexit0.50manual-related focused cases include3new regressions: exact CAP/BMKG/product downgrade,23-action historical/automatic identity under query_only, and legacy out-of-product read clipping without writes. Previously proven migration/FK/atomic/check-empty/unknown-publication/same-origin boundaries remain covered. Logs and actual Neat Freak: `docs/evidence/gate-79fc6c8-frontend/closeout.md`.
- New preview `http://127.0.0.1:4488/feed`, PID65236, `.tmp/manual-p2-preview-79fc6c8`:68loopback checks PASS, including same-host negative cases, legal Feed product positives and early-version attribution after22later submissions. All records synthetic; no source-site/license re-verification, LLM or paid call. Old4477/4482/4483/4484/4485/4486/4487 previews and3policy fixtures preserved. Usage/receipt/run/policy/calendar counts unchanged, not packet-level egress proof.
- **Visual/live UI events/keyboard/widths/S7 NOT_RUN; parent read-only P2 review accepted within limited scope; overallR2 incomplete.** No migrations, real-source activation, new license, permission/production setting change, merge/deploy/force-push or next slice. Audit display20/list50/versionsfirst20 limitations remain; direct version identity is no longer truncated.

## Historical R2-7 manual intel slice — 2026-10-14 (license/identity superseded by P2 repair)

- Code `f312a002445f788ed3322dd20273fa0dfd3b01cd` (c1c79d5 implementation, a974de7 URL/CLI repair, f312a00 demo-token styling). User explicitly approved one schema addition at 2026-10-14 04:15 UTC, message `Sentinel_f5a7de1612248191acd792729e3262d5`. Migration028 alone expands manual kind and adds `intel_manual_action`; old migrations/data/operator history are not rewritten. Catalog39 manual entries are inactive, metadata-only by default; two already-approved licensed sources are inserted only if absent, disabled, without overwriting existing health or permissions. Historical XX-W06 remains non-enterable.
- Explicit localhost/same-origin JSON POST `/api/shipping/intel/manual` accepts manual submit or checked-empty. No URL fetch, extraction, LLM, usage booking or new scheduler. Mandatory self-entered operator is not authenticated identity; server entry time is distinct from original publication, which stays null when unknown. Existing Feed URL canonicalizer, licensedBlocks, IntelRepository transaction, immutable versions and current-pointer restoration reused. Audit and item/version/pointer commit or roll back together; request retries reuse their result, conflict409; successful checks do not mark automatic health successful. Failed writes leave previous content/check history intact; failed attempts are not persisted as successful actions.
- GET checklist/items/detail are provider-free and do not initialize or write. Manual provenance belongs to the selected/current version; historical automatic versions do not acquire invented manual actors. Checklist shows catalog URL/focus, category/priority-derived suggested cadence, last successful check/entry or no record. Cadence is a UI suggestion, not an activated schedule. URLs are opened only by explicit user click. Missing catalog URLs cannot accept arbitrary-domain items. Unknown manual content licenses allow metadata only, not pasted body; existing TMD full/BMKG excerpt policies remain unchanged.
- `/feed` now defaults to stored intel/manual-entry surface in the existing demo shell. Existing Feed/weather alerts remain accessible by explicit switch. Plain text only, HTTPS/known hosts/no credentials or credential query keys, bounded inputs; HTML/entity-looking inputs rejected and React escapes stored text. Form inputs survive failures; retries retain submission IDs. List capped50, action history20, version selector uses existing paginated GET (first20); broader pagination/real GUI acceptance not claimed. No automatic risk/official-impact confirmation or AI-filled fields (R3 pending).
- Exact clean code fresh clone `.tmp/manual-intel-final3-build`: frozen install with scripts/build/typecheck/lint,12files126targeted,121files1146pass/3existing Windows skips,3isolated smokes all raw exit0. 47focused cases (31new tests relative to prior suite) include schema27 preservation and schema28 rollback/FK/retry, request replay/conflict, revisions/A-B-A, atomic audit failure, checked-empty, licenses, URL canonicalization/input/XSS, real H3 same-origin writes and query-only GET, plus2synthetic SSR cases. Initialc1c79d5 native smoke FAIL was a same-name sources.ts/directory CLI resolution defect, repaired by explicit `.ts` imports; failed evidence retained. a974de7 gate also passed; final styling triggered exact-SHA rerun. See `docs/evidence/gate-f312a00-frontend/closeout.md` and adjacent raw metadata/stdout/stderr.
- New isolated preview `http://127.0.0.1:4487/feed`, PID14476, cwd`.tmp/manual-preview-final-r2-7`;41loopback/API/assets checks PASS. Samples are visibly synthetic manual notices only, not actual official notifications or live-source validation; original3policy fixtures and old4477/4482/4483/4484/4485/4486 previews retained. Runtime/providers/translation off, minimal OS environment, no project env/secrets. Protected calendar/policy/usage/receipt/run counters unchanged; counters alone are not packet-level egress proof.
- Offline/local API verification PASS; **browser visuals/events/keyboard/widths/S7 NOT_RUN; independent parent review pending**. R2-7/overall R2/R5 not blanket PASS; no merge/deploy/force-push or production switch. Real source/license expansion, R3 automatic fields and live execution remain outside this slice.

## Existing calendar demo-source adaptation — 2026-10-14

- Code `2b988bca8574247c277b1ed7aabc14525d973515` (initialc6604cc plus unknown layer-count fix). Existing left-country/month/day component and GET reference/promotion/policy services reused; direct scoped demo annual-ref CSS copied. Heading/Today/unopened risk layer adapted; existing multi-country, workday filter, CN-only policy flag and2026–2027 date boundaries retained. No demo dates/risks/preparation windows, new backend/generator/DTO/schema/provider/date/source/paid/production switch.
- Existing pending/anchor/window status and E-R04/E-R06 gaps retained. Policy fixture/local-zone/localToday and stored confirmation notes disclosed; no re-verification or client date-derived activation. Error responses no longer show cached records/zero counts as success. Loaded empty, loading, missing year, no-country and error remain distinct.
- Exact clean-SHA fresh-install gate: install/build/typecheck/lint,79targeted,full118files/1115pass/3existing Windows skips,3isolated smokes all exit0. Initialc6604cc gate retained separately. Eight actual-page synthetic SSR cases cover filters/layers/boundaries/empty/error/CN/fixture/timezone but not live event interaction. Actual Neat Freak and raw logs: `docs/evidence/gate-2b988bc-frontend/closeout.md`.
- New isolated preview `http://127.0.0.1:4486/calendar` PID64764;28loopback HTTP/API/assets checks pass, reference/promotion/policy responses identical to old4485, original3fixture policies retained and read counts unchanged. Bundled reference dates are separate from synthetic cache/policy samples; no new real-date validation or generation. Old previews4477/4482/4483/4484/4485 untouched; credentials/project env absent and Runtime/providers/translation off.
- **Visual/keyboard/widths/S7 NOT_RUN; parent read-only limited review accepted (2026-10-14).** No workaround of browser restriction, no true full calendar/country/R1.5/R2/R5 PASS, no merge/deploy/force-push.

## Port notice metadata P2 repair — 2026-10-14

- Code `180f919ebdcbf350a23a75d28bd2efbcf5765f67`: existing publication/unknown-time/first-receipt semantics and stale/sourceStatus/persisted lifecycle labels restored on demo port notice cards. received_at never becomes publication; no date-derived expiry/state, backend/DTO/schema/source/weather/reference/rule changes. Four synthetic SSR regression cases; no calendar or new slice.
- Exact clean-SHA fresh-install gate: install/build/typecheck/lint,59targeted,full117files/1107pass/3existing Windows skips,3isolated smokes all exit0. Actual Neat Freak and raw logs: `docs/evidence/gate-180f919-frontend/closeout.md`.
- New independent preview `http://127.0.0.1:4485/ports` PID11600, old previews and original isolated policy samples retained; no credentials/project env and Runtime/providers/translation off.54HTTP/API/assets checks pass, but all eight approved-port forecasts are empty: read/empty-state proof only, not actual weather coverage or browser switching.
- **Visual/keyboard/widths/S7 NOT_RUN; parent review pending.** No bypass of browser rejection, real source/paid/LLM calls, merge/deploy/force-push; no stage-wide PASS.

## Demo ports / existing weather slice — 2026-10-14

- Code `11aa1162a286d96bdc7a44a2f61a95d3d2a886e8`: `/ports` and `/ports/:id` adapt actual demo eight-port selection/header/announcement-weather columns/table CSS. Existing cache APIs, port watch and tropical-cyclone display reused. Forecasts remain hourly/current with API units and missing values; no daily aggregation, fake shutdown/risks/delay or frontend threshold recomputation.
- Weather presentation extracted without dropping source/window/precipitation/rule/stale/failure disclosures. VNSGN original point and ADR-009 independent engineering reference remain separate, with reference distance/grid/attempt/success/history/coverage; reference marine values never fill original-point rows. Focus directory is scope, not evidence of current data. Regional weather and R5 country/event/calendar summaries remain unopened.
- Minimal read compatibility: approved focus IDs can read existing weather/reference cache even when absent from operational snapshot; no port insertion or synchronization. Missing unapproved IDs still404. Schema,provider,threshold,sampling,source/budget/production configuration unchanged.
- Exact clean-SHA fresh-install gate: install/build/typecheck/lint,55targeted,full117files/1103pass/3existing Windows skips,3isolated smokes all exit0. Original gate completed during a temporary transport disconnect; recovered metadata inspected, no duplicate gate. Actual Neat Freak/raw evidence: `docs/evidence/gate-11aa116-frontend/closeout.md`.
- New isolated preview `http://127.0.0.1:4484/ports` PID52080; original4482fixture DB copied, policy samples retained, credentials/project env absent and Runtime/providers/translation off.54loopback HTTP/API/assets checks passed including eight reads, unknown404, three existing snapshot DTOs/statuses unchanged and read-count preservation. Old4477/4482/4483 previews untouched.
- **Browser/visual/keyboard/mobile/S7 NOT_RUN; parent review pending.** No workaround of rejected CDP path, no source or paid/LLM requests, no new real-data evidence, no R1.5/R2/R5 overall PASS. No merge/deploy/force-push.

## Demo overview correction / same-round review repairs — 2026-10-14

- User screenshot comparison showed the previous default homepage was still legacy HOT, and navigation had duplicate home/event entries. Earlier shell/policy adaptation did not meet the requested overall demo structure. Code `c3e08408623c69a3a071d761ed0300659644bd68` now mounts the actual demo country-overview framework at `/`: six ordered country cards, judgement/status legend, banner and attention panel. Single navigation preserves seven routes. Risk fields explicitly unevaluated/unopened; no fake severity/count/delay/AI output. Original reference hash unchanged; legacy HotPage unmounted.
- Parent review repairs: original motion preference hook/storage/html class and MotionConfig/native switch restored; real policy published/effective CSS mappings fixed;<=1280px policy panels stack and row/status content wraps. Mid-width overflow was a static risk, not reproduced visual evidence. Policy APIs/schema/timezones/fixtures/business rules and backend stage gates unchanged.
- Fresh exact-SHA frozen-install gate: install/build/typecheck/lint,46 targeted, full116files/1096pass/3existing Windows skips and3isolated smokes all exit0. Actual Neat Freak and raw evidence: `docs/evidence/gate-c3e0840-frontend/closeout.md`.
- New preview `http://127.0.0.1:4483/` (PID15768),18loopback HTTP/API/resource checks pass. Copied4482 isolated DB preserving original3policy fixtures and versions; disclosed fixed test clock, no credentials/project env, Runtime/providers/translation off.4477 and4482 unchanged.
- **Browser/pixel/real keyboard/mobile/S7 NOT_RUN; full UI acceptance pending.** Executor did not independently view the two user attachments; used parent's reported screenshot observations and original HTML. No workaround of rejected browser path. Country framework open does not imply R4/R5 risk aggregation or R2/source qualification PASS. DraftPR8 review pending; no merge/deploy/force-push.

## Historical first demo-source frontend / manual policy slice — 2026-10-14 (superseded homepage/navigation)

- User requested frontend/backend parallel progress: frontend adapts the selected demo source; backend remains on the2026-09-29 plan, modules open according to actual capabilities. Code `3fb3ad3dd0d6435c7d36376c579de238b6ecfa3c` (initial7666890 plus cached-read-error repair), draftPR8 stacked on R1.5.
- Reused demo palette/sidebar/mobile nav/filter tabs/policy list/detail CSS and structure; reference SHA256 `23d6efbb343182eba93caa74a4b1ca1657bab25f414fb873d9c448efe98b51b7` unchanged. Seven existing pages remain reachable. Country overview, independent weather and merged risk-event modules unopened; manual policies use existing APIs/validation/timezones/fixture and version semantics. No hardcoded demo counts/AI output, new backend/schema/dependency/source activation or paid work.
- Final isolated fresh-install gate: install/build/typecheck/lint,28 targeted tests, full115files/1090pass/3existing Windows skips and3isolated smokes raw exit0. Initial7666890 missing`.tmp` failure remains archived; environment corrected, no product/test relaxation. Evidence/actual Neat Freak: `docs/evidence/gate-3fb3ad3-frontend/closeout.md` and adjacent raw logs.
- Built-server HTTP32pass on `http://127.0.0.1:4482/policies`; synthetic S7/policy fixtures only, fixed test clock explicitly disclosed, no credentials/project env, Runtime/translation/providers disabled, independent cwd/build. Existing4477 was not replaced/rebuilt/restarted.
- **Browser/pixel/mobile/keyboard/S7 NOT_RUN; full UI acceptance pending.** Custom CDP action was rejected by automatic approval; official browser unavailable, no bypass. Source adaptation/non-browser continuation explicitly approved. Implementation is available for parent/user review, not a full frontend-stage PASS. R1.5 and R2 remaining gaps unchanged; R3–R5 targets not promoted. No merge/deploy/force-push.

## Shipping Risk Intelligence — R0 Baseline, Decisions & Authorization — 2026-10-09

- **阶段 / 验收 ID：** R0 / R0-1–R0-3（`docs/plans/shipping-hot-risk-intelligence-2026-09-29.md` §6）。
- **现役计划：** `docs/plans/shipping-hot-risk-intelligence-2026-09-29.md`（`APPROVED` 2026-09-30）；信源目录 `docs/intel-source-catalog.md`。
- **分支：** `codex/shipping-hot-r0-baseline-decisions`（自 `main@88990f3`）；**未合并**（按用户指令）。
- **环境（门禁 G）：** Windows 10；Node `v24.15.0` / ABI `137`；pnpm `10.30.3`；`SHIPPING_DATA_MODE=mock`；隔离 cwd 下 `.tmp/` 父目录已创建；未打开保留库做写入验收。
- **R0 实现（文档）：** ADR-006/007/008 新增；`AGENTS.md` 现役计划指针与 R0 边界；`docs/architecture.md` 风险情报 change contract；本区块决策摘要。9/15–9/18 未提交船舶关注改动已按 2026-09-30 放弃；备份 `.tmp/backup/uncommitted-vessel-work-2026-09-30.patch` 存在（未跟踪，本机）。
- **已确认决策（2026-09-30，写入 ADR/status）：**
  - 下线船舶搜索/关注、AIS、航次/ETA（执行在 R1，ADR-006）。
  - 港口维持现有 8 个，不扩展；不做末端城市粒度。
  - 对话模型 DeepSeek；向量阿里云百炼（方案 A）；合并二次确认可用另一家（通义千问/Bailian 绑定）。
  - 计划 §5.4 依赖（`zod`、`@mozilla/readability`+`linkedom`、`undici`、`p-limit`）**批准在后续阶段按需加入**，R0 不安装。
  - LLM 月度预算由用户在设置页填写；未配置则零调用（R3-5）。
  - S6 商业船期维持 `DEFERRED / NOT_REQUIRED_FOR_CURRENT_SCOPE`。
  - 演示/开发阶段 Open-Meteo 等免费层可继续；**上线前 L 阶段**逐源商业授权（见 ADR-008）。
- **验收证据：**
  - **R0-1 工作区干净：** 阶段开始前 `main` `git status` → `nothing to commit, working tree clean`（2026-10-09）。R0 交付提交后 `git status` 见下「R0-1 提交后工作区」→ **PASS**（仅已知未跟踪本机路径，无意外修改/暂存）。
  - **R0-2 三份 ADR 用户批准：** 用户 **2026-10-09** 明示批准 ADR-006/007/008；三份 ADR 状态 **Accepted (user sign-off 2026-10-09)** → **PASS**。
  - **R0-3 决策写入 status：** 本区块 + ADR 正文 → **PASS**（以本文件为权威）。
- **门禁 G：** **PASS（沿用）**——全量 G 已于 2026-10-09 在本分支跑通（76 files / 824 tests）；**此后仅文档/ADR/规则改动**，收尾只重跑 `pnpm lint` 与 `git diff --check`（见下「R0 收尾增量检查」），**未**重跑 build/typecheck/Vitest。
- **Neat Freak：** **pending**——`scripts/audit-inventory.sh` 需要 Bash，本机无 Bash，**未执行**真实 Neat Freak 机械盘点；按 `AGENTS.md` 不得以「手动等价检查」替代后宣称 PASS。手动文档/规则一致性核对见下，仅作**补充证据**。
- **结论：** **R0 = PASS（洁癖收尾 pending：audit-inventory.sh 不可用）**。**不得进入 R1** 直至用户另授权 R1 实施（含迁移与删代码）；未推送、未合并。
- **交付提交：** 单 commit `docs: record R0 baseline decisions and ADR-006/007/008`（2026-10-09；分支 tip 见 `git log -1 --stat`；7 files，+220/−6；含 ADR-006/007/008、`AGENTS.md`、`docs/architecture.md`、本区块、`article-service.test.ts` 墙钟夹具）。
- **数据模式：** 无 schema/Provider/Runtime 变更；无付费调用。

## Shipping Risk Intelligence — R1 Retire Vessel / AIS / Voyage — 2026-10-09

- **阶段 / 验收 ID：** R1 / R1-1–R1-6（`docs/plans/shipping-hot-risk-intelligence-2026-09-29.md` §6 R1）。
- **分支 / PR：** [PR #5](https://github.com/rallsix66/Shipping-HOT/pull/5) 已 **merge commit** 合入 `main`（**`39561d89ba723ad8442a1a4323667591a61a57d1`**，2026-10-09；自 `main@8609cb5`）。
- **标签：** `pre-r1-vessel-removal` @ `8609cb5` 已推送 origin（仅标签，未推 main）。
- **范围：** ADR-006 执行——迁移 014 归档表、删除 vessel/AIS/voyage 代码与路由、port-only `POST /api/shipping/watch`、S7 夹具/验收改写、恢复文档 `docs/archive/vessel-capability-recovery.md`。
- **验收证据：**
  - **R1-1 残留 grep：** **PASS（按批准的五行例外）**——用户 **2026-10-09** 确认 `8d6cba2` 提案：仅 **3 文件 / 5 行**（精确路径 + 行号 + 整行正文；**非**整文件豁免、**非**原始全树零命中）。权威表：`docs/plans/r1-1-grep-exception-proposal.md`（**APPROVED**）；9/29 主方案 §6 R1-1 口径已同步。**`src/`** 严格零命中 **PASS**；**`server/`** 仅上述五行。机械检查 `test/r1-retired-surface.contract.test.ts`：**9/9**（closeout 复跑 2026-10-09 @ `8d6cba2` 基线；实现 commit `8d6cba2`）。
  - **R1-2 门禁 G（PR #5 round-3，2026-10-09）：** `pnpm install --frozen-lockfile`、`pnpm build`、`pnpm typecheck`、`pnpm lint`、Vitest → **58 files / 475 passed | 3 skipped**；`pnpm smoke:p0-native` → **PASS**。基线 `main@8609cb5`：**76 files / 824 tests**。相对 main 的 `*.test.ts` 差异（`git diff 8609cb5..HEAD --name-status`）：**删除 21**、**新增 3**（`scripts/r1-migration-copy-guard.test.ts`、`server/middleware/retired-spa-routes.test.ts`、`test/r1-retired-surface.contract.test.ts`），其余为港口化 **修改**；现役合计 **58** 个测试文件，**不以恢复 824 条为目标**。
  - **R1-2b 删除测试 → 现役断言映射（main@8609cb5 → 本分支）：**
    - Readiness 现役 Job 集合 / 缺失·禁用 / 工具链 / 多源 Feed / Translation 不参与硬门禁 / 官方天气边界 → `server/services/v3-readiness.test.ts`（原 `v3-readiness.test.ts` 中船舶/AIS/航次/Vessel Search 用例**未**恢复）。
    - 日历跨重启迁移、来源隔离、DB 不可用拒绝写入 → `server/shipping-store.persistence.test.ts`（Mock 事件边界港口化；原 vessel 混合用例删除）。
    - Feed 过期投影、history 筛选顺序 → `server/database/shipping.test.ts`（原同文件用例迁回）；Feed 只读 + history 读边界 + 无 vessels 字段 → `server/shipping-store.read-only.test.ts`。
    - 日历 reconcile → `server/shipping-store.test.ts`；日历缓存 skip/覆盖 → **保留** `server/runtime/calendar-sync-job.test.ts`；官方天气任务边界 → **保留** `server/runtime/weather-alert-sync-job.test.ts` + `v3-readiness.test.ts` 天气告警段。
    - Runtime 单例 bootstrap（无 AIS Job）→ `server/runtime/bootstrap.test.ts`；迁移副本路径 → `scripts/r1-migration-copy-guard.test.ts` + `resolveDatabaseFileIdentity`。
    - `server/services/real-data-gate.test.ts` **仅**覆盖 Real 零 Mock 扫描，**不**替代 Readiness/Repository/Runtime 上表职责。
  - **R1-3 迁移 014：** 守卫断言已对齐真实拒绝顺序（symlink→保留库先 **escapes .tmp**；hard link / symlink→hardlink 组合 → **hard link**）。**Windows 本地：** Vitest 守卫 **9 passed | 3 skipped**（文件 symlink **未验证**，`EPERM`）。**Linux CI（PR #5 合并后失败 run，仍有效子集证据）：** [run `37903089115`](https://github.com/rallsix66/Shipping-HOT/actions/runs/37903089115) → `scripts/r1-migration-copy-guard.test.ts` **12/12**（ubuntu-latest，无 skip）。迁移副本验收 **沿用** round-3（`.tmp/r1-migration-gate` 双 pass，schema **14**）。
  - **R1-4 浏览器 / S7：** **沿用** round-3 证据 `E2E_S7_DIR=.tmp/s7-local-r1-review-4` → **124 / 0 FAIL**（`.tmp/s7-local-r1-review-4/s7-integrated-evidence.json`）；本次补丁未改 `retired-spa-routes` / S7 脚本。
  - **R1-5 启动日志：** 隔离 cwd 启动 `dist/output/server/index.mjs`，日志仅 `runtime started { jobs: 5 }`，**无** `ais-tracking` / `voyage-sync` / `ais-area` 等已下线任务名 → **PASS**。
  - **R1-6 标签与恢复抽查：** origin 标签 `pre-r1-vessel-removal` 存在；`git worktree add .tmp/pre-r1-verify pre-r1-vessel-removal` + `pnpm exec vitest run server/providers/ais/index.test.ts` → **4/4 PASS**；worktree 已删除 → **PASS**。
  - **Neat Freak closeout（R1 收尾）：** 技能 `C:\Users\Administrator\.claude\skills\neat-freak\SKILL.md`（v3.0.0）；配套脚本原缺失于 `<repo>/scripts/audit-inventory.sh`，已从 skill bundle **同内容补齐** 于本分支 closeout commit。盘点执行：`"C:\Program Files\Git\bin\bash.exe" scripts/audit-inventory.sh "<repo>"` → exit **0**（`generated_at=2026-10-09T07:53:15Z`，`head=8d6cba2`，`status_entries=0`）；closeout 前亦曾用 skill 绝对路径跑通同一脚本。**未**删除清理候选（`.tmp/` 诊断副本、未跟踪 patch 等保留）。知识同步：本 commit 更新 `docs/status.md`、`docs/plans/*` R1-1 口径、`AGENTS.md` R1 状态 → **PASS（R1 范围 inventory + 文档对齐）**。
  - **R1 closeout 复验（2026-10-09）：** `test/r1-retired-surface.contract.test.ts` **9/9**；`scripts/r1-migration-copy-guard.test.ts` **9 pass | 3 skipped**（文件 symlink **未验证**，本机 `EPERM`；**未**放宽断言、**未**新增 CI）。
- **合并后 CI：** PR #5 首次 run [`37903089115`](https://github.com/rallsix66/Shipping-HOT/actions/runs/37903089115)（`rg` 缺失）→ PR #6 修复 merge **`b9281749c81aa1f8bca6473a029b04876afe8d64`** → [`37909305808`](https://github.com/rallsix66/Shipping-HOT/actions/runs/37909305808) **`checks` + `e2e-windows` 均 success**（Ubuntu **484/484** 测试；S7 证据 artifact 已上传）。
- **结论：** **R1 = PASS（已合并 main；CI 全绿 @ `b928174`）**；**R1.5 进行中**（见下）；保留库未动。

## CI — Ubuntu ripgrep for R1-1 contract tests — 2026-10-09

- **状态：** **已合并** [PR #6](https://github.com/rallsix66/Shipping-HOT/pull/6) → `main@b928174`；CI [`37909305808`](https://github.com/rallsix66/Shipping-HOT/actions/runs/37909305808) 两 job 全绿。

## Shipping Risk Intelligence — R1.5 基础功能增强 — 2026-10-09（进行中）

- **基线 / 分支：** `main@b928174`；开发分支 `codex/shipping-hot-r1-5`（独立 PR，**未合并**）。
- **依据：** 9/29 主方案 §4.8、§6 R1.5；ADR-008；`docs/intel-source-catalog.md`。
- **Foundation（PR #7，`codex/shipping-hot-r1-5`）：**
  - 迁移 **015** + Vitest `015-ops-weather-calendar-policy.test.ts`（fresh **v15**、v14→v15 升级保留 `ports` 行、重复执行 idempotent）。
  - §4.8 规则引擎：**阵风阈值统一为 m/s**（13.9 / 17.2 / 24.5）；输入 `windGustMs`；NaN/Infinity 视为缺失；边界与 **30 km/h 不误报** 单测。
  - **R1.5-2：** **PASS（夹具/测试范围）**（2026-10-10 第三轮）— §4.8 官方预警两行已实现：**WR-O01**（与港口关联的官方预警，等级取官方，以原文为准）、**WR-O02**（暴雨/洪水/热带气旋预警覆盖主要城市 → 派送潜在影响）；WR-S01..S05 + WR-O01/O02 都有命中/不命中夹具（`weather-impact-engine.test.ts`、`official-alert-impact.test.ts`）。**真实官方预警证据 NOT_RUN**：TMD/BMKG/JMA 仍 `live_pending`，MetMalaysia/NCHMF/PAGASA/中央气象台未接入；WR-O02 主要城市清单暂时保持为空（用户 guoyong lai，Grok Bot 聊天，2026-10-10 12:21 UTC+8，原话「先保持空值」；范围映射仍待办）。第四轮小修：有效性白名单（缺信息不命中）、WR-O02 按信源目录核对发布国并只认结构化区域字段 `weather.alertRegion`、面板 `officialAlertImpacts` 正反测试；VNSGN 已核对现行 01/2026/TT-BXD 原文（只证明区域，尚未核实到官方代表点），线上不触发。门禁（`aa1d12a`）：install/build/typecheck/lint/Vitest(606/3 skip)/smoke/S7/audit 均 exit 0；live 第 3 次 exit 2 = BLOCKED（83/84，仅 VNSGN）。清单与证据：`docs/evidence/r1-5-2-3-official-warning-rules-2026-10-10.md`。
  - **R1.5-3：** **PASS（测试）** — 预警原文写「港口关闭/已停工」时也只产出 `potential`/`system`；7 条规则在极端输入下都只产出 `potential`；守卫拒绝伪造的 `implemented`。
  - **TH-W01 TMD CAP（2026-10-10）：** 官方入口是 RSS 索引，链接到 CAP 1.2 正文。已按 CAP 字段推导生命周期：只用 Actual；Update/Cancel 按 references 让旧消息失效；expires 决定是否生效；严重度做了映射；覆盖区域只认 ISO3166-2 geocode。删掉了原来无条件写 `active=true` 的代码。链路已接通：解析 → provider → SQLite → 面板服务层（不含 HTTP 和浏览器）。本轮没有修改任何生产开关（`enabled`/`liveStatus`/环境变量都没动）。代码配置事实（`server/providers/weather-alerts.ts` `officialWeatherAlertSources`，HEAD 时点）：TMD `enabled: true / verified_live`，BMKG `enabled: true / verified_live`，JMA `enabled: false / live_pending`。运行时只在 real 模式且 `SHIPPING_WEATHER_ALERT_PROVIDER=public|experimental` 时注册预警同步任务（`server/runtime/registry.ts`），`public` 只跑 verified_live 源。复审修正：CAP 正文只允许 `https://www.tmd.go.th/uploads/CAP/en/`，拒绝重定向；Update/Cancel 要求 sent 可解析且不在未来才生效；正文失败按生产配置使整次运行失败、已有记录转为 stale/failed。证据：`docs/evidence/th-w01-tmd-cap-2026-10-10.md`，门禁记录 `docs/evidence/gate-5536f46/`；复审修正后的门禁记录 `docs/evidence/gate-325d7d0/`。隔离环境 live 结果为 alerts_present（2 条生效，都不覆盖 TH-20，Laem Chabang 没有影响）。
  - **BMKG 官方预警源（CAP，2026-10-10，代码 `b41db75`）：** 已批准入口 `https://www.bmkg.go.id/alerts/nowcast/en` 实为 RSS 索引 → CAP 1.2 正文（polygon，无 geocode）。复用 TMD cap_index：正文白名单 `https://www.bmkg.go.id/alerts/nowcast/en/<代码>_alert.xml`、拒绝重定向、非法链接/超量 = 结构异常；仅以多边形包含同国港口坐标关联港口，areaDesc 只作展示、正文地名不算覆盖；源失败不当撤销/无预警；规则只出 potential/system。固定样本 15 例（服务层，非 HTTP/浏览器）全部通过。隔离 live：alerts_present，9 条均不覆盖 Jakarta → **Jakarta 影响 0**（如实零影响，Jakarta 正例仅合成样本）。配置事实：bmkg 仍 enabled/verified_live（本轮未改开关，仅解析格式 rss→cap_index）。详见 `docs/evidence/bmkg-cap-2026-10-10.md`、`docs/evidence/gate-b41db75/`。
    - **多边形坐标校验修复（代码 `23b7c6f`，dots BMKG 审查）：** 坐标需恰好两个非空分量且在范围内，否则整环丢弃；空纬度/空经度/第三分量负例经 provider→panel 无关联、无 WR-O01。门禁（不含 live）全部 exit 0：`docs/evidence/gate-23b7c6f/`。本轮按 dots 指示不跑天气 live；天气基线仍为 `ff4ac76`，`b41db75` 的天气 live 失败已记录不作证据。
    - **MY-W01 MetMalaysia 有限接入（代码 `eab30a7`+`b946bcd`，dots 2026-10-10 16:05 边界）：** 固定入口 `https://api.data.gov.my/weather/warning/`、拒绝重定向、4 次/分限速、每次运行 1 次请求；仅在既有 `SHIPPING_WEATHER_ALERT_PROVIDER=experimental` 下运行（`enabled:false / experimental`）。保留原始 issued/valid_from/valid_to 与正文，时区未确认、有效性未知、无官方级别、无结构化区域 → 不关联港口、不产生 WR-O01/O02；No Advisory 只表示其所述区域无热带气旋；空数组≠抓取失败；去重含有效区间。真实运行：收到 4 条，状态未知 4 条，Klang 影响 0。展示核验（生产构建服务 + API + Chrome /feed）PASS。详见 `docs/evidence/metmalaysia-integration-2026-10-10.md`，门禁 `docs/evidence/gate-b946bcd/`（全部 exit 0）；未重跑八港天气 live。
    - **VN-W01 NCHMF 有限接入（代码 `c064e5a`，样本更正 `1faa4d9`，dots 2026-10-10 17:14 边界）：** 只抓固定列表页 + 同 host `-post<digits>.html` 文章，拒绝重定向/凭据/query/其他 host/PDF，postId 去重、每次最多 1+12 请求；标题族筛选（越南文不敏感，排除 10 天趋势/每日报告）；postId 身份、内容变化保留首次接收时间；列表/正文发布/下一期时间原文保存（下一期≠有效期，不猜时区）；原文风险级别原样显示、不映射；生命周期未知、不关联港口、不推断影响；默认关闭，仅 `SHIPPING_WEATHER_ALERT_PROVIDER=experimental`。真实运行：13 请求，收到 8 / 候选 12 / 排除 8 / 失败 4（仅 PDF 正文）/ 截断 0。展示核验（生产构建服务 + API + Chrome /feed）PASS 17/17（只证明展示，不证明来源失败状态）。P2 修复 `be78026`：文章部分/全部失败经正常 registry→runtime→sync job 记为 failed（带失败 postId/数量），保留旧记录并标 stale；真零匹配仍为 success-空，4 个固定测试（用 registry 同配置直接注册 job，未调用 registry 工厂），门禁 `docs/evidence/gate-be78026/`（代码门禁 exit 0；审计首次 exit 1，之后仅 NCHMF 样本/夹具类密钥扫描 0 命中，非完整审计复过、历史未清理）。详见 `docs/evidence/nchmf-integration-2026-10-10.md`，门禁 `docs/evidence/gate-c064e5a/`（全部 exit 0）；非全国覆盖；未重跑八港天气 live。
    - **PH-W01/PH-W02 PAGASA 只读结构核验（2026-10-10 19:03 UTC+8，无代码）：** 两个入口 200、无重定向；抓取时三个页面分别只显示 PAR 内无活动热带气旋、PAR 外无活动热带气旋、今天未发布 Weather Advisory（不代表菲律宾无预警或无天气风险），没有公报正文、编号、时间、PDF 或归档链接 → 身份/修订/时间/时区/有效期/等级/区域/PDF 均未知；信源目录关于 PDF 删除与无归档的说法本次未能核实。港口关联不可行。建议等正样本再做字段级方案。见 `docs/evidence/pagasa-warning-2026-10-10.md` 与接入建议。盘点脚本 `audit-inventory.sh`（只是目录/规则/Git/Markdown 盘点，不是密钥扫描）@ `ba0126d3f6754071474969d671acdd24a7f882d8` exit 0，输出 `docs/evidence/pagasa-warning-2026-10-10/audit-inventory-ba0126d.log`。
    - **CN-W01/CN-W02 中央气象台只读结构核验（2026-10-11 09:20 UTC+8，无代码）：** 6 页均 200、无重定向，未用 getContent/无头浏览器；CN-W01 有活动台风快讯（KOGUMA 2629），CN-W02 及 3 个预警栏为已解除旧公告，未见显式空状态；无编号/有效期/时区/结构化区域，颜色等级原文可取；无 PDF；港口关联不可行。见 `docs/evidence/nmc-warning-2026-10-11.md` 与接入建议。
    - **CN-W01/CN-W02 NMC 有限接入（代码 `a6c00bc`，dots 批准 76b39fc）：** 6 个固定页面、每次最多 6 次 GET、拒绝重定向；解除只认官方主句，历史产品提示原样保存，身份=栏目+原始发布时间/年度期号；默认关闭、关联港口 0、无影响推断。门禁 `docs/evidence/gate-a6c00bc/` 代码门禁全部 exit 0；自写扫描 exit 1（14 处 32 位十六进制，人工复核为站点公开 ID）、audit-inventory.sh exit 0（仅盘点）。真实运行 6/6、失败 0；展示核验 PASS 19/19（GET 前后只核对了 feed/provider_usage 计数与指纹未变，不能证明无任何网络/LLM 调用）。
    - **R1.5-5 日历/大促：dots 已于 2026-10-11 通过（f43ec9c/11269fd），仅限所述范围**。限定条件：E-R04/E-R06 只有节日锚点，促销窗口仍「待定」，并非六条规则完全覆盖；隔离库 → 重启 → API → /calendar 的 24/24 是继承自 `fdfe238` 的基线，之后的 `5a7c9d2`、`11269fd` 只重跑了门禁，没有重跑 24/24。2026 年 488 条均为待确认，没有真实确认。见 `docs/evidence/r1-5-5-calendar-promo-2026-10-11.md`。
    - **R1.5-7 政策库（2026-10-12）：PASS（dots 批准 `8a220193`/`15e59da`，政策迁移 P2 已关闭）**。经过三轮返工：`da337b0`（5 项）、`286af78`（待生效链、迁移 019）、`15e59da`（迁移 020 混合版本升级修复）。全部用 fixture；R3 自动采集/匹配没有实现。证据：`docs/evidence/r1-5-7-policy-rework-2026-10-12.md`、`-p2r2-`、`-p3-`。R1.5-5 限定条件不变（E-R04/E-R06 窗口待确认；24/24 继承自 `fdfe238`）。
    - **R1.5-6 四页面无 LLM 综合验收（2026-10-12）：限定场景 PASS（dots 批准 `8c9ec8e`/`83ce0e8`）**：证明的是本次隔离流程不需要 LLM，不是所有运行方式的网络安全保证；大促只断言了非空且全部待确认，15 是页面观测值，apiPromoCount=0 是出错的诊断字段，不用于一致性结论；历史样本只证明过期/未知时的显示，不代表实时可用或新的七天覆盖。干净 `83ce0e8`、同一生产构建、隔离 SQLite，真实浏览器依次走主导航、港口（8 港）、官方预警 Feed、政策库、日历：39/39，exit 0。数据来源：历史实测样本（天气 `50bad03`；NMC/NCHMF/MetMalaysia `a6c00bc`/`c064e5a`/`eab30a7`）、本轮规则生成的大促（全部待确认）、fixture 政策；样本过期，页面如实显示过期，不能证明实时更新。无 LLM 依据：配置检查 + 服务端出站记录（0 次外呼）+ 代码路径审查。门禁全部 exit 0（inventory 0；自写 rg exit 1 = 无匹配）。本轮没有改动产品代码。见 `docs/evidence/r1-5-6-integrated-2026-10-12.md`。**R1.5 整体未通过**（R1.5-4 回放 BLOCKED；PAGASA 无正例；E-R04/E-R06 窗口待确认）。
  - **TMD live 探测封装修正（2026-10-10）：** `scripts/lib/recording-fetcher.ts` 会原样透传请求参数（含 `redirect: "error"`），附加超时，保留响应的最终 URL 和 `redirected`。live 证据逐条记录每次请求要求的重定向策略、最终 URL 和是否发生重定向。
  - **VNSGN 独立区域参考海况（ADR-009，2026-10-10）：** 「胡志明关联海域海况参考（工程取点）」10.2917N 107.0417E，best_match，约 62 km，非官方代表点，不代表泊位条件。它与港口自身海况、陆地数据分开存储、分开计算规则、分开展示。港口自身海况仍按缺测显示。授权：用户 guoyong lai 2026-10-10 13:47 UTC+8「可以啊」；dots 2026-10-10 13:33 UTC+8 线程规定了实现边界。R1.5-1 仍为 **BLOCKED**：9/29 标准要求港口自身海况，参考点不能自动替代，是否接受需用户/dots 明确决定。见 `docs/evidence/vnsgn-area-reference-marine-2026-10-10.md`，门禁记录 `docs/evidence/gate-3e25a45/`（参考海况 169/169 整点完整；港口自身海况仍缺测）。
  - **ADR-009 验收映射（dots 2026-10-10 14:11 UTC+8，Slack ts 1791612673.820639 批准）：** 其他 7 个港口不变；VNSGN 按「原点 7 天陆地 + 独立参考点 7 天海况（fresh、完整，SQLite/API/浏览器三段链路，有标注，数据隔离），并披露原点海况缺测」判定，相关检查计入最终判定。参考状态（not_run/failed/fresh/stale/insufficient）、最近尝试与最近成功时间分开记录；实际返回网格已记录并展示。本轮（50bad03）：**R1.5-1按ADR-009映射PASS；VNSGN原点海况不可用**。R1.5 整体**未通过**。
  - **R1.5-4：** **BLOCKED** — 合格 **0/10**；回放命中口径 **warning/critical**（watch 不计）；≥10 样本且 **≥80% 回放** 才解除 blocked，**不**自动标 PASS。候选 `port-closure-replay-candidates.ts` 含 `verificationAudit` 初核记录，仍 **blocked**。2026-10-12 资格核验清单：八港范围内候选事件 **6** 个（原第 7 行只是来源检索汇总），合格 **0**。尼格/蛇口只证明闸口交提箱的停工和恢复；第二轮补了 HKO 最佳路径算出的气旋距离输入（这个产品页能否算获批来源待确认），并起草了入选校验清单和观察时刻规则（`r1-5-4-eligibility-round2-2026-10-12.md`）。用户已批准事件级口径（≥10 个合格事件且命中率 ≥80%），也批准了作业范围明确的闸口或部分作业停工可以计入；HKO 最佳路径已于 14:05 获用户批准，仅用于离线事后回放（XX-W06）。`f703047` 实现了按时间序列逐点回放和 C1–C8 结构校验（16 项夹具测试，门禁见 `gate-f703047`）；真实语料仍为空，**BLOCKED**，见 `docs/evidence/r1-5-4-replay-method-2026-10-12.md`。P2 修正（负值、严格 UTC 校验）已完成；尼格单事件已录入真实语料并离线回放（eligible、命中 WR-S03 2022-11-02T00Z），仍 **BLOCKED 1/10**，这只是事后一致性试录，见 `r1-5-4-nalgae-replay-trial-2026-10-12.md`。暹芭/蛇口候选本轮核验结束：本次存档栏目和限定检索里没有找到恢复原文，不合格，不计入语料（`r1-5-4-chaba-resume-2026-10-12.md`）。剩余四个候选（苏拉、摩羯、奥鹿、海燕）已一次批查，都没有完整的官方或运营方停复工窗口，本轮结束（`r1-5-4-candidate-batch-2026-10-12.md`），口径差异待 dots 确认，见 `docs/evidence/r1-5-4-eligibility-2026-10-12.md`。
    - **用户决定（2026-10-12 15:31 UTC+8，dots 15:47 转达）**：原话「历史回放就这样吧，要那么多历史也没用，我要的还是之后的自动抓取的信息。」→ **停止历史样本采集**，不再新增历史来源；Nalgae 1/10 保留为**未完成验证（用户延后）**，**不阻塞 R2**；R1.5-4 **不标 PASS**。
    - **R1.5 其他缺口（与上条分开）**：PAGASA 正样本未取得；E-R04/E-R06 促销窗口仍为待定（VN 博客四窗口仅为候选，ID/VN 两条为“官方URL提取文本支持，实时原始页面复核未完成”）；XX-E03 实现仅放行 PH（不扩）。
    - **R2 首切片（离线闭环，2026-10-12，分支 codex/shipping-hot-r2，草稿 PR base = codex/shipping-hot-r1-5）**：待审。默认关闭、零外网、零 LLM、无凭据、无付费；paid_receipt 等 R2-3 仍在 R2 验收内未做。见 `docs/plans/r2-first-slice-2026-10-12.md`。
    - **R2 P2 返修（2026-10-12 dots 16:34）**：A→B→A 回滚恢复当前版本、写入失败隔离/storage_unavailable 显式上报、executor 归属回收（迁移 023，schema 23）；registry/GET 仍未完成，paid_receipt 未开始。详见计划 §8。
    - **R2 第二轮 P2 返修（dots 16:44）**：成功收尾 run+来源状态同事务；executor.end() 运行中拒绝、结束后禁止 run；证据日志改为 UTF-8 并记录命令/完整 SHA/原始 exit code。详见计划 §9。
    - **R2-3 paid_receipt 离线切片（dots 16:58）**：首个离线采集切片已获准关闭（a60a957）；本轮从 AIHOT@44578fa 最小移植 receipts.ts（迁移 024，schema 24），用 BEGIN IMMEDIATE 认领，复用 provider_usage、SecretStore 和统一预算判定；仅离线（假调用器）。R2 整体仍未完成。见 `docs/plans/r2-3-paid-receipt-2026-10-12.md` §5 未覆盖项。
    - **R2-3 复审返修（dots 17:06）**：unknown 恢复按尝试幂等记入 provider_usage，不释放预留（迁移 025，schema 25）；费用校验非负、有限、币种一致。预算门禁只称为预估预算门禁。见计划 §6。
    - **R2 现有 Feed 统一安全抓取（dots 17:16）**：R2-3 离线回执切片已关闭（保留限制：遗留 unknown 的保守预留可能重复占用；实际费用对账和真实调用方仍未完成）。本片让 Feed 列表请求改走 secureFetchArticle（只允许列表主机、2 MiB 上限），解析仍只用 feed.ts；默认开关和白名单不变；没有实网验证。见 `docs/plans/r2-feed-safe-fetch-2026-10-12.md`。R2 整体仍未完成。
    - **dots 17:29 复审 P2 修复**：defaultTransport 之前没有调用 `request.end()`，GET 不会发出、只会超时；已修复并补 timeout/error/超限清理，加 Node request 边界离线回归（`article-fetch-transport.test.ts`）。另勘误 gate-85e3c0c targeted 覆盖范围（feed-sync-job 是 4 项；没跑 article-fetch-job/article-extractor）。仍没有实网验证。
    - **R2 原始字节/编码切片（2026-10-12，Codex 执行，父会话审查通过）**：代码 `b8528e9494f4e3706b01dc0e0cce7def59887bd3`。transport 保留字节，解码前上限；BOM → HTTP charset → XML 声明/HTML meta → UTF-8，记录选择/冲突，严格解码失败保留旧数据。支持 GBK、TIS-620/windows-874、windows-1258，保留组合字符。原始字节仅在抓取结果中保留，不新增落库。Node request mock → Feed/intel SQLite 合成编码字节回归；非历史抓取/当次实网。干净代码 SHA 全门禁 **PASS**：install/build/typecheck/lint、定向 Feed **71/71**、全量 **103 files / 902 passed / 3 skipped**、P0/P2C/P3 Feed smoke、Neat Freak inventory 均 exit 0；日志 `docs/evidence/gate-b8528e9/`。Neat Freak 见该目录 closeout（盘点不等于安全审计）。无 UI/路由变化，浏览器/S7 **NOT_RUN**；实网/LLM **NOT_RUN**。CA、web_list/json_list、日期规则、registry/GET 接线及 R2 其他缺口不变；编码切片已由父会话只读审查通过（未独立重跑），**R2 整体未完成**。
  - 【历史，已被取代：R1.5-1 已于 2026-10-10 按 ADR-009 映射判定 PASS，VNSGN 原点海况不可用（dots 14:11 UTC+8 批准映射；ff4ac76 远程审查通过）。以下原文与当时运行结果保留不改】 **R1.5-1（整项）：** **BLOCKED**（2026-10-10 第二轮复审后；PR #7 未合并）。原因只剩一项：VNSGN 海况（浪/涌浪）缺测。其余七港七天海况 + 陆地覆盖已 PASS。
    - **口径来源（分开写）：** 「7 天」来自 9/29 主方案 R1.5-1（8 个港口都要有 7 天的海况和陆地预报）；具体滚动窗口 `[now−1h, now+7d]` 来自现有 `server/services/weather-panel-policy.ts`（`isForecastInstantInWindow` / `WEATHER_FORECAST_HORIZON_MS`）。验收按窗口内每个 UTC 整点逐一核验（唯一、首尾、无缺口、陆地 + 海况字段），current 单列。
    - **本轮修复（代码 `356e6fec9431747aa42624daf8f01cff9f971f76`）：** Open-Meteo marine + weather 两个现有端点改为 `forecast_days=8`、`past_days=1`（坐标、`cell_selection=sea`、数据源未改）；normalizer 原来只保留最早 170 条，改为先按保留窗口 `[now−1h−24h 降水回看, now+7d]` 过滤，再按上限 `7*24+24+8` 截断（截断时先丢最旧的）；仓储新增按窗口读取（截断保留最新）和陈旧回退读取；面板先读窗口；live-sync 诊断不再只读最早 176 条。固定时间测试覆盖下午、23:59:30、UTC 整零点、旧小时超过上限、current 与 hourly 并存、窗口末尾未来小时不被挤掉（`server/services/forecast-retention-window.test.ts`）。
    - **证据（运行 SHA `356e6fe…`，工作区干净，build 晚于提交）：** 隔离目录 `.tmp/r1-5-1-live-2026-10-10T03-58-38-568Z`；脱敏副本 `docs/evidence/r1-5-1-live-2026-10-10-356e6fe/`；摘要 `docs/evidence/r1-5-1-live-eight-port-2026-10-10.md`。`pnpm test:r1-5-1-live` exit **2 = BLOCKED**（84 项检查，83 通过，唯一 BLOCKED：`coverage_port-ho-chi-minh`）。
    - **逐港：** 八港 SQLite 与重启后 API 均为 hourly **169/169**（2026-10-10T03:00Z → 2026-10-17T03:00Z），每港 current 1 条；七港字段零缺测 **PASS**；VNSGN 浪/涌浪 **169/169 缺测**，判 **BLOCKED**（`marineCoverageNote` 只是降级展示）。
    - **重启前后一致性：** 八港在公共窗口内，按 `portId+horizon+forecastAt` 把 API 与 SQLite 的关键字段（浪、涌浪、风速、阵风、降水、能见度）逐条比对：重启前、后各 170 行（169 hourly + 1 current），不一致 0、缺失 0。
    - **浏览器：** 只声明「页面元数据和覆盖信息已核验」（页面加载、非空、forecast-meta 的 total/hourly/current 与 API 一致、VNSGN 海况说明已显示），**不**声明逐字段核验了 UI 数值。
    - **JMA：** 归档 2 条（TC2634、TC2635，outcome=`ok`）；关注海域活跃数 0，两者分开报告。
    - **同 SHA 前两次运行（不作为证据）：** `03-56-58`（巴生、林查班 `api.open-meteo.com` fetch failed）、`03-57-56`（雅加达 `marine-api` fetch failed），都是网络瞬断，egress 记录在各自运行目录；第三次 `03-58-38` 请求 19/19 成功。
    - **VNSGN 诊断（只读）：** `docs/evidence/vnsgn-marine-coverage-diagnosis-2026-10-10.md`。
  - **继承（非 R1.5-1 重验）：** 双时钟 WR-S03、partial Runtime 映射、单测/链式测试见 **`6d8b232`** 批次。
  - **双时钟 WR-S03（2026-10-10，PR #7）：** **数据新鲜度**仅相对计算 **`now`**（`isJmaTyphoonSyncTrustworthyForWrS03` / `lastFullSuccessAt` TTL）；**台风位置适用性**相对每条 impact 的 **`validFrom`–`validUntil`** 与有界当前中心（3h）/预报点窗口求交，未知区间 → `unavailable`（不延伸整周、不用未来 `validUntil` 刷新 TTL）。Runtime **`weather-sync`** 与 **`getPortWeatherPanel`** 共用 `resolveTyphoonInputForImpactInterval`。
  - **JMA partial → Runtime：** `mapJmaSyncResultToRuntimeResult` 对 **`partial`** 一律 **`status: failed`**（`jma_detail_partial_failure` / `jma_detail_total_failure`）；SQLite 保留路径与 **`lastFullSuccessAt`**，BackgroundRuntime **不**刷新 `lastSuccessAt`、递增 **`consecutiveFailures`**（`tropical-cyclone-background-runtime.test.ts`）。
  - **链式测试：** `typhoon-position-validity.test.ts`（12:00 定位→12:15 天气、整点 TTL、稀疏预报）；`tropical-cyclone-wr-s03-impact-chain.test.ts`（**Job→SQLite→Panel**：当日距远不命中、48h 近场命中、TTL 过期后 WR-S03 **unevaluated**；受控时间 **≤ now**）。
  - **天气链路：** `computePortWeatherImpacts(..., resolveTyphoon(interval))` + 港口面板同口径（见上双时钟解析）。
  - **S7：** **2026-10-10 PASS**（**151** checks / 0 FAIL；重跑绑定 `356e6fe`，见 R1.5-1 证据）。
- 【历史，已被取代：R1.5-1 已于 2026-10-10 按 ADR-009 映射判定 PASS，VNSGN 原点海况不可用（dots 14:11 UTC+8 批准映射；ff4ac76 远程审查通过）。以下原文与当时运行结果保留不改】 **仍 NOT_RUN / pending：** R1.5-5/6/7 **NOT_RUN**；R1.5-4 **BLOCKED 0/10**；R1.5-1 **BLOCKED**（仅 VNSGN 海况）。
  - **门禁（`356e6fe`，2026-10-10，Windows 10 19045 / Node v24.15.0 / pnpm 10.30.3）：** `pnpm install --frozen-lockfile` 0；`pnpm build` 0；`pnpm typecheck` 0；`pnpm lint` 0；Vitest **84 files / 587 passed / 3 skipped** exit 0；`pnpm smoke:p0-native` 0；S7 **151/151** exit 0；`pnpm test:r1-5-1-live` exit **2（BLOCKED）**；Neat Freak `scripts/audit-inventory.sh .` exit 0。**未**合并 / **未**部署 / **未**开始 R2。
- **Neat Freak（本批）：** Git Bash `scripts/audit-inventory.sh .` exit **0**。
- 【历史，已被取代：R1.5-1 已于 2026-10-10 按 ADR-009 映射判定 PASS，VNSGN 原点海况不可用（dots 14:11 UTC+8 批准映射；ff4ac76 远程审查通过）。以下原文与当时运行结果保留不改】 **结论：** **R1.5 = IN PROGRESS**；R1.5-1 **BLOCKED**（VNSGN 海况）、R1.5-4 **BLOCKED**；**非**阶段 PASS。

### R2 intel persisted read-only GET (2026-10-13)

- Three routes: sources health/recent runs, item paging, item/current-or-historical-version detail with date evidence. Read closure only queries existing Repository tables; no initialization/runtime/provider/fetch/recovery/translation dependency. Explicit safe DTOs, no raw config/CA/errors/credentials; no-store and stricter current/stored license scope enforced.
- Actual loopback HTTP + isolated SQLite query_only/snapshot + external-fetch interception/read-dependency assertions verify normal/failed/unknown/empty/invalid/uninitialized reads, privacy and full->excerpt->metadata restrictions. No schema, write/enable/API registration change or existing page edits; Runtime remains disabled.
- Clean code SHA `4e36813eb8859f4fb4d658f8cacdedde5b6275ad` local gate PASS: actual HTTP 16/16; full suite 109 files / 1024 passed / 3 Windows symlink skipped; intel137/web42/json49/Runtime24/paid-translation114/Feed-safe77 passed. Install/build/typecheck/lint and three isolated smokes exit0. Existing production S7 PASS 162/162, schema27, zero browser external requests/errors/unexpected5xx and retained-file fingerprints unchanged. S7 `workspaceClean=false` reflects newly generated untracked gate evidence; tracked code stayed unchanged after the clean start. UTF-8 full-SHA/command/stdout/stderr/raw-exit logs and actual Neat Freak closeout: `docs/evidence/gate-4e36813/`. Secret scan exit0 matched synthetic `private-marker` test strings only, not credentials; inventory is not a security audit. Parent review PASS for code/evidence `4e36813` / `a9e637f`; GET offline read slice closed, no independent parent test rerun claimed. R2 overall incomplete. Contract: `docs/plans/r2-intel-read-2026-10-13.md`. Real sources/LLM/paid/production ownership/UI remain NOT_RUN or outside this slice.

### R2 P1 source/archive inventory (2026-10-13)

- Fixed current catalog P1 denominator: 58 IDs = 41 automatic + 17 manual. Includes 7 non-article interfaces and all PARTIAL/missing/unconfigured/paid entries; no catalog state, URL or priority edits. P2 (40 IDs) and synthetic fixtures stay separate. Inventory baseline `a9e637fd52c69fbfde7fd226c660e58da0ea2ae8` and catalog SHA256 are recorded in `docs/evidence/r2-p1-inventory-2026-10-13/source-inventory.json`.
- Existing real stored-page payloads through the current collector: TH-W01 7 items, ID-W01 12, VN-W01 5; offline title/link/time subcheck **3/41**, remaining **38/41 NOT_RUN/missing**. Actual isolated-memory SQLite replay 3/3 exit0; no socket/LLM/provider call. BMKG capture used `/en`, while the catalog and RSS self-link use `/en/rss.xml`; TMD/NCHMF stored derivative/provenance limits are explicit. This is not exact-endpoint live proof, R2-5 whole-stage PASS or R2-4 >=80%.
- Formal intel seeds remain only TH-W01/ID-W01; VN-W01 configuration is test-local. Dedicated weather-alert/Feed/forecast evidence does not prove current intel-chain coverage. Matrix, raw UTF-8 baseline-SHA replay log, reproducible probe text and closeout: `docs/evidence/r2-p1-inventory-2026-10-13/`. Real recheck, 24h and paid/embedding calls NOT_RUN. Parent confirmed inventory arithmetic and archive subchecks; final article denominator awaits mapping approval below. R2 incomplete. The earlier two-source batch suggestion is superseded by the pending six-source proposal below; neither was executed.

### R2 P1 acceptance mapping and bounded-batch preparation (2026-10-13)

- Parent reviewed inventory `0b532e1`: 58/41/17/P2-40 arithmetic and three archive title/link/time subchecks stand, but **41 is the retained total automatic inventory, not an approved final R2-4/5 article denominator**. Final denominator/coverage stay unset. Proposed per-ID mapping: ordinary news25, dual weather/news8, policy whole-page1, operational weather/track5, paid weather L1, embeddings R3 1 =41. Original plan/ADR bases and ambiguities are recorded; no source exempted, reprioritized or removed. Mapping parent confirmation pending.
- NMC existing archives assessed on baseline `0b532e1917ee5425194965b20e0fdf8c2a1f4805`: two offline suitability tests PASS exit0, but collector results are both `parse_failed/web_list_invalid_link`, items0. Current product DOM has no detail anchors; flash annual issue/observation time is not publication, warning author/Chinese-hour text is unsupported by current generic date grammar. Page generation/fetch time was not used. Not new successful-source coverage. First probe exit1 from an absent Repository errorMessage property is retained; corrected probe checks the stored error_message directly, no product edit.
- Current batch proposal supersedes the earlier two-source suggestion: MY-P02/PH-M01/MY-C01/MY-T01 new RSS candidates plus TH-W01/ID-W01 endpoint baselines. Exact catalog URLs; each1 GET, total<=6, no redirects/details/retries/scheduling/LLM/paid. **512KiB/10s**, matching intel defaults (earlier2MiB suggestion mixed in Feed-list limit); 120s batch cap and metadata-only sanitized derivative evidence. Full-text license is not inferred from catalog inclusion. Preparation at9d7b39b was NOT_RUN; parent subsequently approved one public batch, whose blocked execution is recorded below. Acceptance mapping remains pending. Per-source mapping, bounded list, raw SHA-bound offline logs and actual closeout: `docs/evidence/r2-p1-acceptance-mapping-2026-10-13/`. No product/schema/production config/source URL/security-policy change; R2 incomplete.

### R2 HTML same-URL association-conflict P2 repair (2026-10-13, offline only)

- The4171aaa real run's two GETs and84/100 memory-SQLite/idempotency execution facts are retained, but **Northport association quality FAIL**: two same-URL groups have conflicting titles/dates and old early seen-check silently selected the first. Thai's100 records remain scoped snapshot validation only. No original DOM fixtures, candidates stay disabled, R2 incomplete.
- HTML now reads/normalizes title and full date evidence before comparing an already-seen canonical URL. Only identical association evidence merges; differing title, raw date/provenance, precision or missing/incomplete versus complete evidence fails with dedicated `web_list_duplicate_conflict`. No first/last choice, new identity, schema or relationship framework. Collector uses existing failure/backoff semantics before entry writes; existing rows/versions/blocks and last successful time preserved. Probe whitelist retains this safe code.
- Saved factual URL/date pairs are used only to construct explicitly synthetic regression markup.12 parser conflict/boundary tests and3 isolated collector tests cover identical merges, title/date differences, input-order reversal and old-data preservation; probe code propagation adds1 test. Final code `aaa85bcc212ff285ab581086e0ff0a890dff6b43`, clean-SHA gate: install/build/typecheck/lint, driver static check, probe14/14, related HTML/JSON134/134, full114 files/1081 passed/3 existing Windows skips,3 isolated smokes all exit0. Raw UTF-8 full SHA/command/stdout/stderr/exit logs: `docs/evidence/gate-aaa85bc/`; actual Neat Freak closeout complete. No real page replay, DNS/index/details requests or source configuration/activation change in this round. Source directory status/final denominator unchanged.

### R2 separately approved real HTML index → isolated SQLite validation (2026-10-13)

- User separately approved two index GETs at09:47:48UTC after the probe P2 repair review. Clean baseline `4a99126f0221ef0eb82eb4fdd777cb8b999f8a49`, helper code56603ff; new before-send fsynced journal, each source once, both HTTP200 at09:52:50.843–09:52:53.166UTC. Actual transport2, no unknown/retry/redirect/details/credentials/network change. Source candidates remain disabled; no product or schema changes.
- Current real response → parser → memory SQLite passed: Northport84 records (86 nodes/84 distinct URLs), Thai Customs100. Second collector calls reused the same raw responses offline and yielded0 new/0 revised; all184 items retain one version. Northport83 complete day dates +1 unknown month-only; Thai100 day dates with explicit Buddhist calendar. All publication instants remain null, timezone/offset unknown; no fetchedAt replacement.
- Northport two duplicate-URL groups carry differing titles/dates, existing first-occurrence behavior retained; document association unverified. Latest listed day2026-10-06, with historical items; Thai latest2026-10-13 but business relevance/sustained timeliness not established. Raw source bodies not retained, original fixtures0; normalized metadata is not original DOM/encoding replay evidence. No catalog OK promotion or final denominator change. Old Northport failed-probe cause remains unknown, old FAIL/NOT_RUN history intact; this new authorized snapshot has its own scoped PASS. Evidence: `docs/evidence/r2-two-html-live-2026-10-13/`. R2 incomplete.

### R2 two-index probe evidence-loss P2 repair (2026-10-13, offline only)

- Repaired probe orchestration only: each already-held response has independent processing/cleanup and immediate first/second/count checkpoints, per-source final persistence before the next source, then aggregate assertion. One failure cannot discard its captured outcomes or skip the other held response. Atomic output with fsync and preserved failed pending files; save failures are sticky FAIL and aggregate save failure explicitly returns non-success. Safe output field/error-code whitelist excludes exception messages/body/storage-error text.
- Final repair code `56603ff618ed90f3d8408b6eb1dce461530c98c5` (initial81c5ad5 plus TypeScript narrowing fix). Clean-SHA install/build/typecheck/lint, extra repaired-driver static typecheck,13 synthetic probe tests, related HTML/JSON119, full112 files/1065 passed/3 existing Windows skips and3 isolated smokes all exit0. Raw UTF-8 full-SHA logs: `docs/evidence/gate-56603ff/`; first81c5ad5 typecheck exit2 logs retained separately, no later checks claimed for that failed gate. Actual Neat Freak inventory/closeout complete.
- No source requests or product changes; revised live driver NOT_RUN, old source ledger/snapshot untouched. Original real Northport error remains unknown and qualification FAIL/incomplete; Thai real qualification NOT_RUN. Candidate configurations stay disabled. Repair evidence: `docs/evidence/r2-two-html-probe-repair-2026-10-13/`. R2 incomplete.

### R2 Northport / Thai Customs disabled HTML configuration implementation (2026-10-13)

- User separately approved two further exact index GETs at08:33:59UTC to observe item relationships. Both completed once HTTP200 at08:38:12.976–08:38:15.312UTC, no details/retry/redirect or network change. Raw pages stayed in RAM; only minimal factual title/link/date/DOM relationship descriptors archived, no original HTML fixture or full-text permission inferred.
- Northport observed article.card2 within release-grid2, with one document anchor containing leading D-M-YYYY and title; month-only10-2024 remains unknown. Thai Customs title/link is in row column3, confirmed by saved short-title child text; date is column4 with full Thai month/year2569 and explicit Buddhist-era wording in the same index. An initial column2 assumption was corrected before final gate. Added disabled candidate configurations outside active seeds, strict opt-in dash DMY/full Thai month parsing and paired-link date/title mapping; preserve day precision, unknown timezone and null publication instant. No schema, scheduling, registry, security whitelist or production activation change.
- Final implementation code `484db7b7a173f5c31312f3f7320807f4d521e5dd` (initial implementation `b1ca0ee1fbfe509e2ef810f6d7fd01b6c19cb6c8` plus third-column correction). Clean-SHA full gate: install/build/typecheck/lint and3 isolated smokes exit0; related HTML/JSON tests119/119; full111 files/1052 passed/3 existing Windows skips. Raw UTF-8 commands/full SHA/stdout/stderr/raw exits: `docs/evidence/gate-484db7b/`; prior SHA gate remains separate at `gate-b1ca0ee/`. No UI/route change, S7 NOT_RUN. New tests are23 synthetic configuration/date/safety,1 retained real scalar-date/column-fact check and4 synthetic isolated collector tests; not original-source HTML fixtures.
- The same-response RAM collector probe **FAIL**: Northport second outcome was failed, an early probe assertion exited before detailed results were written; error code/item counts unavailable. Thai Customs live-response collector NOT_RUN. Bodies were released; no unauthorized re-fetch. Observed real relationships support configuration preparation, but final real-response parse/storage qualification remains pending. Real Neat Freak closeout and remaining original-structure permission gap are recorded in `docs/evidence/r2-two-html-2026-10-13/`; R2 is incomplete.

### R2 four-source index snapshot after approved DNS exceptions (2026-10-13)

- On baseline `01ea950ab023255fdb7e9efe1f2799d9320c260e`, user-approved current-subscription four-domain addition was backed up; user manually saved/reloaded. Generated configuration contains prior six plus four exact domains, blacklist semantics and TUN enabled. Four system DNS lookups passed the existing address classifier. No project security/network policy relaxation.
- Four exact catalog index GETs each once, all HTTP200, durable before-send reservations completed: Loadstar/Splash247 current collector in isolated memory SQLite each10 complete title/link/time records. Northport/Thai Customs only fetched and inspected in memory; collector **NOT_RUN** because source configuration is missing. Northport has unassociated dash-DMY text candidates, unsupported by current date grammar; Thai Customs needs actual source date-basis observation, no forced Buddhist-calendar inference. No product/parser/source configuration changes.
- Original fixtures0; saved metadata derivatives cannot prove original structure/encoding/date syntax. Loadstar full text remains disallowed; other original reuse permission not established. Actual reachability, parse, date traceability, timeliness and original-structure qualification are separately recommended in `docs/evidence/r2-four-index-2026-10-13/results.md`. Prior Westports latest2025-08-01 is stale for current news; prior MY Customs includes old/non-core items, so parsing success does not establish business timeliness. No directory promotion, denominator change or R2-4/R2-5 whole-stage PASS. Evidence-only checks and real closeout apply; R2 remains incomplete.

### R2 after-DNS renewed bounded RSS batch (2026-10-13)

- Parent confirmed renewed user approval after the DNS correction. On clean code baseline `208be3567ff06101c6e3bb52c23e781c06ddcae5`, six exact catalog index URLs each used one secure pinned transport attempt, all HTTP 200; no retries, redirects, details, credentials, paid/LLM calls or scheduling. Existing collector in isolated memory SQLite parsed title/link/time for MY-P02 3/3, PH-M01 10/10, MY-C01 10/10, MY-T01 6/6, TH-W01 10/10, ID-W01 13/13. The four new candidate sources yielded 29 complete parsed items; the two weather baselines yielded 23. This single snapshot does not establish ongoing source reliability.
- One TMD public-domain XML was retained as exact original bytes and replayed offline; other responses remain metadata-only derivatives because original reuse permission was not established. Derivatives are not original XML, encoding, or date fixtures. Raw/derivative hashes, durable before-send journal, scoped logs, tests and limits: `docs/evidence/r2-bounded-rss-after-dns-2026-10-13/`. Old DNS-blocked HTTP0 batch remains separate. Automatic inventory denominator41 stays an inventory, final article denominator/coverage remain unresolved, no source OK promotion and no R2-4/R2-5 whole-stage PASS. No product/config/schema changes or full product gate rerun.

### R2 single approved bounded RSS batch (2026-10-13)

- Parent approved the exact six-URL public read-only batch after `9d7b39b`; not acceptance mapping exemptions. Executed once 2026-10-13T04:10:15.298Z–04:10:15.314Z on baseline `9d7b39b68cc3e2bad9cd93e3ea7cc4829a046ed6`. All six current secureFetch checks rejected DNS results with `blocked_address` before transport; **actual HTTP requests0**, no response/status/body/hash, collector/title-link-date parsing NOT_RUN. This is local DNS/security BLOCKED, not evidence that upstream sites are down or blocked. No retry/alternate URL/resolver/exit/security relaxation.
- New parsed candidates **0/4**; TMD/BMKG exact endpoints remain unverified. New original-structure R2-5 fixtures **0** (no metadata derivative either); no reconstruction-as-proof. Retained automatic inventory41 and final article denominator/coverage still unset. No directory status/production settings/provider/schema/paid/LLM/24h changes; retained DB untouched. Temporary guard tests2/2 and single batch-boundary test1/1 exit0 do not make failed source probes PASS. Raw UTF-8 full-SHA/command/stdout/stderr/raw exits, per-source results and actual closeout: `docs/evidence/r2-bounded-rss-2026-10-13/`. Parent review pending; R2 incomplete. Any subsequent network/DNS diagnostic or second batch needs separate parent direction.

### R2 DNS-only blocker diagnosis (2026-10-13)

- Parent separately authorized one system DNS query per same six hosts, with no HTTP, resolver override, settings/product change or bypass. Old batch logs lacked IPs. Current system getaddrinfo observation2026-10-13T04:18:13.153Z–.166Z returned198.18.1.44–49 in six-source order, each blocked by the explicit198.18.0.0..198.19.255.255 deny interval. Current IPs do not backfill the earlier batch's unknown exact addresses. Boundary/adjacent/mapped-form offline assertions pass; no classification arithmetic error found for this scope.
- Sanitized OS categories show an active tunnel/VPN-marked interface and a special-range configured DNS server; WinINET proxy disabled (stored loopback endpoint category), four proxy env settings absent, no hosts overrides for six names. Sequential special answers are consistent with proxy/TUN synthetic-IP mapping, but specific component/fake-IP mode and tool-only versus OS-client ownership remain **unknown**. No upstream availability or actual-private-origin conclusion. Source success/fixtures/coverage unchanged, acquisition still BLOCKED.
- Findings, per-query times/IPs/classification, safe configuration categories and UTF-8 baseline-SHA diagnostic logs: `docs/evidence/r2-dns-diagnostic-2026-10-13/`. No full product gate or second HTTP batch. Recovery proposal only: user/network maintainer identifies the resolver client/mode, then separately decides any supported real-public-resolution change and later revalidation; do not allow198.18/15, change DNS/exit, stop TUN or bypass SSL/SSRF automatically. Parent diagnosis review pending.

### R2 intel Runtime default-off registration (2026-10-13)

- Shutdown P2 repair: code `cb86aabaf715f82eed6d53aa5e481404b37635e3` retains incomplete cleanup and rejects bootstrap before returning a stopped runtime. Successful end steps are removed from the pending queue; release is retried only while ownership remains. End-first-failure and release-first-failure regressions verify held ownership, explicit bootstrap rejection, safe cleanup retry, no repeated successful steps and normal fresh startup. Parent re-review PASS for code/evidence `cb86aab` / `1cd3657`, reported before the GET slice; default-off registry/bootstrap offline slice closed, not production readiness.
- Repair clean-SHA local gate PASS: registry/bootstrap/Runtime 24/24, full suite 108 files / 1008 passed / 3 skipped; install/build/typecheck/lint, all other targeted suites and three isolated smoke commands exit 0. Original UTF-8 SHA/command/stdout/stderr/raw exit and actual Neat Freak closeout: `docs/evidence/gate-cb86aab/`. Parent re-review PASS for `cb86aab` / `1cd3657`; the following 22/1006 results are pre-repair executor evidence, not production readiness.

- Actual plugin/bootstrap/registry path now registers one disabled intel-collect job with no implicit sources/fetch. Existing Feed/weather registration is preserved; TMD/BMKG are not silently enabled in a second pipeline. No new scheduler/schema/GET/UI or enable environment switch.
- Explicit offline injection can enable the job only with seeds/fetch and acquired DB-exclusive lifetime ownership. Optional interrupted-run recovery is gated by that acquisition before startup, never by record age or a repeated bootstrap. Shutdown stops/drains, ends executor, then releases ownership; replacement startup waits. Ownership contract is an injection seam, not a production cross-process lock implementation.
- Local gate PASS on clean code SHA `3c74ad20004f8bde9797512cea699b9a70b5ce31`: actual registry/bootstrap/Runtime 22/22 (7 new integration cases), full suite 108 files / 1006 passed / 3 skipped; install/build/typecheck/lint, other targeted sets and three isolated smoke commands exit 0. UTF-8 original command/SHA/stdout/stderr/raw exit and actual Neat Freak closeout: `docs/evidence/gate-3c74ad2/`.
- Isolated actual-factory/bootstrap tests cover default-off/no duplicates, due/backoff/health, reentry, concurrent bootstrap, drain/restart, denied/missing lease, startup cleanup and file-backed reopen with synthetic crash residue and explicit ownership before recovery. Parent review NOT_RUN; R2 overall incomplete. No live/paid/LLM/retained DB/production-switch operation; schema unchanged at 27. CI silence is not CI PASS.
- Not connected: production ownership provider/live seed/fetch, real activation, GET/UI, 304/ETag, P1 real fixtures/manual input/24h live. Contract: `docs/plans/r2-intel-runtime-2026-10-13.md`.

### R2-2 source-specific CA support (2026-10-13)

- Application-only optional source/precise-host/public-PEM binding implemented in the existing secureFetchArticle chain and passed by intel/Feed list sources. No current real source has a CA configured; no schema or global/system trust change.
- Config validates before DNS and is snapshotted before awaits. CA applies only to the matching HTTPS host; another allowed redirect host/default source uses system trust. rejectUnauthorized remains true, normal hostname verification and existing DNS/private-address/downgrade/limits stay active. Invalid/missing fields or TLS errors fail without weak-trust fallback and preserve existing data.
- Local gate PASS on clean code SHA `7d98bdb99caf9fdaf15c833ef91f457bee05a2cd`: Feed/security/etc 77/77, Node transport boundary 16/16 including six CA cases, full suite 107 files / 999 passed / 3 skipped; install/build/typecheck/lint, other targeted sets and three isolated smoke commands exit 0. Raw UTF-8 command/SHA/stdout/stderr/exit evidence and actual Neat Freak closeout: `docs/evidence/gate-7d98bdb/`.
- Initial gate `3038651aa92b70f4d8045559501418e5e686c685` failed only because test-certificate Base64 accidentally matched the R1 business-code retirement scan. Moved the public fixture from server/services to test/__fixtures__ without changing any scan rule, then fully reran. Original failure logs remain in `docs/evidence/gate-3038651/`.
- Offline Node-boundary certificate/fixtures verify scope, redirect/mutation isolation, transport settings and retained intel/Feed data. Parent review PASS for code `7d98bdb` / evidence `020f649`, reported before the Runtime slice; CA application offline scope closed. No sockets or live TLS handshake. R2 overall incomplete; production trust configuration/system root installation/live/paid/browser/S7 NOT_RUN. CI silence is not CI PASS; existing warnings/skips and raw build-log trailing spaces retained.
- Contract: `docs/plans/r2-source-ca-2026-10-13.md`.

### R2 json_list - approved 027 and offline integration (2026-10-13)

- P2 unsafe numeric URL identity repair: code `8a1e7044e5baad45265cce31cc696d8a613ed13f` requires Number.isSafeInteger for numeric template parameters; larger IDs must be strings. Original wire JSON with 9007199254740992/9007199254740993 now fails collection before writes and preserves old data; string forms create two distinct URLs/records. Parent re-review PASS for code/evidence `8a1e704` / `a2b9ef2`, as reported before the CA slice; JSON/027 offline slice closed within that scope. Tests remain executor evidence, not live or CI acceptance.
- Repair local gate PASS on that clean SHA: JSON 49/49, intel 137/137, full suite 107 files / 993 passed / 3 skipped; install/build/typecheck/lint, all targeted sets and three isolated smoke commands exit 0. UTF-8 raw logs and actual Neat Freak closeout: `docs/evidence/gate-8a1e704/`. The following 47/991 figures are pre-repair historical executor evidence, not the latest acceptance or an independent parent rerun.

- User approval at 00:57:52 UTC covers JSON integration and 027 on isolated databases only. 027 extends the source kind; existing version date_evidence is reused. Existing rows/IDs/health/FK/indexes/triggers are preserved, RSS/web-list identities unchanged.
- Pinned AIHOT JSON mapping adapted to pure JSON, one GET, bounded own-property paths and encoded URL templates. Shared security/byte decoder/date rules/collector/repository remain authoritative. Unknown configuration, JSONP/scripts, custom request credentials/headers/POST, pagination and detail fetching are unsupported.
- No production JSON seed or registry/GET activation. Synthetic UTF-8/GBK JSON fixtures do not claim live MY-W01 coverage. ID-W02 entitlement and HTTP/JSONP XX-W05 remain unsupported boundaries; no CA work.
- Local gate PASS on clean code SHA `8081997c1ff60786826d579f7f5d461b1a011a3d`: JSON 47/47 (41 parser + 6 integration), web-list 42/42, intel 135/135, full suite 107 files / 991 passed / 3 skipped. Install/build/typecheck/lint, all targeted sets and three isolated smoke commands exit 0. Raw UTF-8 command/SHA/stdout/stderr/exit logs and actual Neat Freak closeout: `docs/evidence/gate-8081997/`.
- Initial code `aac1560cf0699f16a3c53bb3ebb707f0707cb366` also passed its gate (990/3); closeout review then replaced native JSON parse errors with a constant code to prevent response snippets entering run errors. Added a regression and repeated the full gate on the final SHA; both evidence directories remain. No retained database migration, new dependency, production seed or live source request.
- JSON/027 parent review PASS after the P2 repair (see repair record above); R2 overall incomplete. Live/paid/LLM/browser/S7 NOT_RUN (no UI/routes). Code/docs whitespace check passes excluding raw build logs, whose tool-emitted trailing spaces remain intact. CI silence is not CI PASS.
- Slice contract: `docs/plans/r2-json-list-2026-10-13.md`.

### R2 web_list - approved 026 and collector/storage integration (2026-10-12)

- User approval at 12:11:25 UTC resolves the previous migration-confirmation blocker. This slice implements 026 and wiring only; no retained database migration or live source activation.
- Source kind now permits web_list. Nullable per-version date_evidence preserves raw/date/timezone basis without modifying old versions. Existing source rows, IDs, health, foreign keys, indexes and triggers are preserved by the transaction-safe rebuild. RSS identity stays unchanged; only web_list version identity includes date evidence.
- The collector reuses the secure byte-fetch/decoder path and existing writeEntry/finalization. Invalid configuration fails before fetching; empty lists require the parser's explicit empty marker. No production seed, registry/GET, CA, json_list, paid or R3 change.
- Local gate PASS on clean code SHA `8cbf8343444b62c0bb06f59a249cefc74f404caf`: install/build/typecheck/lint, all targeted sets and three isolated smoke commands exit 0; web_list 42/42 (35 parser + 7 integration), intel 88/88, full suite 105 files / 944 passed / 3 skipped. Raw command/SHA/stdout/stderr/exit logs and actual Neat Freak closeout: `docs/evidence/gate-8cbf834/`.
- First gate at `1f12ce1528c82aace4a2839bbda00a078c2b9c5e` failed only the stale translation test schema assertion (25 vs 26); its unmodified evidence remains in `docs/evidence/gate-1f12ce1/`. The assertion repair is in the final tested code SHA. Code/docs diff check passes excluding raw logs; raw build logs retain tool-emitted trailing spaces and therefore produce whitespace warnings.
- Parent review PASS for code `8cbf834` / evidence `97fc682` (reported by parent before the JSON slice). The 42/944+3 results remain executor evidence, not an independent parent rerun; R2 overall remains incomplete. Browser/S7 NOT_RUN (no UI/routes); live/paid/LLM NOT_RUN. No retained database was opened for migration. Branch CI silence is not CI PASS.
- Prior parser evidence: code 6c5e1515173f4d35a7c7d1b4f17176d4e813e725, gate-6c5e151 (34 parser, 936 full passed / 3 skipped). P2 query identity fix: b8a91049f1106e999a64fde3e2ce6ac52f3891d6, gate-b8a9104 (35 parser, 937 full passed / 3 skipped). Those earlier gates do not verify this new integration.
- Current slice contract: docs/plans/r2-web-list-2026-10-12.md.

### R0 — 门禁 G 执行记录

- 时间：2026-10-09（Asia/Shanghai）。
- Node `v24.15.0` / modules `137`；pnpm `10.30.3`；`SHIPPING_DATA_MODE=mock`；`.tmp/` 已创建。
- `pnpm install --frozen-lockfile` exit 0（锁文件已是最新，prepare hooks 正常）。
- `pnpm build` exit 0（既有 chunk/Browserslist 警告，未新增失败）。
- `pnpm typecheck` exit 0；`pnpm lint` exit 0。
- `pnpm exec vitest run -c vitest.config.ts` → **76 files / 824 tests passed** exit 0。
  - 首次全量跑 **823/824**：`server/services/article-service.test.ts`「bounded runtime job」因 job 默认 `now()` 读墙钟，fixture `publishedAt/current_until` 在 2026-10-09 已出 current 视图 → 0 次 HTTP；已用固定 `2026-09-12T00:00:00.000Z` 注入 job+service（同文件「rotates」用例模式），重跑全绿。
- `git diff --check`、`git diff --check origin/main...HEAD`、`git diff --cached --check` exit 0（仅 LF→CRLF 正常警告）。
- 结论：**GATE_G_SEQUENCE_ALL_PASS**（PowerShell 下 plan §4.3 的 `node -e require("node:fs")` 步骤需改引号或改用 `New-Item .tmp`，与 S5 脚本记录一致）。

### R0 — 收尾增量检查（2026-10-09，仅文档/ADR 改动后）

- `pnpm lint` exit 0（提交前执行）。
- `git diff --check`、`git diff --check origin/main...HEAD`、`git diff --cached --check` exit 0。

### R0 — R0-1 提交后工作区

- 2026-10-09 R0 交付提交后：`git status` → **On branch codex/shipping-hot-r0-baseline-decisions**, **nothing to commit, working tree clean**（无暂存/修改；`.tmp/**` 等本机路径由 ignore 或未出现在未跟踪列表中）。

### R0 — 洁癖收尾

- **结论：pending**（未执行 `scripts/audit-inventory.sh`：需要 Bash，本机不可用；不能标 PASS。）
- **补充证据（非替代）：** 已核对 `AGENTS.md` / `docs/architecture.md` / `docs/status.md` / ADR-006–008 与 `docs/plans/shipping-hot-risk-intelligence-2026-09-29.md`、`docs/intel-source-catalog.md` 入口一致；未删除 `.tmp/backup/uncommitted-vessel-work-2026-09-30.patch`；提交范围未含 `.env*`、保留库或日志。

## Standalone & Content Completion — S0 Baseline, Docs承接 and CI Policy — 2026-09-11 (historical stage record; see S1 below for current round)

Active plan: `docs/plans/shipping-hot-standalone-content-2026-09-10.md` (S0–S8). Archived historical plan: `docs/archive/shipping-hot-v3-real-data.md`.

- 阶段 / 验收 ID：S0 / A0-01–A0-07。
- 时间：2026-09-11（Asia/Shanghai；实际执行与提交时间，非方案编制日期）。
- 被测基础：draft 头 `4b5ff00a01aae9e8298ad088261440d2218e668b` 加本轮 S0 文档/CI 变更（同一阶段提交内受测；本节不预写该提交自身 SHA，PR #1 记录最终 SHA）。
- 环境：Windows (win32-x64)；Node `v24.15.0` ABI `137`；pnpm `10.30.3`；`better-sqlite3@12.6.2`；schema `v12`；`SHIPPING_DATA_MODE=mock`，隔离库 `SHIPPING_DATABASE_PATH=.tmp/s0-gate.sqlite3`（保留库未打开）。
- 执行项：`pnpm install --frozen-lockfile` exit 0；`pnpm build` exit 0；`pnpm typecheck` exit 0；`pnpm lint` exit 0；`pnpm exec vitest run -c vitest.config.ts` → `65 files / 748 tests passed` exit 0；`git diff --check origin/main...HEAD`、`git diff --check`、`git diff --cached --check` 均 exit 0（仅 LF→CRLF 正常警告）。
- A0-01 现场基线：远端 `origin/main@6f0a22cb…`；实施分支 `codex/shipping-hot-standalone-first-pass` 远端存在（本地初始未 fetch，已 fetch）头 `4b5ff00a…`；PR #1 `DRAFT` 未合并，头一致；未提交 `pages.tsx` 仅行尾差异（0 内容行），未跟踪 `.tmp/` 且未被 Git 忽略；未覆盖任何用户改动。现场与编制假设一致，无回退。
- A0-02 V3 归档：`git mv docs/plans/shipping-hot-v3-real-data.md docs/archive/shipping-hot-v3-real-data.md`；归档文件新增归档状态/日期/承接入口 banner，封版例外/失败/覆盖缺口原样保留；修复 `AGENTS.md` 与 `docs/plans/inbox/shipping-hot-six-country-official-calendar-completion.md` 的路径引用。历史 P7 事实未改写。
- A0-03 唯一计划：本计划整合进草稿既有工作单，成为唯一现役计划；未新增 PLAN/阶段报告/验收报告/交接副本；V3 遗留项在计划第 12 节有承接表。
- A0-04 架构与规则：`AGENTS.md` 更新产品定位、真实命令、S0–S8 授权边界、CI/提交规则与计划入口；`docs/architecture.md` 新增 “Standalone & Content Completion (S0–S8) change contract”，新目标一律标 `approved`，未实现项不当现有能力；旧 title/summary-only 边界保留为历史。
- A0-05 CI 静默准备：初始 active workflows 三个（`shipping-hot-checks.yml`、`docker.yml`、`release.yml`），运行基线记录到 `34428408421`（PR 检查）。已 `gh workflow disable` 三个 workflow（现 `disabled_manually`）；`shipping-hot-checks.yml` 改为仅 `push: branches: [main]` + `concurrency`；`docker.yml`、`release.yml` 作为计划内清理删除（Git 历史保留）。分支 push/PR 更新预期新增 CI 运行 `0`。`main` 无 branch protection、rulesets 为空。
- A0-06 基线工程检查：G 门禁全过，数量与环境见上；无未解释失败；构建仍输出既有 large-chunk/Browserslist/deprecation 警告。发现（留待 S1）：生产构建仍包含旧 NewsNow 路由（`api/oauth/github`、`api/login`、`api/enable-login`、`api/me/sync`、`api/s/*`）且把 `api/shipping/index.test.mjs`、`translation/secret.test.mjs` 等测试文件打成路由，属 A1-02/A1-04 目标。
- A0-07 测试隔离：`vitest.config.ts` 不加载 `.env.local`；仅 `scripts/load-env.ts`（dev/build/start 与两个 smoke 脚本）读取 `.env*`。两个真实 smoke 脚本默认指向保留库，本轮未运行；测试全程隔离库，保留 `.data/` 与 `provider-secrets.json` 未改动。
- 审查证据定位：独立审查由 `general` subagent 执行（当前环境无 `bugbot`/`review-bugbot` 命名 subagent），任务 ID `ses_f71afccacffelgtFCWA6cJfkpf`；发现“过早宣告阶段通过”与 status 双 current 冲突，均已修复。原始 CI 运行日志定位在 GitHub Actions：`34427819949`、`34427971620`、`34428408421`（均 `pull_request`，针对 `4b5ff00` 及更早提交）；本地 `install`/`build`/`typecheck`/`lint`/`vitest`/`git diff --check` 的原始输出在 2026-09-11 会话中生成，命令与退出码见上；仓库未新增平行报告文件，结论以本区块为权威。
- Neat Freak 手动等价检查覆盖：`git status`/未跟踪与忽略情况；规则链（`AGENTS.md` 与 `docs/` 入口一致性）；Markdown 跟踪清单与 `shipping-hot-v3-real-data.md` 旧路径引用扫描（仅归档 banner 与 `.tmp/` 副本保留）；CI YAML 触发/权限/并发静态核对；秘密与本地数据库定位（`.env.local`、`.data/*.sqlite3`、`provider-secrets.json` 均未进入提交）。**未覆盖（`pending/unavailable`）**：`scripts/audit-inventory.sh` 全量机械枚举（Bash 与脚本在本机不可用），故不使用“全部已同步”结论。无秘密或保留库被写入。
- A0-05 推送复核（已实测）：阶段提交 `87f477293e6f5e259ed0ad8d538faea241e98378` 推送到 `origin/codex/shipping-hot-standalone-first-pass`（`4b5ff00..87f4772`）后，实际 Actions 运行列表最新仍为 `34428408421`（2026-09-10），**本阶段 push 新增 CI/发布运行 = 0**；三个 workflow 仍为 `disabled_manually`。
- 结论与推进：S0 `PASS`（A0-01–A0-07 满足，A0-05 已推送实测 0 运行）。允许进入 S1（独立化）。
- 交付提交：`87f477293e6f5e259ed0ad8d538faea241e98378`（`chore: S0 establish standalone execution baseline and CI policy`，9 files changed）+ `3f166b47bb0117abb7e5f8a30d00656d260ca131`（`docs: record S0 push verification and stage result`）。分支头与 `origin` 一致。
- 数据模式：本轮为 Mock/隔离；无真实 Provider 调用；无付费调用。

## Standalone & Content Completion — S1 Standalone Product & Legacy Retirement — 2026-09-11 (historical stage record; S2 below is current)

- 阶段 / 验收 ID：S1 / A1-01–A1-08。
- 时间：2026-09-11（Asia/Shanghai）。
- 被测基础：S0 头 `f1116a5…` + 本轮 S1 变更（同一阶段提交内受测；PR #1 记录最终 SHA）。
- 交付范围：**Windows 本地完善与验收**（用户 2026-09-11 澄清）。服务器部署/实机发布为后续待授权范围；Docker 容器验收不属本轮本地必需项。
- 环境：Windows 10 Pro build `19045` (win32-x64)；Node `v24.15.0` ABI `137`；pnpm `10.30.3`；`better-sqlite3@12.6.2`；schema `v12`；`SHIPPING_DATA_MODE=mock`；隔离库 + 隔离服务 cwd。Docker：本机未安装（`docker --version` 不可用；无 `com.docker.service`/podman/nerdctl/containerd；WSL 无发行版；`HypervisorPresent=False`；当前会话非管理员）——**保留“未验证”，不属本轮**。
- 执行项：干净 worktree 冷启动（清空预编译缓存、无 `node_modules`）`pnpm install --frozen-lockfile` exit 0（**未使用** `--ignore-scripts`/旧 `node_modules`/手工复制），`better-sqlite3` 原生加载通过；`pnpm build` exit 0；`pnpm typecheck` exit 0；`pnpm lint` exit 0；`pnpm exec vitest run -c vitest.config.ts` → `65 files / 724 tests passed` exit 0；`pnpm test:e2e` → `E2E PASS`（写入 21 项 + 重启读回阶段）；`git diff --check` exit 0。测试数量变化：S0 `65/748` → S1 `65/724`（退役 `server/utils/date.test.ts` −39；新增 `server/middleware/security.test.ts` +15）。
- A1-01 产品独立：包名 `shipping-hot`；`index.html`/`pwa.config.ts` Shipping 元信息；移除 NewsNow GA/登录回调/旧域名；真实 Chrome 渲染的 DOM 无 `newsnow` 残留；PWA 能力保留、仅换品牌。
- A1-02 引用与依赖：按只读引用分析先解引用再删除；删除 175 个跟踪条目（旧 news sources、旧路由/OAuth/用户同步/缓存、共享 news model、旧资讯 UI、source/favicon 工具、NewsNow 资产）；`pnpm install` 移除 20 个不再使用依赖；锁文件与 manifest 一致；生产路由表只剩 `shipping/**`。
- A1-03 工具链：Node/pnpm/`better-sqlite3` 与项目一致（health schema v12、原生加载成功）。**Windows 干净环境完整安装已解决**：根因是 `prebuild-install@7.1.3` 硬编码 30s 下载超时，本机官方预编译包下载约 20–40s，超时即 `unexpected end of file` 并回退 `node-gyp`（缺 VS C++ 工作负载）；用 `patches/prebuild-install@7.1.3.patch` 改为可配置/180s 后，全新 worktree 冷安装成功（无 `--ignore-scripts`、无手工复制），`vite-plugin-with-nitro` 补丁亦自动应用。Docker 内工具链验证不属本轮（保留未验证）。
- A1-04 运行产物：`pnpm build` 成功（7.48 MB → 5.66 MB）；产品构建在隔离 cwd 启动成功、`/api/shipping/health` 200；`pnpm dev` 在独立 worktree 启动成功、8 路由 200；`ignore: **/*.test.ts` 生效（不再产出 `index.test.mjs`/`secret.test.mjs` 路由）。Docker 构建/启动不属本轮（保留未验证）。
- A1-05 数据路径（本地入口已实测）：Nitro 数据库解析为运行时 cwd。生产启动 = `<启动 cwd>/.data/shipping-hot-v3.sqlite3`；`pnpm dev` = `<worktree>/.data/shipping-hot-v3.sqlite3`；CLI smoke 用 `SHIPPING_DATABASE_PATH`。容器路径未验证（不属本轮）。保留库 `.data/shipping-hot-v3.sqlite3` mtime 操作前后恒为 `2026-09-10T14:51:51Z`。
- A1-06 访问边界：`server/middleware/security.ts` 要求 Host 在允许列表；写请求 `Origin: null`→403、跨站→403、不同本地端口→403、缺失 Origin 默认放行（`SHIPPING_ALLOW_NO_ORIGIN=false` 可关闭）；媒体类型按 `;` 解析后必须精确等于 `application/json`（`application/jsonp`→415）；chunked→411；声明体积超 1 MB→413。同源浏览器写与 `application/json; charset=utf-8` 放行。15 项单测 + 真实 Nitro HTTP 实测；被拒请求不改变隔离库（settings 读回不变），重启后仍可读。可选 `SHIPPING_ALLOWED_HOSTS`/`SHIPPING_ALLOWED_ORIGINS` 显式白名单（完整源含协议/主机/端口）。该边界不是用户鉴权，不能暴露公网。
- A1-07 数据兼容（旧→新，已实测）：用 pre-S1 代码（worktree `f1116a5`）在隔离库写入 settings(`refreshInterval=42`,`retentionDays=45`)、关注 `vessel-cosco-harmony`/`port-shekou`、翻译缓存（`succeeded`,`蛇口港公告`,`old-seed-hash`，schema v12）；S1 代码读取到完全相同的值，第二进程重启后再次一致；保留库未打开。`newsnow_data` 物理卷名与旧 `user` 表数据保留、未 DROP。
- A1-08 浏览器与回归：`scripts/e2e-smoke.mjs`（headless Chrome + CDP，`pnpm test:e2e`）对真实 Nitro + 隔离库执行：8 路由渲染外壳与标题、导航含 8 路由；深链接直达、刷新、前进/后退；浏览器同源写入 settings/watch 后读回、重启读回；日历月切换与日详情；全程未处理运行时/API 错误 = 0；未知 `/api/*`→404。G 全过。Docker 容器回归不属本轮（保留未验证）。
- 发现与修复：①`vite-plugin-with-nitro@0.0.3` 生产 renderer 引用无法解析的 `#nitro/index`，导致非 `/` 的 SPA 路由 500 → `patches/vite-plugin-with-nitro@0.0.3.patch` 修复为读取内建 `index.html`、未匹配 `/api/*` 返回 404；②`prebuild-install@7.1.3` 30s 硬编码超时阻塞干净安装 → `patches/prebuild-install@7.1.3.patch`。均属构建/运行缺陷修复，非新增业务。
- 审查与收尾（独立审查 + 真实 Neat Freak）：独立审查发现的 status 双 current 标签、架构旧章节 present-tense、计划 §7.6 Docker 必需项矛盾均已修复（架构加历史 banner；计划 §7.6 移除 Docker 必需项；status 合并为单一当前权威）。`git status` 干净；跟踪清单无密钥/数据库（仅 `example.env.server` 模板）；live 代码/配置无已删模块引用、仅余允许例外（`newsnow_data` 卷名、`@ourongxing/eslint-config`、`LICENSE`）。Bash 不可用，`scripts/audit-inventory.sh` 子步骤 `pending/unavailable`。
- 残留项：① Docker 容器未验证（保留真实状态，后续采用 Docker 时补验）；② 第三方补丁与 `vite-plugin-with-nitro@0.0.3`、`prebuild-install@7.1.3` 强耦合（升级需重生成）；③ `security.ts` 明确非用户鉴权。
- 结论与推进：**S1 本地范围 `PASS`；Docker 未验证，不属于本轮交付范围。** A1-01/A1-02/A1-06/A1-07 通过；A1-05 本地入口通过；A1-03/A1-04/A1-08 的 Windows 本地项通过（含干净完整安装与浏览器交互）。服务器部署/实机发布 `NOT_RUN / 后续待授权`。可按既定方案继续后续本地功能阶段（S2 起），不重复申请已批准的功能范围。

## Standalone & Content Completion — S2 Real Data & Eight-Port Coverage (offline inventory) — 2026-09-11

- 阶段 / 验收 ID：S2 / A2-01–A2-08。**结论：`S2 BLOCKED / coverage pending`（不能 PASS）。** 离线确定性验证与首批受控真实验证已完成；八港必需能力仍有覆盖缺口（公告仅 Shekou；官方预警 TMD/BMKG 已验证但无 CN/MY/PH/VN 官方源；Voyage focus-port 未完成；GFW/Open-Meteo/Portcast/Calendarific 因许可/商业条件暂停），因此不满足 A2-08，阶段为 BLOCKED/coverage pending，而非笼统“部分/未通过”。
- 范围：Windows 本地；凭据仅检查存在与加载位置，未输出任何值。
- 凭据存在（不输出值）：`.env.local` 有 `GFW_API_TOKEN`、`VESSELAPI_API_KEY`、`AISSTREAM_API_KEY`、`CALENDARIFIC_API_KEY`；`.data/provider-secrets.json` 有 `deepseek`。存在不等于获得新的付费调用或扩大调用量授权。
- A2-01 运行模式：离线通过——Real Mode 拒绝 Mock 血缘的既有覆盖保留；**修复** `server/providers/ais/index.ts` 在非 Real 模式不再构造真实 AIS 适配器（此前 `.env.local` 的 `SHIPPING_VESSEL_PROVIDER=aisstream` 会让默认 Mock 模式注册启用的真实 AISStream Job）；新增离线测试覆盖。
- A2-02 来源完整：已填八港覆盖矩阵（`docs/v3-real-provider-matrix.md` S2 区块），逐港区分来源/实现位置/历史证据/缺口/下一步；未接入港口显式未覆盖，不显示正常/0。
- A2-03 港口匹配：离线通过——`resolvePortIdentity` 对未映射 `CNYPG` 返回 `undefined`（不猜配）；对歧义别名（同值匹配多个 UN/LOCODE）返回 `undefined`（**修复**：原先取首个匹配）；新增测试覆盖别名/未映射/歧义。
- A2-04 失败与时效：离线通过——新增 Calendarific、Feed、Portcast、Open-Meteo 的 HTTP 失败分类测试（401/403/429/503/504 + 结构变化/超时；其中 `entitlement_missing` 仅 Calendarific 的 403 分支有测试）；401/403/429/超时/结构变化/正常空结果/过期/同来源 last-known 的既有覆盖见矩阵清单。
- A2-05 阅读无副作用：既有覆盖（`shipping-store.read-only.test.ts`、`voyage-read.test.ts`、`ais-position-api.test.ts`、`v3-readiness.test.ts`）证明 GET/Repository 读不调用 Provider；本区块未新增真实调用。
- 公开条款核查（2026-09-11，官网）：GFW 仅限非商业（公司用途需自定义许可，`apis@globalfishingwatch.org`）；Open-Meteo 免费层仅非商业（公司用途需付费/自建）；Portcast 为付费 SaaS（公开页非许可）；Calendarific 免费层非商业且缓存限 30 天；The Loadstar 仅允许 RSS 链接+有限摘录、禁止全文入库；BMKG 免费需署名、**商业用途需书面许可**；TMD 为 WMO 注册 CAP 公共源；VesselAPI 有免费额度（剩余额度为账户私有）；AISStream 免费 fair-use。详见矩阵。
- A2-06 真实闭环（首批受控，2026-09-11）：**已执行**——The Loadstar `10/10`、Shekou official `5/5`、BMKG `18/18` 成功；该轮 **TMD 失败**（`provider_unavailable`，fetch failed），已由下一条修复并重验为 `12/12`；此处的“失败”仅描述该轮，被后续证据取代。持久化：`feed_items` 33 条全 `source_type=real`（BMKG 18、Loadstar 10、Shekou 5）、`feed_item_history` 33、Mock 0；`GET /api/shipping/feed` 返回 28 条 current（BMKG + Loadstar；Shekou 5 条已持久化但按日期/时效不在 current 视图）；`/feed` 页面渲染真实来源链接；重启读回稳定；零 Mock 通过。未调用 GFW/Open-Meteo/Portcast/Calendarific/VesselAPI/AIS/DeepSeek。
- A2-06 TMD 修复 + VesselAPI/AIS 最终受控（2026-09-12）：**TMD 根因是 Node 拒绝 TMD 不完整 TLS 链**（endpoint 正确，curl 200/text-xml）。修复改为 **`NODE_USE_SYSTEM_CA=1`**（进程使用 Windows 系统 CA，`dev` 保留原 `NODE_OPTIONS=--use-env-proxy`，不覆盖 `NODE_OPTIONS`，不关闭 TLS 验证、非 TMD 专属绕过）；重跑 TMD `12/12`、BMKG `3/3`、Loadstar `10/10`、Shekou `5/5`，零 Mock 通过。**VesselAPI 最终受控**（本批 5 次成功请求，额度 `144→137`）：搜索/身份命中 HANSA；选中 2 个 Active 目标；**ETA 非空**（MSC AMY→LTKLJ、MSC ILLINOIS VII→CNTXG）；经应用适配器持久化 `CNTXG` 航次（`newEpisodes=1`、`sourceType=real`），API `GET /api/shipping/vessels/imo:9197545/voyage` 返回 200，零 Mock。`CNTXG` 不在八港 → focus 覆盖仍 pending。**AISStream 最终受控**：1 连接、单一 MMSI `636021995`、蛇口小区域、120s、结束关闭，**0 观测**（VesselAPI 无当前位置，bbox 取八港区域；按要求 0 条即停止）。GFW/Open-Meteo/Portcast/Calendarific 仍暂停；DeepSeek/商业船期未启动。
- A2-07 零 Mock / 重启：两批均通过——schema 发现 13 表 `actualMockRows.total=0`、`zeroMockGate.passed=true`；重启后 `PRAGMA integrity_check=ok` 且无 Mock 行。
- A2-08 覆盖验收：**未通过（coverage pending）**——八港必需能力仍有缺口：公告仅 Shekou（且未入 current 视图）；官方预警 TMD/BMKG 均已 `12/12` verified live，但 CN/MY/PH/VN 无官方预警源；Portcast/Open-Meteo/Calendarific 因许可/费用暂停；VesselAPI Provider 路径已验证（含非空 ETA 与 SQLite/API 闭环），但 focus-port 覆盖仍未完成（`CNTXG`/`LTKLJ` 不在八港，`CNYPG` 未映射）；无新增 Provider。不因空状态显示正确而改为覆盖通过。
- 在线/真实部分：首批受控已执行（TMD/BMKG/Loadstar/Shekou 持久化闭环；VesselAPI 搜索/身份/ETA/航次闭环；AIS 本轮 0 观测），逐项记录了请求/来源时间/持久化/API 回读/重启回读/零 Mock。启动 Real 时仍须枚举并限制已注册 Job（不得顺带启动未授权翻译、日历全量同步、商业船期或无界 AIS 订阅）。剩余暂停来源见矩阵 “Real part”。
- 离线测试新增：`calendar.test.ts`、`feed.test.ts`、`shipping.test.ts`、`port-directory.test.ts`、`ais/index.test.ts`；另修复 `server/database/port-directory.ts` 与 `server/providers/ais/index.ts` 两处隔离/匹配缺陷。
- G 门禁（本地，隔离库 `.tmp/s2-gate.sqlite3`）：`pnpm build`/`typecheck`/`lint` exit 0；Vitest `65 files / 733 tests passed`（S1 724 + S2 新增 9）；`git diff --check` exit 0。
- 结论与推进：**S2 `BLOCKED / coverage pending`**（能力矩阵内部仍可用 `PARTIAL / COVERAGE_PENDING`）。已验证并继承：TMD `12/12` verified live、BMKG、Loadstar、Shekou 真实数据；VesselAPI 搜索/身份 + 非空 ETA + SQLite/API 闭环；AISStream 本轮受控订阅 0 observation。仍缺口/暂停：八港 focus coverage 未完成；GFW/Open-Meteo/Portcast/Calendarific 因许可/商业条件暂停。S2 不 PASS，八港最终目标不缩减。停止重复 Provider 验收，历史 V3 + 本轮针对性复验作为现有证据继承。

## Standalone & Content Completion — S3 Annual Calendar Official Evidence (kickoff) — 2026-09-12

- 状态：**正式启动**；官方资料搜集/核对尚未完成；S3 未通过。不启用 Calendarific 全量同步；不调用付费模型替代查证。
- 范围：TH/ID/MY/PH/VN 的 **2026 与 2027** 官方年度资料，核对全国/地区/机构、补休/补班、条件性休假与临时公告；不作为全国完整性结论。
- 官方来源目标（待逐项抓取正文并写入 `docs/data-candidates/calendar/`，验证后晋级 `server/data/annual-calendar/`）：TH `thaigov.go.th` / 内阁及内阁秘书处公告；ID `kemenkopmk.go.id` / `setkab.go.id`；MY `kabinet.gov.my` 及各州官方；PH `officialgazette.gov.ph` 年度公告与后续特别公告；VN `baochinhphu.vn` / `vanban.chinhphu.vn`。
- 流程：官方正文 → 结构化候选 → 日期/来源/地区/冲突校验 → 差异 → 满足规则晋级年度 JSON → 构建后展示。未公布年份显示“尚未公布”，已公布未采集显示缺口。
- 逐国×年官方资料核查状态（2026-09-12 首次上网核对；来源为官方政府/内阁/劳动或气象金融公告）：
  | 国家 | 2026 | 2027 |
  | --- | --- | --- |
  | TH | **已公布、已取得官方依据**：BOT B.E. 2569/2026 金融机构假日公告 + MFA 领事馆官方表可交叉核对；现有 `TH-2026.json` 23 条与官方表 **diff=0**（stable ID 保持，见 `pnpm calendar:diff`） | **有行业依据、非全国主依据**：BOT 公告 **No. 37/2569**（2026-08-17 签署，2026-08-25 宪报）金融机构 2027 假日 18 天；**仅为金融机构行业范围**，未取得全国政府机关主日历前不晋级；已建 `TH/2027/review.md`（sector evidence only） |
  | ID | **已公布、已取得官方依据**：SKB 三部长 2025 年第 1497/2/5 号（17 国家假日 + 8 集体休假，2025-09-19 签署）；`ID-2026.json` diff=0 | `not_published_found_as_of_2026-09-12`（未找到 2027 正式公告；已建 `ID/2027/review.md`，不猜日期） |
  | MY | **已公布、已取得官方依据**：内阁/首相署 HKA-2026 + 联邦公报 33499-33501 + P.U.(B) 111/112；`MY-2026.json` diff=0 | **已正式公布、官方文件待取**：BKPP/JPM 已列 Hari Kelepasan Am Tahun 2027；2026-09-12 直连 kabinet.gov.my 发生 transport error，尚未取得官方 PDF；**未晋级**，不依赖新闻报道；已建 `MY/2027/review.md` |
  | PH | **官方政府来源已补、镜像降级**：年度主表 Proclamation 1006 s.2025 + 后续 Eid（1189 于 2026-03-20、1264 于 2026-05-27）均已在 runtime；lawphil 由 `official_original_verified` 降为 `legal_text_mirror_cross_reference`，事件来源引用改为 PCO/PIA 具体官方页面（`official_pco_release_verified`）；Official Gazette 通用目录页引用已移除，签署原件在 `PH/2026/review.md` 记 `original/gazette pending`（原页返回 403，未取得，但不等于“官方依据缺失”）；source-aware diff 显示 **事实 0 变化、`evidence-changed=21`、`sources +3/-3`**，晋级后 diff=0 | `not_published_found_as_of_2026-09-12`（已建 `PH/2027/review.md`） |
  | VN | **已公布、已取得官方依据**：政府 9859/VPCP-KGVX 与内务部 Thông báo——公职春节 16–20/02/2026、国庆 01–02/09/2026 且 31/08↔22/08 调班；`VN-2026.json` diff=0 | **仅提案、未生效**：内务部 2026-09-11 提交 7 天春节（04–10/02/2027），待总理审批；**不晋级**；已建 `VN/2027/review.md` |
- 分类（10 格）：TH/ID/MY/PH/VN 2026 = 已取得官方依据且与候选 **diff=0**；PH 2026 = 官方原件待取（`gazette_original_pending`）；TH 2027 = 行业依据、非全国主依据；MY 2027 = 已公布、官方文件待取；VN 2027 = 提案未生效；ID 2027 / PH 2027 = `not_published_found_as_of_2026-09-12`。
- 已实现**source-aware**校验/diff 入口 `pnpm calendar:diff`（`server/services/annual-calendar-diff.ts` + 脚本 + 测试）：除日期/country-year/stable ID/sourceDocument 引用/重复/范围外，事件级 diff 纳入 `sourceDocumentIds`（顺序稳定化）与 `notesZh`（并单列 `notes-only`），另出 sourceDocuments 级 added/changed/removed（比较 id/url/officialInstitutions/documentNumbers/publishedAt/evidenceStatus/relationshipToAnnualCalendar）；重复执行稳定、不自动 commit/push。**2026 五国最终 diff=0**；PH 2026 证据升级过程演示了“事实 0 变化、evidence-changed=21、sources +3/~3”。
- A3-06 最小实现（复用现有链路，未建第二套系统）：`annual-calendar` service 支持 2026/2027——有正式 `<COUNTRY>-<YEAR>.json` 就返回 dataset，无正式 JSON 就返回轻量 country-year 状态（`available`/`not_published`/`published_not_imported`/`sector_evidence_only`/`proposal_not_effective`），状态直接维护在 `server/services/annual-calendar.ts` 附近；无数据库/Repository/Runtime Job/第二套同步/缓存/Provider；前端复用现有 `/calendar` 页面（有数据渲染事件、无数据显示状态），未新建 2027 页面或模块。API 实测：2026 = 5 datasets + 全 available；2027 = 0 datasets + `ID:not_published / TH:sector_evidence_only / MY:published_not_imported / PH:not_published / VN:proposal_not_effective`；reference GET 仍 provider-free。MY-2027.json 一旦按 candidate→diff→runtime 晋级，在 registry 显式注册后即被服务加载。
- A3 最终结论（仅 PASS / BLOCKED）：A3-01 **PASS**；A3-02 **PASS**；A3-03 **BLOCKED**（MY 2027 已由 BKPP/JPM 正式发布，但当前环境无法取得官方年度文件，无法完成“已发布年度主表逐项 diff”这一强制验收要求；TH/ID/MY/PH/VN 2026 已完成 `reviewed / no change`，PH 后续 Eid 1189/1264 已含，validator `invalidDatasets=0`）；A3-04 **PASS**（scope/work 类型经 `calendar:diff` validator 与既有 targeted tests 校验，未混用、工作日不标休假、无港口停运结论）；A3-05 **PASS**（日期/stable ID/引用/类型经 validator；补休/替代日/补班/条件性休假/跨月/同日不同事项由既有 `annual-calendar.test.ts` 语义断言覆盖）；A3-06 **PASS**（service 支持 2026/2027 + 状态；浏览器 QA：年份/月份切换、国家切换、状态显示、working-day filter、来源展开、console errors 0）；A3-07 **PASS**（source-aware `calendar:diff` 验收：identical→0、改一条只报该条、引用重排→0 假 diff、source URL/evidenceStatus 改→source diff；不写文件/不 commit/push；证据版本用 Git 历史）；A3-08 **PASS**（reference GET provider-free、不写 Calendarific 缓存、不影响 Event/HOT；full tests/typecheck/lint/build 全过；浏览器 0 console/API error）。
- **S3 最终状态：`BLOCKED` — solely by A3-03 / MY 2027 official annual file published but not retrievable in the current environment.** A3-01/02/04/05/06/07/08 均 `PASS`；TH 2027 仅行业证据、PH Official Gazette 签署原件为 provenance enhancement，不再列为 blocker。

> 以下 “Current Project State — verified 2026-09-09” 及更早的带日期段落为上一轮历史快照，不再描述本轮现役分支；其 “Current working branch = main” 等表述只对应 2026-09-09 当时状态。本轮现役入口见上方 S0 记录与活动计划。

## Annual Reference Calendar — 2026-09-09 (additive slice; see S0 record above for current round)

- User-approved scope is a fixed-file Southeast Asia annual reference calendar, not the historical six-country automatic-source migration proposal. `/calendar` exclusively displays the reference month grid. At the user's request, the operational-cache switch was removed; the old unmounted component and backend/data remain untouched. No existing Calendarific/Runtime, database schema, Secret, Event/HOT or China capability was changed.
- `GET /api/shipping/calendar/reference?year=2026` reads only bundled `server/data/annual-calendar/*-2026.json` through a dedicated service. It does not access the database or any Provider. These five files are the display snapshot authority; `docs/data-candidates/calendar/` remains preparation/review evidence, not a runtime dependency. Updates require explicit manual review and a new build, not polling.
- 100 reference entries: ID 25, TH 23, MY 15, PH 21, VN 16. Thailand retains weekend original dates separately from their substitute holidays, labels government-office substitutes explicitly, and marks cross-checked records as primary-evidence pending; its nationwide SOC annual body remains unverified. VN includes conditional April 27 substitute leave. Country selection, month/year navigation, daily details/source links, scope labels and a working-day filter are implemented. 2027 explicitly has no imported reference dataset. FullCalendar remains a reference only; no dependency was installed.
- Data remains bounded reference material, not whole-year operational completeness: TH prominently incomplete; MY state/substitution exceptions not fully expanded; PH includes legal-text mirrors; VN government summaries retain a primary-text gap. Government, regional, collective leave and working-day conditions are visible, not silently represented as universal closure. No new live Provider verification or human double-review is claimed.
- Verification: full Vitest 65 files / 748 tests, typecheck, full lint and production build passed; existing chunk/Browserslist/deprecation warnings remain. Independent Bugbot found a return-navigation issue on operational loading/error states; it was fixed and independently rechecked with no further actionable findings. The 23-item Thailand promotion was rechecked with the annual-calendar targeted suite (4 tests) plus the same full 748-test gate and then passed independent review with no unresolved actionable defect. Browser QA used the actual production client and real static reference service in an isolated HTTP harness, with the unrelated Shipping snapshot mocked: Thailand-only filtering, the 05-31/06-01 and 12-05/12-07 original/substitute pairs, the `政府机关补休` label, `交叉核对，主依据待核验`, `待核验入口` and `发布日期未知` all passed with no console error. Earlier month/year, multi-country, conditional April 27 leave and missing-2027 checks remain prior evidence. The narrow viewport uses horizontally scrollable date cells. This is not a live Nitro/database/Provider verification and does not count as human double-review.
- Neat Freak closeout for the calendar implementation reconciled code/docs/rules and candidate-versus-display authority before submission; Markdown/rule inventory and relevant secret-pattern/tracked-artifact checks completed. Bash remains unavailable, so the real skill's Bash inventory could not execute; manual Windows checks were used and that Bash substep remains pending/unavailable. The reviewed implementation was subsequently committed and pushed at `e341158`; no deployment, authorized memory change or cleanup occurred. Existing `.tmp/`/database artifacts remain preserved, including `.tmp/annual-calendar-preview.ts` and build output for inspection.
- Current verified business-code baseline: `main@e34115870804c0ef0040a568968c9ecce81af786` (`feat: expand Thailand annual calendar references`). A real-time `git ls-remote origin refs/heads/main` query on 2026-09-09 returned the same SHA. The annual calendar and Thailand promotion are committed; this documentation-only synchronization is intentionally uncommitted and has no predeclared future SHA. Older rebaseline/Phase 1 statements below are historical where superseded here.

> P7 evidence snapshot date: 2026-09-04
> Phase 1 local verification date: 2026-09-08 (offline calendar/runtime tests, full tests, typecheck, lint, build and independent review; no real-Provider re-verification)
> Knowledge sync date: 2026-09-08
> Current state authority: this rebaseline section. Dated sections below are historical checkpoints unless explicitly marked current.

## Project State Snapshot — 2026-09-09 (historical; see S0 record above for the current round)

| Item | Current state |
|---|---|
| Current Project Phase | `V3 — FINAL SEALED` remains the historical P7 baseline; approved Phase 1 repairs and the separate five-country annual reference calendar are committed on `main`; remaining business/data coverage is bounded below |
| Verified business-code baseline | `e34115870804c0ef0040a568968c9ecce81af786` — `feat: expand Thailand annual calendar references` |
| P7 Entry Git Head | `4824d63f8e135ff3c9eb0849d9ba49e832ae000c` — `docs: rebaseline v3 state for p7 entry` |
| Business-code baseline | `f7281c7ea58444dc3b2d55930d0069c45055cab8` — `fix: preserve persisted feed lifecycle on reads` |
| Current working branch | `main` (tracking `origin/main`; documentation-only synchronization may be uncommitted; retained `.tmp/ShippingHot-WebDiagnosis-20260908/` remains untracked by instruction) |
| Historical P7 acceptance branch | `codex/shipping-hot-v3-real-data` at `ed2c8448699971328b23247508a7b91fb537ab6b`; historical evidence branch, not the current checkout |
| Remote state | Real-time query on 2026-09-09 confirmed `origin/main` at `e34115870804c0ef0040a568968c9ecce81af786`; historical P7 branch evidence remains `ed2c8448699971328b23247508a7b91fb537ab6b` |
| Schema | `v12`; migration changes in this review: none |
| Toolchain | Node `24.15.0`, ABI `137`, `better-sqlite3@12.6.2` |
| Operational Mode default | Mock; Real Mode remains explicit and fail-closed |
| Retained DB / Secret / env | Retained `.data/shipping-hot-v3.sqlite3`, Secrets and committed env were not changed; P7 used only process-scoped env and `.data/p7-final-seal-20260904.sqlite3` |
| External Provider calls | P7-D used only existing approved adapters; Phase 1 made `0` external calls; the Web diagnosis used Mock Providers and an isolated temporary SQLite only; DeepSeek remains uncalled in this Phase 1; no Schedule endpoint, JMA, Maritime Executive or new Provider was called |

### Core Sealed Foundations

- P0 Persistence: `SEALED`; SQLite is the Shipping HOT persistence truth.
- P1 Port Directory / Mock Isolation: `SEALED`; the formal directory remains the eight-port baseline and Real Mode reads only `real|imported|derived` lineage.
- P2 Search / Identity / Runtime: `SEALED`; GFW is the accepted Vessel Search/canonical identity provider path, with provider-free repository reads.
- P3 Feed Freshness: `SEALED`; persisted `visibility`, `current_until` and `source_type` are the canonical lifecycle projection. Read hydration never re-runs `applyFeedFreshnessPolicy()`, explicit `history`/`quarantine` cannot reactivate, and read-time expiry is non-mutating.
- Home Feed-HOT display: `SEALED`; original Feed facts are ranked first, then only Feed-kind HOT presentation receives cached display enrichment.
- Translation Runtime Mode Decoupling and Placeholder Reliability: `SEALED`; row-level `translation_placeholder_changed` is non-circuit-blocking, while `provider_contract_changed` keeps Provider-level circuit semantics.
- Translation Settings UI: `IMPLEMENTED / VERIFIED`; fixed DeepSeek/model/target, budget and usage/cache state, redacted Secret metadata, safe write/delete and fixed harmless test are exposed without returning an API key.
- Root UI devtools: removed from `src/routes/__root.tsx`; no React Query or TanStack Router floating debug widgets remain.

### Verified Live Capabilities

- GFW Vessel Search / canonical identity: `VERIFIED_LIVE`.
- AIS PositionReport continuous tracking: `VERIFIED_LIVE`.
- AIS Area: `VERIFIED_LIVE` through its independent persisted metric and restart evidence.
- Port Intelligence / Portcast public-page path: `VERIFIED_LIVE`, with limited coverage.
- Open-Meteo Weather: `VERIFIED_LIVE`.
- Official Weather Alerts: `VERIFIED_LIVE` for enabled TMD/BMKG source Jobs; JMA remains `LIVE_PENDING`/disabled.
- VesselAPI Voyage/ETA Provider path: `VERIFIED_LIVE`; this is separate from focus-port operational coverage.
- DeepSeek Provider and automatic Translation Runtime: `VERIFIED_LIVE` based on accepted credential/connectivity, runtime, cache, recovery and Feed UI evidence. Translation remains optional enrichment; this does not silently promote the separate T3D browser/server finalizer beyond its accepted evidence.

### Partial / Coverage Pending

- Voyage operational focus-port coverage: `COVERAGE_PENDING / PARTIAL`; accepted destination `CNYPG` is outside the current Port Directory mapping. This is a coverage gap, not a Provider-path failure.
- Calendar: `IMPLEMENTED / COVERAGE_PENDING`; Calendarific persistence is verified, while full current+next-year and official/manual completeness remain open.
- Official Weather Alerts: enabled TMD/BMKG are live; JMA and geographic/focus-port association coverage remain partial.
- Port Intelligence, Weather and Feed: provider paths are live, but public-source/geographic coverage remains bounded and must be accepted explicitly.
- P7 Final Real-data Seal: `SEALED`; controlled Real Mode readiness is `ready=true / overall=degraded` with no failed hard checks, and approved coverage gaps remain explicit rather than inferred.

### Optional / Out of Scope

- Translation scope is FeedItem `title`/`summary` only, with Chinese-first Feed UI and `查看原文`; Home HOT enriches only `kind="feed"` display text.
- Event HOT Translation is `OUT_OF_SCOPE`; Event/HOT facts, severity, dedupe, freshness, relevance and ranking continue to use original facts.
- Commercial Schedule is `NOT CONFIGURED / ENTITLEMENT-DEPENDENT`; AIS/VesselAPI ETA is not carrier schedule. The UI must remain explicitly unavailable without Mock schedule data.
- Translation is outside the REAL_OPERATIONAL hard-readiness gate.

### Current P7 Final Seal Status

`P7-A` through `P7-G` are complete. The final controlled Real Mode acceptance passed the required Runtime → SQLite → Repository → API → Readiness boundaries; Event/HOT evidence, restart persistence, schema-discovered zero-Mock scans and the required browser routes passed. Readiness is intentionally `overall=degraded` only for approved coverage-pending capabilities; no hard check is blocked.

### P7 Final Real-data Seal — 2026-09-04

> This section is a historical snapshot; its `main` SHA is not the current checkout. The current state is recorded in the rebaseline table above.

`V3 — FINAL SEALED` remains the P7 acceptance state. P7-A through P7-G were accepted on the historical branch `codex/shipping-hot-v3-real-data` at `ed2c8448699971328b23247508a7b91fb537ab6b`. The historical sentence formerly naming `main@f338ccf` with uncommitted Phase 1 changes described that earlier checkpoint only; the current checkout is recorded in the rebaseline table above.

## Remaining Business Scope Rebaseline — 2026-09-08

This rebaseline is deliberately bounded to the approved eight-port product scope and the six Calendar countries (`CN`, `TH`, `ID`, `MY`, `PH`, `VN`). “Complete” below never means global port, carrier, warning or news coverage.

| Item | Current fact state | Finite acceptance boundary | Next authority |
|---|---|---|---|
| Six-country current + next-year Calendar runtime | `VERIFIED` offline for independent country/year cache checks, partial/all failure isolation, source-accurate coverage, provider-free GET and current-sync-only counts; live business completeness remains `COVERAGE_PENDING` | For each of 12 country/year cells, expose checked sources, cache/sync/provider state and event count; a cell is not complete while Calendarific is partial/unknown or official/manual evidence is absent. A real verification, if separately authorized, is capped at 12 Calendarific requests including retries and must stop on unknown quota, auth/rate-limit or contract change. | Existing boundary may be re-verified; adding an official live parser/source or bundled official/manual dataset requires architecture approval. |
| Current Voyage ↔ focus Port | VesselAPI ETA path is `VERIFIED_LIVE`; canonical focus-port association is `PARTIAL`. Directory matches resolve only through exact verified alias/UNLOCODE identity. `CNYPG` remains an official destination observation with no `destinationPortId`. | Preserve the raw official destination key and trusted ETA time; set a canonical port relation only when the active directory resolves it exactly; directory-external destinations remain visible/unmapped and keep focus coverage pending. | Expanding the formal Port Directory, including adding `CNYPG`, requires architecture approval. |
| JMA official warnings and geographic association | Parser contract is `IMPLEMENTED`; public activation is `LIVE_PENDING` and disabled. TMD/BMKG are `VERIFIED_LIVE` only for their enabled source paths. Port association is evidence-only string/alias/UNLOCODE matching; no coordinates or polygon relation exists. | Enable JMA only after an isolated official-payload probe proves stable source structure, timestamps/severity/lifecycle fields and fail-closed empty/changed responses. An alert may link to an approved focus port only from reliable alert geography mapped to that port; otherwise `relatedPortIds=[]` and uncertain time/severity/expiry remain explicit. | JMA activation and any new geospatial warning model/source require architecture approval; current eight-port scope contains no Japanese port. |
| Port / Weather / Feed coverage | `VERIFIED_LIVE` but source-bounded: Portcast public pages and Open-Meteo cover the eight directory ports only; active Feed is The Loadstar plus Shekou `/ywgg/`; Maritime Executive is disabled after connectivity failure; Yantian/Nansha sources are deferred and Laem Chabang/Port Klang parsers remain pending. | Each source must keep independent runtime evidence, same-source last-known behavior, source/update/fetch times and zero Mock in Real Mode. Unavailable pages, ports or publications remain unavailable; a successful request or non-empty result is not complete coverage. | New/replacement source, provider, SDK or dependency requires architecture approval. Existing parser defect fixes need no new architecture decision. |
| Commercial Schedule | `EXTERNAL_ACCESS_RESTRICTED / NOT CONFIGURED`. DCSA is a normalization/API standard, not a schedule data provider; current official guidance directs consumers to obtain access from a publishing carrier. No existing repository evidence proves an entitled carrier Schedule API or a legally reusable anonymous feed. | Accept only carrier-published planned calls/routes through an approved server-side adapter with documented access/terms/quota, exact vessel/service/voyage and port identities, timestamps and provider evidence. AIS/VesselAPI ETA, Mock, inferred rotation and scraped gated portals cannot satisfy this item. | Requires proof of existing carrier entitlement or a separately approved lawful free Provider; then architecture approval before implementation. |

### 2026-09-08 Scope Verification

- No application Provider, retained SQLite database or real Secret was opened. Public documentation research used no credentials or business API calls.
- Targeted offline verification: 8 files / 193 tests passed (Calendar, Voyage, official warning and Readiness boundaries).
- The first independent Bugbot review found two actionable issues: composite Calendar cache eligibility checked only the primary Provider ID, and the Calendar page description omitted China. After those fixes, a second independent review found the production Registry still treated all active provenance sources as cache-required, so empty official/manual placeholders caused a permanent cache miss. The cache contract now distinguishes readable provenance from configured required sources; the final independent review first requested documentation reconciliation, then re-reviewed the reconciled diff and found no actionable defect.
- Final cache-fix targeted verification: 3 files / 52 tests passed (actual Registry composition, Calendar Provider and Runtime). Fake Calendarific made 12 calls on the first six-country/two-year run and 0 additional calls on the fresh second run. Final full verification: 64 files / 744 tests passed; `pnpm typecheck`, `pnpm lint`, `pnpm build` and `git diff --check` passed. Build emitted only the recorded large-chunk, stale Browserslist and dependency deprecation warnings; performance work is explicitly paused. No real Provider, Web server, retained database or Secret was used.

| Gate | Final evidence |
|---|---|
| P7-B capability review | Voyage Provider path `VERIFIED_LIVE`; Voyage focus-port `COVERAGE_PENDING / PARTIAL`; Calendar `IMPLEMENTED / COVERAGE_PENDING`; TMD/BMKG `VERIFIED_LIVE`, JMA `LIVE_PENDING / disabled`; Commercial Schedule `NOT CONFIGURED / ENTITLEMENT-DEPENDENT`; Portcast public coverage limited; Translation `SEALED + VERIFIED_LIVE` optional; Event/HOT Translation `OUT_OF_SCOPE`. |
| P7-C decisions | No Port Directory expansion, no `destinationPortId` fabricated for `CNYPG`, no Schedule entitlement assumed, no JMA activation, no new Provider/schema/Secret. Approved gaps are non-blocking coverage boundaries. |
| P7-D activation | Existing `pnpm smoke:v3-real-activation` in process-scoped `SHIPPING_DATA_MODE=real`, `SHIPPING_VOYAGE_PROVIDER=vesselapi`, and temporary `.data/p7-final-seal-20260904.sqlite3`: 10 Jobs registered, Voyage safely skipped with `no_eligible_voyage_targets`, AIS Area safely skipped with `no_eligible_ais_area_ports`, Loadstar 10, Shekou 5, Calendar 259, Port 8, Weather 5, TMD 8 and BMKG 3 records written; Translation skipped `translation_disabled`. Exit `0`. |
| REAL_OPERATIONAL readiness | Existing `pnpm smoke:v3-readiness` against the same temporary DB: `ready=true`, `overall=degraded`, all hard checks pass, exact approved Job set, Node `24.15.0` / ABI `137`, pnpm `10.30.3`, better-sqlite3 `12.6.2`, schema `v12`. The degraded result is only approved capability coverage. |
| Event/HOT Real Evidence Gate | Provider-free API read returned 14 derived Events / 5 active Events and 2 HOT items. Active Event evidence was real third-party/derived (`open-meteo-marine` and `the-loadstar`); no Mock or mixed lineage entered operational Event/HOT. Original Feed facts remain ranking inputs. |
| Restart + read-only boundary | A new process read back Port 8, Feed 31, Feed history 62, Events 13 and Calendar 259 from the temporary DB; GET/API/UI reads did not add sync runs or call Providers. |
| Zero-Mock before/after | Schema-discovered scan before shutdown, after restart and after UI/API reads reported `actualMockRows.total=0` across all 13 `source_type` business tables. Retained `.data/shipping-hot-v3.sqlite3` was not opened. |
| UI acceptance | `/`, `/vessels`, `/ports`, `/voyages`, `/feed`, `/calendar`, `/settings` and `/events` rendered without loading/error state. Feed showed 33 `查看原文` disclosures and simulated count `0`; Schedule was `unavailable`; Settings exposed fixed DeepSeek metadata with redacted Secret only. Browser console errors/warnings: `0`; React Query/TanStack Devtools: `0`. |
| Translation boundary | Temporary Real DB settings remained `enabled=false`, monthly budget `0`; DeepSeek usage `0`. No new DeepSeek call was required or made by the final acceptance. Feed title/summary enrichment remains optional; Event/HOT translation remains out of scope. |
| Verification | P7 targeted suite: 20 files / 207 tests passed. Full Vitest: 726/727 tests, 63/64 files; the only failure is the pre-existing isolated dated Shekou assertion at `server/providers/feed.test.ts:156`, not changed in P7. `pnpm typecheck`, `pnpm lint`, `pnpm build` and Neat Freak closeout are recorded below. |

## Phase 1 — Calendar Integrity and Existing Test Repair — 2026-09-07

- Scope is limited to the existing Calendarific → Runtime → SQLite/Repository → provider-free API → UI boundary plus one deterministic Shekou test fixture. No Provider, dependency, Secret, schema/migration, database, environment, authentication or deployment change was made.
- Calendar Runtime now checks the current year and next year independently. A seven-day cache preflight skips fresh country/year rows, missing or stale rows are checked, and a year rollover naturally forces the new next-year rows. When both years are fresh, it returns `skipped/calendar_cache_fresh` with zero records and no new `sourceUpdatedAt`; BackgroundRuntime preserves the existing Provider health/failure evidence. Partial cache hits still use the actual sync result. Country/year failures produce explicit coverage errors, continue the other year, and retain same-source last-known Calendar facts. The final Runtime result deduplicates `country/year/sourceId` coverage with later same-run results winning, so a stale failure from an earlier full snapshot cannot survive a successful later-year refresh; a later failure still remains visible.
- `shared/calendar.ts` is the single read contract for `CalendarCoverageStatusSummary`: `syncStatus` distinguishes `synced`, `partial_failure` and `uncovered`; `cacheStatus` distinguishes `fresh`, `stale` and `missing`; only a no-error, non-`unknown` coverage row with a valid `lastCheckedAt` can make cache status `fresh`. Raw Provider `partial` remains partial coverage, not complete coverage or a failure. `/api/shipping`, `/api/shipping/calendar` and the Calendar UI consume this provider-free summary.
- Calendar remains `IMPLEMENTED / COVERAGE_PENDING`: historical Calendarific evidence is transport/parser/persistence `VERIFIED_LIVE` with partial country coverage; official/manual completeness and complete two-year business coverage remain pending. This Phase 1 did not call Calendarific and does not upgrade live evidence.
- The dated Shekou Event/HOT test was reproduced failing on 2026-09-07 because `rankHotItems()` used the host clock after the fixture's 2026-08-16 publication had expired. The test now passes the existing deterministic `2026-08-18T00:00:00Z` evaluation time; freshness rules and assertions are unchanged.
- P2 repair verification: Calendar Runtime/provider regression suite `34/34`; full Vitest `738/738` across `64/64` files; Node and App typecheck, full ESLint, build and final `git diff --check` passed. The new cache-only regression uses in-memory SQLite, the actual Shipping/Runtime Repositories, BackgroundRuntime and an offline Provider counter; no real Provider was re-verified. The historical P7 `726/727` record remains unchanged as historical evidence and is not rewritten as a P7 rerun.
- Bash-based Neat Freak inventory remains `pending/unavailable` on this Windows host; the required manual equivalent audit was completed during this closeout. Retained SQLite, secrets, environment configuration, temporary/user artifacts and cleanup candidates remain untouched.

## Phase 1 Continuation — Calendar Count Contract and Web Diagnosis — 2026-09-08

- The default Calendarific Provider → ShippingRepository → Calendar Runtime path now keeps the complete reconciled cross-year snapshot separate from the current sync counters. `recordsRead` counts the normalized records returned by the Provider in this run; `recordsWritten` follows the existing per-record upsert count for the current sync only. Retained records from another year/country do not inflate either count, and `provider_usage.request_count` remains the capability sync invocation count.
- The offline regression uses in-memory SQLite, the actual Shipping/Runtime Repositories, `BackgroundRuntime`, and the default Provider path. With 2 current-year records and 3 next-year records it reports `recordsRead=5`/`recordsWritten=5`, while seven rows remain persisted after pre-existing other-year records are retained. A partial cache hit counts only the uncached sync; a fully fresh two-year cache remains `skipped/calendar_cache_fresh` with zero counts and unchanged Runtime evidence; a partial failure retains successful data and reports its failure and counts. No real Provider was called.
- The Web/whole-machine diagnosis used the same code in a temporary copy, process-scoped Mock settings, and an isolated temporary SQLite. Runtime-off and Runtime-on comparisons were sampled in 60–120 second segments. Runtime-off/no-page was about 414–415 MB project working set with no established request connections; Runtime-off/page was about 477–478 MB with stable 2 established connections. Runtime-on/no-page was about 425–429 MB and covered two 60-second schedules; Runtime-on/page was about 474–475 MB with stable 2 established connections. Project process CPU-time increments were 0–0.031 seconds in the sampled segments; system CPU and disk activity fluctuated similarly in the no-page controls. No request/connection, CPU or memory growth trend, retry storm, or Runtime-induced whole-machine stall was reproduced.
- In the Mock diagnosis, the Translation Job was scheduled but returned `translation_disabled`; the reported `provider_unavailable` loop was not reproduced. Browser long-task, request-waterfall and render-timing evidence remains `pending` because a suitable browser Performance/Network capture was unavailable. The measured evidence therefore does not identify a Shipping HOT root cause; the extra page working set is consistent with development-server/browser loading, while other system activity remains a confounder. No performance code, Runtime default, Translation strategy or Vite watch configuration was changed.
- Diagnostic residue remains intentionally retained for review at `.tmp/ShippingHot-WebDiagnosis-20260908` (including its isolated temporary database); the failed initial Temp-path copy is also retained. No cleanup candidate, database, Secret or environment configuration was deleted or modified.
- Verification for this continuation: Calendar targeted tests `9/9`; full Vitest `739/739` across `64/64` files; typecheck, lint, build and `git diff --check` passed. The historical P7 `726/727` result and its date-sensitive Shekou limitation remain historical evidence and were not rewritten as a P7 rerun. Neat Freak manual Windows-equivalent audit is complete; the Bash inventory remains `pending/unavailable` because Bash and `scripts/audit-inventory.sh` are unavailable.

## Phase 1 Continuation — Calendar Composite Cache Requirement Repair — 2026-09-08

- Root cause: `calendarSourceIds` correctly listed every active/readable provenance, but Registry incorrectly reused that list as the full-cache requirement. Placeholder official/manual adapters had no configured business dataset and therefore could never write coverage, permanently forcing Calendarific to run again inside the seven-day TTL.
- Minimal repair: `CalendarProvider.cacheRequiredSourceIds` is now an explicit Provider contract. Placeholder official/manual adapters declare `[]`; adapters with an explicitly configured dataset declare their actual `official-holiday-source` / `manual-holiday` provenance ID, including a configured empty dataset. Composite providers union those contracts; missing metadata on legacy/custom providers conservatively falls back to the provider/source ID. No source isolation, coverage, last-known, schema, dependency, Provider, Secret or deployment boundary changed.
- Fixed-clock Registry-path regressions use Fake Calendarific and in-memory SQLite. Calendarific first run: 12 invocations and 12 current-run records; fresh second run: 0 additional Provider invocations, `skipped/calendar_cache_fresh`, zero records and unchanged Runtime success/failure/source-time evidence. Configured official/manual data requires both sources, and missing/stale/failed coverage prevents a full skip while successful data and current-run counts remain intact. `provider_usage.request_count` continues to count Runtime capability invocations (2 across the two Calendarific runs), not outbound country requests.
- Verification for this repair: targeted 3 files / 52 tests and full Vitest 64 files / 744 tests passed; typecheck, full lint, build and `git diff --check` were rerun after documentation reconciliation and passed. Real Provider calls: 0. Calendar remains `IMPLEMENTED / COVERAGE_PENDING`; historical P7 evidence is unchanged.

Known coverage gaps remain explicit:

- Voyage focus-port coverage is partial for destinations outside the approved Port Directory.
- Calendar official/manual completeness remains partial.
- JMA remains disabled/live-pending.
- Commercial Schedule remains unavailable without approved carrier entitlement.
- Public Port/Weather/Feed coverage remains source-bounded.

These coverage boundaries do not use Mock fallback and do not fabricate operational facts. Translation is `VERIFIED_LIVE` optional FeedItem title/summary enrichment and remains outside the Real Operational hard-readiness gate. No new Provider, paid entitlement, schema migration or Secret was introduced. Post-V3 enhancements require separate approval.

### P7 Final Blocker Matrix

| Capability | Current State | Hard Blocker? | Coverage Gap? | Final Decision |
|---|---|---|---|---|
| Vessel Search | `VERIFIED_LIVE` (GFW) | No | No for accepted provider path | Included in final provider-free evidence |
| AIS Position | `VERIFIED_LIVE` | No | Yes, watchlist/target dependent | Accepted historical live evidence retained |
| AIS Area | `VERIFIED_LIVE` | No | Yes, bounded focus-port sampling | Accepted historical live evidence retained; current empty target is explicit |
| Port Directory | `SEALED` | No | No for current eight-port baseline | Eight-port directory unchanged |
| Port Intelligence | `VERIFIED_LIVE` | No | Yes, public-page coverage limited | Uncovered ports remain unavailable |
| Weather | `VERIFIED_LIVE` | No | Yes, provider/port coverage bounded | Source-bounded data only |
| Official Weather Alerts | `PARTIAL / VERIFIED_LIVE for TMD/BMKG` | No | Yes, JMA/geographic association | TMD/BMKG enabled; JMA disabled/live-pending |
| Feed | `SEALED / VERIFIED_LIVE` source Runtime | No | Yes, public-source coverage bounded | Loadstar/Shekou accepted; no Mock fallback |
| Calendar | `IMPLEMENTED / COVERAGE_PENDING` | No | Yes, current+next-year and official/manual completeness | Calendarific transport/persistence accepted; completeness remains partial |
| Current Voyage | `VERIFIED_LIVE` provider path / `PARTIAL` coverage | No | Yes, `CNYPG` focus mapping | No port expansion; no fabricated destination ID |
| Commercial Schedule | `NOT CONFIGURED / ENTITLEMENT-DEPENDENT` | No | Yes | UI/API unavailable; no Mock schedule |
| Translation | `SEALED + VERIFIED_LIVE` optional enrichment | No | No for approved Feed scope | Outside hard gate; Event/HOT translation out of scope |
| Event/HOT | Real evidence gate passed | No | Source-bounded | Original facts/evidence/ranking accepted |
| Readiness | `ready=true / overall=degraded` | No | Inherits approved coverage gaps | No failed hard checks |
| Restart Persistence | Final temporary DB readback passed | No | No | Runtime → SQLite → Repository readback accepted |
| Zero-Mock | Final scans passed | No | No | `actualMockRows.total=0` before/after restart/UI |

### P7 Execution Order

1. `P7-A — Current State Rebaseline` — complete.
2. `P7-B — Real Operational Capability Gap Review` — complete.
3. `P7-C — Remaining Coverage Decisions` — complete.
4. `P7-D — Controlled Real Mode Full-System Acceptance` — complete.
5. `P7-E — Event / HOT Real Evidence Gate` — complete.
6. `P7-F — Final Chinese UI + Restart + Zero-Mock Acceptance` — complete.
7. `P7-G — V3 Final Seal` — complete; post-V3 enhancements require separate approval.

### P7-G Closeout Evidence — 2026-09-04

| Closeout item | Result |
|---|---|
| `git diff --check` | Passed; only normal Git LF→CRLF warnings were emitted for existing text files |
| Typecheck | `pnpm typecheck` passed |
| Lint | `pnpm lint` passed |
| Test | Targeted P7 suite: `20 files / 207 tests passed`; full Vitest: `63/64 files`, `726/727 tests`; only the pre-existing isolated dated Shekou Event/HOT assertion at `server/providers/feed.test.ts:156` fails |
| Build | `pnpm build` passed through Vite/PWA/Nitro; existing npm config, Browserslist and Node dependency deprecation warnings are non-blocking |
| Neat Freak | Manual Windows-equivalent audit completed for rules, code/status alignment, Markdown surfaces, ADR/roadmap state, secrets, local databases, temporary residue and Git/worktree. Official Bash inventory remains `pending/unavailable` because `bash` and `scripts/audit-inventory.sh` are unavailable; no cleanup was performed |
| Cleanup boundary | `.data/p7-final-seal-20260904.sqlite3` and `.data/shipping-hot-v3-browser.sqlite3` remain ignored cleanup candidates pending explicit confirmation; retained `.data/shipping-hot-v3.sqlite3`, `.env.local`, provider secret metadata, `dist/`, `prototypes/` and `screenshots/` were preserved |

### Previous Documentation / Rules Sync — 2026-09-07 (historical checkpoint)

- This closeout changed documentation and rules only. No business code, database, environment configuration, Secret, Provider, or runtime state was modified; no external Provider was called or re-verified.
- At that previous docs-only checkpoint the checkout was `main` at `f338ccffb5943c269102afaba41d520e2cf4121e`; the historical P7 acceptance branch remained `codex/shipping-hot-v3-real-data` at `ed2c8448699971328b23247508a7b91fb537ab6b`. This paragraph preserves that historical checkpoint and does not describe the current Phase 1 worktree.
- Historical verification remains unchanged: full Vitest `726/727` across `63/64` files with the isolated date-sensitive Shekou assertion at `server/providers/feed.test.ts:156`; the official Bash inventory remains `pending/unavailable` because Bash and `scripts/audit-inventory.sh` are unavailable. Existing ignored cleanup candidates were inspected and retained pending explicit confirmation.

> Historical snapshots below preserve the facts that were true at their checkpoint dates. They do not override the current state above; in particular, older `DeepSeek live verification pending`, zero-call and disabled-budget statements are historical, not current-state claims.

## Feed Persisted Lifecycle Read Semantics Repair — 2026-09-04

- `ShippingRepository.listFeedItems()` now treats SQLite `feed_items.visibility`, `current_until` and `source_type` as the canonical persisted lifecycle projection. Read hydration overlays those columns onto `data` and never re-runs `applyFeedFreshnessPolicy()`.
- `view="current"` selects only persisted current rows with a valid `current_until` strictly after `now`; `view="history"` also includes persisted-current rows whose canonical window is null, invalid or expired. Natural expiry is projected as effective `history` with `eventEligibility=false` and `stale=true` without updating SQLite. Explicit `history` and `quarantine` rows cannot be reactivated, including when `current_until` is in the future. `view="all"` hydrates every row with the same canonical/effective rules, and current/history returned visibility invariants are enforced after hydration.
- Retained Feed rows were not backfilled, schema remains v12, and no migration was added. Feed write paths, `archiveFeedItemsNotIn()`, `feed_item_history` snapshot semantics, Translation, HOT ranking, Event rules, Provider behavior and Readiness governance were not expanded.
- Isolated Repository lifecycle tests cover current/history/quarantine, natural expiry, equality boundary, null/invalid `current_until`, canonical column/JSON mismatch, canonical `currentUntil` override, invalid persisted visibility, archive/reappearance and read-only no-mutation behavior. The targeted cross-layer regression suite passed `120/120`; serialized full Vitest passed `726/727`, with the sole failure the pre-existing date-sensitive Shekou Event/HOT assertion at `server/providers/feed.test.ts:156`. The AIS area retry-budget test passed `30/30` in isolation; parallel full runs can exhibit its existing timing-sensitive socket-count flake.

## UI Cleanup — Remove Bottom Debug / Floating Widgets — 2026-09-04

- Removed the dev-only `TanStackRouterDevtools` bottom-right badge and `ReactQueryDevtools` bottom-left launcher from the root route. Both were project-owned components mounted in `src/routes/__root.tsx`; no layout, style, route, business, Translation, Runtime, Provider, API, settings, schema, migration, Secret or retained SQLite behavior changed.
- Browser read-only verification loaded `/`, `/vessels`, `/ports`, `/voyages`, `/feed`, `/calendar` and `/settings`. Every route rendered the existing console shell, both TanStack/React Query widget selector groups returned zero, and console errors were `0`. UI smoke passed `12/12`; typecheck, lint, build and `git diff --check` passed. Full Vitest remained `725/726`, with only the existing date-sensitive `server/providers/feed.test.ts:156` failure.

## Post-T3 Home HOT Translation Display Repair — 2026-09-04

- The `/api/shipping` display boundary now materializes `displayFeedItems` once, ranks HOT from the original `snapshot.feedItems`, then enriches only `kind="feed"` HOT `title`/`summary` through a Map keyed by `feedItemId`. Feed HOT without a successful cache entry falls back to the original text; pending, failed and source-changed display states never surface placeholder/error text.
- Event HOT items are returned unchanged, even when an event is associated with a translated Feed item. HOT order, severity, dedupe identity, relevance, freshness, `eventEligibility` and Event derivation remain owned by the original-fact calculation path; `rankHotItems()` and the shared HOT rules were not changed.
- The repair is provider-free and read-only: it reuses the existing `FeedItemDisplay` batch result, introduces no second cache-selection path or N+1 lookup, and does not call TranslationService execution, SecretStore/provider, Translation Runtime, DeepSeek or T3D. No Translation scope, eligibility, settings, schema, migration or retained SQLite data changed; schema remains v12. The Feed page and its `查看原文` disclosure remain the original-text surface; Home HOT received no UI redesign or new disclosure control.
- Verification: Home HOT/API/display and HOT-rule targeted tests passed `64/64` across 5 files; Translation/T3B/T3C regression passed `151/151` across 13 files; Shipping read-boundary tests passed `6/6` across 3 files; UI smoke passed `12/12`. Typecheck, lint, build and `git diff --check` passed. Full Vitest passed `725/726` tests across `63/64` files; the only failure remains the unrelated date-sensitive `server/providers/feed.test.ts:156` Shekou Event/HOT assertion.
- Browser read-only verification on the retained Web session loaded `/` with 7 HOT cards and `/feed` with `displayTitle`/`displaySummary` plus 14 `查看原文` disclosures and no reported console errors. The current retained HOT sample contains the translated CINS record as `kind="event"`, so it correctly stays in original English under the Event-HOT boundary; the same Feed record displays its cached Chinese title in the Feed list. No DeepSeek or Translation Provider call was made. The ignored `.data/shipping-hot-v3-browser.sqlite3` remains retained pending explicit cleanup confirmation; official Bash inventory remains unavailable on Windows, so Neat Freak uses the required manual equivalent audit.

## Post-T3 Translation Placeholder Reliability Repair — 2026-09-03

- Translation T3 remains formally sealed; this is a post-T3 reliability repair, not a T4 scope expansion. Placeholder transport tokens now use short opaque markers of the form `__SH_<index>_<10 uppercase hex>__` (under 24 characters). The marker digest is derived from source text, literal value, index and a collision nonce; generated markers are checked against source text and prior markers, and marker-like source literals are protected as data.
- Restoration is strict and exact: every expected marker must occur exactly once, unknown/mutated markers, missing or duplicated markers, residual marker-like text and unprotected collisions fail closed with row-level `translation_placeholder_changed` / `translation placeholders changed`. The code is intentionally not a `ProviderFailureCode`, is non-retryable and is excluded from circuit-blocking classifications; true `provider_contract_changed` responses retain their existing Provider-level circuit behavior.
- Ordinary runtime processing persists the failed cache row, does not open the Provider circuit and continues to the next eligible field/run. The shared Mock Feed guard remains fail-closed, so Mock Feed text cannot create a source, claim, cache row, usage record or DeepSeek call. The DeepSeek system prompt also requires every Shipping-HOT placeholder token to be copied byte-for-byte exactly once.
- A blocked periodic Translation skip now preserves the existing safe runtime `errorMessage`. Blocked diagnostics remain usage-only Provider probes: no translation-cache write, clear/requeue, circuit recovery or runtime mutation; the existing budget, Secret and Provider gates remain effective.
- T3D governance is unchanged: Real Mode eligibility, fixed diagnostic/current Feed phases, hard maximum of two external calls, browser/server evidence separation and existing retry/backoff/circuit semantics remain intact. The new row-level code is recognized by shared policy without being coerced into `provider_contract_changed`.
- Verification: the repair-targeted suite passed `107/107` tests across 6 files; the full suite passed `715/716` tests across `62/63` files, with only the pre-existing date-sensitive `server/providers/feed.test.ts:156` Shekou Event/HOT assertion failing. An isolated AISStream timing test passed `30/30`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `git diff --check` passed.
- Schema remains v12 and no migration, settings, Secret, environment or retained SQLite change was made. No external DeepSeek call was made; all new runtime tests use Fake Provider/Fake SecretStore/temp SQLite evidence. The official Bash inventory is unavailable on Windows; the required manual Neat Freak closeout found no code/docs/rules blocker, and cleanup candidates remain pending explicit confirmation.

## Post-T3 Translation Settings UI — 2026-09-03

- Translation T3 remains formally sealed. This product-layer slice adds the AI 翻译 section to `/settings` without changing `sourceHash`, cache identity/selection, claim/finalize lifecycle, retry/backoff, circuit policy, T3D runner, Feed/Event/HOT facts or Readiness semantics.
- The UI reads the existing Shipping settings, `GET /api/shipping/translation/status` and redacted `GET /api/shipping/translation/secret`. It exposes only the current DeepSeek provider, `deepseek-v4-flash` model and `zh-CN` target; provider/model are read-only, the automatic-translation switch defaults from persisted settings and does not auto-save, and saving settings never includes an API Key.
- `POST /api/shipping/translation/secret` accepts only a trimmed non-empty `apiKey` of at most 4096 characters and returns redacted metadata. `DELETE /api/shipping/translation/secret` removes only a file-managed DeepSeek secret; environment-managed `DEEPSEEK_API_KEY` remains immutable and returns `409 managed_by_environment`. The raw key is never rendered, returned, logged by the UI or written to settings/usage.
- Translation status now reports `provider_blocked` only when `RuntimeRepository.getProviderRuntime("deepseek", "translation")` satisfies `isProviderCircuitBlocked()`, after disabled/budget/secret gate precedence. The Settings UI maps disabled, zero/exhausted budget, missing secret, blocked Provider and ready states to safe Chinese labels and displays current usage/cache aggregates without creating a dashboard.
- The “测试连接” button submits only `{}` to the existing fixed harmless `POST /api/shipping/translation/test` contract. It never exposes T3D acceptance, accepts no prompt/source input, does not start ordinary `translation-sync`, and does not auto-enable Translation. Current retained settings remain `enabled=false`, `monthlyBudget=0`; this implementation caused `0` external DeepSeek calls.
- Verification: Translation Settings/Secret targeted tests passed `24/24` (including five route-level Secret API tests); Translation/T3A–T3D regression passed `123/123`; `/settings` browser verification found all required controls, confirmed `OFF`, empty password input, no raw key text and zero browser error logs; the disabled test gate returned the safe Chinese prompt without a Provider call. Full Vitest passed `695/696` tests across `62/63` files; the sole failure remains the pre-existing date-sensitive `server/providers/feed.test.ts:156` Shekou Event/HOT assertion. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `git diff --check` passed.
- Schema remains v12; migration changes are `none`; Secret changes to repository/runtime configuration are `none`; `.env.local` and retained production Secret files were not modified; external DeepSeek calls are `0`. Official Neat Freak Bash inventory remains `pending/unavailable` on Windows; the manual audit found no blocker. The ignored `.data/shipping-hot-v3-browser.sqlite3` verification copy remains pending explicit cleanup confirmation.

## Translation Runtime Mode Decoupling — 2026-09-03

- Ordinary `translation-sync` is now registered and schedulable in both global `SHIPPING_DATA_MODE=mock` and `SHIPPING_DATA_MODE=real`; its default Job enablement no longer depends on global data mode. The Job re-reads Translation settings, monthly usage, Secret availability and Provider circuit state on every run, so Settings/ budget/ Secret changes do not require recreating the Job or restarting Node.
- Removing the ordinary Runtime Real Mode gate does not open Mock Feed to DeepSeek. Provider candidates are filtered before source creation and must have explicit persistence lineage `source_type=real|imported|derived`, while `source_type=mock`, Mock provenance or Mock evidence is fail-closed. Mock Feed therefore creates no source, claim, pending cache row, Provider call, usage record or estimated cost, and does not consume the five-field limit.
- Global Mock Mode still controls Shipping Repository/Provider behavior for the main system. In that mode, an explicitly non-mock current Feed can pass the independent Translation gates and be translated by the fixed DeepSeek Provider; the original Feed facts and T3B/T3C provider-free read/display semantics remain unchanged. T3D acceptance remains separately governed by its existing current-real-candidate and Real Mode requirements.
- Verification: Translation service/runtime/registry targeted tests passed `38/38`; `pnpm run typecheck`, `pnpm run lint` and `pnpm run build` passed. Full Vitest passed `700/701` tests across `62/63` files; the sole failure remains the pre-existing date-sensitive `server/providers/feed.test.ts:156` Shekou Event/HOT assertion. This task used only isolated Fake Provider/Fake SecretStore tests, made no migration/Secret/environment/database change and made `0` external DeepSeek calls. Neat Freak Closeout completed the Windows manual equivalent audit; the official Bash inventory script remains unavailable/pending and no cleanup was performed.

## V3 Translation T3B/T3C/T3D — Feed Read, UI and Acceptance Engineering + Formal Seal — 2026-09-03

- T3B is implemented at both `GET /api/shipping/feed` and `GET /api/shipping`. The API adds `FeedItemDisplay.displayTitle`, `displaySummary` and per-field `translation` state while retaining original `title`/`summary`. `TranslationRepository.findSuccessfulBatch()` reads bounded chunks of at most 100 five-part identities, selects current `deepseek/deepseek-v4-flash` success first, then deterministic historical success, and reports current-provider pending/failed states without selecting them. No Provider, SecretStore or write path is constructed by the Feed display mapper.
- T3C is implemented in the Feed page and Feed previews: successful current or historical translations are Chinese-first, “查看原文” exposes the original title/summary, and original/pending/unavailable content remains readable. Event/HOT cards continue to consume their original derived facts; ranking inputs are computed before Feed display enrichment.
- T3D acceptance engineering is implemented and formally sealed as a bounded executable runner with fixed `TRANSLATION_TEST_SOURCE_TEXT`, fixed DeepSeek endpoint/model contract, explicit settings/secret/budget/circuit/Real Mode gates and `maxExternalCalls=2`. Phase 1 calls `TranslationService.execute()` exactly once and validates response/usage arithmetic, literal placeholders, wrapper boundary, cost and `source_scope=translation_test|mixed`; Phase 1 blocking failures persist through the existing provider circuit, while transient failures remain non-blocking. Phase 2 selects one deterministic current eligible real Feed `title`/`summary` candidate, re-gates, claims durable work, executes once, and finalizes cache plus provider usage atomically. Retryable Phase 2 failures use the shared T3A `1m,2m,4m,8m,16m,32m,60m...` policy from the claimed retry count and failure completion time. It never runs ordinary `translation-sync`, processes backlog, retries or auto-falls back. Server acceptance and browser UI evidence remain separate; only the matching browser finalizer can promote `verified_live`. The current retained database preflight is disabled, monthlyBudget `0`, no DeepSeek secret/runtime evidence, so live verification is `pending` and external DeepSeek calls are `0`. No further T3 implementation is authorized by this seal.
- Verification coverage includes exact/historical/original selection, pending/failed fallback, source-change isolation, disabled-cache read, bounded batch query count, Feed eligibility, Chinese-first UI/original disclosure, safe pending status, T3D two-call counter, accepted/rejected diagnostic usage scopes, shared backoff parity and retry timing, Phase 1 circuit classification, Phase 1 failure stop, exact-cache/no-candidate stop, Phase 2 re-gate/source-change stop, success/failure persistence, restart readback and browser evidence separation. Fake Provider is used only in mocked runner tests and cannot produce Real Mode or Readiness evidence. Migration changes in this task: `none`; Secret changes: `none`; automatic Provider fallback: not implemented; Calendar/Event/HOT/Voyage/Port/Weather/AIS/Vessel translation: not implemented.
- Final verification: targeted T3D repair tests passed `53/53` tests across 3 files; Translation/T3A–T3D regression passed `190/190` tests across 11 files; full Vitest passed `685/686` tests across `60/61` files. The sole failure remains the pre-existing date-sensitive `server/providers/feed.test.ts:156` Shekou Event/HOT assertion; no Feed/Event/HOT code was changed for that failure. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `git diff --check` passed. Nitro browser verification of `/feed` loaded 17 current Feed items, rendered original Feed text, showed no translation disclosure because the isolated current cache had no successful translation, and reported zero console errors. Official Neat Freak Bash inventory remains `pending/unavailable` on Windows; the manual Windows audit found no code/docs/secret blocker, but the temporary ignored `.data/shipping-hot-v3-browser.sqlite3` browser database is retained pending explicit cleanup confirmation.

## Historical V3 Translation T3A Review Repair checkpoint — 2026-09-03

- Per-field lease timestamps now use a fresh `claimAt` immediately before each transactional claim. Every lease is exactly `claimAt + 45s`, independent of the job start time; retry scheduling uses the Provider failure completion time, and the Provider timeout remains 20 seconds.
- Fixed diagnostic tests retain ordinary T2 behavior when the circuit is open. When the persisted DeepSeek Translation circuit is blocked, the fixed harmless test enters recovery diagnostic mode, bypasses any old successful `translation_test` cache, performs exactly one `TranslationService.execute()` Provider attempt under the shared Translation mutex, records `provider_usage` with `source_scope=translation_test`, and does not write `translation_cache`.
- Recovery diagnostic success or failure never clears the provider circuit or requeues Translation work. Budget and SecretStore gates remain effective; blocked plus exhausted budget or missing secret makes zero Provider calls. Fixed input and `TEST STAR` protection remain unchanged.
- At this historical T3A Review Repair checkpoint, T3B Feed Read, T3C UI and T3D DeepSeek Live Acceptance had not started; the current T3B/T3C/T3D state is recorded above. Neat Freak official closeout is `pending` because the Bash inventory script is unavailable in this Windows environment; the required Windows/manual audit found no blocker.
- Verification: T3A Review Repair targeted suite passed `121/121` tests across 7 files; full Vitest passed `633/634` tests across `57/58` files. The only failure remains the pre-existing date-sensitive `server/providers/feed.test.ts:156` Shekou Event/HOT assertion; no Feed/Event/HOT code was changed. Typecheck, lint, Vite/Nitro build and `git diff --check` passed. Migration = v12 unchanged in this repair; Secret changes = none; external DeepSeek calls = 0.

## V3 Translation T3A Runtime Foundation — 2026-09-02

- T3A is complete and stopped at the approved Runtime Foundation boundary. `translation_cache` migration 012 adds only `retry_count`, `next_retry_at`, `retryable`, `lease_until`, `last_error_code` and the durable work-state index; migration is additive/idempotent, was smoke-tested against a temporary legacy cache, and the retained `.data/shipping-hot-v3.sqlite3` was not modified.
- `TranslationRepository` is the only durable work-state owner. It provides transactional claim/lease ownership, exact-success exclusion, retry-due checks, atomic success/retry/non-retry finalization with per-call `provider_usage`, stale lease recovery as row-level `provider_attempt_unknown`, bounded explicit requeue, deterministic historical cache selection and restart persistence. `TranslationService.execute()` is execution-only; legacy `translate()` remains T1/T2 compatibility.
- `translation-sync` scans only eligible current FeedItem `title`/`summary`, orders deterministically, processes at most 5 fields per run at concurrency 1, applies disabled/provider/model/secret/monthly-budget gates before every call, uses the fixed server-side DeepSeek adapter with a 20-second timeout, and never writes translation text back into Feed/Event/HOT/Voyage/Port/Weather facts. Fake Provider is test-only and is never created by the Real registry.
- Permanent `auth_failed`, `provider_forbidden`, `entitlement_missing` and `provider_contract_changed` failures persist a provider-level circuit in `provider_runtime`; transient `rate_limited`, `provider_timeout` and `provider_unavailable` failures use bounded retry/backoff only. `provider_attempt_unknown` remains row-level and never opens a provider circuit. Clear and requeue are explicit operations; diagnostic fixed-input tests share the process-local Translation mutex and do not auto-unblock/requeue.
- T3A keeps Translation outside the REAL_OPERATIONAL hard gate. Feed ingestion/read, Event/HOT facts, source lineage, freshness, severity, ranking, dedupe and evidence remain independent. No Translation API/UI, Feed display DTO, arbitrary test API, usage dashboard, additional provider, automatic fallback, live call or `.env.local`/Secret change was added.
- Verification: This is the pre-repair T3A checkpoint: targeted tests passed `117/117`; full Vitest was `629/630` tests with the pre-existing isolated `server/providers/feed.test.ts` dated Shekou Event/HOT assertion failing; no Feed/Event/HOT code was changed. The 2026-09-03 Review Repair supersedes its lease/diagnostic implementation details. Neat Freak official closeout for the current repair is pending because Bash inventory is unavailable. Migration = v12 only; Secret changes = none; external DeepSeek calls = 0.

## V3 Translation T1 Foundation + Review Repair — 2026-09-02

- T1 implements only the no-network foundation for FeedItem `title` and `summary`: deterministic versioned `sourceHash`, SQLite-backed `TranslationRepository`, `TranslationService`, and a deterministic local `FakeTranslationProvider`.
- The Service owns hash identity using `translation-faithful-v1`, NFKC plus CRLF/LF normalization and deterministic BCP47 canonicalization. Provider-free display reads use `TranslationPreference` metadata for exact current provider/model success, then deterministic historical success; translation execution checks only the current Provider/model exact success, calls that Provider on a miss and persists a new row. Provider/model/entity identity is excluded from `sourceHash`; provider adapters return translated content only.
- Translation remains enrichment: no Feed original field, Event/HOT fact, Voyage/Port fact, source lineage, freshness, severity, ranking, dedupe or evidence is changed. Automatic Feed scope accepts only eligible current items and the `title`/`summary` fields.
- Fake Translation is test-only and is not registered in Background Runtime or V3 Readiness; it cannot be Real Mode or Readiness evidence. Content reads remain provider-free through the cache-only Service path.
- No migration changed (`migration = none`), no SecretStore/configuration change was made (`Secret changes = none`), and external Translation/AI Provider calls were `0`. T1 does not include real Providers, `translation-sync`, usage/cost accounting, Translation API/UI, Settings UI, Calendar/Event/HOT integration or automatic fallback.
- Targeted T1 tests passed `11/11`. Full Vitest passed `578/579` tests across `52/53` files; the single failure is the pre-existing date-sensitive `server/providers/feed.test.ts` Shekou Event/HOT assertion, unrelated to the Translation diff and retained without changing Feed/Event/HOT code. Node/App typecheck, full lint and Vite/Nitro build passed. T1 Review Repair remains locally verified with that unrelated full-suite baseline failure explicitly retained.

## V3 Translation T2 Real Provider Foundation — 2026-09-02

- T2 implements only the DeepSeek server-side Provider Foundation. `createDeepSeekTranslationProvider()` calls the official `POST https://api.deepseek.com/chat/completions` contract with fixed model `deepseek-v4-flash`, `thinking.type=disabled`, `stream=false`, faithful-translation instructions and strict response/usage validation; no SDK and no other real Translation Provider are included.
- The current official price snapshot is USD, not the earlier CNY planning snapshot: for `deepseek-v4-flash`, off-peak rates are `$0.007` cache-hit / `$0.22` cache-miss / `$0.66` output per 1M tokens, and peak rates are `$0.014` / `$0.44` / `$1.32`. Cost is labeled local estimate with pricing reference `deepseek-official-2026-09-02`; no FX conversion is invented. See the [official DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) and [Chat Completions API](https://api-docs.deepseek.com/api/create-chat-completion/) pages.
- Translation settings are JSON-backed in the existing `settings` row and default to `enabled=false`, `providerId=deepseek`, `model=deepseek-v4-flash`, `targetLanguage=zh-CN`, `monthlyBudget=0`; no migration was added. `FileSecretStore` maps only metadata/access to `DEEPSEEK_API_KEY`, `.env.local` was not modified, and secret values never enter responses/logs/cache.
- `GET /api/shipping/translation/status` is provider-free and returns redacted configuration, cache, usage, budget and last-error state. `POST /api/shipping/translation/test` accepts only an empty body, uses fixed harmless test text, gates disabled/provider/model/budget/secret state before a call, persists success/failure usage, and rejects arbitrary prompts/source text. There is no Settings UI, test API for arbitrary prompts, production Feed auto-translation, Calendar/Event/HOT integration or Translation runtime job.
- Placeholder protection preserves URLs, dates, times, numbers/coordinates, IMO/MMSI, voyage/port codes and explicit terms; Service hash identity remains based on the original source text and cache selection remains successful exact current provider/model first, then deterministic historical success for provider-free reads. Translation remains optional enrichment and cannot overwrite original Feed/Event/HOT/Voyage/Port facts or readiness evidence. Fake Provider remains test-only.
- Pre-repair T2 baseline was 54/54 targeted and 595/596 full-suite tests; the single failure remains the pre-existing date-sensitive `server/providers/feed.test.ts` Shekou Event/HOT assertion and no Feed/Event/HOT code was changed. T1 Neat Freak official Bash audit remains `pending` because Bash/script execution is unavailable on this Windows host; its manual equivalent found no code/docs/Git blocker, and the approved T2 implementation proceeded. DeepSeek live verification is `pending`; external DeepSeek Provider calls in this phase are `0`.

## V3 Translation T2 Review Repair — 2026-09-02

- The T2 Foundation is review-repaired without changing the `translation-faithful-v1` hash contract, provider/model identity (`deepseek` / `deepseek-v4-flash`) or the T3 stop boundary.
- Monthly translation budget usage now uses a SQLite aggregate over the complete UTC month (`SUM` for counts/characters/tokens/cost and `MAX(last_called_at)`), independent of the 500-row detail-list limit. Status uses bounded SQL aggregate/latest-row queries and no longer loads 5,000 usage rows into memory.
- DeepSeek success responses fail closed with `provider_contract_changed` unless `usage` is an object containing nonnegative safe integers for `prompt_tokens`, `prompt_cache_hit_tokens`, `prompt_cache_miss_tokens`, `completion_tokens` and `total_tokens`; prompt breakdown and total-token arithmetic must match the current official contract. Missing or malformed usage cannot persist a successful translation.
- The T2 fixed-test path persists `tokens_in=prompt_tokens`, `tokens_out=completion_tokens`, exact `estimated_cost`, USD and literal `source_scope=translation_test`; the T3A/T3D Feed path uses literal `feed`, and same-hour aggregate writes become informational `mixed` when scopes differ. New writes never place token-breakdown JSON in `source_scope`; historical JSON is best-effort decoded only for its real `sourceScope` value and no breakdown fields are exposed as persisted facts.
- DeepSeek prompt construction now serializes source and target values as JSON strings inside one user message. `</source>`, fake system instructions and wrapper-like source text remain data; request construction keeps `stream=false`, thinking disabled and no tools. Translation output rejects only explicit known wrappers such as `Translation:`, `Here is the translation:` and `翻译如下：`; placeholder and explicit `TEST STAR` protection remains deterministic.
- At the T2 Review Repair checkpoint, monthly budget remained a local estimated budget in USD. DeepSeek live verification was `pending`, external Provider calls were `0`, migration changes were `none`, `.env.local` and retained SQLite were not modified, and production Feed translation/runtime/UI/T3 remained deferred; T3A is recorded in the current section above.
- Review Repair verification: T2 repair targeted and T1/T2 regression tests passed `72/72`; full Vitest passed `613/614` tests across `55/56` files. The only failure is the same unrelated date-sensitive `server/providers/feed.test.ts` Shekou Event/HOT assertion. Typecheck, lint and Vite/Nitro build passed. Official Neat Freak Bash audit is `pending` because `bash` is unavailable; manual audit found no blocker.

## 1. One-Sentence Status

P0 Persistence, P1 Port/Mock Isolation, P2 Search/Identity/Runtime, P3 Feed lifecycle and P7 Final Real-data Seal are sealed; the VesselAPI Voyage Provider path, Port Intelligence, Open-Meteo, TMD/BMKG and DeepSeek Translation Runtime retain their accepted live boundaries. Voyage focus-port coverage, Calendar completeness, selected official-alert geography and public-source coverage remain explicit partial boundaries, not Mock fallback or fabricated facts. Translation is live optional enrichment limited to Feed title/summary display and does not enter the REAL_OPERATIONAL hard gate.

V3 Readiness remains profile-aware: it checks Node `24.15.0` / ABI `137`, pnpm `10.30.3`, better-sqlite3 `12.6.2`, schema/Port Directory and the exact approved Runtime Job set. Development Safe requires Mock/Off; Real Operational rejects Mock and reports capability coverage separately. The final multi-target AIS, AIS Area, HANSA Voyage and TMD/BMKG evidence are independent gates; none is inferred from credentials alone. P7-A through P7-G are complete; final controlled Real Mode Readiness is `ready=true / overall=degraded` with no failed hard checks.

## V3 Official Weather Alerts — Live Contract Gate and Runtime — 2026-09-01

- The official endpoint gate made three bounded index requests from the existing registry and one linked BMKG CAP detail request. JMA returned HTTP `200` with the official sea-warning container but no safely classified alert/explicit-empty result, so JMA remains `enabled=false/live_pending`. TMD returned HTTP `200` with its registered RSS/XML contract; BMKG returned HTTP `200` with its registered RSS/XML index and an official CAP detail with a recognized CAP root. No HTTP `200` was treated as sufficient without parser structure evidence.
- TMD and BMKG are now the only enabled public sources: `enabled=true/liveStatus=verified_live`. The registry creates independent `weather-alert-sync:<sourceId>` Jobs with `capability=weather_alerts`, provider IDs `tmd`/`bmkg`, and the new `SHIPPING_WEATHER_ALERT_INTERVAL_MINUTES` cadence (default `15`; invalid/non-positive values fall back to `15`). Experimental mode may include pending sources; Mock and Off register no official alert Jobs.
- Isolated Real acceptance used the Port Directory baseline to establish all 8 focus ports through `ShippingRepository` in a fresh temporary SQLite database. Only the two official alert Jobs ran. TMD produced `12` normalized official Feed items and BMKG produced `3`; both Jobs completed `success`, Runtime was `healthy`, and the latest trusted source timestamps were persisted separately from local `fetchedAt`.
- Feed persistence was read through SQLite and `ShippingRepository`, exposed through the Feed API, then read again after SQLite restart: `15` items remained from sources `tmd` and `bmkg`; Runtime rows and `sync_runs` also survived restart. The live payloads did not contain safely provable focus-port aliases, so `relatedPortIds` remained empty rather than being fabricated. Zero-Mock scan across all schema-discovered business tables was `total=0`.
- Weather Alert Readiness now aggregates all active public source Jobs. With historical success for both TMD and BMKG it reports `credential=not_required`, `runtime=healthy`, `freshness=fresh`, `liveVerification=verified_live`, `status=configured`; no active source, missing historical success or JMA-only evidence remains `coverage_pending`/`not_configured`. Voyage focus-port coverage remains pending and therefore prevents full Real Operational readiness; it does not by itself produce `overall=blocked`. With hard checks passing, coverage-pending capabilities keep `overall=degraded`; hard-check failures remain the condition that produces `overall=blocked`. The accepted Voyage Provider evidence is recorded separately below.
- Verification: official Weather Alert provider/runtime/registry/Readiness tests passed `84/84` in the targeted batch; `typecheck` and lint passed for the changed files. No schema or migration changed, the retained SQLite was not opened, and no `.env.local` or secret was modified.

## Historical V3 Real Data Activation Snapshot — 2026-08-29

- Controlled process-only `SHIPPING_DATA_MODE=real` smoke used existing server-side adapters and wrote to `.data/shipping-hot-v3.sqlite3`; it registered `ais-tracking`, `voyage-sync`, two source-level Feed jobs, `calendar-sync`, `port-sync` and `weather-sync`. At the historical 2026-08-29 checkpoint AISStream produced zero records because no eligible watched MMSI existed; the 2026-08-30 review-gap closure now records this as `skipped/no_eligible_ais_targets` without marking the Provider healthy. Voyage remained disabled because no real adapter/key is configured. No Mock row was written.
- The Loadstar and Shekou Feed sources were fetched independently; Calendarific persisted 259 events across CN, ID, MY, PH, TH and VN; Portcast persisted 8 Port Directory-aligned port rows; Open-Meteo persisted 7 weather-risk Feed rows. A failed source does not replace another source with Mock data, and Runtime records provider usage/health in SQLite.
- Built Nitro HTTP smoke with process-scoped Mock/Off configuration returned 200 for `/`, `/api/shipping/health`, `/api/shipping`, `/api/shipping/feed`, `/api/shipping/feed/history`, `/api/shipping/calendar`, `/api/shipping/runtime`, `/api/shipping/readiness`, `/api/shipping/search/ports` and `/api/shipping/search/vessels`. The separate Real Readiness HTTP check returned `REAL_OPERATIONAL`, `blocked`, with pnpm `skipped`/unverified and the exact disabled Voyage Job state. Legacy `/api/shipping` read persisted repositories only.

## V3 GFW Vessel Search + Canonical Identity — 2026-08-31

- `createGfwVesselSearchProvider()` uses the official server-side `GET /v3/vessels/search` contract with `datasets[0]=public-global-vessel-identity:latest`, a bounded limit and `Authorization: Bearer <GFW_API_TOKEN>`. `FileSecretStore` maps `gfw` to `GFW_API_TOKEN`; the existing environment-first/file-fallback rule is unchanged, and Mock Mode returns only the Mock provider even when real credentials are configured.
- Readiness review repair: `REAL_OPERATIONAL` now resolves Vessel Search credentials from the explicitly selected provider (`GFW_API_TOKEN` for `gfw`, `VESSELAPI_API_KEY` for `vesselapi`) without network calls or hard-coded live verification; an unset/unsupported provider remains conservatively `not_configured`.
- GFW `selfReportedInfo[].id` / `combinedSourcesInfo[].vesselId` are treated as provider identity; `registryInfo[].id` is never treated as the canonical GFW vessel id. Same-IMO records are grouped to `imo:<IMO>`, same-name different-IMO candidates remain separate, MMSI-only candidates use MMSI identity, and historical identities are retained in `vessel_metadata.data.identityHistory` without a migration.
- Latest identity selection is deterministic by transmission end date, then start date and stable tie-breakers. The live HANSA probe returned one canonical result from three historical identities: `imo:9155391`, current MMSI `538090733`, Call Sign `V7B3029`, Flag `MHL`, with historical MMSIs `636090756`, `770308484` and `538090733`. The live DONG FANG FU probe returned 16 canonical candidates, including separate IMO `9162423` and `4837047` candidates.
- Provider-aware cache keys isolate GFW, VesselAPI and Mock results; an empty VesselAPI cache did not block a subsequent GFW request. Watchlist/AIS target smoke used only the persisted current MMSI `538090733`; no AIS PositionReport was requested or claimed.
- Verification: targeted GFW/search/Readiness/watchlist/AIS/SecretStore tests passed `61/61`; typecheck, lint and build passed. Full suite reported `374/375` with only the existing date-sensitive `server/providers/feed.test.ts` failure; no Feed file was changed. No retained SQLite data was written, no token value was persisted or printed, and no migration was added for this work.

## Historical V3 AIS Live PositionReport Verification — 2026-08-29

- The existing SecretStore path found `AISSTREAM_API_KEY` configured from the server environment (`.env.local` loaded by `loadServerEnv`); only `maskedLast4=****dbcf` is recorded in `docs/live-verification.md`. The credential value was not logged, persisted or committed.
- The current `.data/shipping-hot-v3.sqlite3` watchlist contains no eligible canonical real watched vessel with a valid MMSI. Per the stop condition, no MMSI was guessed and no AISStream WebSocket was opened; the AIS Live Gate remains `coverage_pending` with `0` valid PositionReports, `ais_positions=0` and `ais_latest_positions=0` for this batch.
- P3A hardening now rejects malformed MMSI values, ignores PositionReports outside the subscribed watched MMSI set and rejects PositionReports without a trusted provider timestamp instead of using local `fetchedAt`. Existing Repository/API/UI boundaries remain unchanged: latest AIS reads are SQLite-only and the Vessel detail panel remains the minimal position/source/stale surface.
- Required non-live AIS regression coverage passed for valid normalization, wrong-MMSI isolation, missing trusted timestamp, Mock rejection, last-known failure preservation, bounded batching and runtime persistence. No Mock was used as live evidence.
- The direct Real zero-Mock gate against the retained local database reported `actualMockRows.total=16` from pre-existing Mock/Test rows in non-AIS tables; those user-local rows were not deleted. A fresh isolated Real activation smoke passed with `actualMockRows.total=0`, including both AIS tables.

## AIS Live Verification Review Gap Closure — 2026-08-30

- Empty or invalid watched targets now return Runtime `skipped` with `errorCode=no_eligible_ais_targets` and the explicit no-target message. The AIS Provider function is not called; first-run runtime health remains `never_succeeded`, `lastSuccessAt` remains absent, and `sync_runs` records `skipped`. A prior success retains its timestamp; no-target is not a Provider success.
- No-target usage keeps `provider_usage.request_count` as a capability sync invocation count only; `success_count` and `failure_count` do not increase. `records_count` remains normalized records read/written, not a network request count.
- AIS read state now combines position TTL freshness with the current Runtime provider health through `server/services/ais-position-read.ts`. A previous Real position after `ProviderError(provider_timeout)` remains available with `stale=false/sourceStatus=degraded/errorCode=provider_timeout` at +1 minute and `stale=true/sourceStatus=degraded/errorCode=provider_timeout` at +16 minutes.
- The API remains Repository/RuntimeRepository → SQLite-only and makes zero Provider calls. Vessel detail now uses the API's real `sourceStatus` and labels degraded/failed last-known data without exposing the technical error code to ordinary users.
- Review-gap tests cover no-target 0-call behavior, usage counters, healthy success, ProviderError root-code propagation, last-known TTL/health independence and API read isolation. Live AIS remains `coverage_pending`; no MMSI was guessed and no live WebSocket was opened.

## AIS Zero-Observation Runtime Semantics Repair — 2026-08-31

- An eligible watched AIS target whose Provider completes normally but returns no PositionReport now produces Runtime `skipped` with `errorCode=no_ais_position_observed` and message `No AIS PositionReport observed for eligible watched vessels`; it is neither `success` nor `failed`, and no position rows are written.
- The first zero-observation run keeps `provider_runtime.status=never_succeeded` with no success/source timestamps; `sync_runs` records `skipped`; `provider_usage` increments only `request_count`, leaving success/failure counters unchanged and `records_count=0`.
- After a prior real success, a zero-observation run keeps `provider_runtime.status=healthy`, `lastSuccessAt` and `lastSourceUpdatedAt`, while recording the current skipped error. Provider errors retain the existing `failed` path, and no-target runs remain distinct as `no_eligible_ais_targets`.
- Verification: AIS Provider/Runtime/Watchlist/position/persistence targeted tests passed `40/40`. A fresh Real HANSA probe using the production-default 2500ms window opened the socket and sent the subscription but observed `0` PositionReports; the Runtime result is now `skipped/no_ais_position_observed`, with `provider_runtime=never_succeeded`, no success/source timestamps, `provider_usage request=1/success=0/failure=0`, and both AIS tables at `0` rows. No extended probe was repeated.

## Historical V3 AIS Continuous Live Tracker Snapshot — 2026-08-31

- Real AISStream + enabled runtime starts one `AisLiveTracker` singleton with long-lived WebSocket batches; the bounded `ais-tracking` Job is omitted in this mode and remains available when streaming is explicitly disabled. Mock Mode never starts the Tracker.
- The Tracker reconciles eligible Watchlist current MMSIs every 30 seconds by default, avoids reconnecting for unchanged targets, uses deterministic deduplicated batches of up to 50, serializes all `AisPositionRepository.savePositions()` writes and exposes redacted status through `/api/shipping/runtime` and Readiness.
- Subscription confirmation is not a position or success: it preserves provider errors, timestamps and reconnect backoff, except that a newly eligible target may clear the `no_eligible_ais_targets` marker without claiming health. Runtime health becomes healthy only after a new PositionReport is persisted, becomes failed before first success or degraded after later failure, and uses bounded `1s/2s/5s/10s/30s` reconnects (`60s` minimum for rate limits; auth/contract errors are terminal). Only that persisted real observation clears the provider error and resets reconnect backoff. Continuous frames do not increment bounded `provider_usage` or `sync_runs`.
- Isolated final live acceptance: discovery raw `10`, confirmation `1`, PositionReport `9`, unique MMSIs `9`; selected `FU CHI`, IMO `9611644`, MMSI `414720000`, canonical `imo:9611644`. Formal Tracker target/socket/confirmation was `1/1/1`, but formal PositionReport was `0`; `ais_positions=0`, `ais_latest_positions=0`, `provider_runtime=never_succeeded`, and zero-Mock `actualMockRows.total=0`. Gate: `coverage_pending`, canonical reason `active_candidate_not_reobserved_on_continuous_stream`.
- No retained SQLite was opened or written; the fresh temporary database was removed. Restart/API position verification was not applicable because no formal position existed; provider-free latest-position isolation remains covered by tests.
- Verification: targeted continuous AIS/Runtime/Watchlist/Readiness/position tests passed `107/107`; typecheck, lint and build passed. Full suite passed `418/419`; the only failure remains the date-sensitive `server/providers/feed.test.ts` assertion and is pre-existing/unrelated. No Feed code/test was changed.

## V3 AIS Area Background Runtime + Live Acceptance — 2026-08-31

- The implementation adds a separate long-lived `aisstream-area` Provider and `ais-area-sync` Runtime Job (`capability=ais_area`) for watched Real ports. Registry and bootstrap create/own one provider instance when `SHIPPING_DATA_MODE=real` and `SHIPPING_AIS_AREA_PROVIDER=aisstream`; the default/fallback interval is `SHIPPING_AIS_AREA_INTERVAL_MINUTES=1`. Area never merges with the sealed Vessel Tracker socket or its `FiltersShipMMSI` semantics.
- Area reuses the AIS Vessel hardened binary decoder, protocol taxonomy and trusted PositionReport mapping. It accepts only valid 9-digit MMSI identity, matching `MetaData.MMSI`/`UserID`, valid coordinates and provider `MetaData.time_utc`; local `fetchedAt` remains local receipt time. Async Blob decoding is generation/config-snapshot guarded. `SubscriptionConfirmation` is counted as connection evidence only; reconnect backoff resets only after an assigned trusted PositionReport.
- The Job uses Port Directory canonical coordinates and the existing Repository/Watch mechanism for all eight formal ports, subscribes with eight small bboxes and `FilterMessageTypes=["PositionReport"]` without `FiltersShipMMSI`, and writes only bounded aggregate rows to `ais_port_metrics`. A port-level freshness gap is `coverage=stale`, `stale=true`, `sourceStatus=degraded` and has no provider `errorCode`; only an explicit canonical AISStream failure makes the Job fail and Runtime fail/degrade. No schema, migration, retained SQLite or raw observation table was changed.
- Formal isolated Real acceptance: credential was configured from the server environment; all 8/8 Port Directory ports were watched. Stats were `socketOpened=1`, `subscriptionsSent=1`, `subscriptionBboxCount=8`, `subscriptionConfirmations=1`, `positionReportsReceived=9`, `validPositionReports=9`, `assignedPortSamples=9`, `ambiguousSamples=0`, `sourceTimestampPresent=9`, `distinctMmsi=8`.
- Winner: Shekou (`port-shekou`, `CNSHK`) with `sampleSize=6`, `activeVesselCount=6`, `anchoredCount=0`, `mooredCount=1`, `lowSpeedCount=3`, `stationaryRatio=0.1666666667`, `ambiguousSampleCount=0`, `coverage=usable`, `trend=unknown`, trusted `sourceUpdatedAt=2026-08-31T14:32:12.983Z`, and `fetchedAt=2026-08-31T14:32:21.319Z`. Eight derived metrics were persisted with `source_type=derived` and `provenance.sourceId=aisstream-area`.
- Runtime persisted `healthy`, `lastSuccessAt=2026-08-31T14:32:21.335Z`, `lastSourceUpdatedAt=2026-08-31T14:32:12.983Z`, `consecutiveFailures=0`; the latest sync run was `success` with `recordsRead=7` and `recordsWritten=8`. Snapshot read returned 8 Area metrics with zero Provider stats delta; shutdown closed the socket; restart preserved 8 watched ports and 8 metrics; zero-Mock scan reported `actualMockRows.total=0`.
- AIS Area Live Gate: `verified_live`, canonical reason `real_ais_area_metric_persisted_and_restarted`. Readiness now aligns with that existing evidence and reports `provider=aisstream`, `credential=available`, `runtime=healthy`, `freshness=fresh`, `liveVerification=verified_live`, `status=configured` when the qualifying persisted metric and enabled Area Job are present. Voyage/ETA, Weather Alerts, Feed, UI, Event thresholds and HOT ranking were not touched.
- Verification: AIS Area/binary/trust/race tests, runtime Job, Registry/bootstrap, AIS Vessel regression and Readiness targets passed `221/221`; typecheck, lint and build passed. Full suite passed `461/462`; the existing date-sensitive `server/providers/feed.test.ts` assertion remains the only unrelated failure.

## V3 AIS Readiness `verified_live` Alignment — 2026-08-31

- Readiness now derives the Real Operational AIS `liveVerification` state from runtime evidence instead of a fixed `coverage_pending` default. The upgrade requires `SHIPPING_DATA_MODE=real`, provider `aisstream`, enabled continuous streaming, an available `AISSTREAM_API_KEY`, a running `AisLiveTracker`, healthy runtime evidence, `lastSuccessAt`, a parseable `lastSourceUpdatedAt` and fresh source evidence.
- A successful continuous AIS observation maps to the existing `status=configured`; no new status enum, migration or network probe was added. `runtime` and `freshness` remain independent dimensions, so historical verified evidence is retained when the current runtime is `degraded`/`failed` or the source timestamp is stale. Missing source evidence, invalid timestamps, no observation, disabled streaming, Mock mode and missing credentials remain conservative and do not claim `verified_live`.
- The final multi-target acceptance is the current AIS evidence: discovery raw `7`, confirmation `1`, PositionReport `6`, six GFW-resolved formal candidates, one confirmed continuous socket, and winner VALLIANZ PRESTIGE (IMO `9978846`, MMSI `572549220`). Its real PositionReport persisted through `ais_positions`/`ais_latest_positions`, Repository/API read-back, clean shutdown and SQLite restart; `actualMockRows.total=0`.
- AIS Live Gate: `verified_live`; canonical reason `multi_target_continuous_ais_position_persisted_and_restarted`. This does not upgrade Voyage/ETA or official weather-alert coverage; AIS Area uses its separate persisted-metric Readiness evidence below.
- Verification for this alignment: Readiness/Runtime/API/AIS targeted tests passed `110/110`; typecheck, lint and build passed. The full suite passed `431/432`; the only failure remains the pre-existing date-sensitive `server/providers/feed.test.ts` assertion, unrelated to this Readiness-only change. No AIS live probe was run in this implementation batch.

## V3 AIS Area Readiness Evidence Alignment — 2026-09-01

- `readV3Readiness()` reads existing Real `ais_port_metrics` rows through `ShippingRepository(db, "real").listAisPortMetrics()`; the Readiness path does not instantiate a Provider, open a WebSocket, write SQLite or add a schema/migration.
- Historical Area evidence qualifies only when `provenance.sourceId=aisstream-area`, `sampleSize` and `minimumSampleSize` are finite and positive with `sampleSize >= minimumSampleSize`, `coverage` is `usable` or `stale`, and `sourceUpdatedAt` is parseable. It never falls back to `fetchedAt` or `updatedAt`; insufficient, malformed and wrong-source metrics remain pending.
- With `SHIPPING_DATA_MODE=real`, `SHIPPING_AIS_AREA_PROVIDER=aisstream`, an available `AISSTREAM_API_KEY`, the enabled `ais-area-sync` Job and the persisted Shekou acceptance metric, Area Readiness is `runtime=healthy`, `freshness=fresh`, `liveVerification=verified_live`, `status=configured`. Degraded/failed runtime preserves historical verification; never-succeeded, not-registered and disabled runtime states remain `coverage_pending`; missing credentials remain `credential_missing`; Mock/Development Safe remains `safe_mock/not_verified`.
- Verification: the Readiness suite passes `52/52`; the existing Area Runtime/Provider/Repository and AIS Tracking regression targets pass. No live probe was run in this alignment batch.

## V3 Activation Review Gap Repair — 2026-08-29

- The Real activation smoke now inspects SQLite schema metadata and scans every non-system business table carrying `source_type` through the actual native SQLite database and existing lineage rules. The current discovered set is `ais_latest_positions`, `ais_port_metrics`, `ais_positions`, `calendar_events`, `events`, `feed_item_history`, `feed_items`, `ports`, `vessel_metadata`, `vessel_search_cache`, `vessels`, `voyage_eta_history` and `voyages`. It emits `actualMockRows.tables` and asserts `total === 0`; clean, JSON-mismatch, known-table and future-table regression tests cover pass and fail paths.
- Zero-Mock gate coverage is sealed for this review only; this does not claim `Real Operational Ready` while VesselAPI credentialed Voyage/ETA evidence and official weather-alert coverage remain pending. AIS PositionReport and Area evidence are separate live gates.
- Port, Weather, Feed, AIS, Voyage and Calendar Providers expose their actual `providerId`; Runtime Jobs pass that identity into `provider_runtime`, `sync_runs` and `provider_usage` rather than substituting a hard-coded label. `provider_usage.request_count` means capability sync invocation count, while `records_count` (schema v11) means normalized records read/written by that invocation; it is not an HTTP quota ledger.
- Provider failure codes remain root-cause values across Provider → Runtime Job → SyncResult → SQLite runtime/usage records and Readiness. Generic HTTP 403 is `provider_forbidden`; only explicit entitlement wording maps to `entitlement_missing`. The accepted HANSA ETA run is `VERIFIED_LIVE`; focus-port coverage is a separate `coverage_pending` state because `CNYPG` is outside the formal directory.

## V2 Plan Archive

V2.0–V2.5 development plan is archived as completed.

Archive file: `docs/archive/shipping-hot-v2-completion.md`

Remaining pending work: real data coverage / runtime follow-up.

> **Historical snapshot (pre-S1).** Sections 2–4 below are an earlier environment / architecture / feature summary. They describe modules (NewsNow sources/getters/cache/user, OAuth/JWT, Cloudflare/Vercel/Bun adapters) that S1 retired and must not be read as current capability. Current state is the S0/S1 records at the top of this file and `docs/architecture.md`.

## 2. Current Environment

- Current working branch: `main`; verified business-code baseline `e34115870804c0ef0040a568968c9ecce81af786`; historical P7 acceptance branch: `codex/shipping-hot-v3-real-data` at `ed2c8448699971328b23247508a7b91fb537ab6b`; package version: `0.0.41`. Phase 1 repairs, the five-country annual calendar and the Thailand expansion are committed; only this later documentation synchronization is uncommitted.
- Git remotes: `origin=ssh://git@ssh.github.com:443/rallsix66/Shipping-HOT.git` and `upstream=https://github.com/ourongxing/newsnow.git`. A real-time query on 2026-09-09 confirmed `origin/main=e34115870804c0ef0040a568968c9ecce81af786`; this is remote evidence, not the local tracking ref used as a substitute.
- Local run status: Vite development smoke returned 200 for `/`, `/feed` and `/api/shipping`; default `provider.feed=mock`, `provider.weather=mock` and `provider.weatherAlerts=off`, one non-weather Feed item and one Mock weather item were returned without external weather calls; current process-scoped Mock/Off production Nitro smoke returns 200 for `/`, `/api/shipping/health`, `/api/shipping/runtime`, `/api/shipping/readiness`, `/api/shipping/search/ports`, `/api/shipping/search/vessels` and `/api/shipping`, with no `#nitro/index` subroute error observed
- Deployment status: `out-of-scope`; repository contains optional Cloudflare/Vercel/Bun/Docker configuration, but no deployment was performed
- Database / external services: P0 uses fixed Node `24.15.0` / ABI `137`, `better-sqlite3@12.6.2`, db0 path `.data/shipping-hot-v3.sqlite3`, and passed native read/write plus process-A-write → close → process-B-read smoke. The current workspace inventory found no legacy `.data/db.sqlite3`; it is not the V3 runtime path. AISStream, Portcast public pages and Open-Meteo remain optional server-side sources.
- Mock fixture timestamps: generated relative to the runtime clock when a snapshot is created; deterministic fixed time is limited to `shared/shipping-engine.test.ts`
- V1 focus-port seed: all eight requested ports are present in the shared fixture and Repository seed path: Shekou, Yantian, Nansha, Laem Chabang, Port Klang, Manila, Jakarta and Ho Chi Minh City
 - Last verified surface: 2026-09-04 P7 Final Real-data Seal — controlled Real Mode activation, Readiness, SQLite/Repository/API, Event/HOT, restart, zero-Mock and browser routes were verified. Historical test and evidence details remain in their dated sections below. Neat Freak Closeout records the Windows manual equivalent; the official Bash inventory sub-step is `pending/unavailable` because Bash is unavailable on Windows.

## 3. Current Architecture Summary

- Tech stack: React 19, Vite 7, TypeScript, TanStack Router, React Query, Jotai, Nitro, db0, better-sqlite3, Vitest, Vite PWA
- Main modules: `src/` UI/router/state, `server/api/` handlers, `server/sources/` fetchers, `server/database/` cache/user tables, `shared/` types/metadata, `scripts/` generated metadata
- Data source of truth: Source definitions in `shared/pre-sources.ts`; generated metadata in `shared/sources.json`; cache/user data in db0 tables; browser focus/order in localStorage
- Authentication / authorization: optional GitHub OAuth and JWT middleware; not required for local-only Mock mode
- Deployment: local Node is the intended foundation; Cloudflare/D1, Vercel, Bun and Docker are existing optional adapters

## 4. Feature Status

| Feature | State | Evidence | Notes |
|---|---|---|---|
| News Source aggregation | implemented | `server/getters.ts`, `server/sources/**`, `server/api/s/index.ts` | Runtime not verified |
| News cache | implemented | `server/database/cache.ts` | Uses db0 SQL; runtime DB path pending |
| User table and sync | implemented | `server/database/user.ts`, `server/api/me/sync.ts` | Optional GitHub/JWT path; runtime not verified |
| GitHub OAuth | implemented | `server/api/oauth/github.ts`, `server/middleware/auth.ts` | Credentials not configured |
| Search | implemented | `src/components/common/search-bar/index.tsx` | Searches Source entries, not full articles |
| Focus/order persistence | implemented | `src/atoms/primitiveMetadataAtom.ts`, `src/hooks/useFocus.ts` | Browser localStorage; optional sync |
| PWA | implemented | `pwa.config.ts`, `src/hooks/usePWA.ts` | Build/runtime not verified |
| Cloudflare/Vercel/Bun/Docker adapters | implemented | `nitro.config.ts`, `Dockerfile`, compose and wrangler examples | Deployment not performed |
| Shipping HOT Domain and Event Engine | implemented | `shared/shipping.ts`, `shared/shipping-rules.ts`, `shared/shipping-engine.ts` | Event reconcile covers update, resolve and reopen; HOT removes FeedItem/Event duplicates, uses related entity freshness, and ranks severity, watched relevance, freshness and recency; normalized Real Vessel/Weather signals use the same path |
| Shipping HOT API and local tables | `SEALED` / provider-free read contract verified | `server/api/shipping/**`, `server/database/shipping.ts`, `server/shipping-store.ts`, `shared/shipping.ts`, `shared/calendar.ts` | Provider → service → Repository path carries provenance, sourceUpdatedAt, fetchedAt and freshness; persisted Feed lifecycle columns are canonical on read; nullable Vessel status persistence has an idempotent old-schema rebuild; source-scoped Event identity and operational source filtering keep incompatible history out of current HOT; eight V1 focus-port seeds remain present |
| Shipping HOT V3 P0 Persistence | `SEALED` | `server/database/runtime.ts`, `server/database/migrations/001-p0-foundation.ts`, `server/database/migrations/002-watchlist-isolation.ts`, `server/database/shipping.ts`, `server/secrets/file-secret-store.ts`, `server/providers/contracts.ts` | Fixed Node 24.15.0 native SQLite, schema migration runner, App/DB bootstrap metadata, user-owned watchlists, Provider-owned upserts and memory fallback removal are accepted |
| Shipping HOT V3 P1A Port Directory Foundation | `SEALED` | `shared/port-directory.ts`, `server/database/migrations/003-p1a-port-directory.ts`, `server/database/port-directory.ts`, `server/providers/shipping.ts`, `server/providers/aisstream-area.ts`, `shared/ais-area.ts` | Eight-port SQLite-backed UN/LOCODE baseline, aliases, coordinates, Real Mode source filter and production coordinate lookup are accepted; no directory expansion is implied |
| Shipping HOT V3 P1B Mock Isolation | `SEALED` | `server/database/migrations/004-p1b-mock-isolation.ts`, `server/database/shipping.ts`, `server/providers/shipping.ts`, `server/providers/feed.ts`, `server/providers/calendar.ts`, `server/shipping-store.ts`, `shared/shipping.ts` | migration v4 adds `source_type` lineage; Real Mode Repository reads only `real/imported/derived`, rejects Mock/mixed evidence, does not select Mock providers or `MockScheduleProvider`; Test/Mock Mode remains available |
| Shipping HOT V3 P2A Search Foundation | `SEALED` / GFW `VERIFIED_LIVE` | `server/database/migrations/005-p2a-search-foundation.ts`, `shared/vessel-search.ts`, `server/database/vessel-search.ts`, `server/providers/vessel-search.ts`, `server/search/vessel.ts`, `server/search/port.ts`, `server/api/shipping/search/**`, `example.env.server` | GFW is the accepted Vessel Search/canonical identity provider path; VesselAPI Search remains optional. Provider-aware cache, identity history and Mock isolation remain explicit |
| Shipping HOT V3 P2B Identity Seal | `SEALED` / GFW canonical identity `VERIFIED_LIVE` | `server/search/vessel-watchlist.ts`, `server/search/vessel-watchlist.test.ts`, `server/database/vessel-search.ts`, `server/api/shipping/search/vessels/watch*.ts`, `src/components/shipping/pages.tsx`, `server/runtime/ais-tracking-job.ts`, `server/runtime/ais-tracking-job.test.ts` | Watchlist uses canonical identity and the persisted current valid MMSI; identity history and provider-aware cache isolation are retained |
| Shipping HOT V3 P2C Background Runtime Foundation | `SEALED` | `server/database/migrations/006-p2c-runtime-foundation.ts`, `server/runtime/background-runtime.ts`, `server/runtime/bootstrap.ts`, `server/runtime/registry.ts`, `server/database/runtime-jobs.ts`, `server/runtime/background-runtime.test.ts`, `server/api/shipping/runtime.get.ts`, `server/plugins/background-runtime.ts`, `scripts/p2c-runtime-sqlite-smoke.ts` | Per-job scheduling, no-overlap, failure isolation, persisted runtime health and exact profile-specific Job-set checks are accepted; Translation remains optional and excluded from the Readiness hard gate |
| Shipping HOT V3 P3A AIS Tracking Runtime Foundation | `SEALED` / continuous AIS PositionReport `VERIFIED_LIVE` (bounded fallback remains separate) | `server/database/migrations/007-p3a-ais-tracking.ts`, `server/database/ais-positions.ts`, `server/providers/ais/`, `server/runtime/ais-tracking-job.ts`, `server/runtime/ais-live-tracker.ts`, `server/runtime/registry.ts`, `server/services/ais-position-read.ts`, `server/api/shipping/vessels/[id]/position.get.ts`, `src/components/shipping/data.ts`, `src/components/shipping/pages.tsx`, `scripts/p3a-ais-sqlite-smoke.ts` | `ais_positions` preserves history and `ais_latest_positions` serves fast latest reads. AIS Runtime reads only `vessel_watchlist` entries with `ais_enabled=true` and valid MMSI, returns `skipped/no_eligible_ais_targets` without a Provider call when no target exists, rejects unknown/invalid positions, keeps last-known data on Provider failure, isolates Mock positions from Real Mode, persists `sync_runs`/`provider_runtime`, and exposes a minimal latest-position API/UI with independent `stale` and Runtime `sourceStatus` fields. AISStream now supports bounded and continuous PositionReport paths; the continuous Tracker persists valid real observations, reconnects within bounded policy, and exposes runtime evidence used by Readiness. No map or trajectory scope was added |
| Shipping HOT V3 P3A AIS Area Background Runtime | implemented / locally verified; dedicated Area Live Gate `verified_live`; Readiness aligned | `server/providers/aisstream-area.ts`, `server/providers/aisstream-area.test.ts`, `server/providers/ais/index.ts`, `server/runtime/ais-area-sync-job.ts`, `server/runtime/ais-area-sync-job.test.ts`, `server/runtime/registry.ts`, `server/runtime/bootstrap.ts`, `server/services/v3-readiness.ts`, `server/services/v3-readiness.test.ts`, `example.env.server` | `ais-area-sync` persists existing `ais_port_metrics` aggregates for watched Real Port Directory ports through a persistent `aisstream-area` session. Readiness reads that table read-only and promotes only a qualifying `aisstream-area` metric with positive sample/minimum thresholds and a parseable source timestamp; usable and stale metrics preserve historical verification, while insufficient, malformed or wrong-source metrics do not. It reuses the hardened binary/trusted timestamp parser, validates MMSI/metadata/coordinates, treats SubscriptionConfirmation as connection evidence only, preserves last-known failures, and keeps API/snapshot reads provider-free. No schema, migration or raw observation table was added; Area remains separate from Vessel Tracking |
| Shipping HOT V3 P3B Voyage / ETA Foundation + VesselAPI Adapter | engineering sealed; Provider `verified_live`; focus coverage `partial / coverage_pending` | `shared/voyage.ts`, `server/database/migrations/008-p3b-voyage-eta.ts`, `server/database/voyages.ts`, `server/providers/voyage/`, `server/runtime/voyage-sync-job.ts`, `server/runtime/registry.ts`, `server/services/v3-readiness.ts`, `server/api/shipping/vessels/[id]/voyage.get.ts`, `src/components/shipping/data.ts`, `src/components/shipping/pages.tsx` | `VoyageRecord` permits provider-unknown origin, voyage number, ETD and movement status; accepted HANSA evidence validates official ETA/Port Event identity and timestamps, persists one Voyage plus one append-only ETA history row, survives provider-free API/Repository reads and SQLite restart, and reports `actualMockRows.total=0`. Official `destination_port=CNYPG` is valid Provider observation but has no canonical focus-port mapping in the current eight-port directory; `originPortId=THLCH`; no new migration was added. Recurring VesselAPI episodes use Repository-owned candidate resolution, cross-destination ordering guards and JSON-only `episodeState` supersession. |
| Shipping HOT V3 P3 Feed Freshness + Runtime | `SEALED` | `server/database/migrations/009-p3-feed-freshness.ts`, `server/database/migrations/010-p3-feed-freshness-reclassification.ts`, `server/providers/feed.ts`, `server/runtime/feed-sync-job.ts`, `server/runtime/registry.ts`, `server/database/shipping.ts`, `server/api/shipping/feed.get.ts`, `server/api/shipping/feed/history.get.ts`, `shared/shipping-rules.ts`, `shared/shipping-engine.ts`, `scripts/p3-feed-freshness-sqlite-smoke.ts`, `scripts/v3-real-activation-smoke.ts` | 7/14-day policy, strict date quarantine, source-isolated Feed jobs, and the persisted current/history/quarantine lifecycle are accepted; P7 final full-system evidence is recorded above |
| Shipping HOT V3 Translation T3B/T3C/T3D + Post-T3 Settings | `SEALED + VERIFIED_LIVE` for approved Feed scope | `server/database/translation.ts`, `server/services/feed-translation-display.ts`, `server/services/translation-failure-policy.ts`, `server/services/translation-live-acceptance.ts`, `server/runtime/translation-sync-job.ts`, `server/api/shipping/feed.get.ts`, `server/api/shipping/index.get.ts`, `src/components/shipping/feed-display.tsx`, `src/components/shipping/pages.tsx`, `shared/shipping.ts` | Accepted live evidence covers DeepSeek connectivity/model/credentials, automatic Runtime success/cache/usage, placeholder recovery, controlled circuit recovery and cached Chinese Feed UI with original disclosure. Scope remains FeedItem title/summary only; Event/HOT Translation is out of scope and Translation is not a Readiness hard gate |
| Shipping HOT V3 Real Data Activation Runtime | `SEALED / VERIFIED_LIVE` source paths; P7 final acceptance complete | `server/runtime/calendar-sync-job.ts`, `server/runtime/port-sync-job.ts`, `server/runtime/weather-sync-job.ts`, `server/runtime/background-runtime.ts`, `server/database/runtime-jobs.ts`, `server/shipping-store.ts`, `server/api/shipping/**`, `server/services/real-data-gate.ts` | Calendarific, Portcast public pages, Open-Meteo and public Feed run through Background Runtime → SQLite → Repository → API; final controlled activation recorded Calendar 259 rows, Port 8 rows, weather 5 rows, Feed Loadstar 10 and Shekou 5, with `actualMockRows.total=0`; legacy `/api/shipping` is repository-only; no new Provider or secret; approved coverage gaps remain explicit |
| Shipping HOT V3 Readiness Gate | `SEALED / VERIFIED` | `server/services/v3-readiness.ts`, `server/api/shipping/readiness.get.ts`, `scripts/v3-readiness.ts`, `server/services/v3-readiness.test.ts`, `server/database/voyages.ts` | Two profiles, fixed toolchain/schema checks, exact profile-specific Runtime Job set, capability/runtime/credential/freshness state, Feed source aggregation and schema-discovered Mock isolation are implemented. Final Real Operational result is `ready=true / overall=degraded` with no failed hard checks; Voyage focus coverage remains `COVERAGE_PENDING`. Translation is ignored by the REAL_OPERATIONAL core scope |
| Shipping HOT UI/routes | `IMPLEMENTED / VERIFIED` | `src/routes/**`, `src/components/shipping/**`, `src/routes/__root.tsx` | `/`, `/vessels`, `/ports`, `/voyages`, `/events`, `/feed`, `/calendar`, `/settings` and detail routes; Feed is Chinese-first when cached translation exists with `查看原文`, Settings exposes fixed DeepSeek controls and redacted Secret metadata, Home HOT enriches Feed-kind display only, and root floating React Query/TanStack devtools were removed |
| Shipping HOT V2.0 Data Trust Foundation | sealed | `shared/shipping.ts`, `server/database/shipping.ts`, `server/providers/shipping.ts`, `server/shipping-store.ts`, `shared/shipping-engine.ts`, `src/components/shipping/format.ts`, `src/components/shipping/ui.tsx` | `sourceType`/`dataNature` provenance, independent freshness timestamps/status, deterministic legacy backfill, source-aware Event reconciliation/evidence and explicit Mock/Chinese UI labels |
| Shipping HOT V2.1 Port Intelligence | implemented / verified | `server/providers/shipping.ts`, `server/shipping-store.ts`, `shared/shipping.ts`, `src/components/shipping/pages.tsx` | Opt-in `PortcastPublicPageProvider`, eight public-page mappings, visible-field parser, 24-hour cache/fingerprint, `public`/`no_public_data` detail and source attribution; Mock remains default |
| Shipping HOT V2.2 Country Calendar | `IMPLEMENTED / COVERAGE_PENDING` | `shared/calendar.ts`, `server/providers/calendar.ts`, `server/database/shipping.ts`, `server/api/shipping/calendar/**`, `src/routes/calendar.tsx`, `src/components/shipping/pages.tsx` | Calendarific transport/persistence/API path is accepted; full current+next-year and official/manual completeness remain an explicit post-seal coverage boundary |
| Shipping HOT V2.3 Shipping Information Feed | `SEALED` / `VERIFIED_LIVE` source runtime | `server/providers/feed.ts`, `server/shipping-store.ts`, `shared/shipping.ts`, `shared/shipping-engine.ts`, `src/components/shipping/**` | Source-isolated public Feed runtime and persisted current/history/quarantine lifecycle are accepted; bounded source/geographic coverage remains an explicit post-seal boundary |
| Shipping HOT V2.4 Weather Intelligence | `IMPLEMENTED / VERIFIED_LIVE` for Open-Meteo; official alerts `PARTIAL / VERIFIED_LIVE` for TMD/BMKG, JMA pending | `server/providers/shipping.ts`, `server/providers/weather-alerts.ts`, `server/shipping-store.ts`, `shared/shipping.ts`, `src/components/shipping/app.tsx` | Open-Meteo 24-hour/72-hour/7-day windows and direction fields are implemented; model weather and JMA/TMD/BMKG official alerts are independently selected and composed with failure isolation; TMD/BMKG run through the verified source-level alert runtime, while JMA remains disabled/live-pending and alert geography remains bounded; Mock remains default |
| Shipping HOT V2.5 AIS / Port Derived Intelligence | implemented / locally verified; dedicated Area gate `verified_live` | `shared/ais-area.ts`, `server/providers/aisstream-area.ts`, `server/database/shipping.ts`, `server/shipping-store.ts`, `shared/shipping-engine.ts`, `src/components/shipping/pages.tsx` | Explicit `SHIPPING_AIS_AREA_PROVIDER=off|aisstream` area session, configured heuristic watched-port boxes, PositionReport-only bounded observations, reliable timestamp separation, five-minute bucket/gap-reset trend metrics, TTL prune + 5000 hard cap, separate `ais_port_metrics` aggregate persistence, finite automatic reconnect budget (default 4 attempts) and warning-only Event/HOT path; the earlier 60-second Shekou probe with 0 PositionReports is historical; the dedicated Area acceptance is `verified_live`; no Portcast field mutation or raw track table; Mock remains default |

## 5. Decision Status

### Current Active Decisions

- Retain NewsNow as the foundation until migration cost and risk are proven higher.
- Treat the current NewsNow code/config as the authority for current implementation facts.

### Approved and Implemented for V1

- AISStream Vessel and Open-Meteo Marine Weather adapters with server-side environment selection and fallback.

### Approved and Implemented for V2.0

- Data Trust Foundation: `sourceType`/`dataNature` provenance, `ProviderResult`-compatible freshness envelope, source/fetch/update timestamp separation, degraded status preservation, last-known failure behavior, Event evidence propagation and UI attribution labels.

### Accepted V3 P0 — 2026-08-20

- ADR-005 V3 Real-Data Boundaries is `Accepted`. P0 Persistence is implemented and verified on Node `24.15.0` / ABI `137`: `.data/shipping-hot-v3.sqlite3` is the configured local database, `schema_migrations` is authoritative for migrations, `bootstrap_completed_at` only records App/DB foundation, and `port_directory_status/version/imported_at` remains independent from bootstrap and is now `ready` after P1A baseline import.
- SQLite is the only Shipping HOT persistence truth. SQLite failure never creates a mutable memory replacement; Shipping HOT mutations return `503 persistence_unavailable` or `persistence_write_failed`.
- `vessel_watchlist` and `port_watchlist` own user state; Provider upserts update only Provider-owned columns with explicit conflict updates. `translation_cache` remains a placeholder, while `provider_usage`, `provider_runtime` and `sync_runs` now record lightweight Runtime outcomes and health. `ProviderConfig` is the only Provider configuration allowed in SQLite settings; API keys/`ProviderSecret` use server-only `SecretStore` and local `.data/provider-secrets.json`. Translation, real Voyage/ETA and official-alert adapters remain deferred; approved existing Feed/Calendar/Port/Weather Runtime jobs are covered by the controlled activation slice. P1A imported the initial UN/LOCODE baseline but did not implement an external snapshot importer.
- V3 migration lineage is documented as `source_type = real | mock | imported | derived`; Real Mode never reads `mock` records. P1A adds the separate `port_directory.source` filter and does not add the broader V3 migration importer. Existing P0 evidence covers a normal process-A write → close → process-B read; the abnormal-exit restart scenario remains an additional pending verification gate.

### Implemented V3 P1B Mock Isolation — 2026-08-21

- Migration v4 adds `source_type` to all Shipping operational tables: `vessels`, `ports`, `voyages`, `feed_items`, `events`, `calendar_events` and `ais_port_metrics`. Old rows are classified from Mock provenance/evidence; rows without reliable lineage are conservatively excluded from Real Mode.
- `ShippingRepository` applies the Real Mode allow-list (`real`, `imported`, `derived`) to every operational query and rejects Mock or mixed Mock-evidence writes. Test/Mock Mode retains the fixture seed and reads.
- Real Mode no longer defaults Vessel, Port, Weather, Feed, Calendar or Schedule to Mock. Missing real capability is `unavailable`/`misconfigured`; `MockScheduleProvider` is never an operational source. Mock last-known data is not used in Real Mode.
- Event and HOT boundaries reject Mock provenance or any Mock evidence, including mixed-evidence records. No AIS long connection, VesselAPI, Search/Watch or other new business function was started.
- Verification: `241/241` tests, typecheck, native SQLite process-A-write → close → process-B-read smoke (Node `24.15.0`, ABI `137`, schema v4), and full lint with only four pre-existing unrelated errors.

### Implemented V3 P2A Search Foundation — 2026-08-21

- Migration v5 adds `vessel_metadata` and `vessel_search_cache`. Metadata stores `name`, `imo`, `mmsi`, `callsign`, `type`, `flag`, `source` and `fetched_at`; the cache stores normalized query keys, result identities, Provider and 24-hour expiry. `source_type` is enforced so Real Mode never reads Mock search rows.
- Vessel Search Domain supports vessel name, IMO, MMSI and callsign. `VesselSearchProvider` and `VesselSearchService` are server-only; the service checks SQLite cache before calling a Provider and persists normalized results.
- VesselAPI is the first adapter but only for discovery/static metadata. Its primary contract is the official `filter.name`, `filter.imo`, `filter.mmsi`, `filter.callsign` query parameters and `{ vessels: [...] }` response with `name`, `imo`, `mmsi`, `call_sign`, `vessel_type` and `country`; legacy field/response aliases remain compatibility-only. It does not emit realtime position, open AIS or replace AISStream. `example.env.server` keeps `SHIPPING_DATA_MODE=mock` and `SHIPPING_VESSEL_SEARCH_PROVIDER=mock` as the safe defaults; only the commented Real Mode example selects `vesselapi`, which loads the key through `FileSecretStore`/`SecretStore` with `VESSELAPI_API_KEY` environment value taking precedence over `.data/provider-secrets.json`. Mock search capability remains test-mode only.
- Port Search is exposed through `PortSearchService` and `/api/shipping/search/ports`, backed by `port_directory` and supporting Chinese name, English name, UN/LOCODE and aliases. Vessel Search is exposed through `/api/shipping/search/vessels`; no UI direct-to-provider path exists.
- Verification: targeted VesselAPI adapter/config tests passed (4/4), including Mock Mode isolation with a FileSecretStore key; full `pnpm test --run` passed (250/250); `pnpm typecheck` passed; `pnpm build` passed; `pnpm lint` ran with four pre-existing unrelated errors and no new P2A lint errors. Real Mode + explicit `vesselapi` + SecretStore key was verified through the adapter configuration test; `live contract not verified` because no VesselAPI key is configured.

### Implemented V3 P2B Identity Seal — 2026-08-24

- Search-result Watchlist Service uses the existing user-owned `vessel_watchlist` relation and the existing P2A `vessel_metadata` rows; it does not add `isWatched` to Provider-owned `vessel_metadata` or `vessels`.
- Add/remove/list APIs are server-side at `/api/shipping/search/vessels/watch` and `/api/shipping/search/vessels/watchlist`; the Vessels page has a minimal search-result UI with `关注`、`已关注`、`取消关注` states.
- New metadata identity uses IMO first, then `source:providerRecordId`, then provisional MMSI/name. Existing metadata is resolved by exact IMO, source+providerRecordId, MMSI only when there is no conflicting identity, and a final source+normalized-name fallback only when the existing row has no IMO, MMSI or providerRecordId. Same-name rows with different strong identity remain separate; conflicting IMO/providerRecordId/MMSI matches return `identity_conflict` and transactionally leave prior rows unchanged. Search cache and Watchlist always use the resolved canonical id; Watchlist matches canonical id, IMO, source+providerRecordId and MMSI, using name only when both sides are truly provisional. MMSI is retained as the AIS lookup target; no-MMSI records remain watchable with `aisTrackingAvailable=false` and no fabricated MMSI.
- Verification: targeted identity/P2A/P2B tests passed (18/18); full `pnpm test --run` passed (259/259); `pnpm typecheck` and `pnpm build` passed; service-backed native restart smoke covered pure provisional-name watch → same-name provider/IMO/MMSI promotion for `DONG FANG FU` and kept one canonical entity/watch; full lint retains four pre-existing unrelated errors. P2C Background Runtime Foundation is recorded below; AIS Tracking Runtime remains pending and was not implemented.

### Sealed V3 P2C Background Runtime Foundation — 2026-08-24

- `BackgroundRuntime` is a process-level singleton with idempotent bootstrap/start, timer scheduling, `runNow()`, no-overlap protection, failure isolation and shutdown cleanup. P2C exposes the production registration boundary; P3A is the first business Job registered there.
- Migration 006 safely rebuilds the P0 `provider_runtime` table with composite identity `(provider_id, capability)` and preserves existing rows. `RuntimeRepository` reads and upserts by both fields, so one Provider can keep independent capability health, failure counts and restart cursors.
- `RuntimeRepository` writes `sync_runs` (`running` → `success`/`failed`/`skipped`) and maintains `provider_runtime` health (`healthy`, `degraded`, `failed`, `disabled`, `never_succeeded`) with schedule cursor, timestamps, error fields and consecutive failures. `runNow()` cancels the old timer and starts cadence from completion; a Job-returned `skipped` also persists its next schedule. Failed `start()`/bootstrap clears timers and the singleton. The status endpoint is `GET /api/shipping/runtime` and returns only local non-sensitive state.
- Existing `GET /api/shipping` request-triggered Provider execution is explicitly legacy/deferred. P2C adds no new request-triggered sync and does not claim that all Shipping HOT reads are already background-only.
- Verification: targeted/runtime/database tests passed (20/20); full P2C verification passed before P3A; native P0 and P2C process-A-write → close → process-B-read smoke passed; `git diff --check` passed; full lint retains only the four pre-existing unrelated errors.
- Historical P2C deferred-workstream note: Feed Background Runtime / Auto Sync and Calendar Auto Sync were pending at the P2C seal; the controlled activation slice below now implements the approved Feed/Calendar/Port/Weather Runtime jobs. Translation, real Voyage adapter/ETA capability and AIS observation coverage remain pending.

### Implemented V3 P3A AIS Tracking Runtime Foundation — 2026-08-24

- P3A AISStream adapter live contract 修复完成；本地测试覆盖 BoundingBoxes、50-MMSI 分批、协议错误安全拒绝和重复 position 写入统计。未声称已验证真实 AIS 数据。
- `AisTrackingProvider` is a server-only contract with `subscribe`, `unsubscribe` and bounded `getLatestPositions`. The AISStream adapter maps only valid watched-target PositionReport MMSI values, coordinates, speed, course, heading, navigation status and trusted source timestamp through a short-lived timeout-bounded read; it does not create a long-lived WebSocket service or use local `fetchedAt` as source time.
- Migration 007 adds append-only `ais_positions` history and `ais_latest_positions` keyed by canonical `vessel_id`. `AisPositionRepository` keeps latest reads fast, marks stale data by TTL, rejects invalid coordinates and Mock positions in Real Mode, and never creates a Vessel for unknown MMSI.
- `AisTrackingJob` uses `BackgroundRuntime` with `capability=ais_tracking`, reads only `vessel_watchlist(ais_enabled=true)` entries whose canonical metadata has a valid MMSI, and writes `sync_runs`/`provider_runtime`. Provider failure leaves old positions untouched; concurrent `runNow` calls are protected by the existing in-flight guard.
- `GET /api/shipping/vessels/:id/position` reads SQLite only. The Vessels list/detail UI shows Tracking Active or Unavailable (No MMSI), latest position, update time, source and stale state; no map or trajectory UI was added. `GET /api/shipping` remains legacy/deferred.
- `SHIPPING_AIS_PROVIDER=mock` is the safe default for Mock/Test Mode. Real Mode rejects Mock positions and uses the environment-first/FileSecretStore-fallback AISStream secret path.
- Verification at the historical P3A boundary: targeted tests, native restart smoke, typecheck and build passed. The later activation slice adds source-level Feed/Calendar/Port/Weather Runtime jobs; Voyage and Translation remain pending, and AIS observation coverage is still pending.

### AISStream Binary Frame Diagnostic + Parser Repair — 2026-08-31

- A direct Node `24.15.0` WebSocket probe against AISStream received four binary `Blob` frames: one `SubscriptionConfirmation` and three `PositionReport` messages. No API key or raw payload was recorded.
- `server/providers/ais/aisstream-provider.ts` now decodes UTF-8 JSON from strings, `ArrayBuffer`, `ArrayBufferView`/Node `Buffer` and `Blob`; unsupported or malformed data fails closed. `SubscriptionConfirmation` marks the subscription accepted but never becomes a position record, while protocol errors retain the existing ProviderError taxonomy.
- Post-repair Singapore discovery again received binary `Blob` frames with `SubscriptionConfirmation=1` and `PositionReport` messages (`10` in one run; `8` in the integrated run). The selected real candidate was `PSA SHURI CS08`, IMO `9951604`, current MMSI `563185100`, callsign `9V8666`, flag `SGP`, GFW identity `imo:9951604`.
- Three production-default AIS Tracking runs remained `skipped/no_ais_position_observed`; a separate 30-second same-target probe received one real PositionReport. The final live gate is `changes_required/runtime_sampling_window_too_short`, not `verified_live`; no retained SQLite database was opened or written.
- Verification: AISStream provider tests `14/14`, AIS Runtime/Watchlist target tests `33/33`, typecheck, lint and build passed. Full suite: `383/384`; the only failure is the existing date-sensitive Shekou Feed test in `server/providers/feed.test.ts`, unrelated to this parser repair.

### V3 AIS Runtime Sampling Window Repair + Live Acceptance — 2026-08-31

- AISStream now separates the connection and observation timers. `SHIPPING_AIS_CONNECTION_TIMEOUT_MS` defaults to `5000` ms and `SHIPPING_AIS_OBSERVATION_WINDOW_MS` defaults to `30000` ms; the deprecated `timeoutMs` option remains a compatibility alias. `SHIPPING_AIS_INTERVAL_MINUTES` remains the Runtime cadence and was not changed (`15` minutes / `900000` ms).
- The formal isolated Real probe used the GFW Provider and fresh canonical identity `PSA SHURI CS08` (`imo:9951604`), current MMSI `563185100`, callsign `9V8666`, flag `SGP`; historical MMSIs were `563185100`, `565282252` and `376000000`. One real watchlist target was created with AIS enabled.
- Two formal AIS Runtime executions each opened the AISStream subscription but returned `skipped/no_ais_position_observed`, with `recordsRead=0` and `recordsWritten=0`. `provider_usage` recorded `request_count=2`, `success_count=0`, `failure_count=0`, `records_count=0`; first-run Provider Runtime remained `never_succeeded` with no success/source timestamps.
- The acceptance used only a fresh temporary SQLite database; the retained `.data/shipping-hot-v3.sqlite3` was not opened or written. The isolated database had `ais_positions=0` and `ais_latest_positions=0`; Repository/API reads returned no position and made no Provider calls. After restart, metadata and watchlist remained present, but no position existed and no GFW/AIS re-call occurred. The schema-discovered zero-Mock scan reported `actualMockRows.total=0`.
- Final AIS acceptance remains `coverage_pending` with canonical reason `active_target_not_observed_in_runtime_window`. The earlier independent binary-frame observation was not used as formal Runtime persistence evidence, and the sampling window was not enlarged.
- Verification: AIS provider, factory/env, Runtime, Registry, database, position API and Watchlist targets passed `58/58`; typecheck, lint and build passed. Full suite: `392/393`; the only failure remains the existing date-sensitive Shekou Feed test in `server/providers/feed.test.ts`, unrelated to this AIS-only repair.

### Implemented V3 P3B Voyage / ETA Intelligence Foundation — 2026-08-24

- Migration 008 extends the existing canonical `voyages` table and adds append-only `voyage_eta_history`; it does not create a second Vessel table or replace the existing Port Directory.
- `VoyageProvider` returns unified `VoyageRecord` values with vessel identity, canonical Port Directory UN/LOCODE origin/destination, voyage number, minimal status, Provider ETA/ETD, source and timestamps. The Mock adapter maps `Shekou` to `CNSHK` and `Manila` to `PHMNL`; no commercial or real adapter is registered.
- `VoyageRepository` writes the latest record plus an append-only ETA/ETD history row, reads latest/active voyage, enforces Real Mode lineage and validates both port identities. `VoyageSyncJob` uses `BackgroundRuntime` capability `voyage_sync`, reads watched canonical vessels, and persists `sync_runs`/`provider_runtime`.
- `GET /api/shipping/vessels/:id/voyage` and the Vessel detail Voyage panel are Repository/SQLite reads; no API request invokes a Provider. No AIS ETA prediction, speed-based calculation, map, route visualization, Feed, Calendar or Translation work was added.
- Verification at the historical P3B boundary: Provider/Port mapping, history, Repository/API read boundary, Runtime success/failure, registry boundary and native restart smoke were covered; real Voyage adapter coverage remains pending. The later activation slice does not add a Voyage adapter.

### P3B Voyage dual-model consistency repair — 2026-08-25

- `shared/voyage-normalizer.ts` is the single conversion boundary from `VoyageRecord` to legacy Shipping `Voyage`; `ShippingRepository.listVoyages()` now reads normalized `baseline_*`, `latest_*` and `delay_minutes` columns first, then merges them into the JSON record without trusting stale JSON values.
- `VoyageRepository.saveVoyages()` freezes baseline ETA/ETD on first observation, updates latest ETA/ETD on later observations, persists the normalized delay in both SQLite columns and JSON, and retains append-only ETA history plus timestamp protection.
- Regression coverage confirms first ETA `2026-09-01`, second ETA `2026-09-03`, baseline preservation, `delayMinutes=2880`, normalized JSON/columns, and equality between `readLatestVoyage()` and `ShippingRepository.listVoyages()` for the same vessel. `pnpm smoke:p3b-voyage` also passed after the repair.
- Verification: full suite 321/321, Voyage/Shipping/API targeted tests 19/19, typecheck, lint, build and P3B native persistence smoke passed. Feed Freshness files and behavior were not changed.

### Implemented V3 P3 Feed Freshness — 2026-08-25 (Batch 1)

- Migration 009 adds Feed `effective_at`, `expires_at`, `current_until`, `visibility` and append-only `feed_item_history` without changing migrations 001–008; migration 010 reclassifies v9 rows and synchronizes Feed columns, JSON data and history observations. Repository current queries enforce the persisted current window; history queries filter source/text before the maximum 500-row limit; source disappearance archives current rows without deleting audit history.
- Feed policy is explicit: ordinary items use a 7-day current window, operational/major items use 14 days, official items honor explicit expiry within the 14-day cap, absent dates follow the unknown path, and non-empty invalid/future/expired publication, effective or expiry dates enter quarantine/history-only. Provider failures retain only same-source stale last-known items and cannot create fresh Event/HOT evidence.
- `GET /api/shipping/feed` reads current Feed from SQLite; `GET /api/shipping/feed/history?q=&sourceId=&limit=` reads append-only Feed history with query/source filtering before the limit. Feed Events carry expiry, resolve when the Feed item expires/disappears, and expired/stale/quarantined Feed Events are excluded from HOT.
- Verification at the historical Batch 1 boundary: targeted Feed/policy/Repository/Event tests 76/76, full suite 321/321, typecheck, lint, build, `smoke:p3-feed` native process-A-write → process-B-read current/history persistence, v9→v10 reclassification coverage, Mock/Off Readiness schema 10 smoke and `git diff --check` passed. Source-isolated Feed Runtime and the Readiness Job-set update are recorded in the current activation section above.

### Closeout Repair — 2026-08-24 (lint, doc sync, P3B guards)

- Lint: the four pre-existing errors were fixed style-only with no behavior change — import order in `server/api/shipping/settings.post.ts`, a trailing comma in `shared/updated-sources.ts`, and JSX one-expression-per-line formatting in `src/routes/__root.tsx`. `pnpm lint` is now all green.
- Docs: `AGENTS.md` (project status + V3 plan source-of-truth entry), `README.md` / `README.zh-CN.md` / `README.ja-JP.md` (pinned Node `24.15.0` / ABI `137` toolchain and Shipping HOT status summary), `docs/architecture.md` (all-green lint statement, 294/294 suite, P3B guard boundary) and the V3 plan homepage (P3B baseline + Node toolchain + closeout-repair note) now match the implemented/verified state.
- P3B write guards (no schema/API change): `VoyageRepository.saveVoyages()` accepts optional `{ requestedVesselIds }`; records whose `vesselId` is outside the requested watchlist are rejected and counted (`rejectedVesselIds`). A record whose `lastUpdatedAt` is older than the stored row is skipped (`staleSkipped`) before any voyage upsert or ETA history insert. `VoyageSyncJob` passes its requested watchlist ids to the repository.
- Verification: targeted P3B tests 20/20 including the two new repository tests (non-requested `vesselId` rejection leaves prior rows intact; older timestamp cannot overwrite latest voyage/history) and the new job test (Provider records for un-watched vessels are not persisted); full `pnpm test --run` 294/294; typecheck, build, all four native SQLite smokes (P0/P2C/P3A/P3B) and `git diff --check` passed.
- Pending after this repair: Feed Auto Sync, Calendar Auto Sync, Translation, real Voyage adapter coverage and live AIS observation. The 2026-08-25 workspace audit found only the current worktree; the historical publish/baseline worktree and legacy database paths are no longer present. Active ignored local artifacts (`.env.local`, `.data/shipping-hot-v3.sqlite3`, `dist/`) and user content (`prototypes/`, `screenshots/`) remain retained and are not deleted by Closeout.

### Voyage Runtime sourceUpdatedAt Repair — 2026-08-24

- `VoyageRepository.saveVoyages()` now reports `acceptedIds` (records that passed both the requested-`vesselId` guard and the stale-timestamp guard). `VoyageSyncJob` computes runtime `sourceUpdatedAt` only from those accepted records, so rejected foreign-vessel records and stale observations can no longer inflate `provider_runtime.last_source_updated_at`.
- `BackgroundRuntime` no longer converts an absent `result.sourceUpdatedAt` to `null` before `RuntimeRepository.updateProviderRuntime`; an undefined value keeps the previous persisted timestamp, matching the repository's own merge rule. This also benefits AIS Tracking runs that accept no new positions.
- Verification: targeted voyage/runtime tests 24/24 including two new job tests (mixed batch yields the accepted record's timestamp in run result and persisted runtime; a run accepting nothing returns `sourceUpdatedAt: undefined` while the runtime keeps the previous timestamp and stays healthy). Earlier closeout counts are superseded by the 2026-08-25 Readiness Review gate, whose final full suite is 313/313.

## V3 Readiness Gate — 2026-08-25 Readiness Review repair

- Readiness now requires an initialized, running Background Runtime whose Job set exactly matches the approved `ais-tracking/ais_tracking` and `voyage-sync/voyage_sync` pair. Undefined runtime, failed bootstrap, empty/missing/duplicate/invalid/disabled Jobs and a stopped Runtime fail the gate.
- Node `24.15.0`, ABI `137`, pnpm `10.30.3` and better-sqlite3 `12.6.2` checks are produced by the shared `readV3ToolchainChecks()` contract used by both `GET /api/shipping/readiness` and `pnpm smoke:v3-readiness`; CLI observes actual `pnpm --version` and actual installed better-sqlite3 package metadata/native load, while HTTP marks missing pnpm user-agent as `skipped` and strict Readiness remains `ready=false`.
- `pnpm smoke:v3-readiness` now bootstraps and stops the local Runtime around the check. The gate still does not add a Provider, read a secret value, make a network request, or begin Feed, Calendar or Translation work. Existing Real/paid Provider overrides intentionally fail the local gate.
- Targeted verification: Readiness Review tests 17/17 passed; full test 313/313, typecheck, lint, build, native restart smokes, Mock/Off Readiness CLI, production Nitro HTTP smoke and `git diff --check` passed. No external Provider request was made.

### Approved / V2.2 Locally Verified; Live Pending

- Country Calendar: TH/ID/MY/PH/VN contracts, server-only Calendarific integration with conditional attribution, composed official/manual/mock boundaries, source-scoped coverage, conflict evidence, national/local scope evidence, date/scope-aware normalization and deduplicated national Event/HOT reminders; Calendarific is verified_live, while official live sync is still pending.

### Approved / V2.3 Locally Verified; Live Pending

- Shipping Information Feed: opt-in The Loadstar/The Maritime Executive RSS and Shekou official HTML adapters, explicit parser-pending/deferred/failed-live registry states, independent source failure handling, unknown publication semantics, Chinese classification, canonical/title dedupe and Feed → Event → HOT convergence.

### Approved / V2.4 Locally Verified; Live Pending

- Weather Intelligence: one 7-day Open-Meteo request with local 24-hour/72-hour/7-day windows and wave/swell directions, 30-minute server TTL, per-port failure isolation and last-known stale semantics, plus source-specific JMA sea-warning HTML, TMD public RSS and BMKG RSS adapters. Model weather and official alerts are independently selected and composed; official source status is no longer "all `live_pending`" — current code config: TMD and BMKG `enabled: true / verified_live`, JMA `enabled: false / live_pending` (corrected 2026-10-10); `public` enables only `verified_live` sources, while `experimental` is the explicit opt-in for pending adapters; model risk and official warning provenance remain separate.

### Approved / V2.5 Locally Verified; Live Pending

- AIS / Port Derived Intelligence: Watched AIS and Area AIS use separate Provider/session boundaries. `SHIPPING_AIS_AREA_PROVIDER=off` is the default rollback; `aisstream-area` subscribes only to small configured heuristic boxes for watched current-port identities and sends `FilterMessageTypes=["PositionReport"]` without `FiltersShipMMSI`. `sourceUpdatedAt` is copied only from a reliable AIS payload timestamp; `updatedAt` falls back to the latest local observation time only when no reliable source timestamp exists, and observation windows do not rewrite provenance. Metrics use five-minute bucket boundaries, do not increment within a bucket, reset on gaps/stale/insufficient/restart state, and use stationary-count plus ratio evidence so sample shrink cannot create a false rising trend. The session prunes observations at the 15-minute TTL and enforces a 5000-entry hard cap, while persisting only one bounded aggregate per port. Automatic reconnects use a finite budget: the initial connection is free, the default delay list permits four reconnect attempts, exhaustion stops background socket creation, a successful open resets the cycle, and a later explicit provider request starts a new cycle; `close()` cancels pending reconnects and clears retry state. Warning-only `ais_port_congestion_trend` still requires five distinct MMSIs and three consecutive rising buckets. A 60-second real Shekou Area probe opened one subscription but received 0 PositionReports, so Area remains `connection_verified / coverage_pending` and external observation is live pending.

## Real Provider Activation

Real Providers remain opt-in and require user-supplied configuration. Keys are never stored in this document.

| Area | Provider | Environment configuration |
|---|---|---|
| Vessel | AISStream | `SHIPPING_VESSEL_PROVIDER=aisstream` + `AISSTREAM_API_KEY` |
| Port | Portcast | `SHIPPING_PORT_PROVIDER=portcast` |
| Weather Model | Open-Meteo | `SHIPPING_WEATHER_PROVIDER=open-meteo` |
| Official Weather Alerts | TMD / BMKG verified; JMA pending | `SHIPPING_WEATHER_ALERT_PROVIDER=public` (only enabled/verified sources) or `experimental` (explicitly allows `live_pending`) |
| Feed | Public Feed | `SHIPPING_FEED_PROVIDER=public` |
| Calendar | Calendarific | `SHIPPING_CALENDAR_PROVIDER=calendarific` + `CALENDARIFIC_API_KEY` |
| AIS area | AISStream area PositionReport | `SHIPPING_AIS_AREA_PROVIDER=aisstream` + `AISSTREAM_API_KEY` (default `off`) |

Current TMD and BMKG are `enabled/liveStatus=verified_live`; JMA remains `disabled/live_pending`. `public` therefore runs only the two verified source Jobs, while `experimental` is the explicit pending-adapter opt-in.

## Mock Isolation Rule

Only explicit Mock mode may surface Mock data.

Real Provider modes:

- never fall back to Mock on missing configuration;
- never use Mock as last-known;
- preserve only same-provider successful historical data;
- first failure with no same-provider history returns no data / `never_succeeded`;
- unknown fields remain unknown rather than inheriting Mock values.
- Vessel watch configuration is passed to AIS as identity-only `VesselWatchTarget` records; Mock dynamic Vessel fields never enter AIS observation input.
- AIS `statusChangedAt` means the first continuously observed timestamp of the current navigation state from AIS, not a guaranteed real-world transition time.
- Historical Events whose provenance is incompatible with the current Provider modes remain in SQLite but are excluded from current operational Events and HOT; Provider switching never resolves them.
- AIS area metrics use `aisstream-area` provenance and never become Portcast `congestionLevel`, `waitingHours` or waiting-vessel facts; area-derived trend Events are warning-only and require fresh usable watched-port evidence.
- `ais_port_metrics` stores only current/last-known aggregate JSON; raw AIS messages, tracks and unbounded history are not persisted. Disabling area removes historical metrics/Events from the current operational view without deleting audit rows.

### Provider activation semantics

- AISStream missing key → `aisstream / never_succeeded`, `AISSTREAM_API_KEY missing`, vessel data `[]`.
- Calendarific missing key → `calendarific`, unknown Calendarific coverage with `CALENDARIFIC_API_KEY missing`, no Mock Calendar events.
- Calendar source activation mapping is verified: Mock → `mock-calendar`; Calendarific with key → `calendarific` + `official-holiday-source` + `manual-holiday`; Calendarific without key → `calendarific` only; Official → `official-holiday-source` + `manual-holiday`; Manual → `manual-holiday`. These are provenance IDs, not composite provider option keys, and current Calendar/Event/HOT reads use the configured set.
- Open-Meteo first failure → no model data; only prior `open-meteo-marine` records may be retained stale/failed.
- Portcast first failure → static port identity only; dynamic fields are unknown. A later failure may retain only prior `portcast-public` dynamic fields.
- Public Feed failure → only last-known records from enabled public source IDs may be retained; `mock-port-notice` is excluded.

The requested Provider mode is shown independently from runtime `sourceStatus` (`healthy`, `degraded`, `failed`, `disabled`, `never_succeeded`).

## Calendarific Final Operational Semantics Seal — 2026-08-18

- National/public/federal/bank holiday labels normalize to `type=public_holiday`, `isPublicHoliday=true`, `scope=national`. Local/regional/state/provincial/subdivision labels remain Calendar facts but use `scope=subdivision` when Calendarific supplies region evidence, otherwise `scope=unknown`.
- The targeted five-country payload probe found actual `states[].iso` codes and `locations` text in MY, plus local-scope records in PH. No subdivision code is fabricated: a single supplied ISO is stored as `subdivisionCode`, multiple supplied ISOs are preserved in `subdivisionCodes`, and names/location text remain `scopeLabel` evidence.
- Local and unknown-scope Calendar facts remain visible in the Calendar repository/API, but `isCalendarOperationallyRelevant()` excludes them from national Calendar Event/HOT generation. `government_special` keeps its existing immediate-announcement behavior. National Calendar IDs remain stable; only scoped facts receive scope identity suffixes.
- Unknown Calendarific type labels normalize to `type=commercial`, `scope=unknown`, `businessImpact=low`, `recognized=false`; the fact remains Calendar-visible but is non-operational and cannot create a Calendar Event/HOT. The live unsupported labels were `Season` in TH/ID/MY/VN and `Weekend` plus `Season` in PH.
- 2026 targeted probe reconciliation: raw `201` − invalid date `0` − missing name `0` → `201` normalized candidates; scope-aware dedupe retained `201` unique facts (`TH=36`, `ID=31`, `MY=67`, `PH=37`, `VN=30`), comprising `98` national + `44` subdivision + `59` unknown, with `25` unsupported-type records and `98` operationally eligible records. All `201` provider facts merged successfully. The old `198` direct / `189` operational and `48` local/unknown counts are superseded measurements from the pre-scope key and must not be used as the current invariant. Repository JSON scope round-trip is covered by tests; native better-sqlite3 runtime remains pending.
- Legacy unscoped Calendarific facts are removed from the current `calendar_events` set only when the same country/date/name/type is represented by an incoming scoped subdivision/unknown fact. The linked historical ShippingEvent remains in the Event audit repository, is excluded from the current operational view, and is not marked resolved. Legacy unscoped national, Official and Manual facts remain unaffected.
- The current reminder window contains `3` Calendarific Calendar → ShippingEvent → HOT samples: PH `2026-08-21` Ninoy Aquino Day, ID `2026-08-25` Maulid Nabi Muhammad and MY `2026-08-25` The Prophet Muhammad's Birthday. All are `scope=national`; current subdivision, unknown-scope and unsupported reminder counts are `0`. The prior four-reminder sample cannot be reconstructed exactly from the stored aggregate evidence.
- The five countries remain `coverageStatus=partial`; this closeout does not claim complete national-calendar coverage. AISStream remains `connection_verified / pending_observation`, JMA/TMD/BMKG remain `live_pending`, and V2.5 local implementation is complete with external area observation pending.

## Calendar Sync Persisted Baseline Seal — 2026-08-19

- `syncCalendarEvents()` now calls `readStoredSnapshot()` after `initialize()` and uses that snapshot for existing Calendar facts, coverage, settings, entities, FeedItems and previous ShippingEvents.
- When Repository is available, persisted state wins. Legacy Calendarific local migration can therefore discover the persisted unscoped row after a process-like restart, execute `removedIds` deletion, persist the new scoped row, and retain the linked historical ShippingEvent without resolving it.
- Historical V2 behavior: `fallbackSnapshot` was the Repository-unavailable memory fallback and was not authoritative when persisted state existed. V3 P0 supersedes this path with an explicit unavailable status and no mutable memory replacement.
- Restart-style V2 tests remain historical evidence for legacy Calendar reconciliation; the current P1B native restart smoke verifies process-A write → close → process-B read through SQLite. The architecture's abnormal-exit variant remains pending. Real Mode no longer permits `mock-schedule` as an operational source.

## Calendar Sync Operational Source Isolation Seal — 2026-08-19

- Repository rows remain historical facts and are not deleted merely because Provider mode changes. Calendar sync filters Vessel, Port, Voyage and Feed inputs through the existing `OperationalSourceContext` before Event detection.
- The same context now checks Provider mode, active registry source IDs and P1B lineage/evidence: current real sources may produce current evidence, inactive Mock sources cannot, and `mock-schedule` is excluded in Real Mode.
- Persisted historical Mock Events remain in the audit repository, but are excluded from current reconciliation/HOT and are not re-upserted or falsely resolved.

### Local runtime smoke — 2026-08-18

- Default all-Mock request: `/api/shipping` returned HTTP 200 with Mock vessels/calendar/HOT present.
- AIS requested with an empty key and all other sources Mock: `/api/shipping` returned HTTP 200, `provider.vessel=aisstream`, `providerFreshness.vessel.sourceStatus=never_succeeded`, `vessels=[]`, and no `mock-vessel` Event/HOT.
- Calendarific requested with an empty key: `/api/shipping` and Calendar sync returned HTTP 200, five `calendarific / unknown / CALENDARIFIC_API_KEY missing` coverage rows, zero Calendar events and zero `mock-calendar` Event/HOT.
- Open-Meteo and Portcast forced-failure semantics remain covered by the no-network Provider tests; no new external Provider smoke was started in this closeout.

### Approved but Deferred

- Deployment and Port/Schedule real Providers remain deferred. SQLite migration SQL is offline-verified; native persistence remains pending until the bundled module is rebuilt or run under a compatible Node toolchain.

### Implemented Local Mock Scope

- Local-first single-user Shipping HOT architecture.
- Separate Information Feed from Operational Data through Event/HOT convergence.
- Vessel/Port/Voyage/Event/Settings model, isolated Provider interfaces, Mock adapters, approved V1 real adapters and deterministic Event Engine.

### Deprecated / Rejected

- None recorded. Do not infer deletion approval from the proposal's `REMOVE` section.

## Historical Real Provider Probe — 2026-08-17 (before the current live-path fixes)

The requested one-shot mode configuration was applied to the local App without writing secrets:

`vessel=aisstream`, `port=portcast`, `weather=open-meteo`, `weatherAlerts=public`, `feed=public`, `calendar=calendarific`; Schedule remains Mock by approved scope.

Required secrets were absent from the process environment and no `.env` file was present: `AISSTREAM_API_KEY` and `CALENDARIFIC_API_KEY`. No placeholder or fabricated secret was used.

| Module | Source | Requested | Live result | Data count | Freshness / status | Notes |
|---|---|---:|---|---:|---|---|
| AISStream | AISStream | yes | not requested; key absent | 0 vessels | `never_succeeded` | Connection/PositionReport observation pending; no Mock fallback |
| Portcast | Shekou | yes | verified | 1/1 | healthy, fresh | public page, medium, 62.88h; source date 2026-08-16 |
| Portcast | Yantian | yes | verified | 1/1 | healthy, fresh | public page, medium, 32.40h; source date 2026-08-16 |
| Portcast | Nansha | yes | verified | 1/1 | healthy, fresh | public page, medium, 26.88h; source date 2026-02-16 |
| Portcast | Laem Chabang | yes | verified | 1/1 | healthy, fresh | public page, low, 4.56h; source date 2026-08-16 |
| Portcast | Port Klang | yes | verified | 1/1 | healthy, fresh | public page, low, 3.84h; source date 2026-08-16 |
| Portcast | Manila | yes | verified | 1/1 | healthy, fresh | public page, medium, 27.60h; source date 2026-08-16 |
| Portcast | Jakarta | yes | verified | 1/1 | healthy, fresh | public page, low, 7.44h; long-tail=true; source date 2026-08-16 |
| Portcast | Ho Chi Minh | yes | verified | 1/1 | healthy, fresh | public page, low, 1.92h; source date 2026-02-16 |
| Open-Meteo | 8 focus ports | yes | 8/8 HTTP + parser responses | 8 responses / 6 risk FeedItems | healthy, fresh | 16 requests total; each port uses one Marine + one Forecast request; emitted items contain `h24/h72/d7`; Port Klang/Jakarta were below risk emission threshold |
| Shipping Feed | The Loadstar | yes | verified | 10 | parser success | HTTP 200 RSS; latest publishedAt 2026-08-16T23:01:39Z; publication times known |
| Shipping Feed | Maritime Executive | yes | failed | 0 | `failed_live` | direct HTTPS fetch failed; no fabricated item or Mock fallback |
| Shipping Feed | Shekou Official | yes | partial | 14 | parser success, publication unknown | HTTP 200 HTML; all 14 items had unknown publication time and therefore cannot create Event/HOT |
| Calendarific | TH/ID/MY/PH/VN | yes | not requested; key absent | 0 | `live_pending` | requested mode remained `calendarific`; no Mock Calendar records |
| Official Alerts | JMA | independent probe | partial | 0 | `live_pending` | HTTP 200 HTML, current parser produced no alerts |
| Official Alerts | TMD | independent probe | failed parser | 0 | `live_pending` | HTTP 200 XML endpoint, payload had an RSS root while the registry still expected CAP |
| Official Alerts | BMKG | independent probe | partial | 6 | `live_pending` | HTTP 200 XML/RSS and 6 parsed items; registry remains disabled/live_pending |

No `live_pending` source was upgraded to `verified_live`; the live results above do not yet satisfy every registry upgrade criterion. Public mode therefore still activates no Official Alert source by default.

## Historical Live-Path Fix Status — 2026-08-18

The corrected public re-probe completed successfully and is kept separate from the historical 2026-08-17 probe. Portcast and Open-Meteo used direct public endpoints; Shekou used the corrected `/ywgg/` page; no proxy, mirror or credential was used.

| Area | Current contract / last evidence | Status |
|---|---|---|
| Portcast | HCM mapping is `https://www.portcast.io/port-congestion/ho-chi-minh`; source-age threshold is 14 days; missing source date is `source_update_time_unknown`; stale pages retain real Portcast values but cannot create Port Events/HOT. Corrected probe: 8/8 HTTP+parser, 7 `verified_live_fresh`, 1 `verified_live_stale` (Nansha, source date 2026-02-16); HCM 200, source date 2026-08-16, fresh. | verified_live_fresh / verified_live_stale |
| Open-Meteo | Corrected probe: 16 requests for 8 ports, 8/8 HTTP+parser; 6 risk FeedItems emitted, Port Klang/Jakarta below risk threshold; `updatedAt` is forecast valid time, `sourceUpdatedAt` undefined, `fetchedAt` is later local completion time; all emitted items contain h24/h72/d7. | verified_live |
| Shekou Official Feed | Corrected probe: `/ywgg/` HTTP 200, 5 parsed items, every canonical path is `/ywgg/`, zero `/gsxw/` items; latest page item has unknown publication time, so it does not create Event/HOT. | verified_live_parser |
| The Loadstar / Maritime Executive | Corrected probe: Loadstar HTTP/parser success with 10 items; Maritime Executive direct fetch failed (`fetch failed`) and provider returned 0 without Mock fallback. | Loadstar `verified_live`; Maritime `failed_live` |
| AISStream | The verified WebSocket session received no PositionReport within 120 seconds; no observation evidence was claimed. | `connection_verified / pending_observation` |
| Calendarific | Five-country HTTP/parser probe succeeded; all country coverage remains partial and no Mock Calendar source entered the requested real-mode view. | `verified_live / partial` |
| Official alerts | JMA/TMD/BMKG remain registry-disabled pending independent probes and full live criteria; TMD's public endpoint format was corrected from CAP to RSS without upgrading its live status. | `live_pending` |

Current implementation matrix: Portcast supports fresh / stale / failed / no-public states and re-evaluates source age on every read, including cache hits; Open-Meteo keeps model forecast evidence without fabricating a source update time and records completion-time `fetchedAt`; Shekou Feed is official operational notices only; AIS area remains explicit off by default and locally verified with a connection-only external probe that received no valid observation. Real Mode now has no Mock operational source; Schedule is unavailable until a real entitlement is added.

## Historical Credential-Gated Verification — 2026-08-18

This historical pass checked the credential-gated and public-source paths directly while credentials were absent. No secret value was printed, stored or written to documentation. Its Calendarific `pending_credentials` result is superseded by the later verified-live probe below; the AISStream no-observation result remains current.

| Area | Requested mode / source | Direct result | Current status | Decision |
|---|---|---|---|---|
| AISStream | `aisstream` | `AISSTREAM_API_KEY: missing`; no WebSocket request; no-data path returned `Error: AISSTREAM_API_KEY missing` and no Mock vessel | `pending_credentials` / `never_succeeded` | Keep requested real mode; do not fall back to Mock |
| Calendarific | `calendarific` | Historical no-key run: no external request; five-country result had zero events and `unknown` coverage | historical `pending_credentials` | Keep requested real mode; do not seed Mock Calendar events; superseded by the later verified-live probe |
| JMA | `https://www.jma.go.jp/bosai/seawarning/` | HTTP 200 `text/html`; current source-specific parser recognized the page and returned 0 alerts; no fabricated warning | `live_pending` | Valid empty observation, but no positive sample to verify timestamps/area/severity/expiry; remain disabled |
| TMD | `https://www.tmd.go.th/en/api/xml/CAP` | HTTP 200 `text/xml`; payload root is RSS; after the minimal registry correction from `cap` to `rss`, parser returned 7 items; port association is empty unless the alert text/area names a known port, and the RSS index does not provide verified expiry fields | `live_pending` | Keep disabled until full warning-field and lifecycle criteria are verified |
| BMKG | `https://www.bmkg.go.id/alerts/nowcast/en` | HTTP 200 `application/xml`; RSS parser returned 2 items; port association is empty unless the alert text/area names a known port, and no verified expiry field was present in the index response | `live_pending` | Keep disabled until full warning-field and lifecycle criteria are verified |
| Maritime Executive | `https://maritime-executive.com/rss` | DNS resolved A/AAAA records, but TCP 443 timed out and direct HTTPS fetch failed; no RSS/XML response was received | `failed_live` | Retain the source as disabled `failed_live`; it is excluded from active public fetch scheduling and does not affect Loadstar or Shekou |

The previous no-network all-real mode smoke requested `vessel=aisstream`, `port=portcast`, `weather=open-meteo`, `weatherAlerts=public`, `feed=public`, `calendar=calendarific`, with `schedule=mock`. After this closeout, active source IDs contain `aisstream`, `calendarific`, `portcast-public`, `open-meteo-marine`, `the-loadstar`, `shekou-official` and `mock-schedule`; `maritime-executive`, `mock-vessel`, `mock-port`, `mock-weather`, `mock-port-notice` and `mock-calendar` are absent. No official alert source is active in `public` mode because JMA/TMD/BMKG remain unverified.

No source was upgraded to `verified_live` in this pass. V2.2 remains `implemented / locally verified / live pending`; V2.3 remains live-verified for Loadstar + Shekou with Maritime Executive `failed_live`; V2.4 model weather remains live-verified while official alerts remain `live_pending`. V2.5 had not started at this historical checkpoint.

## Final Alert Lifecycle + Feed Timeout Closeout — 2026-08-18

- `warning_missing_from_current_index` now means lifecycle unknown: the item remains warning/critical history with official timestamps and provenance, but becomes `eventEligibility=false`, `hotReason=undefined`, `weather.alertState=unknown`, `stale=true` and `sourceStatus=degraded`; it cannot enter new Event/HOT output.
- Public Feed applies a 10-second timeout independently to each active source's fetch, response body and parser. One source timeout returns its own stale/failed last-known records without delaying successful Loadstar/Shekou results.
- Weather alert aliases now map `Chonburi`/`Chon Buri` to Laem Chabang and `Tanjung Priok`/`North Jakarta` to Jakarta; registry-wide default port association remains disabled.
- JMA strict validation no longer accepts `#contents table`; it requires the JMA `#seawarning-container`/warning structure or an explicit empty marker.
- Regression coverage is now 181/181. Mock Isolation, Portcast/Open-Meteo trust semantics, Schedule and the then-not-started V2.5 scope remained unchanged at this historical checkpoint.

## Final Trust Boundary Seal — 2026-08-18

- Direct FeedItem → HOT now requires `sourceStatus=healthy` and `stale=false` in addition to severity, publication-time and event-eligibility checks; stale/failed/degraded FeedItems cannot bypass Event/HOT freshness through the direct Feed path. Existing active Event → HOT behavior is unchanged.
- Public Feed retains a 10-second per-source deadline over fetch, response body and parser, and calls `AbortController.abort()` when the deadline expires so the underlying HTTP fetch receives cancellation. Timed-out sources keep only their own stale/failed last-known items; without previous data they return no placeholder item.
- Official Weather Alert port association is alert-evidence-only: `WeatherAlertSource` no longer exposes `relatedPortIds`, and parser logic ignores any runtime-injected provider-wide default. Matching uses alert title/summary/area, canonical port names/UNLOCODEs and the verified aliases only.
- Regression coverage is now 184/184. Mock Isolation, Portcast/Open-Meteo trust semantics, Schedule and the then-not-started V2.5 scope remained unchanged at this historical checkpoint.

## AISStream + Calendarific Live Verification — 2026-08-18

### Credentials

- AISSTREAM_API_KEY: present in local .env.local; value was never printed, persisted to docs, or included in a request log.
- CALENDARIFIC_API_KEY: present in local .env.local; value was never printed, persisted to docs, or included in a request log.
- .env.local is ignored and untracked; git diff, git status, and generated/API outputs contained no secret values.

### AISStream

- Watched targets: 2; valid watched MMSI: 2; subscription filter contained only those 2 MMSIs and PositionReport.
- Provider observation window: 120 seconds; provider returned AISStream request timed out; normalized PositionReports: 0; matched MMSIs: 0.
- Wire-level check: WebSocket opened=true for the full 120-second window; no explicit WebSocket error or server close was observed. The subscription was sent with the current MMSI filter, but no PositionReport arrived, so this is connection_verified / pending_observation, not verified_live.
- No real AIS Event/HOT sample was claimed. Existing AIS normalization, Mock-field isolation, same-source statusChangedAt continuity and Event/HOT rules remain covered by the local suite; the no-observation live run did not provide a new status transition sample.
- Current all-real API freshness is vessel=never_succeeded with no vessels, and no mock-vessel entered current Vessel/Event/HOT output.

### Calendarific

- Historical pre-scope count: TH 200 / 36, ID 200 / 31, MY 200 / 64, PH 200 / 37, VN 200 / 30; total 198 normalized events before operational composition. That count used a key without local scope and is superseded.
- All five responses were legal JSON and parser-successful. Each country had eventSourceStatus=healthy, coverageStatus=partial, sourceId=calendarific, and valid country/date fields. The API did not declare complete coverage, so no country was upgraded to complete.
- The scope closeout probe found actual `locations` and `states[].iso` evidence in local records. The normalizer now maps national/public/federal/bank labels to `public_holiday + national`, local labels to `subdivision`/`unknown`, and deduplicates by country/date/name/type/scope. Same-day same-name facts from different subdivisions remain separate. Regression tests cover exact duplicates, type-normalization collisions, date stability and subdivision-aware dedupe.
- The current CalendarEvent contract has no localName field, and the sampled Calendarific payloads did not provide a local-name field; no localName value was fabricated.
- The targeted current-year scope probe reconciled 201 raw → 201 normalized unique → 201 provider/merge facts (`MY=67`, local/unknown scope=48); `calendarSourceIds` remains source-accurate and mock-calendar remains excluded in Calendarific mode. The earlier 189 persisted/read-back result belongs to the pre-scope reconciliation and is not a current count. Repository scope JSON round-trip is covered; the native-persistence wording in this historical 2026-08-19 entry is superseded by the V3 P0 seal below.
- Current-year reminder window produced 3 Calendar → ShippingEvent → HOT samples, all fresh and provenance.sourceId=calendarific, all `scope=national`. The prior four-reminder sample cannot be reconstructed exactly; no national/local/unknown/unsupported breakdown is inferred for it. Native SQLite verification is recorded in the V3 P0 seal below.
- Final Calendarific status: verified_live with per-country partial coverage; it is not an assertion of complete national-calendar coverage.

### All-real requested-mode smoke

- Requested modes: aisstream, portcast, open-meteo, public alerts, public Feed, calendarific; Schedule remained Mock.
- /, /vessels, /ports, /voyages, /feed, /calendar, /events, /settings and /api/shipping returned HTTP 200.
- API provider modes matched the request. Portcast returned configured real data with current source_stale freshness for old public page dates; Open-Meteo and public Feed were healthy; public JMA/TMD/BMKG remained inactive/live_pending and were not requested; Calendarific attribution was present.
- Across the current snapshot there were no mock-vessel, mock-port, mock-weather, mock-port-notice or mock-calendar records. mock-schedule remained the only Mock source.

- Regression coverage after the Calendarific final operational-semantics closeout: recorded after the full verification gate below.

## Official Alert Trust + Feed Failure Isolation Closeout — 2026-08-18

- TMD/BMKG no longer receive registry-wide default `relatedPortIds`; known port association is derived only from explicit alert title/summary/area text.
- A warning disappearing from a TMD/BMKG/JMA result is not treated as official resolution unless the retained item contains a reliable expiry timestamp that has passed. Otherwise it remains visible as stale/degraded with `warning_missing_from_current_index`, so it cannot create fresh Event/HOT evidence or be falsely marked expired.
- JMA strict empty-result validation requires a JMA-specific structure (`#seawarning-container` or `.jma-information-list`) or an explicit empty marker; a generic `<main>` or ordinary `#contents table` no longer qualifies.
- Maritime Executive remains retained as `failed_live` but is disabled and excluded from the active Public Feed source set, preventing known TCP/HTTPS failure from delaying Loadstar/Shekou.
- Regression coverage increased the local suite to 178/178. No Mock Isolation, Portcast trust, Open-Meteo trust, Schedule or the then-not-started V2.5 scope was changed at this historical checkpoint.

## 6. Known Inconsistencies

| Source of truth | Conflicting surface | Impact | Action |
|---|---|---|---|
| NewsNow foundation and Shipping HOT implementation coexist | Legacy NewsNow routes and Source modules remain | A reader could mistake retained legacy capability for the new core | Keep legacy paths; Shipping HOT is the local product surface |
| Native `better-sqlite3` build | Fixed Node 24.15.0 / ABI 137 prebuilt is installed and loaded | Native read/write and process restart persistence smoke passed | Preserve the fixed Node 24 toolchain |
| `nitro.config.ts` selects SQLite connector | P0 explicitly sets `.data/shipping-hot-v3.sqlite3` | Side-by-side V3 path is known and verified by the native smoke | Do not reuse the prior `.data/db.sqlite3` without a new migration decision |
| Remote CI evidence is absent | `gh run list --repo rallsix66/Shipping-HOT` returned no workflow runs | GitHub-side test/build status cannot be claimed from this checkout | Report local verification separately; do not infer remote CI success |

## 7. Current Risks

| Priority | Risk | Evidence | Recommended action |
|---|---|---|---|
| P1 | External Provider runtime access is environment-dependent | AISStream needs a server-side key; Open-Meteo access is external; both have offline adapter tests | Keep Mock as the default; explicit real modes show no-data until fresh evidence is available |
| P1 | Legacy NewsNow Source failures use a different contract | `server/api/s/index.ts`, `shared/types.ts` | Keep legacy path; Shipping HOT DTOs use freshness/sourceStatus/error fields |
| P2 | OAuth/cloud deployment dependencies may be unnecessary locally | `server/api/oauth/**`, `nitro.config.ts`, Docker files | Dependency analysis before removal |
| P2 | Native addon/toolchain must remain pinned | `package.json` engines and `.nvmrc` pin Node `24.15.0`; official ABI 137 prebuilt is verified | Keep Node/pnpm/native versions aligned during future dependency updates |

## 8. Current Work and Blockers

- **Current round**（**已于 2026-09-15 结束并合并：PR #1 `9688694` + 后续性能维护 PR #2 `efe170f`，两条 final CI 均绿；下文为该轮的状态快照，merge/CI 的最终实测事实见文末**）: `Standalone & Content Completion (S0–S8)` on draft branch `codex/shipping-hot-standalone-first-pass` / draft PR #1. S4, S5, S6 and S7 are appended as dated sections at the end of this file (`S4 = BLOCKED` on A4-08; `S5 core implementation = COMPLETE` after **two** independent reviews found and the implementation fixed 13 classes of real defect, `S5 = FROZEN` with stage conclusion `BLOCKED` on A5-03/A5-08; **`S6 = DEFERRED / NOT_REQUIRED_FOR_CURRENT_SCOPE`** after the 2026-09-14 business-scope adjustment — the forwarder books space, plans the vessel and picks the carrier, so Shipping HOT starts from the vessel name the forwarder provides; **`S7 = PASS / FROZEN`**（2026-09-14 验收，2026-09-15 closeout 封口）— clean local integrated acceptance on an isolated database with production build/browser flows: S7 itself found and fixed two real defects (unreachable `/vessels/$id`-style detail routes and a 500 instead of a coded fail-closed vessel search in Real Mode); the 2026-09-15 closeout's independent read-only review then reported 6 further real defects limited to the acceptance scripts/seed (no product code changed), all repaired and re-reviewed `CLOSED`, with the harness now at `147 checks / 0 FAIL` (Flow A 40 / B 22 / C 27) and the full Vitest gate carrying one **pre-existing, S7-unrelated** date-boundary failure recorded in the S7 closeout section). S8 final merge preparation is `PREPARED / WAITING_FOR_MERGE_AUTHORIZATION` (2026-09-15: the single `Shipping HOT checks` workflow now adds a Windows `e2e-windows` job that replays `pnpm test:e2e:s7`, its trigger is still `push` to `main` only, stage push added 0 CI, and PR #1 moved DRAFT → READY FOR REVIEW); merge, the final main CI run, deployment and live verification are **not yet authorized** and stay `NOT_RUN`. The V3 paragraphs below are the historical V3 seal and do not describe the current round.
- Current status: `V3 — FINAL SEALED`. P0–P3 foundations and P7-A through P7-G are complete; GFW Search/canonical identity, continuous AIS PositionReport, AIS Area, Portcast public-page, Open-Meteo, TMD/BMKG Weather Alerts, VesselAPI Voyage Provider path and DeepSeek Translation Runtime retain their accepted live boundaries. Feed lifecycle reads use the persisted SQLite projection; at the V3 seal Translation was optional Feed title/summary enrichment, with placeholder reliability and mode decoupling sealed (S5 later extended translation to full article bodies under the active plan — see the S5 section at the end of this file). Voyage focus-port coverage, Calendar completeness, selected weather-alert geography and public-source coverage remain explicit partial boundaries, while final Event/HOT, full-system Real Mode, UI, restart and zero-Mock acceptance passed.
- The dated entries below are historical closeout records and do not override the current status above.
- 2026-08-14 frontend redesign round (completed): all seven pages plus navigation rebuilt with the aurora glass/bento design system — `src/components/shipping/aurora.tsx` (CSS gradient-blob background + grid/noise/vignette), `src/components/shipping/ui.tsx` (Reveal, SpotlightCard, AnimatedNumber, Segmented, Marquee, ProviderChip, StatusDot, EmptyState), rewritten `app.tsx` (floating glass nav with layoutId active pill, route transitions, dark-first theme toggle, restyled badges/StatCard/VoyageCard/EventCard/FeedCard) and `pages.tsx` (bento hero dashboard, segmented filters, congestion gauges, staggered reveals). Data flow, API calls and routes are unchanged; no new dependencies. A follow-up smoothness pass removed per-frame GPU hotspots (blob `filter: blur(90px)`, dark-mode `mix-blend-mode: screen`, per-card `backdrop-filter`) in favor of pre-feathered gradients and opaque frosted fills; only the sticky nav keeps a reduced backdrop blur. An adversarial review round then fixed: watch/save busy-state reset via try/finally, `MotionConfig reducedMotion="user"` for JS animations, route-transition remount removal (hero-only entrance), dark-mode secondary-text contrast tier bump, settings save error state machine, `freshness=unknown` status label, mobile nav active-pill scrollIntoView, anti-FOUC theme script in `index.html`, react-refresh warnings eliminated by splitting `format.ts`/`data.ts`, and a `test/ui-smoke.test.ts` renderToString guard (86/86 tests). Verification: `pnpm typecheck` passed, eslint on changed files 0 errors / 0 warnings, full test suite passed (86/86), `pnpm build` passed.
- 2026-08-15 frontend console-layout round (completed, locally verified): user-approved plan A (指挥台化) implemented — `app.tsx` left collapsible sidebar (localStorage memory) + global status topbar (活跃 HOT / 最后刷新 / 数据源混合度) + mobile bottom tab; `pages.tsx` dashboard HOT-first with stat strip, vessels/ports (inline congestion gauge)/voyages (delay column) as dense tables, feed (filter panel + source counts) and events (status × severity combined filters) as timelines, vessel/port/voyage details as two columns with related events/weather/voyages, calendar as left filter panel + 3-column cards; `globals.css` gained the console layout system and dropped the legacy glass-nav/hero-sheen/spotlight/detail-grid styles; `ui.tsx` no longer exports unused SpotlightCard/SectionHeading; `format.ts` added voyage status labels; brand logo background changed to sky blue `#0ea5e9` (`public/shipping-hot-icon.svg` and sidebar glow); standalone comparison prototypes live under `prototypes/` (offline HTML, outside the build). Data flow, API calls, routes, database and dependencies are unchanged. The current tree passes `pnpm typecheck`, targeted eslint and `pnpm test --run` after this closeout batch; `pnpm build` also passed (client + PWA + Nitro, `shared/updated-sources.ts` unchanged). Neat Freak skill instructions were loaded; its Bash-only inventory script remains pending because Bash is unavailable in this Windows environment, while the required manual equivalent audit found no secrets/database artifacts. The `.baseline-typecheck-fdf3191/` and matching temporary baseline worktree named at that historical checkpoint are absent from the 2026-08-25 inventory; `prototypes/` remains user/other-agent content.
- 2026-08-15 sidebar rail follow-up (completed, verified): fixed the collapsed-sidebar header overflow (the collapse button was clipped half behind the logo) by moving the expand control to the sidebar footer and centering the logo / nav icons / provider dots in the 76px rail; the same fix is mirrored in `prototypes/`. The obsolete `.baseline-typecheck-fdf3191/` checkout metadata and matching temporary baseline worktree were reported as cleanup candidates at that historical checkpoint; the 2026-08-25 inventory found neither, and no current cleanup action was required. Verification: typecheck passed, eslint on changed file 0/0, tests 136/136, build passed.
- 2026-08-17 Mock Isolation Final Fix (completed, locally verified; live pending): requested real modes no longer switch to Mock when AISStream or Calendarific configuration is missing; Store fallback reads are source-filtered for Vessel, Port, Weather, Calendar and Feed; Open-Meteo first failure excludes `mock-weather`; Portcast outputs only public dynamic fields and leaves missing fields unknown; Portcast first failure retains static identity only; public Feed excludes `mock-port-notice`; the top Provider summary includes official weather alerts and all-Mock detection includes Calendar. Added Provider, Store-boundary, Event Engine and UI-format tests. Verification: 146/146 tests, typecheck, targeted eslint, build and runtime matrix passed; live external calls remain pending.
- 2026-08-17 Shipping HOT Final Mock Isolation — AIS + Event Boundary (completed, locally verified; live pending): AIS now receives identity-only Watch Targets plus same-source AIS last-known observations; successful PositionReports emit only AIS-proven fields, same-source `statusChangedAt` continuity, identity-only/degraded results for missing MMSI or missed first observations, and source-aware Vessel merges. `status_changed_at` is nullable with an idempotent old-schema rebuild. Source-scoped Event identities let Mock/AIS histories coexist; current operational Event/HOT reads use Provider mode plus active registry source IDs, while SQLite retains incompatible historical Events and source switching does not resolve them. Empty real-mode seed snapshots therefore contain no Mock active Events/HOT. Verification: 161/161 tests passed; final typecheck, targeted lint, build, no-network runtime smoke, SQLite migration smoke and Neat Freak Closeout are recorded below; native SQLite and live external calls remain pending.
- 2026-08-17 Shipping HOT Calendar Operational Source ID Final Fix (completed, locally verified; live pending): Calendar configuration now returns actual provenance `calendarSourceIds` instead of composition option keys; Calendarific with a key activates `calendarific` + `official-holiday-source` + `manual-holiday`, missing-key Calendarific activates only `calendarific`, Official activates Official + Manual, and Manual activates Manual. Store Calendar reads and Calendar → Event → HOT operational filtering use the configured IDs, so retained incompatible Calendar history cannot surface in the current view. Verification: 165/165 tests, typecheck, targeted lint, build, offline provider/context/Store smoke, `git diff --check` and documentation closeout passed; full lint retains the four pre-existing errors, native SQLite and live external calls remain pending.
- 2026-08-18 Real Provider Trust Closeout (completed, corrected public re-probe verified): Portcast cache hits re-evaluate source age without refetching or changing the last real `fetchedAt`; Open-Meteo records each port's `fetchedAt` after both responses and JSON parsing; Shekou `/ywgg/` was re-probed with 5 `/ywgg/` items and zero `/gsxw/` leakage. Corrected public results: Portcast 8/8 (7 fresh, Nansha stale), Open-Meteo 8/8, Loadstar 10, Maritime Executive failed, Shekou parser verified. The local suite is 173/173.
- 2026-08-18 Historical Credential-Gated Verification (superseded for Calendarific): direct JMA/TMD/BMKG probes recorded HTTP/parser/timestamp/area/severity evidence; TMD's public endpoint was corrected from registry `cap` to `rss` and its regression fixture passed, while all three official sources remained `live_pending` at that historical checkpoint (superseded: current config is TMD/BMKG `verified_live`, JMA `live_pending`); Maritime Executive DNS resolved but TCP 443 timed out and remains `failed_live`; the historical AISStream and Calendarific no-key results were `pending_credentials`. The later Calendarific probe upgraded Calendarific to `verified_live / partial`; AISStream remains `connection_verified / pending_observation`. The preceding local suite was 174/174; V2.5 was not started at that historical checkpoint.
- 2026-08-18 Official Alert Trust + Feed Failure Isolation Closeout: TMD/BMKG associations are text-derived only; warning disappearance without reliable expiry preserves stale/degraded last-known evidence; JMA generic `<main>` no longer counts as a valid empty structure; Maritime Executive is disabled as `failed_live` and excluded from active public scheduling. Current suite: 178/178; front-end dirty lane remains user-owned and untouched.
- 2026-08-18 Final Alert Lifecycle + Feed Timeout Closeout: missing-index warnings are lifecycle-unknown and excluded from Event/HOT eligibility; active Public Feed sources have independent 10-second fetch/body/parser timeouts; Chonburi/Chon Buri and Tanjung Priok/North Jakarta aliases map to canonical focus ports; JMA requires its sea-warning mount or explicit empty marker. Current suite: 181/181.
- 2026-08-18 AISStream + Calendarific Live Verification (pre-scope baseline): AISStream WebSocket opened for a 120-second watched-MMSI subscription but received no PositionReport, so status is connection_verified / pending_observation; Calendarific TH/ID/MY/PH/VN each returned HTTP 200 and valid JSON, normalized 198 direct events with partial coverage, and the old operational sync read back 189 Calendarific events and produced 4 reminder Event/HOT samples. Calendarific is verified_live; no Mock source entered the all-real operational view; suite was 186/186. The later scope-aware reconciliation supersedes the Calendar counts, while the AIS observation status remains current.
  - Historical blockers at this 2026-08-19 checkpoint included the Node 24 native ABI mismatch and a production subroute package-import issue; V3 P0 and the later production Readiness smoke have since resolved those local blockers. Current deferred gates are AISStream `connection_verified / pending_observation`, official-alert criteria, partial Calendarific coverage, live AIS observation and real Voyage adapter coverage. GitHub CLI authentication and repository metadata are currently verified; `gh run list` returned no workflow runs (`no remote CI evidence`).
- Verification at this historical checkpoint retained the prior lint findings; the current 2026-08-25 `pnpm lint` is all green.
- V2 status: `V2.0 sealed`; `V2.1 implemented`; `V2.2 implemented / locally verified / live pending`; `V2.3 implemented / locally verified / live pending`; `V2.4 implemented / locally verified / live pending`; `V2.5 implemented / locally verified / live pending`. Live external Provider calls remain optional; explicit Mock mode remains the default and real modes do not fall back to it.
- Neat Freak Closeout at this historical checkpoint: manual equivalent completed against the loaded skill (rules, Markdown surfaces, stale claims, secrets, local database, residue and Git/worktree state); the official Bash inventory script was pending/unavailable because Bash was not installed. The then-reported cleanup candidates are superseded by the 2026-08-25 workspace matrix; no current cleanup action was performed.
- 2026-08-19 V2.5 Phase 1 Closeout: separate Watched/Area AIS boundaries, explicit-off area mode, heuristic watched-port boxes, PositionReport-only subscription without `FiltersShipMMSI`, 15-minute observation TTL, latest-per-MMSI aggregate, `ais_port_metrics` aggregate-only persistence, source-scoped Event/HOT filtering, warning-only three-window rising trend and independent UI labels are implemented. No real Area AIS live smoke was started. Runtime no-network smoke passed for default Mock, AIS no-key and Calendarific no-key; forced Open-Meteo/Portcast failure semantics passed in provider fixtures. Targeted lint passed; full lint has only the four pre-existing errors above.
- 2026-08-19 V2.5 Final Trust Seal: `V2.5 Trust Boundary=SEALED` for local semantics. Timestamp trust now keeps reliable AIS `sourceUpdatedAt` separate from local `fetchedAt`, with `updatedAt` and observationWindow fallback semantics explicit; trend uses five-minute buckets, same-bucket no-increment, stationary-count rules, gap/stale/insufficient/restart reset and three real rising buckets for Event/HOT; observations are pruned at TTL and bounded by a 5000-entry hard cap; Area disabled status is correct for provider-disabled/off/missing-key cases; 227/227 tests pass at that checkpoint. The 60-second Shekou Area probe opened the socket, sent one bbox subscription and received 0 PositionReports (0 valid/assigned/distinct MMSI/source timestamps), so `AISStream Area=connection_verified / coverage_pending` and overall V2.5 remains `implemented / locally verified / live pending`; no `verified_live` claim.
- 2026-08-19 V2.5 Final Reconnect Lifecycle Seal: Area automatic reconnects now have a finite budget. The initial socket is not counted; the default four configured delays allow at most four automatic reconnect sockets, exhaustion stops background retries, a successful reconnect resets the budget, a later explicit `getPortMetrics()` starts a fresh cycle, and `close()` cancels pending retry timers and resets lifecycle state. The Area live evidence remains unchanged at `connection_verified / coverage_pending`; no live probe was rerun.

## Historical Local Real Provider Activation — 2026-08-19

- Local configuration: `.env.local` is present, ignored by Git and persisted for daily startup. `AISSTREAM_API_KEY` and `CALENDARIFIC_API_KEY` are present; their values are not stored in documentation or source. The shared loader now loads `.env.local` first and `.env.server` as the fallback, so the server-side `process.env` receives the local Real Mode configuration with the documented precedence.
- Actual `/api/shipping` provider modes at that historical checkpoint: `vessel=aisstream`, `port=portcast`, `weather=open-meteo`, `feed=public`, `calendar=calendarific`, `aisArea=aisstream`, `weatherAlerts=public`, `schedule=mock`; P1B subsequently removes Mock Schedule from Real Mode.
- API evidence: `vessels=0` with AIS `never_succeeded`/no observation and no Mock vessel; `ports=8` with `portcast-public` on all ports (7 healthy, Nansha stale/degraded); Open-Meteo has 7 healthy model items with `h24/h72/d7` windows and Port Klang currently has no item; Feed has 10 `the-loadstar` items and 5 `shekou-official` notices; Calendarific sync has 201 events for TH/ID/MY/PH/VN = 36/31/67/37/30 with partial coverage; AIS Area retains 2 same-source metrics but both are `never_succeeded`, `no_observation`, sample 0.
- Historical operational Mock counts at that checkpoint: `mock-vessel=0`, `mock-port=0`, `mock-weather=0`, `mock-port-notice=0`, `mock-calendar=0`, `mock-schedule=2`. P1B now excludes all of these from Real Mode current reads.
- Official alerts remain `public` with no verified active source; JMA/TMD/BMKG were not moved to `experimental`. No 60–120 second Area live probe was rerun; prior Area evidence remains `connection_verified / coverage_pending`.
- UI verification: `/`, `/vessels`, `/ports`, `/ports/port-shekou`, `/voyages`, `/feed`, `/calendar`, `/events` and `/settings` were inspected. Real source labels render for AISStream, Portcast, Open-Meteo, Public Feed and Calendarific; unknown AIS/Area values remain empty/unknown; only Schedule shows Mock. The Feed/Events “模拟数据” filter counters are 0, not Mock records. Settings now explicitly shows Calendarific and `public · 无已验证来源` for official alerts.
- Historical Runtime note from 2026-08-19: the installed binary was Node 22 ABI (`127`). V3 P0 subsequently replaced it with the official Node 24 ABI `137` prebuilt; current native and restart persistence evidence is recorded below.
- Verification: Real Mode server restart and API/UI smoke completed; final local code gates are recorded below. This activation is local runtime evidence only; it does not upgrade AIS observation or official-alert live status.

## Real Mode Startup Seal — 2026-08-19

- Shared startup contract is now `process env > .env.local > .env.server > code defaults`. `scripts/load-env.ts` loads `.env.local` first and fills missing values from `.env.server` with `override=false`; `pnpm dev` and `pnpm start` both use it.
- `pnpm dev` was restarted on port 5173 and `/api/shipping` returned the Real modes `aisstream/portcast/open-meteo/public/calendarific/aisArea`, with `schedule=mock`, 8 Portcast ports, 7 Open-Meteo items, 22 total Feed/Weather items and no incompatible Mock source.
- Historical `pnpm start` note from 2026-08-19: that process used the then-pending native persistence baseline. The current V3 P0 runtime path is `.data/shipping-hot-v3.sqlite3`; no secret value is present in the production bundle.
- `example.env.server` now contains complete safe Mock/Off Shipping HOT defaults plus a commented Real Mode example. README.md, README.zh-CN.md and README.ja-JP.md document `.env.server`/`.env.local` responsibilities, precedence, Git ignore rules and the shared `pnpm dev`/`pnpm start` contract. No Provider business logic or default product safety was changed.
- Startup seal verification: env precedence tests passed, full suite is `235/235`, typecheck and build passed, targeted lint passed, full lint retains the four pre-existing errors, and `git diff --check` passed.

## V3 P0 Persistence Closeout — 2026-08-20

- ADR-005 is `Accepted`; this entry records the completed P0 batch. The fixed toolchain is Node `24.15.0`, pnpm `10.30.3`, `better-sqlite3@12.6.2` official `node-v137-win32-x64` prebuilt, and db0 local path `.data/shipping-hot-v3.sqlite3`.
- P0 implemented `schema_migrations`, `app_metadata`, independent `port_directory_status/version/imported_at`, ownership-separated `vessel_watchlist`/`port_watchlist`, explicit Provider-column conflict updates, placeholder `translation_cache`/`provider_usage`/`provider_runtime`/`sync_runs` schemas, interface/contracts, server-only FileSecretStore and redacted ProviderConfig metadata. P0 did not implement Provider Runtime/Usage business, Port Directory import, VesselAPI, AIS long connection, Feed, Calendar, Voyage or Translation adapters; the Port Directory import is recorded in the P1A closeout below.
- Persistence failure behavior is explicit: Shipping HOT does not create or read from a mutable memory replacement; GET exposes an unavailable status with empty state, while Shipping HOT mutations return HTTP 503 semantics. User watch state survives Provider upserts because it is stored independently.
- Verification: `pnpm typecheck` passed; targeted P0 tests passed; full `pnpm test --run` passed `235/235`; `pnpm build` passed; `pnpm run smoke:p0-native` passed a real process-A write → close → process-B read; direct native SQLite read/write passed under Node 24 ABI 137. The abnormal-exit restart test required by the revised architecture remains pending because this review is documentation-only. Full `pnpm lint` has exactly four pre-existing errors outside this batch.
- Neat Freak Closeout is complete for this implementation batch via the real skill instructions and manual Windows-equivalent audit. The official Bash inventory sub-step is `pending/unavailable` because Bash is not installed; cleanup candidates remain retained pending explicit confirmation.

## V3 P1A Real Port Directory Closeout — 2026-08-20

- Migration v3 creates `port_directory` with `unlocode`, `name_en`, `name_zh`, `country_code`, latitude/longitude, timezone, aliases, `source`, `verified_at` and `is_active`; it imports Shekou, Yantian, Nansha, Laem Chabang, Port Klang, Manila, Jakarta and Ho Chi Minh with `source=unlocode` and sets the independent directory status to `ready`.
- `PortDirectoryRepository` implements search, UN/LOCODE lookup, coordinate lookup and alias lookup. Real Mode excludes `source=mock`; Mock rows remain available for tests/mock mode.
- Open-Meteo and AIS Area production providers use SQLite-backed directory coordinate lookup. `shipping-fixtures.ts` remains test/mock data and is not used for production coordinates.
- Verification: `pnpm typecheck` passed; full `pnpm test --run` passed `239/239`; `pnpm build` passed; `pnpm run smoke:p0-native` passed migration-aware process-A write → close → process-B read with Node `24.15.0` / ABI `137` and 8 active directory rows. Full lint retains exactly four pre-existing errors outside this batch.
- Scope stop: no Port Search UI/API, no AIS long-connection changes, no VesselAPI, no P1B Mock Isolation runtime work, no P2 Search & Watch or later Provider functionality.

## V3 P1B Mock Isolation Closeout — 2026-08-21

- Migration v4 adds `source_type` lineage to `vessels`, `ports`, `voyages`, `feed_items`, `events`, `calendar_events` and `ais_port_metrics`. The enum is `real | mock | imported | derived`; old Mock/unknown rows are excluded from Real Mode current reads and Mock fixture rows carry `source_type=mock`.
- `ShippingRepository` filters every requested operational entity in Real Mode to `real/imported/derived` and rejects Mock or mixed Mock-evidence writes. Test/Mock Mode preserves Mock seed/read behavior.
- Real Mode does not select Mock Vessel/Port/Weather/Feed/Calendar providers and never selects `MockScheduleProvider`; missing real capability is explicit unavailable/misconfigured, with no Mock last-known fallback. Event/HOT uses the same Mock provenance/evidence gate.
- Scope stop: no AIS long connection, VesselAPI, Search/Watch, Translation Adapter, Provider Runtime/Usage business or other new business functionality was started.
- Verification: `pnpm typecheck` passed; `pnpm test --run` passed `241/241`; `pnpm build` passed; `pnpm run smoke:p0-native` passed real native SQLite process-A write → close → process-B read on Node `24.15.0` / ABI `137`; full lint retains exactly four pre-existing unrelated errors. Neat Freak Closeout is complete via the loaded skill and manual Windows-equivalent audit; Bash inventory remains pending/unavailable.

## V3 P2A Search Foundation Closeout — 2026-08-21

- Migration v5 creates `vessel_metadata` for static Vessel discovery identity and `vessel_search_cache` for normalized 24-hour query results. Both persist `source_type`; Real Mode excludes Mock metadata/cache rows.
- `shared/vessel-search.ts` provides name/IMO/MMSI/callsign query normalization and new-entity identity rules. `VesselMetadataRepository` resolves existing canonical identity before metadata/cache writes, and `VesselSearchProvider`/`VesselSearchService` keep search behind a server-side boundary and check SQLite cache before calling the Provider.
- VesselAPI is implemented as the first discovery/static metadata adapter only. The official response fields `name`, `imo`, `mmsi`, `call_sign`, `vessel_type` and `country` are the primary mapping path to the normalized metadata contract; legacy aliases are compatibility-only. It does not map realtime position, open AIS or act as an AIS substitute. Mock search remains isolated to Mock/Test Mode.
- Port Search uses `PortSearchService` over the existing SQLite `port_directory` and supports Chinese/English names, UN/LOCODE and aliases. Search APIs are server-side; no UI direct Provider call or Watchlist workflow was added.
- Verification: corrected targeted VesselAPI adapter/config tests passed (3/3); full `pnpm test --run` passed (249/249); `pnpm typecheck`, `pnpm build` and native SQLite restart smoke passed; full lint retains exactly four pre-existing unrelated errors. `live contract not verified` because no key is configured. Neat Freak Closeout for this correction is complete via the loaded skill and manual Windows-equivalent audit; Bash inventory remains pending/unavailable.

## V3 Architecture Scope Review — 2026-08-20

- Documentation-only review narrowed P0 to SQLite startup, migration runner, schema/bootstrap state, Repository persistence, user-owned persistence and memory-fallback removal.
- The migration strategy now defines `source_type = real | mock | imported | derived`; Real Mode never reads `mock`. This review changed the migration contract only; no importer/schema wiring was added. SQLite settings may contain only non-secret `ProviderConfig`; API keys/`ProviderSecret` remain in server-only `SecretStore` and local `.data/provider-secrets.json`.
- AIS WebSocket, VesselAPI, Translation Adapter, complete Provider Runtime behavior and complete Provider Usage accounting remain deferred; P0 keeps only approved interfaces/contracts and placeholder schemas. No implementation was started in this review.
- The required abnormal-exit persistence test is documented but remains `pending`; no code or test was changed in this review.

## V3 Real Voyage / ETA — VesselAPI Live Verification Seal — 2026-09-01

### Engineering and accepted live evidence

- VesselAPI Voyage/ETA engineering is `SEALED`. Real Mode selects `vesselapi` only with `SHIPPING_VOYAGE_PROVIDER=vesselapi`; Mock Mode force-selects Mock Voyage even if that value is wrong, and direct factory selection fails closed.
- Accepted historical live evidence for HANSA BREITENBURG used local `vesselId=imo:9155391`, IMO `9155391` and MMSI `538090733`. VesselAPI ETA returned HTTP `200` with identity validation passed, official `destination_port=CNYPG`, ETA `2026-08-31T21:00:00Z` and trusted provider timestamp `2026-08-29T16:07:07Z`. The optional Port Event returned HTTP `200` with a Departure at `THLCH`, producing `originPortId=THLCH`.
- The production path `VesselAPI Provider → factory → Voyage Runtime → VoyageRepository → SQLite` completed with `recordsRead=1`, `recordsWritten=1`, `voyages=1`, `voyage_eta_history=1`, `newEpisodes=1`, `provider_runtime=healthy` and `sync_run=success`. The persisted episode is `vesselapi:imo:9155391:destination:CNYPG:episode:20260829T160707000Z`, `episodeState=current`; `voyageNumber=undefined`, `status=unknown`, `etd=undefined`, baseline/latest ETA are both `2026-08-31T21:00:00.000Z` and `delayMinutes=0`.
- Voyage API and `ShippingRepository` reads were provider-free; SQLite restart, Repository read-back and ETA-history/API read-back passed with zero Provider calls during reads/restart. The isolated evidence reported `actualMockRows.total=0`.

### Final readiness semantics

- `VesselAPI Provider Live Verification=VERIFIED_LIVE`; identity trust, ETA contract, official destination observation, optional Port Event enrichment, persistence, ETA history, Runtime, provider health, sync success, provider-free API reads, restart persistence and Zero-Mock evidence are all recorded above.
- Focus-port coverage is separate. The formal directory remains `CNSHK`, `CNYTN`, `CNNSA`, `THLCH`, `MYPKG`, `PHMNL`, `IDJKT` and `VNSGN`; `CNYPG` is outside it, so `canonical destinationPortId=undefined`, `focusPortCoverageObserved=false`, and Voyage operational status is `coverage_pending` with reason `vesselapi_focus_port_coverage_pending`. This does not invalidate Provider `verified_live`.
- IRIS MIKO (`IMO=9327566`, `MMSI=548156600`) returned VesselAPI ETA HTTP `200` with matching identity but no official `destination_port`; the Provider emitted no Voyage observation and Runtime returned `skipped/no_voyage_eta_observed`. PPA Manila pre-screen information is not official VesselAPI destination evidence.
- Deterministic repairs sealed after the live run remain referenced: PortDirectory binding `8fc97c0227c66acf7c7f0aab78edcb48d2e5213a`, Provider/focus split `720beff0b3d52892baecd1cfc0151c7b7df2bf9a`, and stable Episode anchor evidence `bf7df46b7095d51a37e316fcaddda2260663dfa4`.
- No new migration was added: migration 008 already allows affected Voyage columns to be nullable. The API remains provider-free. This seal records prior accepted evidence; it does not perform a new live request.

## 9. Post-V3 Boundary

P7-A through P7-G are complete. Post-V3 enhancements require separate approval.

The final seal keeps Voyage focus-port coverage, Calendar completeness, JMA/geographic alert coverage, Commercial Schedule entitlement and bounded public-source coverage explicit. Translation is live optional Feed title/summary enrichment outside the Real Operational hard gate; Event/HOT Translation remains out of scope.

## 10. Knowledge Closeout Surface

| Fact surface | State | Evidence / limitation | Action |
|---|---|---|---|
| Code | verified-current | No business code changed in this review; the current implementation was checked for schema v12, persisted Feed lifecycle reads, Real Evidence/zero-Mock discovery, Translation boundaries, Settings UI and Home Feed-HOT display ordering | Treat code/config as authority for current implementation |
| Runtime | verified-current with explicit coverage boundaries | Final P7 evidence covers GFW, continuous AIS, AIS Area, Portcast, Open-Meteo, TMD/BMKG, VesselAPI Voyage Provider path and the provider-free Real Mode Runtime/API/UI boundaries; Voyage focus-port, Calendar, alert geography and public-source coverage remain bounded/partial | Keep coverage gaps separate from hard blockers; post-V3 changes require separate approval |
| Documentation | changed-and-verified | The P7 final seal updates status, architecture, V3 plan, Provider Matrix and live verification; dated checkpoint sections remain historical and are not rewritten | Use the final seal sections as authority; preserve historical evidence |
| Rules | verified-current | Root `AGENTS.md` defines docs-only guardrails, verification rules, architecture-change workflow and mandatory Closeout; no project `CLAUDE.md` or override was found | Use `AGENTS.md` as the project entry point |
| Memory | not-applicable | No project memory store or user-authorized memory write was identified | No memory files changed |
| Workspace | verified-current; cleanup candidate retained | Active ignored `.env.local`, retained `.data/shipping-hot-v3.sqlite3`, `dist/`, user `prototypes/`/`screenshots/` and the temporary `.data/shipping-hot-v3-browser.sqlite3` remain untouched; no deletion was performed. Official Bash inventory is unavailable on Windows, so the required manual equivalent audit is used | Keep active/user artifacts; seek explicit confirmation before deleting the browser verification copy |

## 11. Shipping HOT V2 Planning and Implementation Status

- V2 plan created: `docs/plans/shipping-hot-v2.md`.
- V2 plan reviewed and corrected on 2026-08-14.
- V2 plan wording follow-up: `sourceStatus` includes `degraded`; data-model references use `sourceType/dataNature`; V2.2 UI explicitly includes Calendarific Attribution; V2.2/V2.3/V2.4/V2.5 local closeout evidence and live caveats are reflected in code and docs.
- V2.0 implementation authorization: explicitly granted for the Data Trust Foundation; implemented without external Provider expansion, database schema/migration changes or dependency changes.
- V2.0 implementation: `sourceType` = `official | third_party | user | mock`; `dataNature` = `observed | reported | forecast | modelled | derived | estimated | planned`; `sourceStatus` retains `healthy | degraded | failed | disabled | never_succeeded`; timestamp roles remain separate as `updatedAt`, `sourceUpdatedAt`, `fetchedAt` and `detectedAt` where applicable.
- V2.0 evidence path: Provider → Domain → Repository JSON → API → Event evidence → HOT/UI; Mock is explicitly labeled “模拟数据”; AISStream and Open-Meteo are shown with Chinese source type/data nature labels.
- V2.0 scope guard at its historical checkpoint: no Calendarific implementation, no new providers, no `calendar_events` table, no database migration, no new dependency and no major NewsNow/Event/UI rewrite. These restrictions were phase-scoped; the explicitly approved V2.2 batch now adds the minimal calendar table and provider boundary.
- Fixed NewsNow updated-source metadata generation side effect: normal `dev`/`build`/`presource` no longer rewrites `shared/updated-sources.ts`; explicit `--updated-sources` generation is required.
- Historical V2 closeout: official `audit-inventory.sh` execution was pending because Bash was unavailable; the current 2026-08-25 Neat Freak matrix is authoritative for workspace residue and cleanup state.
- Final local V2 state with explicit live caveat: `V2.0 sealed`; `V2.1 implemented`; `V2.2 implemented / locally verified / live pending`; `V2.3 implemented / locally verified / live pending`; `V2.4 implemented / locally verified / live pending`; `V2.5 implemented / locally verified / live pending`.

## Standalone & Content Completion — S4 原文抓取 / 版本 / 阅读（BLOCKED；A4-08 受限）— 2026-09-13

- 阶段 / 验收 ID：S4 / A4-01–A4-08（按现役编号：01 获取主体、02 完整性状态、03 来源与版本、04 更新和追溯、05 安全、06 持久化、07 读取效率、08 实际样本）。
- 被测基础：draft 分支 `codex/shipping-hot-standalone-first-pass`；交付提交含 `bf99749`（多地址 validated transport）等；本阶段未合并、未部署。
- 环境：Windows (win32-x64)；Node `v24.15.0` ABI `137`；pnpm `10.30.3`；`better-sqlite3@12.6.2`；schema `v13`；`SHIPPING_DATA_MODE=mock`；隔离库 / 隔离服务 cwd；保留库 `.data/shipping-hot-v3.sqlite3` 全程未打开。
- 门禁：full Vitest `767 tests passed` exit 0；`pnpm typecheck` exit 0；`pnpm lint` exit 0；`pnpm build` exit 0；`git diff --check` exit 0；stage push 新增 CI = 0。
- A4-01 获取主体（主体抽取）`PASS`：cheerio extractor 对 >10 段长文 fixture 产出 heading / paragraph / list / table / caption，逐块核对首/中/尾结构；配置 container 缺失即 fail，不 fallback、不因 HTTP 200 判 complete。**主体证据为上述长文结构化抽取，不以 source-policy 充当。**
- A4-02 完整性状态 `PASS`：complete/summary_only/incomplete/authorization_required/policy_disallowed/unsupported/source_unavailable 与来源规则判定；`complete` 需来源完整性规则证明。
- A4-03 来源与版本 `PASS`：不可变 `article_versions`、`UNIQUE(feed_item_id, content_hash)`、SHA-256 仅取正文语义输入、A/B 与 A→B→A current 切换、canonicalize 链接。
- A4-04 更新和追溯 `PASS`（范围仅限 S4 已验证的原文版本追溯）：same-hash 再观测刷新当前 completeness、失败保留 last currentVersion/lastSuccess、`ShippingEvent.feedItemId → FeedItem → article/version/source`；direct official source 记为一手来源，third-party/reprint 无法核实上游者 `relationship = unknown`（不编造、未加表）。**article 全文译文与原版本绑定属 S5 / A5-05，本阶段未验证、不冒充。**
- A4-05 安全 `PASS`：连接级 SSRF（exact host、http/https、DNS 双栈、回环/私网/link-local/metadata/multicast、IPv4-mapped、逐跳重校验、HTTPS→HTTP 拒绝、redirect/body/timeout/concurrency 上限、不透传 secret、TLS 校验保持、不第二次自由 DNS）；多地址 validated transport。
- A4-06 持久化 `PASS`：以真实 pre-v13 代码 `c0ef24c`（worktree）生成隔离 v12 库并写入 settings/feed/translation/port；当前 S4 代码打开自动升 v13（`schema_version=13`、migration 13 恰 1 条、三张 article 表存在、旧数据值/数量不变、二次初始化不重复、重启可读）。`V12_RESULT {"schemaVersion":12,"feedItems":1,"translationCache":1,"ports":1,"refreshInterval":42,"articleTablesAbsent":true}`；`V13_RESULT {"before":12,"after":13,"migration13Rows":1,"migration13RowsAfterSecondInit":1,"metaSchemaVersion":13,"feedItems":1,"translationCache":1,"ports":1,"refreshInterval":42,"articleTables":true}`。
- A4-07 读取效率 `PASS`：provider-free `GET /api/shipping/feed/[id]`（含 `?versionId`，无效版本 404 `article_version_not_found`）；`/feed/$id` 结构化 React 渲染（无 `dangerouslySetInnerHTML`、无 iframe，href 带 `target=_blank rel=noreferrer`）；targeted browser smoke（CDP）40/40；阅读期间 external article HTTP=0、DeepSeek/model=0、article_fetch sync run=0、console/API error=0。
- A4-08 实际样本 `BLOCKED`：允许处理且成功的真实样本 = 0。The Loadstar 真实 FeedItem → `policy_disallowed`、正文 transport 调用 0（仅拒绝路径，不计入）；Shekou `excerpt_only` 单次有界尝试 → `fetch_timeout`/`source_unavailable`（不计入）；其余来源无已核实 article policy（fail closed）。未新增 Provider、未扩大许可。
- 结论：`S4 = BLOCKED — implementation complete; A4-08 lacks sufficient approved real-world article samples under current source policies.`
- 本阶段发现并修复的真实 defect：详情 API `%3A` id 解码（`3b5ce95`）；`https.request` lookup Happy-Eyeballs `{all:true}`（`26f7740`）；多地址 validated transport（`bf99749`）。
- 真实样本台账：The Loadstar→资讯→disallowed→无正文抓取→`policy_disallowed`→none→**不计**；Shekou→公告→excerpt_only→1 次→`fetch_timeout`→**不计**；其他→无 policy→不处理→不计。
- Closeout 状态：S4 功能冻结；`docs/status.md` 已更新；**独立审查 = 未在本阶段单独执行；真实 Neat Freak Skill = `pending/unavailable`（未加载运行，不用手动等价冒充）**；`docs/status.md` + active plan + PR #1 同步。

## Standalone & Content Completion — S5 全文分块翻译、双语阅读与费用控制（BLOCKED；A5-03/A5-08 受限）— 2026-09-14

- 阶段 / 验收 ID：S5 / A5-01–A5-09（01 全文而非摘要、02 “完整”判定、03 语义质量、04 语种和对照、05 缓存与版本、06 恢复与预算、07 事实边界、08 真实闭环、09 安全与可用性）。
- 时间：2026-09-14（Asia/Shanghai；实际执行与提交时间）。
- 被测代码：draft 分支 `codex/shipping-hot-standalone-first-pass`；S5 实现提交 `09e7f7c`、`ff0fa2f`、`b1f3834`、`53fc21a`、`b72857a`、`8be1980`、`6cc718b`，两轮独立审查的修复与验收 harness 已提交为 **`493f93e`**（`git diff 3df1044..493f93e` 触及 article / translation / feed 详情 / 阅读 UI / 两条设置路由及其测试，未改 Event/HOT/freshness 逻辑）。审前被测 HEAD `6cc718b2c1edb127408a370042ab439c12586b54`，判分以 `493f93e` 为准（提交后再核对 `pnpm typecheck`/`pnpm lint`/full Vitest 824 与 harness 内容摘要均未变化）。验收 harness 内容摘要（SHA-256 前 16 位，末版）：`scripts/e2e-s5-article.mjs` = `AC430C8A6A3BA653`、`scripts/s5-article-browser-seed.ts` = `185759A806916CE6`（更早的 `5E3F0C41…`/`2E56E9A3…`（初版）、`DA0D3FA7…`/`52030A93…`（第一轮后）、`ACA9F310…`/`DB31557D…`（第二轮中间态，随后仅新增范围说明注释与 `provider_runtime` 种子行）均已作废）。本节不预写该验收提交自身 SHA，PR #1 记录最终 SHA。
- 环境：Windows (win32-x64)；Node `v24.15.0` ABI `137`；pnpm `10.30.3`；`better-sqlite3@12.6.2`；schema `v13`；`SHIPPING_DATA_MODE=mock`；浏览器 Google Chrome `152.0.7977.84`（`--headless=new`，CDP）；被测服务为 production build `dist/output/server/index.mjs`，cwd 与库均为隔离目录。
- 测试数据与隔离：隔离运行目录 `.tmp/s5-browser/`，其库 `.tmp/s5-browser/.data/shipping-hot-v3.sqlite3`，由 `scripts/s5-article-browser-seed.ts` 确定性生成（固定时间戳、固定 id、无随机）。保留库 `.data/shipping-hot-v3.sqlite3`、`.data/provider-secrets.json`、`.env.local` 全程未打开、未改动；未配置任何 Provider 密钥（本阶段 `translation.state = secret_missing`），无真实外部调用、无付费调用。
- 执行项（G，全部 exit 0）：`pnpm install --frozen-lockfile`；`pnpm build`；`pnpm typecheck`；`pnpm lint`；`pnpm exec vitest run -c vitest.config.ts` → `76 files / 824 tests passed`（一轮复查后为 `76 / 817`，审查修复前为 `74 / 800`）；`git diff --check origin/main..HEAD`、`git diff --check`、`git diff --cached --check`。
- targeted browser 执行项：`node --import tsx/esm --experimental-loader ./scripts/tsx-alias-loader.mjs ./scripts/s5-article-browser-seed.ts <run-dir>`（= `pnpm seed:s5-browser`）+ `node scripts/e2e-s5-article.mjs`（= `pnpm test:e2e:s5`）→ **12 场景 / 549 场景断言 + 36 阶段断言 = 585 checks / 0 FAIL，末版 harness 连续 3 次运行结果一致**。断言口径已如实拆分：结构性比对中 **77 项为逐元素/逐单元忠实度比对**，另 **55 项为“该版本没有此类块且页面也未渲染”的缺失断言**（此前 132 项一律记作“verbatim 比对”，会高估覆盖强度）；对照配对断言改为以场景哨兵串计数（渲染原文替代译文即 0 命中会 FAIL），不再依赖“译文包含原文”这一无法失败的旧判据。
- 覆盖矩阵（12 个确定性场景，seed 期望与浏览器实测逐项比对）：`s5-article-complete` 20/20 complete；`s5-article-partial` 19/20 partial（`已完成 19 / 20 · 部分翻译（全文尚未完成）`）；`s5-article-untranslated` 0/20 untranslated；`s5-article-ineligible`（`incomplete` 版本）与 `s5-article-excerpt`（`summary_only` + `excerpt_only`）均 ineligible 且不提供阅读模式、正文照原结构显示；`s5-article-same-language`（zh-CN 源）4/4 `originalSameLanguage`、Provider call=0；`s5-article-fallback` 1 translated + 1 pending + 1 failed + 1 missing；`s5-article-spanish`（es → zh-CN）4/4；`s5-article-history` 当前版本 B 3/3 且与历史版本 A 3/3 互不泄漏；**`s5-article-extracted`（块由真实 `extractArticle` 生成）7/7 complete，表格实测渲染 4 行 × 3 列（`Berth|Status|Draft limit (m)` + AE7/MD2/MD3），列表 3 项、图注 1 条**；**`s5-article-historical`（缓存行由 `deepseek-v3-legacy` 写入）2/2 全部标为 `历史缓存（非当前模型）`，`translated=0 / historical=2`**；**`s5-article-shape-mismatch`（缓存串骨架与源块不符：列表多一项、表格少一行）1 translated + 2 `rejected`，`failed=0`，两块的译文均不渲染并单独标 `译文结构不符`**。阅读模式原文 / 中文 / 原文中文对照三模式均按 `blockKey/order` 覆盖；结构（14 段含 1 段 >1200 字符长段、2 标题、1 无序列表、1 有序列表、1 带表头表格、1 图注，另有真实抽取场景）在原模式与中文模式下逐元素比对一致。
- A5-01 全文而非摘要 `PASS`（**经复查修正**）：详情 API 与页面均以 S4 完整版本为输入，`planArticleTranslation` 枚举全部非空块（无 10 段截断、无长段省略、无首尾丢失），中文模式逐元素比对（标题/列表项/表格 th+td/图注/段落）全部一致，末块可核对；另有 `s5-article-extracted` 场景的块来自**真实 `extractArticle`**（非手写 fixture），表格实测渲染 4 行 × 3 列，证明抽取阶段不再把多行表格压成一行。初版此处的表格证据因 seed 直写 `ArticleRepository` 绕过 `extractArticle` 而被独立审查判为无效，现由真实抽取场景替代。**第二轮复查修正**：行保留编码本身引入“表格单元内的换行变成幻影行”缺陷（pretty-printed `<td>` 的 `.text()` 含换行，2 行表会渲染成 5 行并出现裸 `|`），已改为**逐单元先做空白归一化再按行连接**，并加真实多行单元表格的单测（断言每行单元数等于声明列数）。
- A5-02 “完整”判定 `PASS`（**经复查修正**）：仅原文 complete（以页面显示的可变 `completenessStatus` 为准）、非 `excerpt_only`/`disallowed` 且全部必需块命中成功缓存或 same-language 复用时才 `complete`；20 块成功 19 块实测显示 `已完成 19 / 20` + `部分翻译（全文尚未完成）`；无缓存为 `untranslated`；原文不完整或仅允许摘录为 `ineligible`。修复了“版本行 complete 而状态行 incomplete 时同时显示正文不完整与全文翻译完成”的分歧（历史版本按自身版本行判定），并有单测覆盖。
- A5-03 语义质量 `BLOCKED`：结构齐全、未擅自摘要、未漏结构、关键数字/单位/标识（IMO/MMSI/吃水/航速/USD 金额）在展示层逐块保留均已自动核对，但**缺少合法真实完整长文与预算授权，无法对真实模型输出做人审**；“fixture 缓存译文结构通过”不当作语言质量证据，不标 100%。
- A5-04 语种和对照 `PASS`（**经两轮复查修正**）：启用源语种有单测（`article-translation-source.test.ts`：英文来源逐块、未知语言保持 `auto` 不猜 same-language）；语言同一性按语言+书写系统/地区判定（`isSameTranslationLanguage`），矩阵单测覆盖 `zh`/`zh-Hans`/`zh-CN`/`zh-SG` 视为同一语言，`zh-TW`/`zh-HK`/`zh-Hant` 不视为同一语言，`auto`/`unknown` 永不匹配；中文源不调模型且单独标注 `原文已是目标语言` 并计入 `originalSameLanguage`（不计入模型翻译）；逐段对照按 `blockKey/order` 配对，对照模式下每个块容器按哨兵串计数恰好渲染自身译文一次（渲染原文替代译文即为 0 命中并 FAIL）。浏览器实测 `zh-CN` 源（Provider call=0）与 `es` 源。**初版“中文源不调模型”结论在 `zh`/`zh-Hans` 声明下不成立**（会被判为外语并付费调用），已修复并加回归测试。**第二轮复查修正**：把任意 3 字母子标签当作地区，导致 `zh-yue`（粤语）/`zh-cmn`（普通话变体）被判为与 `zh-CN` 同一语言而**零调用直接把原文当译文展示**；现规定地区子标签只接受 2 字母或 3 位数字（UN M.49），其余作为额外子标签要求完全一致，并加 `zh-yue`/`zh-cmn`/`en-GB-oxendict`/`de-CH-1901`/`es-419`/`zh-Hans-CN` 矩阵断言。**范围说明**：本项通过的是语种规划 / 复用 / 对照结构，非英语来源的**真实模型译文语言质量**未验证，与 A5-03/A5-08 同因 `BLOCKED`；仍未覆盖的既有计费路径见“有意未修”第 3 条。
- A5-05 缓存与版本 `PASS`（**经复查修正**）：同版本 5 次并发读 + 2 次强制刷新 + 服务重启后重读，`provider_usage`/DeepSeek/`translation-sync`/`article-fetch`/`translation_cache` 写入增量全部为 0；A/B 版本缓存互不泄漏（默认页显示 B 译文且不含 A 译文，切到历史版本显示 A 译文且不含 B 译文，`?versionId=<A>` 直接读取 A 自身缓存的 3/3）；停用翻译后已成功缓存仍可读、provider-free 视图仍为 `complete`。**修复**：读取视图按设置的 `providerId/model` 传 `preference`，旧模型缓存行单列为 `historical` 并显示 `历史缓存（非当前模型）`，不再冒充当前模型译文；文本骨架与源块不匹配的缓存串单列为 `rejected`（徽标 `译文结构不符`，不渲染该串、不计入 `failed`，因并未发生 Provider 失败）。**第二轮复查补充**：`rejected` 与 `failed` 计数分离，并有独立浏览器场景 `s5-article-shape-mismatch`（2 块 `rejected`、`failed=0`、两块均不渲染缓存串）；同时核实“旧版单行表格 + 其自身一致译文”仍正常渲染（该状态未丢失已付费译文，只有骨架真正不符时才拒绝）。
- A5-06 恢复与预算 `PASS`（**经两轮复查修正**）：`translation-sync-article-job.test.ts` 覆盖 eligible current block 入队与 `sourceScope=article`、排除 same-language/incomplete/restricted/historical、重启命中精确缓存 0 调用、陈旧 lease 恢复且不重复付费、projected budget guard 阻断且不记 projected spend、版本/sourceHash 变化在调用前拒绝、Feed 优先且不饿死；`translation-failure-policy.test.ts`、`translation-sync-job.test.ts`、`translation-t2.test.ts` 覆盖超时/429/认证失败/0 预算/预算耗尽、无无界重试、无重复抢占、调用结果未知有记录，且实际费用与本地估算分开。**复查新增修复与测试**：article deferral（版本被取代 / 块缺失 / 源变化）标记可重试，`releaseTranslationClaim` 对可重试释放递增 `retry_count`（退避不再恒定），A→B→A 回退后版本可恢复翻译；`provider_contract_changed` 造成的 circuit 可由保存翻译设置或写入 DeepSeek 密钥经 `translation-recovery.ts` 释放（fail-closed 语义不变，仍在下一次坏调用时重新熔断），两条路由均有释放断言、非相关设置写入不触发。**第二轮复查修正**：①deferral 释放**真的带上退避**（`translationDeferralRetryAt`）——此前注释声称“正常增长退避”，实际释放省略 `nextRetryAt`，`next_retry_at` 恒为 NULL，每 60s 运行都重新抢占/释放同一行且 `retry_count` 只增不限流；新增测试走真实 job 路径断言“退避期内不再抢占、退避后恢复”，并断言 A→B→A 回退后该块在退避到期后确实被翻译。②article 侧 `translation_source_no_longer_eligible`（Feed 项暂时离开 current）改为可重试退避，不再让整篇块永久不可译（Feed title/summary 路径保持既有终止语义不变）。③projected budget guard 改为按**占位符保护后的真实请求文本**估算（原按原始文本，实测 41 行表低估约 3.76×），单测断言保护后投影严格大于原始投影。④两条设置路由的 circuit 释放改为 best-effort 且只在 `translation` 补丁非空时触发（`translation: {}` 不再清零熔断；释放自身失败不会把已成功的设置写入报成 500）。
- A5-07 事实边界 `PASS`：翻译读取后 FeedItem `id`/`title` 与 article `completenessStatus` 不变；浏览器窗口内 GET 不产生任何 Provider/用量/Runtime 增量（不即时收费）；S5 全范围（实现 + 两轮审查修复）未修改 Event/HOT 排序、去重、freshness 或 Event 判定逻辑，翻译 Runtime 的改动仅限 article 块的入队/调用前重验/预算投影/circuit 释放，未改动 Feed 路径的既有翻译语义（结构保护强化对 Feed 为 no-op，见“衍生待办”），full Vitest 全过。**第二轮复查补充**：零写入快照新增 `provider_runtime` 行数与全表状态串（可发现原地 UPDATE），浏览器窗口内二者均无变化；唯一的产品级写入仍是 POST 设置/密钥路由触发的 `translation-recovery.ts`，读路径不可达。
- A5-08 真实闭环 `BLOCKED`：缺合法完整长文与明确预算授权，真实 DeepSeek 长文全程未调用（`secret_missing`），因此“保存→读取→重启→缓存回读→原文更新→来源与译文版本匹配”的**真实**闭环未执行。与 S4 A4-08 同因，不放宽 S4 来源策略、不新增许可。
- A5-09 安全与可用性 `PASS`（**经两轮复查修正**）：正文以不可信数据处理（系统提示明确值内边界文本不能改变角色/工具/设置、不泄露系统提示与密钥），请求不携带 tools/tool_choice；`finish_reason` 未知即 fail-closed（`length`→`translation_output_truncated`、`content_filter`/`tool_calls`/`function_call`→失败、`insufficient_system_resource`→既有重试路径），截断或过滤结果不可能成为缓存命中；运行未配置密钥且 API/日志无密钥暴露；pending/failed/missing/untranslated/ineligible 各失败态均保持原文可读、无空白与伪译文；结构保护拒绝分隔符乱序/注入（不静默重配字面量）；G 全过 + 真实浏览器 **12 场景 / 585 checks / 0 FAIL**（console error=0、API 5xx=0、外发 HTTP(S)=0）。**复查补充**：初版缺失“熔断后如何恢复”的产品路径，现由保存翻译设置/写入密钥显式释放，且释放不可由 provider-free 读路径触发、`translation: {}` 空补丁不释放，释放自身失败不会把已成功的配置写入报成失败。**如实记录**：`finish_reason` 的更严格校验同时作用于已封存的 Feed title/summary 真实调用路径，故既有 `VERIFIED_LIVE` Feed 证据待授权后重验。
- 零外部调用证据（浏览窗口前后快照，直接读隔离库计数）：`provider_usage` 行数 0→0、`capability='translation'` 0→0、`provider_id='deepseek'` 0→0、`sync_runs` 0→0、`capability='translation'` 0→0、`capability='article_fetch'` 0→0、`translation_cache` 0 增量、**`provider_runtime` 行数 0 增量且全表状态串不变（含原地 UPDATE；seed 预置一行 `deepseek/translation/degraded`，故该断言不是空集比较）**。窗口内以 `SHIPPING_RUNTIME_ENABLED=false` 启动被测服务，使浏览成为该窗口内唯一活动，任何增量都只能归因于浏览本身；因此该证据不代表运行时调度路径（由 A5-06 单测覆盖）。
- 结论：`S5 core implementation = COMPLETE`（两轮独立审查发现的缺陷已修复并复查）；`S5 = BLOCKED — implementation complete; A5-03/A5-08 lack approved real-world long-article samples and budget authorization.`（A5-01/02/04/05/06/07/09 `PASS`）。按项目约定，`BLOCKED` 只影响对应验收项，不阻塞无关的 S6 研究。
- **冻结（2026-09-14，docs-only 状态同步）：`S5 = FROZEN`。** 冻结时的最终状态：`S5 core implementation = COMPLETE`；A5-01 / A5-02 / A5-04 / A5-05 / A5-06 / A5-07 / A5-09 = `PASS`；A5-03 / A5-08 = `BLOCKED`；S5 阶段最终结论不变：`BLOCKED — implementation complete; A5-03/A5-08 lack approved real-world long-article samples and budget authorization.` 冻结语义：① 不再继续开发 S5；② 不再重跑 S5 gate / browser / review；③ 后续 S6/S7 不重新验证 S5；④ 只有直接修改 S5 相关代码时才进行 change-impact revalidation（此后为 `S5 = permanently frozen unless impacted by later code changes`）。最终交付 HEAD = `e21c6a2`，最终审查与验收提交链见本节“交付提交”（`493f93e` 及后续文档提交）。本节已有证据继续有效且不再重复展开：full Vitest `76 files / 824 tests passed`、`GATE_G_SEQUENCE_ALL_PASS`、浏览器 `12 场景 / 585 checks / 0 FAIL`（末版 harness 连续 3 次 PASS）、PR #1 `DRAFT` / 未合并 / 未部署 / 新增 CI = 0。
- 本阶段发现并修复的真实 defect（均在阶段提交内）：`finish_reason` 未 fail-closed 时截断输出可能被当作成功（`6cc718b` 修复并加 5 例对照测试）；article-only 预算缺少 pre-call conservative projected cost guard（`6cc718b`）。**第一轮独立审查复现并修复的 4 类 defect**（详见本节末“S5 独立审查与复查”）：真实多行表格被空白折叠压成一行；结构保护仅比较标记多重集；`zh`/`zh-Hans` 源被判为外语并付费；版本行/状态行 completeness 分歧、旧模型缓存冒充当前模型译文、可重试 deferral 永久不可译且 `retry_count` 不递增、`provider_contract_changed` 无生产释放路径。**第二轮独立审查复现并修复的 defect**：行保留编码引入“表格单元内换行→幻影行”（2 行表渲染 5 行）；`zh-yue`/`zh-cmn` 因把 3 字母子标签当地区而被判为同一语言、零调用展示原文；deferral 释放缺失 `nextRetryAt` 致注释所述退避并未生效、每轮重复抢占且 `retry_count` 空增；`rejected`（骨架不符）此前混入 `failed` 且浏览器无覆盖；projected cost guard 按原始文本低估约 3.76×；`translation: {}` 空补丁也会清零熔断；设置写入已成功后 circuit 释放抛错被报成 500；seed 缺运行目录隔离（可把 fixture 译文写进保留库）；零写入快照不含 `provider_runtime` 原地 UPDATE。**验收 harness 本身修正**（记录以区分产品缺陷）：表格/列表以 `" | "`/`" • "`/`"\n"` 扁平存储，`innerText` 不含分隔符，初版整体子串比对会误报，已改为按块元数据逐元素/逐单元比对；`sync_runs` 无 `job_id` 列（按 `capability` 计数）；页面挂载前 `.shipping-shell` 在加载态即已存在导致模式按钮竞态（改为等待 `.article-detail`）；`Network.requestWillBeSent` 中 `data:` URL 无 host 被误计为外发（仅计 http/https 且异 host）；ineligible 版本的说明文字位于详情面板而非 `.article-body`（首版新增断言读错容器）；**132 项“结构性比对”中有 55 项实为“该版本没有此类块”的缺失断言，已单独计数；对照配对断言原判据（译文包含原文）无法失败，已改为哨兵串计数；证据 JSON 新增 `coverage` / `translationsProvenance` 字段，明确 harness 只覆盖 provider-free 读/显示路径与 fixture 译文来源**。
- 审查与收尾：独立审查（两轮，见本节末“S5 独立审查与复查”）复现并反驳了初版判分中的 4 类真实缺陷，第二轮又复现 9 项新缺陷（其中 8 项已修复，1 项如实留作待授权项）；本节判分、门禁与浏览器数字均已按两轮复查结果重写，所有数字以末版 harness 的连续 3 次运行为准。真实 Neat Freak Skill 已加载执行（见同处），覆盖规则链、现役事实、隔离库与秘密、`git status`、临时产物与文档一致性。
- 交付：`package.json` 新增 `seed:s5-browser` / `test:e2e:s5`；新增 `scripts/s5-article-browser-seed.ts`、`scripts/e2e-s5-article.mjs`、`server/services/translation-recovery.ts`；文档同步 `AGENTS.md`、`docs/architecture.md`、本计划 S5 节、本节。未合并、未部署，stage push 保持 0 CI。

#### S5 第一轮独立审查与复查（2026-09-14；当时的检查点数字，最终数字见下节“第二轮”）

- 审查方式：两轮独立审查——一轮对抗式 `subagent`（要求在本地复现，不接受“已实现”声明），一轮 canonical reviewer（对未提交改动做缺陷导向审查）；两者独立于实现者。审查范围 = 本节实现提交 + 未提交的验收 harness/修复改动。
- 复现并确认的真实缺陷（均由审查者在本地用最小输入复现，非推测）：
  1. **真实多行表格丢行**：`tableBlock` 用 `"\n"` 连接行，但 `pushBlock` 再跑 `normalizeArticleBlockText`（`\s+`→`" "`）把整张表压成一行；复现输出 `TABLE_NEWLINES 0`。初版 A5-01 的表格证据由 seed 直写 `ArticleRepository`、绕过 `extractArticle`，因此**该证据无效**。修复：`normalizeArticleBlockLines` + `pushBlock(..., { preserveLines: true })`；内容哈希仍用折叠版本，故既有 `content_hash` 不失效（单测断言两种写法哈希相同）。
  2. **结构保护过弱**：仅比较标记多重集，`SEPARATOR_INJECTION_ACCEPTED`、`MARKER_REORDER_ACCEPTED` 均被接受。修复：按元素顺序比较 + 拒绝调用方声明的受保护字面量；view 侧对“骨架不匹配的缓存串”改为不渲染该串（第一轮记作 `failed`，第二轮改为单列 `rejected`）。
  3. **中文源被判为外语**：`SAME_LANGUAGE zh -> false`、`zh-Hans -> false`（仅 `zh-CN` 命中），导致中文源发起付费调用并被当作模型输出展示。修复：`isSameTranslationLanguage` 按语言+书写系统/地区判定。
  4. **恢复路径死锁与不一致展示**：版本行/状态行 completeness 分歧可同时显示“正文提取不完整”与“全文翻译完成”；旧模型缓存行被当作当前模型译文；不可重试 deferral 使 A→B→A 回退永久不可译；`releaseTranslationClaim` 从不递增 `retry_count`（退避恒定）；未知 `finish_reason` → `provider_contract_changed` 后无任何生产环境释放路径（`clearProviderCircuit` 无调用方）。修复：可变 completeness 参与判定（历史版本按自身行）、`preference` + `historical` 计数与徽标、article deferral 可重试、retryable release 递增 `retry_count`、新增 `translation-recovery.ts` 并只在保存翻译设置/写入 DeepSeek 密钥后调用。
- 复查证据：修复后 full Vitest `76 files / 817 tests passed`（新增 17 例，含真实 `extractArticle` 多行表格、哈希稳定性、语言同一性矩阵、骨架不匹配降级、`historical` 计数、可变 completeness 与历史版本路径、A→B→A 可恢复、circuit 释放、两条路由的释放断言）；targeted browser 新增 `s5-article-extracted`（块来自真实 `extractArticle`，表格实测渲染 4 行 × 3 列）与 `s5-article-historical` 两个场景后 **495 checks / 0 FAIL**。

#### S5 第二轮独立审查与复查（2026-09-14）

- 审查方式：第二轮为对抗式独立审查（`subagent`，任务 `1526b18d-c42d-4312-a318-a1b828d9a021`，要求本地探针复现、不接受“已实现”声明、并检查证据是否被夸大）。审查者在自己只写 `.tmp/`、不做 git 写操作的前提下复核了未提交工作树；审查期间实现者正在编辑，故其首份报告中的“tree RED”对应的是编辑中间态（`rejected` 已加入产品代码、测试期望尚未同步），该中间态随后已消除。
- 逐条判定：①表格行保留/哈希不变/其余块路径不变 `PARTIALLY HOLDS`（哈希等价性被证明而非抽样，但新编码引入单元内换行→幻影行）；②结构保护可达且无绕过 `HOLDS`（经真实 job 复现）；③同语言不付费 `HOLDS`（`zh`/`zh-Hans` 修复后被强化）；④provider/model 偏好与 `historical` `HOLDS`；⑤`isCurrent` 判定 `HOLDS`；⑥deferral 可重试 + 退避 `PARTIALLY HOLDS`（可恢复成立，注释所称“增长退避”被证伪）；⑦circuit 释放 `HOLDS`（仅两条 POST 路由可达）。
- 第二轮复现并已修复的缺陷：1) 表格单元内换行变成幻影行（`Berth | Status\nAE7\nsince 06:00\n| Open\nMD2 | Closed` 渲染 5 行、单元数 `[2,1,1,1,2]`）→ 逐单元空白归一化；2) `zh-yue`/`zh-cmn` 被判为 `zh-CN` 同一语言（零调用展示原文）→ 地区子标签限定 2 字母/3 位数字，其余需完全一致；3) deferral 释放不带 `nextRetryAt`（6 次循环 `retry_count` 1→6、`next_retry_at` 恒 NULL、立即重抢）→ 统一走 `translationDeferralRetryAt`，并修好“测试自己传 `nextRetryAt` 因而看不见该缺陷”的失真测试；4) `rejected` 未接线（无浏览器场景、计数混入 `failed`）→ 独立计数 + `s5-article-shape-mismatch` 场景；5) projected cost 按原始文本低估（41 行表 1757 估算字符 vs 6602 实际，约 3.76×）→ 改按占位符保护后文本估算；6) `translation: {}` 空补丁也清零熔断、释放抛错报 500 → 仅在补丁非空时释放 + best-effort 包装；7) seed 无运行目录隔离（`pnpm seed:s5-browser .` 会把 `provider:"deepseek"`/`succeeded` 的 fixture 行写进保留库）→ 拒绝 `.tmp` 之外的运行目录（除非显式 `S5_SEED_ALLOW_OUTSIDE_TMP=1`）；8) 零写入快照不含 `provider_runtime`（看不到原地 UPDATE）→ 快照加入行数与全表状态串。
- 第二轮如实留作待授权/待办（不当作通过）：见下“有意未修”第 1、2、3 条。
- 第二轮复查证据：`pnpm typecheck`/`pnpm lint` exit 0；full Vitest `76 files / 824 tests passed`；`pnpm build` exit 0；targeted browser **12 场景 / 585 checks / 0 FAIL，末版 harness 连续 3 次 PASS**；浏览器窗口内 `provider_usage`/`deepseek`/`translation`/`sync_runs`/`article_fetch`/`translation_cache`/`provider_runtime` 增量全部为 0，外发 HTTP(S) 0，console error 0，API 5xx 0。G 序列以计划 §4.3 G 的等价脚本 `.tmp/s5-gate.ps1` 从版本断言到三条 `git diff --check` 端到端执行并输出 `GATE_G_SEQUENCE_ALL_PASS`（exit 0）；该脚本本次修复了一处自身缺陷：计划片段里的 `node -e 'require("node:fs").mkdirSync(".tmp",…) 在 Windows PowerShell 下被剥离嵌套双引号（`require(node:fs)` → SyntaxError），此前该步骤从未真正跑通，现与版本断言同样规避嵌套双引号，偏差已写入脚本头注释。
- 交付提交：`493f93e`（`fix: S5 review repairs for article translation plus acceptance wiring`，30 files changed / +2412 −68）。推送后按 `gh -R rallsix66/Shipping-HOT` 复核：PR #1 仍为 `DRAFT`/`OPEN`、base `main`、head 即 `493f93e`、`mergeable`，head 上 `statusCheckRollup` 数量为 **0**，`gh run list -R …` 最新运行仍为 2026-09-10 的 `34427819949`/`34427971620`/`34428408421`，**本轮 push 新增 CI = 0**。注意本机 `gh` 默认解析到无关上游仓库 `newsnext/newsnow`，PR/CI 查询必须显式 `-R rallsix66/Shipping-HOT`（已写入 `AGENTS.md`）。
- 有意未修并如实记录（不当作通过）：
  1. **不可重试的块级失败仍无产品级重排**（第二轮发现，设计缺口）：结构保护拒绝（`translation_placeholder_changed`）、`translation_output_truncated` 等失败行 `retryable=0`，`claimTranslationWork` 拒绝重抢，而 `requeueTranslationFailures` 目前无生产调用方（仅测试），因此补救只能靠人工或既有机制。**现有可用机制**：`ARTICLE_TRANSLATION_CONTRACT_VERSION` 参与 `translationSourceHash`，提升该契约版本会使既有失败行身份失效、块重新变为 pending 并被 Job 重译——但这是**全量重译**（成功行同样失效）且属需评审+预算的动作；另一条是经明确授权后新增“显式重排”。**故意不新增自动重排**，因为它会成为新的付费触发器，且 `provider_attempt_unknown`（可能已付费）正是按“不重复付费”被设计为终止态。
  2. **`initShippingTables` 每次 GET 执行 3 次 upsert**（既有行为，非本阶段引入）；`getDetail` 对未知 `versionId` 静默回退当前版本（路由守卫 + UI 配对守卫缓解）；`provider_usage.source_scope` 同一 UTC 小时内可能聚合为 `mixed`（封存 T3D 语义）。
  3. **仍有未覆盖的既有计费路径**（第二轮指出，S5 未改）：无 `lang` 声明的中文页 → `sourceLanguage: "auto"` → 全部块照常付费（已明示接受）；`FeedItem` 无语言字段，Feed title/summary 路径按传入值判定，中文标题仍可能付费；历史版本 `language` 曾硬编码为 `null`（版本不可变）且**未回填**，故已存库的中文文章仍按 `auto` 继续付费。以上均属既有语义，本阶段不放宽/不扩张来源策略，也不新增回填迁移。
  4. **`historical` 行计入 `status: complete`**：`completedCount = translated + historical + originalSameLanguage`，因此全为历史缓存的版本会显示 `全文翻译完成`；同一行同时显示 `其中历史缓存（非当前模型）N`，UI 不把历史缓存冒充当前模型输出。当前设置只允许 `deepseek`/`deepseek-v4-flash`，现实中需先有旧模型缓存行（如 `deepseek-v3-legacy`）。此项为显示口径权衡，未修改状态语义。
  5. **`retry_count` 会随重试周期增长**（第二轮 LOW）：退避上限 60 分钟，不会活锁、不产生 Provider 调用；未做计数上限。
  6. **缓存成功行仍按“已成功即不再付费”处理**（`findSuccessfulBatch` 的 provider/model 偏好只过滤 pending/failed，成功行回退命中）：更换模型后旧模型译文会被复用而不会自动重译，UI 以 `历史缓存（非当前模型）` 如实标注，读取视图与 Runtime job 使用同一偏好，故不会出现“视图说完成、job 仍在重译”的分歧；如需按新模型重译，需新的明确授权（不属本阶段）。
  7. **`translation_output_truncated` 对单版本保持不可重试**（见第 1 条）。
- 衍生待办（如实记录）：`finish_reason` 更严格的 fail-closed 校验位于共享 Provider/合同层，同样作用于已封存的 Feed title/summary 真实路径，故既有 `VERIFIED_LIVE` Feed 证据需在获授权后重验；在此之前不声称 Feed 真实调用已按新校验重验。结构保护的强化（拒绝分隔符乱序/注入、拒绝字面量注入）仅对声明了 `protectedTerms` 的调用生效，当前只有 article 块、T3D 诊断调用与测试服务声明该字段，FeedItem title/summary 不声明（无标记、守卫为 no-op），故该强化未改变 Feed 路径的既有语义。`.tmp/` 顶层的临时日志与旧版 harness 产物已在 2026-09-14 的授权清场中删除（不作为证据引用）；末版证据为 `.tmp/s5-browser/s5-article-browser-evidence.json`、`.tmp/s5-browser/s5-article-manifest.json` 与末版 harness 的三次运行日志 `.tmp/s5-browser/e2e-final-run1..3.txt`。

#### S6 商业船期 — `DEFERRED / NOT_REQUIRED_FOR_CURRENT_SCOPE`（2026-09-14，业务范围调整）

- **最终状态：`S6 = DEFERRED / NOT_REQUIRED_FOR_CURRENT_SCOPE`。** 这不是失败，也不是 blocker，而是业务范围调整。
- **正式原因**：当前业务由货代负责订舱、排船和承运人选择。Shipping HOT 不承担商业班期搜索或订舱决策。系统的责任边界从货代提供船名/航次后开始，通过既有 Vessel Search、canonical vessel identity、AIS tracking、Voyage/ETA 等能力进行在途跟踪。因此 Commercial Schedule 不属于当前本地 V1 完成条件。
- **真实工作流**：`货主 → 货代（订舱 / 排船 / 选择承运人）→ 船名（有时含航次）→ Shipping HOT（vessel identity → tracking / voyage / ETA）`。承运人不固定、不存在固定承运人名单，我方不负责选择船期。
- **本轮不做**：承运人名单收集、lane-first Provider 调研、COSCO/SITC/RCL/OOCL 等逐家船期 API 调研、Commercial Schedule aggregator 调研、商业班期 entitlement 调研、S6-B 实现。为关闭 S6 也没有重新研究 VesselAPI / AISStream / GFW / ETA / CNYPG / Commercial Schedule 与 ETA 的概念区别——这些结论全部 `INHERITED`。
- **`DEFERRED` 不等于能力永久删除**：只有业务出现“在交给货代之前，也想提前查看未来可订船期”时才重新开启 S6（需新业务输入与独立授权）。A6-01～A6-08 保留为重新开启时的验收定义，当前不作为待执行工作、不计入完成条件、不新增研究计划。既有边界不变：Commercial Schedule 保持 `NOT CONFIGURED / ENTITLEMENT-DEPENDENT`，AIS/VesselAPI ETA 不冒充商业班期，Real Mode 无 `mock-schedule` 占位。
- **影响**：S7 不再等待 carrier/lane 输入，直接按“船名开始跟踪 + 资讯集成 + 港口/天气/日历”的干净本地集成验收推进（见计划 S7 节与本节 S7 记录）。文档同步：`docs/plans/shipping-hot-standalone-content-2026-09-10.md`（阶段表、S6 节、§8.2 F09、遗留承接表）、`docs/architecture.md`（新增 S6 业务边界，并修正 S1 一节中“article/translation/calendar/schedule 均未实现”的过期表述）、`AGENTS.md`（当前轮与 guardrail 的 S6 状态）。
- **交付**：docs-only 提交 `docs: defer commercial schedule for forwarder-led workflow`；未合并、未部署、retained DB 未操作、stage push 新增 CI = 0。

#### S7 干净本地集成验收 — `S7 = PASS / FROZEN`（2026-09-14 验收；2026-09-15 closeout 封口）

- **最终状态：`S7 = PASS / FROZEN`（2026-09-15 封口）。** 验收对象是最终待合并候选版本（本阶段提交所在 HEAD），在隔离目录 `.tmp/s7-local` 上完成：全新隔离目录 + 隔离 SQLite（**未使用保留库 `.data/shipping-hot-v3.sqlite3`**）、fresh local initialization、schema v13 migration、restart persistence、production build（`dist/output/server/index.mjs`）、production server、Windows localhost（`127.0.0.1`）、System Chrome + CDP（未安装 Playwright）。Docker 保持 `UNVERIFIED / FUTURE`，不是 S7 blocker。2026-09-15 只做最后一次 closeout（未重做技术验收、未重审 S5、未跑 S5 gate、未重新研究 VesselAPI/AIS/GFW/ETA），修复独立审查报告的真实缺陷后封口；完整封口记录见本节的“S7 closeout 封口记录（2026-09-15）”。
- **验收方法**：严格按 `evidence inheritance + change-impact revalidation` 执行，**未重新验证 V3/S4/S5**。INHERITED = GFW Vessel Search / canonical vessel identity、AIS tracking、Voyage/ETA、Feed、Weather、Calendar、Article 原文、S5 全文翻译、Provider/Secret/Runtime/Cache/Usage 与 S5 的 gate/browser 证据；S7 NEW = 整个本地产品作为完整 App 能否干净运行；IMPACTED = 仅 S7 集成过程中真实改动的代码。
- **S7 发现并修复的真实缺陷（2 处）**：
  1. **详情路由不可达（产品缺陷）**：`src/routes/{vessels,ports,voyages}.$id.tsx` 未使用 `_` 前缀，被 TanStack Router 生成为对应列表路由的子路由（`getParentRoute: () => VesselsRoute` 等），而列表页组件不渲染 `<Outlet/>`，因此 `/vessels/$id`、`/ports/$id`、`/voyages/$id` 只渲染列表页，详情页永不挂载；`/feed/$id` 因为既有 `feed_.$id.tsx` 的 `_` 命名而正常，所以既有 smoke 只覆盖 `/vessels` 等列表路由时看不出该问题。修复：重命名为 `vessels_.$id.tsx` / `ports_.$id.tsx` / `voyages_.$id.tsx`，route id 同步为 `/vessels_/$id` 等（URL 与页面内 `<Link to="/vessels/$id">` 不变），`src/routeTree.gen.ts` 由构建重新生成（`/vessels/$id` 重新成为顶层路由）。
  2. **Real Mode 船名搜索错误地返回 500**：`createUnavailableVesselSearchProvider`（未配置 Vessel Search 凭证时的真实状态）抛裸 `Error`，绕过 `server/api/shipping/search/vessels.get.ts` 的 `ProviderError` 映射，UI 无法走既有“数据源异常（code）”路径。修复：改抛 `ProviderError("provider_unavailable", …, 503)`，API 返回结构化失败码，UI 显示 `搜索数据源异常（provider_unavailable）`，仍 fail-closed、不伪造结果、不触发任何 Provider 调用。未新增错误码、未改动共享 provider 契约语义。
- **IMPACTED tests**：`server/providers/vessel-search.test.ts`、`server/database/vessel-search.test.ts`、`server/search/vessel-watchlist.test.ts`（26 tests passed）在修复期间先行；随后只跑一次完整 S7 closeout gate。全量测试数量保持 `76 files / 824 tests`（与 S5 相同：本次修复未新增/删除测试）。
- **closeout gate 结果（2026-09-14，只跑一次）**：`pnpm install --frozen-lockfile` ✅、`pnpm build` ✅、`pnpm typecheck` ✅、`pnpm lint` ✅、full Vitest **76 files / 824 tests passed** ✅、`git diff --check` ✅、clean isolated DB initialization / schema migration / restart persistence ✅、production browser acceptance ✅。**未重跑 S5 专项 acceptance，也未重跑 S5 gate**（S5 代码未被本阶段改动）。**该次 gate 在 2026-09-15 closeout 修复后重跑一次，结果见下方封口记录。**
- **browser acceptance 结果（2026-09-14 版本）**：`scripts/e2e-s7-integrated.mjs`（`pnpm test:e2e:s7`，配套 `scripts/s7-local-seed.ts` / `pnpm seed:s7-local`）在隔离库上 **137 checks / 0 FAIL**（Flow A 35、Flow B 22、Flow C 26），另含初始化/种子/重启/边界/零增量/清洁度阶段；最终 harness 版本连续 2 次 `PASS`（含提交后在受测 tree 上的复核运行），S7 期间累计**连续 5 次 `PASS`、0 FAIL**。**该版本的计数在 2026-09-15 closeout 修复后为 147 checks / 0 FAIL（Flow A 40 / B 22 / C 27），见下方封口记录；计数上升来自新增覆盖，不是改写既有断言。**
  - Flow A（船名 → 身份 → 跟踪）：`/vessels` 列表同时列出同名两船且 id/IMO 各不相同（`9876543` vs `9876551`，无同名错绑），搜索框输入船名走 provider-free 缓存命中返回 canonical 身份（`IMO 9876543` / `MMSI 413000111`，`cacheHit=true`），详情页显示 IMO/MMSI/目的港/航速与 AIS 最新位置（`22.4707, 113.9207`，来源 `AISStream`）、Voyage 航次号 `S7E`、ETA（由 voyage 记录渲染）、目的港解析为 `蛇口`；无 MMSI 船舶如实显示 `Unavailable (No MMSI)`，未知航次的所有 ETA/目的港字段均为显式占位（`—`/`暂无官方信息`），未伪造任何日期或港口；未解析查询返回 503 + `provider_unavailable`，UI 显示如实不可用且**不产生任何搜索结果行**。
  - Flow B（资讯集成）：Feed list → 文章详情（in-app 点击进入，URL 正确）→ 原文 / 中文 / 原文 / 中文 三种阅读模式 → 6 块中 5 块当前模型译文 + 1 块历史模型缓存被标注 `历史缓存（非当前模型）1`，`translation.status = complete`、`versionId` 版本作用域正确；deep-link refresh 回到原文模式且不伪造译文；back navigation 回到列表。**S5 acceptance 未重跑，S5 BLOCKED 项未变。**
  - Flow C（港口/天气/日历）：港口列表与详情（`CNSHK`/蛇口、拥堵 18 小时、相关资讯）、Weather 卡片窗口切换（72h→24h 时浪高/风速按存储的 `WeatherDetail` 重算）、`/calendar` 年度参考日历（月份前后切换、年份下拉、国家全选/取消、五国齐全、泰国不完整声明与“未录入不代表没有假日”如实呈现）、以及 `/`、`/events`、`/settings`、`/voyages` 路由加载；**未重追** MY 2027 / TH 2027 / PH Gazette / JMA / 八港 coverage。
  - 边界与零增量：窗口内 `provider_usage`（含 `deepseek`/`translation`）、`sync_runs`、`translation_cache`、`provider_runtime`（行数与原地 UPDATE 状态串）、`ais_positions`/`ais_latest_positions`、`article_versions`/`feed_articles`、`voyages`/`vessels`/`ports`/`feed_items` 增量**全部为 0**；外发 HTTP(S) = 0；`console errors = 0`；`uncaught runtime errors = 0`；`API unexpected 5xx = 0`；Mock 泄漏到 Real Mode = 0（3 行 mock 诱饵以 raw SQL 写入隔离库以证明读路径过滤非空断言）；保留库（`shipping-hot-v3.sqlite3` / `shipping-hot-v3-browser.sqlite3` / `p7-final-seal-20260904.sqlite3` / `provider-secrets.json`）哈希与尺寸前后一致；Real Mode 无任何能力回退到 `mock`。刻意的未配置 Provider 探针记录 2 条预期 503（单独计数）。
- **证据**：`.tmp/s7-local/s7-integrated-evidence.json`（含 phases、flows、counters before/after/delta、retained DB before/after、expected provider responses、failed checks 空数组）、`.tmp/s7-local/s7-local-manifest.json`（fixture 期望与 provenance 说明）。fixture 是**合成确定性数据**（real-lineage `source_type` 以真实触发 Real Mode 读过滤），**不是**抓取的真实 Provider 数据，也不是实时调用证据；其 `searchFixture` 缓存行以未配置 Real Mode 实际报告的 provider id（`unavailable`）落库，代表“此前已抓取的身份结果”，因此可在零外发前提下验证 canonical identity 读取路径。
- **如实记录、S7 未改（不作为通过项，交由后续范围决策）**：
  1. **`/calendar` 只暴露 bundled 年度参考日历**（与 2026-09-09 已记录的“用户移除了运营缓存 UI 入口、`/calendar` 仅挂载参考视图、legacy 组件保留但未挂载”一致，S7 是**复核该既知状态**而非新发现）：`pages.tsx` 中的 provider 运营日历页 `CalendarPage` 为导出但无任何路由的不可达代码。是否恢复该页面属产品/范围决策，且现行范围中 provider 日历完整性本就 partial/BLOCKED，故 S7 只记录事实，不新增路由、不删代码。
  2. 上文“有意未修”第 1～7 条（S5 封存项）继续有效，S7 未触碰。
- **未改动的封存 blocker**：S2 coverage、S3 MY 2027、S4 real samples、S5 real long-form 保持 `BLOCKED`，既未修改也未阻塞 S7 PASS；Docker `UNVERIFIED / FUTURE`。
- **交付与边界**：本阶段代码/脚本提交 + docs-only 记录提交推送到当前 `codex/shipping-hot-standalone-first-pass` 分支与 draft PR #1；**未合并、未部署、未推送 `main`、未操作保留库**，stage push 新增 CI = 0。S8 最终合并准备未开始、需单独授权。

##### S7 closeout 封口记录（2026-09-15）

- **判定：`S7 = PASS / FROZEN`。** 本轮只做最后一次 closeout：未重做 S7 技术验收、未重审 S5、未重跑 S5 gate、未重新研究 VesselAPI/AISStream/GFW/ETA。
- **Independent Review = `PASS`（独立、只读）**：审查范围限 IMPACTED + NEW 面。首次审查报告 **6 项真实缺陷**（含 1 项破坏性）；修复后由同一审查者限定范围复核，逐项 `CLOSED`，并报告其自身发现引入的 **1 项新缺陷**（typecheck 失败），按审查者给出的最小修法修复后复核 `CLOSED`、无其他新缺陷。审查者不重审 S5、不重跑任何 gate。
- **修复的真实缺陷（全部在验收脚本/seed，**产品代码未改动**）**：

| # | 级别 | 缺陷 | 修复与证据 |
| --- | --- | --- | --- |
| 1 | High | `E2E_S7_DIR=<repo root>` 时 `DB_PATH` 等于保留库，Phase 1 的 `rmSync` 会删除保留库，事后哈希校验只能报告无法阻止 | 模块加载期强制 `RUN_DIR` 位于 `<ROOT>/.tmp` 之下 + 在任何删除前拒绝 `RETAINED_DATABASES` 路径（逃生阀 `E2E_S7_ALLOW_OUTSIDE_TMP=1`）；反向验证 `E2E_S7_DIR=<repo root>` → 退出码 1、保留库 SHA256 仍为 `1B62A6F04D05…` |
| 2 | Medium | harness 从未访问 `/voyages/$id`（详情分支为死代码），列表断言在详情路由回归时仍通过 | Flow A 实际导航 `/voyages/<voyageId>`，断言 URL 保持、`.detail-two` + `返回航次列表` + `航次详情`、航次号 `S7E`、存储的 `CNYTN`/`CNSHK`、不落入列表/空态 |
| 3 | Medium | `startServer` 展开 `process.env`，本机凭证会让未配置探针真实调用付费 Provider，而浏览器 CDP 外发断言看不到服务端外发 | 删除 11 个 Provider 凭证环境变量 + 固定 `SHIPPING_VESSEL_SEARCH_PROVIDER=gfw`，并把覆盖边界写入 `evidence.hermeticity`（`browserEgressInterception` / `serverEgressBound`） |
| 4 | Low | `snapshotCounters` 漏 8 张表（`events`、`calendar_events`、`article_blocks`、`vessel_metadata`、`vessel_search_cache`、`voyage_eta_history`、`port_directory`、`app_metadata`） | 补齐计数并新增 3 条零增量断言；现 22 个计数键增量全为 0 |
| 5 | Low | 72h 天气断言等待静态按钮文案，恒真 | 点击切回 72h 并断言存储值 `浪高3.1` / `风速51.0` |
| 6 | Low | seed 用 `.includes(".tmp")` 子串判断，会接受 `C:\anything\.tmp\prod`、`<repo>\.data\.tmp\x`，且不拒绝已存在数据 | 改为 `<ROOT>/.tmp` 前缀校验 + 目标库已有业务数据（或非 Shipping HOT 库）且无 `s7-local-manifest.json` 时拒绝（只读探测；逃生阀 `S7_SEED_ALLOW_OVERWRITE=1`），harness 的全新空库仍允许；3 项反向用例逐条验证 |

- **新增缺陷（修复引入，已关闭）**：seed 只读探测误用 `NativeDatabase.Database` 命名空间导致 `pnpm typecheck` 失败（`tsx` 运行不受影响）；改为 `InstanceType<typeof NativeDatabase>` 后 `pnpm typecheck` 退出码 0，审查者复核 `CLOSED`。
- **closeout gate 结果（2026-09-15，修复后只跑一次）**：`pnpm install --frozen-lockfile` ✅、`pnpm build` ✅、`pnpm typecheck` ✅、`pnpm lint` ✅、`git diff --check` ✅、S7 production browser acceptance ✅ **147 checks / 0 FAIL**（Flow A 40 / B 22 / C 27；22 个计数键零增量、外发 HTTP(S) 0、unexpected 5xx 0、预期 503 2、uncaught 0、`console errors` 0、保留库哈希与尺寸前后一致）。**full Vitest：`76 files / 823 passed / 1 failed`**，失败项与 S7 无关且先于本次改动存在——见下条。**未重跑 S5 专项 acceptance，未重跑 S5 gate。**
- **预先存在的外部缺陷（如实记录，不在 S7 授权修复范围，未修改）**：`server/runtime/weather-alert-sync-job.test.ts > returns failed with stale last-known data without archiving it` 自 2026-09-15 起失败。证据：(a) 把本次两处脚本改动全部 stash 回 `4551bfc`（干净 HEAD）后同一测试**同样失败**，可复现；(b) 该测试 fixture 使用固定 `publishedAt = 2026-09-01T00:00:00.000Z`，official 类新鲜度窗口为 14 天（`shared/shipping-rules.ts` `maxAgeDays`），故 `current_until = 2026-09-15T00:00:00Z`；(c) `listFeedItems({ view: "current" })` 按 `visibility='current' AND julianday(current_until) > julianday(now)` 过滤（`server/database/shipping.ts`），该条在 2026-09-15 当天被降级为 history，断言得到空数组。即日期边界型时间炸弹，2026-09-14 的同一 gate 因此曾为 `824 passed`。**处置：不修改测试或产品代码（超出 S7 授权范围），列为待决项——需要单独授权才可把该 fixture 的时间改为相对时间。该待决项已于 2026-09-15 按单独授权修复（只改该测试文件、未用相对时间），见文末 post-freeze maintenance 记录。**
- **已接受的非阻塞限制（审查建议，明确不修）**：`runSeed` 无超时、`stopServer` 未清理 5 秒计时器、`navigate` 的 `reload` 参数当前未被使用、evidence 中 `expectedProviderResponses` 直接引用活动数组、`未知` 接受条件较宽、5xx 仅按 URL 子串分类且非 `/api/` 的 5xx 不计入。
- **Neat Freak closeout = `PASS`（限定范围）**：`S7 = PASS / FROZEN` 只在本记录（`docs/status.md` 为唯一权威）+ 计划阶段表/S7 结果 + `AGENTS.md` 约束摘要中陈述且互不矛盾；`docs/architecture.md` 只保留路由命名约定（无计数）；无 S7 计数残留（`137`/`Flow C 25` 已无现役引用）；保留区与残留文件仅 `s7-browser`/`s7-local`/`s5-gate.ps1`/`s5-gate-version.js`/`ShippingHot-WebDiagnosis-20260908`，4 个临时交接文件（`s7-commit-1..3.txt`、`pr-body-current.md`）在确认 untracked + `.gitignore` 忽略后删除；保留库与 `provider-secrets.json` 未触碰；未新增长期记忆。
- **交付**：closeout 修复提交 + `docs: freeze S7 after final closeout` 记录提交推送到 `codex/shipping-hot-standalone-first-pass` / draft PR #1；stage push 新增 CI = 0（最新仍为 2026-09-10 的 `34428408421`）；**未合并、未部署、未推送 `main`、未操作保留库**；S8 未开始、需单独授权。
- **post-freeze maintenance（2026-09-15，S7 判定不变）**：封口后 full Vitest 出现的 `server/runtime/weather-alert-sync-job.test.ts > returns failed with stale last-known data without archiving it` 失败，经确认为**预先存在的 wall-clock-dependent test fixture**（fixture 固定 `publishedAt = 2026-09-01`，而该断言原先默认用 `new Date()` 读取，14 天 official 窗口于 2026-09-15 到期），**不是产品缺陷、也不是 S7 缺陷**。按单独授权只修改该测试文件：注入受控 `TEST_NOW = 2026-09-01T00:10:00.000Z`，使业务执行时钟与断言时钟完全一致（未使用 `Date.now()`、未改成“今天减 N 天”的相对日期、未放宽 14 天窗口）。验证：该测试文件 4/4 passed、full Vitest 恢复 **76 files / 824 passed / 0 failed**、`pnpm typecheck` / `pnpm lint` / `git diff --check` 全绿；无产品代码、schema 或新鲜度规则变化，故未重跑 build、S7 browser、S7 acceptance、独立审查、Neat Freak 或 S5 gate。**`S7 = PASS / FROZEN` 不变**，S7 未重开也未重判，该失败不再带入 S8。

#### S8 最终合并准备 — `S8 merge preparation = COMPLETE / WAITING_FOR_FINAL_MERGE_AUTHORIZATION`（2026-09-15）

- **本轮授权范围**：final docs consistency、final workflow readiness、PR #1 readiness、DRAFT → READY 决策、merge 前最终静态核对。**未授权 merge**，也未 push `main`、未 deploy、未操作服务器、未触发 final CI。
- **基线（无 drift）**：`main` = `6f0a22cb271c4504237798f806d6695ee49bdd08`（remote `refs/heads/main` 实测）；PR #1 base = 同一 SHA（`baseRefOid` + `baseRefName = main` 实测）；stage branch = `codex/shipping-hot-standalone-first-pass`，S8 前受测候选 head = `7de3c62`，S8 的**唯一配置变更提交** = `46b298a`（workflow），其后为 docs-only 提交（`0c9d7ed` 与 S8 closeout 提交 `39d28bc`；按仓库既有约定，docs-only 提交不预先声明 SHA，也不改变受测/受审状态）；S8 开始时 PR #1 = OPEN / DRAFT / MERGEABLE / `mergeStateStatus = CLEAN` / `statusCheckRollup = []`，结束时 = OPEN / READY FOR REVIEW / MERGEABLE / `CLEAN` / `statusCheckRollup = []` / 未合并；`S7 = PASS / FROZEN`；full Vitest `76 files / 824 passed / 0 failed`；保留库 4 个文件哈希未变。若 `main` 变化即停止并报告 base drift，不自行 rebase/merge。
- **唯一技术缺口与修复（final workflow）**：原 final CI 只有 Ubuntu 工程门禁，缺“在交付环境重放已冻结的隔离端到端”。只在既有唯一 workflow `.github/workflows/shipping-hot-checks.yml` 内新增 job `e2e-windows`（+49 行、无删除、未新增第二个 workflow、未改 `checks`、未改 S7 harness 语义、未开发新 E2E）：
  - `needs: checks`、`runs-on: windows-latest`、`timeout-minutes: 30`；Node `24.15.0`、pnpm `10.30.3`、`pnpm install --frozen-lockfile`、`pnpm build`、`pnpm test:e2e:s7`。
  - **不注入任何 Provider secret**（无 `GFW_API_TOKEN` / `AISSTREAM_API_KEY` / `VESSELAPI_API_KEY` / `DEEPSEEK_API_KEY` 或其他凭证）；隔离目录、凭证剥离、provider-free 确定性 seed、保留路径守卫、外发断言与零 Provider/usage/runtime 写入断言仍全部由已有 harness 负责，未新建第二套 fixture/harness。
  - 仅新增一个非阻断诊断步骤报告实际浏览器路径（harness 按标准路径找 Chrome，Edge 兜底，`E2E_CHROME` 可覆盖），便于首次真实运行失败时定位。
  - 证据：`actions/upload-artifact@v4`（`if: always()`）只上传 `.tmp/s7-local/s7-integrated-evidence.json` 与 `s7-local-manifest.json`；不上传 SQLite 库、Provider 秘密、全量 server log、`.env`、S5 保留证据或用户本地诊断目录。
  - 触发与安全不变量不变：唯一触发仍是 `on: push: branches: [main]`（无 `pull_request` / `pull_request_target` / `workflow_dispatch` / `schedule` / `workflow_run` / 标签触发 / 阶段分支 push，无 `[skip ci]`）；`permissions: contents: read` 与 `concurrency: group: shipping-hot-main / cancel-in-progress: false` 原样保留；两个 job 同属**一个 final CI run**。
- **本地静态核对（未重跑 S7 本地验收 / full local gate / S5 / 独立审查 / Neat Freak，原因：只改 workflow）**：YAML 解析通过；`trigger keys = ["push"]`、`push.branches = ["main"]`；禁用触发为空、无 `tags:`；`permissions`/`concurrency` 未变；`.github/workflows/` 仍只有一个文件；无 `secrets.*` 引用、无 Provider 凭证名；`e2e-windows` 调用既有 `pnpm test:e2e:s7`；`git diff --check` 通过。
- **已完成**：main/base 无 drift；`S7 = PASS / FROZEN`；final workflow 单入口；final CI 内容 = Ubuntu `checks` + Windows 隔离 S7 E2E；server deploy = `NOT_RUN`；Docker = `UNVERIFIED / FUTURE`；**stage push 新增 CI = 0**；PR #1 已 DRAFT → READY FOR REVIEW 且仍 unmerged。
  - **本轮发现并修好的 readiness 缺口（重要）**：唯一 final workflow `Shipping HOT checks` 在 GitHub 上处于 `disabled_manually`，若直接合并，`push → main` **不会触发任何 final CI**（静默通过，违反 A8-02/A8-03 与 §7.3.5“合并前确认唯一最终检查 workflow 已重新启用”）。已用 `gh workflow enable shipping-hot-checks.yml` 重新启用为 `active`；启用本身不等于测试、不补跑中途 CI，实测启用后 Actions run 列表无新增（最新仍为 2026-09-10 `34428408421`）。
  - 旧发布入口 `docker.yml` / `release.yml` 保持 `disabled_manually`，且这两个文件由本分支的合并**删除**（`git diff origin/main...HEAD -- .github/` = `D docker.yml`、`D release.yml`、`A shipping-hot-checks.yml`），所以合并后 `main` 上只有一个 workflow 文件、只有一个入口。
  - 其他前置条件实测：`main` 无 branch protection（API 404）、rulesets 为空、仓库 `actions/permissions.enabled = true`（`allowed_actions = all`）、`.github` 下无其他自动化文件；启用后的 workflow 触发仍只有 `on: push: branches: [main]`。
- **尚未执行**：merge；final main CI；deploy；live verification。
- **如实限制**：workflow 只监听 `push: main`，故 `e2e-windows` **无法在合并前预演**；其依据是静态核对 + 已冻结的本地 Windows S7 证据（147 checks / 0 FAIL），首次真实运行发生在合并之后。final CI 失败时：立即停止、不 deploy、不重跑碰运气、不删测试，先定位真实原因。
- **合并流程（需用户下一次明确授权）**：先复核 `main` 仍为原 base、PR head 未变、PR mergeable、workflow enabled 且仅 `push: main`、无其他自动发布 workflow；使用 **merge commit**（不 squash、不 rebase，保留阶段提交历史）；合并后记录 merge SHA，等待该 SHA 的唯一 `Shipping HOT checks` run，确认 `checks` 与 `e2e-windows` 均 PASS、artifact/证据正常、无第二个 release/docker workflow。只有 merge + final CI 全绿后才可写 `merged = PASS` / `final CI = PASS`；`deployed` / `live verified` 继续 `NOT_RUN / 后续待授权`，Docker `UNVERIFIED / FUTURE`，不写笼统“全部完成”。

#### 计划外维护 — 前端渲染性能修复（Aurora 背景 / 呼吸点 / logo 光晕）— 2026-09-15

- **触发与授权**：用户报告本机开发态下“上下滚动与切换版块卡顿、首页消息滚动卡顿，启动项目后整机变慢”，并明确选择全量修复。本维护**不在 S0–S8 计划内**，属用户直接指示的计划外缺陷修复；未触碰 schema、迁移、Provider、Runtime、Translation、Secret、API 语义或部署面。
- **定位（实测，非推断）**：系统 Chrome 无头实例 + CDP（`renderer = ANGLE (NVIDIA GeForce GT 730, D3D11)`，真实 GPU 而非软件光栅化；视口 1904×929；深色主题；页面内容就绪并静止 2.5s 后采样）。修复前：首页 **33.6 fps 空闲 / 29.5 fps 滚动**（屏蔽 WebGL 后 68.2 / 61.6，即背景每帧约吃掉 14ms），背景每帧一次 `drawArrays`；`/feed` 41.1 / 37.5；`/settings` 74.9 / 72.7。结论：`AuroraBackground` 的全屏 fbm 着色器（每像素约 25 次噪声求值）在**每一路由常驻**，且浅色主题（画布 `opacity: 0`）与关闭动效时仍继续绘制。诊断脚本与每轮 JSON 证据保留在 `.tmp/perf-diagnosis-20260915/`（未跟踪，被 `.gitignore` 忽略）。
- **改动（3 改 1 新增；已含独立复审后的修复）**：
  - `src/components/shipping/aurora.tsx`：新增 `FRAME_INTERVAL_MS = 1000/20` 限帧（60Hz 显示器上正好每 3 帧绘制一次，开销摊薄约 2/3）；所有绘制由 `getState()`（`visible = 深色主题`、`animate = enabled && visible`）与 `document.hidden` 把关；**关闭动效时不再逐帧绘制，而是定格一帧静帧**（保住修复前的静态观感，同时把每帧开销降到零），浅色主题下画布不可见则完全不绘制、由 CSS 渐变底接管；`resize()` 后立即失效节流、静止态当场补画一帧；新增 `enabled` 属性（默认 `true`，保持既有调用语义）。
  - `src/hooks/useReduceMotion.ts`（新增）：**三态**动效偏好——`null` 跟随系统 `prefers-reduced-motion`，`true`/`false` 为用户显式覆盖（若只用“用户 OR 系统”，系统开启 reduce-motion 时顶栏按钮会变成点不动的死按钮）；显式 `import` jotai/jotai-utils（不依赖 unimport 自动导入）并使用 `atomWithStorage(..., { getOnInit: true })`，首帧即按已保存选择执行；同步切换 `documentElement` 的 `reduce-motion` 类。
  - `src/components/shipping/app.tsx`：顶栏新增“关闭动效”开关（稳定的 `aria-label` + 反映实际状态的 `aria-pressed`）；`MotionConfig` 改为 `reducedMotion={reduceMotion ? "always" : "user"}`；`<AuroraBackground enabled={!reduceMotion} />`。
  - `src/styles/globals.css`：`.status-dot.pulse` 由动画 `box-shadow`（非合成器属性，每帧重绘）改为 `::after` 光环，只动 `transform/opacity`；`.brand-mark::after` 由 `conic-gradient + filter: blur(12px) + 9s 无限旋转` 改为静态径向渐变光晕（删除 `@keyframes spin-slow`）；`@media (prefers-reduced-motion: reduce)` 与新增 `.reduce-motion` 均停用跑马灯与光环动画。
- **验证（改动后）**：用 `SHIPPING_RUNTIME_ENABLED=false` 起 `pnpm dev --port 5210`，同一 CDP harness 采样，全部结论落盘为 `.tmp/perf-diagnosis-20260915/verify-*.json`。**隔离性更正（重要，原记录有误）**：这一轮**并没有**跑在隔离库上——启动时虽然设了 `SHIPPING_DATABASE_PATH=.tmp/dev-verify/...`，但 `pnpm dev` 不认该变量：`nitro.config.ts:12-16` 明确说明 db0 按**进程工作目录**解析 `.data/<name>.sqlite3`，`SHIPPING_DATABASE_PATH` 只对 CLI smoke 工具有效。实测证据：验证期间保留库 `.data/shipping-hot-v3.sqlite3` 的 mtime/hash 在 `11:37:45` 再次变化（`466adac2cab70892` → `3BF3704BE101C71C`，长度仍 `5607424`），而 S7 种子生成的 `.tmp/dev-verify/.data/shipping-hot-v3.sqlite3`（401408 字节）并未被该 dev server 使用。结论：本节的渲染数据来自**保留库数据集**（与修复前基线同一环境，因此前后可比性反而更好），但**该轮验证再度写入了保留库**。真正的隔离方式是使用隔离 **cwd** 跑生产服务器（S5/S7 harness 的做法），已写入 `AGENTS.md`。
  - 首页（深色、动效开）：空闲 75 fps、滚动 75.1 fps，绘制 **18.8 次/秒**，逐帧间隔 p50 13.3ms、p95 14.2ms、max 15.2ms、>25ms 帧 **0/376**；`/feed` 75.2/75 fps、p95 13.6ms、>25ms 帧 0/376。
  - 关闭动效（本地开关）：`auroraDark=true`、画布 `opacity=1`（**画布仍在，只是定格**）、`reduce-motion` 类生效、绘制 **0 次/秒**、75 fps、p95 13.5ms。
  - 系统 `prefers-reduced-motion: reduce`（CDP `Emulation.setEmulatedMedia`，无本地开关）：同上——`auroraDark=true`、`opacity=1`、绘制 0 次/秒、74.8 fps。另有截图 `.tmp/perf-diagnosis-20260915/verify-system-off.png` 目视确认背景仍是深蓝/青色环境光（**不是近黑纯色**）。
  - 系统 reduce-motion 下点击顶栏开关（真实点击）：第 1 次点击 → `aria-pressed=false`、`localStorage=false`、绘制恢复 **18.8 次/秒**（证明按钮不再是死按钮）；第 2 次点击 → `aria-pressed=true`、`localStorage=true`、绘制回到 0。
  - **修复前对照（早前一轮，保留库环境）**：首页 33.6 fps 空闲 / 29.5 fps 滚动、背景每帧一次 `drawArrays`；屏蔽 WebGL 后 68.2 / 61.6。**限制（如实记录）**：无头 Chrome 无 vsync，75 fps 是吞吐量而非本机 60Hz 上的 vsync 量化值，且隔离种子库的数据量与保留库不同，故两组绝对值不可直接相减；可比的是同一环境内的“绘制频率/帧间隔”与修复前后的量级差。
- **独立对抗性复审（2026-09-15，read-only subagent）**：复审结论为“无 blocker，可以保留”，并给出 2 项真实缺陷 + 若干项；处置如下（未处置项已说明理由）：
  - **F1（真实缺陷，已修）**：关闭动效/系统 reduce-motion 时整块画布消失，深色主题退化成近黑纯色（等于把“不要动画”误当成“不要背景”）。**改为定格一帧**；证据见上（`auroraDark=true`、`opacity=1`、`draws=0` + 截图）。
  - **F2（真实缺陷，已修）**：系统 reduce-motion 下顶栏开关成为死按钮且 `aria-pressed` 误报。改为三态显式覆盖；证据：系统 reduce-motion 下点击即可把动效打开（`stored=false`、绘制恢复 18.8/秒）。
  - **F3（已修）**：首屏忽略已保存的开关（仍创建 WebGL 上下文并画几帧）→ `getOnInit: true`。
  - **F4（已修）**：状态记录里的 p50/p95 与“点击往返”缺留存证据 → 本轮全部结论落盘 `verify-*.json` 与截图。
  - **F5（已修）**：注释宣称 24fps 而实际只有 18.8 → 常量改为 `1000/20` 并如实描述。
  - **F6（已修）**：`resize()` 重置绘制缓冲后最多要等一个节流间隔才重绘 → `resize()` 内失效节流并对静止态补画。
  - **F9（已修）**：开关无障碍名随状态翻转 → 改为稳定 `aria-label="关闭动效"` + `aria-pressed`。
  - **F10（已缓解）**：新 hook 原先依赖 unimport 自动导入，而 `vitest.config.ts` 是另一套 unimport 配置 → 改为显式导入（`useDark.ts` 同类历史隐患未动，超出本次范围）。
  - **F7（不修，已知取舍）**：关闭动效时 rAF 仍以空回调存在（早退，成本微秒级）。引入启停状态机会增加“静止/恢复”路径的缺陷面，收益极小，故接受并如实记录。
  - **F8（复审判定无缺陷，未改）**：`.status-dot.pulse::after` 层级、溢出与配色均无问题。
  - **F11（已按用户指示处置；其“合并前确认”前提已被后续事实取代）**：复审指出本次修复若停留未提交、而 PR #1 直接合并，则修复不会进入 `main`。**用户已明确指示：提交并推送到当前分支**（`codex/shipping-hot-standalone-first-pass`），故本维护产出 `perf:` 代码提交 + docs/rules 提交两次推送。**但实测发现 PR #1 已于 2026-09-15T02:57:44Z 由用户 `rallsix66` 合并进 `main`（早于本次推送）**，因此这两个提交只落在阶段分支上、`main` 未包含本次修复——见本节末“PR #1 合并与 final CI 的后续事实”。
- **门禁**：`pnpm typecheck` exit 0；`pnpm lint` exit 0；full Vitest **76 files / 824 passed / 0 failed**；`pnpm build` exit 0；`git diff --check` exit 0（三个改动文件与新增 hook 的换行符已对齐工作区既有 CRLF 约定，无整文件行尾噪音）。**S7 干净本地集成验收在修复前与复审修复后各跑一次，两次均 `147 checks / 147 passed / 0 failed`**（末次 `phases.totals`：`checks 147 / passed 147 / failed 0`、`runtimeErrors 0`、`unexpectedApi5xx 0`、`expectedProvider5xx 2`、`externalRequests 0`；`freshInit.schemaVersion 13`；Phase 6 四个保留文件 `before`/`after` 完全一致，保留库基线 `3bf3704be101c71c|5607424`）。改动涉及每个路由的外壳 UI，故按 `AGENTS.md` 要求重跑该 harness（其断言不引用 aurora/marquee/status-dot/`aria-pressed` 选择器，`147` 计数未变）。
- **S7 首次重跑的 FAIL 与真实原因（如实记录，重要）**：第一次重跑出现 **1 项 FAIL** —— `retained .data\shipping-hot-v3.sqlite3 unchanged`（`0076d763f3d31f7a|5570560:…`）。原因是本次维护开始时按用户要求在同一工作区启动了 `pnpm dev`（PID 27152），其常驻 Runtime 持续写同一个保留库：实测该文件在 75 秒内由 `5570560` 增长到 `5607424` 字节、mtime 前进（`11:24:46 → 11:26:46`），并被该进程独占锁定（`Get-FileHash` 报 “being used by another process”）。停止 dev server 后保留库立即释放并冻结（`hash16 = 466adac2cab70892|5607424`，此后在验证轮又被写到 `3BF3704BE101C71C`，原因见上一条“隔离性更正”），S7 重跑 `PASS`。即**该 FAIL 由并行运行的 dev server 造成，与本次代码改动无关**，同时也确认 S7 的保留库不变性断言是有效门禁而非噪音。
- **本轮如实记录的产品事实（不在本次修复范围，列为待决项）**：默认 `pnpm dev` 直接使用保留库 `.data/shipping-hot-v3.sqlite3`（`.env.local` 未设置 `SHIPPING_DATABASE_PATH` / `SHIPPING_DATA_MODE`），且**该变量对 `pnpm dev`/`pnpm start` 无效**（db0 按 cwd 解析），因此本地开发态会持续写入保留库；要做只读/隔离演示只能用隔离 cwd 跑生产服务器（S5/S7 harness 的方式）。该行为属既有开发约定，本次未修改，已把边界写入 `AGENTS.md`。
- **Neat Freak / 洁癖 收尾（2026-09-15，已完成，非 pending）**：本环境存在真实 `neat-freak` skill，已加载并按其完整路径执行。事实面状态：代码 = changed-and-verified（typecheck/lint/Vitest/build/S7 全绿）；运行态 = 本地验证完成、未部署（`NOT_RUN`，部署不在本轮授权内）；文档 = changed-and-verified（本节即记录，`docs/architecture.md` 未被本次改动影响，无过期描述）；规则 = changed-and-verified（`AGENTS.md` 的 `pnpm dev` 命令补上“会持续写保留库、跑 S7 前须停”的边界——本次维护正是踩了这个坑）；记忆 = not-applicable（本环境无独立 agent 记忆面，长期约束落在 `AGENTS.md`）；工作区 = 已审计（`git status` 仅 3 改 1 新增 + 两处文档；未跟踪诊断证据全部在 `.tmp/` 内且被 `.gitignore` 忽略；无秘密进入改动文件——`sk-` 命中的是 `mask-*` 误报）。全仓扫描确认 `spin-slow`/`pulse-dot` 无残留引用，`.status-dot.pulse` 旧 box-shadow 动画已不存在。
- **边界与不变项**：本维护未调用任何真实 Provider 做验证（渲染结论全部来自本地无头 Chrome 测量；隔离验收来自既有 S7 harness 自身的凭证剥离机制与 `SHIPPING_RUNTIME_ENABLED=false`）；未改 schema/迁移/Provider/Runtime/Translation/Secret/API 语义；本维护本身未直接推送 `main`（推送的是分支，实测新增 CI = 0），最终经用户明确授权以 PR #2 的 merge commit 进入 `main`（见文末）；`.data/` 保留库 4 个文件在 S7 期间哈希未变。**`S7 = PASS / FROZEN` 不因此变化**；S8 的 merge 已由用户于 2026-09-15 完成，本文件与 `AGENTS.md` 中“PR #1/#2 未合并 / 等待合并授权”的表述已被文末实测事实取代。
- **本次未执行**：deploy / live verification；S5 专项 acceptance 与 S5 gate（S5 代码未动）。
- **PR #1 与 PR #2 的合并及 final CI（2026-09-15 实测，已替代本文件原先的“未合并/待授权”表述）**：
  - **PR #1**：`state = MERGED`、`mergedAt = 2026-09-15T02:57:44Z`、`mergedBy = rallsix66`、`mergeCommit = 96886948a906bda0b273c8da458a185a41887ad6`、base 仍为 `6f0a22cb`（**无 base drift**）、head = `d4e679e`。final CI run `34923163109` **两个 job 全绿**（`checks` 02:57:48→02:58:56；`e2e-windows` 02:58:58→03:01:03，含 “S7 isolated acceptance” 与证据上传 success）→ `merged = PASS` / `final CI = PASS`，此前“`e2e-windows` 合并前无法预演”的限制就此解除。
  - **PR #2（本次性能修复）**：按用户指示从 `main`（`9688694`）拉出 `codex/shipping-hot-render-performance`，把本次三个提交 cherry-pick 过去（新分支树与已全面验证的 `9980cf9` 树 `git diff` 为空，故门禁与 S7 结论直接沿用）；分支 push 与 PR 创建实测新增 CI run = **0**。**已按用户明确授权合并**：`state = MERGED`、`mergedAt = 2026-09-15T05:46:24Z`、`mergedBy = rallsix66`、`mergeCommit = efe170f135bdf2cebab01d5d00f718df2c4956dc`（merge commit，符合约定）、base 仍为 `9688694`（无 drift）、head = `50a43bd`。其 final CI run `34934104496`（`main` @ `efe170f`，`push` 触发）**两个 job 全绿**：`checks`（05:46:28→05:47:34，install / build / typecheck / lint / tests / whitespace 全部 success）与 `e2e-windows`（05:47:38→05:49:52，“Build production server”、“S7 isolated acceptance (production build + system Chrome)”、“Upload S7 isolated acceptance evidence” 全部 success）。
  - **结论**：**`main` 现已包含本次渲染性能修复**（`merged = PASS` + `final CI = PASS` ×2）。`deployed` / `live verified` 仍为 `NOT_RUN`（未授权、未执行），Docker 仍为 `UNVERIFIED / FUTURE`；不得写“全部完成”。

## 论坛主帖提取修复候选（2026-10-19，待父审/未安装）

在HEAD`777007073f184d025147eb19f8ece86858e68362`之上完成未提交最小修复：`defuddle-0.19.2-dom-v3`只在明确第一页Discuz详情结构与首帖身份配对成立时，把安全快照中的首帖正文交给Defuddle contentSelector；不含域名/文章ID/标题特判，不关闭全局噪声清理，不混入回复。非第一页/歧义/主帖被原安全边界排除时提示选区。旧hidden/role/display、无资源快照、PRE/表格、选区/元数据版本及后端/许可边界保持不变。

原创夹具先红后绿，23论坛用例；隔离全新frozen install/scripts、build/typecheck/lint/正式插件构建、240相关/1504全量通过（3既有Windows跳过）、3原生smoke均exit0。现有rg仅追加到检查子进程Path，未改系统设置。用户桌面93508字节原HTML只读离线回放：五段340字在snapshot/Defuddle/纯文本逐字、顺序、次数均完整；独立正式bundle同结果。最终391字仍有35非空白字符的附件提示/关闭控件（含分隔多43字符），不宣称纯净全文/全部论坛覆盖。

正式候选目录`.tmp/clipper-forum-v3-20261019/snapshot/.tmp/clipper-package`；content.js SHA256 `ad174d9fd407b46b64d0a618ba12abaaba361da6384c89b8da1b613e64bfc7e6`。原用户包8文件、桌面原件、.gitignore不变；status此前内容完整保留。未提交/推送/更新PR/安装/切换5173/操作旧DB/调用付费/启动24h。父审、真实Chrome/GUI/S7仍pending/NOT_RUN；R2整体BLOCKED与来源计数保持不变。[报告](evidence/clipper-forum-2026-10-19/report.md) / [证据](evidence/clipper-forum-2026-10-19/summary.json) / [真实Neat Freak](evidence/clipper-forum-2026-10-19/closeout.md)。

## 论坛主帖父审P2修复候选（2026-10-19，dom-v4待复核/未安装）

dom-v3被父审发现排序/筛选query可将前置回复误当主帖。本次未提交最小修复仅支持默认未筛选第一页：pretty URL只准page，forum.php只准mod/tid/page，解码后精确小写键且每键一次；其他键、重复、大小写变体及ordertype=0等均提示选区，不解释排序。全局敏感URL规则未改，authorid匹配auth故各模式仍拒绝；其他合规过滤URL可用selection/metadata。审计版本`defuddle-0.19.2-dom-v4`。

3反例先红；81论坛（本轮新增58）、298相关、1562全量通过（3既有Windows跳过）、fresh frozen install/scripts、build/typecheck/lint/正式构建/3smoke均exit0。独立正常包64项检查通过；原93508字节HTML五段340字仍在snapshot/Defuddle/plain逐字、顺序和各一次完整，最终391字/35非空白附件提示残留不变。新content.js SHA256 `12cef13d2863623b6fc9aaa9e15e2bccd6776898ffa9dce7210b283c84040630`；独立目录`.tmp/clipper-forum-v4-p2-20261019/snapshot/.tmp/clipper-package`。

旧用户包8文件、dom-v3候选、原HTML、.gitignore和status已有字节保留；无提交/推送/安装/服务或旧DB操作/付费/网络设置变更。父审复核、真实Chrome/GUI/S7仍pending/NOT_RUN，R2整体BLOCKED和计数不变。[P2报告](evidence/clipper-forum-p2-2026-10-19/report.md) / [证据](evidence/clipper-forum-p2-2026-10-19/summary.json) / [真实Neat Freak增量](evidence/clipper-forum-p2-2026-10-19/closeout.md)。

## dom-v4父审与本地交付授权（2026-10-19）

父会话已关闭排序/筛选P2并给予离线限定通过；用户于2026-10-19 15:44 UTC+8明确批准本地提交并更新现用插件。已审dom-v4代码、测试与正式包摘要核对一致；交付执行仅允许content.js变更（预期SHA256 12cef13d2863623b6fc9aaa9e15e2bccd6776898ffa9dce7210b283c84040630），备份后更新，不代替用户重新加载Chrome。现有298相关/1562全量与其他门禁为提交前受控快照证据，未宣称提交后重跑；父审不等于真实Chrome/GUI/S7或R2整体通过。实际提交、钩子、备份及更新结果记录在本机`.tmp/clipper-delivery-dom-v4-20261019/`交付收据；服务保持原版本，仅只读健康检查，禁止推送/PR更新/合并/部署。

## dom-v4本地提交与用户包更新结果（2026-10-19）

已按用户明确授权在`codex/shipping-hot-r2`完成本地提交`40629587e22d8932df105962ec214530e4054414`（父提交`777007073f184d025147eb19f8ece86858e68362`），仅14个本轮文件；原.gitignore及status无关改动未提交。pre-commit实际执行`npx lint-staged → eslint --fix`成功（exit0，未跳过）；生产/测试/配置7个已审输入摘要保持一致，钩子仅规范status空行/行尾，已将工作区原有status字节恢复保留。298相关/1562全量等门禁仍为提交前受控源码快照证据，提交后仅核验提交内容与摘要/钩子，未重跑或改写为clean-SHA门禁。

已备份现用插件全部8文件至`.tmp/clipper-delivery-dom-v4-20261019/backup-package`，再仅更新`.tmp/clipper-private-abb1b99/.tmp/clipper-package/content.js`。实际SHA256 `12cef13d2863623b6fc9aaa9e15e2bccd6776898ffa9dce7210b283c84040630`，磁盘dom-v4标识确认；其他7文件、manifest/权限/固定公开ID及`http://127.0.0.1:5173/feed`接收地址不变，无新增host权限。旧content.js备份SHA256为0628839376a48ce100d233b87909f868b0e703858df9ee3a59463aa72d5d0325。现有接收服务只读GET /feed返回200/HTML；原server入口摘要不变，未重启或替换服务。7个SQLite文件及SecretStore文件摘要不变，未打开SQL连接或改记录，原桌面HTML也未变。

本机收据`.tmp/clipper-delivery-dom-v4-20261019/delivery-result.json`记录提交/钩子/备份/包核验/健康及Neat Freak增量。未推送、更新PR、合并、部署或代替用户操作Chrome；磁盘更新不证明Chrome已加载，新包须由用户手动重新加载后再试，真实GUI/S7仍pending。35非空白字符附件提示残留及R2整体BLOCKED保持不变。此结果条目保留在工作区，连同原有.gitignore/status改动如实交接；未清理任何既有现场。
