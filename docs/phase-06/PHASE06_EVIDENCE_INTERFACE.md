# THE LAST WITNESS — PHASE 06
## Evidence Archive and Authenticity Interface

**版本：** 0.1 — Review Draft

## 每个证据页面的固定字段

1. Evidence ID、名称、类别、发现位置和发现方式。
2. 玩家可见的发现时间、时间来源和时区。
3. 原始描述、分析结果和分析方法。
4. 关联人物、TL 事件、Statement ID 与矛盾目标。
5. 能证明什么、不能证明什么。
6. 来源状态、真实性、完整性、保管链和条件性可采性。
7. 玩家状态：UNKNOWN、DISCOVERED、ANALYZED、CONNECTED；附加 DAMAGED、COMPROMISED、INADMISSIBLE 独立显示。

## 来源状态标签

必须以完整文字显示，不能只用色块或图标：

- VERIFIED SOURCE — 来源已验证。
- APPROVED COPY — 已批准副本；不等于独立来源。
- ILLUSTRATIVE MOCKUP — NOT ORIGINAL EVIDENCE / 示意材料 — 非案件原始证据。
- UNVERIFIED — 尚未验证。
- PENDING APPROVAL — 尚未批准。

若没有批准原件，标记需出现在证据预览的显眼区域，而不只放在元数据、帮助说明或文件属性中。

## 来源、完整性与法律用途的分栏

状态字段互不替代：

- **Evidence progress**：发现、分析、连接。
- **Source authenticity**：来源已验证、未验证或有争议。
- **Integrity**：完整、受损或存在交接缺口。
- **Chain of custody**：逐次记录发现者、时间、地点、移交者、封条和开封理由。
- **Legal use**：条件性、仅作调查线索、存在不可采风险、尚待核定。

无“法院已经采纳”默认状态。条件性可采只能显示为条件性。

## 既定证据的展示限制

| Evidence ID／组 | 界面要求 |
|---|---|
| PHY-001 黄铜镇纸 | 原始发现描述、检验状态、擦拭细节是否核实；没有依据时不绘制擦拭痕迹 |
| PHY-002 衣物血迹 | 显示“接触转移”；不把血迹形态画成能区分接触时间或凶手身份 |
| PHY-003、DIG-007 | 原始现场照片与数字元数据可关联查看；不生成替代现场图 |
| DIG-001、DIG-002、DIG-003 | 原始记录来源分开列出；保留 DIG-002 原时间与校准说明；不生成伪时间码 |
| DIG-004 | 分列 Server Event Time、Original Terminal Time、Authentication Status；未经认证字段明确标记 |
| DIG-005、HID-001 | 实物发现记录与只读取证镜像分开；不生成假序列号、哈希或数据内容 |
| DIG-006、AUD-001、AUD-002、FOR-004 | 剪辑片段、旧项目源素材和比较报告分别呈现；波形只有在取得原音频后才显示为真实数据 |
| HID-002 | 逐页查看原始页面；未核对文本标记 TRANSCRIPTION PENDING VERIFICATION |
| DOC-001 至 DOC-003 | 不编写虚构邮件、手写句子、交接签名或日志字段 |
| FOR-001 至 FOR-004 | 以已批准报告文本为准；没有正式报告时显示空白模板及示意标识 |
| DOC-002 Claire 副本 | 区分 Original Source、Working Copy、Claire’s Copy、Provenance Status；不称其已认证或独立 |
| TES-001 至 TES-004 | 访谈程序状态与陈述内容分开；Evelyn 评估不提供犯罪判断 |

## 时间与录音的专用表现

- 摄像机原始时间永不覆盖。完成校准后另显核验时间，并记录参照来源。
- DIG-004 以双字段保留端点时间和服务器事件时间；修复版以 22:06 EDT 作为认证服务器事件时间，但须保留认证来源状态。
- AUD-001 和 AUD-002 永不合并成一份“原录音”。AUD-002 是有通知的项目记录素材；项目记录身份不自动等于任何用途均可采。
- RISK-03 未验证前，不把 19:12 显示为客观确定时间。分别显示 Recorded Time、File Metadata Time、Server Event Time 与 Authentication Status。

## 无原件的可视模板

允许空白表格、空白文件布局和无内容播放器。若模板中出现模拟时间、文件名或波形，须用显眼标签注明是界面示意，不能填入看似真实的案件数据。
