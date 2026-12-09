# THE LAST WITNESS — PHASE 06
## Color System

**版本：** 0.1 — Review Draft

## 核心颜色

| 颜色 | HEX | 建议界面占比 | 用途 | 使用限制 |
|---|---|---:|---|---|
| Obsidian Black | #0B0E12 | 48% | 主背景、电影转场、场景暗部 | 不能让交互对象与正文消失在暗处 |
| Charcoal Gray | #1B2026 | 26% | 侧栏、档案底板、对话面板 | 与主背景之间须有边线或亮度差 |
| Antique White | #E8E0D3 | 14% | 标题、正文、证据纸面 | 避免大面积纯白发光 |
| Cold Blue | #92AFC0 | 5% | 焦点、时间核验、来源标记 | 不绑定人物或罪责 |
| Muted Silver | #A4ABB0 | 5% | 次级文字、刻线、未定结论 | 不用于低对比度关键内容 |
| Blood Red | #7D3439 | 不超过 1% | 少量危险操作和不可逆操作警示 | 不用于嫌疑人头像、证据“有罪”状态或剧情结论 |

比例是全屏平均的目标范围，不要求每个场景逐像素满足。琥珀色 #C3A978 为程序待核验的辅助色，不属于剧情阵营色。

## 语义颜色

| 用途 | 色值 | 规则 |
|---|---|---|
| 主文字 | #E8E0D3 | 与 Obsidian Black 或 Charcoal Gray 配用 |
| 次级文字 | #B8BEC1 | 说明与来源标签；不承担唯一关键信息 |
| 辅助文字 | #98A0A5 | 非关键元数据，需保持可读 |
| 已核验来源 | #92AFC0 | 同时显示 VERIFIED SOURCE 文字 |
| 待认证／程序待核验 | #C3A978 | 同时显示 UNVERIFIED 或 PENDING APPROVAL |
| 不完整／受损 | #B9827C | 同时显示 DAMAGED 或 COMPROMISED |
| 禁用项 | #81898E | 保留标签与原因，不用透明度隐藏 |

## 证据状态编码

颜色永远不是状态的唯一编码。各状态同时使用文字与图形：

| 状态 | 图形 | 文字标签 |
|---|---|---|
| UNKNOWN | 空心圆 | UNKNOWN |
| DISCOVERED | 单线方框 | DISCOVERED |
| ANALYZED | 放大镜刻线 | ANALYZED |
| CONNECTED | 两端细线相连 | CONNECTED |
| DAMAGED | 断线 | DAMAGED |
| COMPROMISED | 有缺口的环 | COMPROMISED |
| INADMISSIBLE | 斜线标记 | INADMISSIBLE |

不使用绿色勾作为“推理正确”提示。正确关联使用文字说明其逻辑范围；不完整或错误关联要说明缺失的事实或越过的证据边界。

## 对比度与使用禁区

- 正文和交互文字目标对比度至少 4.5:1；大字与重要图形至少 3:1。
- 重要操作不能仅靠颜色变化区分；须同时显示名称、形状或说明。
- Blood Red 不表示 Noah、Claire 或其他人物的身份，不代表已定罪。
- Cold Blue 不代表“真相角色”，只用于来源、时间和焦点提示。
- 不以褪色、模糊或变红制造虚假的原件损坏状态。
