# THE LAST WITNESS — PHASE 08A
## FINAL VERDICT REQUIREMENT MATRIX

**文档性质：** BATCH A 分析与审批提案  
**日期：** 2026-12-05  
**状态：** `PENDING USER APPROVAL`；不构成正式规则变更  
**依据：** 当前工作区的 `data/game/endings.json`、`data/game/evidence.json`、`js/systems/endings.js`、PHASE 05 addendum 与 PHASE 08 验收材料。

## 1. 当前 FINAL VERDICT 判定门槛

现有 evaluator 不是“满足足够事实即可”的证明模型，而是一个全量合取门槛：

1. 六个 inference group（homicide、opportunity、drive、motive、statement、editedAudio）必须全部完成。
2. 每组内列出的每一项证据都必须 `DISCOVERED`、`ANALYZED`，并作为节点加入同一个连通分量。除 `INCOMPLETE`、`OVERTURNED` 外，任何关系边都能用于连通；当前实现不校验边的关系是否真正支持该组结论。
3. 玩家必须指认 Noah、填写非空动机与过程说明、标记已识别剪辑录音，并在支持证据清单中选中 `requiredAuthenticatedEvidence` 的全部 19 项。
4. 这 19 项还必须全部达到 source authenticated、integrity complete/intact/verified、custody complete/verified/authenticated、legal admissible 且非 conditional/pending/unverified。
5. 六组各自还必须有至少两个已验证的独立 source-origin ID。
6. FINAL VERDICT 还要求没有记录到 evaluator 所定义的违规行为，且未把心理评估设为主要解释。

当前 `evidence.json` 的 25 项都是登记摘要或待核材料；没有证据达到上述完整认证门槛，verified origin ID 也未提供。因此当前生产数据下 FINAL VERDICT 为 `BLOCKED`。这不是案件真相已被推翻，而是原始资料和认证条件尚未满足。

### 当前 19 项硬性清单

`FOR-001, PHY-001, FOR-002, DIG-001, DIG-002, DIG-003, FOR-003, DIG-004, HID-001, DIG-005, DOC-001, HID-002, TES-001, TES-002, AUD-001, AUD-002, DIG-006, FOR-004, DOC-003`。

当前逻辑另把六组内项目全部按 AND 处理。尤其是 `DOC-002`、`PHY-002`、`PHY-003`、`DIG-007`、`TES-003` 未列入这 19 项；`TES-004` 是 Silent Ward 候选条件，不是 Final Verdict 必要证据。组内全量条件仍会造成遗漏组内背景证据即阻断。

## 2. 证据状态解释

- **当前核验状态**：照录工作区 registry 的来源、完整性、保管链和法律状态；状态字段缺失或原件缺失不等于已验证。
- **候选证明角色**：仅供审批讨论。`ESSENTIAL`、`ALTERNATIVE`、`SUPPORTING`、`OPTIONAL` 都不是已经批准的新判定规则。
- **限制**：说明单项材料不能独立证明什么。证据数量不替代独立来源、认证或逻辑支持。

## 3. Evidence Requirement Matrix

| Evidence ID / 登记名称 | 对应事实与单项证明价值 | 当前来源 / 完整性 / 保管链 / 法律状态 | 候选证明角色（待批） | 可替代材料或替代解释 | 当前 evaluator 是否硬性要求 |
|---|---|---|---|---|---|
| PHY-001 — Brass Paperweight Record | 物件与致命伤机制的关联；不能识别持物者或接触时间 | DESIGN SUMMARY ONLY；完整性待源审；DOC-003 被引用但原始保管记录缺失；conditional、未评估 | ESSENTIAL 候选（须与法医材料交叉印证） | FOR-001/002 可支持伤害机制；单靠物件也可能是合法接触或转移 | 是，homicide 组及 19 项清单 |
| PHY-002 — Noah Reed Clothing Record | 衣物有血迹/接触记录；血迹本身不能确定施伤人或转移时间 | DESIGN SUMMARY ONLY；完整性待源审；原始保管记录缺失；conditional、未评估 | SUPPORTING | 其他经认证的接触痕迹；也可能是救助、接触或二次转移 | 否 |
| PHY-003 — Voss Office Scene Documentation | 记录办公室场景的状态；索引不是原始照片，不能证明谁移动物件 | DESIGN SUMMARY ONLY；原件及保管记录缺失；conditional、未评估 | OPTIONAL / SUPPORTING | 其他原始场景记录；场景记录不完整时不能排除后续变化 | 否 |
| DIG-001 — North Annex Access and Exit Alarm Index | 访问/离开事件；不能单独证明本人在办公室或实施致命行为 | DESIGN SUMMARY ONLY；原始日志缺失、认证待办；DOC-003 引用但原始记录缺失；conditional、未评估 | ESSENTIAL 或机会链 ALTERNATIVE 候选 | DIG-002、DIG-003 与 FOR-003 的互相校时；凭证可能由他人使用 | 是，opportunity、statement 组及 19 项清单 |
| DIG-002 — North Annex Corridor Camera Index | 预定走廊/终端通道/相关入口覆盖范围；不含办公室内部，也不显示致命一击 | COVERAGE EVIDENCE PENDING；原始影像缺失、认证待办；保管记录缺失；conditional、未评估 | ALTERNATIVE（摄像覆盖路线）或 SUPPORTING | 经认证的门禁、呼叫点和时钟校准可构成另一条机会时间线；不能假设有人像识别或室内影像 | 是，opportunity、statement 组及 19 项清单 |
| DIG-003 — Campus Call Point and Dispatch Event Index | 呼叫点/派遣事件时间锚；除非原记录识别呼叫者，否则不能证明呼叫者身份 | DESIGN SUMMARY ONLY；原始记录缺失、认证待办；conditional、未评估 | ALTERNATIVE / SUPPORTING | 门禁与校时资料；呼叫时间也可能与目标行为无因果关系 | 是，opportunity 组及 19 项清单 |
| DIG-004 — ECHO Terminal Authentication and Drive Ejection Index | 设计中关联终端认证及驱动器弹出；不能单独识别操作者。22:06 只是设计参考 | SOURCE AUTHENTICATION PENDING；原始终端时间、服务器事件时间、时区均未提供；校时与保管记录缺失；conditional、未评估 | ESSENTIAL 候选，且时间主张须认证 | HID-001/DIG-005 的独立取得与保管材料可能支持驱动器去向，但目前不能替代弹出者或准确时间事实 | 是，opportunity、drive、statement 组及 19 项清单 |
| DIG-005 — Read-only Drive Forensic Image Index | 只读镜像设计索引；需原始介质、镜像过程与校验材料才能证明内容完整 | DESIGN SUMMARY ONLY；原介质/镜像缺失、认证待办；HID-001/DOC-003 被引用但原件缺失；conditional、未评估 | ESSENTIAL 候选（驱动器内容/完整性事实） | 原始介质的独立法证复制；不能仅由登记索引替代 | 是，drive 组及 19 项清单 |
| DIG-006 — Meeting Audio Export Access Index | 设计中用于解释录音导出访问；不能独立证明导出的内容或设备实际控制者 | DESIGN SUMMARY ONLY；原审计日志缺失、认证待办；conditional、未评估 | SUPPORTING（剪辑来源链） | AUD-001/002 的原件与 FOR-004 比较；访问记录不证明杀人 | 是，editedAudio 组及 19 项清单 |
| DIG-007 — Scene Image File and Metadata Index | 图片文件元数据索引；不能替代图像或证明场景完整状态 | DESIGN SUMMARY ONLY；原始文件缺失、认证待办；conditional、未评估 | OPTIONAL | 原始图像及独立文件元数据取证 | 否 |
| DOC-001 — Voss Correspondence and Draft Index | 可能支持 Voss 对 ECHO 问题/利益冲突的认知；不证明谁实施了杀人 | DESIGN SUMMARY ONLY；原始版本缺失、源审待办；conditional、未评估 | ESSENTIAL（动机背景）候选 | HID-002 与研究数据可交叉支持；信件可能存在非犯罪的学术解释 | 是，motive 组及 19 项清单 |
| DOC-002 — Claire ECHO Comparison Copy Index | Claire 持有比较副本的设计线索；不能证明原始数据是谁改的 | PROVENANCE PENDING；标记为验证前受损；原件/保管链缺失；conditional、未评估 | OPTIONAL / SUPPORTING；不得作为单独定罪支柱 | 原始数据、原始日志或其他独立比较；副本也可能反映合法分析或版本差异 | 否，但 ACT II 当前要求它 |
| DOC-003 — Evidence Discovery and Transfer Log Index | 预期记录发现与移交；没有原始日志时不能认证其他证物 | DESIGN SUMMARY ONLY；原始日志缺失；conditional、未评估 | SUPPORTING（程序链） | 每件物品各自的 contemporaneous collection/transfer record；登记索引不能补造缺失链 | 是，19 项清单；非 inference group |
| AUD-001 — Noah Submitted Edited Clip Record | Noah 提交的剪辑片段是调查线索；不能视为完整会议原录或杀人直接证据 | DESIGN SUMMARY ONLY；内容、来源、原设备与提交记录待核；admissibility 未验证 | SUPPORTING；若要证明剪辑事实须有独立比较 | AUD-002 原始来源 + DIG-006 导出访问 + FOR-004 比较；剪辑片段的语境可能另有解释 | 是，editedAudio 组及 19 项清单 |
| AUD-002 — Notified Project Meeting Source Audio Index | 有通知项目会议录音的设计记录；通知不等于原始来源、真实性或完整性获证 | 原始来源未提供；比较待办；归档与保管链缺失；conditional、未评估 | SUPPORTING（录音比较） | 可认证的原始存档副本及其来源证明；不能由 AUD-001 反向认证 | 是，editedAudio 组及 19 项清单 |
| FOR-001 — Autopsy and Time-of-Death Range Report Index | 死因/死亡时间范围；不能识别凶手或证明分钟级时间 | 报告未提供；源审待办；原报告缺失；conditional、未评估 | ESSENTIAL（死亡/时间范围）候选 | 独立法医材料；必须保留范围而非捏造精确分钟 | 是，homicide 组及 19 项清单 |
| FOR-002 — Paperweight Trace and Injury Comparison Report Index | 比较物件痕迹与伤情的相容性；相容不等于个体识别或时间证明 | 报告未提供；采样与保管记录缺失；conditional、未评估 | SUPPORTING / ESSENTIAL 候选（须决定证明命题） | 其他独立伤情/痕迹证据；相容性仍允许其他解释 | 是，homicide 组及 19 项清单 |
| FOR-003 — Camera Clock Calibration Report Index | 设计中的设备时钟校正；原始设备及计算方法缺失时不能认证修正时刻 | 报告未提供；DIG-001 至 DIG-003 原始材料缺失；conditional、未评估 | ALTERNATIVE（若走跨设备校时路线） | 可信服务器时间或独立校时锚点；不得用设计中的 18 分钟偏差冒充已验证值 | 是，opportunity 组及 19 项清单 |
| FOR-004 — Audio Source and Edit Comparison Report Index | 预期比较 AUD-001/002 的来源与编辑差异；不能单独证明凶手或编辑者身份 | 报告未提供；录音与访问记录缺失；conditional、未评估 | SUPPORTING（录音真实性/剪辑事实） | 独立原始文件、取证镜像与另一位合格分析者复核 | 是，editedAudio 组及 19 项清单 |
| TES-001 — Noah Initial Interview Record | 若原始访谈存在，可固定 Noah 的具体陈述；目前不是可靠自白或独立行为证据 | 记录未提供；程序状态未验证；原始录音与通知记录缺失；仅调查线索、非单独定罪支柱 | SUPPORTING（证词对照） | 经认证的 contemporaneous transcript/recording；不能靠玩家回忆重建逐字内容 | 是，statement 组及 19 项清单 |
| TES-002 — Claire Interview Record | Claire 的证词可提供背景/动机线索；她的冲突或隐瞒不证明杀人 | 记录未提供；源审待办、原记录缺失；conditional、未评估 | ALTERNATIVE（动机/背景路线）或 SUPPORTING | DOC-001、经核验 HID-002 及独立研究记录；每条仍须认证并排除非犯罪解释 | 是，motive 组及 19 项清单 |
| TES-003 — Carter Scene Notes and Calibration Record | 调查员笔记用于追溯调查判断；不是独立设备记录 | 记录未提供、原件缺失；conditional、未评估 | OPTIONAL / SUPPORTING | 原始门禁、监控、派遣及校时记录 | 否 |
| TES-004 — Evelyn Prior Assessment Materials Index | 仅提供有限评估背景；绝不证明有罪、无罪、欺骗或物理犯罪过程 | 记录未提供、原材料缺失；limited context only、never proof of guilt | OPTIONAL（Final Verdict）；仅为 Silent Ward 路线背景 | 有适当权限取得的评估材料；不能由其替代客观证据 | Final Verdict 否；Silent Ward 是 |
| HID-001 — Recovered ECHO Master Drive Record | 设计中主盘被找回的事实；发现者/放置者/来源未认证 | DESIGN SUMMARY ONLY；搜索授权、原始记录与保管审查待办；conditional、未评估 | ESSENTIAL（驱动器去向）候选 | 独立搜索记录、发现记录、封存与只读镜像；物件本身不识别放置者 | 是，drive 组及 19 项清单 |
| HID-002 — Voss Hidden Handwritten Ledger Index | 可能呈现隐藏账簿的线索；转录待核，每条内容都须独立印证 | 转录待核；原账簿、搜索记录、来源链缺失；conditional、每条需 corroboration | ALTERNATIVE / SUPPORTING（动机路线） | DOC-001、ECHO 原始数据与独立账目材料；不能把未经核实转录当原文 | 是，motive 组及 19 项清单 |

> `UNVERIFIED` 是上述所有登记项的当前总体证据状态：它们是来源受限的设计登记，不是已核验原始展品。少数条目的字段细分为“原件未提供”“程序状态未验证”或“验证前受损”；不能将这些差异折叠为同一种真实性结论。

## 4. 关键设计结论与审批问题

1. 当前代码把 `requiredAuthenticatedEvidence` 和每个 inference group 中的每个证据都设为硬性必需，未实现替代关系或 ESSENTIAL/SUPPORTING/OPTIONAL 元数据。
2. `DOC-002` 不在 FINAL VERDICT 19 项列表，却是 ACT II 当前剧情门槛；`TES-004` 对 Silent Ward 触发有要求，但心理资料不能替代客观事实。
3. `AUD-001`/`AUD-002`/`DIG-006`/`FOR-004` 的组合可支持录音来源与剪辑问题，不应被解释为谋杀直接证明。原始录音与 Noah 剪辑片段须分别判断来源、真实性、完整性与证明价值。
4. 需要审批：按“待证明事实”定义最低事实覆盖与可替代来源；确定录音剪辑是否属于 FINAL VERDICT 必须证明的案情事实；确定机会组可以接受的非监控路线；再由实现逻辑执行已批准规则。

**本提案不修改现有 evaluator、evidence registry 或任何既有审批状态。**
