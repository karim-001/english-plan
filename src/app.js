// ===================== أساسيات =====================
const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
const ICONS = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>',
  words: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  grammar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/></svg>',
};
// أيقونات lucide بخط واحد
const ic = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const UI = {
  check: ic('<path d="M20 6 9 17l-5-5"/>'),
  x: ic('<path d="M18 6 6 18M6 6l12 12"/>'),
  flame: ic('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
  cloud: ic('<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>'),
  cloudOff: ic('<path d="m2 2 20 20"/><path d="M5.78 5.78A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.31-.2"/><path d="M21.53 16.42A4.5 4.5 0 0 0 17.5 10h-1.79A7 7 0 0 0 10.5 5.2"/>'),
  arrow: ic('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
  moon: ic('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  eye: ic('<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: ic('<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c4.97 0 8.66 3.12 9.94 6.65a1 1 0 0 1 0 .7 10.75 10.75 0 0 1-1.44 2.49"/><path d="M14.08 14.16a3 3 0 0 1-4.17-4.17"/><path d="M17.48 17.5A10.75 10.75 0 0 1 2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 4.45-5.14"/><path d="m2 2 20 20"/>'),
};
// خانة كلمة سر فيها زرار يظهرها ويخفيها
const pwInput = attrs => `<span class="pw"><input type="password" dir="ltr" maxlength="72" ${attrs}><button type="button" class="eye" onclick="togglePw(this)" aria-label="إظهار كلمة السر" title="إظهار كلمة السر">${UI.eye}</button></span>`;
function togglePw(b) {
  const i = b.previousElementSibling, show = i.type === 'password';
  i.type = show ? 'text' : 'password';
  const t = show ? 'إخفاء كلمة السر' : 'إظهار كلمة السر';
  b.innerHTML = show ? UI.eyeOff : UI.eye; b.title = t; b.setAttribute('aria-label', t);
  i.focus();
}
// ---- نافذة حوار (بدل confirm و prompt بتوع المتصفح) ----
// onOk بترجع رسالة غلط (نص) عشان النافذة تفضل مفتوحة، أو أي حاجة تانية عشان تتقفل
function dialog({ title, text = '', fields = [], ok = 'تمام', cancel = 'إلغاء', danger = false, onOk }) {
  return new Promise(resolve => {
    const el = document.createElement('div'); el.className = 'modal';
    el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
      <h2 id="dlg-t">${title}</h2>${text ? `<p class="small muted">${text}</p>` : ''}
      ${fields.map((f, i) => `<label class="fld"><span>${f.label}</span>${f.type === 'password' ? pwInput(`id="dlg-f${i}" autocomplete="${f.ac || 'off'}"`) : `<input id="dlg-f${i}" type="${f.type || 'text'}" ${f.ltr ? 'dir="ltr"' : ''} autocomplete="${f.ac || 'off'}">`}</label>`).join('')}
      <div class="small msg err" id="dlg-err" role="alert"></div>
      <div class="row acts">${cancel ? `<button class="btn plain" data-x>${cancel}</button>` : ''}<button class="btn ${danger ? 'bad' : ''}" data-ok>${ok}</button></div></div>`;
    document.body.appendChild(el);
    const key = e => { if (e.key === 'Escape' && cancel) close(false); };
    const close = v => { el.remove(); document.removeEventListener('keydown', key); resolve(v); };
    document.addEventListener('keydown', key);
    el.addEventListener('click', e => { if (e.target === el && cancel) close(false); });
    el.querySelector('[data-x]')?.addEventListener('click', () => close(false));
    const okBtn = el.querySelector('[data-ok]');
    const run = async () => {
      if (okBtn.disabled) return;
      const vals = fields.map((f, i) => el.querySelector('#dlg-f' + i).value);
      let r;
      if (onOk) { okBtn.disabled = true; try { r = await onOk(vals); } catch (e) { r = 'مفيش اتصال بالنت'; } okBtn.disabled = false; }
      if (typeof r === 'string') { el.querySelector('#dlg-err').textContent = r; return; }
      close(vals.length ? vals : true);
    };
    okBtn.addEventListener('click', run);
    el.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') run(); }));
    setTimeout(() => (el.querySelector('input') || okBtn).focus(), 50);
  });
}
// ---- الوضع الفاتح والغامق ----
const THEME_KEY = 'english-plan-theme';
const curTheme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function themeBtn() {
  const b = document.getElementById('themebtn'); if (!b) return;
  const d = curTheme() === 'dark', t = d ? 'الوضع الفاتح' : 'الوضع الغامق';
  b.innerHTML = d ? UI.sun : UI.moon; b.title = t; b.setAttribute('aria-label', t);
  document.querySelectorAll('meta[name=theme-color]').forEach(m => m.content = d ? '#161513' : '#f7f4ee');
}
function toggleTheme() {
  const t = curTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; try { localStorage.setItem(THEME_KEY, t); } catch (e) { }
  themeBtn();
}
// مؤشر الحفظ: 5 شرط، بتتملى حسب صندوق المراجعة
function memTicks(id) {
  const w = S.words[id]; const n = w ? Math.min(w.b, MASTER_BOX) : 0;
  const label = ['لسه متعلمتهاش', 'بتتعلم', 'بتتعلم', 'كويس', 'كويس', 'محفوظة'][n];
  return `<span class="mem" title="مؤشر الحفظ: ${label}" aria-label="مؤشر الحفظ ${n} من 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'f' : ''}"></i>`).join('')}</span>`;
}
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dstr(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return dstr(d); };
const diffDays = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const SECT_NAMES = ['الأول', 'التاني', 'التالت', 'الرابع', 'الخامس', 'السادس', 'السابع', 'التامن', 'التاسع', 'العاشر'];

// ===================== البيانات =====================
const COMMON = DATA.common.map(w => ({ ...w, src: 'common' }));
const WORK = DATA.work.map(w => ({ ...w, src: 'work' }));
const ALL = new Map([...COMMON, ...WORK].map(w => [w.id, w]));
const WORK_SECTIONS = [...new Set(WORK.map(w => w.sec))];
const INTERVALS = [0, 1, 2, 4, 7, 15, 30, 60]; // أيام بين كل مراجعة حسب الصندوق
const MASTER_BOX = 5;

// ===================== الحفظ =====================
const KEY = 'english-plan-v1';
const DEFAULT = () => ({
  v: 1, start: today(), words: {}, plan: null, active: [], grammar: {}, history: [],
  settings: { commonPerDay: 10, workPerDay: 5, rate: 0.85, gramEvery: 2 },
  totals: { answers: 0, correct: 0 },
});
// لو المتصفح مانع التخزين، الموقع يشتغل عادي بس التقدم مش هيتحفظ
const STORE = (() => { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return localStorage; } catch (e) { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, memory: true }; } })();
// بيرجّع نسخة نضيفة من التقدم: أي حاجة مش في مكانها أو نوعها غلط بتتشال.
// بيحمي من ملف نسخة احتياطية متلعّب فيه أو بيانات بايظة من السيرفر.
const isDate = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const clampInt = (x, lo, hi, def = 0) => (typeof x === 'number' && Number.isFinite(x)) ? Math.min(hi, Math.max(lo, Math.round(x))) : def;
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
function cleanState(d) {
  const o = DEFAULT(); if (!isObj(d)) return o;
  if (isDate(d.start)) o.start = d.start;
  if (isObj(d.words)) for (const id of Object.keys(d.words)) {
    const w = d.words[id]; if (!ALL.has(id) || !isObj(w)) continue;
    o.words[id] = { b: clampInt(w.b, 0, INTERVALS.length - 1, 1), d: isDate(w.d) ? w.d : today(), c: clampInt(w.c, 0, 1e6), x: clampInt(w.x, 0, 1e6), t: isDate(w.t) ? w.t : today() };
    if (isDate(w.last)) o.words[id].last = w.last;
  }
  if (isObj(d.grammar)) for (const k of Object.keys(d.grammar)) if (/^g\d{1,3}$/.test(k) && isDate(d.grammar[k])) o.grammar[k] = d.grammar[k];
  if (Array.isArray(d.active)) o.active = [...new Set(d.active.filter(isDate))].sort().slice(-4000);
  if (Array.isArray(d.history)) o.history = d.history.filter(isObj).slice(0, 60).map(h => ({
    date: isDate(h.date) ? h.date : today(), title: String(h.title ?? '').slice(0, 80), score: clampInt(h.score, 0, 1e4), total: clampInt(h.total, 0, 1e4) }));
  const s = isObj(d.settings) ? d.settings : {}, pickOf = (v, list, def) => list.includes(v) ? v : def;
  o.settings = { commonPerDay: pickOf(s.commonPerDay, [5, 10, 15, 20], 10), workPerDay: pickOf(s.workPerDay, [0, 3, 5, 8], 5), rate: pickOf(s.rate, [0.7, 0.85, 1], 0.85), gramEvery: pickOf(s.gramEvery, [1, 2, 3], 2) };
  if (isObj(d.totals)) { o.totals.answers = clampInt(d.totals.answers, 0, 1e9); o.totals.correct = Math.min(o.totals.answers, clampInt(d.totals.correct, 0, 1e9)); }
  const p = d.plan;
  if (isObj(p) && isDate(p.date)) o.plan = {
    date: p.date, newIds: Array.isArray(p.newIds) ? p.newIds.filter(id => ALL.has(id)).slice(0, 60) : [],
    learnDone: !!p.learnDone, reviewDone: !!p.reviewDone, gramDone: !!p.gramDone, quizDone: !!p.quizDone, reduced: !!p.reduced,
    gram: p.gram === 'practice' || (typeof p.gram === 'string' && /^g\d{1,3}$/.test(p.gram)) ? p.gram : null,
    reviewStart: clampInt(p.reviewStart, 0, 1e5),
  };
  if (typeof d.ts === 'number' && Number.isFinite(d.ts)) o.ts = d.ts;
  if (typeof d.resetAt === 'number' && Number.isFinite(d.resetAt)) o.resetAt = d.resetAt;
  if (typeof d.owner === 'string' && /^[0-9a-f-]{36}$/i.test(d.owner)) o.owner = d.owner;
  return o;
}
let S;
try { S = cleanState(JSON.parse(STORE.getItem(KEY) || 'null')); } catch (e) { S = DEFAULT(); }
const save = () => { S.ts = Date.now(); STORE.setItem(KEY, JSON.stringify(S)); if (typeof onSaved === 'function') onSaved(); };
const markActive = () => { const t = today(); if (!S.active.includes(t)) S.active.push(t); };

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}

// ===================== النطق =====================
let VOICE = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
  VOICE = vs.find(v => /en[-_]US/i.test(v.lang) && /natural|online|google|aria|jenny|guy/i.test(v.name))
    || vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /en[-_]GB/i.test(v.lang)) || vs[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text, rate) {
  if (!('speechSynthesis' in window)) { toast('المتصفح ده مش بيدعم النطق'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; if (VOICE) u.voice = VOICE; u.rate = rate || S.settings.rate;
  speechSynthesis.speak(u);
}
document.addEventListener('click', e => {
  const b = e.target.closest('.say'); if (!b) return;
  e.stopPropagation(); say(b.dataset.say, b.dataset.slow ? 0.6 : undefined);
});
const sayBtn = (t, cls = '') => `<button class="say ${cls}" data-say="${esc(t)}" aria-label="اسمع النطق">${SPEAKER}</button>`;

// ===================== التكرار المتباعد =====================
const ws = id => S.words[id];
const isLearned = id => !!S.words[id];
const level = id => { const w = ws(id); if (!w) return 0; return w.b >= MASTER_BOX ? 3 : w.b >= 3 ? 2 : 1; };
function introduce(id) {
  if (S.words[id]) return;
  S.words[id] = { b: 1, d: addDays(today(), 1), c: 0, x: 0, t: today() };
}
function grade(id, ok) {
  S.totals.answers++; if (ok) S.totals.correct++;
  const w = S.words[id]; if (!w) return;
  if (ok) { w.c++; if (w.d <= today()) { w.b = Math.min(w.b + 1, INTERVALS.length - 1); w.d = addDays(today(), INTERVALS[w.b]); } }
  else { w.x++; w.b = 1; w.d = addDays(today(), 1); }
  w.last = today();
}
const dueIds = () => Object.keys(S.words).filter(id => ALL.has(id) && S.words[id].d <= today() && S.words[id].t !== today());
const learnedIds = (src) => Object.keys(S.words).filter(id => ALL.has(id) && (!src || ALL.get(id).src === src));
const weakIds = () => learnedIds().filter(id => { const w = S.words[id]; return w.x > 0 && (w.x / (w.c + w.x) >= 0.3 || w.b <= 1); });

// ===================== خطة اليوم =====================
function ensurePlan() {
  const t = today();
  if (S.plan && S.plan.date === t) return S.plan;
  // لو المراجعة متراكمة، الخطة بتقلل الكلمات الجديدة عشان متتقلش عليك
  const dueNow = dueIds().length;
  const load = dueNow >= 100 ? 0.3 : dueNow >= 60 ? 0.6 : 1;
  const nc = COMMON.filter(w => !isLearned(w.id)).slice(0, Math.ceil(S.settings.commonPerDay * load)).map(w => w.id);
  const nw = WORK.filter(w => !isLearned(w.id)).slice(0, load < 1 ? Math.floor(S.settings.workPerDay * load / 2) : S.settings.workPerDay).map(w => w.id);
  const next = GRAMMAR.find(g => !S.grammar[g.id]);
  const doneDates = Object.values(S.grammar).sort();
  const last = doneDates[doneDates.length - 1];
  const anyDone = doneDates.length > 0;
  let gram = null;
  if (next && (!last || diffDays(last, t) >= S.settings.gramEvery)) gram = next.id;
  else if (anyDone) gram = 'practice';
  S.plan = { date: t, newIds: [...nc, ...nw], learnDone: false, reviewDone: false, gram, gramDone: false, quizDone: false, reviewStart: dueNow, reduced: load < 1 };
  save();
  return S.plan;
}
const dayNumber = () => S.active.filter(d => d < today()).length + 1;
function streak() {
  let s = 0, d = today();
  if (!S.active.includes(d)) d = addDays(d, -1);
  while (S.active.includes(d)) { s++; d = addDays(d, -1); }
  return s;
}

// ===================== توليد الأسئلة =====================
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.?!,]+$/g, '').replace(/\s+/g, ' ').trim();
function clozeOf(w) {
  if (!w.ex || w.ph) return null;
  const re = new RegExp(`\\b${w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  if (!re.test(w.ex)) return null;
  return w.ex.replace(re, '_____');
}
// أجزاء المعنى: "بس / لسه / حالاً" → [بس، لسه، حالا]
const mParts = m => m.replace(/\([^)]*\)/g, '').split(/[\/·،,]/).map(s => s.replace(/[ً-ْ]/g, '').replace(/^(و|ال)/, '').trim()).filter(Boolean);
// اختيار غلط لازم ميكونش ممكن يتحسب صح: مش نفس الكلمة ولا معنى مشترك
function conflicts(a, b) {
  if (a.w.toLowerCase() === b.w.toLowerCase()) return true;
  const pa = new Set(mParts(a.m));
  return mParts(b.m).some(p => pa.has(p));
}
function distractors(w, field, n) {
  const pool = (w.src === 'work' ? WORK.filter(x => !!x.ph === !!w.ph) : COMMON);
  const chosen = [w]; const out = [];
  for (const x of shuffle(pool)) {
    if (out.length >= n) break;
    if (chosen.some(c => c[field] === x[field] || conflicts(c, x))) continue;
    chosen.push(x); out.push(x[field]);
  }
  return out;
}
const HAS_TTS = 'speechSynthesis' in window;
const QTYPES = {
  en2ar: 'اختار المعنى', ar2en: 'اختار الكلمة الإنجليزي', listen: 'اسمع واختار المعنى',
  spell: 'اكتب الكلمة بالإنجليزي', cloze: 'كمّل الجملة',
};
// أنواع الأسئلة اللي تنفع مع الكلمة دي
function allowedTypes(w) {
  const allowed = ['en2ar', 'ar2en'];
  if (HAS_TTS) allowed.push('listen');
  if (!w.ph && w.w.length <= 18) allowed.push('spell');
  if (clozeOf(w)) allowed.push('cloze');
  return allowed;
}
function makeQ(id, type) {
  const w = ALL.get(id);
  const allowed = allowedTypes(w);
  if (!type || !allowed.includes(type)) type = allowed[Math.floor(Math.random() * allowed.length)];
  const q = { id, type, word: w };
  if (type === 'en2ar' || type === 'listen') {
    q.options = shuffle([w.m, ...distractors(w, 'm', 3)]); q.answer = w.m; q.optDir = 'rtl';
  } else if (type === 'ar2en') {
    q.options = shuffle([w.w, ...distractors(w, 'w', 3)]); q.answer = w.w; q.optDir = 'ltr';
  } else if (type === 'cloze') {
    q.sent = clozeOf(w); q.options = shuffle([w.w, ...distractors(w, 'w', 3)]); q.answer = w.w; q.optDir = 'ltr';
  } else if (type === 'spell') {
    q.answer = w.w;
  }
  return q;
}
function wordQuiz(ids, types) {
  return shuffle(ids).map(id => {
    if (!types || !types.length) return makeQ(id);
    const ok = allowedTypes(ALL.get(id)).filter(t => types.includes(t));
    return ok.length ? makeQ(id, ok[Math.floor(Math.random() * ok.length)]) : null;
  }).filter(Boolean);
}
function grammarQs(lessonIds, n) {
  const qs = [];
  for (const g of GRAMMAR.filter(g => lessonIds.includes(g.id))) for (const q of g.quiz) qs.push({ type: 'gram', g, ...q });
  return n ? pick(qs, n) : shuffle(qs);
}

// ===================== الشاشة الكاملة (Runner) =====================
let R = null;
function openRunner(title) {
  closeRunner();
  const el = document.createElement('div'); el.className = 'runner'; el.id = 'runner';
  el.innerHTML = `<div class="bar"><button class="x" aria-label="خروج" onclick="confirmClose()">${UI.x}</button><div class="progress"><i id="rprog" style="width:0"></i></div><span class="small muted" id="rcount"></span></div><div class="body" id="rbody"></div>`;
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
}
async function confirmClose() {
  if (R && R.dirty && !R.finished && !(await dialog({ title: 'تخرج من الجولة؟', text: 'اللي جاوبته اتسجل، بس الجولة مش هتتحسب إنها خلصت.', ok: 'اخرج', cancel: 'كمّل' }))) return;
  closeRunner(); render();
}
function closeRunner() { const r = $('#runner'); if (r) r.remove(); document.body.style.overflow = ''; if (window.speechSynthesis) speechSynthesis.cancel(); R = null; }
function setProg(i, n) { $('#rprog').style.width = (100 * i / n) + '%'; $('#rcount').textContent = `${Math.min(i + 1, n)} / ${n}`; }

// ---- بطاقات التعلم ----
function startLearn(ids, onDone) {
  openRunner();
  R = { kind: 'learn', ids, i: 0, onDone, shown: false };
  showCard();
}
function showCard() {
  const { ids, i } = R; const w = ALL.get(ids[i]); setProg(i, ids.length);
  $('#rbody').innerHTML = `
  <div class="flash">
    <div class="meta-top"><span>${w.src === 'common' ? `كلمة ${w.n} من 1000` : esc(w.sec)}</span>${memTicks(w.id)}</div>
    <div class="word">${esc(w.w)}</div>
    ${w.p ? `<div class="pron">${esc(w.p)}</div>` : ''}
    <div class="row" style="justify-content:center;margin-top:12px">${sayBtn(w.w, 'big')}<button class="say slow" data-say="${esc(w.w)}" data-slow="1">بطيء</button></div>
    <div id="reveal" class="${R.shown ? '' : 'hidden'}">
      <div class="mean">${esc(w.m)}</div>
      ${w.ex ? `<div class="exbox"><div class="row" style="justify-content:center"><span class="e">${esc(w.ex)}</span>${sayBtn(w.ex, 'mini')}</div><div class="muted">${esc(w.exa)}</div></div>` : ''}
    </div>
  </div>
  <p class="hint">${R.shown ? 'اقرا الكلمة والجملة بصوت عالي مرتين، وبعدين كمّل' : 'حاول تفتكر المعنى الأول، وبعدين اكشفه'}</p>
  <div class="row">
    ${i > 0 ? '<button class="btn plain" onclick="R.i--;R.shown=true;showCard()">السابق</button>' : ''}
    ${R.shown ? `<button class="btn grow" onclick="nextCard()">${i === ids.length - 1 ? 'خلصت، يلا الاختبار' : 'التالي'}</button>`
      : '<button class="btn grow" onclick="R.shown=true;showCard()">اكشف المعنى</button>'}
  </div>`;
  if (!R.shown) say(w.w);
}
function nextCard() {
  if (R.i < R.ids.length - 1) { R.i++; R.shown = false; showCard(); }
  else { const cb = R.onDone; cb(); }
}

// ---- الاختبار ----
function startQuiz(title, qs, onDone, opts = {}) {
  if (!qs.length) { toast('مفيش أسئلة هنا لسه'); return; }
  openRunner();
  R = { kind: 'quiz', title, qs, i: 0, right: 0, wrongs: [], onDone, opts, answered: false, dirty: false, finished: false };
  showQ();
}
function showQ() {
  const q = R.qs[R.i]; R.answered = false; setProg(R.i, R.qs.length);
  let head = '';
  if (q.type === 'gram') {
    head = `<div class="q-kind">جرامر · ${esc(q.g.title)}</div><div class="q-sent">${esc(q.q)}</div>`;
  } else {
    const w = q.word;
    if (q.type === 'en2ar') head = `<div class="q-big en">${esc(w.w)}</div><div class="row" style="justify-content:center">${sayBtn(w.w)}</div>`;
    else if (q.type === 'ar2en') head = `<div class="q-big">${esc(w.m)}</div>`;
    else if (q.type === 'listen') head = `<div class="row" style="justify-content:center;margin:8px 0">${sayBtn(w.w, 'big')}<button class="say slow" data-say="${esc(w.w)}" data-slow="1">بطيء</button></div>`;
    else if (q.type === 'cloze') head = `<div class="q-sent">${esc(q.sent)}</div><div class="q-hint">${esc(w.exa)}</div>`;
    else if (q.type === 'spell') head = `<div class="q-big">${esc(w.m)}</div><div class="row" style="justify-content:center">${sayBtn(w.w)}</div><div class="q-hint">اسمع لو محتاج مساعدة</div>`;
    head = `<div class="q-kind">${QTYPES[q.type]}</div>` + head;
  }
  let body;
  if (q.type === 'spell') {
    body = `<input type="text" id="tin" class="type-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type here">
      <button class="btn big" style="margin-top:10px" id="chk" onclick="answerType()">تحقق</button>`;
  } else {
    const opts = q.type === 'gram' ? q.o : q.options;
    const dir = q.type === 'gram' || q.optDir === 'ltr' ? 'en' : '';
    body = `<div class="opts">${opts.map((o, k) => `<button class="opt ${dir}" data-k="${k}" onclick="answerMC(${k})">${esc(o)}</button>`).join('')}</div>`;
  }
  $('#rbody').innerHTML = `<div class="card q-prompt">${head}</div>${body}<div id="fb"></div>`;
  if (q.type === 'listen') say(q.word.w);
  const tin = $('#tin'); if (tin) { tin.focus(); tin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); R.answered ? nextQ() : answerType(); } }); }
}
function answerMC(k) {
  if (R.answered) return; R.answered = true; R.dirty = true;
  const q = R.qs[R.i];
  const opts = q.type === 'gram' ? q.o : q.options;
  const correctK = q.type === 'gram' ? q.a : opts.indexOf(q.answer);
  const ok = k === correctK;
  document.querySelectorAll('.opt').forEach(b => {
    b.disabled = true; const kk = +b.dataset.k;
    if (kk === correctK) b.classList.add('ok'); else if (kk === k) b.classList.add('bad');
  });
  finishAnswer(ok);
}
function answerType() {
  if (R.answered) return;
  const inp = $('#tin'); const v = inp.value; if (!v.trim()) { inp.focus(); return; }
  R.answered = true; R.dirty = true;
  const q = R.qs[R.i]; const ok = norm(v) === norm(q.answer);
  inp.classList.add(ok ? 'ok' : 'bad'); inp.readOnly = true; $('#chk').remove();
  finishAnswer(ok);
}
function finishAnswer(ok) {
  const q = R.qs[R.i];
  if (ok) R.right++; else R.wrongs.push(q);
  let info = '';
  if (q.type === 'gram') { info = esc(q.why || ''); S.totals.answers++; if (ok) S.totals.correct++; }
  else {
    const w = q.word;
    if (!R.opts.noGrade) grade(w.id, ok); else { S.totals.answers++; if (ok) S.totals.correct++; }
    info = `<b dir="ltr">${esc(w.w)}</b> = ${esc(w.m)}${w.ex ? `<span class="e small">${esc(w.ex)}</span><span class="small muted">${esc(w.exa)}</span>` : ''}`;
    say(w.w);
  }
  markActive(); save();
  $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><span class="tag">${ok ? UI.check + 'صح' : UI.x + 'غلط'}</span><div>${info}</div></div>
    <button class="btn big" style="margin-top:12px" id="nextb" onclick="nextQ()">${R.i === R.qs.length - 1 ? 'النتيجة' : 'التالي'}</button>`;
  const nb = $('#nextb'); if (nb && !$('#tin')) nb.focus();
}
function nextQ() { if (R.i < R.qs.length - 1) { R.i++; showQ(); } else showResult(); }
function showResult() {
  R.finished = true;
  const n = R.qs.length, pct = Math.round(100 * R.right / n);
  S.history.unshift({ date: today(), title: R.title, score: R.right, total: n });
  S.history = S.history.slice(0, 60); save();
  setProg(n - 1, n); $('#rprog').style.width = '100%';
  const msg = pct >= 90 ? 'ممتاز، كمّل كده' : pct >= 70 ? 'كويس جداً، راجع الغلطات تحت' : pct >= 50 ? 'مش وحش، الغلطات دي هترجعلك في المراجعة' : 'ولا يهمك، المراجعة بتثبّت. جرب تاني بكرة.';
  const mist = R.wrongs.map(q => q.type === 'gram'
    ? `<div class="witem"><div class="main"><span class="en">${esc(q.q.replace('___', q.o[q.a]))}</span><span class="m small muted">${esc(q.why || '')}</span></div></div>`
    : `<div class="witem"><div class="main"><span class="en">${esc(q.word.w)}</span><span class="m">${esc(q.word.m)}</span></div>${sayBtn(q.word.w, 'mini')}</div>`).join('');
  const cb = R.onDone;
  $('#rbody').innerHTML = `<div class="card result"><div class="muted">${esc(R.title)}</div><div class="score">${R.right}/${n}</div><div>${msg}</div></div>
    ${mist ? `<div class="card mist"><h2>راجع دول</h2><div class="wlist">${mist}</div></div>` : ''}
    <div class="row">${R.wrongs.length && R.wrongs.length < n ? '<button class="btn ghost grow" onclick="retryWrong()">اختبرني في الغلط بس</button>' : ''}<button class="btn grow" id="doneb">تمام</button></div>`;
  $('#doneb').onclick = () => { closeRunner(); if (cb) cb(pct); render(); };
}
function retryWrong() {
  const qs = shuffle(R.wrongs.map(q => q.type === 'gram' ? q : makeQ(q.id, q.type)));
  const t = R.title; const cb = R.onDone;
  if (cb) cb(Math.round(100 * R.right / R.qs.length));
  startQuiz(t + ' (إعادة)', qs, null, { noGrade: true });
}

// ===================== الصفحات =====================
let TAB = 'today';
let LIB = { src: 'common', sec: 0, q: '' };
function render() {
  const gate = typeof gateView === 'function' ? gateView() : '';
  document.body.classList.toggle('locked', !!gate);
  themeBtn();
  if (gate) { $('#view').innerHTML = gate; return; }
  const isAdmin = typeof SYNC !== 'undefined' && SYNC.admin;
  if (TAB === 'admin' && !isAdmin) TAB = 'today';
  const tabs = [['today', 'اليوم'], ['words', 'الكلمات'], ['grammar', 'الجرامر'], ['test', 'اختبارات'], ['me', 'تقدمي'], ...(isAdmin ? [['admin', 'الإدارة']] : [])];
  const pend = isAdmin && typeof ADMIN !== 'undefined' ? ADMIN.rows.filter(r => r.status === 'pending').length : 0;
  $('#tabs').innerHTML = tabs.map(([k, t]) => `<button data-tab="${k}" onclick="go('${k}')">${ICONS[k]}<span>${t}</span>${k === 'admin' && pend ? `<b class="badge">${pend}</b>` : ''}</button>`).join('');
  document.querySelectorAll('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === TAB));
  const plan = ensurePlan();
  const st = streak();
  $('#streak').innerHTML = st ? `${UI.flame}<span>${st} ${st === 1 ? 'يوم' : st <= 10 ? 'أيام' : 'يوم'} ورا بعض</span>` : '';
  $('#daylbl').textContent = `اليوم رقم ${dayNumber()}`;
  const v = $('#view');
  v.innerHTML = { today: viewToday, words: viewWords, grammar: viewGrammar, test: viewTest, me: viewMe, admin: typeof viewAdmin === 'function' ? viewAdmin : viewToday }[TAB](plan);
  if (TAB === 'words') bindWords();
}
function go(t) { TAB = t; render(); window.scrollTo(0, 0); }

// ---------- اليوم ----------
function viewToday(p) {
  const due = dueIds();
  const newWords = p.newIds.map(id => ALL.get(id));
  const nc = newWords.filter(w => w.src === 'common'), nw = newWords.filter(w => w.src === 'work');
  const g = p.gram && p.gram !== 'practice' ? GRAMMAR.find(x => x.id === p.gram) : null;
  const steps = [];
  steps.push({
    done: due.length === 0, t: 'مراجعة القديم',
    d: due.length ? `${due.length} كلمة عليها الدور تتراجع النهاردة${due.length > 30 ? ' (هتتقسم على جولات من 30)' : ''}` : (p.reviewDone ? 'خلصت مراجعة النهاردة' : 'مفيش مراجعة النهاردة'),
    btn: due.length ? `<button class="btn %B%" onclick="doReview()">${p.reviewDone ? 'كمّل' : 'ابدأ'} (${Math.min(due.length, 30)})</button>` : '',
  });
  steps.push({
    done: p.learnDone, t: 'كلمات جديدة',
    d: newWords.length ? `${nc.length} من الـ1000 كلمة${nw.length ? ` + ${nw.length} من مصطلحات الشغل` : ''}${p.reduced ? ' · قللنا الجديد النهاردة عشان المراجعة كتير' : ''}` : (p.reduced ? 'النهاردة مراجعة بس، المراجعة متراكمة' : 'خلصت كل الكلمات'),
    btn: newWords.length ? `<button class="btn %B%" onclick="doLearn()">${p.learnDone ? 'ذاكرهم تاني' : 'ابدأ'}</button>` : '',
  });
  if (p.gram) steps.push({
    done: p.gramDone, t: g ? `جرامر: ${g.title}` : 'تمرين جرامر',
    d: g ? 'درس جديد: اقرا الشرح وحل التمرين' : 'أسئلة سريعة على الدروس اللي خلصتها',
    btn: `<button class="btn %B%" onclick="doGram()">${g ? 'افتح الدرس' : 'ابدأ'}</button>`,
  });
  steps.push({
    done: p.quizDone, t: 'اختبار اليوم',
    d: 'على كلمات النهاردة + كلمات قديمة عشوائي',
    btn: `<button class="btn %B%" ${p.learnDone || !newWords.length ? '' : 'disabled title="خلص الكلمات الجديدة الأول"'} onclick="doDailyQuiz()">${p.quizDone ? 'تاني' : 'ابدأ'}</button>`,
  });
  const doneCount = steps.filter(s => s.done).length;
  const totalLearned = learnedIds().length;
  // الخطوة الجاية بس ليها الزرار الأساسي
  const nextI = steps.findIndex(s => !s.done && s.btn && !/disabled/.test(s.btn));
  steps.forEach((s, i) => { s.next = i === nextI; s.btn = s.btn.replace('%B%', s.next ? '' : 'ghost'); });
  return `
  <div class="card">
    <div class="row between"><h2>خطة النهاردة</h2><span class="small muted num-t">${doneCount} من ${steps.length}</span></div>
    <div class="progress" style="margin:12px 0 8px"><i style="width:${100 * doneCount / steps.length}%"></i></div>
    <div class="small muted">${doneCount === steps.length ? 'خلصت يومك. الكلمات الجديدة بكرة، ولو عايز تذاكر أكتر اعمل اختبار من صفحة «اختبارات».' : 'امشي بالترتيب: المراجعة الأول عشان القديم يثبت، وبعدين الجديد.'}</div>
  </div>
  <div class="steps">${steps.map((s, i) => `<div class="step ${s.done ? 'done' : ''} ${s.next ? 'next' : ''}"><div class="num">${s.done ? UI.check : i + 1}</div><div><div class="t">${s.t}</div><div class="d">${s.d}</div></div>${s.btn}</div>`).join('')}</div>
  ${newWords.length ? `<div class="card" style="margin-top:12px"><h2>كلمات النهاردة</h2><div class="wlist">${newWords.map(wordRow).join('')}</div></div>` : ''}
  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat"><b>${totalLearned}</b><span>اتعلمتها</span></div>
    <div class="stat"><b>${learnedIds().filter(id => level(id) === 3).length}</b><span>محفوظة</span></div>
    <div class="stat"><b>${Object.keys(S.grammar).length}<small>/${GRAMMAR.length}</small></b><span>درس جرامر</span></div>
  </div>`;
}
function doReview() {
  const due = dueIds().sort((a, b) => S.words[a].b - S.words[b].b).slice(0, 30);
  startQuiz('مراجعة', wordQuiz(due), () => { S.plan.reviewDone = true; save(); });
}
function doLearn() {
  const ids = S.plan.newIds;
  startLearn(ids, () => {
    ids.forEach(introduce); S.plan.learnDone = true; markActive(); save();
    startQuiz('اختبار الكلمات الجديدة', wordQuiz(ids, ['en2ar', 'ar2en', 'listen']), null, { noGrade: true });
  });
}
function doGram() {
  const p = S.plan;
  if (p.gram === 'practice') {
    const done = Object.keys(S.grammar);
    startQuiz('تمرين جرامر', grammarQs(done, 8), () => { S.plan.gramDone = true; save(); });
  } else openLesson(p.gram);
}
function doDailyQuiz() {
  const p = S.plan;
  const old = learnedIds().filter(id => !p.newIds.includes(id));
  const ids = [...p.newIds.filter(isLearned), ...pick(old, 8)];
  let qs = wordQuiz(ids);
  const gdone = Object.keys(S.grammar);
  if (gdone.length) qs = shuffle([...qs, ...grammarQs(gdone, 3)]);
  startQuiz('اختبار اليوم', qs, () => { S.plan.quizDone = true; save(); });
}

// ---------- الكلمات ----------
function wordRow(w) {
  const lv = level(w.id);
  return `<div class="witem">
    <div class="n">${w.n ? w.n : ''}</div>
    <div class="main"><span class="top"><span class="en">${esc(w.w)}</span>${w.p ? `<span class="pr">${esc(w.p)}</span>` : ''}${lv ? memTicks(w.id) : ''}</span><span class="m">${esc(w.m)}</span></div>
    ${sayBtn(w.w, 'mini')}
    ${w.ex ? `<div class="exs"><span class="e">${esc(w.ex)}</span>${esc(w.exa)}</div>` : ''}
  </div>`;
}
function libList() {
  const q = LIB.q.trim().toLowerCase();
  if (q) return [...COMMON, ...WORK].filter(w => w.w.toLowerCase().includes(q) || w.m.includes(LIB.q.trim()));
  if (LIB.src === 'common') return COMMON.slice(LIB.sec * 100, LIB.sec * 100 + 100);
  if (LIB.src === 'work') return WORK.filter(w => w.sec === WORK_SECTIONS[LIB.sec]);
  if (LIB.src === 'mine') return learnedIds().map(id => ALL.get(id));
  if (LIB.src === 'weak') return weakIds().map(id => ALL.get(id));
  return [];
}
function viewWords() {
  const chips = LIB.src === 'common'
    ? SECT_NAMES.map((n, i) => `<button class="chip ${LIB.sec === i ? 'on' : ''}" onclick="LIB.sec=${i};render()">${i * 100 + 1}–${i * 100 + 100}</button>`).join('')
    : LIB.src === 'work' ? WORK_SECTIONS.map((n, i) => `<button class="chip ${LIB.sec === i ? 'on' : ''}" onclick="LIB.sec=${i};render()">${esc(n)}</button>`).join('') : '';
  const list = libList();
  const learnedInView = list.filter(w => isLearned(w.id)).length;
  return `
  <div class="card">
    <input type="search" id="wsearch" placeholder="دوّر بالإنجليزي أو بالعربي" value="${esc(LIB.q)}">
    <div class="chips">
      ${[['common', 'الـ1000 كلمة'], ['work', 'مصطلحات الشغل'], ['mine', 'اللي اتعلمته'], ['weak', 'الكلمات الصعبة']].map(([k, t]) => `<button class="chip ${LIB.src === k && !LIB.q ? 'on' : ''}" onclick="LIB.src='${k}';LIB.sec=0;LIB.q='';render()">${t}</button>`).join('')}
    </div>
    ${LIB.q ? '' : `<div class="chips">${chips}</div>`}
    <div class="row between small muted"><span class="num-t">${list.length} كلمة · اتعلمت منهم ${learnedInView}</span>
      <span class="legend"><span class="mem">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= 3 ? 'f' : ''}"></i>`).join('')}</span>مؤشر الحفظ: بيتملى كل ما الكلمة تثبت</span></div>
    ${list.length && !LIB.q ? `<div class="row" style="margin-top:12px"><button class="btn ghost sm" onclick="quizList()">اختبرني في القائمة دي</button></div>` : ''}
  </div>
  <div class="card"><div class="wlist" id="wl">${list.length ? list.map(wordRow).join('') : '<p class="muted">مفيش كلمات هنا لسه</p>'}</div></div>`;
}
function bindWords() {
  const s = $('#wsearch');
  s.addEventListener('input', () => {
    LIB.q = s.value; const list = libList();
    $('#wl').innerHTML = list.length ? list.slice(0, 200).map(wordRow).join('') : '<p class="muted">مفيش نتايج</p>';
  });
}
function quizList() {
  const list = libList(); if (!list.length) return;
  const ids = pick(list.map(w => w.id), 20);
  startQuiz('اختبار القائمة', wordQuiz(ids), null, { noGrade: false });
}

// ---------- الجرامر ----------
function viewGrammar() {
  const next = GRAMMAR.find(g => !S.grammar[g.id]);
  return `
  <div class="card"><h2>دروس الجرامر</h2>
    <p class="small muted">من الصفر وبالترتيب. كل درس شرح قصير بأمثلة تقدر تسمعها، وفي آخره تمرين. الخطة بتديك درس جديد كل ${S.settings.gramEvery} يوم، وفي النص تمرين على اللي فات. تقدر تفتح أي درس في أي وقت.</p>
    ${GRAMMAR.map((g, i) => `<div class="lesson ${S.grammar[g.id] ? 'done' : ''}"><div class="num">${S.grammar[g.id] ? UI.check : i + 1}</div>
      <div class="t"><b>${esc(g.title)}</b><div class="small muted" dir="ltr" style="text-align:right">${esc(g.en)}</div></div>
      <button class="btn ${next && next.id === g.id ? '' : 'ghost'}" onclick="openLesson('${g.id}')">${S.grammar[g.id] ? 'راجع' : 'افتح'}</button></div>`).join('')}
  </div>
  ${Object.keys(S.grammar).length ? `<button class="btn big" onclick="startQuiz('اختبار جرامر شامل', grammarQs(Object.keys(S.grammar), 15))">اختبار شامل على كل الدروس اللي خلصتها</button>` : ''}`;
}
function openLesson(id) {
  const g = GRAMMAR.find(x => x.id === id);
  openRunner(); R = { kind: 'lesson' };
  $('#rprog').style.width = '0'; $('#rcount').textContent = '';
  $('#rbody').innerHTML = `<div class="card"><div class="small muted" dir="ltr" style="text-align:right">${esc(g.en)}</div><h2>${esc(g.title)}</h2>${g.body()}</div>
    <button class="btn big" onclick="lessonQuiz('${id}')">حل التمرين (${g.quiz.length} أسئلة)</button>`;
  $('#runner').scrollTop = 0;
}
function lessonQuiz(id) {
  const g = GRAMMAR.find(x => x.id === id);
  startQuiz('تمرين: ' + g.title, grammarQs([id]), pct => {
    if (pct >= 60) {
      if (!S.grammar[id]) S.grammar[id] = today();
      if (S.plan && S.plan.gram === id) S.plan.gramDone = true;
      save(); toast('الدرس اتسجل إنه خلص');
    } else toast('محتاج 60% عشان الدرس يتحسب. راجع الشرح وجرب تاني.');
  });
}

// ---------- الاختبارات ----------
let TEST = { src: 'learned', types: ['en2ar', 'ar2en', 'listen', 'spell', 'cloze'], n: 20, sec: 0 };
function testPool() {
  switch (TEST.src) {
    case 'learned': return learnedIds();
    case 'weak': return weakIds();
    case 'today': return S.plan ? S.plan.newIds.filter(isLearned) : [];
    case 'week': return learnedIds().filter(id => diffDays(S.words[id].t, today()) <= 7);
    case 'commonSec': return COMMON.slice(TEST.sec * 100, TEST.sec * 100 + 100).map(w => w.id);
    case 'workSec': return WORK.filter(w => w.sec === WORK_SECTIONS[TEST.sec]).map(w => w.id);
    default: return [];
  }
}
function viewTest() {
  const pool = TEST.src === 'grammar' ? null : testPool();
  const srcs = [['learned', 'كل اللي اتعلمته'], ['weak', 'الكلمات الصعبة'], ['week', 'كلمات آخر أسبوع'], ['today', 'كلمات النهاردة'], ['commonSec', 'قسم من الـ1000'], ['workSec', 'قسم من مصطلحات الشغل'], ['grammar', 'جرامر']];
  const secSel = TEST.src === 'commonSec'
    ? `<select onchange="TEST.sec=+this.value;render()">${SECT_NAMES.map((n, i) => `<option value="${i}" ${TEST.sec === i ? 'selected' : ''}>القسم ${n} (${i * 100 + 1}–${i * 100 + 100})</option>`).join('')}</select>`
    : TEST.src === 'workSec' ? `<select onchange="TEST.sec=+this.value;render()">${WORK_SECTIONS.map((n, i) => `<option value="${i}" ${TEST.sec === i ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : '';
  const gcount = Object.keys(S.grammar).length;
  return `
  <div class="card"><h2>اعمل اختبار</h2>
    <h3>من إيه؟</h3>
    <div class="chips">${srcs.map(([k, t]) => `<button class="chip ${TEST.src === k ? 'on' : ''}" onclick="TEST.src='${k}';TEST.sec=0;render()">${t}</button>`).join('')}</div>
    ${secSel}
    ${TEST.src === 'grammar' ? `<p class="small muted">${gcount ? `أسئلة من ${gcount} درس خلصتهم.` : 'لسه مخلصتش أي درس جرامر.'}</p>` : `
    <p class="small muted">${pool.length} كلمة متاحة.${TEST.src === 'commonSec' || TEST.src === 'workSec' ? ' الكلمات اللي لسه متعلمتهاش مش هتأثر على خطة المراجعة.' : ''}</p>
    <h3>نوع الأسئلة</h3>
    ${Object.entries(QTYPES).map(([k, t]) => `<label class="chk"><input type="checkbox" ${TEST.types.includes(k) ? 'checked' : ''} onchange="toggleType('${k}',this.checked)"> ${t}</label>`).join('')}`}
    <h3>عدد الأسئلة</h3>
    <div class="chips">${[10, 20, 30, 50].map(n => `<button class="chip ${TEST.n === n ? 'on' : ''}" onclick="TEST.n=${n};render()">${n}</button>`).join('')}</div>
    <button class="btn big" onclick="runTest()" ${(TEST.src === 'grammar' ? gcount : pool.length) ? '' : 'disabled'}>ابدأ الاختبار</button>
  </div>
  <div class="card"><h2>آخر النتايج</h2><div class="hist">${S.history.length ? S.history.slice(0, 15).map(h => `<div><span>${esc(h.title)} <span class="muted small">${esc(h.date)}</span></span><b>${esc(h.score)}/${esc(h.total)}</b></div>`).join('') : '<p class="muted">لسه معملتش اختبارات.</p>'}</div></div>`;
}
function toggleType(k, on) { TEST.types = on ? [...new Set([...TEST.types, k])] : TEST.types.filter(x => x !== k); }
function runTest() {
  if (TEST.src === 'grammar') { startQuiz('اختبار جرامر', grammarQs(Object.keys(S.grammar), TEST.n)); return; }
  if (!TEST.types.length) { toast('اختار نوع أسئلة واحد على الأقل'); return; }
  // بس الكلمات اللي ينفع معاها نوع سؤال من اللي اخترتهم
  const ids = pick(testPool().filter(id => allowedTypes(ALL.get(id)).some(t => TEST.types.includes(t))), TEST.n);
  if (!ids.length) { toast('مفيش كلمات تنفع مع نوع الأسئلة ده'); return; }
  const title = { learned: 'اختبار شامل', weak: 'الكلمات الصعبة', week: 'كلمات الأسبوع', today: 'كلمات النهاردة', commonSec: `الـ1000: القسم ${SECT_NAMES[TEST.sec]}`, workSec: WORK_SECTIONS[TEST.sec] }[TEST.src];
  // الكلمات اللي لسه متعلمتهاش متتسجلش في المراجعة
  startQuiz(title, wordQuiz(ids, TEST.types));
}

// ---------- تقدمي ----------
function viewMe() {
  const lc = learnedIds('common').length, lw = learnedIds('work').length;
  const acc = S.totals.answers ? Math.round(100 * S.totals.correct / S.totals.answers) : 0;
  const remainingDays = Math.ceil((COMMON.length - lc) / Math.max(1, S.settings.commonPerDay));
  // كل مربع كلمة، بالترتيب من 1 لـ 1000، كل 100 كلمة (4 صفوف) قسم
  const map = COMMON.map((w, i) => `<i class="l${level(w.id)}${i % 100 < 25 && i >= 100 ? ' sec' : ''}" title="${w.n}. ${esc(w.w)}"></i>`).join('');
  const mastered = learnedIds().filter(id => level(id) === 3).length;
  const weak = weakIds().length;
  return `
  <div class="card"><div class="row between"><h2>خريطة الـ1000 كلمة</h2><span class="small muted num-t">${lc} من 1000</span></div>
    <p class="small muted" style="margin:0">كل مربع كلمة، وبيغمق كل ما تحفظها أكتر. كل 4 صفوف قسم من الأقسام العشرة.</p>
    <div class="wmap" role="img" aria-label="اتعلمت ${lc} كلمة من 1000، منهم ${mastered} محفوظة">${map}</div>
    <div class="row between"><div class="mapkey"><span><i style="background:var(--m0)"></i>لسه</span><span><i style="background:var(--m1)"></i>بتتعلم</span><span><i style="background:var(--m2)"></i>كويس</span><span><i style="background:var(--m3)"></i>محفوظة</span></div>
    ${lc < 1000 ? `<span class="small muted">فاضل حوالي ${remainingDays} يوم</span>` : ''}</div>
  </div>
  <div class="stats">
    <div class="stat"><b>${mastered}</b><span>كلمة محفوظة كويس</span></div>
    <div class="stat"><b>${lw}<small>/${WORK.length}</small></b><span>مصطلحات الشغل</span></div>
    <div class="stat"><b>${S.totals.answers ? acc + '%' : '—'}</b><span>إجاباتك الصح</span></div>
    <div class="stat"><b>${streak()}</b><span>أيام ورا بعض</span></div>
  </div>
  ${weak ? `<div class="card row between"><span><b class="num-t">${weak}</b> كلمة محتاجة تركيز</span><button class="link" onclick="LIB.src='weak';LIB.q='';go('words')">راجعها ${UI.arrow}</button></div>` : ''}
  <div class="card"><h2>الإعدادات</h2>
    <h3>كلمات جديدة كل يوم من الـ1000</h3>
    <div class="chips">${[5, 10, 15, 20].map(n => `<button class="chip ${S.settings.commonPerDay === n ? 'on' : ''}" onclick="setSet('commonPerDay',${n})">${n}</button>`).join('')}</div>
    <h3>مصطلحات شغل كل يوم</h3>
    <div class="chips">${[0, 3, 5, 8].map(n => `<button class="chip ${S.settings.workPerDay === n ? 'on' : ''}" onclick="setSet('workPerDay',${n})">${n}</button>`).join('')}</div>
    <h3>درس جرامر جديد كل</h3>
    <div class="chips">${[1, 2, 3].map(n => `<button class="chip ${S.settings.gramEvery === n ? 'on' : ''}" onclick="setSet('gramEvery',${n})">${n === 1 ? 'يوم' : n + ' أيام'}</button>`).join('')}</div>
    <h3>سرعة النطق</h3>
    <div class="chips">${[[0.7, 'بطيء'], [0.85, 'متوسط'], [1, 'عادي']].map(([r, t]) => `<button class="chip ${S.settings.rate === r ? 'on' : ''}" onclick="setSet('rate',${r});say('Hello, how are you today?')">${t}</button>`).join('')}</div>
    <p class="small muted">التغيير في عدد الكلمات بيبدأ من بكرة (أو دلوقتي لو لسه مبدأتش كلمات النهاردة).</p>
  </div>
  ${typeof syncCard === 'function' ? syncCard() : ''}
  <div class="card"><h2>نسخة احتياطية</h2>
    <p class="small muted">تقدر تنزّل ملف فيه كل تقدمك وترفعه تاني في أي وقت، حتى من غير حساب.</p>
    <div class="row"><button class="btn ghost sm" onclick="exportData()">نزّل نسخة من تقدمي</button>
    <label class="btn ghost sm">ارفع نسخة<input type="file" accept=".json" hidden onchange="importData(this.files[0])"></label>
    <button class="btn danger sm" onclick="resetAll()">ابدأ من الأول</button></div>
  </div>`;
}
function setSet(k, v) {
  S.settings[k] = v;
  if ((k === 'commonPerDay' || k === 'workPerDay' || k === 'gramEvery') && S.plan && !S.plan.learnDone) S.plan = null;
  save(); render();
}
function exportData() {
  const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `english-progress-${today()}.json`; a.click();
}
function importData(f) {
  if (!f) return;
  if (f.size > 2e6) { toast('الملف ده كبير أوي، مش نسخة من الموقع'); return; }
  f.text().then(t => {
    const raw = JSON.parse(t); if (!isObj(raw) || !isObj(raw.words) || !isObj(raw.settings)) throw 0;
    const d = cleanState(raw);
    return dialog({ title: 'ترفع النسخة دي؟', text: 'التقدم اللي في الملف هيحل مكان تقدمك الحالي، على الجهاز ده وفي حسابك.', ok: 'ارفعها' }).then(ok => {
      if (!ok) return;
      // resetAt بيخلّي المزامنة تعتمد الملف ومتدمجهوش مع القديم اللي على السيرفر
      S = Object.assign(DEFAULT(), d, { resetAt: Date.now(), plan: null, owner: S.owner }); save(); render(); toast('اترفع التقدم');
      if (typeof pushNow === 'function') pushNow(true);
    });
  }).catch(() => toast('الملف ده مش مظبوط'));
}
async function resetAll() {
  const online = typeof SYNC !== 'undefined' && SYNC.user;
  const ok = await dialog({
    title: 'تبدأ من الأول؟', danger: true, ok: 'امسح كل تقدمي',
    text: 'كل الكلمات والدروس والاختبارات هتتمسح من الجهاز ده ومن حسابك، ومش هترجع.' + (online ? ' اكتب كلمة السر بتاعة حسابك عشان نتأكد إنه إنت.' : ''),
    fields: online ? [{ label: 'كلمة السر', type: 'password', ltr: true, ac: 'current-password' }] : [],
    onOk: online ? ([p]) => verifyPassword(p) : null,
  });
  if (!ok) return;
  // resetAt بيقول للمزامنة إن ده مسح مقصود، فالتقدم القديم اللي على السيرفر أو على أجهزة تانية ميرجعش
  S = Object.assign(DEFAULT(), { resetAt: Date.now(), owner: S.owner, settings: S.settings });
  save(); TAB = 'today'; render(); window.scrollTo(0, 0);
  if (online) await pushNow(true);
  toast('اتمسح التقدم، ابدأ من النهاردة');
}

// ===================== تشغيل =====================
function boot() {
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', themeBtn);
  if (typeof initSync === 'function') initSync();
  render();
}
boot();
