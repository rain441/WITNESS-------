# THE LAST WITNESS — PHASE 09A
## Accessibility Implementation & Verification Report

**状态：** BATCH B 已实现并通过自动化无障碍、对比度、键盘焦点与减少动态效果检查。真实屏幕阅读器（NVDA / Windows Narrator）人工听读未执行。

## 1. 本批落地的无障碍修复

### 键盘与焦点管理
- 修复同屏完成、跳过或关闭教程后焦点落回 `document.body` 的问题：统一通过 `restoreTutorialExitFocus()` 把焦点移至触发控件或当前屏标题（`#main-content h2, #main-content h1`）。
- 从 Field Guide 点击 `guide-replay` 重播模块后，无论是完成全部步骤还是按 `Escape` / `CLOSE` / `SKIP` 返回，均把焦点精准还给对应的 `[data-action='guide-replay'][data-id='...']` 按钮。
- 在推理练习表单（`<input>` / `<textarea>`）内按 `Escape` 时，先将焦点移出输入控件至 `#tutorial-heading` 并保留 `tutorialPracticeDraft` 草稿；再次按 `Escape` 则关闭当前引导并返回，不丢失案件数据。

### ARIA 与屏幕阅读器语义
- `.tutorial-intro` 补齐 `role="region"` 与 `aria-labelledby="tutorial-intro-heading"`。
- `.location-rail` 与 `.case-rail` 补齐语义化 `aria-label`（中英文切换），使 `.location-rail.tutorial-target` 挂载 `aria-describedby="tutorial-step-description"` 时具备完整地标名称。
- `tutorial-close` 的 `aria-label` 随界面语言在 `Close tutorial` / `关闭当前引导` 间切换。
- 练习区块与每张 `.practice-record` 均附带含 `TUTORIAL EXAMPLE — NOT CASE EVIDENCE` 的 `aria-label`，与正式案件证据条目明显区分。
- 提交练习反馈仅通过行内 `.tutorial-feedback[role="status"]` 播报，避免同时触发全局 `.toast[role="status"]` 造成重复朗读（仅空表单校验提示保留 notice）。
- 补全 `.sr-only` 等基础组件样式，确保仅面向屏幕阅读器的标签不会错误在画面上占宽显示（实测 `1px × 1px`）。

### 视觉、对比度与减动效
- 按 PHASE 06 色彩与无障碍规范补全 `css/components.css` 缺失的基础按钮、表单、状态标签、提示框与分割线样式；浏览器实测核心按钮、状态标签、提示框与正文的前景/背景计算对比度全部 `>= 4.5:1`，触控按钮高度 `>= 44px`。
- 修正 `css/responsive.css` 中窄屏（`max-width: 760px`）与矮屏（`max-height: 520px`）的 `.bottom-nav` 规则（取消包裹换行并取消窄屏/矮屏粘底遮挡），实测 `320×720` 与 200% 缩放等效视口（`640×360`、`683×384`、`960×540`）下中文长文案与练习表单均无横向溢出且无底部导航遮挡。
- 强化 `body.reduce-motion` 与 `@media (prefers-reduced-motion: reduce)`，覆盖 `html` 滚动行为与全页面过渡/动画时长（`<= 0.01ms`、`scroll-behavior: auto`）；Edge 与 Chrome 均通过应用内开关及 CDP `Emulation.setEmulatedMedia` 验证。

## 2. 未覆盖项目

- 未在 NVDA 或 Windows Narrator 下进行真机逐条朗读体验测试。
