# Feed 蛇口港运营通知摘录 — 定向只读核查

> 当前单次决定（2026-11-17）：用户已就本标题＋147字符摘录授予一次试跑例外，不再要求额外第三方证明；这不等于网站许可。下文原第三方依据缺失保留为事实，不再是本次阻断理由。当前已按后续CNY10授权完成4次真实调用、保存及新进程读回；旧401只是历史前置记录，见[用户决定及实际结果](../r3-shekou-real-first-run-20261117/README.md)。

2026-11-17（Asia/Shanghai）。**找到可复核的历史运营摘录；尚未确定一条已接纳、可送模的真实版本。当前发送范围为0。** 本次只查蛇口 Feed 配置、已有相关证据和明确定位的原存档，没有全源扫描、抓取、重新包装私人剪藏或打开保留库。

## 精确候选与版本边界

- 历史通知身份：`https://www.portshekou.com/ywgg/1199`；内容为2022-11-03 SCT/CCT/MCT恢复闸口交提箱服务的运营通知。用于历史资料分析，不代表当前港口状态，不重开已延后的历史天气回放。
- 已存列表：[ywgg.html](../r1-5-4-eligibility-2026-10-12/raw-cn-p09/ywgg.html)，751–771行附近，唯一 `a[href="/ywgg/1199"]` 的 `.item`；`.bus_desc` 为运营摘录。当前文件 **67,026 bytes**、SHA256 **`2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4`**。
- 已存详情：[ywgg-1199.html](../r1-5-4-eligibility-2026-10-12/raw-cn-p09/ywgg-1199.html)，当前 **31,963 bytes**、SHA256 **`0f5e9eb8a46f7dba5d929cc9904fc48ac5392932fc9ff7d5a8fef87136ac9c06`**。详情存在不扩大可保存或可发送范围。
- `.bus_desc` 空白归一化后 **147字符**、UTF-8 SHA256 **`f8d7dcf3b01a29e8ec4227b2979a8f8c70d6c918c08765a183caba4d03261761`**；按现 Feed 的 `.item.text()`/空白归一化/280字符截断算法，只在内存重算得到202字符 summary，SHA256 **`187ef0a0540efc6c4ce0260387b5ca1635ad8c3a8fdec66d4ef3791ab5cf627d`**。两者不是同一段payload，不能混用hash。本轮没有把正文/摘录另存或导入新库。
- [fetched-at.txt](../r1-5-4-eligibility-2026-10-12/raw-cn-p09/fetched-at.txt)明示2026-10-12抓取后脱敏csrf-token；相邻[sha256.txt](../r1-5-4-eligibility-2026-10-12/raw-cn-p09/sha256.txt)的列表 `89712281…`、详情 `885a7932…` 是**脱敏前**摘要，不能当作当前文件hash。上述当前字节和两种摘录hash均在新独立工作树只读重算相符。
- [历史Feed证据](../../live-verification.md)的“S2 First Controlled Real Batch — 2026-09-11”证明当时蛇口5/5入库及重启回读，但无逐条内容/版本/hash；旧batch1/batch2隔离库当前未找到。不能据总数推定本条已存 FeedItem/article 版本。本轮不要求追齐旧Feed/article ID。后续获准导入后再形成并核对 **Intel itemId/versionId/normalized contentHash** 和最终plan；文件/摘录hash不冒充这些尚未形成的身份。

## 原始使用依据与缺项

`server/providers/feed.ts:77–98` 将源限定为运营公告、`port_notice`、`port-shekou`；articlePolicy为 `excerpt_only`，notes仅确认公开访问，无完整转载/持久化书面授权。`server/services/article-service.ts:27–35,119–135` 把文章摘录进一步限制为一个段落、最多280字符；[历史使用条件矩阵](../../v3-real-provider-matrix.md)仅覆盖有界title/summary/source-link验证。配置与上述历史批准可证明存读边界，**没有证明允许向指定AI服务发送**。

S4状态记录还保留真实article成功样本0、蛇口当次 `fetch_timeout/source_unavailable`；不能把已有 excerpt_only 配置写成真实文章版本成功落库。`readIntelMaterial` 明确没有 FeedItem bridge；不能把 Feed ID 或 article version 当作 Intel version。

统一所需的外部依据为：一份可核实的有权使用依据和明确审定记录，绑定这份文件/摘录、受审定的分析用途、服务、可发送范围、有效期与撤销。**一项“Shipping HOT航运资讯分析”使用依据可映射到预筛/抽取/评分/追加评分四类步骤，无须四套授权流程。** 本轮没有取得该依据，不把公开可读、excerpt配置、人工勾选或hash当作AI许可。

推荐下一步审定对象为上述147字符的单段运营摘录加对应标题，范围不超过现有一个段落/280字符合同；这只是候选范围，**尚未形成获准的实际payload**。原使用依据与确切版本、最终标题/摘录组合和服务确定后，再计算实际payload hash与完整五步plan。若仅批准另一种202字符Feed summary，须独立绑定该内容，不能复用147字符hash。

## 人工预期草案与放行前置

资格补齐前：零模型、零新增费用、零政策写入。资格补齐后的人工预期草案：

- 识别为港口运营方关于自己作业安排的历史第一方通知；只支持SCT/CCT/MCT闸口交提箱，不外推船舶作业、引航、全港停航或当下运营状态。
- 业务可能相关，需按实际获准摘录判定；不把运营方自述当政府正式天气预警。未明示时区不能称原文写明UTC+8；历史日期及闸口安排不推算成当前预警或政策生效日。
- 非政策港口资讯可以完成分析、持久化与进程重启读回，政策应按真实类型跳过（`event_type_not_policy`）；不为演示填造文号或强求policy created。若另要政策正向入库，应另选足够的政策原件。
- 结果应显示原材料精确身份/可读摘录、模型/端点/prompt、四或五步实际调用数、精确回执及本次/历史/估算/unknown费用。模型实际字段和严重度由人工复核，不伪造确定数值。

**当前执行确认单见[单条试跑准备](../r3-real-trial-preparation-20261117/README.md)。** 后续已固定候选为对应38字符标题＋147字符单段摘录，并只读核实2026-11-17官方DeepSeek报价、完整prompt及五步费用投影；不沿用MY-C01旧例。送模原始依据仍缺，真实版本/最终plan须在获准导入后形成；本轮支出0，不导入、不登记批准、不配置密钥/预算、不调用模型。
