/* 门户站浏览器验收：本地 node tools/check_portal.js；线上传 URL 作为第一参数 */
const puppeteer = require('C:/Users/djej/.workbuddy/binaries/node/workspace/node_modules/puppeteer');

const URL = process.argv[2] || 'http://127.0.0.1:8897/index.html';
const EXPECTED = {
  'mysql-quiz': 'https://chengdubjut.github.io/mysql-quiz/',
  'c-quiz': 'https://chengdubjut.github.io/c-quiz/',
  'macro-quiz': 'https://chengdubjut.github.io/macro-quiz/',
  'info-quiz': 'https://chengdubjut.github.io/info-quiz/',
  'prob-quiz': 'https://chengdubjut.github.io/prob-quiz/',
  'mayuan-quiz': 'https://chengdubjut.github.io/mayuan-quiz/'
};
const ORDER = ['mysql-quiz', 'c-quiz', 'macro-quiz', 'info-quiz', 'prob-quiz', 'mayuan-quiz'];

let pass = 0, fail = 0;
function check(ok, name, detail) {
  if (ok) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (detail !== undefined ? '  → ' + detail : '')); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1360, height: 920 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));

  await page.goto(URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });

  // ---------- 1. 页面骨架 ----------
  const base = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('h1').textContent.trim(),
    desc: (document.querySelector('meta[name="description"]') || {}).content || '',
    cards: document.querySelectorAll('#portal-grid .card').length,
    total: document.getElementById('site-total').textContent.trim(),
    siteCount: window.PORTAL_SITES.length,
    siteIds: window.PORTAL_SITES.map(s => s.id),
    siteCats: window.PORTAL_SITES.map(s => s.cat),
    chips: [...document.querySelectorAll('#portal-cats .chip')].map(c => ({
      cat: c.dataset.cat, n: Number(c.querySelector('.n').textContent.trim()), active: c.classList.contains('active')
    }))
  }));
  check(/复习站/.test(base.title) && /门户/.test(base.title), '页面标题正确', base.title);
  check(base.h1 === '课程复习站', '主标题正确', base.h1);
  check(/复习站/.test(base.desc), 'meta 描述存在');
  check(base.cards === base.siteCount, '卡片数与清单一致（当前 ' + base.siteCount + ' 张）', base.cards);
  check(base.total === String(base.siteCount), '页脚统计站点数与清单一致', base.total);
  const cats = [...new Set(base.siteCats)];
  check(base.chips.length === cats.length + 1 && base.chips[0].cat === '全部' && base.chips[0].active,
    '分类筛选为「全部」+ ' + cats.length + ' 类且默认选中全部', JSON.stringify(base.chips.map(c => c.cat)));
  const chipMap = Object.fromEntries(base.chips.map(c => [c.cat, c.n]));
  const expectChip = { '全部': base.siteCount };
  cats.forEach(c => { expectChip[c] = base.siteCats.filter(x => x === c).length; });
  check(JSON.stringify(chipMap) === JSON.stringify(expectChip), '各分类计数与清单一致', JSON.stringify(chipMap));
  check(ORDER.every(id => base.siteIds.includes(id)), '清单包含全部六个已知站点', base.siteIds.join(','));

  // ---------- 2. 卡片数据与链接 ----------
  const cards = await page.evaluate(() => ({
    list: [...document.querySelectorAll('#portal-grid .card')].map(c => ({
      id: c.dataset.id,
      cat: c.dataset.cat,
      idx: c.querySelector('.idx').textContent.trim(),
      title: c.querySelector('.card-title').textContent.trim(),
      sub: c.querySelector('.card-sub').textContent.trim(),
      desc: c.querySelector('.card-desc').textContent.trim(),
      stats: [...c.querySelectorAll('.stat')].map(s => s.querySelector('b').textContent.trim() + '|' + s.querySelector('span').textContent.trim()),
      types: c.querySelector('.types').textContent.trim(),
      href: c.querySelector('a.go').getAttribute('href'),
      target: c.querySelector('a.go').getAttribute('target'),
      rel: c.querySelector('a.go').getAttribute('rel'),
      aria: c.querySelector('a.go').getAttribute('aria-label')
    })),
    hrefs: [...document.querySelectorAll('#portal-grid a.go')].map(a => a.href)
  }));
  const ids = cards.list.map(c => c.id);
  check(JSON.stringify(ids) === JSON.stringify(base.siteIds), '卡片顺序与清单一致', ids.join(','));
  const hrefCount = cards.list.filter(c => ORDER.includes(c.id)).length;
  check(new Set(cards.hrefs).size === cards.hrefs.length && hrefCount === 6, '链接数正确且互不重复', cards.hrefs.length);

  for (const id of ORDER) {
    const c = cards.list.find(x => x.id === id);
    if (!c) { check(false, '卡片存在：' + id); continue; }
    check(c.href === EXPECTED[id], '链接正确：' + id, c.href);
    check(c.title.length >= 4 && c.sub.length >= 4 && c.desc.length >= 15, '文案完整：' + id);
    check(c.stats.length === 4 && c.stats.every(s => /^\d+\|.+/.test(s)), '4 项统计正常：' + id, c.stats.join(', '));
    check(c.types.length >= 8, '题型说明存在：' + id, c.types);
    check(c.target === '_blank' && /noopener/.test(c.rel || '') && /进入 /.test(c.aria || ''), '新窗口打开且有无障碍标签：' + id);
    check(/^\d{2}$/.test(c.idx), '序号格式 01–06：' + id, c.idx);
  }
  const catOf = id => (cards.list.find(c => c.id === id) || {}).cat;
  check(catOf('mysql-quiz') === '计算机类' && catOf('c-quiz') === '计算机类' &&
        catOf('macro-quiz') === '经管类' && catOf('info-quiz') === '经管类' &&
        catOf('prob-quiz') === '公共课' && catOf('mayuan-quiz') === '公共课', '分类归属正确');

  // ---------- 3. 分类筛选 ----------
  const clickChip = async cat => {
    await page.evaluate(c => {
      const el = [...document.querySelectorAll('#portal-cats .chip')].find(x => x.dataset.cat === c);
      if (el) el.click();
    }, cat);
    await sleep(120);
  };
  await clickChip('公共课');
  let st = await page.evaluate(() => window.PORTAL.getState());
  const expectPub = base.siteIds.filter((id, i) => base.siteCats[i] === '公共课');
  check(st.cat === '公共课' && JSON.stringify(st.shown) === JSON.stringify(expectPub), '点「公共课」只显示公共课站点', st.shown.join(','));
  const activeChip = await page.evaluate(() => document.querySelector('#portal-cats .chip.active').dataset.cat);
  check(activeChip === '公共课', '当前分类 chips 高亮同步');

  await clickChip('计算机类');
  st = await page.evaluate(() => window.PORTAL.getState());
  const expectCs = base.siteIds.filter((id, i) => base.siteCats[i] === '计算机类');
  check(JSON.stringify(st.shown) === JSON.stringify(expectCs), '点「计算机类」只显示计算机类站点', st.shown.join(','));
  check(st.shown.includes('mysql-quiz') && st.shown.includes('c-quiz'), '计算机类含 MySQL 与 C 语言');

  await clickChip('全部');
  st = await page.evaluate(() => window.PORTAL.getState());
  check(st.shown.length === base.siteCount, '点「全部」恢复全部卡片', st.shown.length);

  // ---------- 4. 搜索 ----------
  async function typeQuery(q) {
    await page.evaluate(() => {
      const el = document.getElementById('portal-search');
      el.value = '';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.focus();
    });
    await page.type('#portal-search', q);
    await sleep(140);
  }
  async function clearQuery() {
    await page.evaluate(() => {
      const el = document.getElementById('portal-search');
      el.value = '';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await sleep(120);
  }

  async function expectOnly(q, id, name) {
    await typeQuery(q);
    const s = await page.evaluate(() => window.PORTAL.getState());
    check(s.shown.includes(id), name, s.shown.join(','));
  }
  await expectOnly('指针', 'c-quiz', '搜索「指针」命中 C 语言');
  await expectOnly('EndNote', 'info-quiz', '搜索「EndNote」命中信息检索（忽略大小写）');
  await expectOnly('置信区间', 'prob-quiz', '搜索「置信区间」命中概率论');
  await expectOnly('SQL 编程', 'mysql-quiz', '多词 AND 搜索「SQL 编程」命中 MySQL');

  await typeQuery('不存在的词zzz');
  await sleep(60);
  const emptyState = await page.evaluate(() => ({
    cards: document.querySelectorAll('#portal-grid .card').length,
    emptyShown: !document.getElementById('portal-empty').classList.contains('hidden'),
    text: document.getElementById('portal-empty').textContent.trim()
  }));
  check(emptyState.cards === 0 && emptyState.emptyShown && /没有匹配/.test(emptyState.text), '无结果时显示空状态', JSON.stringify(emptyState));

  // 搜索与分类叠加
  await clearQuery();
  await typeQuery('概率');
  await clickChip('公共课');
  st = await page.evaluate(() => window.PORTAL.getState());
  check(st.cat === '公共课' && st.shown.includes('prob-quiz') && st.shown.every(id => expectPub.includes(id)),
    '分类 + 搜索叠加生效', JSON.stringify(st));

  // 清空恢复
  await clickChip('全部');
  await clearQuery();
  st = await page.evaluate(() => window.PORTAL.getState());
  check(st.shown.length === base.siteCount, '清空搜索 + 回全部恢复全部卡片', st.shown.length);

  // 搜索框 Esc 清空
  await typeQuery('马原');
  st = await page.evaluate(() => window.PORTAL.getState());
  check(st.shown.includes('mayuan-quiz'), '搜索「马原」命中马原站', st.shown.join(','));
  await page.keyboard.press('Escape');
  await sleep(140);
  st = await page.evaluate(() => ({ ...window.PORTAL.getState(), val: document.getElementById('portal-search').value }));
  check(st.query === '' && st.val === '' && st.shown.length === base.siteCount, 'Esc 清空搜索框并恢复全部', JSON.stringify(st));

  // ---------- 5. 主题切换与持久化 ----------
  const t0 = await page.evaluate(() => ({
    dark: document.documentElement.getAttribute('data-theme') === 'dark',
    btn: document.getElementById('theme-toggle').textContent.trim()
  }));
  check(!t0.dark && t0.btn === '🌙', '默认浅色主题、按钮为月亮', JSON.stringify(t0));
  await page.click('#theme-toggle');
  await sleep(120);
  const t1 = await page.evaluate(() => ({
    dark: document.documentElement.getAttribute('data-theme') === 'dark',
    saved: localStorage.getItem('portal-theme'),
    btn: document.getElementById('theme-toggle').textContent.trim(),
    pressed: document.getElementById('theme-toggle').getAttribute('aria-pressed'),
    bg: getComputedStyle(document.body).backgroundColor
  }));
  check(t1.dark && t1.saved === 'dark' && t1.btn === '☀️' && t1.pressed === 'true', '切换深色并写入 portal-theme', JSON.stringify({ ...t1, bg: undefined }));
  await page.reload({ waitUntil: 'networkidle0' });
  const t2 = await page.evaluate(() => ({
    dark: document.documentElement.getAttribute('data-theme') === 'dark',
    btn: document.getElementById('theme-toggle').textContent.trim()
  }));
  check(t2.dark && t2.btn === '☀️', '刷新后保持深色主题', JSON.stringify(t2));
  await page.click('#theme-toggle');
  await sleep(120);
  const t3 = await page.evaluate(() => ({
    dark: document.documentElement.getAttribute('data-theme') === 'dark',
    saved: localStorage.getItem('portal-theme'),
    keys: Object.keys(localStorage)
  }));
  check(!t3.dark && t3.saved === 'light' && t3.keys.every(k => k.startsWith('portal-')), '切回浅色且只使用 portal- 前缀存储', JSON.stringify(t3.keys));

  // ---------- 6. 快捷键与响应式 ----------
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.keyboard.press('/');
  await sleep(100);
  const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
  check(focused === 'portal-search', '按 / 聚焦搜索框', focused);
  await page.evaluate(() => document.activeElement.blur());

  await page.setViewport({ width: 390, height: 844 });
  await sleep(160);
  const mobile = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#portal-grid .card')];
    const overflow = cards.some(c => c.getBoundingClientRect().right > window.innerWidth + 1);
    const cols = new Set(cards.map(c => Math.round(c.getBoundingClientRect().left))).size;
    return { overflow, cols, docOverflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });
  check(!mobile.overflow && !mobile.docOverflow, '手机宽度无横向溢出', JSON.stringify(mobile));
  check(mobile.cols === 1, '手机宽度单列排布', mobile.cols);

  // ---------- 7. 控制台 ----------
  check(errors.length === 0, '控制台零错误', errors.join(' | '));

  await browser.close();
  console.log('\n通过 ' + pass + ' 项，失败 ' + fail + ' 项');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
