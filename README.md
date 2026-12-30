# 生物化学_氨酸斩 · AA SNAP

> 把 22 种蛋白质氨基酸，一个一个拿下。

一个为生物化学期末复习做的本地网页：用“初识 → 检索 → 反馈 → 间隔复习”的节奏，记忆氨基酸的缩写、结构、分类、性质、反应与功能。纯静态、无后端、无登录，学习记录只保存在自己的浏览器里。

**在线体验**：<https://wlc21513.github.io/amino-snap/>  
**开源许可**：[MIT](LICENSE) · 结构图是教材风格的自绘 SVG（[RDKit](https://github.com/rdkit/rdkit) 提供 2D 几何），不含教材原图。

![氨酸斩首页](preview/home.png)

## 开源版说明：结构图是重绘的，不是教材原图

- 上一轮个人学习版曾直接裁用教材《生物化学原理》（第 4 版）图 2-2～2-6。由于教材插图有版权，**这个公开仓库不包含那些扫描裁图**，也不包含带教材原图的截图。
- 现在的 22 张完整结构图和 22 张 R 基团特写，由 [tools/build_structures.py](tools/build_structures.py) 根据 [js/data.js](js/data.js) 中的 SMILES 生成：RDKit 只负责二维坐标、键级和原子数据，排版与绘制由本项目自己完成。统一的两性离子主链（`H₃N⁺—C—COO⁻`）、完整写出的 `CH₂/CH₃` 等基团、黑色键线、统一字号和整块青绿色 R 高亮——不是 RDKit 的默认彩色骨架图，也不是对教材原图的复制。
- 仍然是两性离子形式：`H₃N⁺—C—COO⁻`，Asp/Glu 侧链羧基为 `COO⁻`，Lys/Arg/His/Pyl 侧链按主要质子化形式画出；Cys、Sec、Tyr 的侧链在此示意图中保持中性。青绿色高亮块标出 R 基团。
- **“只看 R 基团”** 会过滤掉不属于 R 基团的原子和键，只放大侧链。Gly 的 R 基团是 H，完整图只把 α-碳上的一个 H 高亮；R 视图显示一个 `H` 色块。
- 想自己重新生成：`python -m pip install -r tools/requirements.txt`，然后运行 `python tools/build_structures.py`。需要联网安装 RDKit；网站运行本身不需要联网。
- 结构图生成细节、许可与参考数据见 [CREDITS.md](CREDITS.md)。

![开源重绘结构式与 R 基团高亮](preview/atlas.png)

![只看 R 基团模式](preview/atlas-r.png)

## 立即运行

当前本地预览：<http://127.0.0.1:4173>（若服务器没有运行，见下）

1. 双击 [start.cmd](start.cmd)（使用本机 Python 启动静态服务器并打开浏览器）；或
2. 在本目录执行：

   ```powershell
   python -m http.server 4173 --bind 127.0.0.1
   ```

   然后打开 <http://127.0.0.1:4173>。

也可以直接双击 [index.html](index.html) 打开。页面不需要联网、不会请求 CDN；但个别浏览器会限制 `file://` 页面使用本地存储，所以更推荐本地服务器方式。

## 里面有什么

| 模块 | 做什么 |
| --- | --- |
| 今日背记 | 每天先学新词：初识卡 → 一道小测 → 即时解析。到期内容自动插入当天计划；答错会按更短间隔重排，并在本组末尾“趁热再练”。 |
| 专项测验 | **6 种练法**：缩写闪击、结构辨识、分类与性质、反应与功能、**拓展加餐**、20 题混合模拟。限时作答，逐题解析，完成后有成绩与错题回看。 |
| 氨基酸图鉴 | 22 张结构档案。支持中文名、英文名、三字母/单字母和“咪唑”“含硫”等关键词；可按四类、只看必需筛选；可切换“只看 R 基团”。点开可看完整考点档案，也可“单独练这个”。 |
| 错题本 | 所有答错的题自动收入；重做并答对即订正。保留“待订正 / 已订正”两栏，可一键重练全部错题。 |
| 学习统计 | 已点亮/已掌握、连续学习、正确率、四类进度、近 14 天节奏、由错题指向的薄弱点、最近测验。 |
| 学习设置 | 每日新学量 6 / 8 / 11 / 22，答题音效开关，JSON 导出，重置全部进度。 |

支持的键盘操作：`1`–`4` 选答案，`Enter` 继续，`Esc` 关闭弹窗 / 请求退出，图鉴中按 `/` 聚焦搜索框。

## 知识口径

### 教材主线

以 **杨荣武《生物化学原理》（第 4 版）第 2 章“氨基酸”（纸质书 pp. 8–18）** 为主干。分类、pKa、疏水指数取自教材表 2-1；中文名、三字母/单字母、结构概念与两性解离见教材 pp. 8–16；活性物质前体见教材表 2-2。

- **四类按本教材口径**：非极性脂肪族 6（Gly、Ala、Val、Leu、Ile、Pro）；不带电荷的极性 6（Ser、Thr、Cys、Met、Asn、Gln）；芳香族 3（Phe、Tyr、Trp）；带电荷的极性 7（Asp、Glu、Sec 带负电；His、Arg、Lys、Pyl 带正电）。
- **必需氨基酸按本教材**：9 种必需（Val、Leu、Ile、Thr、Met、Phe、Trp、Lys、His）＋ Arg 为半必需。不同教材/营养学口径可能把 His、Arg 都归为半必需，本网站主线题按杨荣武第 4 版口径出题，并在相关解释中明确标注“按本教材”。
- **保留必要的细微差别**：Met 教材归入不带电荷极性，但亦有人主张归为非极性/中性；His 咪唑基 pKa≈6.0，生理 pH 下仅小部分质子化，教材仍将其归为带正电/碱性；Cys 的 pI 要取 α-COOH 与 —SH 的平均，而不是与 α-NH₃⁺ 平均。
- **pI 是近似计算值**：按教材表 2-1 的一位小数 pKa 计算，保留两位小数，例如 Gly 用 (2.4＋9.8)/2＝6.10。它与精确测定值（如 Gly 5.97）可能差 ±0.1 左右；考试时以题目给定的 pKa 为准。Pyl 的 pKa、pI 教材未列，不要求计算。

### 拓展加餐：按重要程度筛选过

这些内容 **独立标记为「拓展」、独立归入「拓展加餐」专场**，不会把教材主线的分类口径弄乱。如果时间紧，可以先只学主线，再回来加餐。当前有 **35 道拓展题**（20 道生糖/生酮去向 + 15 道人工题）。

| 重要程度 | 定位 | 内容 |
| --- | --- | --- |
| ★★★ 必背 | 教材主线，优先保底 | 22 种名称/缩写、结构识别、四类归属、必需氨基酸、pI、手性、两性离子；茚三酮例外、Sanger/Edman、280 nm 紫外吸收、Cys 二硫键、Met→SAM、活性物质前体等书内高频内容。 |
| ★★ 常考延伸 | 容易在选择题里作为“眼前一亮”的选项 | L-Cys 的 R 构型；CNBr 在 Met 羧基侧裂解；酸水解破坏 Trp，Asn/Gln 分别脱酰胺为 Asp/Glu；生糖/生酮（Leu、Lys 纯生酮；PITTT 兼生；其余 13 种生糖）；GSH 的 γ-谷氨酰键；PKU；胶原羟化需维生素 C；Glu 脱氢酶。 |
| ★ 了解即可 | 只在拓展专场出现，不贪多 | Cys 的 DTNB/碘乙酸工具；Tyr 的米伦反应；Arg 的坂口反应；Phe/Tyr/Trp 的黄蛋白反应。 |
| 已删去 | 偏临床/代谢细节，或在本章性价比低 | 乙醛酸（Hopkins–Cole）与 Pauly 重氮反应；DNS-Cl；Ser 的一碳单位与 O-糖基化；枫糖尿症；白化病；Gln 条件必需；Arg 酶/尿素循环细节；Asp 供尿素第二氮；Sec/Pyl 重编码细节。 |

> 拓展只用于扩大选择题的“见过面”范围，不替代任课教师的讲授口径。删去的条目并非错误，只是不属于第 2 章氨基酸部分最值得优先投入的内容。

#### 拓展内容参考来源

教材主线之外，主要对照了以下开放式教学资料与综述性条目，取多个来源一致、且常见于本科考试的内容：

- [Chemistry LibreTexts：16.2 Amino Acid Catabolism](https://chem.libretexts.org/Courses/Fullerton_College/Introductory_Biochemistry/16:_Amino_Acid_Metabolism/16.02:_Amino_Acid_Catabolism)（Leu/Lys 纯生酮、Phe/Tyr 生糖兼生酮等）
- [Chemistry LibreTexts：Qualitative Testing of Amino Acids and Proteins](https://chem.libretexts.org/Courses/Los_Medanos_College/Chemistry_6_and_Chemistry_7_Combined_Laboratory_Manual_(Los_Medanos_College)/01:_Experiments/1.29:_Experiment_729_Qualitative_Testing_of_Amino_Acids_and_Proteins_1_2)（黄蛋白反应等呈色实验）
- [Wikipedia：Molecular configuration](https://en.wikipedia.org/wiki/Molecular_configuration)（L-氨基酸多为 S 构型，Cys 为 R）
- [Wikipedia：Cyanogen bromide](https://en.wikipedia.org/wiki/Cyanogen_bromide)（CNBr 在 Met 羧基侧裂解）
- [Wikipedia：Glucogenic amino acid](https://en.wikipedia.org/wiki/Glucogenic_amino_acid)（PITTT 及 13 种生糖氨基酸）

## 题库与复习算法

题库共 **377 道**四选一题，全部带解析：

| 来源 | 数量 | 说明 |
| --- | ---: | --- |
| 缩写互认 | 132 | 22 种 × 6 个方向（中文 → 三字母/单字母，三字母/单字母 → 中文，以及互转） |
| 结构辨识 | 44 | 看结构选名、看名字挑结构各 22 题；全部使用本项目的开源重绘结构图 |
| 分类、性质与 pI | 135 | 四类归属、21 道 pI 计算、手性/必需性/电荷/物理性质、66 道线索联想、跨类比较题 |
| 反应与功能 | 31 | 茚三酮、Sanger、Edman、亚硝酸、甲醛、成肽、二硫键、磷酸化、SAM、活性物质前体、紫外吸收、硒蛋白等 |
| 拓展加餐 | 35 | 20 道生糖/生酮代谢去向（20 种常见氨基酸各 1 道）＋ 15 道人工题（Cys 构型与巯基工具、CNBr、酸水解、生糖生酮、GSH、Glu 脱氢酶、PKU、维生素 C、3 个经典颜色反应） |

每次进入专场时重新抽题；“拓展加餐”抽 10 题 / 4 分钟；“混合模拟”由 6 道缩写＋4 道结构＋4 道分类性质＋4 道反应功能＋2 道拓展组成；图鉴里的“单独练这个”会从该氨基酸的相关题中抽 6 道。

**间隔复习（简化 Leitner）**：初次答对后，下次复习约在 1 天 → 3 天 → 7 天 → 15 天 → 30 天后；答错则降低一级，约 10 分钟后到期，并在本组末尾追加一次同氨基酸再练。阶段 4 及以上统计为“已掌握”。参数写在前端，刷新/重开浏览器不会丢失。

## 数据与隐私

- 进度保存在当前浏览器的 `localStorage`，键名 `amino-snap:state:v1`。没有后端、没有统计脚本、没有外部字体或图片请求。
- 换浏览器、清除站点数据或换设备不会自动同步。可在“学习设置”里导出 JSON 备份留档（当前仅提供导出，不提供导入）。
- “重置全部进度”会清空字卡、复习安排、错题本、统计与测验记录，且无法恢复；操作前有二次确认。

## 项目结构

```text
.
├── index.html                  入口
├── start.cmd                   Windows 一键本地服务器
├── css/styles.css              视觉系统与响应式布局
├── js/data.js                  22 种氨基酸考点数据、分类、拓展笔记、速记签
├── js/quiz-data.js             377 道题的生成器与人工题
├── js/app.js                   状态、路由、学习/测验流程、错题本、统计
├── assets/structures/*.svg     22 张教材风格自绘结构图（RDKit 2D 几何）
├── assets/r-groups/*.svg       22 张 R 基团特写（同一张图的 R 区域）
├── assets/fonts/               本地打包字体（Noto Sans SC / Noto Serif SC / Fraunces）
├── assets/licenses/            字体与 RDKit 的许可文本
├── tools/build_structures.py   教材风格 SVG 排版器（自写）
├── tools/chem_core.py          结构图生成用的化学辅助函数（两性离子等）
├── tools/amino_acids.json      生成器使用的 SMILES 清单
├── tools/requirements.txt      RDKit 依赖
├── preview/                    页面预览图（由开源重绘结构生成）
├── CREDITS.md                  来源、许可与教材图片未收录说明
├── LICENSE                     MIT
└── README.md
```

不需要构建、不需要安装依赖；所有脚本都是普通 `<script>`，可直接部署到任意静态托管（GitHub Pages 也行）。

## 重新生成结构图

结构图是可复现的开源生成物，不是必须提交的图片素材，但仓库保留 SVG 以便直接打开网站。

```powershell
python -m pip install -r tools/requirements.txt
python tools/build_structures.py
```

- 输入：`tools/amino_acids.json`（由 `js/data.js` 的 SMILES 导出）和生成器里的固定规则。
- 输出：`assets/structures/*.svg` 与 `assets/r-groups/*.svg`。
- `chem_core.py` 会把氨基/羧基写成两性离子，侧链电荷按上面“开源版说明”处理；`build_structures.py` 再从 RDKit 坐标重排成固定主链、完整写出的 CH₂/CH₃ 基团标签、黑色键线和整块 R 高亮。
- 测试时使用 RDKit 2026.9.3；`requirements.txt` 只要求 `rdkit>=2024.3`。不同 RDKit 版本可能让二维几何略变；版面由本项目的代码决定。
- 只修改文字、题库或样式不需要运行此脚本。

## 第三方与许可

- **本项目代码、界面与原创文字**：MIT License，见 [LICENSE](LICENSE)。
- **结构图**：由本项目自写的教材风格排版器生成，按 MIT 随项目提供；[RDKit](https://github.com/rdkit/rdkit) 提供 2D 几何，RDKit 本身的 BSD 3-Clause 许可见 [assets/licenses/RDKit-LICENSE.txt](assets/licenses/RDKit-LICENSE.txt)。详细生成说明见 [CREDITS.md](CREDITS.md)。
- **字体**：Noto Sans SC、Noto Serif SC、Fraunces，SIL Open Font License 1.1；许可文本见 [assets/licenses](assets/licenses)。
- **教材**：知识范围与教材口径参考杨荣武《生物化学原理》（第 4 版）第 2 章；仓库不收录该书的扫描页或教材原图。

> 这是一个学习辅助工具，不是考试原题或官方答案。若与任课教师课件、习题集口径不同，请以任课教师要求为准；pI 等数值请以题目给定的 pKa 计算。
