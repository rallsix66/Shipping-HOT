# 蛇口港单次执行确认单 — 已完成受控真实试跑

2026-11-17（Asia/Shanghai）。**执行侧单样本“分析→保存→新进程读回”限定PASS，结果交审；R3整体未通过、S7 NOT_RUN。** 用户已审的thinking-disabled代码保持，另按明确决定在原real登记常量记录这一次真实材料/环境/plan，不新增平台。

1. **材料与依据**：仅蛇口港 `/ywgg/1199` 对应38字符标题＋147字符单段摘录，标题/摘录hash及payloadHash与已核范围相同。用户[单次材料例外](../r3-shekou-real-first-run-20261117/user-one-off-exception.md)及[人民币执行金额决定](../r3-shekou-real-first-run-20261117/user-cny-execution-decision.md)均已记录；没有网站AI许可或通用授权，不用202字符summary/详情全文，不重新包装私人剪藏。
2. **服务与报价**：官方`https://api.deepseek.com/chat/completions`、`deepseek-flash`，显式`thinking:{type:"disabled"}`。2026-11-17[官方人民币报价](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)高峰输入未命中2元/百万、输出8元/百万，非高峰1/4；预算按高峰未命中估算，无汇率转换或缓存/赠额假设。
3. **上限与实际费用**：用户对两项可同额的提问回复“试用就用10块”，本次单次/月池均**10 CNY**，仅本单使用。既有输出上限256/2048/256、最多5次/零付费重试保持。五步保守投影**0.362092 CNY**；实际4次、输入1959/输出264，usage折算并记账**0.00603 CNY（estimated）**。供应商明确扣费金额未返回，actual保持null；unknown0，不能把账单缺失写成unknown模型结果。逐步plan及实际结果见[cost-projection.json](cost-projection.json)。
4. **独立环境与精确版本**：既定`D:\try one\Shipping HOT\.tmp\worktrees\r3-real-ingress-20261117\.tmp\explicit-analysis-runs\shekou-1199-001\analysis.sqlite3`。仅导入该材料及必要来源/日期审计，`isFixture:false`、CN-P09、excerpt_only，所有Intel源/后台/翻译保持关闭。实际itemId/versionId/contentHash、DB主文件dev/ino及plan指纹均已形成并核对，见[实际身份记录](../r3-shekou-real-first-run-20261117/result.json)。材料原文、密钥、DB和完整stdout都只留本地受限忽略目录。
5. **验收结果**：真实预筛1＋抽取1＋评分2全部completed，4条分析/回执/attempt持久化，无第五次或付费重试；execute退出后全新进程show成功且精确相同，owner正常排空释放。非政策按`event_type_not_policy`跳过，政策记录0。
6. **业务限制与剩余**：识别2022-11-03 14:00 SCT/CCT/MCT恢复闸口交提箱，firstParty=true、official=false；不补原文未给的时区。模型taxonomy为`port_closure`、ports为空、严重度3，需在历史恢复语境人工理解；不是当前封港或当前风险，也未完成规范港口映射。当前剩余为供应商实际账单未取得及这些业务复核限制，不追加模型调用/开发。单样本成功不等于R3整体通过。

[真实报告](../r3-shekou-real-first-run-20261117/README.md)包含身份、费用、读回及必要验证。登记文件lint/typecheck、原依据专项19/19通过；其余已审92/92及构建等复用，不重跑S7。真实Neat Freak与状态同步完成；已审成果纳入一次本地提交，5173未操作，无推送/合并/部署/R4/R5。
