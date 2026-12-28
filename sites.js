/* ============================================================
   课程复习站 · 门户清单
   ------------------------------------------------------------
   新增 / 调整复习站只改这里：
     - id        唯一标识（与仓库名一致）
     - cat       分类：计算机类 / 经管类 / 公共课
     - url       GitHub Pages 地址（末尾带斜杠）
     - repo      GitHub 仓库地址
     - stats     4 个统计项：{ v: 数值, l: 标签 }
     - types     题型分布说明（卡片底部）
     - keywords  搜索关键词（数组）
   改完提交推送即可，portal.js 会自动渲染卡片、搜索与分类筛选。
   ============================================================ */
window.PORTAL_SITES = [
  {
    id: 'mysql-quiz',
    cat: '计算机类',
    title: 'MySQL 8.0 数据库原理与应用',
    sub: '课堂 PPT（第 1–7 章）+ 六次实验作业',
    desc: '以题代知识点：刷题题库覆盖各章考点，考试大题按老师点名考点与六次实验分组，含 SQL 编程与问答自评。',
    url: 'https://chengdubjut.github.io/mysql-quiz/',
    repo: 'https://github.com/ChengDuBJUT/mysql-quiz',
    stats: [
      { v: '7', l: '章' },
      { v: '512', l: '知识点' },
      { v: '364', l: '题库' },
      { v: '53', l: '大题' }
    ],
    types: '单选 105 · 填空 105 · 编程 140 · 问答 14',
    keywords: ['mysql', 'sql', '数据库', '索引', '视图', '存储过程', '触发器', '实验', '关系', '范式', '事务', '检索']
  },
  {
    id: 'c-quiz',
    cat: '计算机类',
    title: 'C语言程序设计',
    sub: '谭浩强《C程序设计（第六版）》第 1–9 章',
    desc: '单选、填空即时判分（填空的等价写法与括号内外均判对）；编程题带样例输入输出，对照参考答案自评。',
    url: 'https://chengdubjut.github.io/c-quiz/',
    repo: 'https://github.com/ChengDuBJUT/c-quiz',
    stats: [
      { v: '9', l: '章' },
      { v: '205', l: '知识点' },
      { v: '320', l: '题库' },
      { v: '101', l: '大题' }
    ],
    types: '单选 135 · 填空 84 · 编程 101',
    keywords: ['c语言', '指针', '数组', '函数', '结构体', '循环', '递归', '输入输出', '运算符', '算法', '选择结构']
  },
  {
    id: 'macro-quiz',
    cat: '经管类',
    title: '宏观经济学',
    sub: '马工程《西方经济学（第二版）下册》第 9–16 章',
    desc: '章节精读带知识地图、公式速查与易混概念对比表；简答、计算、论述大题按题型分组。',
    url: 'https://chengdubjut.github.io/macro-quiz/',
    repo: 'https://github.com/ChengDuBJUT/macro-quiz',
    stats: [
      { v: '8', l: '章' },
      { v: '144', l: '知识点' },
      { v: '157', l: '题库' },
      { v: '37', l: '大题' }
    ],
    types: '单选 84 · 多选 16 · 填空 21 · 简答 36',
    keywords: ['宏观', 'is-lm', 'ad-as', '通货膨胀', '失业', '经济增长', '财政政策', '货币政策', '国民收入', 'gdp', '蒙代尔', '索洛']
  },
  {
    id: 'info-quiz',
    cat: '经管类',
    title: '信息检索',
    sub: '《信息检索设计与应用》期末串讲 PPT',
    desc: '文献类型标识、GB/T 7714 著录格式、CNKI / WOS 检索式与字段差异、EndNote 实操、选题与文献综述。',
    url: 'https://chengdubjut.github.io/info-quiz/',
    repo: 'https://github.com/ChengDuBJUT/info-quiz',
    stats: [
      { v: '6', l: '章' },
      { v: '157', l: '知识点' },
      { v: '237', l: '题库' },
      { v: '28', l: '大题' }
    ],
    types: '单选 127 · 多选 32 · 填空 44 · 简答 22 · 综合应用 12',
    keywords: ['cnki', 'wos', 'endnote', '文献', '著录', 'gb/t 7714', '专利', 'ipc', '检索式', '知网', '万方', '核心期刊', '综述', '学位论文', 'isbn', 'issn']
  },
  {
    id: 'prob-quiz',
    cat: '公共课',
    title: '概率论与数理统计',
    sub: '王松桂《概率论与数理统计（第四版）》',
    desc: '知识卡 + 公式速查；填空支持等价写法与多空组合，大题含章节模板、2024–2025 A 卷真题与工大小卷。',
    url: 'https://chengdubjut.github.io/prob-quiz/',
    repo: 'https://github.com/ChengDuBJUT/prob-quiz',
    stats: [
      { v: '8', l: '章' },
      { v: '236', l: '知识点' },
      { v: '181', l: '题库' },
      { v: '61', l: '大题' }
    ],
    types: '单选 42 · 多选 4 · 填空 74 · 计算 61',
    keywords: ['概率', '数理统计', '随机变量', '分布', '期望', '方差', '大数定律', '中心极限定理', '参数估计', '假设检验', '置信区间', '协方差', '正态分布']
  },
  {
    id: 'mayuan-quiz',
    cat: '公共课',
    title: '马克思主义基本原理',
    sub: '《马克思主义基本原理（2023 年版）》· 导论 + 七章',
    desc: '34 张易混概念辨析表；选择、多选、判断（45 道）即时判分，简答与材料分析对照要点自评。',
    url: 'https://chengdubjut.github.io/mayuan-quiz/',
    repo: 'https://github.com/ChengDuBJUT/mayuan-quiz',
    stats: [
      { v: '8', l: '章' },
      { v: '203', l: '知识点' },
      { v: '511', l: '题库' },
      { v: '48', l: '大题' }
    ],
    types: '选择 463 · 简答 27 · 材料分析 21',
    keywords: ['马原', '马克思主义', '唯物论', '辩证法', '认识论', '唯物史观', '政治经济学', '科学社会主义', '资本主义', '实践', '矛盾', '真理']
  }
];
