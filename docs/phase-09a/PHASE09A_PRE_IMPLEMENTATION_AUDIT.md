# THE LAST WITNESS — PHASE 09A
## Pre-Implementation Audit

**审计批次：** BATCH A — AUDIT & DESIGN  
**日期：** 2026-12-06  
**范围：** 只读检查当前 PHASE 09 项目；本批只新增审计和设计文档，没有修改游戏代码、案件数据或存档。

## 1. 检查对象与现状

| 区域 | 实际文件 | 审计发现 |
|---|---|---|
| 游戏入口与屏幕路由 | `index.html`, `js/main.js` | 单页原生 JavaScript 游戏；屏幕通过 `state.currentScreen` 选择，并由 `render()` 重绘 `#app`。点击处理使用委托事件。没有教程屏幕或引导状态。 |
| 游戏状态与存档 | `js/state/gameState.js`, `js/utils/storage.js` | 存档 envelope 与 `schemaVersion` 均为 1。`hydrate()` 将旧对象与初始状态合并，并对若干嵌套对象补默认值。当前没有 `tutorial` 字段。 |
| 调查与证据 | `js/systems/investigation.js`, `js/systems/evidence.js`, `data/game/locations.json`, `data/game/evidence.json` | 调查地点和检查点来自 JSON。检查点可关联零条或多条正式证据。`police / case-board` 是当前唯一没有关联证据的检查点，适合做安全操作演示。 |
| Evidence Archive | `renderEvidence()` | 仅列出已发现记录；展示来源、可靠性、真实性、完整性、保管链、法律用途、局限及风险等字段。页面已有发现状态与来源状态分离说明。 |
| 人物访谈 | `js/systems/interrogation.js`, `data/game/dialogues.json` | 人物与话题按钮、证据呈交表单和话题上下文选择均存在；台词被标成 authorial draft。没有独立的“已解锁问题列表”说明，也没有教程。 |
| Timeline | `js/systems/timeline.js`, `data/game/timeline.json` | 事件按发现状态逐步显示，提供事件时间、来源、精度、认证状态和相关记录。DIG-004 的原始时间缺项与 22:06 设计参考已分开显示。 |
| Deduction Board | `js/systems/deduction.js`, `renderDeduction()` | 玩家手动添加已发现证据、人物或可见时间事件，选择关系并填写理由；支持编辑、删除、撤销、回看来源。当前没有教学案例或步骤式操作指引。 |
| Final Review / endings | `js/systems/endings.js`, `renderVerdict()` | 最终复核可以从底部导航提前打开；展示推理组、来源质量、候选条件和限制。不能靠最终名字按钮强制结局，正式证据门槛仍保留。 |
| 设置与帮助 | `renderMenu()`, `renderSettings()`, `renderFooterNav()` | 游戏内菜单和底部导航没有 Help / How to Play。设置有字幕、减少动态效果、音量与语言，但没有教程进度或重置项。 |
| 样式与无障碍基线 | `css/main.css`, `css/components.css`, `css/responsive.css`, `docs/phase-06/PHASE06_ACCESSIBILITY.md` | 深色 noir 设计、移动断点、系统减少动态效果支持已存在；页面有 skip link 与切屏后标题焦点。没有教程焦点、Escape 退出或屏幕阅读器教程语义。PHASE 06 文档规定键盘焦点、高对比和拖放替代，但应在实施时针对教程重新验证。 |
| 测试 | `tests/core-systems.test.mjs`, `scripts/browser-smoke.mjs` | 有系统测试和基于 Edge/Chrome 的浏览器烟测脚本。PHASE 09 测试报告记载 22 个 Node 测试与两种浏览器烟测通过；本次 BATCH A 没有重新执行测试。 |

## 2. 现有流程中的新手障碍

1. 新调查开场已有案件摘要，但没有解释玩家在界面中的工作目标，也没有“开始指导 / 跳过”的入口。
2. 检查点呈现为一列按钮，没有把“选择检查点”“检查记录”和“发现正式证据”三件事解释清楚。
3. Evidence Archive 元数据较完整，但术语密集。初次进入时没有解释 `Evidence ID`、`Source`、`Authenticity`、`Integrity`、`Chain of Custody` 和 `Legal use` 的区别。
4. 访谈屏幕同时呈现人物、问题、证据呈交、问题标记及历史记录，玩家可能不知道先选话题还是先呈交材料。
5. 时间线显示设计时间、记录状态与认证说明；玩家可能把设计参考误当成已校准时间，尤其是 DIG-004 的 22:06。
6. 推理板需要玩家添加节点、选择两个节点、设定关系并写理由，但首次进入没有练习。`CORROBORATES` 等术语也没有即时解释。
7. Final Review 当前总可从导航进入，且页面包含多个法证与程序字段；缺少“推理结论”和“法律上可证明”之间差别的上下文提示。
8. 底部导航持续可用，利于自由调查，但也意味着新手可能在尚未理解概念时进入高级屏幕；教程必须非阻塞并允许返回。

## 3. 既有内容与审批边界

- 案件设计与证据状态保留在 `data/game/*.json`。本阶段不得改动这些文件。
- `pages/guide.html` 与旧的 `styles/main.css`、`scripts/main.js` 属于独立静态站点页面；当前游戏入口 `index.html` 不链接它。不能把该页面视为已集成的游戏内帮助。
- 项目中的 PHASE 08A 提案仍有待审状态。教程仅解释现有界面和字段，不引入替代证据路线、真实台词或结案事实。
- 任何示例都必须标注为教程练习且与案件隔离；示例不得进入正式证据注册表、案件推理板、时间线或结局判定。
- DIG-004 的 22:06 只能称为未认证的设计参考；原始终端时间、服务器时间与时区仍缺失。

## 4. 方案方向

- 在第一次新调查时提供短的案件说明和“START GUIDED INVESTIGATION / SKIP TUTORIAL”入口。
- 在玩家第一次访问具体系统时再触发对应的、可关闭的指导；其他导航始终可用。
- 将教程文字存放在独立 JSON，将教程状态操作封装为独立原生 JS 系统。复用现有 CSS 色彩和响应式规则。
- 练习推理使用独立 tutorial-only 状态与虚构材料，不写入 `state.board` 或 `data/game/evidence.json`。
- 在主菜单、底部工具导航增加 Field Guide；设置中只重置教程状态，不碰案件状态。
- 在存档 schema 1 下给旧档安全补默认值；保留现有 storage wrapper 版本，不清空或覆盖存档。

## 5. BATCH A 限制与状态

- 本次仅新增 `docs/phase-09a/` 设计与审计文档。
- 未修改 HTML、CSS、JavaScript、JSON、案件资料或存档格式。
- 未运行测试；测试计划将测试状态标为 `NOT TESTED`，不得视为通过。
- **BATCH B 尚未获批，也未开始。** 等待用户审阅本批材料。
