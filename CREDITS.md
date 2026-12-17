# Credits · 来源与许可

## 项目代码与内容

Copyright (c) 2026 wlc21513  
SPDX-License-Identifier: MIT

代码、界面、题库与手写文字以 [MIT License](LICENSE) 发布。

## 结构示意图

[assets/structures](assets/structures) 中的 22 张完整结构图和
[assets/r-groups](assets/r-groups) 中的 22 张 R 基团特写，是由本项目
[tools/build_structures.py](tools/build_structures.py) 依据项目内
[js/data.js](js/data.js) 中的 SMILES 生成的开源重绘 SVG，**不是教材插图**。
生成器用 [RDKit](https://github.com/rdkit/rdkit) 计算二维坐标和键级，然后由本项目
自己的排版代码画出固定的两性离子主链（`H₃N⁺—C—COO⁻`）、完整写出的
`CH₂/CH₃` 等基团、黑色键线和整块青绿色 R 高亮；没有使用 RDKit 的默认彩色 depiction。
完整图保留两性离子形式（羧基带负电、氨基带正电；Asp/Glu 的侧链羧基也带负电；
Lys/Arg/His/Pyl 的侧链按主要离子形式画出）；Cys、Sec、Tyr 的侧链此处画为中性。
青绿色块标出 R 基团，R 基团特写仅保留侧链相关原子/键。Gly 的 R 基团为 H，
所以完整图只高亮 α-碳上的一个 H（另一个 H 为普通样式）。

RDKit 采用
BSD 3-Clause License，许可全文见 [assets/licenses/RDKit-LICENSE.txt](assets/licenses/RDKit-LICENSE.txt)。
RDKit 的版权归其作者所有；本项目不声称对 RDKit 本身拥有版权。

SMILES 及结构数据用于教学示意；核对时可参考
[PubChem](https://pubchem.ncbi.nlm.nih.gov/)。项目的知识范围参考杨荣武
《生物化学原理》（第 4 版）第 2 章，但**仓库不包含**任何教材扫描页、教材原图、
习题原文或带教材原图的截图。

## 字体

Noto Sans SC、Noto Serif SC 与 Fraunces 通过各自的 SIL Open Font License 1.1
授权，许可文本位于 [assets/licenses](assets/licenses)。

## 开放参考资料

拓展考点参考的网页资料列在 [README](README.md#拓展内容参考来源) 的
“拓展内容参考来源”一节。它们仅作为知识核对来源；本仓库不包含这些网站的
页面、图片或其他受版权保护的内容。
