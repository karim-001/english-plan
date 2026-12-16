// ===================== الحساب والحفظ الأونلاين (Supabase) =====================
// لازم تدخل بحساب عشان تستخدم الموقع. التقدم بيتحفظ على الجهاز الأول وبيتزامن مع الحساب.
const SB = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL && window.supabase)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
const SYNC = { user: null, ready: false, status: 'off', last: null, timer: null, busy: false, msg: '', member: null, admin: false, checked: false };
// آخر حساب دخل على الجهاز ده: بيسمح بالمذاكرة من غير نت لو المكتبة متحملتش
const OWNER_KEY = 'english-plan-owner';
let AUTHMODE = 'in';
// آخر حالة عضوية معروفة على الجهاز ده (id:status:admin) عشان يشتغل من غير نت
const MEMBER_KEY = 'english-plan-member';
const approved = () => SYNC.member === 'approved';

// بتجيب حالة العضو (مستني / مقبول / مرفوض) وهل هو المدير
async function checkMember() {
  if (!SB || !SYNC.user) return;
  const uid = SYNC.user.id;
  try {
    const [adm, mem] = await Promise.all([SB.rpc('is_admin'), SB.from('members').select('status').eq('user_id', uid).maybeSingle()]);
    const missing = e => e && (e.code === 'PGRST202' || e.code === 'PGRST205' || e.code === '42P01' || /does not exist|schema cache/i.test(e.message || ''));
    if (missing(adm.error) || missing(mem.error)) { SYNC.admin = false; SYNC.member = 'approved'; }  // ملف members.sql لسه متشغلش
    else {
      if (adm.error || mem.error) throw adm.error || mem.error;
      SYNC.admin = !!adm.data;
      SYNC.member = SYNC.admin ? 'approved' : (mem.data ? mem.data.status : 'pending');
    }
    STORE.setItem(MEMBER_KEY, `${uid}:${SYNC.member}:${SYNC.admin ? 1 : 0}`);
  } catch (e) {
    const c = (STORE.getItem(MEMBER_KEY) || '').split(':');
    if (c[0] === uid) { SYNC.member = c[1]; SYNC.admin = c[2] === '1'; }
    else SYNC.member = 'unknown';
  }
  SYNC.checked = true;
  if (SYNC.admin && typeof loadAdmin === 'function') loadAdmin();
}
async function recheckMember() {
  const b = $('.gate .btn'); if (b) b.disabled = true;
  await checkMember(); render();
  if (approved()) pullAndMerge(); else toast(SYNC.member === 'unknown' ? 'مفيش اتصال بالنت' : 'لسه مستني الموافقة');
}

function setSync(status, msg) {
  SYNC.status = status; SYNC.msg = msg || '';
  const el = $('#sync'); if (!el) return;
  const map = { off: '', ok: [UI.cloud, 'متزامن'], saving: [UI.cloud, 'بيحفظ'], err: [UI.cloudOff, 'مش متزامن'], offline: [UI.cloudOff, 'مفيش نت'] };
  const m = map[status];
  el.innerHTML = m ? `${m[0]}<span class="lbl">${m[1]}</span>` : ''; el.title = SYNC.msg || (m ? m[1] : '');
}

// دمج تقدمين (الجهاز + السيرفر) من غير ما حاجة تضيع
function mergeState(a, b) {
  if (!a) return b; if (!b) return a;
  const take = x => Object.assign(DEFAULT(), x, { plan: x.plan && x.plan.date === today() ? x.plan : null });
  // مسح مقصود (ابدأ من الأول أو رفع نسخة) أحدث من آخر حفظ في الناحية التانية: هو اللي يمشي
  if ((b.resetAt || 0) > (a.ts || 0)) return take(b);
  if ((a.resetAt || 0) > (b.ts || 0)) return a;
  // جهاز جديد لسه مفيهوش تقدم: ناخد اللي على السيرفر زي ما هو
  const fresh = s => !Object.keys(s.words || {}).length && !Object.keys(s.grammar || {}).length && !(s.history || []).length;
  if (fresh(a) && !fresh(b)) return take(b);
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
  out.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0) || undefined;
  out.ts = Math.max(a.ts || 0, b.ts || 0);
  return out;
}

async function pullAndMerge() {
  if (!SB || !SYNC.user || !approved()) return;
  if (!navigator.onLine) { setSync('offline'); return; }
  // تقدم حساب تاني كان على الجهاز ده: ميتدمجش مع الحساب ده
  if (S.owner && S.owner !== SYNC.user.id) S = DEFAULT();
  S.owner = SYNC.user.id;
  const { data, error } = await SB.from('progress').select('data').eq('user_id', SYNC.user.id).maybeSingle();
  if (error) { setSync('err', error.message); return; }
  if (data && data.data) {
    S = mergeState(S, cleanState(data.data)); S.owner = SYNC.user.id;
    STORE.setItem(KEY, JSON.stringify(S));
    if (!R) render();
  }
  await pushNow();
}

// force: يستنى لو فيه رفع شغال بدل ما يتخطى
async function pushNow(force) {
  if (!SB || !SYNC.user || !approved()) return;
  if (SYNC.busy) { if (!force) return; while (SYNC.busy) await new Promise(r => setTimeout(r, 100)); }
  if (!navigator.onLine) { setSync('offline'); return; }
  clearTimeout(SYNC.timer);
  SYNC.busy = true; setSync('saving');
  const { error } = await SB.from('progress').upsert({ user_id: SYNC.user.id, data: S, updated_at: new Date().toISOString() });
  SYNC.busy = false;
  if (error) { setSync('err', error.message); return; }
  SYNC.last = new Date(); setSync('ok');
}

// كل ما التقدم يتحفظ على الجهاز، بنرفعه بعد ثانيتين
function onSaved() {
  if (!SB || !SYNC.user || !approved()) return;
  clearTimeout(SYNC.timer); SYNC.timer = setTimeout(pushNow, 2000);
}

// ---------- شاشة الدخول ----------
const hasProfile = u => { const m = (u && u.user_metadata) || {}; return !!(m.first_name && m.last_name && m.phone); };
const fld = (id, label, type, ac, ltr, ph = '', val = '') => `<label class="fld"><span>${label}</span>${type === 'password'
  ? pwInput(`id="${id}" autocomplete="${ac}" ${ph ? `placeholder="${ph}"` : ''}`)
  : `<input id="${id}" type="${type}" autocomplete="${ac}" maxlength="${{ email: 254, tel: 20 }[type] || 50}" ${ltr ? 'dir="ltr"' : ''} ${ph ? `placeholder="${ph}"` : ''} value="${esc(val)}">`}</label>`;
const nameFields = (m = {}) => `<div class="fld-row">${fld('sb-first', 'الاسم الأول', 'text', 'given-name', false, '', m.first_name)}${fld('sb-last', 'الاسم الأخير', 'text', 'family-name', false, '', m.last_name)}</div>
  ${fld('sb-phone', 'رقم الموبايل', 'tel', 'tel', true, '01012345678', m.phone)}`;

// بترجع نص فاضي لو الموقع مفتوح، أو الشاشة اللي لازم تظهر بداله
function gateView() {
  if (!SB) return STORE.getItem(OWNER_KEY) && (STORE.getItem(MEMBER_KEY) || '').split(':')[1] === 'approved' ? '' : `<div class="gate card"><h2>محتاج نت</h2>
    <p class="small muted">أول مرة لازم تكون متصل بالنت عشان تدخل بحسابك. اتأكد من النت وجرب تاني.</p>
    <button class="btn big" onclick="location.reload()">جرب تاني</button></div>`;
  if (!SYNC.ready) return '<div class="gate"></div>';
  if (!SYNC.user) return authView();
  if (!hasProfile(SYNC.user)) return profileView();
  if (!SYNC.checked) return '<div class="gate"></div>';
  if (SYNC.member === 'pending') return waitView('حسابك مستني الموافقة',
    `اتعمل حسابك يا ${esc(SYNC.user.user_metadata.first_name)}. المدير لازم يوافق عليه الأول، وأول ما يوافق تقدر تبدأ تذاكر من هنا.`, true);
  if (SYNC.member === 'disabled') return waitView('حسابك متعطل', 'المدير عطّل الحساب ده. تقدمك محفوظ، وأول ما يتفعّل تاني هترجع تكمّل من مكانك.', true);
  if (SYNC.member === 'rejected') return waitView('حسابك متقبلش', 'المدير موافقش على الحساب ده. لو شايف إن فيه غلط، كلّم المدير.', false);
  if (SYNC.member === 'unknown') return waitView('محتاج نت', 'محتاجين نتأكد من حسابك أول مرة. اتأكد من النت وجرب تاني.', true);
  return '';
}
function waitView(title, text, retry) {
  return `<div class="gate card"><h2>${title}</h2>
    <p class="small muted">${text}</p>
    ${retry ? `<button class="btn big" onclick="recheckMember()">اتأكد تاني</button>` : ''}
    <button type="button" class="link" style="margin-top:16px;align-self:center;display:flex;margin-inline:auto" onclick="signOut(true)">خروج من الحساب</button></div>`;
}
function setAuthMode(m) {
  const email = $('#sb-email')?.value || '';
  AUTHMODE = m; render();
  if (email) $('#sb-email').value = email;
}
function authView() {
  const up = AUTHMODE === 'up';
  return `<div class="gate card">
    <h2>${up ? 'اعمل حسابك' : 'ادخل حسابك'}</h2>
    <p class="small muted">خطة يومية تذاكر بيها أشهر 1000 كلمة إنجليزي والجرامر من الصفر. تقدمك بيتحفظ في حسابك وتكمّل من أي جهاز.</p>
    <div class="seg"><button type="button" class="${up ? '' : 'on'}" onclick="setAuthMode('in')">دخول</button><button type="button" class="${up ? 'on' : ''}" onclick="setAuthMode('up')">حساب جديد</button></div>
    <form onsubmit="event.preventDefault();authAction('${up ? 'up' : 'in'}')" novalidate>
      ${up ? nameFields() : ''}
      ${fld('sb-email', 'الإيميل', 'email', 'email', true)}
      ${fld('sb-pass', 'كلمة السر', 'password', up ? 'new-password' : 'current-password', true, up ? '8 حروف على الأقل، فيها حروف وأرقام' : '')}
      <div id="sb-msg" class="small msg" role="alert"></div>
      <button type="button" id="sb-resend" class="link" hidden onclick="resendConfirm()">ابعت إيميل التفعيل تاني</button>
      <button class="btn big" type="submit" style="margin-top:16px">${up ? 'اعمل الحساب' : 'دخول'}</button>
      ${up ? '' : `<button type="button" class="link" style="margin-top:16px" onclick="authAction('reset')">نسيت كلمة السر</button>`}
    </form></div>`;
}
function profileView() {
  return `<div class="gate card"><h2>كمّل بياناتك</h2>
    <p class="small muted">محتاجين اسمك ورقم موبايلك عشان تكمّل. ده مرة واحدة بس.</p>
    <form onsubmit="event.preventDefault();saveProfile()" novalidate>
      ${nameFields(SYNC.user.user_metadata)}
      <div id="sb-msg" class="small msg" role="alert"></div>
      <button class="btn big" type="submit" style="margin-top:16px">احفظ وكمّل</button>
      <button type="button" class="link" style="margin-top:16px" onclick="signOut(true)">خروج من الحساب</button>
    </form></div>`;
}
function readProfile() {
  const f = ($('#sb-first')?.value || '').trim(), l = ($('#sb-last')?.value || '').trim();
  const ph = ($('#sb-phone')?.value || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-().]/g, '');
  if (f.length < 2) return 'اكتب اسمك الأول';
  if (l.length < 2) return 'اكتب اسمك الأخير';
  if (f.length > 50 || l.length > 50 || /[<>]/.test(f + l)) return 'الاسم فيه حروف مش مسموحة أو طويل أوي';
  if (!/^\+?\d{10,15}$/.test(ph)) return 'رقم الموبايل مش مظبوط، اكتبه كده: 01012345678';
  return { first_name: f, last_name: l, phone: normPhone(ph) };
}
// نفس توحيد الرقم اللي على السيرفر: +20 و 0020 بيبقوا 0
function normPhone(p) {
  const d = p.replace(/\D/g, '');
  return d.startsWith('0020') ? '0' + d.slice(4) : (d.startsWith('20') && d.length === 12) ? '0' + d.slice(2) : d;
}
const TAKEN = { email: 'الإيميل ده عليه حساب. ادخل منه، أو استخدم «نسيت كلمة السر».', phone: 'رقم الموبايل ده متسجل بيه حساب تاني', both: 'الإيميل أو رقم الموبايل ده متسجل بيه حساب تاني' };
// بنسأل السيرفر قبل التسجيل عشان نقول رسالة واضحة؛ المنع نفسه على السيرفر
async function contactTaken(email, phone) {
  const { data, error } = await SB.rpc('signup_check', { p_email: email || '', p_phone: phone || '' });
  if (error || !data) return '';
  return data.email_taken && email ? TAKEN.email : data.phone_taken ? TAKEN.phone : '';
}
// Supabase بيحدد عدد إيميلات التأكيد في الساعة
const MAIL_LIMIT = 'اتبعت إيميلات كتير في الساعة دي. استنى شوية وجرب تاني، أو كلّم المدير.';
const mailLimit = e => e && (e.code === 'over_email_send_rate_limit' || /email rate limit/i.test(e.message || ''));
const dbDup = e => e && /database error|already used|duplicate|23505/i.test(e.message || '');
// إعادة إرسال إيميل التفعيل: السيرفر بيعدّ (3 مرات لكل حساب، ودقيقة بين كل مرة)
function showResend(left) {
  const b = $('#sb-resend'); if (!b) return;
  b.hidden = left === 0;
  b.textContent = 'ابعت إيميل التفعيل تاني' + (left > 0 ? ` (فاضل ${left})` : '');
}
async function resendConfirm() {
  const email = ($('#sb-email')?.value || '').trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) { msg('اكتب الإيميل اللي عملت بيه الحساب'); return; }
  const b = $('#sb-resend'); if (b) b.disabled = true;
  try {
    const { data, error } = await SB.rpc('resend_confirm', { p_email: email });
    if (error || !data) { msg('حصلت مشكلة، جرب تاني بعد شوية'); return; }
    if (!data.allowed) {
      if (data.reason === 'max') { msg('بعتنا إيميل التفعيل 3 مرات، ودي أقصى حاجة. بص في Spam، أو كلّم المدير.'); showResend(0); }
      else if (data.reason === 'wait') msg(`استنى ${data.wait} ثانية وجرب تاني`);
      else if (data.reason === 'confirmed') { msg('الإيميل ده متأكد خلاص، ادخل من «دخول».', 'ok'); showResend(0); }
      else msg('مفيش حساب مستني تفعيل بالإيميل ده');
      return;
    }
    const { error: e2 } = await SB.auth.resend({ type: 'signup', email, options: { emailRedirectTo: location.origin + location.pathname } });
    if (e2) { msg(mailLimit(e2) ? MAIL_LIMIT : 'حصلت مشكلة: ' + e2.message); return; }
    msg(data.left ? `بعتنا إيميل التفعيل تاني. تقدر تطلبه ${data.left === 1 ? 'مرة كمان' : data.left === 2 ? 'مرتين كمان' : data.left + ' مرات كمان'}.` : 'بعتنا إيميل التفعيل تاني، ودي آخر مرة.', 'ok');
    showResend(data.left);
  } finally { if (b) b.disabled = false; }
}
function msg(t, kind = 'err') { const o = $('#sb-msg'); if (o) { o.textContent = t; o.className = 'small msg ' + kind; } }
function busy(on) { const b = $('.gate button[type=submit]'); if (b) b.disabled = on; }

// كلمة السر الجديدة: 8 حروف على الأقل وفيها حروف وأرقام
function passProblem(p) {
  if (p.length < 8) return 'كلمة السر لازم 8 حروف على الأقل';
  if (p.length > 72) return 'كلمة السر طويلة أوي';
  if (!/[A-Za-z\u0600-\u06FF]/.test(p) || !/[0-9٠-٩]/.test(p)) return 'كلمة السر لازم يكون فيها حروف وأرقام';
  return '';
}
// بعد 5 محاولات دخول غلط ورا بعض، الجهاز يستنى دقيقة (السيرفر كمان عنده حد خاص بيه)
const LOCK_KEY = 'english-plan-login-lock';
function lockLeft() {
  const [n, until] = (STORE.getItem(LOCK_KEY) || '0:0').split(':').map(Number);
  return Math.max(0, Math.ceil(((until || 0) - Date.now()) / 1000));
}
function loginFailed() {
  let [n] = (STORE.getItem(LOCK_KEY) || '0:0').split(':').map(Number); n = (n || 0) + 1;
  STORE.setItem(LOCK_KEY, `${n >= 5 ? 0 : n}:${n >= 5 ? Date.now() + 60000 : 0}`);
}

async function authAction(kind) {
  const email = ($('#sb-email')?.value || '').trim(), pass = $('#sb-pass')?.value || '';
  if (kind === 'in' && lockLeft()) { msg(`محاولات غلط كتير، استنى ${lockLeft()} ثانية وجرب تاني`); return; }
  let prof = null;
  if (kind === 'up') { prof = readProfile(); if (typeof prof === 'string') { msg(prof); return; } }
  if (!/^\S+@\S+\.\S+$/.test(email)) { msg(kind === 'reset' ? 'اكتب الإيميل الأول وبعدين دوس «نسيت كلمة السر»' : 'اكتب الإيميل صح'); return; }
  busy(true);
  try {
    if (kind === 'reset') {
      const { error } = await SB.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      error ? msg(mailLimit(error) ? MAIL_LIMIT : 'حصلت مشكلة: ' + error.message) : msg('بعتنالك إيميل فيه لينك تغيّر بيه كلمة السر.', 'ok');
      return;
    }
    if (kind === 'up') {
      const pp = passProblem(pass); if (pp) { msg(pp); return; }
      const taken = await contactTaken(email, prof.phone); if (taken) { msg(taken); return; }
      const { data, error } = await SB.auth.signUp({ email, password: pass, options: { data: prof, emailRedirectTo: location.origin + location.pathname } });
      if (error) { msg(/registered|exists/i.test(error.message) ? TAKEN.email : dbDup(error) ? TAKEN.both : mailLimit(error) ? MAIL_LIMIT : 'حصلت مشكلة: ' + error.message); return; }
      // Supabase بيرجّع نجاح وهمي لو الإيميل متسجل قبل كده؛ بنعرفه من إن الحساب ملوش identities
      if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) { msg(TAKEN.email); return; }
      if (!data.session) { msg('اتعمل الحساب. افتح الإيميل ودوس على لينك التأكيد، وبعدين ادخل من «دخول». لو الإيميل موصلش، بص في Spam.', 'ok'); showResend(); }
    } else {
      if (!pass) { msg('اكتب كلمة السر'); return; }
      const { error } = await SB.auth.signInWithPassword({ email, password: pass });
      if (error && /invalid/i.test(error.message)) loginFailed();
      if (!error) STORE.setItem(LOCK_KEY, '0:0');
      if (error) msg(/rate|too many/i.test(error.message) ? 'محاولات كتير، استنى شوية وجرب تاني' : /invalid/i.test(error.message) ? 'الإيميل أو كلمة السر غلط' : /confirm/i.test(error.message) ? 'لسه مأكدتش الإيميل. افتح الإيميل ودوس على لينك التأكيد.' : 'حصلت مشكلة: ' + error.message);
      if (error && /confirm/i.test(error.message)) showResend();
    }
  } catch (e) { msg('مفيش اتصال بالنت'); }
  finally { busy(false); }
}

async function saveProfile() {
  const prof = readProfile(); if (typeof prof === 'string') { msg(prof); return; }
  busy(true);
  try {
    const taken = await contactTaken('', prof.phone); if (taken) { msg(taken); return; }
    const { data, error } = await SB.auth.updateUser({ data: prof });
    if (error) { msg(dbDup(error) ? TAKEN.phone : 'حصلت مشكلة: ' + error.message); return; }
    SYNC.user = data.user; await checkMember(); render(); pullAndMerge();
  } catch (e) { msg('مفيش اتصال بالنت'); }
  finally { busy(false); }
}

// بتتأكد من كلمة السر بتاعة الحساب الحالي: true لو صح، أو رسالة الغلط
async function verifyPassword(p) {
  if (!p) return 'اكتب كلمة السر';
  if (!navigator.onLine) return 'محتاج نت عشان نتأكد من كلمة السر';
  const { error } = await SB.auth.signInWithPassword({ email: SYNC.user.email, password: p });
  return error ? (/invalid/i.test(error.message) ? 'كلمة السر غلط' : 'حصلت مشكلة: ' + error.message) : true;
}

async function changePassword(recovery) {
  const pw = (label, ac) => ({ label, type: 'password', ltr: true, ac });
  const ok = await dialog({
    title: recovery ? 'اختار كلمة سر جديدة' : 'تغيير كلمة السر',
    text: '8 حروف على الأقل، وفيها حروف وأرقام.',
    fields: [...(recovery ? [] : [pw('كلمة السر الحالية', 'current-password')]), pw('كلمة السر الجديدة', 'new-password'), pw('اكتبها تاني', 'new-password')],
    ok: 'غيّر كلمة السر',
    onOk: async vals => {
      const [p, q] = vals.slice(-2);
      const pp = passProblem(p); if (pp) return pp;
      if (p !== q) return 'كلمتين السر مش زي بعض';
      if (!recovery) { const v = await verifyPassword(vals[0]); if (v !== true) return v; }
      const { error } = await SB.auth.updateUser({ password: p });
      return error ? (/different/i.test(error.message) ? 'اختار كلمة سر غير القديمة' : 'مقدرناش نغيّرها: ' + error.message) : true;
    },
  });
  if (ok) toast('كلمة السر اتغيرت');
}

async function signOut(skipAsk, everywhere) {
  if (!skipAsk && !(await dialog(everywhere
    ? { title: 'تخرج من كل الأجهزة؟', text: 'هتخرج من الحساب على الموبايل والكمبيوتر وأي جهاز تاني داخل منه. استخدمها لو جهاز ضاع منك أو حد عرف كلمة السر، وبعدها غيّرها.', ok: 'اخرج من الكل', danger: true }
    : { title: 'تخرج من الحساب؟', text: 'تقدمك محفوظ في حسابك، وهيرجعلك أول ما تدخل تاني من أي جهاز.', ok: 'خروج' }))) return;
  if (SYNC.user && hasProfile(SYNC.user) && approved()) {
    await pushNow(true);
    if (SYNC.status !== 'ok') { toast('مقدرناش نحفظ آخر تقدم، اتأكد من النت وجرب تاني'); return; }
  }
  await SB.auth.signOut(everywhere ? { scope: 'global' } : undefined);
  // الجهاز ممكن يدخل عليه حد تاني، فبنشيل التقدم من عليه (هو محفوظ في الحساب)
  SYNC.user = null; SYNC.member = null; SYNC.admin = false; SYNC.checked = false;
  STORE.setItem(OWNER_KEY, ''); STORE.setItem(MEMBER_KEY, ''); S = DEFAULT(); STORE.setItem(KEY, JSON.stringify(S));
  AUTHMODE = 'in'; TAB = 'today'; setSync('off'); render();
}

function syncCard() {
  if (!SB || !SYNC.user) return `<div class="card"><h2>حسابك</h2><p class="small muted">مش قادر يوصل للسيرفر دلوقتي. تقدمك متسجل على الجهاز وهيتحفظ في حسابك أول ما النت يرجع.</p></div>`;
  const m = SYNC.user.user_metadata || {};
  return `<div class="card"><h2>حسابك</h2>
    <div class="hist acct">
      <div><span class="muted">الاسم</span><span>${esc(m.first_name)} ${esc(m.last_name)}</span></div>
      <div><span class="muted">الموبايل</span><bdi dir="ltr">${esc(m.phone)}</bdi></div>
      <div><span class="muted">الإيميل</span><bdi dir="ltr">${esc(SYNC.user.email)}</bdi></div>
    </div>
    <p class="small muted">${SYNC.status === 'ok' && SYNC.last ? 'تقدمك بيتحفظ في حسابك لوحده. آخر حفظ ' + SYNC.last.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }) : SYNC.status === 'err' ? 'آخر محاولة حفظ فشلت، هنحاول تاني' : SYNC.status === 'offline' ? 'مفيش نت دلوقتي، هنحفظ أول ما يرجع' : 'تقدمك بيتحفظ في حسابك لوحده'}</p>
    <div class="row"><button class="btn ghost sm" onclick="pullAndMerge().then(()=>toast('اتزامن'))">زامن دلوقتي</button><button class="btn ghost sm" onclick="changePassword()">غيّر كلمة السر</button><button class="btn plain sm" onclick="signOut()">خروج</button></div>
    <button class="link" style="margin-top:12px" onclick="signOut(false, true)">اخرج من كل الأجهزة</button></div>`;
}

function initSync() {
  if (!SB) return;
  SB.auth.onAuthStateChange((event, session) => {
    const was = SYNC.user && SYNC.user.id;
    SYNC.user = session ? session.user : null; SYNC.ready = true;
    if (SYNC.user) STORE.setItem(OWNER_KEY, SYNC.user.id);
    if (event === 'PASSWORD_RECOVERY') setTimeout(() => changePassword(true), 300);
    const changed = (SYNC.user && SYNC.user.id) !== was;
    if (changed) { SYNC.checked = false; SYNC.admin = false; SYNC.member = null; }
    if (SYNC.user && changed) setTimeout(async () => { await checkMember(); if (!R) render(); pullAndMerge(); }, 0);
    if (!SYNC.user) setSync('off');
    // متعملش render وسط جولة مذاكرة؛ الشاشة هتتحدث لما تخلص
    if (!R && (event === 'INITIAL_SESSION' || event === 'USER_UPDATED' || changed)) setTimeout(render, 0);
  });
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') { if (SYNC.user) pushNow(); return; }
    // اللي مستني الموافقة: نشوف لو المدير وافق وهو برّه الصفحة
    if (SYNC.user && SYNC.checked && !approved()) { await checkMember(); if (!R) render(); }
    pullAndMerge();
    if (SYNC.admin && typeof loadAdmin === 'function') loadAdmin();
  });
  window.addEventListener('online', () => pullAndMerge());
}
