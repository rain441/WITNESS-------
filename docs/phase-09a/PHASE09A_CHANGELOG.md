# THE LAST WITNESS — PHASE 09A
## BATCH A & BATCH B Changelog

**日期：** 2026-12-06（BATCH A） / 2026-12-07（BATCH B）

### 新增文档（BATCH A + BATCH B 更新）

- `PHASE09A_PRE_IMPLEMENTATION_AUDIT.md` — 当前实现与新手障碍审计。
- `PHASE09A_TUTORIAL_DESIGN.md` — 模块、触发、隔离与架构设计。
- `PHASE09A_TUTORIAL_FLOW.md` — 首次进入、动态触发、中断与恢复流程。
- `PHASE09A_TUTORIAL_CONTENT.md` — 中英教程文案与虚构练习材料。
- `PHASE09A_SAVE_COMPATIBILITY_REPORT.md` — schema 1 教程状态兼容方案与实测结论。
- `PHASE09A_ACCESSIBILITY_REPORT.md` — 键盘、焦点、ARIA、对比度、减动效与响应式实现报告。
- `PHASE09A_TEST_REPORT.md` — 20 项验收测试实测结果（26 项单测与 Edge/Chrome 烟测）。
- `PHASE09A_FINAL_REVIEW.md` — BATCH B 交付与审核结论。

### 代码与数据变更（BATCH B）

- `data/game/tutorials.json` — 新增 7 个中英双语教程模块、控制说明与独立虚构练习材料（`PRACTICE-A` / `PRACTICE-B`）。
- `js/systems/tutorial.js` — 新增独立教程状态机、安全检查动作门控、独立练习校验与仅重置教程子树的复位接口。
- `js/state/gameState.js` — 在 schema 1 存档读取与重开时兼容、归一化并保留 `tutorial` 子树。
- `js/utils/validation.js` — 增加 `tutorials.json` 结构校验。
- `js/main.js` — 接入首次进入引导、屏幕级非阻塞教程面板、Help（Field Guide）重播、设置页二次确认重置（含中英文）、触发控件与标题焦点恢复、练习表单内 Escape 保护、ARIA 地标/练习标签与防重复 `role="status"` 播报。
- `css/components.css` — 按 PHASE 06 规范重建基础组件样式（按钮、表单、状态标签、`.callout`、`.sr-only`、`.divider`）及教程面板/引导页/结局视图样式，并确保 `body.reduce-motion` 覆盖全局动画与滚动行为。
- `css/responsive.css` — 优化教程面板与引导格栅在移动端的排版，修复 `<=760px` 与 `<=520px` 高视口下 `.bottom-nav` 换行与遮挡问题，支持 `320×720` 与 200% 缩放等效视口。
- `tests/core-systems.test.mjs` — 扩充至 26 项单测，覆盖教程触发、练习隔离、旧档兼容、教程重置、重播状态与 CSS 核心类存在性检查。
- `scripts/browser-smoke.mjs` — 扩展 Edge / Chrome 端到端烟测，覆盖教程全流程、焦点恢复、Escape 处理、计算对比度（>=4.5:1）、OS 级 `prefers-reduced-motion` 与 9 组分辨率/200% 缩放中文长文案测试。

### 边界声明

- PHASE 08A 待审批状态、证据来源、真实性、完整性、保管链、法律状态与结局资格均未改变。
- `PRACTICE-*` 练习数据与教程状态完全隔离于正式证据档案、推理板、调查行为与结局判定器。
