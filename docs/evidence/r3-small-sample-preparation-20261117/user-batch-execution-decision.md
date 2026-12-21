# A02—A07精确批次：用户一次性材料及执行决定

2026-11-17（Asia/Shanghai）。来源为本会话用户最新消息，记录用户决定，不虚构消息ID或网站许可。

用户原话：

> 同意A02—A07六条材料按核对表列明的标题及摘录范围，用DeepSeek进行本批一次性分析。
>
> 每条上限0.40元，批次总上限2.40元，最多30次模型调用，零付费重试。
>
> 先修正审查指出的年份和国家参考问题。允许先执行并交付结果对照；人工参考答案由我另行确认，未确认前不报告准确率。

本决定只覆盖下面六条精确材料的一次航运资讯分析；一项用途包含现有预筛、抽取、评分及可能的追加评分。沿用已确认方案的DeepSeek官方`deepseek-flash`、`https://api.deepseek.com/chat/completions`，显式`thinking:{type:"disabled"}`，输出上限256/2048/256/256/256，最多每条5次、六条合计30次，零自动或新增付费重试；不额外模型测连，不更换服务或模型。不宣称取得网站AI许可，也不扩展至其他材料、批次或重试。

原件为既有`docs/evidence/r1-5-4-eligibility-2026-10-12/raw-cn-p09/ywgg.html`，SHA256 `2a430d2ea492963037286bf69a1db117dcff54274a94e47980abfe7dff8124a4`。各条均取唯一`a[href="/ywgg/<id>"]`的.closest(".item")，分别对.bus_title及.bus_desc作text()/空白归一化/trim；A07仅取归一化摘录前116个Unicode字符，其他取所列完整单段。这里只记录定位和摘要，不复制正文。

- **A02 /1200**：23字符标题＋131字符摘录；标题SHA256 `618e6932302d0b58cb31f9aafcaca68ac6f23390e7400eeaf4c269d6475d4660`；摘录SHA256 `c48b43a69f2ebbd120a814fedff29e14722f35cb96ff7476d08be10609be3947`；canonical payload SHA256 `19501be940da30c8e79653e87a9d29366c5614146228ccb4b9b394f2dc2ba5aa`。
- **A03 /1202**：17字符标题＋215字符摘录；标题SHA256 `27da6c594e7713d3fe4845d842f54db8c1b2a60a796932bd791023c41e10f86d`；摘录SHA256 `5e4b33e9c8dcd5cace2dc6123b3c3b482390fc5de5d8781d01ed8af48eaa6560`；canonical payload SHA256 `061be1e023c36a34ab318a05a35a04d6d881ffb09a5af51069d22fcff2f3493d`。
- **A04 /1203**：25字符标题＋165字符摘录；标题SHA256 `353745d3fff938579173d5d88da2a10ca4092e4fa26b5be2217db876ec86ec09`；摘录SHA256 `243f6068d1b950c0c14dd356e089ff71a7d48be8f295e8b6622ad6940acaa7e8`；canonical payload SHA256 `d8958097697473dc71e4bf396f02d7ab26059bf2e94b9bf0ff3f8b45a3bf3e43`。
- **A05 /1201**：8字符标题＋173字符摘录；标题SHA256 `5cb90157f8a36c73f80f7583630b815e4199c5ef969c041533046f99767eeaa0`；摘录SHA256 `5a0f0be24cdb4a87b5c2e85111b33e3855450d909cbae93ad50b72db7ad969ff`；canonical payload SHA256 `a247a5b89ca93df37b2161c3008785d6a3a4120cf473fc439b43bf036b5e9648`。
- **A06 /2652**：19字符标题＋135字符摘录；标题SHA256 `12617fb7abc4f484a6bafab4cd7a379e9e8b657d813c7ec785d6a1b09665f241`；摘录SHA256 `7de0b3991acd17f59e74efa4b8607c5326e625d17c93b22e674815b457a774c8`；canonical payload SHA256 `90f6e476f363e9105da4e419b3ca70c3a1e35aabfd4d333ec3b3d134e5b89718`。
- **A07 /1204**：7字符标题＋116字符摘录；标题SHA256 `7683143b679155b1bcde6ba12ad09f1516ecfcc4b9e71213fb12f7b77fc63a0d`；摘录SHA256 `796bcc3ad6105cc8b4c0b9ab25be469a7f809050949375fba2e7f73395b7c4ef`；canonical payload SHA256 `0e1ff595c88aad636b1991c2eba8123f71867f100f1b86d7ffa1e3382d04fc8e`。

只向模型发送上述标题/摘录、既有固定提示和由该范围产生的受限抽取结果；不发送列表日期、来源目录信息、人工参考答案、本核对表、其他文章、详情全文或Feed summary。A01旧结果复用且0新增调用；A08—A10继续0调用，不在本决定中接纳。

执行前修正人工参考：A02/A03/A05实际payload缺年份，相关ISO时间参考改未知；A04—A07及A08国家参考不能靠来源目录补入，改未知；A06正文明确2023年，保留该年。来源显示日可以作为持久化审计元数据，不作为未发送的模型gold。所有人工参考仍待用户确认，不写human_confirmed，不计算准确率；不为修改参考而改动已批准payload。

本次金额为**CNY**。每条单次最多0.40，六条批次最多2.40；沿确认单使用六个独占隔离库，各专用月池不超过0.40，合计不超过2.40，不是新增跨库预算系统。2026-11-17官方高峰未命中价每百万输入2 CNY、输出8 CNY，六条最坏五步投影2.170712 CNY；执行前仍核对最终plan、币种和余量。不使用旧1199单次例外、旧库或剩余10元，不充值或扩大额度。usage折算金额仅作估算，供应商实际账单未取得则保留unknown/null。

唯一运行根：`D:\try one\Shipping HOT\.tmp\worktrees\r3-real-ingress-20261117\.tmp\explicit-analysis-runs\r3-accuracy-small-20261117`；六条分别为`a02`至`a07`子目录内的`analysis.sqlite3`。每条稳定执行号为`r3-accuracy-a02-001`至`r3-accuracy-a07-001`。获准后形成实际Intel版本、数据库身份和plan，再由现有固定登记绑定，不伪造身份、不由包内approved标记自行批准。

失败、unknown、已记账但业务落库失败均沿现有规则记实，不重发，不以换executionId/新库购买重试。分析保存后各自退出CLI，再以新进程show读回；不操作5173、不搬蛇口旧库。R3整体未通过、S7 NOT_RUN；不提交、推送、合并、部署或进入R4/R5。
