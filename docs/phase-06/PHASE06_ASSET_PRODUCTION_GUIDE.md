# THE LAST WITNESS — PHASE 06
## Asset Production Guide

**版本：** 0.1 — Review Draft  
**原则：** Never manufacture evidence to improve visual realism.

## 资产来源分类

1. **用户提供且获批的原始资产：**仅在有来源记录、审批和允许使用范围时使用。
2. **已批准的原创生成资产：**用于封面、环境和人物概念；须保存作者／生成记录、授权条件、批准人或审批记录。生成图不得成为案件原始证据。
3. **明确标记的示意资产：**只用于空白模板、播放器外框和界面布局；画面上必须清晰出现 ILLUSTRATIVE MOCKUP — NOT ORIGINAL EVIDENCE / 示意材料 — 非案件原始证据。
4. **尚未取得或未验证资产：**状态标为 UNVERIFIED 或 PENDING APPROVAL，不显示成已证实事实。

## 证据文件保护

禁止生成或编写：原始证据照片、录音或转录、法医报告、服务器日志、时间戳、监控截图、门禁导出、手写对账本内容、Claire 副本的事实材料和虚构哈希值。

没有原始文件时：

- 使用无案件内容的空白界面模板。
- 示意标记须出现在图像本身或证据预览的可见层。
- 不在模板里填入真实样式的案件时间、记录编号、人物引语、分析结论或哈希。
- 不把 AI 生成纹理、照片或文本冒充现场材料。
- 所有原件及获批副本保留原始比例、完整查看和来源说明。

## 图像生成与裁切流程

环境、封面和角色概念图可以原创生成，但在审批前均为 PENDING APPROVAL。图像提示词不得要求模型编造文字、证据标签、时间码或研究结果；标题由后期排版添加。

制作交付包括 16:9 场景主图、独立 9:16 手机构图、4:5 人物肖像与 2:3 封面。逐屏检查 1920×1080、1600×900、1366×768、平板和手机。证据图永不以 cover 模式裁切；提供全幅查看入口。裁切安全区域详见 PHASE06_RESPONSIVE_DESIGN.md。

## 字体许可流程

设计阶段核验的 Oswald、Source Sans 3、IBM Plex Mono 和 Noto Sans SC 上游版本均提供开放许可资料，其中 Oswald、IBM Plex Mono、Noto Sans SC 的上游标为 SIL Open Font License 1.1。Source Sans 3 的 Adobe 上游字体页及仓库说明开放许可；下载具体版本时必须核对随文件附带的许可文本。

OFL 字体可按其许可用于商业项目并随软件分发，但不能将字体文件单独出售；分发字体时保留版权和许可证文本，修改版遵守 Reserved Font Name 条款。上游来源：

- Oswald： https://github.com/google/fonts/blob/main/ofl/oswald/METADATA.pb
- Source Sans 3： https://fonts.adobe.com/fonts/source-sans-3
- IBM Plex Mono： https://github.com/IBM/plex/blob/master/LICENSE.txt
- Noto Sans SC： https://github.com/google/fonts/blob/main/ofl/notosanssc/METADATA.pb

系统字体 Arial、Segoe UI、Consolas、Microsoft YaHei 和 PingFang SC 只作为用户设备上的回退，不复制进项目资产。字体文件打包前核对实际版本、上游许可证、文件来源和声明。

## 声音许可流程

- 电影、游戏配乐和音效不得在无许可状态下使用。
- 原创委托须在交付单中明确网页游戏、宣传物料、修改、分发、地域和期限的授权范围。
- 录音素材登记录音者、采集来源、环境、许可和格式。
- 未完成授权登记的文件标为 PENDING APPROVAL，不打包。

## 资产验收单

每个交付文件记录：Asset ID、名称、来源、作者／生成方式、授权状态、是否原创、是否示意、使用场景、尺寸、比例、安全区、格式、版本、批准状态。只有真实资产生成后才能计算并记录其校验值；不预填虚构哈希。
