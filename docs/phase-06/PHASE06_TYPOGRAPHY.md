# THE LAST WITNESS — PHASE 06
## Typography System and License Review

**版本：** 0.1 — Review Draft  
**授权核验日期：** 2026-12-02  
**注意：** 下表是对上游许可文本的设计阶段核验。最终打包前仍须核对实际下载文件内附的许可证、版本及字体文件。

## 字体层级

| 用途 | 首选 | 回退 | 桌面字号／字重／排版 |
|---|---|---|---|
| 主标题 | Oswald Bold | Arial Narrow Bold、Segoe UI Semibold | 56–80 px；大写；字距 0.08–0.14 em |
| 场景标题 | Oswald Medium | Arial Narrow、Segoe UI Semibold | 24–32 px；短英文标题可大写 |
| 人物姓名 | Source Sans 3 Semibold | Segoe UI、Arial | 20–26 px；标准 Title Case |
| 正文 | Source Sans 3 Regular | Segoe UI、Arial | 17–19 px；行高 1.5–1.65 |
| 对话 | Source Sans 3 Regular | Segoe UI、Arial | 18–20 px；行宽约 65–78 个英文字符 |
| 证据 ID、时间戳 | IBM Plex Mono | Consolas、Courier New | 14–16 px；等宽、数字固定宽度 |
| 简体中文 | Noto Sans SC | Microsoft YaHei、系统 CJK Sans | 正文至少 16 px；行高 1.55–1.7 |

中文与英文混排时，证据 ID、时间、编号保持等宽字体；中文不使用全角大写模拟英文标题。

## 授权核验

| 字体 | 上游许可 | 商业项目／本地部署 | 限制与交付要求 | 结论 |
|---|---|---|---|---|
| Oswald | SIL Open Font License 1.1；Google Fonts 元数据将其标为 OFL | 可随软件捆绑和本地部署，按许可证保留版权与许可证文本 | 字体不能单独出售；修改版不得在未经许可时使用保留名称 | 可作为首选标题字；下载时保存对应 OFL 文件 |
| Source Sans 3 | Adobe 上游开源字体；Google Fonts 上游元数据标为 OFL | 可在商业网页项目中本地部署，按上游许可证交付 | 核对取得的具体版本和字体包附带许可，不从非官方镜像取文件 | 可作为正文首选；打包前复核许可证副本 |
| IBM Plex Mono | SIL Open Font License 1.1 | 可随软件捆绑、本地部署和商业使用，须附许可证与版权声明 | 不得单独出售字体；修改版须遵守保留名称条款 | 可用于证据编号和时间戳 |
| Noto Sans SC | SIL Open Font License 1.1；Google Fonts 元数据标为 OFL | 可用于商业项目并本地部署，按许可证保留声明 | 使用简体中文子集；避免打包过大的全字库版本；核对所选 TTF/OTF 许可 | 可作为中文首选 |
| Arial、Segoe UI、Consolas、Microsoft YaHei、PingFang SC | 随操作系统提供的专有系统字体，许可由系统／字体权利人控制 | 作为本机回退字体调用，不复制进游戏资产包 | 不作为可分发字体文件；如需嵌入或再分发须另行确认许可 | 仅回退，不列为捆绑资产 |

## 官方许可来源

- Oswald： [Google Fonts 上游元数据](https://github.com/google/fonts/blob/main/ofl/oswald/METADATA.pb)；[OFL 文件](https://github.com/google/fonts/blob/main/ofl/oswald/OFL.txt)
- Source Sans 3： [Adobe Fonts 字体页](https://fonts.adobe.com/fonts/source-sans-3)；[Adobe 官方字体仓库](https://github.com/adobe-fonts/source-sans)
- IBM Plex： [IBM 官方许可证](https://github.com/IBM/plex/blob/master/LICENSE.txt)；[IBM Design Language 字体说明](https://www.ibm.com/design/language/typography/typeface/)
- Noto Sans SC： [Google Fonts 上游元数据](https://github.com/google/fonts/blob/main/ofl/notosanssc/METADATA.pb)；[Noto CJK 项目](https://github.com/notofonts/noto-cjk)

## 最终部署检查

发布前须将字体来源、文件版本、许可证文件、版权声明和实际嵌入方式登记到资产清单。系统回退字体不随项目复制。字体授权检查是来源文本核验，不替代对最终二进制字体文件的审计。
