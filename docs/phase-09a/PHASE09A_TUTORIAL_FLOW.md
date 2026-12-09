# THE LAST WITNESS — PHASE 09A
## Tutorial Flow & Trigger Map

**状态：** BATCH A 设计稿，等待审批。不是已实现流程。

## 1. 新玩家首次游玩

```text
MAIN MENU
  └─ NEW INVESTIGATION
       └─ OPENING / TUTORIAL 01
            ├─ START GUIDED INVESTIGATION → TUTORIAL 01 steps → BEGIN
            └─ SKIP TUTORIAL → mark uncompleted modules SKIPPED → BEGIN
                  ↓
             INVESTIGATION / TUTORIAL 02
                  ├─ read field note
                  ├─ inspect safe `Case file index` (no linked evidence)
                  └─ continue freely; first later archive access opens TUTORIAL 03
                       ↓ first visit to each feature
             EVIDENCE → INTERROGATION → TIMELINE → DEDUCTION → FINAL REVIEW
```

教程步骤均可关闭，屏幕导航仍可用。玩家不需要按固定顺序游玩；某个模块未完成不阻止进入其他系统。离开屏幕时，自动提示关闭并保留为可从 Field Guide 恢复的模块。

## 2. 触发器与再次进入规则

| Trigger key | 条件 | 动作 | 重复规则 |
|---|---|---|---|
| `new-investigation-first-run` | 新玩家无兼容存档，第一次点 NEW INVESTIGATION | opening 中显示 T01 intro 和 start/skip 选择 | 只自动触发一次；旧存档不给强制弹窗。 |
| `screen:investigation` | T02 尚未完成/跳过，第一次进入调查屏幕 | 打开 T02；重点目标 `police/case-board` | 离开不锁屏；完成或跳过后不再自动弹。 |
| `screen:evidence` | T03 尚未完成/跳过，第一次打开 Evidence | 显示字段说明；若无记录，说明空档案的含义 | 用户可在有记录/无记录状态学习；不改发现状态。 |
| `screen:interviews` | T04 尚未完成/跳过，第一次打开 Interviews | 高亮人物选择、话题、呈交材料与 unresolved 控件 | 不自动点击、提问或选择人物。 |
| `screen:timeline` | T05 尚未完成/跳过，第一次打开 Timeline | 高亮筛选、时间来源字段与 DIG-004 说明 | 不自动加入事件节点。 |
| `screen:deduction` | T06 尚未完成/跳过，第一次打开 Deduction | 打开隔离练习 | 练习完成只改 tutorial 子状态。 |
| `screen:verdict` | T07 尚未完成/跳过，第一次打开 Final Review | 展示审查过程与合法性差别 | 不显示任何隐藏结论或建议凶手。 |
| `help:replay:<module>` | 玩家从 Help 主动选择复看 | 仅重播所选模块 | 默认保留该模块此前状态；退出继续标记 skipped 或回到原完成状态，按实现审定。 |
| `settings:reset-tutorial` | 玩家在设置中确认教程重置 | 清除 tutorial 子状态并重启新手教程 | 案件字段和存档其余部分保持逐字段相同。 |

## 3. T02 安全演示流程

1. 进入调查屏幕时，显示位置导航与检查点说明。
2. 指向 Blackwood Police Department 的 `Case file index` 按钮；这是 JSON 中没有证据关联的既有检查点。
3. 玩家自行选择 `INSPECT · Case file index`。
4. 现有游戏反馈“无登记证据关联”；教程说明一次检查可以是浏览动作，不等于发现证据。
5. 提醒后续地点会有链接登记条目的检查点；玩家自行决定是否检查，教程不代替点击。

此流程不更改任一正式证据状态，也不要求玩家打开、移动或取得物品。

## 4. T06 教学分步流程

1. **区分材料** — 说明教程练习与案件板完全分开，展示两张练习卡并读出 `TUTORIAL EXAMPLE — NOT CASE EVIDENCE`。
2. **选择联系** — 玩家自己选择关系类型；界面简短解释可选关系的字面含义，不暗示案件应该建立什么联系。
3. **写出范围窄的理由** — 要求玩家说明这两条虚构清单最多支持什么。禁止写入正式案件推理。
4. **复核与修正** — 玩家提交后看到这是 tutorial-only 记录，可改关系、改文字或清除。若误选，提示解释不符合材料字面，不把错误状态带入正式 board。
5. **收束** — 明确两条相符记录仍不证明记录真实性、独立性或其他因果；完成只解锁 T06 完成标记。

## 5. 进度状态

每个模块有 `NOT_STARTED | IN_PROGRESS | COMPLETED | SKIPPED` 状态。全局状态按以下规则计算：

- `NOT_STARTED`：从未启动任何模块。
- `IN_PROGRESS`：至少一个模块开始，且仍有未完成模块。
- `COMPLETED`：全部模块完成，或玩家逐个复看后已完成全部模块。
- `SKIPPED`：玩家使用全局跳过；各模块记为 `SKIPPED`。单模块跳过不会把已完成模块改为 skipped。

进度不作为游戏资格/剧情变量。它不参与结局判定、证据门槛、剧情分支或人物反应。

## 6. 中断与异常处理

- 浏览器刷新：恢复 `activeModule` 与 step；不重复播放已完成模块。
- 手动跳到其他页面：教程收起并保留状态，用户可以从 Help 继续。
- 当前目标不存在：不自动推进，不更改案件数据；步骤提供纯文本备选说明。
- Escape：关闭当前教程，焦点回到触发控件或屏幕标题，当前模块记为 skipped/dismissed；不离开游戏、不删除草稿。
- 存档损坏/不兼容：继续遵从现有存档保护流程；教程状态提供安全默认值，不清除原始存档。
- 页面缩窄或放大：提示面板转为文档流，不覆盖检查点、表单或底部导航。
