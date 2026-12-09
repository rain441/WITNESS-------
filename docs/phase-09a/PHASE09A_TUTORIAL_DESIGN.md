# THE LAST WITNESS — PHASE 09A
## Tutorial System Design

**状态：** BATCH A 设计稿，等待审批。未实现。

## 1. 目标与边界

帮助首次玩家理解当前已经存在的调查、档案、访谈、时间线、推理板和最终复核操作。教程只解释界面与证据推理概念，不添加案件事实，不修改现有正式证据状态、人物身份、法律状态、推理门槛或结局条件。

指导采用 noir 档案室语气：简短、冷静、克制。使用旧纸白文字、冷蓝焦点线和暗红小型“FIELD NOTE”标记。避免卡通角色、全屏强制遮罩和产品演示式弹窗。

## 2. 推荐模块边界

依照当前文件结构实施，不复制旧静态站点：

- `data/game/tutorials.json`：教程标题、正文、步骤、目标选择器、按钮文字、英/中文文案、帮助内容与练习材料。
- `js/systems/tutorial.js`：模块触发、步骤前后移动、完成/跳过、练习状态、重置及安全状态校验。不得调用 `evidence.discover()`、`deduction.addNode()` 或 ending evaluator 写入行为。
- `js/main.js`：渲染上下文提示、Help 页面和教程状态；把现有用户操作传给教程系统。当前 `render()` 每次状态更新都会重绘 `#app`，因此步骤状态必须放在持久状态中，不能只存 DOM。
- `css/components.css` / `css/responsive.css`：复用项目变量实现小型非模态提示、目标描边与移动端排版；不新增框架。
- `js/state/gameState.js`：为教程增加独立 `tutorial` 子状态，旧存档缺失时补安全默认值。

这些是实施建议，不要求为了文件名新增重复模块。如果代码实现时能通过单一模块清楚隔离教程状态，应保持轻量。

## 3. 指引呈现方式

- 案件简介作为 opening 屏幕的一部分，说明角色界面任务并给出“开始指导 / 跳过”选择。
- 后续模块用可关闭的 inline field note：短文本放在主内容附近，当前目标用 2px Cold Blue 描边及 `aria-describedby` 关联。
- 提供 `BACK`、`NEXT`、`SKIP THIS GUIDE`、`CLOSE`。教程不得禁用底部导航、地点导航、存档或当前游戏功能。
- 每个模块只在第一次进入对应屏幕或首次执行相关操作时出现。关闭/跳过后本次导航不再拦截；可从 Field Guide 手动重开。
- 教程不能把“系统给出的正确答案”当反馈。练习反馈只说明所选关系是否符合虚构练习材料的字面描述，并说明该关系不是证明。
- 若当前目标因屏幕重绘不存在，保留步骤状态，暂不标记完成；重新进入模块或 Field Guide 时继续。

## 4. 七个教程模块与触发

| ID | 模块 | 动态触发 | 学习结果 |
|---|---|---|---|
| T01 | Case Introduction | 第一次点 NEW INVESTIGATION 后进入 opening，显示简短介绍和选择 | 理解城市、大学中心、死亡事件、失踪数据、Noah 当前嫌疑身份、玩家需要审查记录；玩家正式法律身份不被教程虚构。 |
| T02 | Investigation | 第一次进入 investigation 屏幕 | 先用 `police / case-board`（无证据关联）练习选择检查点，再解释其他检查点可能链接正式登记条目；不代收关键证据。 |
| T03 | Evidence Archive | 第一次打开 Evidence Archive | 解释记录 ID、类别、来源、认证、完整性、保管链和法律用途字段。 |
| T04 | Interrogation | 第一次打开 Interviews | 解释选人物、提话题、呈交已发现材料、标记未解问题及返回档案核对。 |
| T05 | Timeline | 第一次打开 Timeline | 解释事件卡、筛选和加入推理板；区分设计时间、来源时间、校准时间和推测。明确 DIG-004 的 22:06 仍未经认证。 |
| T06 | Deduction Board | 第一次打开 Deduction Board | 通过隔离的 tutorial-only 练习，亲自创建一次关系；学习节点/关系/解释/修改，区分记录内容、证词、假设和结论。 |
| T07 | Final Accusation / Review | 第一次打开 Final Review | 解释玩家提出的解释、支持记录和程序顾虑；推理正确不自动等于法庭可采，且现有结局门槛没有改变。 |

## 5. 练习材料隔离

T06 使用两个纯虚构的教学条目：

- `PRACTICE-A`：教学维修清单写明“Room 4 window — closed — 09:00”。
- `PRACTICE-B`：另一份虚构检查清单写明“Room 4 window — latched — 09:00”。

两项都永久显示 `TUTORIAL EXAMPLE — NOT CASE EVIDENCE`。玩家在练习面板中选择关系并自行写出窄范围解释，例如这些练习记录对“09:00 清单把窗户记为关闭/闩上”彼此吻合。提示明确：练习只说明两句话兼容；它不能证明窗口实际状态、记录独立性、事件因果或任何案件事实。

练习使用 `tutorial.practice` 独立存储：材料不能加入 `data/game/evidence.json`、正式 Evidence Archive、`state.board.nodes/edges`、timeline 或任何结局判定。练习完成条件是玩家提交非空说明，并选择与练习描述相符的关系；系统不会替玩家创建关系。错误选择可修改重试，不增加案件状态。

## 6. Help / Field Guide

主菜单与底部工具导航都可进入 Field Guide。导航内包括：Investigation、Evidence、Interrogation、Timeline、Deduction Board、Ending/Review、Controls，以及每模块的 `REPLAY GUIDE`。帮助页只解释操作与概念，不展示隐藏身份、动机、结局文本、未发现证据内容或解题路线。

Controls 至少说明：鼠标点击、Tab/Shift+Tab、Enter/Space、Escape 关闭当前教程；Escape 不退出游戏、不丢失进度。

## 7. 跳过、关闭与复看

- `SKIP TUTORIAL`：标记尚未完成模块为 skipped；继续正常游戏。
- `SKIP THIS GUIDE`：只标记当前模块 skipped。
- `CLOSE` 或 Escape：以 skipped/dismissed 状态结束当前自动弹出的模块，避免反复阻塞；不改变证据、剧情或结局状态。
- Field Guide 里的 `REPLAY GUIDE` 可重新学习单个模块；不会清除已记录的案件进度，也不会重置用户先前的其他教程状态。
- Settings 的 `RESET TUTORIAL PROGRESS` 仅清空教程子状态并重新打开新手引导；不调用整局 `state.reset()`。

## 8. 不变量

教程动作只允许更新 `tutorial` 子树及正常的当前屏幕导航状态。以下对象不得因教程而被写入：`discoveredEvidence`、`analyzedEvidence`、`connectedEvidence`、`board`、`conduct`、`endingReview`、正式 timeline/evidence JSON、`endingPlayback`。任何练习“成功”不提升真实性、完整性、保管链或法律状态。
