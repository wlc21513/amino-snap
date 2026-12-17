/*
 * 氨酸斩 · 题库
 * - 自动生成：缩写互认、结构识别、四类归属、pI 计算、性质/功能线索题
 * - 人工编写：分类规律、等电点概念、显色/N 端分析、侧链反应、活性物质前体
 * 所有题目均为四选一；answer 是正确选项在 options 中的下标。
 */

const DECKS = [
  {
    id: 'codes',
    number: '01',
    title: '缩写闪击',
    kicker: 'CODES',
    desc: '中文名、三字母、单字母，六个方向来回认。把缩写反射练出来。',
    count: 10,
    seconds: 150,
    theme: 'yellow',
    icon: 'tag',
    size: 'short'
  },
  {
    id: 'structures',
    number: '02',
    title: '结构辨识',
    kicker: 'STRUCTURES',
    desc: '看结构选名字，或看名字挑结构。专治“侧链长得像”。',
    count: 10,
    seconds: 180,
    theme: 'mint',
    icon: 'hex',
    size: 'compact'
  },
  {
    id: 'properties',
    number: '03',
    title: '分类与性质',
    kicker: 'PROPERTIES',
    desc: '四类归属、酸碱性、pI、手性、极性与特殊性质，一次串起来。',
    count: 10,
    seconds: 180,
    theme: 'coral',
    icon: 'sliders',
    size: 'compact'
  },
  {
    id: 'reactions',
    number: '04',
    title: '反应与功能',
    kicker: 'REACTIONS & ROLES',
    desc: '茚三酮、Sanger、Edman、磷酸化、SAM，以及那些“前体是谁”。',
    count: 10,
    seconds: 210,
    theme: 'blue',
    icon: 'bolt',
    size: 'compact'
  },
  {
    id: 'extras',
    number: '05',
    title: '拓展加餐',
    kicker: 'EXAM EXTRAS',
    desc: '只留较常考的延伸：Cys 的 R 构型、CNBr、酸水解、生糖生酮、GSH 与维生素 C。偏冷门的内容已经删去。',
    count: 10,
    seconds: 240,
    theme: 'plum',
    icon: 'spark',
    size: 'wide'
  },
  {
    id: 'mixed',
    number: '06',
    title: '混合模拟',
    kicker: 'FULL MIX',
    desc: '核心题型与拓展题混在一起，20 题限时模拟。检查真正的掌握程度。',
    count: 20,
    seconds: 480,
    theme: 'ink',
    icon: 'target',
    size: 'wide'
  }
];

function aaLabelFor(a) {
  return a.name + '（' + a.three + ' / ' + a.one + '）';
}

// ----------------------------- 人工编写题 -----------------------------

const STATIC_QUESTIONS = [
  // ---------- 分类、必需氨基酸、手性、两性解离 ----------
  {
    id: 'static:essential-count', deck: 'properties', tag: '必需氨基酸', aaIds: [],
    prompt: '按本教材，人体必需氨基酸共有多少种？',
    options: ['8 种', '9 种', '10 种', '12 种'], answer: 1,
    explanation: '教材列出 9 种：Lys、Trp、Phe、Met、Thr、Ile、Leu、Val、His。Arg 单独列为半必需氨基酸。'
  },
  {
    id: 'static:essential-semi', deck: 'properties', tag: '必需氨基酸', aaIds: ['arg'],
    prompt: '按本教材，下列哪种氨基酸属于半必需氨基酸？',
    options: ['组氨酸 His', '精氨酸 Arg', '赖氨酸 Lys', '色氨酸 Trp'], answer: 1,
    explanation: 'Arg 在青少年发育和妇女怀孕等需要量增大时可能“必需”，教材将其列为半必需。其余 9 种为必需，His 在必需之列。'
  },
  {
    id: 'static:essential-group', deck: 'properties', tag: '必需氨基酸', aaIds: [],
    prompt: '下列哪一组全部是人体必需氨基酸？',
    options: [
      'Lys、Trp、Phe、Met、Thr、Ile、Leu、Val、Ala',
      'Arg、His、Lys、Trp、Phe、Met、Thr、Ile、Leu',
      'Lys、Trp、Phe、Met、Thr、Ile、Leu、Val、His',
      'Lys、Tyr、Phe、Met、Thr、Ile、Leu、Val、His'
    ], answer: 2,
    explanation: '9 种必需氨基酸：Lys、Trp、Phe、Met、Thr、Ile、Leu、Val、His。口诀：“携一两本单色书来”＋组（His）。Ala、Tyr 不是必需，Arg 是半必需。'
  },
  {
    id: 'static:essential-not', deck: 'properties', tag: '必需氨基酸', aaIds: ['cys'],
    prompt: '下列哪种氨基酸不属于人体必需氨基酸？',
    options: ['缬氨酸', '亮氨酸', '半胱氨酸', '苯丙氨酸'], answer: 2,
    explanation: 'Val、Leu、Phe 都是必需氨基酸；Cys 在教材中归为非必需氨基酸。'
  },
  {
    id: 'static:bcaa-group', deck: 'properties', tag: '分类', aaIds: ['val', 'leu', 'ile'],
    prompt: '下列哪一组都属于支链氨基酸？',
    options: ['Val、Leu、Ile', 'Val、Leu、Met', 'Val、Ala、Ile', 'Leu、Ile、Thr'], answer: 0,
    explanation: '支链氨基酸（BCAA）是 Val、Leu、Ile。它们都是必需氨基酸，侧链都有支链且疏水。'
  },
  {
    id: 'static:aromatic-group', deck: 'properties', tag: '分类', aaIds: ['phe', 'tyr', 'trp'],
    prompt: '按教材分类，下列哪一组都是芳香族氨基酸？',
    options: ['Phe、Tyr、Trp', 'Phe、Tyr、His', 'Phe、Trp、His', 'Tyr、Trp、Ala'], answer: 0,
    explanation: '教材的芳香族氨基酸为 Phe、Tyr、Trp，均含苯环（Trp 为吲哚环）。His 虽含咪唑芳环，但教材将其归入带电荷的极性氨基酸。'
  },
  {
    id: 'static:polar-group', deck: 'properties', tag: '分类', aaIds: ['ser', 'thr', 'cys', 'met', 'asn', 'gln'],
    prompt: '按教材分类，下列哪一组都属于不带电荷的极性氨基酸？',
    options: [
      'Ser、Thr、Cys、Met、Asn、Gln',
      'Ser、Thr、Asp、Glu、Asn、Gln',
      'Gly、Ala、Val、Leu、Ile、Pro',
      'Phe、Tyr、Trp、His'
    ], answer: 0,
    explanation: '不带电荷的极性氨基酸共 6 种：Ser、Thr、Cys、Met、Asn、Gln。Asp、Glu 带负电，His 带正电。'
  },
  {
    id: 'static:charged-negative', deck: 'properties', tag: '分类', aaIds: ['asp', 'glu', 'sec'],
    prompt: '按教材分类，下列哪一组氨基酸的 R 基团在生理 pH 下带负电荷？',
    options: ['Asp、Glu、Sec', 'Asp、Glu、Lys', 'Asp、Asn、Glu', 'Asp、Glu、His'], answer: 0,
    explanation: 'Asp、Glu 的侧链羧基和 Sec 的硒醇基（pKa≈5.7）在生理 pH 下解离带负电。Lys、His 被归为带正电。'
  },
  {
    id: 'static:charged-positive', deck: 'properties', tag: '分类', aaIds: ['his', 'arg', 'lys', 'pyl'],
    prompt: '按教材分类，下列哪一组氨基酸的 R 基团在生理 pH 下带正电荷？',
    options: ['His、Arg、Lys、Pyl', 'His、Arg、Lys、Sec', 'His、Arg、Glu、Pyl', 'His、Lys、Asp、Arg'], answer: 0,
    explanation: '教材把 His、Arg、Lys、Pyl 归为带电荷的极性/碱性氨基酸。注意 His 的咪唑基 pKa≈6.0，生理 pH 下仅小部分质子化，但它仍按碱性归类。'
  },
  {
    id: 'static:unique-achiral', deck: 'properties', tag: '手性', aaIds: ['gly'],
    prompt: '下列哪种氨基酸没有手性碳？',
    options: ['丙氨酸', '甘氨酸', '脯氨酸', '缬氨酸'], answer: 1,
    explanation: 'Gly 的 R 基是 H，α-碳连有两个相同的 H，不具手性。其余 21 种至少有一个不对称碳原子。'
  },
  {
    id: 'static:two-chiral', deck: 'properties', tag: '手性', aaIds: ['thr', 'ile'],
    prompt: '下列哪两种氨基酸的α-碳之外还各有一个手性碳（共两个手性碳）？',
    options: ['Thr、Ile', 'Ser、Thr', 'Ile、Leu', 'Cys、Met'], answer: 0,
    explanation: 'Thr 的 β-碳连 —OH 和 —CH₃，Ile 的 β-碳连 —CH₃ 和 —CH₂CH₃，所以二者各有两个手性碳。'
  },
  {
    id: 'static:imino-acid', deck: 'properties', tag: '特殊结构', aaIds: ['pro'],
    prompt: '下列哪种氨基酸属于亚氨基酸？',
    options: ['脯氨酸', '甘氨酸', '组氨酸', '精氨酸'], answer: 0,
    explanation: 'Pro 的侧链与 α-氨基环合形成吡咯烷环，α-氨基成为仲胺（亚氨基），所以是亚氨基酸。'
  },
  {
    id: 'static:protein-config', deck: 'properties', tag: '手性', aaIds: [],
    prompt: '蛋白质中除甘氨酸外，组成蛋白质的氨基酸均为？',
    options: ['L-α-氨基酸', 'D-α-氨基酸', 'L-β-氨基酸', 'D-β-氨基酸'], answer: 0,
    explanation: '蛋白质中的氨基酸都是 α-氨基酸，具手性的均为 L 型。D 型可见于细菌细胞壁肽聚糖、短杆菌肽等，不是核糖体合成的蛋白质成分。'
  },
  {
    id: 'static:rotation', deck: 'properties', tag: '手性', aaIds: [],
    prompt: '关于氨基酸的 L/D 构型与旋光方向（+/-），下列说法正确的是？',
    options: [
      'L 型一定左旋，D 型一定右旋',
      'L/D 与 (+)/(-) 没有必然联系，旋光方向需由实验测定',
      'D 型都是右旋',
      'L 型都是右旋'
    ], answer: 1,
    explanation: 'L/D 表示费歇尔投影式中的构型，(+)/(-) 表示实际旋光方向。两者无必然联系，必须用旋光仪测定。'
  },
  {
    id: 'static:pi-definition', deck: 'properties', tag: '等电点', aaIds: [],
    prompt: '氨基酸的等电点 pI 是指？',
    options: ['溶液 pH＝7.0 时的 pH', '氨基酸净电荷为 0 时的溶液 pH', '氨基酸溶解度最大时的 pH', '氨基酸完全质子化时的 pH'], answer: 1,
    explanation: 'pI 是氨基酸净电荷为 0 时的 pH。此时氨基酸主要呈两性离子，在电场中不向两极移动。'
  },
  {
    id: 'static:ph-above-pi', deck: 'properties', tag: '等电点', aaIds: [],
    prompt: '某氨基酸溶液的 pH 高于其 pI，此时该氨基酸净电荷为？',
    options: ['带正电荷', '带负电荷', '净电荷为 0', '无法判断'], answer: 1,
    explanation: 'pH > pI 时，氨基酸净电荷为负；pH < pI 时净电荷为正。'
  },
  {
    id: 'static:high-melting', deck: 'properties', tag: '物理性质', aaIds: [],
    prompt: '氨基酸的熔点通常较高（很多高于 200 ℃）、易溶于水，主要原因是？',
    options: [
      '分子间只有氢键',
      '易形成两性离子晶体，正负电荷间的静电作用强',
      '侧链都是疏水基团',
      '都含有硫原子'
    ], answer: 1,
    explanation: '氨基酸在晶体和近中性水溶液中主要以内盐（两性离子）形式存在，正负离子间的静电作用强，因此熔点高、水溶性好。'
  },
  {
    id: 'static:at-pi-species', deck: 'properties', tag: '等电点', aaIds: [],
    prompt: '在某氨基酸的 pI 条件下，下列描述最准确的是？',
    options: [
      '净电荷为 0，主要以两性离子形式存在',
      '全部以不带电的中性分子存在',
      '正离子和负离子各占一半，没有两性离子',
      '净电荷可以是 +1 或 -1，取决于浓度'
    ], answer: 0,
    explanation: '等电点时净电荷为 0。氨基酸绝大多数以两性离子存在，少数解离成正、负离子的趋势和数目相等。'
  },
  {
    id: 'static:zwitterion-form', deck: 'properties', tag: '物理性质', aaIds: [],
    prompt: '游离氨基酸在近中性水溶液中主要以哪种形式存在？',
    options: ['两性离子（内盐）', '阳离子', '阴离子', '不带电的中性分子'], answer: 0,
    explanation: 'α-COOH 解离给出质子，α-NH₂ 接受质子，形成同时带正、负电荷的两性离子。'
  },
  {
    id: 'static:his-pka', deck: 'properties', tag: '特殊性质', aaIds: ['his'],
    prompt: '哪种氨基酸的侧链 pKa 最接近生理 pH，可在生理 pH 附近接受或给出质子？',
    options: ['组氨酸 His', '天冬氨酸 Asp', '谷氨酸 Glu', '精氨酸 Arg'], answer: 0,
    explanation: 'His 的咪唑基 pKa≈6.0，最接近生理 pH；这使它常参与酶的广义酸碱催化。Arg 的胍基 pKa≈12.5，Asp/Glu 侧链羧基 pKa≈4。'
  },
  {
    id: 'static:hydro-max', deck: 'properties', tag: '疏水性', aaIds: ['ile'],
    prompt: '按教材表 2-1 的疏水指数，下列哪种氨基酸的数值最大（最疏水）？',
    options: ['Ile（1.4）', 'Leu（1.1）', 'Val（1.1）', 'Arg（-2.5）'], answer: 0,
    explanation: '教材表 2-1 中 Ile 为 1.4、Leu 和 Val 为 1.1，Arg 为 -2.5。疏水指数越大，疏水性越强。'
  },
  {
    id: 'static:not-twenty', deck: 'properties', tag: '第21、22种', aaIds: ['sec'],
    prompt: '下列哪一种不属于通常所说的 20 种常见标准氨基酸？',
    options: ['丝氨酸 Ser', '硒代半胱氨酸 Sec', '半胱氨酸 Cys', '甲硫氨酸 Met'], answer: 1,
    explanation: 'Sec 是第 21 种蛋白质氨基酸，通常的 20 种标准氨基酸不含它；Pyl 是第 22 种。二者仍是蛋白质氨基酸，只是不常见。'
  },
  {
    id: 'static:sec-number', deck: 'properties', tag: '第21、22种', aaIds: ['sec'],
    prompt: '硒代半胱氨酸（Sec）在蛋白质氨基酸中的序号是？',
    options: ['第 20 种', '第 21 种', '第 22 种', '第 23 种'], answer: 1,
    explanation: 'Sec（U）是第 21 种，1976 年发现；Pyl（O）是第 22 种，2002 年发现。'
  },
  {
    id: 'static:pyl-number', deck: 'properties', tag: '第21、22种', aaIds: ['pyl'],
    prompt: '吡咯赖氨酸（Pyl）在蛋白质氨基酸中的序号是？',
    options: ['第 19 种', '第 20 种', '第 21 种', '第 22 种'], answer: 3,
    explanation: 'Pyl（O）是第 22 种，2002 年发现；它在少数产甲烷古菌中发现，教材归为识记内容。'
  },
  {
    id: 'static:pyl-sidechain', deck: 'properties', tag: '特殊结构', aaIds: ['pyl'],
    prompt: '关于吡咯赖氨酸 Pyl 的结构，下列描述正确的是？',
    options: [
      'Lys 的 ε-氨基通过酰胺键连接一个甲基吡咯啉环',
      'Cys 的硫被硒替换后的产物',
      '色氨酸吲哚环上多一个羟基',
      'Pro 的五元环上多一个羧基'
    ], answer: 0,
    explanation: 'Pyl 与 Lys 类似，但多了一个与 ε-氨基通过酰胺键相连的甲基吡咯啉环。Cys→Se 的替换描述的是 Sec。'
  },
  {
    id: 'static:sec-sidechain', deck: 'properties', tag: '特殊结构', aaIds: ['sec'],
    prompt: '硒代半胱氨酸 Sec 的侧链是？',
    options: ['—CH₂SH', '—CH₂SeH', '—CH₂OH', '—CH₂SCH₃'], answer: 1,
    explanation: 'Sec 是 Cys 的硫被硒替换：—CH₂SeH（硒醇基），pKa≈5.7，生理 pH 下主要解离带负电。'
  },

  // ---------- 化学反应、N 端分析与物理性质 ----------
  {
    id: 'static:ninhydrin-color', deck: 'reactions', tag: '茚三酮反应', aaIds: [],
    prompt: '氨基酸与水合茚三酮共热，除脯氨酸外，绝大多数 α-氨基酸产生的特征颜色是？',
    options: ['蓝色', '蓝紫色', '黄色', '砖红色'], answer: 1,
    explanation: '绝大多数 α-氨基酸与茚三酮共热生成蓝紫色物质，可在 570 nm 比色测定。Pro（及 Hyp）是例外，显黄色。'
  },
  {
    id: 'static:ninhydrin-pro', deck: 'reactions', tag: '茚三酮反应', aaIds: ['pro'],
    prompt: '下列哪种氨基酸与茚三酮共热显黄色？',
    options: ['Pro', 'Ser', 'Cys', 'Trp'], answer: 0,
    explanation: '脯氨酸是亚氨基酸，与茚三酮共热生成黄色物质；它的羟化产物羟脯氨酸也显黄色。'
  },
  {
    id: 'static:ninhydrin-gas', deck: 'reactions', tag: '茚三酮反应', aaIds: [],
    prompt: '氨基酸与水合茚三酮共热时发生氧化脱羧、脱氨，释放的气体是？',
    options: ['NH₃', 'CO₂', 'N₂', 'SO₂'], answer: 1,
    explanation: '反应中氨基酸先被氧化脱羧、脱氨，放出 CO₂，生成相应的醛；氨再与还原型茚三酮和另一分子茚三酮缩合成蓝紫色物质。'
  },
  {
    id: 'static:ninhydrin-nm', deck: 'reactions', tag: '茚三酮反应', aaIds: [],
    prompt: '用茚三酮反应比色测定氨基酸含量时，蓝紫色产物常用的测定波长是？',
    options: ['280 nm', '260 nm', '540 nm', '570 nm'], answer: 3,
    explanation: '茚三酮反应生成的蓝紫色物质在约 570 nm 有最大吸收，可用于氨基酸的定性和定量分析。'
  },
  {
    id: 'static:sanger-reagent', deck: 'reactions', tag: 'N 端分析', aaIds: [],
    prompt: 'Sanger 法标记多肽 N 端时所用的试剂是？',
    options: ['DNFB（2,4-二硝基氟苯）', 'PITC（异硫氰酸苯酯）', '水合茚三酮', '甲醛'], answer: 0,
    explanation: 'Sanger 试剂是 DNFB，也称 2,4-二硝基氟苯（FDNB）。它在此弱碱性条件下与游离 α-氨基反应生成黄色的 DNP-氨基酸。'
  },
  {
    id: 'static:sanger-purpose', deck: 'reactions', tag: 'N 端分析', aaIds: [],
    prompt: 'DNFB 与多肽游离 α-氨基反应后，经酸水解等处理，主要用于确定？',
    options: ['肽链的 N 端氨基酸', '肽链的 C 端氨基酸', '肽键的数目', '二硫键的位置'], answer: 0,
    explanation: 'DNFB 与 N 端氨基结合牢固，酸水解后其他肽键断裂，N 端残基成为黄色的 DNP-氨基酸，可被抽提、层析鉴定。'
  },
  {
    id: 'static:edman-reagent', deck: 'reactions', tag: 'N 端分析', aaIds: [],
    prompt: 'Edman 降解法从 N 端逐个测定氨基酸顺序时，所用的试剂是？',
    options: ['PITC（异硫氰酸苯酯）', 'DNFB（2,4-二硝基氟苯）', 'DTT', '溴化氰'], answer: 0,
    explanation: 'Edman 试剂是 PITC（异硫氰酸苯酯）。在弱碱性下与 N 端 α-氨基反应，酸性条件下环化释放 PTH-氨基酸，肽链缩短一个残基。'
  },
  {
    id: 'static:edman-product', deck: 'reactions', tag: 'N 端分析', aaIds: [],
    prompt: 'Edman 降解每一轮从肽链 N 端释放的稳定产物是？',
    options: ['PTH-氨基酸', 'DNP-氨基酸', '茚三酮蓝紫色物质', '胱氨酸'], answer: 0,
    explanation: 'PITC 与 N 端 α-氨基形成 PTC-肽，酸性条件下环化切下 PTH-氨基酸（乙内酰苯硫脲氨基酸）；剩余肽链缩短一个残基，可继续下一轮。'
  },
  {
    id: 'static:sequential-nterm', deck: 'reactions', tag: 'N 端分析', aaIds: [],
    prompt: '能反复从 N 端逐个切下并鉴定氨基酸，从而测定肽链顺序的方法是？',
    options: ['Edman 降解法', 'Sanger 法', '茚三酮显色法', '双缩脲反应'], answer: 0,
    explanation: 'Sanger 法只标记并鉴定 N 端第一个氨基酸；Edman 降解法可循环进行，逐个从 N 端释放 PTH-氨基酸。'
  },
  {
    id: 'static:sanger-vs-edman', deck: 'reactions', tag: 'N 端分析', aaIds: [],
    prompt: '关于 Sanger 法与 Edman 降解，下列叙述正确的是？',
    options: [
      '前者用 DNFB 标记 N 端，后者用 PITC 从 N 端逐个降解',
      '两者都用 PITC，并从 C 端逐个降解',
      '前者用 PITC，后者用 DNFB',
      '两者都只能测定 C 端氨基酸'
    ], answer: 0,
    explanation: 'Sanger：DNFB 标记 N 端，产物 DNP-氨基酸呈黄色；Edman：PITC 标记 N 端，酸性下释放 PTH-氨基酸并缩短肽链。二者都针对 N 端。'
  },
  {
    id: 'static:nitrous-gas', deck: 'reactions', tag: '亚硝酸反应', aaIds: ['pro'],
    prompt: '氨基酸与亚硝酸反应（脯氨酸除外）释放的气体是？',
    options: ['CO₂', 'NH₃', 'N₂', 'NO₂'], answer: 2,
    explanation: '大多数氨基酸与亚硝酸反应放出 N₂；Pro 是亚氨基酸，不反应。该反应可用于氨基酸的定量分析。'
  },
  {
    id: 'static:formaldehyde-titration', deck: 'reactions', tag: '甲醛反应', aaIds: [],
    prompt: '甲醛滴定法测定氨基酸时，甲醛的主要作用是？',
    options: [
      '掩蔽 α-氨基的碱性，使羧基可被 NaOH 滴定',
      '将氨基酸氧化成醛和 CO₂',
      '与侧链巯基形成二硫键',
      '使肽键水解'
    ], answer: 0,
    explanation: '甲醛与 α-氨基反应，掩蔽其碱性，使羧基的酸性更明显地表现出来，可用 NaOH 滴定来测定氨基酸含量。'
  },
  {
    id: 'static:biuret-trap', deck: 'reactions', tag: '肽键', aaIds: [],
    prompt: '下列哪种物质不能直接与双缩脲试剂产生典型的紫红色反应？',
    options: ['三肽', '四肽', '蛋白质', '单个游离氨基酸'], answer: 3,
    explanation: '双缩脲反应是肽键的特征反应，需要两个或两个以上肽键；游离氨基酸没有肽键，不显双缩脲反应。'
  },
  {
    id: 'static:condensation', deck: 'reactions', tag: '成肽反应', aaIds: [],
    prompt: '两个氨基酸缩合形成肽键时，脱去的一分子物质是？',
    options: ['H₂O', 'NH₃', 'CO₂', 'H₂S'], answer: 0,
    explanation: '一个氨基酸的 α-羧基与另一个氨基酸的 α-氨基缩合，脱去一分子水形成肽键（—CO—NH—）。'
  },
  {
    id: 'static:disulfide', deck: 'reactions', tag: '二硫键', aaIds: ['cys'],
    prompt: '两个半胱氨酸的巯基氧化后生成胱氨酸，同时形成的是？',
    options: ['酯键', '二硫键', '肽键', '糖苷键'], answer: 1,
    explanation: '2 R—SH → R—S—S—R + 2H⁺。二硫键由两个半胱氨酸的巯基氧化形成，能稳定蛋白质的三维结构。'
  },
  {
    id: 'static:disulfide-reduce', deck: 'reactions', tag: '二硫键', aaIds: ['cys'],
    prompt: '下列哪种试剂可使蛋白质中的二硫键还原为巯基？',
    options: ['β-巯基乙醇', '甲醛', '茚三酮', 'DNFB'], answer: 0,
    explanation: 'β-巯基乙醇、DTT 等还原剂可还原二硫键，使蛋白质结构展开；这也是 SDS-PAGE 处理样品时的重要步骤。'
  },
  {
    id: 'static:disulfide-residue', deck: 'reactions', tag: '二硫键', aaIds: ['cys', 'met'],
    prompt: '蛋白质中的二硫键主要由哪两个氨基酸残基的侧链形成？',
    options: ['两个 Cys', '两个 Met', 'Cys 与 Met', '两个 Ser'], answer: 0,
    explanation: '只有 Cys 含 —SH，可氧化形成二硫键；Met 的侧链是硫醚，不形成二硫键。'
  },
  {
    id: 'static:phospho-sites', deck: 'reactions', tag: '磷酸化', aaIds: ['ser', 'thr', 'tyr'],
    prompt: '下列哪组氨基酸残基的侧链可被蛋白激酶催化磷酸化？',
    options: ['Ser、Thr、Tyr', 'Ser、Thr、Cys', 'Tyr、Trp、His', 'Gly、Ala、Val'], answer: 0,
    explanation: 'Ser、Thr、Tyr 侧链含羟基，可接受 ATP 的 γ-磷酸，生成磷酸丝氨酸、磷酸苏氨酸或磷酸酪氨酸，属于可逆翻译后修饰。'
  },
  {
    id: 'static:phospho-gamma', deck: 'reactions', tag: '磷酸化', aaIds: [],
    prompt: '蛋白激酶催化氨基酸残基磷酸化时，一般转移 ATP 的哪个磷酸基团？',
    options: ['α-磷酸', 'β-磷酸', 'γ-磷酸', '任何一个'], answer: 2,
    explanation: '蛋白激酶通常将 ATP 的 γ-磷酸转移到底物的 Ser、Thr 或 Tyr 的羟基上。'
  },
  {
    id: 'static:sam-precursor', deck: 'reactions', tag: '甲基化', aaIds: ['met'],
    prompt: '体内重要甲基供体 SAM（S-腺苷甲硫氨酸）的直接前体是？',
    options: ['甲硫氨酸 Met', '半胱氨酸 Cys', '丝氨酸 Ser', '精氨酸 Arg'], answer: 0,
    explanation: 'Met 活化生成 SAM；SAM 是 DNA、RNA、蛋白质和磷脂甲基化的重要甲基供体。'
  },
  {
    id: 'static:no-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['arg'],
    prompt: '下列哪种氨基酸是一氧化氮（NO）合成的前体？',
    options: ['精氨酸 Arg', '赖氨酸 Lys', '色氨酸 Trp', '组氨酸 His'], answer: 0,
    explanation: '一氧化氮合酶催化 Arg 生成 NO 和瓜氨酸；NO 是血管扩张和信号传导的重要分子。'
  },
  {
    id: 'static:taurine-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['cys'],
    prompt: '牛磺酸（taurine）的生物合成前体是？',
    options: ['半胱氨酸 Cys', '甲硫氨酸 Met', '丝氨酸 Ser', '甘氨酸 Gly'], answer: 0,
    explanation: 'Cys 是牛磺酸的前体；牛磺酸参与细胞保护、渗透压调节和胆汁酸结合等。'
  },
  {
    id: 'static:carnitine-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['lys'],
    prompt: '与长链脂肪酸进入线粒体有关的肉碱（carnitine），其合成前体是？',
    options: ['赖氨酸 Lys', '精氨酸 Arg', '色氨酸 Trp', '谷氨酰胺 Gln'], answer: 0,
    explanation: 'Lys 是肉碱的前体。肉碱参与长链脂酰 CoA 穿过线粒体内膜的转运。'
  },
  {
    id: 'static:creatine-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['gly', 'arg'],
    prompt: '肌酸（creatine）合成所需的两种氨基酸前体是？',
    options: ['甘氨酸 + 精氨酸', '甘氨酸 + 赖氨酸', '丙氨酸 + 精氨酸', '丝氨酸 + 甘氨酸'], answer: 0,
    explanation: '教材表 2-2：肌酸的氨基酸前体是 Gly 和 Arg；肌酸在肌肉细胞内参与能量的暂时储存。'
  },
  {
    id: 'static:gaba-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['glu'],
    prompt: '抑制性神经递质 γ-氨基丁酸（GABA）由哪种氨基酸脱羧生成？',
    options: ['谷氨酸 Glu', '谷氨酰胺 Gln', '天冬氨酸 Asp', '甘氨酸 Gly'], answer: 0,
    explanation: 'Glu 经谷氨酸脱羧酶催化生成 GABA。GABA 不是 22 种蛋白质氨基酸之一。'
  },
  {
    id: 'static:histamine-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['his'],
    prompt: '组胺（histamine）由哪种氨基酸脱羧生成？',
    options: ['组氨酸 His', '色氨酸 Trp', '酪氨酸 Tyr', '精氨酸 Arg'], answer: 0,
    explanation: 'His 脱羧生成组胺；组胺可引起血管扩张，参与过敏和炎症反应。'
  },
  {
    id: 'static:serotonin-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['trp'],
    prompt: '5-羟色胺（血清素）和褪黑素的共同前体是？',
    options: ['色氨酸 Trp', '酪氨酸 Tyr', '组氨酸 His', '谷氨酸 Glu'], answer: 0,
    explanation: 'Trp 是 5-羟色胺、褪黑素和烟酸的前体；5-羟色胺是神经递质，褪黑素调节睡眠和生物节律。'
  },
  {
    id: 'static:catecholamine-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['tyr'],
    prompt: '多巴胺、去甲肾上腺素、肾上腺素、黑色素和甲状腺激素的共同氨基酸前体是？',
    options: ['酪氨酸 Tyr', '苯丙氨酸 Phe', '色氨酸 Trp', '赖氨酸 Lys'], answer: 0,
    explanation: 'Tyr 是这些活性物质的前体；Phe 需先羟化为 Tyr 才能进入这些途径，因此 Phe 是间接前体。'
  },
  {
    id: 'static:niacin-precursor', deck: 'reactions', tag: '活性物质', aaIds: ['trp'],
    prompt: '维生素 B₃（烟酸）可由哪种必需氨基酸转变而来？',
    options: ['色氨酸 Trp', '酪氨酸 Tyr', '赖氨酸 Lys', '谷氨酰胺 Gln'], answer: 0,
    explanation: '教材表 2-2：维生素 B₃（烟酸）的氨基酸前体是 Trp。'
  },
  {
    id: 'static:sec-enzyme', deck: 'reactions', tag: '硒蛋白', aaIds: ['sec'],
    prompt: '下列哪种酶含有硒代半胱氨酸（Sec）残基，具抗氧化作用？',
    options: ['谷胱甘肽过氧化物酶', '胃蛋白酶', '核糖核酸酶 A', '碳酸酐酶'], answer: 0,
    explanation: '教材提到谷胱甘肽过氧化物酶、脱碘酶等含 Sec。Sec 的硒醇基易氧化，是硒蛋白活性中心的重要残基。'
  },
  {
    id: 'static:protein-uv', deck: 'reactions', tag: '紫外吸收', aaIds: ['phe', 'tyr', 'trp'],
    prompt: '蛋白质在 280 nm 附近的紫外吸收，主要来自哪组氨基酸的侧链？',
    options: [
      'Phe、Tyr、Trp，其中 Trp 吸收最强',
      '所有氨基酸的 α-氨基',
      'Cys、Met 的含硫侧链',
      'Gly、Ala、Val 的脂肪族侧链'
    ], answer: 0,
    explanation: 'Phe、Tyr、Trp 的芳香侧链在近紫外区有吸收，强弱为 Trp＞Tyr＞Phe。蛋白质定量常利用 280 nm 吸收，主要贡献来自 Trp 和 Tyr。'
  }
];

// ----------------------------- 拓展加餐题 -----------------------------
// 这些内容超出教材第 2 章正文的展开范围，但属于氨基酸考试范围内常见的延伸考点。
// 全部独立归入 extras 专场，不改变教材主线题目的分类口径。

const EXTRA_STATIC_QUESTIONS = [
  {
    id: 'extras:cys-r-config', deck: 'extras', tag: '拓展 · 构型', aaIds: ['cys'],
    prompt: '在 L-α-氨基酸中，α-碳的绝对构型通常为 S；下列哪一种 L-氨基酸是常见的 R 构型例外？',
    options: ['Cys', 'Ala', 'Ser', 'Val'], answer: 0,
    explanation: 'L-半胱氨酸的 α-碳为 R 构型（—CH₂SH 中硫的原子序数使优先级升高）；其他有手性的 L-氨基酸通常为 S，Gly 无手性。'
  },
  {
    id: 'extras:cys-thiol-tools', deck: 'extras', tag: '拓展 · 蛋白化学', aaIds: ['cys'],
    prompt: '哪种氨基酸的游离 —SH 可被 DTNB（Ellman 试剂）定量，并常被碘乙酸或碘乙酰胺烷基化？',
    options: ['Cys', 'Met', 'Ser', 'Sec'], answer: 0,
    explanation: 'Cys 的侧链 —SH 具亲核性：碘乙酸/碘乙酰胺可与其烷基化；DTNB 与游离巯基反应生成黄色 TNB，可用于定量。Sec 的侧链是硒醇 —SeH，不是巯基。'
  },
  {
    id: 'extras:met-cnbr', deck: 'extras', tag: '拓展 · 蛋白化学', aaIds: ['met'],
    prompt: 'CNBr（溴化氰）在下列哪种氨基酸的羧基侧专一裂解肽键？',
    options: ['Met', 'Lys', 'Arg', 'Asp'], answer: 0,
    explanation: 'CNBr 作用于 Met 的硫醚侧链，使 Met 转变为高丝氨酸内酯，并在 Met 的羧基侧切断肽键；这是肽链片段化和测序的经典方法。'
  },
  {
    id: 'extras:acid-trp', deck: 'extras', tag: '拓展 · 酸水解', aaIds: ['trp'],
    prompt: '蛋白质用 6 mol/L HCl 完全水解后，氨基酸组成分析中通常测不到哪种氨基酸？',
    options: ['Trp', 'Tyr', 'Phe', 'Arg'], answer: 0,
    explanation: '强酸水解会破坏 Trp 的吲哚环；此外 Asn/Gln 会脱酰胺变为 Asp/Glu，Ser、Thr 等也可能被部分破坏。'
  },
  {
    id: 'extras:acid-amides', deck: 'extras', tag: '拓展 · 酸水解', aaIds: ['asn', 'gln'],
    prompt: '酸水解时，蛋白质中的 Asn 和 Gln 主要分别转变为？',
    options: ['Asp 和 Glu', 'Ala 和 Gly', 'Ser 和 Thr', 'Lys 和 Arg'], answer: 0,
    explanation: '酰胺侧链在酸水解时脱酰胺：Asn → Asp，Gln → Glu。因此测得的 Asp、Glu 包含原本来自 Asn、Gln 的部分。'
  },
  {
    id: 'extras:xanthoproteic', deck: 'extras', tag: '拓展 · 颜色反应', aaIds: ['phe', 'tyr', 'trp'],
    prompt: '蛋白质遇浓硝酸加热后变黄（黄蛋白反应），主要涉及哪类氨基酸侧链？',
    options: ['芳香族侧链（Phe、Tyr、Trp）', '脂肪族羟基侧链', '胍基', '咪唑基'], answer: 0,
    explanation: '浓硝酸使 Phe、Tyr、Trp 的芳香环发生硝化生成黄色硝基衍生物；加碱后 Tyr 的酚羟基解离，颜色常加深为橙黄色。'
  },
  {
    id: 'extras:millon', deck: 'extras', tag: '拓展 · 颜色反应', aaIds: ['tyr'],
    prompt: '米伦（Millon）反应呈红色，主要检出哪种氨基酸？',
    options: ['Tyr', 'Trp', 'Arg', 'His'], answer: 0,
    explanation: 'Tyr 的酚羟基能与米伦试剂（汞的硝酸/亚硝酸盐溶液）反应，生成红色产物。Phe 与 Trp 没有酚羟基。'
  },
  {
    id: 'extras:sakaguchi', deck: 'extras', tag: '拓展 · 颜色反应', aaIds: ['arg'],
    prompt: '坂口（Sakaguchi）反应呈红色，主要检出哪种氨基酸？',
    options: ['Arg', 'Lys', 'His', 'Asp'], answer: 0,
    explanation: 'Arg 的侧链胍基在碱性条件下与 α-萘酚和次溴酸盐反应，生成红色产物。'
  },
  {
    id: 'extras:ketogenic-only', deck: 'extras', tag: '拓展 · 代谢去向', aaIds: ['leu', 'lys'],
    prompt: '在人体氨基酸代谢中，只生酮、不能净生成葡萄糖的两个氨基酸是？',
    options: ['Leu、Lys', 'Leu、Ile', 'Phe、Tyr', 'Val、Leu'], answer: 0,
    explanation: 'Leu 和 Lys 是仅有的两种纯生酮氨基酸（分解主要产生乙酰 CoA/乙酰乙酸，不能净生成葡萄糖）；Ile、Phe、Thr、Trp、Tyr 则兼有生糖和生酮。'
  },
  {
    id: 'extras:both-glucogenic-ketogenic', deck: 'extras', tag: '拓展 · 代谢去向', aaIds: ['ile', 'phe', 'thr', 'trp', 'tyr'],
    prompt: '下列哪一组氨基酸兼具生糖和生酮性质？',
    options: ['Ile、Phe、Thr、Trp、Tyr', 'Leu、Lys、Ala、Val、Gly', 'Ala、Val、Ser、Cys、Met', 'Asp、Glu、Asn、Gln、Pro'], answer: 0,
    explanation: '生糖兼生酮的记忆口诀是“PITTT”：Phe、Ile、Thr、Trp、Tyr。Leu、Lys 为纯生酮，其余 13 种常见氨基酸为生糖。'
  },
  {
    id: 'extras:val-glucogenic-only', deck: 'extras', tag: '拓展 · 代谢去向', aaIds: ['val'],
    prompt: '下列哪种氨基酸在人体内只生糖而不生酮？',
    options: ['Val', 'Leu', 'Ile', 'Trp'], answer: 0,
    explanation: 'Val 是生糖氨基酸（分解产生琥珀酰-CoA）。Leu 是纯生酮；Ile 与 Trp 生糖兼生酮。'
  },
  {
    id: 'extras:gsh-gamma', deck: 'extras', tag: '拓展 · 肽键', aaIds: ['glu', 'cys', 'gly'],
    prompt: '谷胱甘肽（GSH）的 γ-谷氨酰键由谷氨酸的哪个基团参与形成？',
    options: ['γ-羧基', 'α-羧基', 'α-氨基', '侧链氨基'], answer: 0,
    explanation: 'GSH 中 Glu 通过 γ-羧基与 Cys 的 α-氨基形成异肽键，而不是通常的 α-羧基；这种 γ-谷氨酰键可抵抗一般肽酶的水解。'
  },
  {
    id: 'extras:gdh', deck: 'extras', tag: '拓展 · 代谢衔接', aaIds: ['glu'],
    prompt: 'L-谷氨酸脱氢酶催化谷氨酸氧化脱氨，主要产物是？',
    options: ['α-酮戊二酸 + NH₃', '丙酮酸 + NH₃', '草酰乙酸 + NH₃', '琥珀酸 + NH₃'], answer: 0,
    explanation: 'Glu 脱氢生成 α-酮戊二酸（进入三羧酸循环）和 NH₃；这一反应把氨基酸分解与三羧酸循环、尿素循环连接起来。'
  },
  {
    id: 'extras:pku', deck: 'extras', tag: '拓展 · 临床联系', aaIds: ['phe'],
    prompt: '苯丙酮尿症（PKU）主要与下列哪种酶的缺陷有关？',
    options: ['苯丙氨酸羟化酶', '酪氨酸酶', '精氨酸酶', '组氨酸脱羧酶'], answer: 0,
    explanation: '苯丙氨酸羟化酶（需 BH4）缺陷时，Phe 不能正常转化为 Tyr，Phe 及苯丙酮酸等蓄积并随尿排出。应早期给予低 Phe 饮食并保证 Tyr 供应。'
  },
  {
    id: 'extras:vitc-collagen', deck: 'extras', tag: '拓展 · 临床联系', aaIds: ['pro', 'lys'],
    prompt: '胶原蛋白中脯氨酸和赖氨酸残基的羟化需要哪种维生素作为辅因子？',
    options: ['维生素 C', '维生素 B₁', '维生素 A', '维生素 K'], answer: 0,
    explanation: '脯氨酰/赖氨酰羟化酶需维生素 C（抗坏血酸）、Fe²⁺、α-酮戊二酸和 O₂。维生素 C 缺乏会使胶原羟化不足、三股螺旋不稳定，导致坏血病。'
  }
];

// ----------------------------- 确定性工具 -----------------------------

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(items, seed) {
  const arr = items.slice();
  const rand = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleOptions(options, answerIndex, seedKey) {
  const indexed = options.map((option, index) => ({ option, index }));
  const shuffled = seededShuffle(indexed, hashString(seedKey));
  return {
    options: shuffled.map(item => item.option),
    answer: shuffled.findIndex(item => item.index === answerIndex)
  };
}

function uniqueBy(items, keyFn) {
  const seen = new Set();
  return items.filter(item => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function pickOtherValues(correct, pool, qid, count = 3) {
  const uniquePool = uniqueBy(pool.filter(value => value !== correct), value => String(value));
  const shuffled = seededShuffle(uniquePool, hashString(qid + '::distractors'));
  return shuffled.slice(0, count);
}

function fmtPI(value) {
  return Number(value).toFixed(2);
}

function piRuleText(aa) {
  if (aa.id === 'cys') return 'Cys 的侧链 —SH 比 α-NH₃⁺ 先解离，因此 pI 取 α-COOH 与 —SH 的 pKa 平均。';
  if (aa.charge === 'negative') return aa.id === 'sec'
    ? '带负电侧链（硒醇基）的 pI 取 α-COOH 与侧链硒醇基的 pKa 平均。'
    : '酸性氨基酸的 pI 取 α-COOH 与侧链羧基的 pKa 平均。';
  if (aa.charge === 'positive') return '碱性氨基酸的 pI 取 α-NH₃⁺ 与侧链碱性基团的 pKa 平均。';
  return '侧链不参与 pI 计算的中性氨基酸：pI 取 α-COOH 与 α-NH₃⁺ 的 pKa 平均。';
}

// ----------------------------- 自动生成题 -----------------------------

function buildQuestionBank() {
  const bank = [];
  const byId = AA_BY_ID;
  const all = AMINO_ACIDS;

  // 人工题：选项按题号确定性洗牌，避免正确答案总在同一个位置。
  for (const q of [...STATIC_QUESTIONS, ...EXTRA_STATIC_QUESTIONS]) {
    const shuffled = shuffleOptions(q.options, q.answer, q.id);
    bank.push({
      ...q,
      type: 'concept',
      options: shuffled.options.map(text => ({ text })),
      answer: shuffled.answer
    });
  }

  for (const aa of all) {
    const n = aa.name;
    const pair = `（${aa.three} / ${aa.one}）`;

    function addChoice({ id, deck, tag, aaIds, prompt, options, answer, explanation, visual = null }) {
      const shuffled = shuffleOptions(options, answer, id);
      bank.push({
        id, deck, type: 'choice', tag, aaIds: aaIds || [aa.id], prompt, visual,
        options: shuffled.options, answer: shuffled.answer, explanation
      });
    }

    // 1. 缩写：六个方向
    let qid = `codes:${aa.id}:name-to-three`;
    addChoice({
      id: qid, deck: 'codes', tag: '中文名 → 三字母',
      prompt: `“${n}”的三字母缩写是？`,
      options: [aa.three, ...pickOtherValues(aa.three, all.map(x => x.three), qid)],
      answer: 0,
      explanation: `${n}（${aa.english}）的三字母缩写是 ${aa.three}，单字母是 ${aa.one}。`
    });

    qid = `codes:${aa.id}:name-to-one`;
    addChoice({
      id: qid, deck: 'codes', tag: '中文名 → 单字母',
      prompt: `“${n}”的单字母缩写是？`,
      options: [aa.one, ...pickOtherValues(aa.one, all.map(x => x.one), qid)],
      answer: 0,
      explanation: `${n}：三字母 ${aa.three}，单字母 ${aa.one}。`
    });

    qid = `codes:${aa.id}:three-to-name`;
    addChoice({
      id: qid, deck: 'codes', tag: '三字母 → 中文名',
      prompt: `三字母缩写 “${aa.three}” 对应哪种氨基酸？`,
      options: [n, ...pickOtherValues(n, all.map(x => x.name), qid)],
      answer: 0,
      explanation: `${aa.three} 是 ${n}（${aa.english}），单字母 ${aa.one}。`
    });

    qid = `codes:${aa.id}:one-to-name`;
    addChoice({
      id: qid, deck: 'codes', tag: '单字母 → 中文名',
      prompt: `单字母缩写 “${aa.one}” 对应哪种氨基酸？`,
      options: [n, ...pickOtherValues(n, all.map(x => x.name), qid)],
      answer: 0,
      explanation: `单字母 ${aa.one} 对应 ${n}（${aa.english}），三字母 ${aa.three}。`
    });

    qid = `codes:${aa.id}:three-to-one`;
    addChoice({
      id: qid, deck: 'codes', tag: '三字母 → 单字母',
      prompt: `三字母缩写 ${aa.three} 对应的单字母是？`,
      options: [aa.one, ...pickOtherValues(aa.one, all.map(x => x.one), qid)],
      answer: 0,
      explanation: `${aa.three} → ${aa.one}（${n}）。`
    });

    qid = `codes:${aa.id}:one-to-three`;
    addChoice({
      id: qid, deck: 'codes', tag: '单字母 → 三字母',
      prompt: `单字母缩写 ${aa.one} 对应的三字母是？`,
      options: [aa.three, ...pickOtherValues(aa.three, all.map(x => x.three), qid)],
      answer: 0,
      explanation: `${aa.one} → ${aa.three}（${n}）。`
    });

    // 2. 结构识别：看结构选名、看名选结构
    qid = `structures:${aa.id}:structure-to-name`;
    addChoice({
      id: qid, deck: 'structures', tag: '看结构 → 认氨基酸',
      prompt: '观察下面的结构图：母链相同，<strong>青绿色高亮的是 R 基团</strong>。它对应哪种氨基酸？',
      visual: aa.id,
      options: [n, ...pickOtherValues(n, all.map(x => x.name), qid)],
      answer: 0,
      explanation: `${aa.structureCue} 所以它是${n}${pair}。`
    });

    qid = `structures:${aa.id}:name-to-structure`;
    const structurePool = all.filter(x => x.id !== aa.id).map(x => ({ structureId: x.id }));
    const chosenOthers = seededShuffle(structurePool, hashString(qid + '::distractors')).slice(0, 3);
    const structureOptions = [{ structureId: aa.id }, ...chosenOthers];
    addChoice({
      id: qid, deck: 'structures', tag: '看名字 → 挑结构',
      prompt: `下列哪个结构式是${n}？<span class="q-hint-inline">看青绿色高亮的 R 基团</span>`,
      options: structureOptions,
      answer: 0,
      explanation: `${n}的结构特征：${aa.structureCue}`
    });

    // 3. R 基分类
    qid = `properties:${aa.id}:category`;
    const categoryNames = CATEGORY_ORDER.map(key => CATEGORIES[key].label);
    const categoryAnswer = categoryNames.indexOf(CATEGORIES[aa.category].label);
    addChoice({
      id: qid, deck: 'properties', tag: '四类归属',
      prompt: `按 R 基团的分类，${n}属于哪一类？`,
      options: categoryNames,
      answer: categoryAnswer,
      explanation: `按本教材，${n}属于“${CATEGORIES[aa.category].label}”氨基酸。${CATEGORIES[aa.category].desc}`
    });

    // 4. pI 计算（Pyl 的 pKa 未列，跳过）
    if (aa.pI != null) {
      qid = `properties:${aa.id}:pi`;
      const correctPI = fmtPI(aa.pI);
      const otherPIs = all.filter(x => x.pI != null).map(x => fmtPI(x.pI));
      addChoice({
        id: qid, deck: 'properties', tag: 'pI 计算',
        prompt: `按教材表 2-1 的近似 pKa，${n}的等电点 pI 最接近？`,
        options: [correctPI, ...pickOtherValues(correctPI, otherPIs, qid)],
        answer: 0,
        explanation: `${n}的 pI：${aa.pIFormula} ≈ ${correctPI}。${piRuleText(aa)}`
      });
    }

    // 5. 性质/功能线索 → 氨基酸
    aa.clues.forEach((clue, index) => {
      qid = `properties:${aa.id}:clue-${index + 1}`;
      addChoice({
        id: qid, deck: 'properties', tag: '性质联想',
        prompt: `哪一种氨基酸符合下面的描述？<span class="q-clue">“${clue}”</span>`,
        options: [n, ...pickOtherValues(n, all.map(x => x.name), qid)],
        answer: 0,
        explanation: `这是${n}${pair}。${aa.oneLiner}`
      });
    });

    // 6. 拓展：生糖/生酮去向（20 种常见氨基酸）
    if (aa.metabolism) {
      qid = `extras:${aa.id}:metabolism`;
      const metDefs = [
        ['glucogenic', METABOLISM_LABELS.glucogenic],
        ['ketogenic', METABOLISM_LABELS.ketogenic],
        ['both', METABOLISM_LABELS.both],
        ['unknown', '尚未明确']
      ];
      const metOptions = metDefs.map(item => item[1]);
      const metAnswer = metDefs.findIndex(item => item[0] === aa.metabolism);
      const metHow = aa.metabolism === 'ketogenic'
        ? 'Leu 和 Lys 是仅有的两种纯生酮氨基酸，不能净生成葡萄糖。'
        : aa.metabolism === 'both'
          ? 'Ile、Phe、Thr、Trp、Tyr 为生糖兼生酮（PITTT）。'
          : '可分解为丙酮酸或三羧酸循环中间物，能净生成葡萄糖。';
      addChoice({
        id: qid, deck: 'extras', tag: '拓展 · 代谢去向',
        prompt: `在人体内，按碳骨架的代谢去向，${n}属于？`,
        options: metOptions,
        answer: metAnswer,
        explanation: `${n}属于${METABOLISM_LABELS[aa.metabolism]}。${metHow}`
      });
    }
  }

  return bank;
}

const QUESTION_BANK = buildQuestionBank();
const QUESTION_BY_ID = Object.fromEntries(QUESTION_BANK.map(q => [q.id, q]));

const DECKS_BY_ID = Object.fromEntries(DECKS.map(d => [d.id, d]));

function questionsForDeck(deckId) {
  if (deckId === 'mixed') return QUESTION_BANK.slice();
  return QUESTION_BANK.filter(q => q.deck === deckId);
}
