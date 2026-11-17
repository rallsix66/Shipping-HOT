# 单次真实执行批准：目录与数据库绑定修复

日期：2026-11-17（Asia/Shanghai）。修复基线 `75bab2345e1bdbfa7fe7f90238537c1424fa8678`，开始时工作区干净；沿用已与5173分离的 `r3-real-ingress-20261117` 工作树和分支。用户现已回传对 **`11b6a89bad0a418431647a07dee75da1f4ddbd09` 零付费接线及环境绑定窄修的限定 PASS，上轮问题 CLOSED**，见[独立审查结论记录](review-acceptance.md)。原测试及门禁证据不改写；R3整体未通过、S7 NOT_RUN，真实执行尚未批准。

## 问题与修复

原批准绑定精确材料/模型/plan，但只要求数据库位于允许根目录内。未执行的合成环境A连同plan复制到合法B时，B可能仍持有相同材料/计划身份，却使用另一份尚无回执的库。这不代表B获得了那次执行批准。

`ReviewedRealAdmission.runtimeBinding` 现在必填，绑定唯一 `directoryRealPath`、`databaseRealPath` 和主数据库文件 `databaseIdentity.dev/ino`。二者由同一只读 `realpath + normalize + stat({bigint:true})` helper取得；文件身份以十进制字符串保存，不转Number、不使用会随写入变化的DB内容hash，不新增表或库内UUID。无法核实身份时拒绝，不退化成“在允许根目录内就行”。

real plan、execute和policy-only在打开SQLite之前核对目录、路径及文件身份；写入口取得既有owner之后、实际open前再核一次，失败保留owner。实际打开核验返回的规范数据库路径。同一数据库正常写入/重开保持身份；复制目录、在原路径替换DB文件须重新取得明确的包外环境批准。普通show继续隔离检查与readonly，不把浏览升级为授权。

只复用现有owner、started、receipt/attempt；`runtimeBinding`进入材料证据及plan审批指纹，**不进入付费请求语义identity/logicalKey**，不改变failed/unknown禁重发、预算、取消/drain或政策补写约定。实际批准登记仍为空，未导入真实材料、配置真实密钥/预算或外呼，支出0。

## 关键离线回归

新 `scripts/intel-analyze-environment.test.ts` 仅使用原创合成数据和进程内测试依赖；生产CLI不从JSON、flags或env接收这些依赖，默认仍用空的外部审定登记。

1. A获准并plan后、尚未execute，将整个环境原样复制到合法B。B的real plan、execute、policy-only均返回 `real_runtime_approval_mismatch`：CLI数据库open/Provider计数不增，B的DB与plan hash不变，无receipt/attempt/analysis、owner或started。数据库核查仅在拒绝后由测试以readonly连接观察；产品路径没有开库，因此也未到读取key/付费claim阶段。
2. A随后正常4次假Provider分析并持久化；重复execute、show及policy-only不新增调用，show不改DB；正常写入后主文件身份仍与批准相同。
3. 同一A路径下把原合成DB保留另名、复制出字节相同的新主文件，因文件身份不同而拒绝；原合成文件保留。没有删除/移动用户保留库。

专项 **25/25**（新环境回归2 + 接纳合同19 + 默认拒绝/只读real CLI4）。完整门禁、最终源与日志hash见[acceptance.json](acceptance.json)，[真实Neat Freak](closeout.md)。原始日志在本副本`.tmp/execution-environment-checks/`，合成现场保留。

规定门禁：frozen offline安装核对、build、完整typecheck/lint exit0；完整Vitest **184 files / 2344 passed / 10 skipped / 0 failed**，相对修复基线新增2项，不改阈值或排除文件。本片空白检查通过；历史`origin/main...75bab234`仍为4363处/372文件的既有FAIL，不宣称整个旧堆叠G全绿。S7与上一轮浏览专项本轮NOT_RUN（无页面/路由改动）。

5173构建/运行环境不变，保留库未打开。不推送、合并、部署或进入R4/R5；没有新增样本、来源抓取、全局任务表或授权平台。
