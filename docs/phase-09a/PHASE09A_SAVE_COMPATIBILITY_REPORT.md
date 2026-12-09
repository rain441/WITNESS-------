# THE LAST WITNESS — PHASE 09A
## Save Compatibility: Implemented and Tested

**状态：** 已实现。继续使用现有 `tlw.save.v1` / schema 1；未新增或覆盖其他存档键。

## 存档结构

教程状态以 `tutorial` 子树保存在游戏状态内，包含版本号、总状态、首次进入资格、自动触发开关、当前模块、模块步骤、退出原因及独立练习状态。练习内容有长度与枚举限制，不包含正式案件证据节点。

教程状态由 `js/systems/tutorial.js` 创建和归一化，`js/state/gameState.js` 在存档读取时安全补全。正式案件存档、证据来源状态及 schema 版本没有升级或改写。

## 旧档处理

- schema 1 旧档缺少 `tutorial` 时，填入版本 1 默认值。
- 旧档 `firstRunEligible` 和 `autoTriggersEnabled` 设为 `false`，避免老玩家继续时被新手引导打断。
- 旧玩家仍可通过 Field Guide 主动打开教程。
- 新档首次进入可正常展示案件介绍及教程开始/跳过入口。
- 模块 ID、状态、步骤序号、练习关系、文本长度均经过白名单/范围归一化；异常子字段不会覆盖案件状态。
- 未知 save schema 及无法读取的存档仍沿用原有保护逻辑，不由教程代码清除或替换。

## 保存、恢复与重置

- 教程步骤、完成/跳过状态和练习进度随现有状态订阅保存在同一存档。
- 单元测试保存并恢复了暂停在 Timeline 第 3 步的教程状态。
- 新调查/结局回放保留用户设置与教程进度；用户可在设置中单独重置教程。
- `Reset Tutorial Progress` 有确认与取消路径。重置只替换 `tutorial` 子树；它不调用全局案件重置。
- 单元测试对重置前后全部非教程状态字段进行深比较（排除教程字段、事件审计数组及保存时间戳）；浏览器测试还对比发现证据、推理板、conduct 与 final review 快照。
- “练习关系”只写入 `tutorial.practice`，没有新增 `PRACTICE-*` 案件证据，也不改变证据档案、推理板、调查行为或结局评估。

## 验证结果

- schema 1 缺教程字段旧档兼容：PASS。
- 新教程状态持久化和恢复：PASS。
- 中断步骤与练习状态的归一化：PASS。
- 教程重置保留案件状态：PASS。
- 练习与正式推理/结局隔离：PASS。
- Chrome 与 Edge 保存/重载烟测：PASS。

详细结果见 [PHASE09A_TEST_REPORT.md](./PHASE09A_TEST_REPORT.md)。
