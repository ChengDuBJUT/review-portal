/* ============================================================
   课程复习站 · 门户交互
   读取 window.PORTAL_SITES 渲染卡片；搜索 + 分类筛选；主题切换
   ============================================================ */
(function () {
  'use strict';

  var SITES = Array.isArray(window.PORTAL_SITES) ? window.PORTAL_SITES.slice() : [];
  var ALL = '全部';
  var THEME_KEY = 'portal-theme';
  var state = { cat: ALL, query: '' };

  function byId(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function categories() {
    var out = [ALL];
    SITES.forEach(function (s) {
      if (s.cat && out.indexOf(s.cat) < 0) out.push(s.cat);
    });
    return out;
  }

  function haystack(site) {
    return [
      site.title, site.sub, site.desc, site.cat, site.types,
      (site.keywords || []).join(' ')
    ].join(' ').toLowerCase();
  }

  function matchesQuery(site, q) {
    if (!q) return true;
    var hay = haystack(site);
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(function (w) {
      return hay.indexOf(w) >= 0;
    });
  }

  function matchesCat(site, cat) {
    return cat === ALL || site.cat === cat;
  }

  function visibleSites() {
    return SITES.filter(function (s) {
      return matchesCat(s, state.cat) && matchesQuery(s, state.query);
    });
  }

  function chipCounts() {
    // 计数按「当前搜索词」统计，便于搜索时看出各类命中多少
    var counts = {};
    counts[ALL] = 0;
    categories().forEach(function (c) { if (c !== ALL) counts[c] = 0; });
    SITES.forEach(function (s) {
      if (!matchesQuery(s, state.query)) return;
      counts[ALL]++;
      if (counts[s.cat] != null) counts[s.cat]++;
    });
    return counts;
  }

  function renderChips() {
    var box = byId('portal-cats');
    if (!box) return;
    var counts = chipCounts();
    box.innerHTML = categories().map(function (cat) {
      var active = cat === state.cat;
      return '<button type="button" class="chip' + (active ? ' active' : '') + '" role="tab" aria-selected="' +
        (active ? 'true' : 'false') + '" data-cat="' + esc(cat) + '">' + esc(cat) +
        '<span class="n">' + (counts[cat] || 0) + '</span></button>';
    }).join('');
  }

  function cardHtml(site, index) {
    var stats = (site.stats || []).map(function (st) {
      return '<div class="stat"><b>' + esc(st.v) + '</b><span>' + esc(st.l) + '</span></div>';
    }).join('');
    return '' +
      '<article class="card" data-id="' + esc(site.id) + '" data-cat="' + esc(site.cat) + '">' +
        '<div class="card-head">' +
          '<span class="idx">' + String(index + 1).padStart(2, '0') + '</span>' +
          '<span class="cat" data-cat="' + esc(site.cat) + '">' + esc(site.cat) + '</span>' +
        '</div>' +
        '<h2 class="card-title">' + esc(site.title) + '</h2>' +
        '<p class="card-sub">' + esc(site.sub) + '</p>' +
        '<p class="card-desc">' + esc(site.desc) + '</p>' +
        '<div class="stats">' + stats + '</div>' +
        '<div class="card-foot">' +
          '<p class="types">' + esc(site.types) + '</p>' +
          '<a class="go" href="' + esc(site.url) + '" target="_blank" rel="noopener" ' +
            'aria-label="进入 ' + esc(site.title) + '">进入<span class="arrow" aria-hidden="true">→</span></a>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var grid = byId('portal-grid');
    var empty = byId('portal-empty');
    if (!grid) return;
    var list = visibleSites();
    grid.innerHTML = list.map(function (s) { return cardHtml(s, SITES.indexOf(s)); }).join('');
    if (empty) empty.classList.toggle('hidden', list.length > 0);
    renderChips();
  }

  /* ---------- 主题 ---------- */
  function applyTheme(dark) {
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    var btn = byId('theme-toggle');
    if (btn) {
      btn.textContent = dark ? '☀️' : '🌙';
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
  }

  function initTheme() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(dark);
    var btn = byId('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      dark = !dark;
      applyTheme(dark);
      try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    var search = byId('portal-search');
    if (search) {
      search.addEventListener('input', function () {
        state.query = search.value.trim();
        render();
      });
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && search.value) {
          e.preventDefault();
          search.value = '';
          state.query = '';
          render();
        }
      });
    }

    var cats = byId('portal-cats');
    if (cats) {
      cats.addEventListener('click', function (e) {
        var chip = e.target.closest ? e.target.closest('.chip') : null;
        if (!chip) return;
        state.cat = chip.getAttribute('data-cat') || ALL;
        render();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
      if (search) {
        e.preventDefault();
        search.focus();
        search.select();
      }
    });
  }

  function init() {
    initTheme();
    bind();
    render();
    var total = byId('site-total');
    if (total) total.textContent = String(SITES.length);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // 供验收脚本与调试使用
  window.PORTAL = {
    sites: SITES,
    getState: function () {
      return {
        cat: state.cat,
        query: state.query,
        shown: visibleSites().map(function (s) { return s.id; })
      };
    },
    setQuery: function (q) {
      state.query = String(q || '').trim();
      var search = byId('portal-search');
      if (search) search.value = state.query;
      render();
    },
    setCat: function (cat) {
      state.cat = cat || ALL;
      render();
    }
  };
})();
