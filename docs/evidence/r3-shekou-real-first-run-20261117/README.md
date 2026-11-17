# 蛇口港历史资讯：单条真实试跑完成

2026-11-17（Asia/Shanghai）。**本轮独立审查限定 PASS：单条真实材料的模型调用、分析保存及退出后新进程精确读回通过，无需重跑。R3整体未通过、S7 NOT_RUN。** 本轮不升级为完整业务准确性、全R3或当前港口状态验收。

## 实际结果

- `executionId = shekou-1199-real-001`；DeepSeek官方`deepseek-flash`，实际请求明确`thinking:{type:"disabled"}`。
- 模型请求 **4次**：预筛1、抽取1、评分2；追加评分0、付费重试0。4个analysis均completed，对应4个receipt和4个attempt，unknown结果0、owner正常释放。
- 分析保存后原execute进程退出，**全新CLI进程show退出0**；材料版本、分析、回执、费用及policy结果与执行时精确一致。
- 非政策材料按`event_type_not_policy`跳过，policy_record **0**；全部Intel源禁用，没有后台或其他材料调用。

## 业务人工核对

模型识别SCT/CCT/MCT及**2022-11-03 14:00恢复交提箱**，`isFirstParty=true`、`isOfficialStatement=false`符合运营方历史自述性质。原始dateEvidence保留本地日2022-11-03、无时区/无源发布时间瞬间；导入时间另记，不冒充今天远程发布或抓取。

模型输出 port_closure，恢复与关闭尚未结构化区分。该材料是2022年11月3日的历史闸口恢复通知，不能据此判断当前封港或当前风险。模型`ports:[]`，规范港口ID未映射，SCT/CCT/MCT是码头简称而非三个独立港口；严重度3是该历史样本的AI/规则评分，**不是当前风险或告警**。这些限制如实保留，不改写模型结果、不追加付费纠错或扩展R4。

## 费用：估算与账单分开

用户在“单次/月池两项可同额”的提问后答“试用就用10块”，据此[记录本次单次和月池各10 CNY](user-cny-execution-decision.md)，没有换算旧USD额度。官方人民币高峰未命中价每百万输入2元、输出8元；五步保守plan投影 **0.362092 CNY**，实际四步的plan投影0.250862。[官方报价](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)于2026-11-17核对。

实际返回用量：预筛250/31、抽取815/177、评分447/28及447/28（输入/输出tokens）；合计输入1959、输出264。按登记单价折算并记账 **0.00603 CNY，basis=estimated**。供应商没有返回明确扣费金额，`actualCost=null`、完整实际账单金额未取得；不能把此值写成真实实扣。可能的缓存折扣未扣减估算。unknown结果0与账单金额缺失是两回事；历史复用费用0，unknown保守占用0。专用库按估算记账余量9.99397元，**余量不授予第二次试跑**。

## 精确身份和隔离

- itemId：`390f7235-9fc0-4b5f-a5ed-8b4b05bedad0`；versionId：`49fece2b-56e2-40f3-9635-7131078250f7`。
- contentHash：`cb783ed3aa6d299974d42bba8c5cc13382b73da16bd2a38bbbaaf4d3985f436f`；payloadHash：`bf7a9877512719ea149f6399a76d0da8616965d0a64dbccc7bed5abde2ad360a`。
- 最终plan指纹：`3a75058e40852a96f5792c05a398f32712e15852738989ba0f17428284ffd65d`，5个稳定请求身份在首发前登记。
- 唯一目录：`D:\try one\Shipping HOT\.tmp\worktrees\r3-real-ingress-20261117\.tmp\explicit-analysis-runs\shekou-1199-001`；DB=`analysis.sqlite3`，主文件dev/ino=`215677388 / 1407374883570015`。

真实材料只导入对应38字符标题＋147字符单段摘录，保存后重新核hash，未使用202字符summary/详情全文。`isFixture:false`、来源CN-P09、excerpt_only。原件、实际DB及execute/show完整输出均留在受限忽略目录，不复制正文或密钥进Git。

复用现有real结构，将**唯一用户审定快照及精确执行锚**加入`explicit-real-evidence.ts`的既有常量登记；不使用测试DI、自填包标志或全局放行，不改变verifier/去重/owner/回执逻辑。材料依据是[用户单次例外](user-one-off-exception.md)，**没有取得或宣称网站AI许可**；其他来源/文章/批次不获授权。

## 验证与收尾

实际执行与新进程show验证通过。单条登记文件lint、完整typecheck通过，现有真实依据专项 **19/19**；已审thinking-disabled **92/92**及build/full lint等复用，原始验证证据保持。本次仅同步独立审查结论、核对相关文档/JSON一致性及增量空白，未重跑测试、构建、S7或模型调用。源与日志摘要、版本、费用及人工限制见[result.json](result.json)和[verification.json](verification.json)。真实[Neat Freak Closeout](closeout.md)文档收尾已完成，全部现场保留。

5173工作树/构建/运行库/配置未操作，原核对基线为`781146e4e8302f092ffacc932247fde286ba16e7`、Git干净。本次提交以11b6a89为基线，已审关闭思考适配、精确单次例外/执行登记及对应文档纳入一次本地提交；不推送/合并/部署，不进入R4/R5。本次单条执行已经完成，不继续追加模型调用或开展新功能，全部既有证据保留。
