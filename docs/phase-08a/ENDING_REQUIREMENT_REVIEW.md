# THE LAST WITNESS — PHASE 08A
## ENDING REQUIREMENT REVIEW

**状态：** 审查与待批建议；未更改结局配置或 `js/systems/endings.js`。结局正文继续作为 source-derived draft，不认定为正式通过的最终剧本。

## 当前优先级与公共判定

当前 evaluator 的优先级为 `THE LAST WITNESS → THE SILENT WARD → THE FINAL VERDICT → THE LOST TRUTH`。这意味着某些可疑行为会优先覆盖其他候选结局。没有最终结局选择按钮。FINAL VERDICT 和 LOST TRUTH 共用完整六组推理、Noah 指认、动机/过程说明、录音剪辑识别和 19 项支持证据要求。

### 四结局一致性表

| 结局 | 当前触发规则 | 与批准含义的一致性 | 问题 / 风险 | 当前可达性评估 |
|---|---|---|---|---|
| THE SILENT WARD | TES-004 已发现 + assessmentRequested + assessmentPrimary + 客观链未完成；生成 route candidate | 方向与 VAL-03 一致：依法申请评估、程序期间案件暂缓；文本明确不等于罪责判断或自动住院 | evaluator 目前不要求可验证的法定授权/请求/通知/案件暂停状态记录，规则只能产生候选预览，不能证明正式程序已发生 | 原型候选可触发；完整剧情结局 `BLOCKED`，直到程序材料/剧情状态被验证 |
| THE FINAL VERDICT | 六组全部连通并分析；指认 Noah；动机/过程非空；识别录音剪辑；19 项支持证据全选且全认证/完整/保管链完整/可采；独立来源条件；零违规且未把评估设为主要解释 | 保留“无直接作案录像/目击者，使用累积间接推理”的批准要求 | 所有列入组和清单都为 AND；没有替代源机制；证据身份/关系边逻辑未校验；当前全部来源门槛未满足 | 生产数据 `BLOCKED`；不能宣称已证明案件或已进入司法程序 |
| THE LOST TRUTH | 同一完整理论条件，再加至少两个 compromised evidence lines，且 `availableSubstituteSources` 为空 | 可表达“玩家知道推论，但程序缺陷妨碍起诉” | 复用同一过严全量门槛；“没有已验证替代源”数组为空会恒真；损坏线路由玩家行为粗粒度计算，不要求实际来源材料/受损状态；合理跳过背景也可能无法到达 | 逻辑候选存在；内容及材料未验证，不能视为稳定完成 |
| THE LAST WITNESS | 至少两个不同违规类别 + offRecordNoahContact + offRecordAccountAccepted + 音源未识别或被误当原件 | 依照调查行为、未记录接触和录音误代表现，不靠最终按钮；不会新增 Noah 预测每一步 | `offRecordAccountAccepted` 被 evaluator 使用但未列在 `endings.json` 的声明规则；违规类别以布尔字段粗略计数；和其它结束优先级覆盖关系需例测；部分行为定义没有证据可追溯状态 | 原型候选可触发；完整故事执行仍需复核其记录依据和台词 |

## 结局具体审查

### THE SILENT WARD

- 保留 VAL-03：依法启动评估程序，案件暂缓。评估本身不决定有罪、无罪、刑事责任或自动住院。
- TES-004 只提供有限背景，绝不能成为犯罪证据。
- 现有 candidate gate 只检查玩家请求和将评估设为主要解释，不检查合法授权、程序完成状态、通知、承办机关或 proceedings paused 记录。因此只够标记路线候选，不足以在现实程序语义上确认终局状态。
- 后续实施需有明确的程序状态字段/可追溯来源，否则结局仍须展示为“request pending / outcome unresolved”，不能把请求写成已经依法暂停。

### THE FINAL VERDICT

- 其目标不是“赢得陪审团裁决”，而是以可靠、独立、合法的证据提交可支持案件；当前 endings 文本也没有虚构陪审团定罪。
- 当前全量 19 项门槛包括调查线索和动机/背景材料，并要求每组所有证据都连成网络；这比“强间接证据累积”更严格且不支持经批准替代来源。
- 所有关键来源目前待核，因此无论玩家如何操作，当前项目数据均不能通过 sourceReady。

### THE LOST TRUTH

- 应与 Final Verdict 的区别来自实际证据保管/程序缺陷，而不只是玩家点了“错误操作”。
- 当前被损坏线路由 private handoff、concealment、accept clip、off-record contact 推导；leakedDirection 不纳入 damagedLines，且不检查具体证物链状态。
- `availableSubstituteSources: []` 使 noSubstitutes 恒为 true；但没有资料证明调查中不存在替代来源，只能说目前没有登记并验证的替代来源。
- 建议批准前先明确：哪些实际程序缺陷会导致哪些事实链失效，哪些独立替代来源确实存在/不存在。不能用“玩家很确定”修补程序问题。

### THE LAST WITNESS

- 原意为多项证据控制失误 + 未记录联系 + 录音来源仍未厘清，导致调查档案反过来成为关键问题。
- 结尾须保持“调查者是唯一能描述那次未记录接触的人”这一来源设计，不增加 Noah 全知或预知玩家每步的设定。
- 当前 `offRecordAccountAccepted` 由逻辑读取，但 endings 配置未声明；应在 BATCH B 前经批准统一其数据合同，并让每个行为可以从玩家操作日志追溯。

## 结局相互冲突与误判风险

1. Last Witness 优先级最高；若违规类别累计，即便 evidence chain 可完整也可能先返回 Last Witness candidate。须确认该优先级是否符合正式结局规则。
2. Silent Ward 在 objective chain 未完成且选择心理评估为主要解释时优先于其它候选；应保留其为法律程序 route，而非临床判决。
3. Lost Truth 与 Final Verdict 共用过严理论门槛；错过一件待核材料可能两者都无法触发。
4. 用户合理跳过背景项时，当前 act gate/evaluator 可能把其误当未完成关键事实。
5. 测试不能用合成“认证”状态证明真实来源已通过认证；测试环境和生产证据状态须分开。

## 待审批的结局规则建议

- 用待证明事实/命题而非全体证据 ID 定义结局条件，并明确每个命题可用的经批准替代路线。
- 对 Final Verdict 要求每项核心主张至少有满足质量条件的支撑和独立来源；支持性/背景材料缺失不自动阻断。
- Silent Ward 增加可验证的合法程序状态前，保持候选或 pending 表述。
- Lost Truth 以真实受损的证据线路/来源记录和替代来源调查结果为条件；不以空数组恒真推断“无替代源”。
- Last Witness 的每类行为、未记录接触和账户接受状态必须有定义并可追溯到游戏状态日志。

**以上均为审批提案。四种结局的核心含义未被改写，且本文件不宣布任一结局完成验收。**
