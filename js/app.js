'use strict';

/* ==========================================================================
   氨酸斩 · 应用逻辑
   纯静态单页应用：无网络请求、无登录，学习进度保存在 localStorage。
   ========================================================================== */

const STORAGE_KEY = 'amino-snap:state:v1';
const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const LEITNER_MINUTES = [0, 24 * 60, 3 * 24 * 60, 7 * 24 * 60, 15 * 24 * 60, 30 * 24 * 60];
const STAGE_LABELS = ['新学', '刚认识', '初步记住', '复习中', '已掌握', '很稳固'];
const APP_NAME = '氨酸斩';
const VIEW_TITLES = {
  home: '学习主页',
  atlas: '氨基酸图鉴',
  quiz: '专项测验',
  wrong: '错题本',
  stats: '学习统计',
  study: '今日背记',
  quizPlay: '测验进行中'
};
const ALLOWED_TOP_VIEWS = ['home', 'atlas', 'quiz', 'wrong', 'stats'];

/* --------------------------------------------------------------------------
   基础工具
   -------------------------------------------------------------------------- */

const ICONS = {
  home: '<path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.5V20h5v-6h3v6h5V9.5"/>',
  cards: '<rect x="7" y="3.5" width="12" height="15" rx="2.5"/><path d="M4 7v11.5A2.5 2.5 0 0 0 6.5 21h8.5"/><path d="M10.5 8h5M10.5 12h3.5"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.9 2.9 0 1 1 4.6 2.4c-1.3.8-1.9 1.4-1.9 2.7"/><circle cx="12" cy="17.3" r=".7" fill="currentColor" stroke="none"/>',
  atlas: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
  wrong: '<path d="M6 4.5A2.5 2.5 0 0 1 8.5 2H20v17H8.5A2.5 2.5 0 0 0 6 21.5z"/><path d="M6 4.5v17"/><path d="M12.5 7.5h4M12.5 11h3"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  settings: '<path d="M4 7h8M16 7h4M4 17h4M12 17h8"/><circle cx="14" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.7 0-3-1.8-5.2-4.5-7.2-.6 2-1.8 3-3.3 3.7.2-3.5-1.4-6.3-4.2-8.3.1 3.3-2 5.2-3 8.5C3 17 6.8 22 12 22z"/><path d="M9.2 17.6c0 2 1.2 3.3 2.9 3.3 1.8 0 3-1.3 3-3 0-1.5-.9-2.5-2.3-3.5-.4 1-1 1.5-1.8 1.9-.5-.8-.9-1.6-1.2-2.5-.4.9-.6 2.1-.6 3.8z"/>',
  arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  arrowLeft: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
  check: '<path d="m4.5 12.5 5 5L19.5 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  refresh: '<path d="M20 7v5h-5"/><path d="M19 12a7 7 0 1 0-2 5"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
  spark: '<path d="m12 2 1.6 5.4L19 9l-5.4 1.6L12 16l-1.6-5.4L5 9l5.4-1.6z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  sliders: '<path d="M4 7h8M16 7h4M4 17h4M12 17h8"/><circle cx="14" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  tag: '<path d="M3 12V4h8l9.5 9.5-8 8z"/><circle cx="7.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/>',
  hex: '<path d="m12 2.8 7.8 4.5v9.4L12 21.2l-7.8-4.5V7.3z"/><circle cx="12" cy="12" r="2.5"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  chevronDown: '<path d="m5 9 7 7 7-7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r=".8" fill="currentColor" stroke="none"/>',
  leaf: '<path d="M12 21v-9"/><path d="M12 12C12 7 8 5 4 5c0 4 3 7 8 7zM12 14c0-4 3-7 8-7 0 4-3 7-8 7z"/>',
  flask: '<path d="M9 3h6M10 3v6l-5.2 8.2A2 2 0 0 0 6.5 20h11a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M7.2 15h9.6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  circle: '<circle cx="12" cy="12" r="8"/>',
  dot: '<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5V21"/>'
};

function icon(name, extraClass = '') {
  return '<svg class="icon ' + extraClass + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatFormula(formula) {
  return String(formula).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function dateKey(date = new Date()) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
}

function shiftedDate(days, base = new Date()) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days, 12, 0, 0, 0);
}

function shiftedDateKey(days, base = new Date()) {
  return dateKey(shiftedDate(days, base));
}

function dateFromKey(key) {
  const parts = key.split('-').map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
}

function formatDateCN(date = new Date()) {
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];
  return date.getMonth() + 1 + '月' + date.getDate() + '日 · ' + week;
}

function formatShortDate(timestamp) {
  const d = new Date(timestamp);
  const now = new Date();
  if (dateKey(d) === dateKey(now)) return '今天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  if (dateKey(d) === shiftedDateKey(-1, now)) return '昨天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  return (d.getMonth() + 1) + '月' + d.getDate() + '日';
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return '夜深了';
  if (h < 11) return '早上好';
  if (h < 14) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

function formatDurationCN(seconds) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return s + ' 秒';
  return Math.floor(s / 60) + ' 分 ' + pad2(s % 60) + ' 秒';
}

function formatMMSS(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function percent(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

function sample(items, count) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, Math.max(0, count));
}

function shuffleInPlace(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/* --------------------------------------------------------------------------
   状态与本地存储
   -------------------------------------------------------------------------- */

function defaultState() {
  return {
    version: 1,
    settings: { dailyGoal: 8, sound: true },
    progress: {},
    daily: {},
    totals: { answered: 0, correct: 0 },
    streak: { current: 0, longest: 0, lastDate: null },
    wrongBook: {},
    exams: [],
    createdAt: Date.now()
  };
}

function loadState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return base;
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      totals: { ...base.totals, ...(parsed.totals || {}) },
      streak: { ...base.streak, ...(parsed.streak || {}) },
      progress: parsed.progress || {},
      daily: parsed.daily || {},
      wrongBook: parsed.wrongBook || {},
      exams: Array.isArray(parsed.exams) ? parsed.exams : []
    };
  } catch (error) {
    console.warn('读取本地学习记录失败，已使用空白进度。', error);
    return base;
  }
}

let state = loadState();
let storageWarned = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('保存学习记录失败。', error);
    if (!storageWarned) {
      storageWarned = true;
      if (typeof showToast === 'function') showToast('浏览器不允许本地存储，本次进度可能无法保存', 'warn');
    }
  }
}

function todayData() {
  const key = dateKey();
  if (!state.daily[key]) {
    state.daily[key] = { newIds: [], reviewedIds: [], reviewCount: 0, answers: 0, correct: 0 };
  }
  const day = state.daily[key];
  if (!Array.isArray(day.newIds)) day.newIds = [];
  if (!Array.isArray(day.reviewedIds)) day.reviewedIds = [];
  return day;
}

function emptyProgress() {
  return { stage: 0, dueAt: null, firstAt: null, lastAt: null, correct: 0, wrong: 0, reps: 0, lastQuestionId: null };
}

function getProgress(id) {
  return state.progress[id] || emptyProgress();
}

function ensureProgress(id) {
  if (!state.progress[id]) state.progress[id] = emptyProgress();
  const p = state.progress[id];
  if (!Array.isArray(p.reviewDays)) p.reviewDays = [];
  return p;
}

function isLearned(id) {
  return Boolean(getProgress(id).firstAt);
}

function isMastered(id) {
  return getProgress(id).stage >= 4;
}

function displayStreak() {
  const s = state.streak;
  if (!s || !s.lastDate) return 0;
  const today = dateKey();
  if (s.lastDate === today || s.lastDate === shiftedDateKey(-1)) return s.current || 0;
  return 0;
}

function markStudyDay() {
  const today = dateKey();
  const s = state.streak;
  if (s.lastDate === today) return;
  if (s.lastDate === shiftedDateKey(-1)) s.current = (s.current || 0) + 1;
  else s.current = 1;
  s.lastDate = today;
  s.longest = Math.max(s.longest || 0, s.current);
}

function recordAnswer(isCorrect) {
  const day = todayData();
  if (day.answers === 0) markStudyDay();
  day.answers += 1;
  if (isCorrect) day.correct += 1;
  state.totals.answered += 1;
  if (isCorrect) state.totals.correct += 1;
  saveState();
}

function planForToday(now = Date.now()) {
  const day = todayData();
  const goal = state.settings.dailyGoal || 8;
  const learnedNew = day.newIds.length;
  const newQuota = Math.max(0, goal - learnedNew);
  const unlearned = AMINO_ACIDS.filter(a => !isLearned(a.id));
  const newItems = unlearned.slice(0, newQuota);
  const dueItems = AMINO_ACIDS
    .map(a => ({ aa: a, p: getProgress(a.id) }))
    .filter(item => item.p.firstAt && item.p.dueAt && item.p.dueAt <= now)
    .sort((a, b) => a.p.dueAt - b.p.dueAt);
  const plannedNew = Math.max(goal, learnedNew);
  const doneTotal = learnedNew + day.reviewCount;
  const plannedTotal = plannedNew + day.reviewCount + dueItems.length;
  return {
    goal,
    learnedNew,
    reviewDone: day.reviewCount,
    newQuota,
    newItems,
    dueItems,
    unlearned,
    todoCount: newItems.length + dueItems.length,
    doneTotal,
    plannedTotal,
    percentDone: percent(Math.min(doneTotal, plannedTotal), plannedTotal)
  };
}

function summaryStats() {
  const started = AMINO_ACIDS.filter(a => isLearned(a.id)).length;
  const mastered = AMINO_ACIDS.filter(a => isMastered(a.id)).length;
  const answered = state.totals.answered || 0;
  const correct = state.totals.correct || 0;
  return {
    started,
    mastered,
    learning: started - mastered,
    untouched: AMINO_ACIDS.length - started,
    answered,
    correct,
    accuracy: answered ? Math.round((correct / answered) * 100) : null,
    streak: displayStreak(),
    longest: state.streak.longest || 0
  };
}

function activeWrongRecords() {
  return Object.values(state.wrongBook)
    .filter(record => record && !record.resolved && QUESTION_BY_ID[record.questionId])
    .sort((a, b) => b.lastAt - a.lastAt);
}

function resolvedWrongRecords() {
  return Object.values(state.wrongBook)
    .filter(record => record && record.resolved && QUESTION_BY_ID[record.questionId])
    .sort((a, b) => (b.resolvedAt || b.lastAt) - (a.resolvedAt || a.lastAt));
}

function addWrongRecord(q, chosenIndex, source) {
  const now = Date.now();
  const existing = state.wrongBook[q.id];
  if (existing) {
    existing.count = (existing.count || 0) + 1;
    existing.lastAt = now;
    existing.lastChoice = chosenIndex;
    existing.source = source || existing.source || 'quiz';
    existing.resolved = false;
    existing.resolvedAt = null;
  } else {
    state.wrongBook[q.id] = {
      questionId: q.id,
      count: 1,
      firstAt: now,
      lastAt: now,
      lastChoice: chosenIndex,
      source: source || 'quiz',
      resolved: false,
      resolvedAt: null
    };
  }
  saveState();
}

function resolveWrongRecord(qid) {
  const record = state.wrongBook[qid];
  if (record && !record.resolved) {
    record.resolved = true;
    record.resolvedAt = Date.now();
    saveState();
  }
}

function stageLabel(stage) {
  return STAGE_LABELS[clamp(stage || 0, 0, STAGE_LABELS.length - 1)];
}

function chargeSummary(aa) {
  if (aa.id === 'his') return '0～+1（教材归为带正电）';
  if (aa.id === 'pyl') return '教材归为带正电';
  if (aa.charge === 'negative') return '−1（R 基带负电）';
  if (aa.charge === 'positive') return '+1（R 基带正电）';
  if (aa.id === 'cys') return '约 0（—SH 弱电离）';
  return '0（两性离子）';
}

function optionLabel(q, index) {
  const option = q.options[index];
  if (!option) return '';
  if (typeof option === 'string') return option;
  if (option.text != null) return option.text;
  if (option.structureId) {
    const targetId = q.aaIds[0] || option.structureId;
    const aa = AA_BY_ID[targetId];
    return aa ? aa.name + '的结构式' : '结构式';
  }
  return '';
}

function optionRichLabel(q, index) {
  const option = q.options[index];
  if (!option) return '';
  if (option.structureId) {
    const aa = AA_BY_ID[option.structureId];
    return '<span class="inline-structure"><img src="assets/structures/' + option.structureId + '.svg" alt="结构式" loading="lazy"><span>' + escapeHtml((aa ? aa.name : '') + '的结构式') + '</span></span>';
  }
  return escapeHtml(option.text != null ? option.text : String(option));
}

function structureImage(aaOrId, alt = '', cls = '') {
  const id = typeof aaOrId === 'string' ? aaOrId : aaOrId.id;
  const aa = AA_BY_ID[id];
  const safeAlt = alt || (aa ? aa.name + '的化学结构式' : '化学结构式');
  return '<img class="mol-svg ' + cls + '" src="assets/structures/' + id + '.svg" alt="' + escapeHtml(safeAlt) + '" draggable="false">';
}

function rGroupImage(aaOrId, alt = '', cls = '') {
  const id = typeof aaOrId === 'string' ? aaOrId : aaOrId.id;
  const aa = AA_BY_ID[id];
  const safeAlt = alt || (aa ? aa.name + '的 R 基团特写' : 'R 基团特写');
  return '<img class="mol-svg r-mol-svg ' + cls + '" src="assets/r-groups/' + id + '.svg" alt="' + escapeHtml(safeAlt) + '" draggable="false">';
}

function categoryPill(categoryKey, withLabel = true) {
  const c = CATEGORIES[categoryKey];
  return '<span class="cat-pill" style="--cat:' + c.color + ';--cat-soft:' + c.soft + ';--cat-ink:' + c.ink + '"><i></i>' + (withLabel ? c.label : c.short) + '</span>';
}

function stars(level) {
  const labels = { 1: '低频识记', 2: '常考', 3: '高频' };
  return '<span class="exam-stars" aria-label="考频：' + labels[level] + '">' +
    Array.from({ length: 3 }, (_, i) => '<span class="' + (i < level ? 'on' : 'off') + '">★</span>').join('') +
    '<em>' + labels[level] + '</em></span>';
}

/* --------------------------------------------------------------------------
   临时界面状态与路由
   -------------------------------------------------------------------------- */

let ui = {
  view: 'home',
  atlas: { query: '', category: 'all', essentialOnly: false, rOnly: false },
  wrongTab: 'active',
  factIndex: hashString(dateKey()) % EXAM_FACTS.length
};

let modal = null;
let confirmBox = null;
let lastFocusedBeforeModal = null;
let studySession = null;
let quizSession = null;
let quizTimer = null;
let justOpenedDossier = false;

function viewFromHash() {
  const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
  return raw || 'home';
}

function writeHash(view, replace = false) {
  const hash = '#/' + view;
  if (replace || location.hash === hash) history.replaceState({ view }, '', hash);
  else history.pushState({ view }, '', hash);
}

function navigate(view, options = {}) {
  if (!ALLOWED_TOP_VIEWS.includes(view) && view !== 'study' && view !== 'quizPlay') view = 'home';
  if (view === 'study' && !studySession) view = 'home';
  if (view === 'quizPlay' && !quizSession) view = 'quiz';
  if (state.view !== view) closeTransientUi();
  if (view !== 'study') studySession = null;
  if (view !== 'quizPlay') quizSession = null;
  state.view = view;
  writeHash(view, options.replace === true);
  renderApp();
  if (options.scroll !== false) window.scrollTo({ top: 0, behavior: 'instant' });
}

function closeTransientUi() {
  modal = null;
  confirmBox = null;
  document.body.classList.remove('modal-open');
  if (quizTimer) {
    clearInterval(quizTimer);
    quizTimer = null;
  }
}

function handlePopState() {
  let view = viewFromHash();
  if (!ALLOWED_TOP_VIEWS.includes(view) && view !== 'study' && view !== 'quizPlay') view = 'home';
  if (view === 'study' && !studySession) view = 'home';
  if (view === 'quizPlay' && !quizSession) view = 'quiz';
  if (view !== state.view) closeTransientUi();
  if (view !== 'study') studySession = null;
  if (view !== 'quizPlay') quizSession = null;
  state.view = view;
  writeHash(view, true);
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* --------------------------------------------------------------------------
   应用外壳：侧栏、顶栏、移动端底栏
   -------------------------------------------------------------------------- */

function brandMarkup() {
  return `
    <span class="brand-mark" aria-hidden="true"><span>Aa</span><i></i></span>
    <span class="brand-text"><strong>氨酸斩</strong><small>AA SNAP · 生化记忆馆</small></span>
  `;
}

function renderSidebar() {
  const s = summaryStats();
  const plan = planForToday();
  const activeWrong = activeWrongRecords().length;
  const item = (view, label, iconName, extra = '') => {
    const active = state.view === view;
    return '<button type="button" class="nav-item ' + (active ? 'active' : '') + '" data-nav="' + view + '"' + (active ? ' aria-current="page"' : '') + '>' +
      icon(iconName) + '<span>' + label + '</span>' + extra + '</button>';
  };
  return `
    <aside class="sidebar">
      <a class="brand" href="#/home" data-nav="home" aria-label="氨酸斩，返回学习主页">${brandMarkup()}</a>
      <div class="sidebar-caption">LEARN · 学习</div>
      <nav class="side-nav" aria-label="主导航">
        ${item('home', '学习主页', 'home')}
        <button type="button" class="nav-item" data-action="start-daily">
          ${icon('cards')}<span>今日背记</span>
          ${plan.todoCount > 0 ? '<span class="nav-badge yellow">' + plan.todoCount + '</span>' : '<span class="nav-badge done">' + icon('check') + '</span>'}
        </button>
        ${item('quiz', '专项测验', 'quiz')}
        ${item('atlas', '氨基酸图鉴', 'atlas')}
        ${item('wrong', '错题本', 'wrong', activeWrong > 0 ? '<span class="nav-badge coral">' + activeWrong + '</span>' : '')}
        ${item('stats', '学习统计', 'stats')}
      </nav>
      <div class="sidebar-spacer"></div>
      <section class="side-goal" aria-label="今日学习进度">
        <div class="side-goal-top">
          <span class="side-goal-label"><i></i> 今日进度</span>
          <strong>${Math.min(plan.doneTotal, plan.plannedTotal)}<span> / ${plan.plannedTotal}</span></strong>
        </div>
        <div class="progress-track"><span style="width:${plan.percentDone}%"></span></div>
        <p>${plan.todoCount > 0 ? '还剩 ' + plan.todoCount + ' 个小任务' : '今日计划已清零'}</p>
      </section>
      <div class="sidebar-bottom">
        <button type="button" class="sidebar-settings" data-action="open-settings">${icon('settings')}<span>学习设置</span><span class="shortcut-hint">⌘</span></button>
        <p class="local-note">${icon('info')}进度仅保存在此浏览器</p>
      </div>
    </aside>
  `;
}

function renderTopbar() {
  const streak = displayStreak();
  let left = '';
  if (state.view === 'home') {
    left = '<div class="topbar-lead"><span class="topbar-date">' + formatDateCN() + '</span><span class="topbar-divider"></span><span class="topbar-greeting">' + greeting() + '，未来的生化学家</span></div>';
  } else {
    left = '<div class="topbar-crumb"><span>氨酸斩</span><span class="crumb-slash">/</span><strong>' + (VIEW_TITLES[state.view] || '') + '</strong></div>';
  }
  return `
    <header class="topbar">
      <div class="topbar-left">
        <a class="mobile-topbrand" href="#/home" data-nav="home" aria-label="氨酸斩，返回学习主页"><span class="brand-mark small"><span>Aa</span></span><strong>氨酸斩</strong></a>
        ${left}
      </div>
      <div class="topbar-actions">
        <button type="button" class="streak-pill" data-nav="stats" aria-label="连续学习 ${streak} 天，查看学习统计">${icon('flame')}<span><b>${streak}</b> 天连续</span></button>
        <button type="button" class="profile-btn" data-action="open-settings" aria-label="打开学习设置">
          <span class="avatar">Aa</span>
          <span class="profile-copy"><b>本地学习档案</b><small>进度自动保存</small></span>
        </button>
      </div>
    </header>
  `;
}

function renderMobileNav() {
  const activeWrong = activeWrongRecords().length;
  const plan = planForToday();
  const item = (view, label, iconName, badge = '') => {
    const active = state.view === view;
    return '<button type="button" class="mobile-nav-item ' + (active ? 'active' : '') + '" data-nav="' + view + '"' + (active ? ' aria-current="page"' : '') + '>' +
      '<span class="mobile-nav-icon">' + icon(iconName) + badge + '</span><span>' + label + '</span></button>';
  };
  return `
    <nav class="mobile-nav" aria-label="移动端主导航">
      ${item('home', '首页', 'home')}
      <button type="button" class="mobile-nav-item" data-action="start-daily">
        <span class="mobile-nav-icon">${icon('cards')}${plan.todoCount > 0 ? '<i class="mobile-dot yellow"></i>' : ''}</span><span>背记</span>
      </button>
      ${item('quiz', '测验', 'quiz')}
      ${item('atlas', '图鉴', 'atlas')}
      ${item('wrong', '错题', 'wrong', activeWrong > 0 ? '<i class="mobile-dot coral">' + activeWrong + '</i>' : '')}
    </nav>
  `;
}

function viewHtml() {
  switch (state.view) {
    case 'home': return homeHtml();
    case 'atlas': return atlasHtml();
    case 'quiz': return quizHubHtml();
    case 'wrong': return wrongBookHtml();
    case 'stats': return statsHtml();
    default: return homeHtml();
  }
}

function renderApp(options = {}) {
  const app = document.getElementById('app');
  if (!app) return;
  const isFocus = state.view === 'study' || state.view === 'quizPlay';
  document.body.classList.toggle('is-focus', isFocus);
  if (isFocus) {
    app.innerHTML = state.view === 'study' ? studyShellHtml() : quizPlayShellHtml();
  } else {
    app.innerHTML = renderSidebar() + '<div class="app-main">' + renderTopbar() + '<main id="main-content" class="view" tabindex="-1">' + viewHtml() + '</main>' + renderMobileNav() + '</div>';
  }
  renderOverlay();
  document.title = (VIEW_TITLES[state.view] || APP_NAME) + ' · ' + APP_NAME;
  if (state.view === 'quizPlay') ensureQuizTimer();
  if (options.scrollTop === true) window.scrollTo({ top: 0, behavior: 'instant' });
}

/* --------------------------------------------------------------------------
   首页
   -------------------------------------------------------------------------- */

function categoryStats() {
  return CATEGORY_ORDER.map(key => {
    const cat = CATEGORIES[key];
    const list = AMINO_ACIDS.filter(a => a.category === key);
    const lit = list.filter(a => isLearned(a.id)).length;
    const mastered = list.filter(a => isMastered(a.id)).length;
    return { key, cat, list, lit, mastered, count: list.length, pct: percent(lit, list.length) };
  });
}

function aminoWheelHtml(started) {
  const total = AMINO_ACIDS.length;
  const cx = 180, cy = 180, radius = 142;
  const beads = AMINO_ACIDS.map((aa, index) => {
    const angle = (-90 + (360 / total) * index) * Math.PI / 180;
    const x = (cx + radius * Math.cos(angle)).toFixed(1);
    const y = (cy + radius * Math.sin(angle)).toFixed(1);
    const p = getProgress(aa.id);
    const lit = Boolean(p.firstAt);
    const mastered = lit && p.stage >= 4;
    const fill = lit ? CATEGORIES[aa.category].color : 'rgba(255,255,255,0.07)';
    const stroke = lit ? 'rgba(255,255,255,' + (mastered ? '0.95' : '0.25') + ')' : 'rgba(255,255,255,0.22)';
    const textFill = lit ? '#173C34' : 'rgba(255,252,242,0.48)';
    const title = aa.name + ' · ' + (lit ? stageLabel(p.stage) : '未学习');
    return '<g class="wheel-bead-group" data-category="' + aa.category + '">' +
      '<title>' + title + '</title>' +
      '<circle cx="' + x + '" cy="' + y + '" r="16.8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (mastered ? '2' : '1') + '"/>' +
      '<text x="' + x + '" y="' + (Number(y) + 5.2).toFixed(1) + '" text-anchor="middle" class="wheel-letter" fill="' + textFill + '">' + aa.one + '</text>' +
      '</g>';
  }).join('');
  return `
    <button type="button" class="wheel-button" data-nav="atlas" aria-label="记忆轮盘：已点亮 ${started} / ${total} 种氨基酸。点击打开氨基酸图鉴">
      <svg class="amino-wheel" viewBox="0 0 360 360" role="img" aria-label="22 种氨基酸记忆轮盘，已点亮 ${started} 种">
        <defs>
          <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#347663" stop-opacity=".42"/>
            <stop offset="100%" stop-color="#173C34" stop-opacity="0"/>
          </radialGradient>
          <filter id="wheelShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#061B16" flood-opacity=".28"/>
          </filter>
        </defs>
        <circle cx="180" cy="180" r="180" fill="url(#wheelGlow)" opacity=".7"/>
        <circle cx="180" cy="180" r="142" fill="none" stroke="rgba(250,246,236,.12)" stroke-width="1"/>
        <circle cx="180" cy="180" r="118" fill="none" stroke="rgba(250,246,236,.18)" stroke-dasharray="1 8" stroke-linecap="round"/>
        ${beads}
        <circle cx="180" cy="180" r="86" fill="#F8F2E7" filter="url(#wheelShadow)"/>
        <circle cx="180" cy="180" r="79" fill="none" stroke="#173C34" stroke-opacity=".09" stroke-width="1"/>
        <text x="180" y="157" text-anchor="middle" class="wheel-center-kicker">已点亮</text>
        <text x="180" y="204" text-anchor="middle" class="wheel-center-number">${started}</text>
        <text x="180" y="228" text-anchor="middle" class="wheel-center-total">/ ${total} 种氨基酸</text>
        <path d="M167 117l2.4 5.4 5.9.6-4.4 4 1.3 5.8-5.2-3.1-5.2 3.1 1.3-5.8-4.4-4 5.9-.6z" fill="#EB6E53" opacity=".92"/>
      </svg>
    </button>
  `;
}

function homeHtml() {
  const plan = planForToday();
  const s = summaryStats();
  const day = todayData();
  const activeWrong = activeWrongRecords().length;
  const newCount = plan.newItems.length;
  const dueCount = plan.dueItems.length;
  let desc;
  if (plan.todoCount > 0) {
    if (dueCount > 0 && newCount > 0) desc = '先复习 ' + dueCount + ' 个到期记忆，再认识 ' + newCount + ' 个新氨基酸。';
    else if (dueCount > 0) desc = '今天有 ' + dueCount + ' 个到期记忆。把旧的守住，再往前走。';
    else desc = '今天先认识 ' + newCount + ' 个新氨基酸，再用一道小题把它们留下。';
  } else if (plan.unlearned.length > 0) {
    desc = '今日计划已经清零。想多学一点，可以继续加学新词；也可以去测验里巩固。';
  } else {
    desc = '22 种氨基酸都已点亮。接下来，用复习和混合测验把它们牢牢守住。';
  }
  const estimated = Math.max(1, Math.round((newCount * 28 + dueCount * 16) / 60));
  let primaryAction = '';
  if (plan.todoCount > 0) {
    primaryAction = '<button type="button" class="btn btn-primary btn-lg" data-action="start-daily">开始今日学习 ' + icon('arrowRight') + '</button>';
  } else if (plan.unlearned.length > 0) {
    primaryAction = '<button type="button" class="btn btn-primary btn-lg" data-action="study-extra">继续加学 ' + Math.min(8, plan.unlearned.length) + ' 个 ' + icon('arrowRight') + '</button>';
  } else {
    primaryAction = '<button type="button" class="btn btn-primary btn-lg" data-nav="quiz">去测验里巩固 ' + icon('arrowRight') + '</button>';
  }
  const heroMeta = plan.todoCount > 0
    ? '<span>' + icon('clock') + '预计 ' + estimated + ' 分钟</span><span>' + icon('refresh') + '答错会自动重排复习</span>'
    : (plan.unlearned.length > 0 ? '<span>' + icon('leaf') + '已点亮 ' + s.started + ' / 22</span><span>' + icon('spark') + '今天还可以继续加学</span>' : '<span>' + icon('star') + '22 / 22 已点亮</span><span>' + icon('target') + '已掌握 ' + s.mastered + ' 种</span>');

  const statCards = `
    <div class="stats-grid" aria-label="学习概览">
      <article class="stat-card">
        <span class="stat-icon tint-green">${icon('leaf')}</span>
        <div class="stat-copy"><span class="stat-label">已点亮</span><span class="stat-value">${s.started}<small> / 22</small></span></div>
        <span class="stat-note">${s.mastered} 种已掌握</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon tint-coral">${icon('flame')}</span>
        <div class="stat-copy"><span class="stat-label">连续学习</span><span class="stat-value">${s.streak}<small> 天</small></span></div>
        <span class="stat-note">${s.longest > 0 ? '最长 ' + s.longest + ' 天' : '今天开始第一天'}</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon tint-blue">${icon('target')}</span>
        <div class="stat-copy"><span class="stat-label">答题正确率</span><span class="stat-value">${s.accuracy === null ? '—' : s.accuracy + '<small>%</small>'}</span></div>
        <span class="stat-note">${s.answered > 0 ? '答对 ' + s.correct + ' / ' + s.answered + ' 题' : '还没有答题记录'}</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon tint-yellow">${icon('bolt')}</span>
        <div class="stat-copy"><span class="stat-label">今日已答</span><span class="stat-value">${day.answers}<small> 题</small></span></div>
        <span class="stat-note">新学 ${plan.learnedNew} · 复习 ${plan.reviewDone}</span>
      </article>
    </div>
  `;

  const categoryCards = categoryStats().map(c => `
    <button type="button" class="category-card" style="--cat:${c.cat.color};--cat-soft:${c.cat.soft};--cat-ink:${c.cat.ink}" data-action="open-category" data-category="${c.key}">
      <span class="category-top">
        <span class="category-orb">${icon('hex')}</span>
        <span class="category-count">${c.lit}<small> / ${c.count}</small></span>
      </span>
      <span class="category-name">${c.cat.label}</span>
      <span class="category-desc">${c.cat.desc}</span>
      <span class="category-bar"><i style="width:${c.pct}%"></i></span>
      <span class="category-foot"><span>${c.mastered} 种已掌握</span><span class="category-link">查看 ${icon('arrowUpRight')}</span></span>
    </button>
  `).join('');

  const fact = EXAM_FACTS[ui.factIndex % EXAM_FACTS.length];
  const factCard = `
    <aside class="fact-card" aria-label="考前速记">
      <span class="fact-tape" aria-hidden="true"></span>
      <div class="fact-top">
        <span class="fact-kicker">${icon('spark')} EXAM NOTE · 考前速记</span>
        <button type="button" class="fact-next" data-action="next-fact" aria-label="换一条速记">换一条 ${icon('refresh')}</button>
      </div>
      <span class="fact-tag">${fact.tag}</span>
      <h3>${fact.title}</h3>
      <p>${fact.body}</p>
      <div class="fact-foot">
        <span>${(ui.factIndex % EXAM_FACTS.length) + 1} / ${EXAM_FACTS.length}</span>
        ${fact.tie ? '<button type="button" class="text-link dark" data-action="open-aa" data-id="' + fact.tie + '">看相关卡片 ' + icon('arrowRight') + '</button>' : '<span class="fact-note">记完顺手自测一下</span>'}
      </div>
    </aside>
  `;
  let nextCard = '';
  if (activeWrong > 0) {
    nextCard = `
      <section class="next-card">
        <div class="next-icon">${icon('wrong')}</div>
        <div class="next-copy"><span class="kicker">NEXT UP</span><h3>把错题消化掉</h3><p>错题本里还有 <b>${activeWrong}</b> 道待订正。重做一遍，比多看十遍更有用。</p></div>
        <button type="button" class="btn btn-soft" data-nav="wrong">去订正 ${icon('arrowRight')}</button>
      </section>
    `;
  } else if (s.answered > 0) {
    nextCard = `
      <section class="next-card">
        <div class="next-icon tint-green">${icon('target')}</div>
        <div class="next-copy"><span class="kicker">KEEP GOING</span><h3>用一组小测收个尾</h3><p>10 道题，约 3 分钟。让今天学过的缩写与结构再被提取一次。</p></div>
        <button type="button" class="btn btn-soft" data-action="start-quick-quiz">来一组快测 ${icon('arrowRight')}</button>
      </section>
    `;
  } else {
    nextCard = `
      <section class="next-card">
        <div class="next-icon">${icon('spark')}</div>
        <div class="next-copy"><span class="kicker">START HERE</span><h3>从第一组新词开始</h3><p>先认识 6 个脂肪族，再连上丝氨酸与苏氨酸。每张卡只保留考试最需要的线索。</p></div>
        <button type="button" class="btn btn-soft" data-action="start-daily">开始第一组 ${icon('arrowRight')}</button>
      </section>
    `;
  }

  return `
    <div class="page home-page">
      <section class="hero-card" aria-labelledby="heroTitle">
        <div class="hero-glow" aria-hidden="true"></div>
        <div class="hero-copy">
          <p class="eyebrow light"><i></i>TODAY'S PLAN · 今日计划</p>
          <h1 id="heroTitle">把 <span class="hero-em">22</span> 种氨基酸，<br><em>一个一个</em>拿下。</h1>
          <p class="hero-desc">${desc}</p>
          <div class="hero-progress">
            <div class="hero-progress-top"><span>今日进度</span><span><strong>${Math.min(plan.doneTotal, plan.plannedTotal)}</strong> / ${plan.plannedTotal} 个任务</span></div>
            <div class="hero-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${plan.percentDone}" aria-label="今日学习进度"><span style="width:${plan.percentDone}%"></span></div>
            <div class="hero-meta">${heroMeta}</div>
          </div>
          <div class="hero-actions">
            ${primaryAction}
            <button type="button" class="btn btn-ghost-light" data-nav="atlas">翻翻图鉴 ${icon('arrowUpRight')}</button>
          </div>
        </div>
        <div class="hero-art">
          ${aminoWheelHtml(s.started)}
          <span class="hero-stamp">L-α-AA<small>主要构型</small></span>
          <span class="hero-float-chip chip-one">—S—S—</span>
          <span class="hero-float-chip chip-two">280 nm</span>
        </div>
      </section>

      ${statCards}

      <div class="home-columns">
        <section class="panel category-panel" aria-labelledby="categoryTitle">
          <div class="section-head">
            <div><p class="kicker">MAP · 知识地图</p><h2 id="categoryTitle">四类氨基酸，分块拿下</h2></div>
            <button type="button" class="text-link" data-nav="atlas">全部图鉴 ${icon('arrowRight')}</button>
          </div>
          <div class="category-grid">${categoryCards}</div>
        </section>
        <aside class="side-stack">
          ${factCard}
          ${nextCard}
        </aside>
      </div>
      <p class="home-footnote">${icon('info')} 主线依据杨荣武《生物化学原理》（第 4 版）第 2 章；“拓展”标记内容是常见考试延伸，独立成组，可先跳过。</p>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   氨基酸图鉴
   -------------------------------------------------------------------------- */

function normalizeSearch(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, '');
}

function atlasFiltered() {
  let list = AMINO_ACIDS.slice();
  const f = ui.atlas;
  if (f.category !== 'all') list = list.filter(a => a.category === f.category);
  if (f.essentialOnly) list = list.filter(a => a.essential === 'essential');
  const q = normalizeSearch(f.query);
  if (q) {
    if (q.length === 1 && /^[a-z]$/.test(q)) {
      // 单个字母按“单字母缩写”精确匹配，避免搜索 A 时把所有含 a 的英文名都带出来。
      list = list.filter(aa => aa.one.toLowerCase() === q);
    } else {
      const codeCase = q.charAt(0).toUpperCase() + q.slice(1);
      if (q.length === 3 && AA_BY_THREE[codeCase]) {
        // 三字母缩写同样按整词匹配。
        list = list.filter(aa => aa.three === codeCase);
      } else {
        list = list.filter(aa => {
          const hay = [
            aa.name, aa.english, aa.three, aa.one, aa.sideName, aa.sideChain,
            aa.tags.join(' '), aa.clues.join(' '), aa.oneLiner, aa.acidBase, aa.physical
          ].join(' ').toLowerCase().replace(/\s+/g, '');
          return hay.includes(q);
        });
      }
    }
  }
  return list;
}

function atlasCountText(list) {
  return '显示 <strong>' + list.length + '</strong> / ' + AMINO_ACIDS.length + ' 种';
}

function atlasCardHtml(aa) {
  const p = getProgress(aa.id);
  const lit = Boolean(p.firstAt);
  const c = CATEGORIES[aa.category];
  const statusClass = !lit ? 'new' : p.stage >= 4 ? 'mastered' : 'learning';
  const statusText = !lit ? '未学习' : p.stage >= 4 ? '已掌握 · ' + stageLabel(p.stage) : '学习中 · ' + stageLabel(p.stage);
  const rOnly = Boolean(ui.atlas.rOnly);
  return `
    <button type="button" class="aa-card ${rOnly ? 'is-r-only' : ''}" data-action="open-aa" data-id="${aa.id}" style="--cat:${c.color};--cat-soft:${c.soft};--cat-ink:${c.ink}" aria-label="打开${aa.name}的考点档案">
      <span class="aa-card-top">
        <span class="aa-card-codes"><span class="aa-one">${aa.one}</span><span class="aa-three">${aa.three}</span></span>
        <span class="aa-card-badges">${categoryPill(aa.category)}
          ${aa.essential === 'essential' ? '<span class="mini-badge essential">必需</span>' : aa.essential === 'semi' ? '<span class="mini-badge">半必需</span>' : ''}
        </span>
      </span>
      <span class="aa-card-mol">
        ${rOnly ? rGroupImage(aa, aa.name + '的 R 基团特写') : structureImage(aa, aa.name + '的结构示意图')}
      </span>
      <span class="aa-card-title"><strong>${aa.name}</strong><small>${aa.english}</small></span>
      <span class="aa-card-tags">${aa.tags.slice(0, 3).map(t => '<span>' + t + '</span>').join('')}</span>
      <span class="aa-card-foot">
        <span class="mastery-pill ${statusClass}"><i></i>${statusText}</span>
        <span class="aa-card-arrow">${icon('arrowUpRight')}</span>
      </span>
    </button>
  `;
}

function atlasResultsHtml() {
  const list = atlasFiltered();
  if (!list.length) {
    return `
      <div class="empty-state atlas-empty">
        <div class="empty-orb">${icon('search')}</div>
        <h3>没有找到匹配的氨基酸</h3>
        <p>试试中文名、三字母、单字母，或者“含硫”“咪唑”“pI”这样的关键词。</p>
        <button type="button" class="btn btn-soft" data-action="clear-atlas">清除搜索与筛选</button>
      </div>
    `;
  }
  return list.map(atlasCardHtml).join('');
}

function updateAtlasResults() {
  const results = document.getElementById('atlasResults');
  const count = document.getElementById('atlasCount');
  if (!results || !count) return;
  const list = atlasFiltered();
  results.innerHTML = atlasResultsHtml();
  count.innerHTML = atlasCountText(list);
  const clear = document.getElementById('atlasSearchClear');
  if (clear) clear.hidden = !ui.atlas.query;
}

function atlasHtml() {
  const f = ui.atlas;
  const counts = Object.fromEntries(CATEGORY_ORDER.map(key => [key, AMINO_ACIDS.filter(a => a.category === key).length]));
  const categoryChips = [
    '<button type="button" class="filter-chip ' + (f.category === 'all' ? 'active' : '') + '" data-action="atlas-category" data-category="all">全部 <span>' + AMINO_ACIDS.length + '</span></button>',
    ...CATEGORY_ORDER.map(key => {
      const c = CATEGORIES[key];
      return '<button type="button" class="filter-chip ' + (f.category === key ? 'active' : '') + '" data-action="atlas-category" data-category="' + key + '" style="--chip:' + c.color + ';--chip-ink:' + c.ink + '"><i></i>' + c.label + ' <span>' + counts[key] + '</span></button>';
    })
  ].join('');
  return `
    <div class="page atlas-page">
      <header class="page-head atlas-head">
        <div class="page-head-copy">
          <p class="eyebrow">AMINO ACID ATLAS · 考点档案</p>
          <h1 class="display-title">22 张档案，<em>一眼认出它。</em></h1>
          <p class="page-lead">按中文名、英文名、缩写，或“咪唑”“含硫”这样的关键词搜索。结构图由 RDKit 按开放结构数据重绘（两性离子形式）：母链统一，<strong>青绿色高亮的部分就是 R 基团</strong>——记氨基酸，主要就是记侧链。</p>
        </div>
        <div class="atlas-count-badge" aria-hidden="true"><strong>22</strong><span>种蛋白质<br>氨基酸</span><i>★</i></div>
      </header>

      <section class="atlas-toolbar" aria-label="搜索与筛选">
        <label class="search-box" for="atlasSearch">
          ${icon('search')}
          <input id="atlasSearch" type="search" value="${escapeHtml(f.query)}" placeholder="搜索：色氨酸 / Trp / W / 咪唑 / 含硫…" autocomplete="off" spellcheck="false" aria-label="搜索氨基酸">
          <button type="button" class="search-clear" id="atlasSearchClear" data-action="clear-search" aria-label="清除搜索关键词" ${f.query ? '' : 'hidden'}>${icon('x')}</button>
        </label>
        <div class="filter-row" role="group" aria-label="按类别筛选">
          ${categoryChips}
          <span class="filter-divider" aria-hidden="true"></span>
          <button type="button" class="filter-chip essential ${f.essentialOnly ? 'active' : ''}" data-action="toggle-essential" aria-pressed="${f.essentialOnly}">${icon('star')} 只看必需 <span>9</span></button>
        </div>
      </section>

      <div class="atlas-result-meta">
        <span id="atlasCount">${atlasCountText(atlasFiltered())}</span>
        <span class="atlas-tools">
          <span class="atlas-tip">${icon('info')} 点击卡片，查看完整考点档案</span>
          <button type="button" class="r-toggle ${f.rOnly ? 'active' : ''}" data-action="toggle-atlas-r" aria-pressed="${f.rOnly}">${icon('star')}<span>${f.rOnly ? '看完整结构式' : '只看 R 基团'}</span></button>
        </span>
      </div>
      <div class="atlas-grid" id="atlasResults">${atlasResultsHtml()}</div>
      <p class="atlas-footnote">${icon('info')} 分类、pKa 与疏水指数取自教材表 2-1；“必需/半必需”按本教材口径。结构图由 RDKit 按项目内的 SMILES 重新生成（两性离子形式）：H₃N⁺—CH—COO⁻ 是共同母链，青绿色块标出侧链 R 基团。</p>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   考点档案弹窗
   -------------------------------------------------------------------------- */

function pkaChipsHtml(aa) {
  const chips = [];
  if (aa.pka1 != null) chips.push('<span class="pka-chip"><small>pKa₁ · α-COOH</small><b>' + Number(aa.pka1).toFixed(1) + '</b></span>');
  if (aa.pka2 != null) chips.push('<span class="pka-chip"><small>pKa₂ · ' + (aa.id === 'pro' ? 'α-亚氨基' : 'α-NH₃⁺') + '</small><b>' + Number(aa.pka2).toFixed(1) + '</b></span>');
  if (aa.pkr != null) chips.push('<span class="pka-chip"><small>pKaR · ' + (aa.id === 'sec' ? '硒醇基' : '侧链') + '</small><b>' + Number(aa.pkr).toFixed(1) + '</b></span>');
  if (!chips.length) chips.push('<span class="pka-chip unknown"><small>pKa</small><b>未列</b></span>');
  return chips.join('');
}

function dossierHtml(aa) {
  const c = CATEGORIES[aa.category];
  const stereoCaption = aa.id === 'gly'
    ? '无手性 · 青绿色块为 R 基团（H）'
    : aa.id === 'sec'
      ? '按教材图 2-6 画出 SeH 形式；生理 pH 下硒醇会解离'
      : '两性离子形式 · 青绿色块为 R 基团';
  const derivatives = aa.derivatives && aa.derivatives.length
    ? '<section class="dossier-section"><h3><span class="section-icon">' + icon('spark') + '</span>相关活性物质 / 形式</h3><div class="derivative-pills">' + aa.derivatives.map(d => '<span>' + d + '</span>').join('') + '</div></section>'
    : '';
  const hasExtras = (aa.extras && aa.extras.length) || aa.metabolism;
  const extras = hasExtras
    ? '<section class="dossier-section extras-section"><h3><span class="section-icon extra-icon">' + icon('spark') + '</span>拓展 · 常考衔接 <span class="extension-badge">教材外常考</span></h3>' +
      (aa.metabolism ? '<div class="metabolism-row"><span>代谢去向</span><strong>' + METABOLISM_LABELS[aa.metabolism] + '</strong>' + (aa.metabolism === 'both' ? '<small>PITTT：Ile、Phe、Thr、Trp、Tyr</small>' : aa.metabolism === 'ketogenic' ? '<small>Leu、Lys 为纯生酮</small>' : '<small>可净生成葡萄糖</small>') + '</div>' : '') +
      ((aa.extras && aa.extras.length) ? '<ul class="fancy-list extra-list">' + aa.extras.map(item => '<li>' + item + '</li>').join('') + '</ul>' : '') +
      '</section>'
    : '';
  return `
    <section class="modal-card dossier-modal" role="dialog" aria-modal="true" aria-labelledby="dossierTitle" style="--cat:${c.color};--cat-soft:${c.soft};--cat-ink:${c.ink}">
      <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭考点档案">${icon('x')}</button>
      <div class="dossier-side">
        <div class="dossier-topline">
          ${categoryPill(aa.category)}
          ${stars(aa.examLevel)}
        </div>
        <div class="dossier-mol-stage">
          <span class="stage-label">OPEN STRUCTURE · 开源重绘</span>
          <div class="dossier-mol">${structureImage(aa, aa.name + '的结构示意图')}</div>
          <button type="button" class="speak-btn" data-action="speak-aa" data-id="${aa.id}">${icon('volume')}听英文读音</button>
          <span class="structure-caption">${stereoCaption}</span>
        </div>
        <div class="dossier-identity">
          <h2 id="dossierTitle">${aa.name}</h2>
          <p class="dossier-english">${aa.english}</p>
          <div class="code-stamps">
            <div><span>三字母</span><strong>${aa.three}</strong></div>
            <div><span>单字母</span><strong>${aa.one}</strong></div>
          </div>
        </div>
        <div class="dossier-mini-grid">
          <div><span>分子式</span><b>${formatFormula(aa.formula)}</b></div>
          <div><span>相对分子质量</span><b>${Number(aa.mass).toFixed(2)}</b></div>
        </div>
        <div class="dossier-tags">${aa.tags.map(t => '<span>' + t + '</span>').join('')}</div>
      </div>

      <div class="dossier-main">
        <div class="dossier-main-inner">
          <p class="kicker">PROFILE · 考点档案</p>
          <blockquote class="dossier-oneliner">“${aa.oneLiner}”</blockquote>

          <div class="quick-facts">
            <div><span>四类归属</span><strong>${c.label}</strong></div>
            <div><span>营养分类</span><strong>${ESSENTIAL_LABELS[aa.essential]}</strong></div>
            <div><span>等电点 pI</span><strong>${aa.pI == null ? '教材未列' : '≈ ' + Number(aa.pI).toFixed(2)}</strong></div>
            <div><span>生理 pH 电荷</span><strong>${chargeSummary(aa)}</strong></div>
          </div>

          <section class="dossier-section">
            <h3><span class="section-icon">${icon('flask')}</span>酸碱解离与 pI</h3>
            <div class="pi-panel">
              <div class="pi-main"><small>等电点</small><strong>${aa.pI == null ? '—' : '≈ ' + Number(aa.pI).toFixed(2)}</strong><code>${aa.pIFormula || '教材未列出 pKa 与 pI'}</code></div>
              <div class="pka-chips">${pkaChipsHtml(aa)}</div>
            </div>
            <p>${aa.acidBase}</p>
          </section>

          <section class="dossier-section">
            <h3><span class="section-icon">${icon('hex')}</span>侧链识别 · R 基团</h3>
            <div class="sidechain-box"><span>R =</span><strong>${aa.sideChain}</strong><small>${aa.sideName}</small></div>
            <p>${aa.structureCue}</p>
          </section>

          <section class="dossier-section">
            <h3><span class="section-icon">${icon('bolt')}</span>化学反应与修饰</h3>
            <ul class="fancy-list reaction-list">${aa.reactions.map(item => '<li>' + item + '</li>').join('')}</ul>
          </section>

          <section class="dossier-section">
            <h3><span class="section-icon">${icon('leaf')}</span>生物功能</h3>
            <ul class="fancy-list">${aa.functions.map(item => '<li>' + item + '</li>').join('')}</ul>
          </section>

          ${derivatives}
          ${extras}

          <section class="dossier-section">
            <h3><span class="section-icon">${icon('sliders')}</span>物理性质与存在形式</h3>
            <p>${aa.physical}</p>
          </section>

          <div class="memory-note">
            <span class="note-tag">${icon('spark')} 记忆钩子</span>
            <p>${aa.memory}</p>
          </div>
          <div class="pitfall-note">
            <span class="note-tag">${icon('info')} 易错提醒</span>
            <ul>${aa.pitfalls.map(p => '<li>' + p + '</li>').join('')}</ul>
          </div>

          <div class="dossier-actions">
            <button type="button" class="btn btn-primary" data-action="practice-aa" data-id="${aa.id}">${icon('target')} 单独练这个 ${icon('arrowRight')}</button>
            <button type="button" class="btn btn-soft" data-action="close-modal">收起档案</button>
          </div>
          <p class="source-note">主要依据：杨荣武《生物化学原理》（第 4 版）第 2 章“氨基酸”，pp. 8–18。结构图由 RDKit 按项目内 SMILES 重新生成（两性离子形式），并非教材原图；青绿色块即 R 基团。pI 按教材表 2-1 的近似 pKa 计算。标有“拓展”的内容为常见考试延伸，详见 README 的来源说明。</p>
        </div>
      </div>
    </section>
  `;
}

/* --------------------------------------------------------------------------
   今日背记：初识 → 检索 → 反馈 → 间隔复习
   -------------------------------------------------------------------------- */

const CODE_TAGS = ['中文名 → 三字母', '中文名 → 单字母', '三字母 → 中文名', '单字母 → 中文名', '三字母 → 单字母', '单字母 → 三字母'];
const INTRO_PRACTICE_TAGS = ['看结构 → 认氨基酸', '中文名 → 三字母', '三字母 → 中文名', '四类归属'];

function chooseStudyQuestion(item) {
  const aaId = item.aaId;
  const prog = getProgress(aaId);
  const poolAll = QUESTION_BANK.filter(q => q.aaIds.includes(aaId));
  let pool;
  if (item.kind === 'learn') {
    pool = poolAll.filter(q => INTRO_PRACTICE_TAGS.includes(q.tag));
  } else if (Math.random() < 0.3) {
    pool = poolAll.filter(q => CODE_TAGS.includes(q.tag));
  } else {
    pool = poolAll.filter(q => !CODE_TAGS.includes(q.tag) && q.tag !== '四类归属');
  }
  if (!pool.length) pool = poolAll;
  let candidates = pool.filter(q => q.id !== prog.lastQuestionId);
  if (!candidates.length) candidates = pool;
  if (!candidates.length) candidates = QUESTION_BANK;
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  return picked.id;
}

function startStudySession(options = {}) {
  const startExtra = Boolean(options.extra);
  const plan = planForToday();
  const due = plan.dueItems.map(item => ({ kind: 'review', aaId: item.aa.id }));
  let fresh = plan.newItems.map(a => ({ kind: 'learn', aaId: a.id, introSeen: false }));
  if (startExtra) fresh = plan.unlearned.slice(0, 8).map(a => ({ kind: 'learn', aaId: a.id, introSeen: false }));
  if (!due.length && !fresh.length) {
    showToast(startExtra ? '22 种氨基酸都已经点亮啦，去测验里巩固吧。' : '今天的任务已经完成，可以做一组小测巩固一下。', 'info');
    return;
  }
  const queue = [];
  const d = due.slice();
  const n = fresh.slice();
  while (d.length || n.length) {
    if (d.length) queue.push(d.shift());
    if (n.length) queue.push(n.shift());
  }
  studySession = {
    queue,
    index: 0,
    phase: 'intro',
    current: null,
    question: null,
    selected: null,
    answered: false,
    newCount: 0,
    answeredCount: 0,
    correctCount: 0,
    retriedAAs: new Set(),
    startedAt: Date.now(),
    extra: startExtra
  };
  prepareStudyCurrent();
  navigate('study');
}

function prepareStudyCurrent() {
  if (!studySession) return;
  if (studySession.index >= studySession.queue.length) {
    studySession.phase = 'done';
    studySession.current = null;
    studySession.question = null;
    return;
  }
  const item = studySession.queue[studySession.index];
  studySession.current = item;
  studySession.selected = null;
  studySession.answered = false;
  if (item.kind === 'learn' && !item.introSeen) {
    studySession.phase = 'intro';
    studySession.question = null;
    return;
  }
  if (!item.qid) item.qid = chooseStudyQuestion(item);
  studySession.question = QUESTION_BY_ID[item.qid] || null;
  if (!studySession.question) {
    item.qid = chooseStudyQuestion(item);
    studySession.question = QUESTION_BY_ID[item.qid];
  }
  studySession.phase = 'quiz';
}

function studyGoToQuizPhase() {
  if (!studySession || studySession.phase !== 'intro') return;
  const item = studySession.current;
  item.introSeen = true;
  if (!item.qid) item.qid = chooseStudyQuestion(item);
  studySession.question = QUESTION_BY_ID[item.qid];
  studySession.phase = 'quiz';
  studySession.selected = null;
  studySession.answered = false;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function gradeDailyItem(item, q, isCorrect) {
  const now = Date.now();
  const p = ensureProgress(item.aaId);
  const day = todayData();
  const first = !p.firstAt;
  if (first) {
    p.firstAt = now;
    if (!day.newIds.includes(item.aaId)) day.newIds.push(item.aaId);
  }
  p.lastAt = now;
  p.lastQuestionId = q.id;
  p.reps = (p.reps || 0) + 1;
  if (isCorrect) p.correct = (p.correct || 0) + 1;
  else p.wrong = (p.wrong || 0) + 1;
  if (item.kind === 'review' && !day.reviewedIds.includes(item.aaId)) {
    day.reviewedIds.push(item.aaId);
    day.reviewCount += 1;
  }
  if (isCorrect) {
    if (item.kind === 'retry') {
      p.stage = Math.max(1, p.stage || 0);
    } else {
      p.stage = Math.min(5, (p.stage || 0) + 1);
    }
    p.dueAt = now + LEITNER_MINUTES[p.stage] * MINUTE_MS;
  } else {
    p.stage = Math.max(0, (p.stage || 0) - 1);
    p.dueAt = now + 10 * MINUTE_MS;
  }
}

function answerStudy(choiceIndex) {
  if (!studySession || studySession.phase !== 'quiz') return;
  const item = studySession.current;
  const q = studySession.question;
  if (!item || !q || choiceIndex < 0 || choiceIndex >= q.options.length) return;
  const isCorrect = choiceIndex === q.answer;
  const pBefore = getProgress(item.aaId);
  const wasFirst = !pBefore.firstAt;
  studySession.selected = choiceIndex;
  studySession.answered = true;
  studySession.phase = 'feedback';
  studySession.answeredCount += 1;
  if (isCorrect) studySession.correctCount += 1;
  if (item.kind === 'learn' && wasFirst) studySession.newCount += 1;
  recordAnswer(isCorrect);
  gradeDailyItem(item, q, isCorrect);
  if (!isCorrect) {
    addWrongRecord(q, choiceIndex, 'daily');
    if (!studySession.retriedAAs.has(item.aaId)) {
      studySession.queue.push({ kind: 'retry', aaId: item.aaId, introSeen: true });
      studySession.retriedAAs.add(item.aaId);
    }
  }
  saveState();
  playAnswerSound(isCorrect);
  renderApp();
  window.setTimeout(() => {
    const feedback = document.querySelector('.study-feedback');
    if (feedback && feedback.getBoundingClientRect().bottom > window.innerHeight) {
      feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, 60);
}

function advanceStudy() {
  if (!studySession) return;
  if (studySession.phase === 'intro') {
    studyGoToQuizPhase();
    return;
  }
  if (studySession.phase !== 'feedback') return;
  studySession.index += 1;
  prepareStudyCurrent();
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function studyFeedbackHtml(q, selected) {
  const isCorrect = selected === q.answer;
  const item = studySession.current;
  const futureRetry = studySession.queue.slice(studySession.index + 1).some(x => x.aaId === item.aaId);
  const isLast = studySession.index + 1 >= studySession.queue.length;
  return `
    <div class="feedback-box study-feedback ${isCorrect ? 'correct' : 'wrong'}" role="status">
      <div class="feedback-head">
        <span class="feedback-icon">${icon(isCorrect ? 'check' : 'x')}</span>
        <div><strong>${isCorrect ? '答对了，记忆又加深了一点。' : '差一点，先把易错点拎出来。'}</strong><p>${isCorrect ? '这次答对，下一次间隔复习会自动排到更晚。' : (futureRetry ? '已收进错题本，本组末尾还会再遇见它一次。' : '已收进错题本，稍后会再次安排复习。')}</p></div>
      </div>
      ${!isCorrect ? '<div class="answer-compare"><span class="your-answer"><small>你选了</small>' + optionRichLabel(q, selected) + '</span><span class="arrow-sep">→</span><span class="correct-answer"><small>正确答案</small>' + optionRichLabel(q, q.answer) + '</span></div>' : ''}
      <div class="feedback-explain"><span>解析</span><p>${q.explanation}</p></div>
      <div class="feedback-actions">
        <button type="button" class="btn btn-primary" data-action="study-next">${isLast ? '完成本组，看总结' : (isCorrect ? '继续下一张' : '继续，稍后再战')} ${icon('arrowRight')}</button>
        <span class="key-hint"><kbd>Enter</kbd> 继续</span>
      </div>
    </div>
  `;
}

function studyShellHtml() {
  if (!studySession) return '';
  if (studySession.phase === 'done') return studyDoneHtml(studySession);
  const item = studySession.current;
  const aa = AA_BY_ID[item.aaId];
  const total = studySession.queue.length;
  const current = Math.min(studySession.index + 1, total);
  const progress = Math.round((studySession.index / Math.max(1, total)) * 100);
  const header = `
    <header class="focus-bar">
      <button type="button" class="icon-btn focus-back" data-action="attempt-exit" aria-label="退出今日背记">${icon('arrowLeft')}</button>
      <div class="focus-brand"><span class="brand-mark small"><span>Aa</span></span><strong>氨酸斩</strong><span class="focus-divider"></span><span>今日背记</span></div>
      <div class="focus-progress" aria-label="本组进度 ${current} / ${total}">
        <div class="focus-progress-meta"><span>${studySession.phase === 'intro' ? '初识' : item.kind === 'review' ? '到期复习' : item.kind === 'retry' ? '趁热再练' : '新词检验'}</span><strong>${current} / ${total}</strong></div>
        <div class="progress-track"><span style="width:${progress}%"></span></div>
      </div>
      <button type="button" class="exit-link" data-action="attempt-exit">退出</button>
    </header>
  `;
  if (studySession.phase === 'intro') {
    const c = CATEGORIES[aa.category];
    return `
      <div class="focus-page study-focus">
        ${header}
        <main class="study-stage">
          <section class="intro-card" style="--cat:${c.color};--cat-soft:${c.soft};--cat-ink:${c.ink}">
            <div class="intro-visual">
              <div class="intro-visual-top"><span class="tag-pill">新词 · ${c.short}</span><span class="intro-step">01 / 认侧链</span></div>
              <div class="intro-mol">
                ${structureImage(aa, aa.name + '的结构示意图')}
              </div>
              <div class="intro-names">
                <h1>${aa.name}</h1>
                <p>${aa.english}</p>
                <div class="intro-codes"><span><small>三字母</small><b>${aa.three}</b></span><span><small>单字母</small><b>${aa.one}</b></span></div>
              </div>
            </div>
            <div class="intro-copy">
              <p class="eyebrow">FIRST LOOK · 先看 R 基团</p>
              <h2>${aa.oneLiner}</h2>
              <p class="intro-cue">${aa.structureCue}</p>
              <div class="intro-facts">
                <div><span>R 基团 · 记忆重点</span><b>${aa.sideChain}</b></div>
                <div><span>侧链名称</span><b>${aa.sideName}</b></div>
                <div><span>四类归属</span><b>${c.label}</b></div>
                <div><span>等电点 pI</span><b>${aa.pI == null ? '未列' : '≈ ' + Number(aa.pI).toFixed(2)}</b></div>
              </div>
              <div class="intro-hook">${icon('spark')}<p><span>记忆钩子</span>${aa.memory}</p></div>
              <div class="intro-actions">
                <button type="button" class="btn btn-primary btn-lg" data-action="study-intro-next">我记住了，检验一下 ${icon('arrowRight')}</button>
                <span class="key-hint"><kbd>Enter</kbd> 继续</span>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;
  }
  const q = studySession.question;
  const answered = studySession.phase === 'feedback';
  const options = optionsHtml(q, studySession.selected, answered, 'study-answer');
  return `
    <div class="focus-page study-focus">
      ${header}
      <main class="study-stage">
        <article class="question-card study-question ${q.visual ? 'has-visual' : ''}">
          <div class="question-top">
            <span class="tag-pill">${q.tag}</span>
            <span class="question-index">${item.kind === 'learn' ? '新词检验' : item.kind === 'retry' ? '趁热再练' : '到期复习'} · ${aa.one} / ${aa.three}</span>
          </div>
          ${q.visual ? '<div class="question-visual">' + structureImage(q.visual, '待识别的氨基酸结构式') + '</div>' : ''}
          <h1 class="question-prompt">${q.prompt}</h1>
          ${options}
          ${answered ? studyFeedbackHtml(q, studySession.selected) : `<div class="question-footer"><span class="key-hint"><kbd>1</kbd>–<kbd>4</kbd> 选择答案</span><span class="question-foot-note">${q.tag.includes('结构') ? '看清侧链，再落笔。' : q.tag.includes('pI') ? '先判断该取哪几个 pKa。' : (item.kind === 'review' ? '先自己回忆，再看选项。' : '先回忆，再作答。')}</span></div>`}
        </article>
      </main>
    </div>
  `;
}

function studyDoneHtml(session) {
  const accuracy = session.answeredCount ? Math.round((session.correctCount / session.answeredCount) * 100) : 100;
  const plan = planForToday();
  const remaining = plan.unlearned.length;
  const elapsed = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
  return `
    <div class="focus-page study-focus">
      <header class="focus-bar">
        <button type="button" class="icon-btn focus-back" data-nav="home" aria-label="回到学习主页">${icon('arrowLeft')}</button>
        <div class="focus-brand"><span class="brand-mark small"><span>Aa</span></span><strong>氨酸斩</strong><span class="focus-divider"></span><span>今日总结</span></div>
        <div class="focus-progress"><div class="progress-track"><span style="width:100%"></span></div></div>
        <button type="button" class="exit-link" data-nav="home">回首页</button>
      </header>
      <main class="study-stage">
        <section class="finish-card">
          <div class="finish-burst" aria-hidden="true"><span>✦</span><i></i><i></i><i></i><span>✦</span></div>
          <div class="finish-check">${icon('check')}</div>
          <p class="eyebrow">SESSION COMPLETE · 本组完成</p>
          <h1>${session.newCount > 0 ? '今天的记忆，又长了一点。' : '复习完成，记忆更牢了。'}</h1>
          <p class="finish-lead">${session.newCount > 0 ? '新认识 ' + session.newCount + ' 位“氨友”，答错的还会再见。下一次复习，已经替你排进日程。' : '把到期的记忆重新提取了一遍，下一次间隔已经自动顺延。'}</p>
          <div class="finish-stats">
            <div><span>新学</span><strong>${session.newCount}<small> 个</small></strong></div>
            <div><span>答对</span><strong>${session.correctCount}<small> / ${session.answeredCount} 次</small></strong></div>
            <div><span>正确率</span><strong>${accuracy}<small>%</small></strong></div>
            <div><span>用时</span><strong>${formatDurationCN(elapsed).replace(' ', '')}</strong></div>
          </div>
          <div class="finish-next">
            ${remaining > 0 ? '<button type="button" class="btn btn-primary" data-action="study-extra">继续加学 ' + Math.min(8, remaining) + ' 个 ' + icon('arrowRight') + '</button>' : ''}
            <button type="button" class="btn ${remaining > 0 ? 'btn-soft' : 'btn-primary'}" data-nav="home">回到首页</button>
            <button type="button" class="btn btn-ghost" data-nav="quiz">去测验 ${icon('arrowRight')}</button>
          </div>
          <p class="finish-footnote">${icon('info')} 想调整每天的新词量？到左下方的“学习设置”里改。明日复习会按间隔自动出现。</p>
        </section>
      </main>
    </div>
  `;
}

function optionsHtml(q, selected, answered, actionName) {
  const letters = ['A', 'B', 'C', 'D'];
  const structureMode = q.options.some(opt => opt.structureId);
  return '<div class="options-grid ' + (structureMode ? 'is-structures' : '') + '">' + q.options.map((opt, i) => {
    let cls = '';
    if (answered) {
      if (i === q.answer) cls = 'is-correct';
      else if (i === selected) cls = 'is-wrong';
      else cls = 'is-muted';
    }
    let aria = '选项 ' + letters[i] + '：' + optionLabel(q, i);
    if (structureMode) aria = '选项 ' + letters[i] + ' 的结构式';
    const body = opt.structureId
      ? '<span class="option-struct">' + structureImage(opt.structureId, '化学结构式选项', 'option-molecule') + '</span>'
      : '<span class="option-text">' + escapeHtml(opt.text != null ? opt.text : String(opt)) + '</span>';
    const mark = answered && (i === q.answer || i === selected)
      ? '<span class="option-mark">' + icon(i === q.answer ? 'check' : 'x') + '</span>'
      : '';
    return '<button type="button" class="option ' + cls + '" data-action="' + actionName + '" data-index="' + i + '"' + (answered ? ' disabled' : '') + ' aria-label="' + escapeHtml(aria) + '">' +
      '<span class="option-key">' + letters[i] + '</span>' + body + mark + '</button>';
  }).join('') + '</div>';
}

/* --------------------------------------------------------------------------
   专项测验：抽题、计时、判分、错题回看
   -------------------------------------------------------------------------- */

function variedSample(pool, count) {
  const groups = new Map();
  pool.forEach(q => {
    if (!groups.has(q.tag)) groups.set(q.tag, []);
    groups.get(q.tag).push(q);
  });
  const bags = shuffleInPlace(Array.from(groups.values()).map(list => shuffleInPlace(list.slice())));
  const picked = [];
  while (picked.length < count && bags.some(b => b.length)) {
    const live = bags.filter(b => b.length);
    for (let i = live.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [live[i], live[j]] = [live[j], live[i]];
    }
    for (const bag of live) {
      if (picked.length >= count) break;
      picked.push(bag.pop());
    }
  }
  return picked;
}

function buildDeckQueue(deckId, count) {
  if (deckId === 'codes' || deckId === 'structures') {
    const chosenAAs = sample(AMINO_ACIDS, Math.min(count, AMINO_ACIDS.length));
    const codeTags = Array.from(new Set(QUESTION_BANK.filter(q => q.deck === 'codes').map(q => q.tag)));
    const picked = chosenAAs.map((aa, index) => {
      let candidates = QUESTION_BANK.filter(q => q.deck === deckId && q.aaIds.includes(aa.id));
      if (deckId === 'codes') {
        const tag = codeTags[Math.floor(Math.random() * codeTags.length)];
        candidates = candidates.filter(q => q.tag === tag);
      } else {
        const wantNameToStructure = index % 2 === 1;
        candidates = candidates.filter(q => wantNameToStructure ? q.tag === '看名字 → 挑结构' : q.tag === '看结构 → 认氨基酸');
      }
      return candidates[Math.floor(Math.random() * candidates.length)];
    }).filter(Boolean);
    return shuffleInPlace(picked).slice(0, count);
  }
  if (deckId === 'mixed') {
    const mix = [
      ...buildDeckQueue('codes', 6),
      ...buildDeckQueue('structures', 4),
      ...buildDeckQueue('properties', 4),
      ...buildDeckQueue('reactions', 4),
      ...buildDeckQueue('extras', 2)
    ];
    return shuffleInPlace(mix).slice(0, 20);
  }
  return variedSample(questionsForDeck(deckId), count);
}

function startQuizFromDeck(deckId) {
  const deck = DECKS_BY_ID[deckId];
  if (!deck) return;
  const queue = buildDeckQueue(deckId, deck.count);
  quizSession = {
    origin: 'deck',
    deckId,
    title: deck.title,
    kicker: deck.kicker,
    queue,
    index: 0,
    correct: 0,
    answers: [],
    selected: null,
    answered: false,
    startedAt: Date.now(),
    endsAt: Date.now() + deck.seconds * 1000,
    seconds: deck.seconds,
    finished: false,
    timedOut: false,
    retrySpec: { type: 'deck', deckId }
  };
  navigate('quizPlay');
}

function startQuickQuiz() {
  const queue = shuffleInPlace([
    ...buildDeckQueue('codes', 3),
    ...buildDeckQueue('structures', 2),
    ...buildDeckQueue('properties', 3),
    ...buildDeckQueue('reactions', 2)
  ]);
  quizSession = {
    origin: 'deck',
    deckId: 'quick',
    title: '随机快测',
    kicker: 'QUICK CHECK',
    queue,
    index: 0,
    correct: 0,
    answers: [],
    selected: null,
    answered: false,
    startedAt: Date.now(),
    endsAt: Date.now() + 210 * 1000,
    seconds: 210,
    finished: false,
    timedOut: false,
    retrySpec: { type: 'quick' }
  };
  navigate('quizPlay');
}

function startWrongPractice(onlyQuestionIds = null) {
  let records = activeWrongRecords();
  if (Array.isArray(onlyQuestionIds)) {
    const wanted = new Set(onlyQuestionIds);
    records = records.filter(r => wanted.has(r.questionId));
  }
  const qs = sample(records.map(r => QUESTION_BY_ID[r.questionId]).filter(Boolean), 30);
  if (!qs.length) {
    showToast('当前没有待订正的错题，先去练一组吧。', 'info');
    return;
  }
  quizSession = {
    origin: 'wrongbook',
    deckId: null,
    title: qs.length === 1 ? '错题重做' : '错题重练',
    kicker: 'ERROR LOG',
    queue: qs,
    index: 0,
    correct: 0,
    answers: [],
    selected: null,
    answered: false,
    startedAt: Date.now(),
    endsAt: Date.now() + Math.max(120, qs.length * 35) * 1000,
    seconds: Math.max(120, qs.length * 35),
    finished: false,
    timedOut: false,
    retrySpec: { type: 'wrongbook' }
  };
  navigate('quizPlay');
}

function startSinglePractice(aaId) {
  const aa = AA_BY_ID[aaId];
  if (!aa) return;
  const pool = QUESTION_BANK.filter(q => q.aaIds.includes(aaId));
  const qs = variedSample(pool, Math.min(6, pool.length));
  if (!qs.length) {
    showToast('这个知识点暂时没有可用的练习题。', 'info');
    return;
  }
  quizSession = {
    origin: 'single',
    deckId: null,
    title: '专练 · ' + aa.name,
    kicker: 'FOCUS DRILL',
    queue: qs,
    index: 0,
    correct: 0,
    answers: [],
    selected: null,
    answered: false,
    startedAt: Date.now(),
    endsAt: Date.now() + 180 * 1000,
    seconds: 180,
    finished: false,
    timedOut: false,
    retrySpec: { type: 'single', aaId }
  };
  navigate('quizPlay');
}

function retryCurrentQuiz() {
  if (!quizSession || !quizSession.retrySpec) return;
  const spec = quizSession.retrySpec;
  if (spec.type === 'deck') {
    if (spec.deckId === 'quick') startQuickQuiz();
    else startQuizFromDeck(spec.deckId);
  } else if (spec.type === 'single') {
    startSinglePractice(spec.aaId);
  } else if (spec.type === 'wrongbook') {
    if (activeWrongRecords().length) startWrongPractice();
    else {
      showToast('错题已经全部订正，去挑战一组新测验吧。', 'success');
      navigate('quiz');
    }
  }
}

function ensureQuizTimer() {
  if (!quizSession || quizSession.finished) {
    stopQuizTimer();
    return;
  }
  if (quizTimer) return;
  quizTimer = window.setInterval(tickQuizTimer, 250);
  tickQuizTimer();
}

function stopQuizTimer() {
  if (quizTimer) {
    clearInterval(quizTimer);
    quizTimer = null;
  }
}

function tickQuizTimer() {
  if (!quizSession || quizSession.finished) {
    stopQuizTimer();
    return;
  }
  const remain = Math.max(0, Math.ceil((quizSession.endsAt - Date.now()) / 1000));
  const timerEl = document.getElementById('quizTimer');
  if (timerEl) {
    const textEl = timerEl.querySelector('.timer-text');
    if (textEl) textEl.textContent = formatMMSS(remain);
    timerEl.classList.toggle('low', remain <= 30);
    timerEl.setAttribute('aria-label', '剩余时间 ' + formatMMSS(remain));
  }
  const bar = document.getElementById('quizTimeFill');
  if (bar) bar.style.width = percent(remain, quizSession.seconds) + '%';
  if (remain <= 0) finishQuiz(true);
}

function quizPlainPrompt(q) {
  return String(q.prompt).replace(/<[^>]*>/g, '');
}

function finishQuiz(timedOut = false) {
  if (!quizSession || quizSession.finished) return;
  const s = quizSession;
  s.finished = true;
  s.timedOut = Boolean(timedOut);
  s.finishedAt = Date.now();
  stopQuizTimer();
  const total = s.queue.length;
  const elapsed = Math.min(s.seconds, Math.max(1, Math.round((s.finishedAt - s.startedAt) / 1000)));
  s.elapsed = elapsed;
  s.accuracy = percent(s.correct, total);
  state.exams.unshift({
    date: s.finishedAt,
    deckId: s.deckId || null,
    origin: s.origin,
    title: s.title,
    correct: s.correct,
    total,
    accuracy: s.accuracy,
    seconds: elapsed
  });
  if (state.exams.length > 40) state.exams.length = 40;
  saveState();
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function answerQuiz(choiceIndex) {
  if (!quizSession || quizSession.finished || quizSession.answered) return;
  const s = quizSession;
  const q = s.queue[s.index];
  if (!q || choiceIndex < 0 || choiceIndex >= q.options.length) return;
  const isCorrect = choiceIndex === q.answer;
  s.selected = choiceIndex;
  s.answered = true;
  s.correct += isCorrect ? 1 : 0;
  s.answers.push({ qid: q.id, choice: choiceIndex, correct: isCorrect });
  recordAnswer(isCorrect);
  if (isCorrect) {
    if (state.wrongBook[q.id] && !state.wrongBook[q.id].resolved) resolveWrongRecord(q.id);
  } else {
    addWrongRecord(q, choiceIndex, s.origin);
  }
  saveState();
  playAnswerSound(isCorrect);
  renderApp();
  window.setTimeout(() => {
    const feedback = document.querySelector('.quiz-feedback');
    if (feedback && feedback.getBoundingClientRect().bottom > window.innerHeight) {
      feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, 60);
}

function nextQuizQuestion() {
  if (!quizSession || quizSession.finished || !quizSession.answered) return;
  const s = quizSession;
  if (s.index + 1 >= s.queue.length) {
    finishQuiz(false);
    return;
  }
  s.index += 1;
  s.answered = false;
  s.selected = null;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function quizHubHtml() {
  const activeWrong = activeWrongRecords().length;
  const decks = DECKS.map(d => `
    <button type="button" class="deck-card theme-${d.theme} ${d.size === 'wide' ? 'wide' : ''}" data-action="start-deck-quiz" data-deck="${d.id}">
      <span class="deck-top"><span class="deck-number">${d.number}</span><span class="deck-icon">${icon(d.icon)}</span></span>
      <span class="deck-copy">
        <span class="deck-kicker">${d.kicker}</span>
        <strong class="deck-title">${d.title}</strong>
        <span class="deck-desc">${d.desc}</span>
      </span>
      <span class="deck-foot">
        <span class="deck-meta">${icon('clock')}${d.count} 题 · ${formatDurationCN(d.seconds)}</span>
        <span class="deck-go">开始 ${icon('arrowRight')}</span>
      </span>
      <span class="deck-watermark" aria-hidden="true">${d.id === 'mixed' ? '20' : d.number}</span>
    </button>
  `).join('');
  const history = state.exams.length
    ? state.exams.slice(0, 5).map(e => `
        <div class="exam-row">
          <span class="exam-row-icon">${icon(e.origin === 'wrongbook' ? 'refresh' : e.origin === 'single' ? 'target' : 'quiz')}</span>
          <div class="exam-row-main"><strong>${e.title || '专项测验'}</strong><span>${formatShortDate(e.date)} · ${formatDurationCN(e.seconds)}</span></div>
          <div class="exam-row-score"><strong>${e.correct}<small> / ${e.total}</small></strong><span>${e.accuracy}%</span></div>
        </div>
      `).join('')
    : '<div class="empty-strip">' + icon('quiz') + '<div><strong>还没有测验记录</strong><p>选一个专场，答完会在这里留下成绩。</p></div></div>';
  return `
    <div class="page quiz-page">
      <header class="page-head quiz-head">
        <div class="page-head-copy">
          <p class="eyebrow">TEST CENTER · 专项测验</p>
          <h1 class="display-title">把“眼熟”，变成<em>“答得对”。</em></h1>
          <p class="page-lead">教材主线按考点切块练，另设「拓展加餐」只收较常考的延伸；或者来一场混合模拟。每题都有解析，答错自动收进错题本。</p>
        </div>
        <div class="quiz-head-badge" aria-hidden="true"><strong>${QUESTION_BANK.length}</strong><span>道题<br>都有解析</span><i>✦</i></div>
      </header>

      ${activeWrong > 0 ? '<div class="quiz-ribbon"><span>' + icon('wrong') + '错题本里还有 <strong>' + activeWrong + '</strong> 道待订正</span><button type="button" class="text-link" data-nav="wrong">去处理 ' + icon('arrowRight') + '</button></div>' : ''}

      <div class="deck-grid">${decks}</div>

      <section class="exam-history panel" aria-labelledby="examHistoryTitle">
        <div class="section-head">
          <div><p class="kicker">RECENT · 最近测验</p><h2 id="examHistoryTitle">看见每一次进步</h2></div>
          ${activeWrong > 0 ? '<button type="button" class="text-link" data-action="retry-wrong">重练全部错题 ' + icon('arrowRight') + '</button>' : ''}
        </div>
        <div class="exam-list">${history}</div>
      </section>
    </div>
  `;
}

function quizPlayShellHtml() {
  if (!quizSession) return '';
  if (quizSession.finished) return quizResultHtml();
  const s = quizSession;
  const q = s.queue[s.index];
  const total = s.queue.length;
  const remain = Math.max(0, Math.ceil((s.endsAt - Date.now()) / 1000));
  const progress = percent(s.index + (s.answered ? 0.5 : 0), total);
  return `
    <div class="focus-page quiz-focus">
      <header class="focus-bar quiz-focus-bar">
        <button type="button" class="icon-btn focus-back" data-action="attempt-exit" aria-label="退出测验">${icon('x')}</button>
        <div class="focus-brand"><span class="brand-mark small"><span>Aa</span></span><strong>氨酸斩</strong><span class="focus-divider"></span><span>${s.title}</span></div>
        <div class="quiz-timer ${remain <= 30 ? 'low' : ''}" id="quizTimer" role="timer" aria-label="剩余时间 ${formatMMSS(remain)}">${icon('clock')}<span class="timer-text">${formatMMSS(remain)}</span></div>
        <button type="button" class="exit-link" data-action="attempt-exit">退出</button>
      </header>
      <div class="quiz-progress-row">
        <span class="quiz-progress-count">第 <strong>${s.index + 1}</strong> / ${total} 题</span>
        <div class="progress-track quiz-progress-track"><span style="width:${progress}%"></span></div>
        <span class="quiz-progress-correct">已答对 <strong>${s.correct}</strong></span>
      </div>
      <main class="quiz-stage">
        <article class="question-card quiz-question ${q.visual ? 'has-visual' : ''}">
          <div class="question-top">
            <span class="tag-pill">${q.tag}</span>
            <span class="question-index">QUESTION ${pad2(s.index + 1)} / ${pad2(total)}</span>
          </div>
          ${q.visual ? '<div class="question-visual">' + structureImage(q.visual, '待识别的氨基酸结构式') + '</div>' : ''}
          <h1 class="question-prompt">${q.prompt}</h1>
          ${optionsHtml(q, s.selected, s.answered, 'answer-quiz')}
          ${s.answered ? quizFeedbackHtml(q, s) : '<div class="question-footer"><span class="key-hint"><kbd>1</kbd>–<kbd>4</kbd> 选择答案</span><span class="question-foot-note">先排除，再选择。</span></div>'}
        </article>
      </main>
    </div>
  `;
}

function quizFeedbackHtml(q, s) {
  const isCorrect = s.selected === q.answer;
  const isLast = s.index + 1 >= s.queue.length;
  return `
    <div class="feedback-box quiz-feedback ${isCorrect ? 'correct' : 'wrong'}" role="status">
      <div class="feedback-head">
        <span class="feedback-icon">${icon(isCorrect ? 'check' : 'x')}</span>
        <div><strong>${isCorrect ? '答对了。' : '这题先记下来。'}</strong><p>${isCorrect ? '保持这个手感，继续下一题。' : '已自动收入错题本，稍后可以集中重练。'}</p></div>
      </div>
      ${!isCorrect ? '<div class="answer-compare"><span class="your-answer"><small>你选了</small>' + optionRichLabel(q, s.selected) + '</span><span class="arrow-sep">→</span><span class="correct-answer"><small>正确答案</small>' + optionRichLabel(q, q.answer) + '</span></div>' : ''}
      <div class="feedback-explain"><span>解析</span><p>${q.explanation}</p></div>
      <div class="feedback-actions">
        <button type="button" class="btn btn-primary" data-action="next-question">${isLast ? '查看成绩' : '下一题'} ${icon('arrowRight')}</button>
        <span class="key-hint"><kbd>Enter</kbd> 继续</span>
      </div>
    </div>
  `;
}

function quizVerdict(pct) {
  if (pct >= 90) return { title: '稳得很有底气。', lead: '这一组几乎全对，说明你不仅眼熟，而且真的提取出来了。', cls: 'great' };
  if (pct >= 75) return { title: '手感已经在线。', lead: '大部分知识点已经站稳。把错题回看一遍，这一块就更扎实了。', cls: 'good' };
  if (pct >= 60) return { title: '底子在，细节再抠一抠。', lead: '错的题正是下一轮复习的优先项。回看解析，再重练一次。', cls: 'okay' };
  return { title: '正好，用这组题找到漏洞。', lead: '错题已经帮你标出了薄弱点。读一遍解析，再重练，它们会变熟。', cls: 'low' };
}

function quizResultHtml() {
  const s = quizSession;
  if (!s) return '';
  const total = s.queue.length;
  const unanswered = total - s.answers.length;
  const wrongAnswers = s.answers.map((a, idx) => ({ ...a, q: QUESTION_BY_ID[a.qid], order: idx })).filter(a => !a.correct && a.q).slice().reverse();
  const pct = s.accuracy != null ? s.accuracy : percent(s.correct, total);
  const verdict = quizVerdict(pct);
  const wrongHtml = wrongAnswers.map(a => `
    <article class="result-wrong-item">
      <div class="result-wrong-top"><span class="tag-pill">${a.q.tag}</span><span>错题回看</span></div>
      <p class="result-wrong-prompt">${a.q.prompt}</p>
      <p class="result-wrong-answer"><span>你的答案：${escapeHtml(optionLabel(a.q, a.choice))}</span><span>正确答案：${escapeHtml(optionLabel(a.q, a.q.answer))}</span></p>
      <p class="result-wrong-explain">${a.q.explanation}</p>
    </article>
  `).join('');
  return `
    <div class="focus-page result-focus">
      <header class="focus-bar">
        <button type="button" class="icon-btn focus-back" data-action="result-to-hub" aria-label="回到测验中心">${icon('arrowLeft')}</button>
        <div class="focus-brand"><span class="brand-mark small"><span>Aa</span></span><strong>氨酸斩</strong><span class="focus-divider"></span><span>测验结果</span></div>
        <div class="focus-progress"><div class="progress-track"><span style="width:100%"></span></div></div>
        <button type="button" class="exit-link" data-nav="quiz">回测验中心</button>
      </header>
      <main class="result-stage">
        <section class="result-card">
          <div class="result-summary">
            <div class="result-copy">
              <p class="eyebrow">${s.timedOut ? 'TIME IS UP · 时间到' : 'QUIZ COMPLETE · 测验完成'}</p>
              <h1>${verdict.title}</h1>
              <p>${s.timedOut ? '时间到啦，未作答的题目按未答对处理，不计入错题本。先看看这组的解析。' : verdict.lead}</p>
            </div>
            <div class="score-ring ${verdict.cls}" style="--score:${pct}" aria-label="得分 ${s.correct} / ${total}，正确率 ${pct}%">
              <div class="score-ring-inner"><strong>${s.correct}</strong><span>/ ${total}</span><small>答对</small></div>
            </div>
          </div>
          <div class="result-metrics">
            <div><span>正确率</span><strong>${pct}%</strong></div>
            <div><span>用时</span><strong>${formatMMSS(s.elapsed || Math.round((Date.now() - s.startedAt) / 1000))}</strong></div>
            <div><span>答错</span><strong>${wrongAnswers.length}</strong></div>
            <div><span>未作答</span><strong>${unanswered}</strong></div>
          </div>
          <div class="result-actions">
            <button type="button" class="btn btn-primary" data-action="retry-quiz">${icon('refresh')} 再练一组</button>
            <button type="button" class="btn btn-soft" data-nav="quiz">回到测验中心</button>
            ${wrongAnswers.length ? '<button type="button" class="btn btn-ghost" data-nav="wrong">看全部错题 ' + icon('arrowRight') + '</button>' : ''}
          </div>
          ${wrongAnswers.length ? '<section class="result-review"><div class="section-head"><div><p class="kicker">REVIEW · 错题回看</p><h2>错题已经收入错题本</h2></div><span class="result-review-count">' + wrongAnswers.length + ' 题</span></div>' + wrongHtml + '</section>' : '<div class="result-perfect">' + icon('spark') + '<p>' + (unanswered ? '这一组没有答错题。未作答的题目下次再来。' : '全部答对，今天的记忆状态很不错。') + '</p></div>'}
        </section>
      </main>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   错题本
   -------------------------------------------------------------------------- */

function wrongBookItemHtml(record, resolved = false) {
  const q = QUESTION_BY_ID[record.questionId];
  if (!q) return '';
  const lastChoice = typeof record.lastChoice === 'number' && q.options[record.lastChoice] ? record.lastChoice : null;
  return `
    <article class="wrong-item ${resolved ? 'resolved' : ''}">
      <div class="wrong-item-top">
        <span class="tag-pill">${q.tag}</span>
        <span class="wrong-count">${resolved ? '已订正' : '已错 ' + record.count + ' 次'}</span>
        <span class="wrong-date">${formatShortDate(record.lastAt)}</span>
      </div>
      <div class="wrong-item-body ${q.visual ? 'has-thumb' : ''}">
        ${q.visual ? '<div class="wrong-thumb">' + structureImage(q.visual, '题目结构式', 'wrong-molecule') + '</div>' : ''}
        <div class="wrong-item-copy">
          <p class="wrong-prompt">${q.prompt}</p>
          <div class="wrong-answer-line">
            ${resolved ? '' : '<span class="was-wrong"><small>你曾选</small>' + (lastChoice !== null ? optionRichLabel(q, lastChoice) : '—') + '</span>'}
            <span class="is-right"><small>正确答案</small>${optionRichLabel(q, q.answer)}</span>
          </div>
          <details class="wrong-explain">
            <summary>${icon('book')} 看解析</summary>
            <p>${q.explanation}</p>
          </details>
        </div>
      </div>
      <div class="wrong-item-actions">
        ${resolved ? '' : '<button type="button" class="btn btn-soft btn-sm" data-action="retry-one-wrong" data-qid="' + q.id + '">重做这题 ' + icon('arrowRight') + '</button>'}
        <button type="button" class="text-link muted" data-action="remove-wrong" data-qid="${q.id}">${resolved ? '从记录中移除' : '移出错题本'}</button>
      </div>
    </article>
  `;
}

function emptyWrongHtml(kind) {
  if (kind === 'resolved') {
    return '<div class="empty-state"><div class="empty-orb green">' + icon('check') + '</div><h3>还没有已订正的错题</h3><p>答对曾经错过的题，它就会自动移到这里。</p></div>';
  }
  const hasResolved = resolvedWrongRecords().length > 0;
  return '<div class="empty-state"><div class="empty-orb">' + icon('spark') + '</div><h3>' + (hasResolved ? '待订正错题清零了！' : '错题本还是空的') + '</h3><p>' + (hasResolved ? '已经订正过的题收在“已订正”里。想保持手感，再来一组新测验吧。' : '先去练一组小测。答错的题会自动来到这里，等你回来重做。') + '</p><div class="empty-actions"><button type="button" class="btn btn-primary" data-nav="quiz">去练一组 ' + icon('arrowRight') + '</button>' + (hasResolved ? '<button type="button" class="btn btn-soft" data-action="wrong-tab" data-tab="resolved">看已订正</button>' : '') + '</div></div>';
}

function wrongBookHtml() {
  const active = activeWrongRecords();
  const resolved = resolvedWrongRecords();
  const list = ui.wrongTab === 'resolved' ? resolved : active;
  const uniqueAA = new Set();
  [...active, ...resolved].forEach(record => {
    const q = QUESTION_BY_ID[record.questionId];
    if (!q) return;
    q.aaIds.forEach(id => { if (AA_BY_ID[id]) uniqueAA.add(id); });
  });
  return `
    <div class="page wrong-page">
      <header class="page-head">
        <div class="page-head-copy">
          <p class="eyebrow">ERROR LOG · 错题本</p>
          <h1 class="display-title">错题不是污点，<em>是下一次的得分点。</em></h1>
          <p class="page-lead">每次答错都会自动收进这里。重做并答对，就算“订正”；再来一次，直到它们不再难住你。</p>
        </div>
        <div class="wrong-head-stats">
          <div><strong>${active.length}</strong><span>道待订正</span></div>
          <i></i>
          <div><strong>${resolved.length}</strong><span>道已订正</span></div>
        </div>
      </header>

      <div class="wrong-toolbar">
        <div class="segmented-tabs" role="tablist" aria-label="错题状态">
          <button type="button" role="tab" aria-selected="${ui.wrongTab === 'active'}" class="seg-tab ${ui.wrongTab === 'active' ? 'active' : ''}" data-action="wrong-tab" data-tab="active">待订正 <span>${active.length}</span></button>
          <button type="button" role="tab" aria-selected="${ui.wrongTab === 'resolved'}" class="seg-tab ${ui.wrongTab === 'resolved' ? 'active' : ''}" data-action="wrong-tab" data-tab="resolved">已订正 <span>${resolved.length}</span></button>
        </div>
        <button type="button" class="btn btn-primary" data-action="retry-wrong" ${active.length ? '' : 'disabled'}>${icon('refresh')} 重练全部错题 ${active.length ? '(' + active.length + ')' : ''}</button>
      </div>

      ${uniqueAA.size > 0 ? '<p class="wrong-meta">' + icon('info') + '累计涉及 <strong>' + uniqueAA.size + '</strong> 种氨基酸 / 知识点。已订正的题仍会保留，方便回头翻看。</p>' : ''}

      <div class="wrong-list">
        ${list.length ? list.map(record => wrongBookItemHtml(record, ui.wrongTab === 'resolved')).join('') : emptyWrongHtml(ui.wrongTab)}
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   学习统计
   -------------------------------------------------------------------------- */

function fourteenDays() {
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = shiftedDate(-i);
    const key = dateKey(d);
    const data = state.daily[key] || { answers: 0, correct: 0, newIds: [], reviewCount: 0 };
    days.push({ date: d, key, answers: data.answers || 0, correct: data.correct || 0, newCount: (data.newIds || []).length, reviewCount: data.reviewCount || 0 });
  }
  return days;
}

function weakPointsData() {
  const counts = {};
  activeWrongRecords().forEach(record => {
    const q = QUESTION_BY_ID[record.questionId];
    if (!q) return;
    q.aaIds.forEach(id => { if (AA_BY_ID[id]) counts[id] = (counts[id] || 0) + 1; });
  });
  return Object.entries(counts).map(([id, count]) => ({ aa: AA_BY_ID[id], count })).sort((a, b) => b.count - a.count);
}

function statsHtml() {
  const s = summaryStats();
  const days = fourteenDays();
  const totalRecent = days.reduce((sum, d) => sum + d.answers, 0);
  const activeDays = days.filter(d => d.answers > 0).length;
  const maxAnswers = Math.max(1, ...days.map(d => d.answers));
  const cats = categoryStats();
  const weak = weakPointsData().slice(0, 4);
  const total = AMINO_ACIDS.length;
  const masteredDeg = (s.mastered / total) * 360;
  const learningDeg = (s.learning / total) * 360;
  const donut = 'conic-gradient(#1E7C64 0deg ' + masteredDeg + 'deg, #E8B94C ' + masteredDeg + 'deg ' + (masteredDeg + learningDeg) + 'deg, #E8DFD0 ' + (masteredDeg + learningDeg) + 'deg 360deg)';
  const weakest = weak.length
    ? weak.map((w, index) => `
        <button type="button" class="weak-row" data-action="open-aa" data-id="${w.aa.id}">
          <span class="weak-rank">${index + 1}</span>
          <span class="weak-code" style="--cat:${CATEGORIES[w.aa.category].color};--cat-soft:${CATEGORIES[w.aa.category].soft};--cat-ink:${CATEGORIES[w.aa.category].ink}">${w.aa.one}</span>
          <span class="weak-copy"><strong>${w.aa.name}</strong><small>${w.aa.three} · ${CATEGORIES[w.aa.category].short}</small></span>
          <span class="weak-count">${w.count} 道错题</span>
          ${icon('chevronRight')}
        </button>
      `).join('')
    : '<div class="empty-strip small">' + icon('spark') + '<div><strong>暂时没有薄弱项记录</strong><p>做几组测验后，这里会按错题标出需要优先回看的氨基酸。</p></div></div>';
  const exams = state.exams.length
    ? state.exams.slice(0, 4).map(e => `
        <div class="exam-row">
          <span class="exam-row-icon">${icon(e.origin === 'wrongbook' ? 'refresh' : e.origin === 'single' ? 'target' : 'quiz')}</span>
          <div class="exam-row-main"><strong>${e.title || '专项测验'}</strong><span>${formatShortDate(e.date)} · ${formatDurationCN(e.seconds)}</span></div>
          <div class="exam-row-score"><strong>${e.correct}<small> / ${e.total}</small></strong><span>${e.accuracy}%</span></div>
        </div>
      `).join('')
    : '<div class="empty-strip small">' + icon('quiz') + '<div><strong>还没有测验记录</strong><p>去测验中心选一个专场，结果会自动记在这里。</p></div></div>';
  const activityBars = days.map(d => {
    const height = d.answers > 0 ? Math.max(8, Math.round((d.answers / maxAnswers) * 100)) : 0;
    const isToday = d.key === dateKey();
    const weekday = ['日', '一', '二', '三', '四', '五', '六'][d.date.getDay()];
    return `<div class="activity-col ${isToday ? 'today' : ''}" title="${d.date.getMonth() + 1}月${d.date.getDate()}日 · 答 ${d.answers} 题，答对 ${d.correct} 题">
      <span class="activity-value">${d.answers || ''}</span>
      <div class="activity-bar-wrap"><i class="activity-bar" style="height:${height}%"></i></div>
      <span class="activity-day">${d.date.getDate()}</span><span class="activity-week">${weekday}</span>
    </div>`;
  }).join('');
  const categoryRows = cats.map(c => {
    const m = Math.round((c.mastered / c.count) * 100);
    const l = Math.round(((c.lit - c.mastered) / c.count) * 100);
    return `<div class="cat-progress-row" style="--cat:${c.cat.color};--cat-ink:${c.cat.ink}">
      <div class="cat-progress-head"><span class="cat-progress-name"><i></i>${c.cat.label}</span><span>${c.mastered} 已掌握 · ${c.lit}/${c.count} 已点亮</span></div>
      <div class="stacked-bar"><span class="mastered" style="width:${m}%"></span><span class="learning" style="width:${l}%"></span></div>
    </div>`;
  }).join('');
  return `
    <div class="page stats-page">
      <header class="page-head">
        <div class="page-head-copy">
          <p class="eyebrow">INSIGHTS · 学习统计</p>
          <h1 class="display-title">看见进步，<em>也看见下一步。</em></h1>
          <p class="page-lead">不用和别人比。看看已经点亮了多少、哪一类最稳、哪一块还值得再看一眼。</p>
        </div>
        <div class="stats-head-badge" aria-hidden="true"><strong>${s.streak}</strong><span>天连续<br>学习中</span><i>${icon('flame')}</i></div>
      </header>

      <div class="stats-grid stats-grid-large" aria-label="学习数据总览">
        <article class="stat-card"><span class="stat-icon tint-green">${icon('leaf')}</span><div class="stat-copy"><span class="stat-label">已点亮</span><span class="stat-value">${s.started}<small> / 22</small></span></div><span class="stat-note">${s.mastered} 种已掌握</span></article>
        <article class="stat-card"><span class="stat-icon tint-coral">${icon('flame')}</span><div class="stat-copy"><span class="stat-label">连续学习</span><span class="stat-value">${s.streak}<small> 天</small></span></div><span class="stat-note">最长 ${s.longest} 天</span></article>
        <article class="stat-card"><span class="stat-icon tint-blue">${icon('target')}</span><div class="stat-copy"><span class="stat-label">累计正确率</span><span class="stat-value">${s.accuracy === null ? '—' : s.accuracy + '<small>%</small>'}</span></div><span class="stat-note">答对 ${s.correct} / ${s.answered} 题</span></article>
        <article class="stat-card"><span class="stat-icon tint-yellow">${icon('bolt')}</span><div class="stat-copy"><span class="stat-label">累计答题</span><span class="stat-value">${s.answered}<small> 题</small></span></div><span class="stat-note">错题本 ${activeWrongRecords().length} 道待订正</span></article>
      </div>

      <div class="stats-two-col">
        <section class="panel mastery-panel" aria-labelledby="masteryTitle">
          <div class="section-head"><div><p class="kicker">MASTERY · 掌握分布</p><h2 id="masteryTitle">22 张卡，点亮了多少？</h2></div></div>
          <div class="mastery-body">
            <div class="mastery-donut" style="background:${donut}" role="img" aria-label="已掌握 ${s.mastered} 种，学习中 ${s.learning} 种，未学习 ${s.untouched} 种"><div class="donut-hole"><strong>${s.mastered}<small>/22</small></strong><span>已掌握</span></div></div>
            <div class="mastery-legend">
              <div><i style="background:#1E7C64"></i><span>已掌握</span><strong>${s.mastered}</strong><small>完成间隔复习</small></div>
              <div><i style="background:#E8B94C"></i><span>学习中</span><strong>${s.learning}</strong><small>已点亮，正在巩固</small></div>
              <div><i style="background:#E8DFD0"></i><span>未学习</span><strong>${s.untouched}</strong><small>还在等你翻牌</small></div>
            </div>
          </div>
        </section>
        <section class="panel category-progress-panel" aria-labelledby="categoryProgressTitle">
          <div class="section-head"><div><p class="kicker">BY CATEGORY · 分类进度</p><h2 id="categoryProgressTitle">四类氨基酸的进度条</h2></div></div>
          <div class="cat-progress-list">${categoryRows}</div>
          <p class="chart-note"><i style="background:#1E7C64"></i>深色＝已掌握 <i style="background:#E8B94C"></i>浅色＝学习中</p>
        </section>
      </div>

      <section class="panel activity-panel" aria-labelledby="activityTitle">
        <div class="section-head"><div><p class="kicker">RHYTHM · 学习节奏</p><h2 id="activityTitle">近 14 天的答题节奏</h2></div><span class="activity-summary">答了 <strong>${totalRecent}</strong> 题 · 学习 <strong>${activeDays}</strong> 天</span></div>
        <div class="activity-chart" role="img" aria-label="近14天每日答题数量柱状图">${activityBars}</div>
        <p class="chart-note">${icon('info')}柱高代表当天答对＋答错的题目总数；错题重做也计入答题量。</p>
      </section>

      <div class="stats-two-col">
        <section class="panel weak-panel" aria-labelledby="weakTitle">
          <div class="section-head"><div><p class="kicker">FOCUS NEXT · 优先回看</p><h2 id="weakTitle">错题指向的薄弱点</h2></div>${weak.length ? '<button type="button" class="text-link" data-nav="wrong">全部错题 ' + icon('arrowRight') + '</button>' : ''}</div>
          <div class="weak-list">${weakest}</div>
        </section>
        <section class="panel recent-panel" aria-labelledby="recentStatsTitle">
          <div class="section-head"><div><p class="kicker">RECENT · 最近测验</p><h2 id="recentStatsTitle">最近 4 次成绩</h2></div>${state.exams.length ? '<button type="button" class="text-link" data-nav="quiz">去测验 ' + icon('arrowRight') + '</button>' : ''}</div>
          <div class="exam-list">${exams}</div>
        </section>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   弹窗：设置、退出确认、背景层
   -------------------------------------------------------------------------- */

let lastFocusedBeforeConfirm = null;

function settingsHtml() {
  const goals = [
    { value: 6, title: '轻松一点', desc: '每天 6 个' },
    { value: 8, title: '标准节奏', desc: '每天 8 个' },
    { value: 11, title: '冲刺模式', desc: '每天 11 个' },
    { value: 22, title: '一天通关', desc: '一次学完 22 个' }
  ];
  return `
    <section class="modal-card settings-modal" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
      <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭学习设置" data-autofocus>${icon('x')}</button>
      <div class="settings-head">
        <p class="kicker">PREFERENCES · 学习设置</p>
        <h2 id="settingsTitle">把节奏调成适合你的样子。</h2>
        <p>不用赶。每天新学量的调整只影响之后的新词安排，已经点亮的进度不会丢。</p>
      </div>
      <div class="settings-body">
        <section class="settings-section">
          <div class="settings-label"><h3>每日新学量</h3><p>复习任务会自动追加在当天计划里，不占新学名额。</p></div>
          <div class="goal-options" role="group" aria-label="选择每日新学量">
            ${goals.map(g => `<button type="button" class="goal-option ${state.settings.dailyGoal === g.value ? 'active' : ''}" data-action="set-goal" data-value="${g.value}" aria-pressed="${state.settings.dailyGoal === g.value}"><strong>${g.value}</strong><span>${g.title}</span><small>${g.desc}</small></button>`).join('')}
          </div>
        </section>

        <div class="setting-row">
          <div><strong>答题音效</strong><p>答对、答错时播放一小段轻提示音。</p></div>
          <button type="button" class="switch ${state.settings.sound ? 'on' : ''}" role="switch" aria-checked="${state.settings.sound}" aria-label="答题音效" data-action="toggle-sound"><span></span></button>
        </div>

        <section class="shortcut-section">
          <h3>键盘快捷键</h3>
          <div class="shortcut-grid">
            <div><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd><span>选择答案</span></div>
            <div><kbd>Enter</kbd><span>初识 / 反馈后继续</span></div>
            <div><kbd>Esc</kbd><span>关闭弹窗 / 请求退出</span></div>
            <div><kbd>/</kbd><span>在图鉴中聚焦搜索</span></div>
          </div>
        </section>

        <section class="data-section">
          <div><h3>学习记录</h3><p>进度只保存在当前浏览器，不会上传服务器。换设备之前可以先导出一份 JSON 备份。</p></div>
          <div class="data-actions">
            <button type="button" class="btn btn-soft btn-sm" data-action="export-data">${icon('book')} 导出学习记录</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-action="reset-progress">重置全部进度</button>
          </div>
        </section>
        <p class="settings-footnote">${icon('info')} 间隔复习节奏：答对后按 1 天 → 3 天 → 7 天 → 15 天 → 30 天逐步拉长；答错会缩短间隔，并在本组末尾再练一次。</p>
      </div>
    </section>
  `;
}

function confirmHtml() {
  const c = confirmBox;
  if (!c) return '';
  const danger = c.tone === 'danger';
  return `
    <div class="overlay overlay-confirm" data-action="overlay-backdrop">
      <section class="modal-card confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirmTitle" aria-describedby="confirmBody">
        <div class="confirm-icon ${danger ? 'danger' : ''}">${icon(danger ? 'refresh' : 'info')}</div>
        <h2 id="confirmTitle">${c.title}</h2>
        <p id="confirmBody">${c.body}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-soft" data-action="confirm-no" data-autofocus>${c.cancelLabel || '再想想'}</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-yes">${c.confirmLabel || '确定'}</button>
        </div>
      </section>
    </div>
  `;
}

function renderOverlay() {
  const root = document.getElementById('overlay-root');
  if (!root) return;
  let html = '';
  if (modal) {
    const inner = modal.type === 'dossier' && AA_BY_ID[modal.id] ? dossierHtml(AA_BY_ID[modal.id]) : settingsHtml();
    html += '<div class="overlay overlay-base" data-action="overlay-backdrop">' + inner + '</div>';
  }
  if (confirmBox) html += confirmHtml();
  root.innerHTML = html;
  const isOpen = Boolean(modal || confirmBox);
  document.body.classList.toggle('modal-open', isOpen);
  if (isOpen) {
    const auto = root.querySelector('.overlay-confirm [data-autofocus]') || root.querySelector('[data-autofocus]');
    if (auto) window.setTimeout(() => { if (auto.isConnected) auto.focus({ preventScroll: true }); }, 20);
  }
}

function openDossier(id) {
  if (!AA_BY_ID[id]) return;
  lastFocusedBeforeModal = document.activeElement;
  modal = { type: 'dossier', id };
  confirmBox = null;
  renderOverlay();
}

function openSettings() {
  lastFocusedBeforeModal = document.activeElement;
  modal = { type: 'settings' };
  confirmBox = null;
  renderOverlay();
}

function closeModal() {
  if (!modal) return;
  modal = null;
  confirmBox = null;
  renderOverlay();
  if (lastFocusedBeforeModal && lastFocusedBeforeModal.isConnected) {
    lastFocusedBeforeModal.focus({ preventScroll: true });
  }
}

function openConfirm(config) {
  lastFocusedBeforeConfirm = document.activeElement;
  confirmBox = config;
  renderOverlay();
}

function closeConfirm() {
  if (!confirmBox) return;
  confirmBox = null;
  renderOverlay();
  if (lastFocusedBeforeConfirm && lastFocusedBeforeConfirm.isConnected) {
    lastFocusedBeforeConfirm.focus({ preventScroll: true });
  } else if (modal) {
    const auto = document.querySelector('.overlay-base [data-autofocus]');
    if (auto) auto.focus({ preventScroll: true });
  }
}

function attemptExit() {
  if (state.view === 'study' && studySession) {
    if (studySession.phase === 'done') {
      navigate('home');
      return;
    }
    openConfirm({
      title: '要先停在这里吗？',
      body: '已经完成的题目会保留；这一组还没做完的，会继续留在你的今日计划里，下次点“开始今日学习”会重新排。',
      confirmLabel: '退出本组',
      cancelLabel: '继续学习',
      onConfirm: () => navigate('home')
    });
  } else if (state.view === 'quizPlay' && quizSession) {
    if (quizSession.finished) {
      navigate('quiz');
      return;
    }
    openConfirm({
      title: '要退出这场测验吗？',
      body: '这场测验不会计分。已经作答的题目仍会计入答题统计，答错的题已经留在错题本里。',
      confirmLabel: '退出测验',
      cancelLabel: '继续答题',
      onConfirm: () => navigate('quiz')
    });
  }
}

function requestResetProgress() {
  openConfirm({
    title: '确定重置全部学习进度？',
    body: '22 张字卡的点亮状态、间隔复习安排、错题本、学习统计和测验记录都会被清空，而且无法恢复。建议先导出备份。',
    confirmLabel: '确认重置',
    cancelLabel: '先不重置',
    tone: 'danger',
    onConfirm: () => resetAllData()
  });
}

function resetAllData() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (error) { console.warn(error); }
  state = defaultState();
  stopQuizTimer();
  studySession = null;
  quizSession = null;
  modal = null;
  confirmBox = null;
  ui.wrongTab = 'active';
  ui.atlas = { query: '', category: 'all', essentialOnly: false, rOnly: false };
  saveState();
  navigate('home');
  showToast('学习进度已重置，可以从第一张卡重新开始。', 'info');
}

function exportStudyData() {
  try {
    const payload = {
      app: APP_NAME,
      version: 1,
      exportedAt: new Date().toISOString(),
      note: '这是学习记录备份，不是成绩证明。导入功能暂未提供，可在需要时阅读或留档。',
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '氨酸斩-学习记录-' + dateKey() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    showToast('学习记录已导出为 JSON 备份。', 'success');
  } catch (error) {
    console.warn(error);
    showToast('导出失败，请检查浏览器的下载权限。', 'warn');
  }
}

/* --------------------------------------------------------------------------
   提示音、朗读与 Toast
   -------------------------------------------------------------------------- */

let audioContext = null;

function playTone(frequency, delay, duration, wave, volume) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioContext) audioContext = new AC();
    if (audioContext.state === 'suspended') audioContext.resume();
    const start = audioContext.currentTime + delay;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = wave || 'sine';
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.035, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  } catch (error) {
    /* 音频是锦上添花，失败时静默即可。 */
  }
}

function playAnswerSound(isCorrect) {
  if (!state.settings.sound) return;
  if (isCorrect) {
    playTone(523.25, 0, 0.14, 'sine', 0.03);
    playTone(659.25, 0.09, 0.18, 'sine', 0.03);
  } else {
    playTone(220, 0, 0.16, 'triangle', 0.025);
    playTone(174.6, 0.12, 0.2, 'triangle', 0.022);
  }
}

function speakEnglish(text) {
  try {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      showToast('当前浏览器暂不支持语音朗读。', 'warn');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.82;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch (error) {
    showToast('当前浏览器暂不支持语音朗读。', 'warn');
  }
}

function showToast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const icons = { success: 'check', info: 'info', warn: 'info', error: 'x' };
  const el = document.createElement('div');
  el.className = 'toast toast-' + type;
  el.setAttribute('role', 'status');
  el.innerHTML = icon(icons[type] || 'info') + '<span>' + escapeHtml(message) + '</span>';
  root.appendChild(el);
  while (root.children.length > 3) root.firstElementChild.remove();
  window.requestAnimationFrame(() => el.classList.add('show'));
  window.setTimeout(() => {
    el.classList.remove('show');
    window.setTimeout(() => el.remove(), 260);
  }, 2900);
}

/* --------------------------------------------------------------------------
   事件委托与快捷键
   -------------------------------------------------------------------------- */

function handleActionClick(event) {
  const navEl = event.target.closest('[data-nav]');
  if (navEl) {
    if (navEl.disabled) return;
    event.preventDefault();
    navigate(navEl.dataset.nav);
    return;
  }
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;

  if (action === 'overlay-backdrop') {
    if (event.target !== actionEl) return;
    if (confirmBox) closeConfirm();
    else closeModal();
    return;
  }
  if (actionEl.disabled) return;

  switch (action) {
    case 'start-daily':
      startStudySession();
      break;
    case 'study-extra':
      startStudySession({ extra: true });
      break;
    case 'next-fact':
      ui.factIndex = (ui.factIndex + 1) % EXAM_FACTS.length;
      renderApp();
      break;
    case 'open-aa':
      openDossier(actionEl.dataset.id);
      break;
    case 'open-category':
      ui.atlas = { query: '', category: actionEl.dataset.category || 'all', essentialOnly: false, rOnly: false };
      navigate('atlas');
      break;
    case 'start-quick-quiz':
      startQuickQuiz();
      break;
    case 'open-settings':
      openSettings();
      break;
    case 'atlas-category':
      ui.atlas.category = actionEl.dataset.category || 'all';
      renderApp();
      break;
    case 'toggle-essential':
      ui.atlas.essentialOnly = !ui.atlas.essentialOnly;
      renderApp();
      break;
    case 'toggle-atlas-r':
      ui.atlas.rOnly = !ui.atlas.rOnly;
      renderApp();
      break;
    case 'clear-search':
      ui.atlas.query = '';
      renderApp();
      {
        const input = document.getElementById('atlasSearch');
        if (input) input.focus();
      }
      break;
    case 'clear-atlas':
      ui.atlas.query = '';
      ui.atlas.category = 'all';
      ui.atlas.essentialOnly = false;
      renderApp();
      break;
    case 'close-modal':
      closeModal();
      break;
    case 'speak-aa': {
      const aa = AA_BY_ID[actionEl.dataset.id];
      if (aa) speakEnglish(aa.english);
      break;
    }
    case 'practice-aa':
      startSinglePractice(actionEl.dataset.id);
      break;
    case 'study-intro-next':
      studyGoToQuizPhase();
      break;
    case 'study-answer':
      answerStudy(Number(actionEl.dataset.index));
      break;
    case 'study-next':
      advanceStudy();
      break;
    case 'attempt-exit':
      attemptExit();
      break;
    case 'start-deck-quiz':
      startQuizFromDeck(actionEl.dataset.deck);
      break;
    case 'answer-quiz':
      answerQuiz(Number(actionEl.dataset.index));
      break;
    case 'next-question':
      nextQuizQuestion();
      break;
    case 'retry-quiz':
      retryCurrentQuiz();
      break;
    case 'result-to-hub':
    case 'back-to-quiz':
      navigate('quiz');
      break;
    case 'retry-wrong':
      startWrongPractice();
      break;
    case 'retry-one-wrong':
      startWrongPractice([actionEl.dataset.qid]);
      break;
    case 'remove-wrong':
      if (state.wrongBook[actionEl.dataset.qid]) {
        delete state.wrongBook[actionEl.dataset.qid];
        saveState();
        renderApp();
        showToast('已移出错题本。', 'info');
      }
      break;
    case 'wrong-tab':
      if (actionEl.dataset.tab === 'active' || actionEl.dataset.tab === 'resolved') {
        ui.wrongTab = actionEl.dataset.tab;
        renderApp();
      }
      break;
    case 'set-goal': {
      const value = Number(actionEl.dataset.value);
      if (![6, 8, 11, 22].includes(value)) break;
      state.settings.dailyGoal = value;
      saveState();
      renderApp();
      showToast('每日新学量已调整为 ' + value + ' 个。', 'success');
      break;
    }
    case 'toggle-sound':
      state.settings.sound = !state.settings.sound;
      saveState();
      renderApp();
      if (state.settings.sound) playTone(659.25, 0, 0.13, 'sine', 0.03);
      showToast('答题音效已' + (state.settings.sound ? '开启' : '关闭') + '。', 'info');
      break;
    case 'export-data':
      exportStudyData();
      break;
    case 'reset-progress':
      requestResetProgress();
      break;
    case 'confirm-yes': {
      const callback = confirmBox && confirmBox.onConfirm;
      confirmBox = null;
      if (typeof callback === 'function') callback();
      break;
    }
    case 'confirm-no':
      closeConfirm();
      break;
    default:
      break;
  }
}

function trapOverlayFocus(event) {
  const root = document.getElementById('overlay-root');
  if (!root) return;
  const scope = confirmBox ? root.querySelector('.overlay-confirm') : root.querySelector('.overlay-base');
  if (!scope) return;
  const focusables = Array.from(scope.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
    .filter(el => el.getClientRects().length > 0);
  if (!focusables.length) {
    event.preventDefault();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && (document.activeElement === first || !scope.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !scope.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
}

function handleGlobalKeydown(event) {
  const key = event.key;
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (confirmBox) {
    if (key === 'Escape') {
      event.preventDefault();
      closeConfirm();
    } else if (key === 'Tab') {
      trapOverlayFocus(event);
    }
    return;
  }
  if (modal) {
    if (key === 'Escape') {
      event.preventDefault();
      closeModal();
    } else if (key === 'Tab') {
      trapOverlayFocus(event);
    }
    return;
  }

  const target = event.target;
  const interactive = Boolean(target && target.closest && target.closest('button, a, input, textarea, select, summary, [contenteditable="true"], [role="button"]'));

  if (state.view === 'atlas' && key === 'Escape' && target && target.id === 'atlasSearch') {
    event.preventDefault();
    target.value = '';
    ui.atlas.query = '';
    updateAtlasResults();
    return;
  }

  if (state.view === 'study' && studySession) {
    const phase = studySession.phase;
    if (key === 'Escape') {
      event.preventDefault();
      attemptExit();
      return;
    }
    if (/^[1-4]$/.test(key) && phase === 'quiz') {
      event.preventDefault();
      answerStudy(Number(key) - 1);
      return;
    }
    if ((key === 'Enter' || key === ' ') && !interactive && (phase === 'intro' || phase === 'feedback')) {
      event.preventDefault();
      advanceStudy();
      return;
    }
  }

  if (state.view === 'quizPlay' && quizSession) {
    if (quizSession.finished) {
      if (key === 'Escape') {
        event.preventDefault();
        navigate('quiz');
      }
      return;
    }
    if (key === 'Escape') {
      event.preventDefault();
      attemptExit();
      return;
    }
    if (/^[1-4]$/.test(key) && !quizSession.answered) {
      event.preventDefault();
      answerQuiz(Number(key) - 1);
      return;
    }
    if (key === 'Enter' && quizSession.answered) {
      event.preventDefault();
      nextQuizQuestion();
      return;
    }
  }

  if (state.view === 'atlas' && key === '/' && !interactive) {
    event.preventDefault();
    const input = document.getElementById('atlasSearch');
    if (input) input.focus();
  }
}

function initApp() {
  let initial = viewFromHash();
  if (!ALLOWED_TOP_VIEWS.includes(initial)) initial = 'home';
  state.view = initial;
  writeHash(initial, true);
  renderApp();
}

document.addEventListener('click', handleActionClick);
document.addEventListener('keydown', handleGlobalKeydown);
document.addEventListener('input', function (event) {
  if (event.target && event.target.id === 'atlasSearch') {
    ui.atlas.query = event.target.value;
    updateAtlasResults();
  }
});
window.addEventListener('popstate', handlePopState);

window.AminoSnap = {
  version: '1.0.0',
  getState: () => state,
  getBank: () => QUESTION_BANK,
  getUi: () => ui,
  getSession: () => ({ studySession, quizSession, modal, confirmBox, view: state.view }),
  restartTimer: ensureQuizTimer
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
