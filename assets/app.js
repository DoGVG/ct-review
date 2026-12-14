/* 复习题库 · 单页应用（无依赖） */
(function () {
  'use strict';

  const BANK = window.BANK;
  if (!BANK || !Array.isArray(BANK.questions)) {
    document.body.innerHTML = '<div style="padding:40px;font:15px system-ui">题库数据未加载：请确认 data/bank.js 存在且格式正确。</div>';
    return;
  }

  /* ================= 工具 ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl2br = (s) => esc(s).replace(/\n/g, '<br>');
  const rich = (s) => nl2br(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const pad = (n) => String(n).padStart(2, '0');
  const todayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const fmtDur = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    if (s < 60) return s + ' 秒';
    const m = Math.floor(s / 60);
    if (m < 60) return m + ' 分 ' + (s % 60) + ' 秒';
    return Math.floor(m / 60) + ' 时 ' + (m % 60) + ' 分';
  };
  const clockText = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return h > 0 ? `${h}:${pad(m)}:${pad(x)}` : `${pad(m)}:${pad(x)}`;
  };

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.7V20a1 1 0 0 0 1 1h3.9v-5.6h3.2V21h3.9a1 1 0 0 0 1-1V9.7"/>',
    chart: '<path d="M4.5 20V12"/><path d="M10 20V4.5"/><path d="M15.5 20v-6"/><path d="M21 20V8.5"/>',
    star: '<path d="m12 3.7 2.55 5.17 5.7.83-4.12 4.02.97 5.68L12 16.71 6.9 19.4l.97-5.68L3.75 9.7l5.7-.83z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v14.5H6.5A2.5 2.5 0 0 0 4 20z"/><path d="M4 5.5V20"/>',
    exam: '<path d="M8.5 4H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5"/><rect x="8.5" y="2.5" width="7" height="4" rx="1.2"/><path d="m8.5 13 2.5 2.5 4.5-4.5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.4-3.4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    shuffle: '<path d="M17 3h4v4"/><path d="M3 21 21 3"/><path d="M21 17v4h-4"/><path d="m15 15 6 6"/><path d="m3 3 4 4"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 18 5-5 4 4 3-2 3 3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r=".8"/>',
    flame: '<path d="M12 3s5 4.2 5 9a5 5 0 0 1-10 0c0-2 1-3.4 2-4.6.4 1.4 1.3 2.1 2 2.1 1.2 0 1.6-1.6 1-6.5z"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13h10l1-13"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-.6 4"/><path d="M20 4v7h-7"/>',
  };
  const icon = (name, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  function toast(msg, actionLabel, onAction, ms = 2600) {
    const root = $('#toast-root');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${esc(msg)}</span>`;
    if (actionLabel) {
      const b = document.createElement('button');
      b.className = 'toast-action';
      b.textContent = actionLabel;
      b.onclick = () => { el.remove(); onAction && onAction(); };
      el.appendChild(b);
    }
    root.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .2s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, ms);
  }

  function askConfirm({ title = '确认', text = '', okText = '确定', danger = false } = {}) {
    return new Promise((resolve) => {
      const root = $('#modal-root');
      root.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="modal-card" style="max-width:420px">
          <div class="modal-head"><h3>${esc(title)}</h3></div>
          <div class="modal-body" style="color:var(--muted);font-size:14px">${text}</div>
          <div class="modal-foot">
            <button class="btn btn-ghost btn-sm" data-m="0">取消</button>
            <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm" data-m="1">${esc(okText)}</button>
          </div>
        </div>
      </div>`;
      const done = (v) => { root.innerHTML = ''; resolve(v); };
      root.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => done(b.dataset.m === '1')));
      root.querySelector('.modal').addEventListener('click', (e) => { if (e.target.classList.contains('modal')) done(false); });
    });
  }

  /* ================= 题库规范化 ================= */
  const TYPE_LABEL = { single: '单选题', multiple: '多选题', judge: '判断题', fill: '填空题', short: '简答题' };
  const TYPE_CLS = { single: 't-single', multiple: 't-multiple', judge: 't-judge', fill: 't-fill', short: 't-short' };
  const meta = BANK.meta || {};

  const chapters = [];
  const chIndex = new Map();
  function addChapter(id, name, order) {
    if (chIndex.has(String(id))) return chIndex.get(String(id));
    const c = { id: String(id), name: String(name || id), order: order == null ? chapters.length : order };
    chapters.push(c);
    chIndex.set(c.id, c);
    chIndex.set(c.name, c);
    return c;
  }
  (BANK.chapters || []).forEach((c, i) => addChapter(c.id != null ? c.id : c.name, c.name || c.id, c.order != null ? c.order : i));

  const questions = [];
  const QMAP = new Map();
  (BANK.questions || []).forEach((raw, i) => {
    const id = String(raw.id != null ? raw.id : 'q' + (i + 1));
    if (QMAP.has(id)) return;
    const options = (raw.options || []).map((o, j) => {
      if (typeof o === 'string') return { k: String.fromCharCode(65 + j), t: o };
      return { k: String(o.k != null ? o.k : o.key != null ? o.key : String.fromCharCode(65 + j)).toUpperCase(), t: o.t != null ? o.t : o.text != null ? o.text : o.label != null ? o.label : '' };
    });
    let answer = [];
    const rawAns = raw.answer != null ? raw.answer : raw.answers;
    const arr = Array.isArray(rawAns) ? rawAns : rawAns != null ? [rawAns] : [];
    arr.forEach((a) => {
      const s = String(a).toUpperCase();
      const letters = s.match(/[A-Z]/g);
      if (letters) { letters.forEach((L) => { if (options.some((o) => o.k === L) && answer.indexOf(L) < 0) answer.push(L); }); }
      else {
        const hit = options.find((o) => o.t && (o.t.indexOf(String(a)) >= 0 || String(a).indexOf(o.t) >= 0));
        if (hit && answer.indexOf(hit.k) < 0) answer.push(hit.k);
      }
    });
    answer.sort();
    const type = raw.type || (options.length === 2 && answer.length === 1 ? 'judge' : answer.length > 1 ? 'multiple' : 'single');
    let cid = raw.chapterId != null ? raw.chapterId : raw.chapter;
    if (cid != null && chIndex.has(String(cid))) cid = chIndex.get(String(cid)).id;
    else if (cid != null) { addChapter(cid, raw.chapterName || raw.chapter || cid); cid = String(cid); }
    else cid = chapters[0] ? chapters[0].id : 'ch1';
    if (!chapters.length) addChapter(cid, '全部题目');
    const q = {
      id, chapterId: String(cid), type,
      stem: String(raw.stem != null ? raw.stem : raw.question != null ? raw.question : ''),
      options, answer,
      explanation: String(raw.explanation != null ? raw.explanation : raw.analysis != null ? raw.analysis : ''),
      no: raw.no != null ? Number(raw.no) : questions.length + 1,
      page: raw.page || 0,
      figure: !!raw.figure,
      figs: Array.isArray(raw.figs) ? raw.figs : [],
      figureMissing: !!raw.figureMissing,
      figNote: raw.figNote ? String(raw.figNote) : '',
    };
    questions.push(q);
    QMAP.set(id, q);
  });
  chapters.sort((a, b) => a.order - b.order);

  const chapterName = (id) => (chapters.find((c) => c.id === id) || {}).name || '未分类';
  const optionText = (q, k) => (q.options.find((o) => o.k === k) || {}).t || k;
  const presentTypes = () => {
    const seen = [];
    questions.forEach((q) => { if (seen.indexOf(q.type) < 0) seen.push(q.type); });
    return seen.sort((a, b) => Object.keys(TYPE_LABEL).indexOf(a) - Object.keys(TYPE_LABEL).indexOf(b));
  };
  const TYPES = presentTypes();

  /* ================= 进度存储 ================= */
  const STORE = 'review_bank_v1';
  const EMPTY = { d: 0, r: 0, w: 0, wrong: 0, fav: 0 };
  let state = {
    v: 1,
    q: {},
    daily: {},
    session: null,
    exam: null,
    examResult: null,
    exams: [],
    examSetup: null,
    ui: { searchStatus: 'all', wrongCh: 'all', wrongType: 'all', favCh: 'all' },
    settings: { theme: 'auto', autoRemoveWrong: true },
  };

  const P = (id) => state.q[id] || EMPTY;
  function ensure(id) { return state.q[id] || (state.q[id] = { d: 0, r: 0, w: 0, wrong: 0, fav: 0 }); }

  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* 空间不足时忽略 */ }
    }, 60);
  }

  function validSession(s) {
    return s && Array.isArray(s.ids) && s.ids.length && s.ids.every((id) => QMAP.has(id)) && typeof s.idx === 'number';
  }
  function loadState() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') return;
    if (raw.q && typeof raw.q === 'object') state.q = raw.q;
    if (raw.daily && typeof raw.daily === 'object') state.daily = raw.daily;
    if (raw.settings) Object.assign(state.settings, raw.settings);
    if (Array.isArray(raw.exams)) state.exams = raw.exams.slice(0, 30);
    if (validSession(raw.session)) {
      state.session = raw.session;
      state.session.ans = state.session.ans || {};
    }
    if (raw.exam && Array.isArray(raw.exam.ids) && raw.exam.ids.length && raw.exam.ids.every((id) => QMAP.has(id))) state.exam = raw.exam;
    if (raw.examResult && Array.isArray(raw.examResult.ids)) state.examResult = raw.examResult;
    if (raw.examSetup) Object.assign(state.examSetup || (state.examSetup = {}), raw.examSetup);
    if (raw.ui) Object.assign(state.ui, raw.ui);
  }

  function defaultExamSetup() {
    return { chs: chapters.map((c) => c.id), types: TYPES.slice(), count: 20, minutes: 20 };
  }
  function getExamSetup() {
    if (!state.examSetup) state.examSetup = defaultExamSetup();
    const s = state.examSetup;
    s.chs = (s.chs || []).filter((id) => chapters.some((c) => c.id === id));
    s.types = (s.types || []).filter((t) => TYPES.indexOf(t) >= 0);
    if (!s.chs.length) s.chs = chapters.map((c) => c.id);
    if (!s.types.length) s.types = TYPES.slice();
    if (!s.count) s.count = 20;
    if (!s.minutes) s.minutes = 20;
    return s;
  }

  /* ================= 统计 ================= */
  function overview() {
    let done = 0, attempts = 0, correct = 0;
    questions.forEach((q) => { const p = state.q[q.id]; if (p) { if (p.d) done++; attempts += p.d || 0; correct += p.r || 0; } });
    return { total: questions.length, done, attempts, correct, rate: pct(correct, attempts), cover: pct(done, questions.length) };
  }
  function chapterStats() {
    return chapters.map((c) => {
      const qs = questions.filter((q) => q.chapterId === c.id);
      let done = 0, attempts = 0, correct = 0;
      qs.forEach((q) => { const p = state.q[q.id]; if (p) { if (p.d) done++; attempts += p.d || 0; correct += p.r || 0; } });
      return { c, total: qs.length, done, attempts, rate: pct(correct, attempts), cover: pct(done, qs.length) };
    });
  }
  function typeStats() {
    return TYPES.map((t) => {
      const qs = questions.filter((q) => q.type === t);
      let done = 0, attempts = 0, correct = 0;
      qs.forEach((q) => { const p = state.q[q.id]; if (p) { if (p.d) done++; attempts += p.d || 0; correct += p.r || 0; } });
      return { t, total: qs.length, done, attempts, rate: pct(correct, attempts), cover: pct(done, qs.length) };
    });
  }
  function last7() {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = todayKey(d);
      const rec = state.daily[k] || { d: 0, r: 0 };
      out.push({ k, label: `${d.getMonth() + 1}/${d.getDate()}`, d: rec.d || 0, r: rec.r || 0 });
    }
    return out;
  }
  function streak() {
    let n = 0;
    const d = new Date();
    if (!(state.daily[todayKey(d)] || {}).d) d.setDate(d.getDate() - 1);
    for (let i = 0; i < 400; i++) {
      if (!(state.daily[todayKey(d)] || {}).d) break;
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }
  const wrongIds = () => questions.filter((q) => P(q.id).wrong === 1).map((q) => q.id);
  const favIds = () => questions.filter((q) => P(q.id).fav === 1).map((q) => q.id);

  function ring(value, size, stroke, label, sub, color) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - clamp(value, 0, 100) / 100);
    return `<div style="position:relative;width:${size}px;height:${size}px;color:${color || 'currentColor'}">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);display:block">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="${stroke}"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" style="transition:stroke-dashoffset .6s cubic-bezier(.2,.7,.3,1)"/>
      </svg>
      <div class="ring-label"><div><b>${label}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div></div>
    </div>`;
  }

  /* ================= 外壳 ================= */
  const TITLES = { home: '首页', practice: '刷题', wrong: '错题本', fav: '收藏夹', stats: '学习统计', exam: '模拟考试', result: '考试结果', review: '试卷解析', search: '搜索', settings: '设置' };

  function buildShell() {
    const title = meta.title || '题库复习';
    const subtitle = meta.subtitle || `${questions.length} 题`;
    $('#app').innerHTML = `
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">题</div>
          <div class="brand-txt"><strong title="${esc(title)}">${esc(title)}</strong><span>${esc(subtitle)}</span></div>
        </div>
        <nav class="nav">
          <a class="nav-item" data-nav="home" href="#/home">${icon('home')}<span>首页</span></a>
          <a class="nav-item" data-nav="wrong" href="#/wrong">${icon('book')}<span>错题本</span></a>
          <a class="nav-item" data-nav="fav" href="#/fav">${icon('star')}<span>收藏夹</span></a>
          <a class="nav-item" data-nav="stats" href="#/stats">${icon('chart')}<span>学习统计</span></a>
          <a class="nav-item" data-nav="exam" href="#/exam">${icon('exam')}<span>模拟考试</span></a>
          <a class="nav-item" data-nav="settings" href="#/settings">${icon('gear')}<span>设置</span></a>
        </nav>
        <div class="nav-group-title">章节</div>
        <div class="chap-nav">
          ${chapters.map((c) => `<button class="chap-nav-item" data-act="startChapter" data-id="${esc(c.id)}"><span>${esc(c.name)}</span><span class="cnt">${questions.filter((q) => q.chapterId === c.id).length}</span></button>`).join('')}
        </div>
        <div class="sidebar-foot">
          <div class="side-tip">进度自动保存</div>
        </div>
      </aside>
      <main class="main">
        <header class="topbar">
          <h1 id="pageTitle">首页</h1>
          <div class="topbar-actions">
            <label class="searchbox">${icon('search')}<input id="searchInput" type="search" placeholder="搜索题目关键词" autocomplete="off" />${''}</label>
            <button class="icon-btn" data-act="themeToggle" title="切换深色/浅色">${icon('moon')}</button>
          </div>
        </header>
        <div id="view" class="view"></div>
      </main>
      <nav class="tabbar">
        <a class="tab-item" data-nav="home" href="#/home">${icon('home')}<span>首页</span></a>
        <a class="tab-item" data-nav="wrong" href="#/wrong">${icon('book')}<span>错题</span></a>
        <a class="tab-item" data-nav="exam" href="#/exam">${icon('exam')}<span>考试</span></a>
        <a class="tab-item" data-nav="stats" href="#/stats">${icon('chart')}<span>统计</span></a>
        <a class="tab-item" data-nav="settings" href="#/settings">${icon('gear')}<span>我的</span></a>
      </nav>`;
    const si = $('#searchInput');
    let timer = null;
    si.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const v = si.value.trim();
        if (!v) { if (curView === 'search') go('#/home'); return; }
        go('#/search?q=' + encodeURIComponent(v));
      }, 260);
    });
    si.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const v = si.value.trim(); go(v ? '#/search?q=' + encodeURIComponent(v) : '#/home'); }
    });
  }

  function applyTheme() {
    const t = state.settings.theme;
    const dark = t === 'dark' || (t === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const meta2 = document.querySelector('meta[name="theme-color"]');
    if (meta2) meta2.setAttribute('content', dark ? '#0d1015' : '#4f46e5');
  }

  /* ================= 路由 ================= */
  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, '');
    const qi = h.indexOf('?');
    const path = qi >= 0 ? h.slice(0, qi) : h;
    const query = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : '');
    return { parts: path.split('/').filter(Boolean), query };
  }
  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
    closeModal();
  }
  let curView = 'home';
  let lastKey = '__init__';

  function render() {
    const route = parseRoute();
    const view = route.parts[0] || 'home';
    let sub = route.parts[1] || '';
    if (view === 'exam' && sub === 'review') { /* ok */ }
    curView = view;
    clearTick();
    document.body.dataset.view = sub ? view + '-' + sub : view;

    if (location.hash !== lastKey) { lastKey = location.hash; window.scrollTo(0, 0); }

    $$('.nav-item, .tab-item').forEach((a) => {
      const nav = a.dataset.nav;
      const active = nav === view || (view === 'exam' && nav === 'exam') || (view === 'review' && nav === 'exam');
      a.classList.toggle('active', active);
    });

    let title = TITLES[view] || '';
    if (view === 'exam' && sub === 'run') title = '模拟考试';
    if (view === 'exam' && sub === 'review') title = '试卷解析';
    if (view === 'exam' && sub === 'result') title = '考试结果';
    const pt = $('#pageTitle');
    if (pt) pt.textContent = title;
    document.title = title + ' · ' + (meta.title || '题库复习');

    const si = $('#searchInput');
    if (si) {
      const q = view === 'search' ? (route.query.get('q') || '') : '';
      if (document.activeElement !== si && si.value !== q) si.value = q;
    }

    const el = $('#view');
    if (!el) return;
    el.innerHTML = '';
    const fn = VIEWS[view];
    if (!fn) { go('#/home'); return; }
    fn(el, route);
  }

  /* ================= 首页 ================= */
  function viewHome(el) {
    const ov = overview();
    const s = state.session && !state.session.finished ? state.session : null;
    const liveExam = state.exam;
    const weak = questions.filter((q) => P(q.id).w > 0).sort((a, b) => P(b.id).w - P(a.id).w).slice(0, 5);
    const cs = chapterStats();
    const ts = typeStats();
    const lastExam = state.exams[0];

    el.innerHTML = `
      <section class="hero">
        <div class="hero-main">
          <div class="eyebrow">复习题库</div>
          <h2>${esc(meta.title || '题库复习')}</h2>
          <div class="hero-meta">
            <span>共 ${questions.length} 题</span>
            <span>${chapters.length} 个章节</span>
            <span>已练 ${ov.done} 题</span>
            <span>总正确率 ${ov.rate}%</span>
          </div>
          <div class="hero-actions">
            ${s ? `<button class="btn btn-primary" data-act="resume">继续上次 · 第 ${s.idx + 1}/${s.ids.length} 题</button>` : ''}
            ${liveExam ? `<button class="btn btn-ghost" data-act="resumeExam">继续考试（剩 ${clockText(liveExam.endsAt - Date.now())}）</button>` : ''}
            <button class="btn ${s ? 'btn-ghost' : 'btn-primary'}" data-act="startAll">从头刷题</button>
            <button class="btn btn-ghost" data-act="startRandom">随机 20 题</button>
          </div>
        </div>
        <div class="hero-ring">${ring(ov.rate, 118, 9, ov.rate + '%', '总正确率')}</div>
      </section>

      <div class="quick-grid">
        <button class="quick" data-act="scrollTo" data-target="sec-chapters">
          <span class="quick-ico">${icon('layers')}</span>
          <span class="quick-txt"><b>分章节刷题</b><span>${chapters.length} 个章节 · 按顺序推进</span></span>
        </button>
        <button class="quick" data-act="scrollTo" data-target="sec-types">
          <span class="quick-ico">${icon('list')}</span>
          <span class="quick-txt"><b>分题型专项</b><span>${TYPES.map((t) => TYPE_LABEL[t]).join(' / ')}</span></span>
        </button>
        <button class="quick" data-act="startWrong">
          <span class="quick-ico">${icon('book')}</span>
          <span class="quick-txt"><b>错题本</b><span>${wrongIds().length} 道待复习</span></span>
        </button>
        <button class="quick" data-act="goExam">
          <span class="quick-ico">${icon('exam')}</span>
          <span class="quick-txt"><b>模拟考试</b><span>随机抽题 · 限时交卷</span></span>
        </button>
      </div>

      <section class="section" id="sec-chapters">
        <div class="section-head">
          <span class="section-title">章节进度</span>
          <span class="section-sub">${ov.done}/${questions.length} 题已练</span>
        </div>
        <div class="chap-list">
          ${cs.map((x) => `
            <button class="chap-row" data-act="startChapter" data-id="${esc(x.c.id)}">
              <span class="chap-row-main">
                <span class="chap-name">${esc(x.c.name)}</span>
                <span class="chap-meta">${x.done}/${x.total} 题 · 正确率 ${x.attempts ? x.rate + '%' : '—'} · 已完成 ${x.cover}%</span>
              </span>
              <span class="chap-go">${x.done >= x.total && x.total ? '已完成 ✓' : '开始 →'}</span>
              <span class="chap-bar"><i style="width:${x.cover}%"></i></span>
            </button>`).join('')}
        </div>
      </section>

      <section class="section" id="sec-types">
        <div class="section-head">
          <span class="section-title">题型分布</span>
          <span class="section-sub">点击进入专项练习</span>
        </div>
        <div class="type-grid">
          ${ts.map((x) => `
            <button class="type-card" data-act="startType" data-type="${esc(x.t)}">
              <div class="tc-num">${x.total}<small>题</small></div>
              <div class="tc-label">${TYPE_LABEL[x.t] || x.t}${x.attempts ? ` · 正确率 ${x.rate}%` : ''}</div>
              <div class="tc-bar"><i style="width:${x.cover}%"></i></div>
            </button>`).join('')}
        </div>
      </section>

      ${weak.length ? `
      <section class="section">
        <div class="section-head"><span class="section-title">最容易错</span><span class="section-sub">按错误次数排序</span></div>
        <div class="weak-list">
          ${weak.map((q) => `
            <button class="weak-item" data-act="openQ" data-id="${esc(q.id)}">
              <span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span>
              <span class="w-stem">${esc(q.stem)}</span>
              <span class="w-badge">错 ${P(q.id).w} 次</span>
            </button>`).join('')}
        </div>
      </section>` : ''}

      ${lastExam ? `
      <section class="section">
        <div class="section-head"><span class="section-title">最近考试</span><span class="section-sub">${new Date(lastExam.at).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div>
        <div class="card" style="padding:16px 18px;display:flex;align-items:center;gap:16px">
          <div style="font-size:30px;font-weight:750;letter-spacing:-.02em">${lastExam.score}<small style="font-size:13px;color:var(--faint)">分</small></div>
          <div class="muted small">答对 ${lastExam.correct}/${lastExam.total} 题 · 用时 ${fmtDur(lastExam.durationMs || 0)}</div>
          <div class="spacer"></div>
          <button class="btn btn-ghost btn-sm" data-act="goExam">再考一次</button>
        </div>
      </section>` : ''}
    `;
  }

  /* ================= 练习 ================= */
  function startSession(opts) {
    if (!opts.ids || !opts.ids.length) { toast('没有可练习的题目'); return; }
    state.session = {
      mode: opts.mode, label: opts.label, ids: opts.ids.slice(),
      idx: 0, ans: {}, startedAt: Date.now(), finished: false,
    };
    save();
    go('#/practice');
  }
  function startAll() { startSession({ mode: 'all', label: '全部题目', ids: questions.map((q) => q.id) }); }
  function startRandom(n) {
    const ids = shuffle(questions.map((q) => q.id)).slice(0, n || 20);
    startSession({ mode: 'random', label: `随机 ${ids.length} 题`, ids });
  }
  function startChapter(id) {
    const ids = questions.filter((q) => q.chapterId === id).map((q) => q.id);
    startSession({ mode: 'chapter', label: chapterName(id), ids });
  }
  function startType(t) {
    const ids = questions.filter((q) => q.type === t).map((q) => q.id);
    startSession({ mode: 'type', label: (TYPE_LABEL[t] || t) + '专项', ids });
  }
  function startWrong() {
    const ids = wrongIds();
    if (!ids.length) { toast('错题本是空的，去刷题吧'); return; }
    startSession({ mode: 'wrong', label: '错题重练', ids });
  }
  function startFav() {
    const ids = favIds();
    if (!ids.length) { toast('还没有收藏的题目'); return; }
    startSession({ mode: 'fav', label: '收藏重练', ids });
  }

  function currentQ() {
    const s = state.session;
    if (!s || s.finished) return null;
    return QMAP.get(s.ids[s.idx]) || null;
  }

  function recordAnswer(q, sel, ok) {
    const p = ensure(q.id);
    const wasWrong = p.wrong === 1;
    p.d = (p.d || 0) + 1;
    p.ts = Date.now();
    p.last = sel.slice();
    if (ok) p.r = (p.r || 0) + 1; else p.w = (p.w || 0) + 1;
    const k = todayKey();
    const d = state.daily[k] || (state.daily[k] = { d: 0, r: 0 });
    d.d += 1;
    if (ok) d.r = (d.r || 0) + 1;
    if (!ok) p.wrong = 1;
    const s = state.session;
    if (ok && wasWrong && s && s.mode === 'wrong' && state.settings.autoRemoveWrong) {
      p.wrong = 0;
      const qid = q.id;
      setTimeout(() => toast('已移出错题本', '撤销', () => { ensure(qid).wrong = 1; save(); render(); }), 420);
    }
  }

  function gradeCurrent() {
    const s = state.session, q = currentQ();
    if (!q) return;
    const a = s.ans[q.id];
    if (!a || !a.sel || !a.sel.length) { toast('请先选择答案'); return; }
    const ok = a.sel.length === q.answer.length && a.sel.every((k) => q.answer.indexOf(k) >= 0);
    a.ok = ok;
    recordAnswer(q, a.sel, ok);
    save();
    render();
    const fb = document.querySelector('.feedback');
    if (fb) {
      const r = fb.getBoundingClientRect();
      if (r.top > window.innerHeight - 140) fb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function selectOption(k) {
    const s = state.session, q = currentQ();
    if (!q) return;
    const a = s.ans[q.id] || (s.ans[q.id] = { sel: [], ok: null });
    if (a.ok !== null) return;
    if (q.type === 'multiple') {
      const i = a.sel.indexOf(k);
      if (i >= 0) a.sel.splice(i, 1); else a.sel.push(k);
      a.sel.sort();
      save();
      render();
    } else {
      a.sel = [k];
      gradeCurrent();
    }
  }

  function nextQ() {
    const s = state.session;
    if (!s) return;
    if (s.idx < s.ids.length - 1) {
      s.idx += 1;
      save();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      render();
    } else finishSession();
  }
  function prevQ() {
    const s = state.session;
    if (!s || s.idx <= 0) return;
    s.idx -= 1;
    save();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    render();
  }
  function finishSession() {
    const s = state.session;
    if (!s) return;
    s.finished = true;
    s.finishedAt = Date.now();
    save();
    render();
  }

  function optionsHTML(q, o) {
    const sel = o.sel || [];
    const answered = !!o.answered;
    const isJudge = q.type === 'judge';
    const act = o.act || 'opt';
    return '<div class="opts">' + q.options.map((op) => {
      let cls = 'opt' + (isJudge ? ' judge' : '');
      const isSel = sel.indexOf(op.k) >= 0;
      if (answered) {
        if (q.answer.indexOf(op.k) >= 0) cls += ' is-correct';
        else if (isSel) cls += ' is-wrong';
        else cls += ' is-dim';
      } else if (isSel) cls += ' is-selected';
      return `<button class="${cls}" data-act="${act}" data-k="${esc(op.k)}">
        ${isJudge ? '' : `<span class="opt-key">${esc(op.k)}</span>`}
        <span class="opt-text">${nl2br(op.t)}</span>
      </button>`;
    }).join('') + '</div>';
  }

  function answerText(q, keys) {
    if (!keys.length) return '—';
    if (q.type === 'judge') return keys.map((k) => optionText(q, k)).join('、');
    return keys.map((k) => k).join('、');
  }

  // 原 PDF 里的插图无法内嵌，给出跳转到原题所在页的链接
  function figureLink(q) {
    if (!q || !q.figure || !q.page || !meta.pdf) return '';
    return `<a class="tag tag-pdf" href="${esc(meta.pdf)}#page=${q.page}" target="_blank" rel="noopener">${icon('image')} 原题图 · 第 ${q.page} 页</a>`;
  }

  // 题目插图直接内嵌显示（从原 PDF 中提取，随站点发布）
  function figureHTML(q) {
    if (!q) return '';
    if (!q.figs || !q.figs.length) {
      return q.figureMissing
        ? '<div class="q-fignote">原 PDF 中没有找到本题的插图（源文件此处缺图）</div>'
        : '';
    }
    return '<div class="q-figs">' + q.figs.map((src) =>
      `<a class="q-fig" href="${esc(src)}" target="_blank" rel="noopener" title="点击查看大图"><img src="${esc(src)}" alt="题图" loading="lazy" /></a>`
    ).join('') + '</div>' + (q.figNote ? `<div class="q-fignote">${esc(q.figNote)}</div>` : '');
  }

  function explainHTML(q) {
    if (q.explanation) {
      return `<div class="explain"><div class="explain-title">解析</div><div class="explain-body">${rich(q.explanation)}</div></div>`;
    }
    return '';
  }

  function pageLink(q) {
    if (!meta.pdf || !q.page || q.figure) return '';
    return `<a class="pdf-mini" href="${esc(meta.pdf)}#page=${q.page}" target="_blank" rel="noopener" title="打开原题 PDF 第 ${q.page} 页">P${q.page}</a>`;
  }

  function feedbackHTML(q, a) {
    const ok = a.ok === true;
    const correct = q.answer;
    const sel = a.sel || [];
    const missed = correct.filter((k) => sel.indexOf(k) < 0);
    const extra = sel.filter((k) => correct.indexOf(k) < 0);
    return `
      <div class="feedback ${ok ? 'ok' : 'bad'}">
        ${icon(ok ? 'check' : 'x')}
        <span>${ok ? '回答正确' : '回答错误'}</span>
        ${!ok ? `<span style="margin-left:auto;font-weight:500;font-size:12.5px">正确答案：${esc(answerText(q, correct))}</span>` : ''}
      </div>
      ${!ok ? `<div class="ans-line">
        <span>你的答案：</span>
        ${sel.length ? sel.map((k) => `<span class="chip ${correct.indexOf(k) < 0 ? 'miss' : ''}">${esc(q.type === 'judge' ? optionText(q, k) : k)}</span>`).join('') : '<span class="muted">未作答</span>'}
        ${q.type === 'multiple' && missed.length ? `<span style="margin-left:8px">漏选</span>${missed.map((k) => `<span class="chip">${esc(k)}</span>`).join('')}` : ''}
        ${q.type === 'multiple' && extra.length ? `<span style="margin-left:8px">多选</span>${extra.map((k) => `<span class="chip miss">${esc(k)}</span>`).join('')}` : ''}
      </div>` : ''}
      ${explainHTML(q)}`;
  }

  function viewPractice(el) {
    const s = state.session;
    if (!s) { go('#/home'); return; }
    if (s.finished) { renderSummary(el, s); return; }
    const q = currentQ();
    if (!q) { go('#/home'); return; }
    const a = s.ans[q.id] || null;
    const answered = !!a && a.ok !== null;
    const total = s.ids.length;
    const doneCount = s.ids.filter((id) => s.ans[id] && s.ans[id].ok !== null).length;
    const p = P(q.id);

    el.innerHTML = `
      <div class="practice-head">
        <div class="ph-row">
          <button class="icon-btn" data-act="back" title="返回首页">${icon('left')}</button>
          <span class="ph-label">${esc(s.label)}</span>
          <span class="counter">${s.idx + 1} / ${total} · 已答 ${doneCount}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct(doneCount, total)}%"></div></div>
      </div>

      <div class="card q-card">
        <div class="q-meta">
          <span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span>
          <span class="tag">${esc(chapterName(q.chapterId))}</span>
          ${q.type === 'multiple' ? '<span class="tag">可多选</span>' : ''}
          ${figureLink(q)}
          <span class="q-no">第 ${s.idx + 1} 题</span>
          ${pageLink(q)}
        </div>
        <div class="q-stem">${nl2br(q.stem)}</div>
        ${figureHTML(q)}
        ${optionsHTML(q, { sel: a ? a.sel : [], answered })}
        ${answered ? feedbackHTML(q, a) : ''}
      </div>

      <div class="pnav">
        <button class="btn btn-ghost btn-sm" data-act="prev" ${s.idx === 0 ? 'disabled' : ''}>${icon('left')} 上一题</button>
        <button class="fav-btn ${p.fav ? 'on' : ''}" data-act="fav">${icon('star')} ${p.fav ? '已收藏' : '收藏'}</button>
        <div class="spacer"></div>
        ${answered
          ? `<button class="btn btn-primary" data-act="next">${s.idx === total - 1 ? '完成练习' : '下一题'} ${icon('right')}</button>`
          : (q.type === 'multiple'
            ? `<button class="btn btn-primary" data-act="submit" ${a && a.sel.length ? '' : 'disabled'}>提交答案</button>`
            : `<button class="btn btn-quiet" data-act="next">跳过</button>`)}
      </div>

      <details class="sheet">
        <summary>跳到第 ${s.idx + 1} 题 · 答题卡</summary>
        <div class="sheet-grid">
          ${s.ids.map((id, i) => {
            const aa = s.ans[id];
            let cls = 'sheet-num';
            if (aa && aa.ok !== null) cls += aa.ok ? ' ok' : ' bad';
            if (i === s.idx) cls += ' cur';
            return `<button class="${cls}" data-act="jump" data-i="${i}">${i + 1}</button>`;
          }).join('')}
        </div>
      </details>`;
  }

  function renderSummary(el, s) {
    let correct = 0, wrong = 0;
    s.ids.forEach((id) => { const a = s.ans[id]; if (a && a.ok !== null) { if (a.ok) correct++; else wrong++; } });
    const answered = correct + wrong;
    const rate = pct(correct, answered || 1);
    const ms = (s.finishedAt || Date.now()) - s.startedAt;
    const wrongList = s.ids.filter((id) => s.ans[id] && s.ans[id].ok === false);

    el.innerHTML = `
      <div class="card summary">
        <div class="summary-ring">${ring(rate, 128, 10, rate + '%', '正确率', 'var(--brand)')}</div>
        <h2>${s.label} · 完成</h2>
        <p class="muted small" style="margin-top:6px">用时 ${fmtDur(ms)} · 共 ${s.ids.length} 题</p>
        <div class="summary-stats">
          <div class="sum-item"><div class="sum-num">${correct}</div><div class="sum-label">答对</div></div>
          <div class="sum-item"><div class="sum-num" style="color:var(--bad)">${wrong}</div><div class="sum-label">答错</div></div>
          <div class="sum-item"><div class="sum-num">${answered}</div><div class="sum-label">已作答</div></div>
          <div class="sum-item"><div class="sum-num">${s.ids.length - answered}</div><div class="sum-label">跳过</div></div>
        </div>
        <div class="row" style="justify-content:center;flex-wrap:wrap">
          ${wrong ? `<button class="btn btn-primary" data-act="retryWrong">重练错题（${wrong}）</button>` : ''}
          <button class="btn btn-ghost" data-act="restart">再练一遍</button>
          <button class="btn btn-quiet" data-act="back">返回首页</button>
        </div>
      </div>
      ${wrongList.length ? `
        <section class="section">
          <div class="section-head"><span class="section-title">本次错题</span><span class="section-sub">点击查看解析</span></div>
          <div class="list">
            ${wrongList.map((id) => {
              const q = QMAP.get(id);
              const a = s.ans[id];
              return `<button class="li" data-act="openQ" data-id="${esc(id)}">
                <div class="li-main">
                  <div class="li-stem">${esc(q.stem)}</div>
                  <div class="li-meta"><span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span><span>${esc(chapterName(q.chapterId))}</span><span>你的答案：${esc(answerText(q, a.sel || []))} · 正确：${esc(answerText(q, q.answer))}</span></div>
                </div>
                <div class="li-right">${icon('right')}</div>
              </button>`;
            }).join('')}
          </div>
        </section>` : ''}`;
  }

  /* ================= 考试 ================= */
  function viewExam(el) {
    const set = getExamSetup();
    const pool = questions.filter((q) => set.chs.indexOf(q.chapterId) >= 0 && set.types.indexOf(q.type) >= 0);
    const counts = [10, 20, 30, 50];
    el.innerHTML = `
      <div class="card exam-setup">
        <h2 style="font-size:18px">模拟考试</h2>
        <p class="muted small" style="margin-top:4px">按所选范围随机抽题，限时作答，交卷后统一评分并显示解析。</p>

        <div class="field" style="margin-top:24px">
          <div class="field-label">章节范围 <span class="muted">可选多个</span></div>
          <div class="chips">
            ${chapters.map((c) => `<button class="chipsel ${set.chs.indexOf(c.id) >= 0 ? 'on' : ''}" data-act="examCh" data-id="${esc(c.id)}">${esc(c.name)}</button>`).join('')}
          </div>
        </div>

        <div class="field">
          <div class="field-label">题型</div>
          <div class="chips">
            ${TYPES.map((t) => `<button class="chipsel ${set.types.indexOf(t) >= 0 ? 'on' : ''}" data-act="examType" data-type="${esc(t)}">${TYPE_LABEL[t] || t}</button>`).join('')}
          </div>
        </div>

        <div class="field">
          <div class="field-label">题量</div>
          <div class="seg">
            ${counts.map((n) => `<button class="${set.count === n ? 'on' : ''}" data-act="examCount" data-n="${n}">${n} 题</button>`).join('')}
            <button class="${set.count === 0 ? 'on' : ''}" data-act="examCount" data-n="0">全部</button>
          </div>
        </div>

        <div class="field">
          <div class="field-label">限时</div>
          <div class="seg">
            ${[10, 20, 30, 45, 60].map((m) => `<button class="${set.minutes === m ? 'on' : ''}" data-act="examMin" data-n="${m}">${m} 分钟</button>`).join('')}
          </div>
        </div>

        <div class="row" style="margin-top:6px">
          <span class="muted small">当前范围内共 ${pool.length} 题</span>
          <div class="spacer"></div>
          <button class="btn btn-primary" data-act="examStart" ${pool.length ? '' : 'disabled'}>开始考试</button>
        </div>
      </div>

      ${state.exams.length ? `
      <section class="section">
        <div class="section-head"><span class="section-title">考试记录</span><span class="section-sub">最近 ${state.exams.length} 次</span></div>
        <div class="card" style="padding:6px 18px">
          ${state.exams.map((e, i) => `<div class="set-row" style="padding:12px 0">
            <div class="set-main"><div class="set-title">${e.correct}/${e.total} 题 · ${e.score} 分</div><div class="set-desc">${new Date(e.at).toLocaleString('zh-CN')} · 用时 ${fmtDur(e.durationMs || 0)}</div></div>
            ${i === 0 ? '<span class="tag">最近</span>' : ''}
          </div>`).join('')}
        </div>
      </section>` : ''}`;
  }

  function startExam() {
    const set = getExamSetup();
    const pool = shuffle(questions.filter((q) => set.chs.indexOf(q.chapterId) >= 0 && set.types.indexOf(q.type) >= 0).map((q) => q.id));
    if (!pool.length) { toast('当前筛选没有题目'); return; }
    const n = set.count > 0 ? Math.min(set.count, pool.length) : pool.length;
    const now = Date.now();
    state.exam = { ids: pool.slice(0, n), ans: {}, idx: 0, startedAt: now, durationMs: set.minutes * 60000, endsAt: now + set.minutes * 60000 };
    save();
    go('#/exam/run');
  }

  let submitLock = false;
  function submitExam(auto) {
    if (submitLock) return;
    const e = state.exam;
    if (!e) return;
    submitLock = true;
    const per = {};
    let correct = 0;
    e.ids.forEach((id) => {
      const q = QMAP.get(id);
      const a = e.ans[id];
      const ok = !!(a && a.sel && a.sel.length === q.answer.length && a.sel.every((k) => q.answer.indexOf(k) >= 0));
      if (ok) correct++;
      per[q.type] = per[q.type] || { n: 0, ok: 0 };
      per[q.type].n++;
      if (ok) per[q.type].ok++;
      if (!ok) ensure(id).wrong = 1;
    });
    const total = e.ids.length;
    const result = {
      ids: e.ids.slice(), ans: JSON.parse(JSON.stringify(e.ans)), total, correct,
      score: Math.round((correct / total) * 100),
      durationMs: Math.min(Date.now() - e.startedAt, e.durationMs),
      per, auto: !!auto, at: Date.now(),
    };
    state.examResult = result;
    state.exams.unshift({ at: result.at, total, correct, score: result.score, durationMs: result.durationMs });
    state.exams = state.exams.slice(0, 30);
    state.exam = null;
    save();
    clearTick();
    submitLock = false;
    go('#/exam/result');
  }

  function viewExamRun(el) {
    const e = state.exam;
    if (!e) { go('#/exam'); return; }
    if (e.endsAt - Date.now() <= 0) { submitExam(true); return; }
    const total = e.ids.length;
    e.idx = clamp(e.idx || 0, 0, total - 1);
    const q = QMAP.get(e.ids[e.idx]);
    const a = e.ans[q.id];
    const answeredCount = e.ids.filter((id) => e.ans[id] && e.ans[id].sel && e.ans[id].sel.length).length;

    el.innerHTML = `
      <div class="exam-head">
        <div>${icon('clock', 'ico')}</div>
        <div class="clock" id="clock">${clockText(e.endsAt - Date.now())}</div>
        <div class="exam-progress">第 ${e.idx + 1}/${total} 题 · 已答 ${answeredCount}</div>
        <div class="exam-actions">
          <button class="btn btn-ghost btn-sm" data-act="examQuit">退出</button>
          <button class="btn btn-primary btn-sm" data-act="examSubmit">交卷</button>
        </div>
      </div>

      <div class="card q-card">
        <div class="q-meta">
          <span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span>
          <span class="tag">${esc(chapterName(q.chapterId))}</span>
          ${figureLink(q)}
          <span class="q-no">第 ${e.idx + 1} 题</span>
          ${pageLink(q)}
        </div>
        <div class="q-stem">${nl2br(q.stem)}</div>
        ${figureHTML(q)}
        ${optionsHTML(q, { sel: a ? a.sel : [], answered: false, act: 'examOpt' })}
        ${q.type === 'multiple' ? '<p class="muted small" style="margin-top:12px">多选题：选出全部正确项，少选、多选均不得分。</p>' : ''}
      </div>

      <div class="pnav">
        <button class="btn btn-ghost btn-sm" data-act="examPrev" ${e.idx === 0 ? 'disabled' : ''}>上一题</button>
        <div class="spacer"></div>
        ${e.idx === total - 1
          ? `<button class="btn btn-quiet" data-act="examSubmit">交卷</button>`
          : `<button class="btn btn-primary" data-act="examNext">下一题 ${icon('right')}</button>`}
      </div>

      <details class="sheet">
        <summary>答题卡 · 已答 ${answeredCount}/${total}</summary>
        <div class="sheet-grid">
          ${e.ids.map((id, i) => {
            const aa = e.ans[id];
            let cls = 'sheet-num';
            if (aa && aa.sel && aa.sel.length) cls += ' done';
            if (i === e.idx) cls += ' cur';
            return `<button class="${cls}" data-act="examJump" data-i="${i}">${i + 1}</button>`;
          }).join('')}
        </div>
      </details>`;

    startTick();
  }

  function viewResult(el) {
    const r = state.examResult;
    if (!r) { go('#/exam'); return; }
    const grade = r.score >= 90 ? '优秀' : r.score >= 80 ? '良好' : r.score >= 60 ? '及格' : '需加强';
    el.innerHTML = `
      <div class="card result-hero">
        <div class="score">${r.score}<small>分</small></div>
        <div class="badge">${grade} · 答对 ${r.correct}/${r.total} 题</div>
        <p class="muted small" style="margin-top:10px">用时 ${fmtDur(r.durationMs)}${r.auto ? ' · 超时自动交卷' : ''}</p>
        <div class="row" style="justify-content:center;margin-top:20px;flex-wrap:wrap">
          <button class="btn btn-primary" data-act="reviewStart">查看解析</button>
          <button class="btn btn-ghost" data-act="examAgain">再考一次</button>
          <button class="btn btn-quiet" data-act="back">返回首页</button>
        </div>
      </div>

      <section class="section">
        <div class="section-head"><span class="section-title">题型得分</span></div>
        <div class="card" style="padding:8px 18px">
          <table class="tbl">
            <thead><tr><th>题型</th><th>答对 / 总数</th><th>正确率</th></tr></thead>
            <tbody>
              ${Object.keys(r.per).map((t) => {
                const x = r.per[t];
                const rate = pct(x.ok, x.n);
                return `<tr><td>${TYPE_LABEL[t] || t}</td><td class="num">${x.ok} / ${x.n}</td><td class="num ${rate >= 80 ? 'rate-good' : rate >= 60 ? 'rate-mid' : 'rate-bad'}">${rate}%</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      ${r.correct < r.total ? `
      <section class="section">
        <div class="section-head"><span class="section-title">错题</span><span class="section-sub">已自动加入错题本</span></div>
        <div class="list">
          ${r.ids.filter((id) => {
            const a = r.ans[id], q = QMAP.get(id);
            return !(a && a.sel && a.sel.length === q.answer.length && a.sel.every((k) => q.answer.indexOf(k) >= 0));
          }).map((id) => {
            const q = QMAP.get(id);
            const a = r.ans[id] || { sel: [] };
            return `<button class="li" data-act="reviewGoQ" data-id="${esc(id)}">
              <div class="li-main">
                <div class="li-stem">${esc(q.stem)}</div>
                <div class="li-meta"><span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span><span>你的答案：${esc(answerText(q, a.sel || []))}</span><span>正确：${esc(answerText(q, q.answer))}</span></div>
              </div>
              <div class="li-right">${icon('right')}</div>
            </button>`;
          }).join('')}
        </div>
      </section>` : ''}`;
  }

  function viewReview(el, route) {
    const r = state.examResult;
    if (!r) { go('#/home'); return; }
    const total = r.ids.length;
    let i = parseInt(route.query.get('i') || '0', 10);
    if (isNaN(i)) i = 0;
    i = clamp(i, 0, total - 1);
    const q = QMAP.get(r.ids[i]);
    const a = r.ans[q.id] || { sel: [], ok: false };
    const ok = a.sel && a.sel.length === q.answer.length && a.sel.every((k) => q.answer.indexOf(k) >= 0);

    el.innerHTML = `
      <div class="practice-head">
        <div class="ph-row">
          <button class="icon-btn" data-act="resultBack">${icon('left')}</button>
          <span class="ph-label">试卷解析</span>
          <span class="counter">${i + 1} / ${total}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct(i + 1, total)}%"></div></div>
      </div>
      <div class="card q-card">
        <div class="q-meta">
          <span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span>
          <span class="tag">${esc(chapterName(q.chapterId))}</span>
          ${figureLink(q)}
          <span class="q-no">第 ${i + 1} 题</span>
          ${pageLink(q)}
        </div>
        <div class="q-stem">${nl2br(q.stem)}</div>
        ${figureHTML(q)}
        ${optionsHTML(q, { sel: a.sel || [], answered: true, act: 'none' })}
        ${feedbackHTML(q, { sel: a.sel || [], ok })}
      </div>
      <div class="pnav">
        <button class="btn btn-ghost btn-sm" data-act="reviewPrev" ${i === 0 ? 'disabled' : ''}>上一题</button>
        <button class="fav-btn ${P(q.id).fav ? 'on' : ''}" data-act="fav">${icon('star')} ${P(q.id).fav ? '已收藏' : '收藏'}</button>
        <div class="spacer"></div>
        <button class="btn btn-primary btn-sm" data-act="reviewNext" ${i === total - 1 ? 'disabled' : ''}>下一题</button>
      </div>`;
  }

  /* ================= 错题 / 收藏 ================= */
  function listView(el, opts) {
    const { title, subtitle, ids, emptyText, mode, filterCh } = opts;
    let ch = state.ui[filterCh] || 'all';
    let listIds = ids;
    if (ch !== 'all') listIds = ids.filter((id) => QMAP.get(id).chapterId === ch);
    el.innerHTML = `
      <div class="toolbar">
        <select class="sel" data-act="chFilter" data-key="${filterCh}">
          <option value="all">全部章节</option>
          ${chapters.map((c) => `<option value="${esc(c.id)}" ${ch === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
        <span class="muted small">${listIds.length} 题</span>
        <div class="spacer"></div>
        ${listIds.length ? `<button class="btn btn-primary btn-sm" data-act="${mode === 'wrong' ? 'startWrong' : 'startFav'}">开始重练</button>` : ''}
      </div>
      ${listIds.length ? `
      <div class="list">
        ${listIds.map((id) => {
          const q = QMAP.get(id);
          const p = P(id);
          return `<button class="li" data-act="openQ" data-id="${esc(id)}">
            <div class="li-main">
              <div class="li-stem">${esc(q.stem)}</div>
              <div class="li-meta">
                <span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span>
                <span>${esc(chapterName(q.chapterId))}</span>
                ${p.w ? `<span>错 ${p.w} 次</span>` : ''}
                ${p.d ? `<span>做过 ${p.d} 次</span>` : ''}
              </div>
            </div>
            <div class="li-right">
              ${p.fav ? `<span style="color:#d97706">${icon('star')}</span>` : ''}
              ${icon('right')}
            </div>
          </button>`;
        }).join('')}
      </div>` : `<div class="empty">${esc(emptyText)}</div>`}`;
  }

  function viewWrong(el) {
    const ids = wrongIds();
    listView(el, { ids, emptyText: '错题本是空的。练习中答错的题会自动收进来。', mode: 'wrong', filterCh: 'wrongCh' });
    el.insertAdjacentHTML('afterbegin', `<div class="section-head" style="margin:0 0 12px">
      <span class="section-title">共 ${ids.length} 道错题</span>
      <span class="section-sub">答对后自动移出，可在设置中关闭</span>
    </div>`);
  }
  function viewFav(el) {
    const ids = favIds();
    if (!ids.length) {
      el.innerHTML = `<div class="section-head" style="margin:0 0 12px"><span class="section-title">收藏夹</span></div><div class="empty">还没有收藏。刷题时点「收藏」把典型题存起来。</div>`;
      return;
    }
    el.innerHTML = `<div class="section-head" style="margin:0 0 12px"><span class="section-title">共 ${ids.length} 道收藏</span><span class="section-sub">点任意题目查看答案与解析</span></div>`;
    listView(el, { ids, emptyText: '', mode: 'fav', filterCh: 'favCh' });
  }

  /* ================= 统计 ================= */
  function viewStats(el) {
    const ov = overview();
    const cs = chapterStats();
    const ts = typeStats();
    const days = last7();
    const maxD = Math.max(1, ...days.map((d) => d.d));
    const st = streak();
    const today = state.daily[todayKey()] || { d: 0, r: 0 };

    el.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-value">${ov.done}<small>/ ${ov.total}</small></div><div class="stat-label">已练题目</div></div>
        <div class="stat-card"><div class="stat-value">${ov.rate}<small>%</small></div><div class="stat-label">总正确率（${ov.correct}/${ov.attempts}）</div></div>
        <div class="stat-card"><div class="stat-value">${ov.cover}<small>%</small></div><div class="stat-label">题库覆盖率</div></div>
        <div class="stat-card"><div class="stat-value">${st}<small>天</small></div><div class="stat-label">连续学习</div></div>
      </div>

      <div class="card chart-card">
        <div class="section-head" style="margin-bottom:0">
          <span class="section-title">最近 7 天</span>
          <span class="section-sub">今日 ${today.d} 题 · 答对 ${today.r || 0} 题</span>
        </div>
        <div class="chart">
          ${days.map((d) => `<div class="chart-col">
            <span class="chart-y">${d.d || ''}</span>
            <div class="chart-bar ${d.d ? '' : 'zero'}" style="height:${d.d ? Math.max(6, Math.round((d.d / maxD) * 100)) : 3}%"></div>
            <span class="chart-x">${d.label}</span>
          </div>`).join('')}
        </div>
      </div>

      <div class="card" style="padding:16px 18px;margin-top:12px">
        <div class="section-head" style="margin-bottom:6px"><span class="section-title">各章节掌握情况</span></div>
        <table class="tbl">
          <thead><tr><th>章节</th><th>进度</th><th>正确率</th></tr></thead>
          <tbody>
            ${cs.map((x) => `<tr>
              <td>${esc(x.c.name)}</td>
              <td><span class="mini-bar"><i style="width:${x.cover}%"></i></span> <span class="num">${x.done}/${x.total}</span></td>
              <td class="num ${x.attempts ? (x.rate >= 80 ? 'rate-good' : x.rate >= 60 ? 'rate-mid' : 'rate-bad') : ''}">${x.attempts ? x.rate + '%' : '—'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="card" style="padding:16px 18px;margin-top:12px">
        <div class="section-head" style="margin-bottom:6px"><span class="section-title">各题型正确率</span></div>
        <table class="tbl">
          <thead><tr><th>题型</th><th>进度</th><th>正确率</th></tr></thead>
          <tbody>
            ${ts.map((x) => `<tr>
              <td>${TYPE_LABEL[x.t] || x.t}</td>
              <td><span class="mini-bar"><i style="width:${x.cover}%"></i></span> <span class="num">${x.done}/${x.total}</span></td>
              <td class="num ${x.attempts ? (x.rate >= 80 ? 'rate-good' : x.rate >= 60 ? 'rate-mid' : 'rate-bad') : ''}">${x.attempts ? x.rate + '%' : '—'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="row" style="margin-top:16px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" data-act="startWrong">复习错题（${wrongIds().length}）</button>
        <button class="btn btn-ghost btn-sm" data-act="startFav">复习收藏（${favIds().length}）</button>
        <div class="spacer"></div>
        <button class="btn btn-quiet btn-sm" data-act="goExam">测试一下</button>
      </div>`;
  }

  /* ================= 搜索 ================= */
  function hl(text, q) {
    const t = esc(text);
    if (!q) return t;
    try {
      const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      return t.replace(re, '<mark>$1</mark>');
    } catch (e) { return t; }
  }
  function viewSearch(el, route) {
    const q = (route.query.get('q') || '').trim();
    const status = state.ui.searchStatus || 'all';
    const kw = q.toLowerCase();
    let list = questions.filter((x) => {
      if (!kw) return true;
      const hay = (x.stem + ' ' + x.options.map((o) => o.t).join(' ') + ' ' + x.explanation).toLowerCase();
      return hay.indexOf(kw) >= 0;
    });
    if (status === 'todo') list = list.filter((x) => !P(x.id).d);
    if (status === 'wrong') list = list.filter((x) => P(x.id).wrong === 1);
    if (status === 'fav') list = list.filter((x) => P(x.id).fav === 1);

    el.innerHTML = `
      <div class="toolbar">
        <span class="section-title" style="font-size:15px">${q ? '搜索「' + esc(q) + '」' : '全部题目'}</span>
        <span class="muted small">${list.length} 条结果</span>
      </div>
      <div class="toolbar">
        ${[['all', '全部'], ['todo', '未做'], ['wrong', '做错的'], ['fav', '收藏']].map(([k, label]) => `<button class="pill ${status === k ? 'on' : ''}" data-act="searchStatus" data-v="${k}">${label}</button>`).join('')}
        <div class="spacer"></div>
        ${list.length ? `<button class="btn btn-ghost btn-sm" data-act="practiceList">练习这 ${list.length} 题</button>` : ''}
      </div>
      ${list.length ? `<div class="list">
        ${list.slice(0, 200).map((x) => `<button class="li" data-act="openQ" data-id="${esc(x.id)}">
          <div class="li-main">
            <div class="li-stem">${hl(x.stem, q)}</div>
            <div class="li-meta"><span class="tag ${TYPE_CLS[x.type] || ''}">${TYPE_LABEL[x.type] || x.type}</span><span>${esc(chapterName(x.chapterId))}</span>${P(x.id).wrong ? '<span style="color:var(--bad)">错题</span>' : ''}${P(x.id).fav ? '<span style="color:#d97706">已收藏</span>' : ''}</div>
          </div>
          <div class="li-right">${icon('right')}</div>
        </button>`).join('')}
      </div>${list.length > 200 ? '<p class="muted small" style="margin-top:12px">仅显示前 200 条，可用更精确的关键词。</p>' : ''}`
      : `<div class="empty">没有匹配的题目。换个关键词试试，或在顶部直接搜索题干里的词。</div>`}`;
  }

  /* ================= 设置 ================= */
  function viewSettings(el) {
    const used = questions.filter((q) => P(q.id).d > 0).length;
    el.innerHTML = `
      <div class="card" style="padding:6px 20px">
        <div class="set-row">
          <div class="set-main"><div class="set-title">外观</div><div class="set-desc">深色模式适合夜间刷题</div></div>
          <div class="seg">
            ${[['auto', '跟随系统'], ['light', '浅色'], ['dark', '深色']].map(([v, l]) => `<button class="${state.settings.theme === v ? 'on' : ''}" data-act="setTheme" data-v="${v}">${l}</button>`).join('')}
          </div>
        </div>
        <div class="set-row">
          <div class="set-main"><div class="set-title">错题答对后自动移出</div><div class="set-desc">在错题重练中答对后，自动从错题本移除</div></div>
          <label class="switch"><input type="checkbox" data-act="autoRemove" ${state.settings.autoRemoveWrong ? 'checked' : ''} /><span></span></label>
        </div>
      </div>

      <section class="section">
        <div class="section-head"><span class="section-title">数据</span><span class="section-sub">进度保存在本机浏览器</span></div>
        <div class="card" style="padding:6px 20px">
          <div class="set-row">
            <div class="set-main"><div class="set-title">导出进度</div><div class="set-desc">下载 JSON 备份，可传到另一台设备导入</div></div>
            <button class="btn btn-ghost btn-sm" data-act="export">${icon('download')} 导出</button>
          </div>
          <div class="set-row">
            <div class="set-main"><div class="set-title">导入进度</div><div class="set-desc">会覆盖当前设备的记录</div></div>
            <button class="btn btn-ghost btn-sm" data-act="import">${icon('upload')} 导入</button>
          </div>
          <div class="set-row">
            <div class="set-main"><div class="set-title">重置全部进度</div><div class="set-desc">清空答题记录、错题本、收藏与考试记录，题库不变</div></div>
            <button class="btn btn-danger-ghost btn-sm" data-act="reset">${icon('trash')} 重置</button>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><span class="section-title">题库信息</span></div>
        <div class="card" style="padding:18px 20px">
          <table class="tbl">
            <tbody>
              <tr><td class="num" style="width:110px">题库名称</td><td>${esc(meta.title || '—')}</td></tr>
              <tr><td class="num">总题数</td><td>${questions.length} 题（${chapters.length} 个章节，${TYPES.length} 种题型）</td></tr>
              <tr><td class="num">题源</td><td>${esc(meta.source || '—')}</td></tr>
              <tr><td class="num">原题 PDF</td><td>${meta.pdf ? `<a href="${esc(meta.pdf)}" target="_blank" rel="noopener" style="color:var(--brand);font-weight:600">打开原题 PDF（含插图）</a>` : '—'}</td></tr>
              <tr><td class="num">生成时间</td><td>${esc(meta.generatedAt || '—')}</td></tr>
              <tr><td class="num">本机记录</td><td>${used} 道题有作答记录</td></tr>
            </tbody>
          </table>
        </div>
      </section>`;
  }

  /* ================= 题目详情弹窗 ================= */
  function openQ(id) {
    const q = QMAP.get(id);
    if (!q) return;
    const p = P(id);
    const root = $('#modal-root');
    const a = p.last && p.last.length ? { sel: p.last, ok: true } : { sel: [], ok: false };
    const hasAns = !!(p.last && p.last.length);
    const ok = hasAns && p.last.length === q.answer.length && p.last.every((k) => q.answer.indexOf(k) >= 0);
    root.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-head">
          <span class="tag ${TYPE_CLS[q.type] || ''}">${TYPE_LABEL[q.type] || q.type}</span>
          <h3>${esc(chapterName(q.chapterId))}</h3>
          <button class="icon-btn" data-act="closeModal">${icon('x')}</button>
        </div>
        <div class="modal-body">
          <div class="q-stem" style="font-size:15.5px">${nl2br(q.stem)}</div>
          ${figureHTML(q)}
          ${figureLink(q)}
          ${q.figure ? '' : pageLink(q)}
          ${optionsHTML(q, { sel: hasAns ? p.last : [], answered: true, act: 'none' })}
          <div class="ans-line"><span>正确答案：</span><span class="chip">${esc(answerText(q, q.answer))}</span>${hasAns ? `<span style="margin-left:8px">你上次：</span><span class="chip ${ok ? '' : 'miss'}">${esc(answerText(q, p.last))}</span>` : ''}</div>
          ${explainHTML(q)}
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost btn-sm" data-act="fav" data-id="${esc(id)}">${p.fav ? '取消收藏' : '收藏'}</button>
          <button class="btn btn-primary btn-sm" data-act="practiceOne" data-id="${esc(id)}">练习这道</button>
          <button class="btn btn-quiet btn-sm" data-act="closeModal">关闭</button>
        </div>
      </div>
    </div>`;
  }
  function closeModal() { const r = $('#modal-root'); if (r) r.innerHTML = ''; }

  /* ================= 交互 ================= */
  let tickId = null;
  function clearTick() { if (tickId) { clearInterval(tickId); tickId = null; } }
  function startTick() {
    clearTick();
    const update = () => {
      const e = state.exam;
      const el = document.getElementById('clock');
      if (!e) { clearTick(); return; }
      const left = e.endsAt - Date.now();
      if (el) { el.textContent = clockText(left); el.classList.toggle('danger', left < 60000); }
      if (left <= 0) { clearTick(); submitExam(true); }
    };
    update();
    tickId = setInterval(update, 1000);
  }
  const examLeft = () => (state.exam ? state.exam.endsAt - Date.now() : 0);

  function onClick(e) {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    const s = state.session;

    switch (act) {
      case 'themeToggle': {
        const dark = document.documentElement.dataset.theme === 'dark';
        state.settings.theme = dark ? 'light' : 'dark';
        applyTheme(); save();
        break;
      }
      case 'setTheme': state.settings.theme = t.dataset.v; applyTheme(); save(); render(); break;
      case 'autoRemove': state.settings.autoRemoveWrong = t.checked; save(); break;
      case 'export': exportData(); break;
      case 'import': importData(); break;
      case 'reset': doReset(); break;

      case 'back': go('#/home'); break;
      case 'scrollTo': {
        const node = document.getElementById(t.dataset.target);
        if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }
      case 'startAll': startAll(); break;
      case 'startRandom': startRandom(20); break;
      case 'startChapter': startChapter(t.dataset.id); break;
      case 'startType': startType(t.dataset.type); break;
      case 'startWrong': startWrong(); break;
      case 'startFav': startFav(); break;
      case 'resume': if (s) { go('#/practice'); } break;
      case 'resumeExam': if (state.exam) go('#/exam/run'); break;
      case 'goExam': go('#/exam'); break;

      case 'opt': selectOption(t.dataset.k); break;
      case 'examOpt': examSelect(t.dataset.k); break;
      case 'submit': gradeCurrent(); break;
      case 'next': nextQ(); break;
      case 'prev': prevQ(); break;
      case 'jump': if (s) { s.idx = clamp(parseInt(t.dataset.i, 10) || 0, 0, s.ids.length - 1); save(); window.scrollTo({ top: 0, behavior: 'smooth' }); render(); } break;
      case 'fav': {
        let qid = null;
        if (t.dataset.id) qid = t.dataset.id;
        else { const q = currentQ(); qid = q ? q.id : (curView === 'review' ? state.examResult.ids[parseInt(parseRoute().query.get('i') || '0', 10)] : null); }
        if (qid) {
          const p = ensure(qid);
          p.fav = p.fav ? 0 : 1;
          save();
          if (t.dataset.id) openQ(qid);
          else { render(); if (curView === 'review') closeModal(); }
        }
        break;
      }
      case 'restart': {
        if (!s) break;
        const ids = s.ids.slice();
        const label = s.label, mode = s.mode;
        startSession({ mode, label, ids });
        break;
      }
      case 'retryWrong': {
        if (!s) break;
        const ids = s.ids.filter((id) => s.ans[id] && s.ans[id].ok === false);
        startSession({ mode: 'wrong', label: '错题重练', ids });
        break;
      }

      case 'examCh': {
        const set = getExamSetup();
        const id = t.dataset.id;
        const i = set.chs.indexOf(id);
        if (i >= 0) set.chs.splice(i, 1); else set.chs.push(id);
        save(); render();
        break;
      }
      case 'examType': {
        const set = getExamSetup();
        const ty = t.dataset.type;
        const i = set.types.indexOf(ty);
        if (i >= 0) set.types.splice(i, 1); else set.types.push(ty);
        save(); render();
        break;
      }
      case 'examCount': state.examSetup = getExamSetup(); state.examSetup.count = parseInt(t.dataset.n, 10) || 0; save(); render(); break;
      case 'examMin': state.examSetup = getExamSetup(); state.examSetup.minutes = parseInt(t.dataset.n, 10) || 20; save(); render(); break;
      case 'examStart': startExam(); break;
      case 'examPrev': if (state.exam) { state.exam.idx = Math.max(0, (state.exam.idx || 0) - 1); save(); window.scrollTo({ top: 0, behavior: 'smooth' }); render(); } break;
      case 'examNext': if (state.exam) { state.exam.idx = Math.min(state.exam.ids.length - 1, (state.exam.idx || 0) + 1); save(); window.scrollTo({ top: 0, behavior: 'smooth' }); render(); } break;
      case 'examJump': if (state.exam) { state.exam.idx = clamp(parseInt(t.dataset.i, 10) || 0, 0, state.exam.ids.length - 1); save(); window.scrollTo({ top: 0, behavior: 'smooth' }); render(); } break;
      case 'examSubmit': doExamSubmit(); break;
      case 'examQuit': doExamQuit(); break;
      case 'examAgain': go('#/exam'); break;
      case 'reviewStart': go('#/exam/review?i=0'); break;
      case 'reviewGoQ': {
        const idx = (state.examResult.ids || []).indexOf(t.dataset.id);
        go('#/exam/review?i=' + Math.max(0, idx));
        break;
      }
      case 'reviewPrev': case 'reviewNext': {
        const r = state.examResult;
        if (!r) break;
        const cur = clamp(parseInt(parseRoute().query.get('i') || '0', 10) || 0, 0, r.ids.length - 1);
        const ni = act === 'reviewPrev' ? cur - 1 : cur + 1;
        go('#/exam/review?i=' + clamp(ni, 0, r.ids.length - 1));
        break;
      }
      case 'resultBack': go('#/exam/result'); break;

      case 'searchStatus': state.ui.searchStatus = t.dataset.v; save(); render(); break;
      case 'practiceList': {
        const route = parseRoute();
        const q = (route.query.get('q') || '').trim().toLowerCase();
        const status = state.ui.searchStatus || 'all';
        let list = questions.filter((x) => {
          if (!q) return true;
          return (x.stem + ' ' + x.options.map((o) => o.t).join(' ') + ' ' + x.explanation).toLowerCase().indexOf(q) >= 0;
        });
        if (status === 'todo') list = list.filter((x) => !P(x.id).d);
        if (status === 'wrong') list = list.filter((x) => P(x.id).wrong === 1);
        if (status === 'fav') list = list.filter((x) => P(x.id).fav === 1);
        startSession({ mode: 'search', label: '搜索结果', ids: list.map((x) => x.id) });
        break;
      }
      case 'openQ': openQ(t.dataset.id); break;
      case 'closeModal': closeModal(); break;
      case 'practiceOne': {
        const id = t.dataset.id;
        closeModal();
        startSession({ mode: 'one', label: '单题练习', ids: [id] });
        break;
      }
      default: break;
    }
  }

  function onChange(e) {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    if (t.dataset.act === 'chFilter') {
      state.ui[t.dataset.key] = t.value;
      save();
      render();
    }
  }

  async function doExamSubmit() {
    const e = state.exam;
    if (!e) return;
    const unanswered = e.ids.filter((id) => !(e.ans[id] && e.ans[id].sel && e.ans[id].sel.length)).length;
    if (unanswered > 0) {
      const ok = await askConfirm({ title: '确认交卷', text: `还有 <b>${unanswered}</b> 道题未作答，交卷后不能修改。`, okText: '交卷' });
      if (!ok) return;
    }
    submitExam(false);
  }
  async function doExamQuit() {
    const ok = await askConfirm({ title: '退出考试', text: '退出后本次考试的作答将丢失（已答题目会保留在错题本记录中）。', okText: '退出', danger: true });
    if (!ok) return;
    state.exam = null;
    save();
    go('#/home');
  }

  function exportData() {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `复习进度-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('进度已导出');
  }
  function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const f = input.files && input.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = async () => {
        let obj = null;
        try { obj = JSON.parse(String(reader.result)); } catch (e) { toast('文件格式不正确'); return; }
        if (!obj || typeof obj.q !== 'object') { toast('不是有效的进度文件'); return; }
        const ok = await askConfirm({ title: '导入进度', text: '导入会覆盖当前设备的作答记录，确定继续？', okText: '导入' });
        if (!ok) return;
        state.q = obj.q || {};
        state.daily = obj.daily || {};
        state.exams = Array.isArray(obj.exams) ? obj.exams : [];
        state.session = validSession(obj.session) ? obj.session : null;
        if (state.session) state.session.ans = state.session.ans || {};
        state.exam = null;
        state.examResult = null;
        save();
        render();
        toast('进度已导入');
      };
      reader.readAsText(f);
    };
    input.click();
  }
  async function doReset() {
    const ok = await askConfirm({ title: '重置全部进度', text: '将清空答题记录、错题本、收藏和考试记录，此操作不可撤销。', okText: '重置', danger: true });
    if (!ok) return;
    state.q = {};
    state.daily = {};
    state.session = null;
    state.exam = null;
    state.examResult = null;
    state.exams = [];
    save();
    go('#/home');
    toast('已重置');
  }

  function onKey(e) {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === '/' ) { e.preventDefault(); const si = $('#searchInput'); if (si) si.focus(); return; }

    if (curView === 'practice') {
      const s = state.session;
      if (!s || s.finished) return;
      const q = currentQ();
      if (!q) return;
      if (/^[1-9]$/.test(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        const op = q.options[idx];
        if (op) selectOption(op.k);
        return;
      }
      if (e.key === 'Enter') {
        const a = s.ans[q.id];
        if (!a || a.ok === null) { if (q.type === 'multiple') gradeCurrent(); }
        else nextQ();
        return;
      }
      if (e.key === 'ArrowRight') { e.preventDefault(); nextQ(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevQ(); return; }
      if (e.key === 'f' || e.key === 'F') {
        const p = ensure(q.id); p.fav = p.fav ? 0 : 1; save(); render(); return;
      }
    }
    if (curView === 'exam') {
      const route = parseRoute();
      if (route.parts[1] !== 'run' || !state.exam) return;
      const e2 = state.exam;
      const q = QMAP.get(e2.ids[e2.idx]);
      if (/^[1-9]$/.test(e.key)) {
        const op = q.options[parseInt(e.key, 10) - 1];
        if (op) examSelect(op.k);
        return;
      }
      if (e.key === 'ArrowRight') { e2.idx = Math.min(e2.ids.length - 1, e2.idx + 1); save(); window.scrollTo({ top: 0 }); render(); }
      if (e.key === 'ArrowLeft') { e2.idx = Math.max(0, e2.idx - 1); save(); window.scrollTo({ top: 0 }); render(); }
    }
  }

  function examSelect(k) {
    const e = state.exam;
    if (!e) return;
    const q = QMAP.get(e.ids[e.idx]);
    const a = e.ans[q.id] || (e.ans[q.id] = { sel: [] });
    if (q.type === 'multiple') {
      const i = a.sel.indexOf(k);
      if (i >= 0) a.sel.splice(i, 1); else a.sel.push(k);
      a.sel.sort();
    } else a.sel = [k];
    save();
    render();
  }

  /* ================= 启动 ================= */
  function init() {
    loadState();
    applyTheme();
    buildShell();
    window.addEventListener('hashchange', render);
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('keydown', onKey);
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const fn = () => { if (state.settings.theme === 'auto') applyTheme(); };
      if (mq.addEventListener) mq.addEventListener('change', fn);
      else if (mq.addListener) mq.addListener(fn);
    }
    if (!location.hash) location.hash = '#/home';
    render();
    if (state.exam && state.exam.endsAt - Date.now() <= 0) submitExam(true);
  }

  const VIEWS = {
    home: viewHome,
    practice: viewPractice,
    exam: (el, route) => (route.parts[1] === 'run' ? viewExamRun(el) : route.parts[1] === 'review' ? viewReview(el, route) : route.parts[1] === 'result' ? viewResult(el) : viewExam(el)),
    result: viewResult,
    review: (el, route) => viewReview(el, route),
    wrong: viewWrong,
    fav: viewFav,
    stats: viewStats,
    search: viewSearch,
    settings: viewSettings,
  };

  init();
})();
