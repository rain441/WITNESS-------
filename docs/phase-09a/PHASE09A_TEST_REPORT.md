# THE LAST WITNESS — PHASE 09A
## BATCH B Implementation Test Report

**执行日期：** 2026-12-07  
**状态：** 自动化单元测试与 Chrome / Edge 浏览器烟雾测试（含无障碍、对比度、减少动态效果、多分辨率与 200% 缩放等效检查）已执行。  
**结果：** 26 项单元测试通过；Edge 与 Chrome 浏览器烟雾测试全项通过；并已目视检查 `320×720` 与 `640×360` 截图。真实屏幕阅读器（NVDA / Windows Narrator）人工听读未执行。

## 验收结果

| # | 检查 | 状态 | 实测结果 |
|---:|---|---|---|
| 1 | 新玩家首次进入引导 | PASS | 新调查先显示分步案件介绍，可开始或跳过；开始后按屏幕触发教程。 |
| 2 | 跳过后正常开始 | PASS | 跳过后进入调查；自动引导关闭，案件证据与结局判定器没有被教程写入。 |
| 3 | Help 重开教程 | PASS | Field Guide 可用；浏览器实测从帮助页重播 `timeline`、`evidence-archive` 与 `deduction-board` 教程，其余模块均列在手册中。 |
| 4 | 重置教程进度 | PASS | 设置页有二次确认（含中英文）；确认后仅重置教程子树。 |
| 5 | 重置不改案件进度 | PASS | 单测对比除教程、事件审计记录及保存时间外的全部状态字段；浏览器另对比发现证据、推理板、调查行为和最终复核草稿。 |
| 6 | 正确时机触发 | PASS | 单测验证屏幕触发；浏览器覆盖调查、证据、审讯、时间线、推理板与最终复核入口。 |
| 7 | 不重复阻塞 | PASS | 已完成/跳过的模块不会再次自动触发；关闭活动教程会记录跳过状态，Help 可主动重播。 |
| 8 | 玩家完成推理练习 | PASS | 必须选择关系并提交说明；错误关系可重试，未完成练习不能推进该教程。 |
| 9 | 练习不进入案件档案 | PASS | `PRACTICE-*` 只在 `tutorial.practice` / 教程数据中；不在正式证据登记表或正式证据状态中。 |
| 10 | 练习不影响结局 | PASS | 单测比较练习前后的案件证据、推理板、调查行为、最终复核与结局评估；浏览器检查推理板快照不变。 |
| 11 | 教程不改真实证据状态 | PASS | 教程模块不调用证据写入接口；安全警局示例没有关联证据，实测发现证据数仍为 0。 |
| 12 | 不泄露隐藏剧情 | PASS | 教程文案只讲案件已公开前提、操作与证据概念；不揭露隐藏身份、秘密动机或结局答案。 |
| 13 | 不绕过现有游戏逻辑 | PASS | 推理练习使用独立教程状态；最终指认教程只说明现有审查流程，不写入结局或证据认证状态。 |
| 14 | 旧档读取 | PASS | schema 1 且缺少 `tutorial` 的旧档被补安全默认值，不自动弹出首次教程；案件字段保留。 |
| 15 | 新档保存与恢复 | PASS | 教程模块、步骤与练习字段进入现有 save；单测恢复中断中的教程步骤，浏览器验证现有案件档可保存并重载。 |
| 16 | 主要功能回归 | PASS | `npm test` 26/26；Edge 与 Chrome 均验证导航、证据、访谈、时间线、推理板、结局候选和保存恢复。 |
| 17 | 多分辨率与 200% 缩放显示 | PASS | Chrome / Edge 在中文长文案练习教程开启状态下通过 `1920×1080`、`1600×900`、`1366×768`、`768×1024`、`390×844`、`320×720` 及 200% 缩放等效视口（`960×540`、`683×384`、`640×360`）检查：无横向溢出、触控按钮高度 `>= 44px`、`.bottom-nav` 不遮挡教程正文；已复核 `320×720` 与 `640×360` 截图。 |
| 18 | 键盘、焦点与无障碍语义 | PASS（部分人工项未测） | 浏览器实测覆盖：Tab 到 skip link/新调查、同屏完成/关闭不落回 `body`、Help 重播按 Escape 或完成均把焦点还给原 `guide-replay` 按钮、练习输入框内首次 Escape 退回 `#tutorial-heading` 且保留草稿、`.tutorial-intro` `role="region"`、侧栏与练习记录标签、`.sr-only` `1px×1px` 隐藏、禁止练习提交重复 `.toast`、以及核心按钮/状态标签/正文计算对比度 `>= 4.5:1`。**未运行 NVDA / Windows Narrator 实际朗读。** |
| 19 | 减少动态效果 | PASS | 浏览器验证应用内 `body.reduce-motion` 开关与重载保留（`scroll-behavior: auto`、动画/过渡 `<= 0.01ms`），并通过 CDP `Emulation.setEmulatedMedia` 验证系统级 `prefers-reduced-motion: reduce` 生效。 |
| 20 | Chrome / Edge | PASS | Edge 与 Chrome 完整烟雾测试均通过（`EDGE_EXIT=0`、`CHROME_EXIT=0`）。 |

## 命令与结果

- `npm test` — 26 tests，26 pass，0 fail。
- `node scripts/browser-smoke.mjs`（Edge）— 全项 PASS，`EDGE_EXIT=0`。
- `EDGE_PATH='C:\Users\Lenovo\AppData\Local\Google\Chrome\Application\chrome.exe'; node scripts/browser-smoke.mjs`（Chrome）— 全项 PASS，`CHROME_EXIT=0`。
- 响应式与 200% 缩放等效检查：`1920×1080`、`1600×900`、`1366×768`、`768×1024`、`390×844`、`320×720`、`960×540`、`683×384`、`640×360` 均无页面横向溢出且操作按钮高度 `>= 44px`。
- 截图产物写入系统临时目录，不纳入游戏档案：`tlw-phase09a-deduction-tutorial.png`、`tlw-phase09a-320-zh-tutorial.png`、`tlw-phase09a-zoom200-deduction.png` 及现有烟测场景截图。

## 遗留限制

- 未运行 NVDA、Windows Narrator 或其他真机屏幕阅读器人工听读测试。
- 未修改 PHASE 08A 的资料缺口、证据状态、风险状态或结局资格；未进入 PHASE 10。
