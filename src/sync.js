// ===================== الحفظ الأونلاين (Supabase) =====================
// الموقع بيشتغل عادي من غير نت؛ لو مسجل دخول، التقدم بيتزامن مع السيرفر.
const SB = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL && window.supabase)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
const SYNC = { user: null, status: 'off', last: null, timer: null, busy: false, msg: '' };

function setSync(status, msg) {
  SYNC.status = status; SYNC.msg = msg || '';
  const el = $('#sync'); if (!el) return;
  const map = { off: '', ok: '☁️ متزامن', saving: '☁️ بيحفظ...', err: '⚠️ مش متزامن', offline: '⚠️ مفيش نت' };
  el.textContent = map[status] || ''; el.title = SYNC.msg;
}

// دمج تقدمين (الجهاز + السيرفر) من غير ما حاجة تضيع
function mergeState(a, b) {
  if (!a) return b; if (!b) return a;
  // جهاز جديد لسه مفيهوش تقدم: ناخد اللي على السيرفر زي ما هو
  const fresh = s => !Object.keys(s.words || {}).length && !Object.keys(s.grammar || {}).length && !(s.history || []).length;
  if (fresh(a) && !fresh(b)) return Object.assign(DEFAULT(), b, { plan: b.plan && b.plan.date === today() ? b.plan : null });
  if (fresh(b)) return a;
  const newer = (b.ts || 0) > (a.ts || 0) ? b : a;
  const out = Object.assign(DEFAULT(), newer);
  out.words = {};
  for (const id of new Set([...Object.keys(a.words || {}), ...Object.keys(b.words || {})])) {
    const x = (a.words || {})[id], y = (b.words || {})[id];
    if (!x || !y) { out.words[id] = x || y; continue; }
    const nx = x.c + x.x, ny = y.c + y.x;
    out.words[id] = nx !== ny ? (nx > ny ? x : y) : ((y.last || '') > (x.last || '') ? y : x);
  }
  out.grammar = {};
  for (const g of [a.grammar || {}, b.grammar || {}]) for (const k in g) if (!out.grammar[k] || g[k] < out.grammar[k]) out.grammar[k] = g[k];
  out.active = [...new Set([...(a.active || []), ...(b.active || [])])].sort();
  const seen = new Set();
  out.history = [...(a.history || []), ...(b.history || [])]
    .filter(h => { const k = JSON.stringify(h); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((p, q) => (q.date || '').localeCompare(p.date || '')).slice(0, 60);
  out.totals = { answers: Math.max(a.totals?.answers || 0, b.totals?.answers || 0), correct: Math.max(a.totals?.correct || 0, b.totals?.correct || 0) };
  out.start = [a.start, b.start].filter(Boolean).sort()[0] || today();
  const pa = a.plan, pb = b.plan;
  if (pa && pb && pa.date === pb.date) {
    // الخطة اللي اتذاكرت كلماتها هي اللي تكمل؛ لو ولا واحدة، الخطة تتعمل من جديد
    const base = pa.learnDone ? pa : pb.learnDone ? pb : null;
    out.plan = base && Object.assign({}, base, {
      learnDone: pa.learnDone || pb.learnDone, reviewDone: pa.reviewDone || pb.reviewDone,
      gramDone: pa.gramDone || pb.gramDone, quizDone: pa.quizDone || pb.quizDone,
    });
  } else out.plan = [pa, pb].filter(Boolean).sort((p, q) => q.date.localeCompare(p.date))[0] || null;
  out.settings = Object.assign(DEFAULT().settings, newer.settings);
  out.ts = Math.max(a.ts || 0, b.ts || 0);
  return out;
}

async function pullAndMerge() {
  if (!SB || !SYNC.user) return;
  if (!navigator.onLine) { setSync('offline'); return; }
  const { data, error } = await SB.from('progress').select('data').eq('user_id', SYNC.user.id).maybeSingle();
  if (error) { setSync('err', error.message); return; }
  if (data && data.data) {
    const merged = mergeState(S, data.data);
    S = merged; STORE.setItem(KEY, JSON.stringify(S));
    if (!R) render();
  }
  await pushNow();
}

async function pushNow() {
  if (!SB || !SYNC.user || SYNC.busy) return;
  if (!navigator.onLine) { setSync('offline'); return; }
  SYNC.busy = true; setSync('saving');
  const { error } = await SB.from('progress').upsert({ user_id: SYNC.user.id, data: S, updated_at: new Date().toISOString() });
  SYNC.busy = false;
  if (error) { setSync('err', error.message); return; }
  SYNC.last = new Date(); setSync('ok');
}

// كل ما التقدم يتحفظ على الجهاز، بنرفعه بعد ثانيتين
function onSaved() {
  if (!SB || !SYNC.user) return;
  clearTimeout(SYNC.timer); SYNC.timer = setTimeout(pushNow, 2000);
}

async function authAction(kind) {
  const email = ($('#sb-email')?.value || '').trim(), pass = $('#sb-pass')?.value || '';
  const out = $('#sb-msg'); const say = t => { if (out) out.textContent = t; };
  if (!email) { say('اكتب الإيميل.'); return; }
  try {
    if (kind === 'reset') {
      const { error } = await SB.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      say(error ? 'حصلت مشكلة: ' + error.message : 'بعتنالك إيميل فيه لينك تغيّر بيه كلمة السر.'); return;
    }
    if (pass.length < 6) { say('كلمة السر لازم 6 حروف على الأقل.'); return; }
    if (kind === 'up') {
      const { data, error } = await SB.auth.signUp({ email, password: pass, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) { say('حصلت مشكلة: ' + error.message); return; }
      if (!data.session) say('اتعمل الحساب ✅ افتح الإيميل ودوس على لينك التأكيد، وبعدين ادخل من هنا.');
    } else {
      const { error } = await SB.auth.signInWithPassword({ email, password: pass });
      if (error) say(/invalid/i.test(error.message) ? 'الإيميل أو كلمة السر غلط.' : /confirm/i.test(error.message) ? 'لسه مأكدتش الإيميل. افتح الإيميل ودوس على لينك التأكيد.' : 'حصلت مشكلة: ' + error.message);
    }
  } catch (e) { say('مفيش اتصال بالنت.'); }
}

async function signOut() {
  if (!confirm('هتخرج من الحساب. تقدمك هيفضل على الجهاز ده ومتسجل أونلاين. موافق؟')) return;
  await SB.auth.signOut(); SYNC.user = null; setSync('off'); render();
}

function syncCard() {
  if (!SB) return `<div class="card"><h2>الحفظ الأونلاين</h2><p class="small muted">${typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL ? 'مش قادر يوصل للسيرفر دلوقتي (اتأكد من النت). الموقع شغال عادي والتقدم متسجل على الجهاز.' : 'لسه مش متفعّل.'}</p></div>`;
  if (SYNC.user) return `<div class="card"><h2>الحفظ الأونلاين ☁️</h2>
    <p class="small">داخل بـ <b dir="ltr">${esc(SYNC.user.email)}</b>. تقدمك بيتحفظ أونلاين لوحده، وتقدر تفتح الموقع من أي جهاز وتدخل بنفس الحساب.</p>
    <p class="small muted">${SYNC.status === 'ok' && SYNC.last ? 'آخر حفظ: ' + SYNC.last.toLocaleTimeString('ar-EG') : SYNC.status === 'err' ? 'آخر محاولة حفظ فشلت، هنحاول تاني.' : SYNC.status === 'offline' ? 'مفيش نت دلوقتي، هنحفظ أول ما يرجع.' : ''}</p>
    <div class="row"><button class="btn ghost" onclick="pullAndMerge().then(()=>toast('اتزامن ✅'))">زامن دلوقتي</button><button class="btn plain" onclick="signOut()">خروج</button></div></div>`;
  return `<div class="card"><h2>الحفظ الأونلاين ☁️</h2>
    <p class="small muted">ادخل بحساب عشان تقدمك يتحفظ أونلاين وتكمّل من الموبايل أو اللابتوب. التقدم اللي على الجهاز ده هيتدمج مع الحساب، مفيش حاجة هتضيع.</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      <input type="email" id="sb-email" placeholder="الإيميل" dir="ltr" autocomplete="email">
      <input type="password" id="sb-pass" placeholder="كلمة السر (6 حروف على الأقل)" dir="ltr" autocomplete="current-password">
      <div class="row"><button class="btn grow" onclick="authAction('in')">دخول</button><button class="btn ghost grow" onclick="authAction('up')">حساب جديد</button></div>
      <button class="btn plain small" onclick="authAction('reset')">نسيت كلمة السر</button>
      <div id="sb-msg" class="small"></div>
    </div></div>`;
}

function initSync() {
  if (!SB) return;
  SB.auth.onAuthStateChange((event, session) => {
    const was = SYNC.user && SYNC.user.id;
    SYNC.user = session ? session.user : null;
    if (event === 'PASSWORD_RECOVERY') {
      setTimeout(async () => {
        const p = prompt('اكتب كلمة السر الجديدة (6 حروف على الأقل):');
        if (p && p.length >= 6) { const { error } = await SB.auth.updateUser({ password: p }); toast(error ? 'مقدرناش نغيّرها: ' + error.message : 'كلمة السر اتغيرت ✅'); }
      }, 300);
    }
    if (SYNC.user && SYNC.user.id !== was) setTimeout(() => { pullAndMerge(); if (!R) render(); }, 0);
    if (!SYNC.user) setSync('off');
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullAndMerge(); else if (SYNC.user) pushNow(); });
  window.addEventListener('online', () => pullAndMerge());
}
