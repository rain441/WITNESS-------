# THE LAST WITNESS — PHASE 09A
## Tutorial Copy & Help Content

**状态：** 文案提案，等待审核；英文为游戏主语言，简体中文是界面翻译草案。所有文案只解释操作，不构成新案件事实。

## TUTORIAL 01 — CASE INTRODUCTION

**EN title:** THE CASE FILE  
**EN body:** “Blackwood City is the setting. At Blackwood University’s Neuroscience Research Center, Dr. Elias Voss is dead and PROJECT ECHO data is missing. Noah Reed was found at the scene and is the current primary suspect. Your task in this interface is to review the available record, compare accounts, and write an explanation the record can support. This tutorial does not assign you new legal authority or reveal what happened.”  
**EN action:** `START GUIDED INVESTIGATION` · `SKIP TUTORIAL`

**简中标题：** 案件卷宗  
**简中正文：** “故事发生在 Blackwood City。Blackwood University 神经科学研究中心的 Dr. Elias Voss 已死亡，PROJECT ECHO 数据失踪。Noah Reed 在现场被发现，目前是主要嫌疑人。你在这个界面中的任务是审阅现有记录、比对说法，并写下记录能够支持的解释。本教程不会赋予你新的法律权限，也不会揭示案发真相。”  
**按钮：** `开始引导调查` · `跳过教程`

## TUTORIAL 02 — INVESTIGATION

**EN title:** READ THE ROOM  
**Steps:**

1. “The location rail changes the place under review. Locations stay available, so you can return to them later.”
2. “Inspection points appear as labeled buttons. Select one to review its linked design record. Reviewing a point does not authorize moving or altering a physical item.”
3. “For a safe first action, inspect **Case file index** in the police station. It has no evidence record attached.”
4. “A point with a registry reference can add that listed item to your archive. Discovery records that you reviewed the reference; it does not authenticate the source or make it admissible.”

**简中说明：** 地点栏用来切换审查地点，地点可重复访问。检查点以按钮列出；检查只记录你查看了该项，不表示移动或改变物品。先检查警局的 `Case file index`，它没有关联证据。其他检查点若有登记编号，会把该参考加入档案；发现不等于认证或可采。

## TUTORIAL 03 — EVIDENCE ARCHIVE

**EN title:** A RECORD IS NOT A VERDICT  
**EN body:**

- `Evidence ID` is the registry reference used to find the same item elsewhere in the interface.
- `Evidence Type` describes the record’s broad category; it does not rate its strength.
- `Source` identifies what original material or design reference is described and whether that source was supplied.
- `Authenticity` asks whether the item is what it claims to be. `Integrity` asks whether it is complete and unchanged.
- `Chain of Custody` tracks who handled, transferred, and stored an item. Missing links remain missing.
- `Legal use` describes the current design status; conditional or unassessed means further verification/process may be needed.
- `DISCOVERED` means the reference entered your case file. `UNVERIFIED` means the underlying source has not been authenticated. A disputed item has an unresolved challenge. Conditional admissibility is not a court ruling.

“Finding a reference does not prove it is genuine, complete, reliable, or admissible. The tutorial changes none of these fields.”

**简中摘要：** Evidence ID 是档案编号；Type 是类别而不是强度；Source 说明原始材料及其提供情况；Authenticity 看材料是否真实；Integrity 看是否完整且未改动；Chain of Custody 记录保管交接；Legal use 是当前程序状态，不是法院裁定。`DISCOVERED` 只表示已加入档案，`UNVERIFIED` 表示来源尚未认证；有争议与条件性可采均不等于裁定。教程不会改动任何字段。

## TUTORIAL 04 — INTERROGATION

**EN title:** ASK. COMPARE. RETURN TO THE RECORD.  
**EN body:** “Choose a person, then select one of the available topics. Use **PRESENT REFERENCE** to put a discovered record beside a question; select a topic context when it applies. **MARK UNRESOLVED** saves your question without turning it into testimony. Use the evidence archive to check what a record actually says.”  
“An answer may be mistaken, incomplete, misleading, or shaped by a person’s interests. Tone and demeanor are not truth tests. A person’s statement remains a statement until corroborated.”

**简中摘要：** 先选人物，再选择已显示的话题。使用 `PRESENT REFERENCE` 将已发现记录带入问题，并选择适用的话题上下文。`MARK UNRESOLVED` 只保存疑问，不会生成证词。回答可能错误、不完整、具有误导性，或受到人物利益影响；语气和表情不能证明真假。证词仍是证词，需要记录交叉核对。

## TUTORIAL 05 — TIMELINE

**EN title:** TIME NEEDS A SOURCE  
**EN body:** “Use the timeline to compare listed events and filter them by person. Read the time source, precision, authentication status, and related records before treating two times as comparable.”

- **Original record time:** what the source system/file reports, if the original is available.
- **Calibrated time:** a value adjusted against an independently documented clock offset.
- **Design/reference time:** a value in the design notes, not necessarily recorded by the original system.
- **Inferred time:** a conclusion drawn from other events; label it as an inference.

“DIG-004’s 22:06 is a design reference only. Original terminal time, server event time, time zone, and authentication remain unprovided/unverified. The timeline does not upgrade them.”

**简中摘要：** 用时间线比较事件并按人物筛选。先读时间来源、精度、认证状态与关联记录。原始记录时间来自原始系统；校准时间需有独立时钟偏差记录；设计参考时间不必然来自原系统；推测时间必须标为推论。DIG-004 的 22:06 仅为设计参考，原始终端时间、服务器时间、时区与认证仍缺失或未验证。时间线不会自动认证它。

## TUTORIAL 06 — DEDUCTION BOARD

**EN title:** STATE THE LINK, NOT THE ANSWER  
**Steps:**

1. “Case nodes may be discovered records, people, or visible timeline events. Add them yourself; unknown records stay unavailable.”
2. “Choose two different nodes, then choose a relation: `CORROBORATES` means their contents support a narrow shared point; `CONTRADICTS` means their contents conflict; `CONTEXTUALIZES` adds background; `EXCLUDES` rules against a particular explanation; `INCOMPLETE` marks a missing link; `OVERTURNED` records a previously held link that later evidence changed.”
3. “Write the specific reason in your own words. A link records your hypothesis; it does not verify either source or decide guilt.”
4. “Edit or delete a connection when your explanation changes. Undo reverses the last board operation.”
5. “Keep four layers distinct: what the record states; what a witness says; what you infer; what your overall conclusion claims. The board is a working model, not a truth detector.”

**Practice materials (isolated):**

> TUTORIAL EXAMPLE — NOT CASE EVIDENCE  
> PRACTICE-A: Fictional maintenance checklist — Room 4 window listed “closed” at 09:00.  
> PRACTICE-B: Fictional inspection checklist — Room 4 window listed “latched” at 09:00.

**Prompt:** “Create one relation between these training notes and write the narrowest claim they jointly support.”  
**Feedback if retry needed:** “Compare the words on the two fictional checklists. Choose the relation that describes whether those statements fit together, then limit your note to what the checklists say.”  
**Completion text:** “Practice recorded in the tutorial only. The notes do not describe this case or prove what physically happened.”

**简中摘要：** 案件节点可以是已发现记录、人物或已显示的时间事件；由玩家手动添加。选择两个不同节点，再设关系并写自己的理由：互相印证、矛盾、提供背景、排除某解释、关系尚不完整或旧关系已被推翻。关系是玩家假设，不会认证来源或判断有罪。可以编辑、删除或撤销。区分记录原文、人物说法、个人推测与最终结论。

练习两条清单均为虚构，并始终标注 `TUTORIAL EXAMPLE — NOT CASE EVIDENCE`。玩家须自行选择关系并写出范围有限的说明；练习数据只保存在教程子状态，不进入案件档案、案件推理板、时间线或结局判定。

## TUTORIAL 07 — FINAL ACCUSATION / REVIEW

**EN title:** EXPLAIN WHAT THE RECORD CAN CARRY  
**EN body:** “Write the person, motive, sequence, supporting records, alternative explanation, and source/procedure concerns you believe the file supports. The form saves your review draft; it does not itself charge someone or select an ending.”

“A sound inference and a legally supportable case are different questions. Source authenticity, completeness, independent support, lawful acquisition, and custody can matter. Current ending gates and evidence restrictions remain as configured. No fixed evidence combination guarantees THE FINAL VERDICT.”

**简中摘要：** 写下你认为档案能够支持的人物、动机、经过、支持记录、替代解释以及来源/程序疑虑。表单只保存复核草稿，不会自动起诉或选择结局。合理推论与法律上能够证明是两个问题；真实性、完整性、独立支持、合法获取和保管链都可能重要。现有结局门槛不变，也不存在教程承诺的固定证据组合。

## Field Guide / Controls

帮助页索引七个模块和基础操作：鼠标点击控件；Tab / Shift+Tab 移动焦点；Enter/Space 执行按钮；Escape 关闭当前引导并返回触发控件/屏幕标题。帮助页不列出隐藏线索、答案或人物秘密。
