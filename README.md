# 课程复习站 · 门户

所有期末复习站的统一入口：**https://chengdubjut.github.io/review-portal/**

> 详细建站历程与维护约定见 [`项目始末.md`](项目始末.md)。

## 收录的复习站

| 分类 | 课程 | 地址 | 本地目录 | 仓库 | 存储前缀 |
|---|---|---|---|---|---|
| 计算机类 | MySQL 8.0 数据库原理与应用 | https://chengdubjut.github.io/mysql-quiz/ | `E:/mysql/mysql-quiz` | `ChengDuBJUT/mysql-quiz` | `myq-` |
| 计算机类 | C语言程序设计 | https://chengdubjut.github.io/c-quiz/ | `E:/cd_E/vscode project/C_class/c-quiz` | `ChengDuBJUT/c-quiz` | `cq-` |
| 经管类 | 宏观经济学 | https://chengdubjut.github.io/macro-quiz/ | `E:/cd_E/2026宏观经济学/macro-quiz` | `ChengDuBJUT/macro-quiz` | `macq-` |
| 经管类 | 信息检索 | https://chengdubjut.github.io/info-quiz/ | `E:/cd_E/2026信息检索/info-quiz` | `ChengDuBJUT/info-quiz` | `irq-` |
| 公共课 | 概率论与数理统计 | https://chengdubjut.github.io/prob-quiz/ | `E:/cd_E/2026概率论与数理统计/prob-quiz` | `ChengDuBJUT/prob-quiz` | `prq-` |
| 公共课 | 马克思主义基本原理 | https://chengdubjut.github.io/mayuan-quiz/ | `E:/cd_E/2026马原/mayuan-quiz` | `ChengDuBJUT/mayuan-quiz` | `mayq-` |

## 功能

- 六张课程卡片：分类、简介、章节 / 知识点 / 题库 / 大题四项统计、题型分布；整张卡片可点击，新窗口打开对应站点
- 搜索：按课程、章节、简介、题型与关键词匹配，多词为 AND；`/` 聚焦搜索框，`Esc` 清空
- 分类筛选：全部 / 计算机类 / 经管类 / 公共课，计数随当前搜索词实时重算；可与搜索叠加
- 深色模式：跟随系统偏好，手动切换后记在 `localStorage.portal-theme`
- 响应式：桌面三列、平板两列、手机单列
- 纯静态、无外部依赖、无统计脚本

## 文件分工

```
index.html      页面骨架
styles.css      样式（沿用复习站系列：暖纸底 + 墨绿主色 + 朱砂点缀，浅/深双主题）
sites.js        ★ 站点清单 —— 新增 / 调整复习站只改这里
portal.js       卡片渲染、搜索、分类、主题、快捷键
tools/
  check_portal.js   浏览器验收（69 项）
  github_tunnel.py  GitHub 直连 reset 时的推送隧道
```

## 新增复习站（统一约定）

以后新建复习站，**建站完成后统一登记到门户**，流程：

1. 新站部署到 GitHub Pages，确认 `https://chengdubjut.github.io/<id>/` 可访问，并给该站分配独立的 localStorage 前缀。
2. 编辑 `sites.js`，在 `window.PORTAL_SITES` 里按分类追加一条：

   ```js
   {
     id: 'new-quiz',                 // 与仓库名一致
     cat: '计算机类',                 // 计算机类 / 经管类 / 公共课（新分类会自动生成筛选按钮）
     title: '课程名称',
     sub: '教材 / 范围说明',
     desc: '一两句考点与题型特色',
     url: 'https://chengdubjut.github.io/new-quiz/',
     repo: 'https://github.com/ChengDuBJUT/new-quiz',
     stats: [
       { v: '8', l: '章' }, { v: '200', l: '知识点' },
       { v: '300', l: '题库' }, { v: '40', l: '大题' }
     ],
     types: '单选 100 · 多选 30 · 填空 70 · 简答 100',
     keywords: ['课程名', '章节关键词', '考点关键词']
   }
   ```

3. 本地预览并跑验收：

   ```bash
   E:/anaconda/envs/leaf_gcn/python.exe -m http.server 8897 --bind 127.0.0.1
   node tools/check_portal.js
   ```

4. `git add -A && git commit && git push`，等 Pages 自动更新后跑线上验收：

   ```bash
   node tools/check_portal.js "https://chengdubjut.github.io/review-portal/index.html"
   ```

5. 更新 `E:/mysql/.workbuddy/memory/MEMORY.md` 的站点表与门户说明。

说明：

- 验收脚本的总数、分类计数、卡片顺序已按 `sites.js` 动态读取；新增站点一般不用改脚本。若新站命中了既有搜索断言的词（如「指针」），或新增了与原站点同名的分类，按提示调整对应断言即可。
- 各站后续题库扩容 / 改版后，记得回来同步 `sites.js` 里该站的 `stats`、`types`、`desc`，避免门户上的统计过时。

## 本地预览与验收

```bash
E:/anaconda/envs/leaf_gcn/python.exe -m http.server 8897 --bind 127.0.0.1
node tools/check_portal.js                                              # 本地 69 项
node tools/check_portal.js "https://chengdubjut.github.io/review-portal/index.html"   # 线上 69 项
```

推送遇 GitHub 连接重置时：

```bash
E:/anaconda/envs/leaf_gcn/python.exe tools/github_tunnel.py probe
E:/anaconda/envs/leaf_gcn/python.exe tools/github_tunnel.py serve
https_proxy=http://127.0.0.1:18777 git push origin main
```
