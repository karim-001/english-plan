// ===================== صفحة الإدارة (للمدير بس) =====================
// البيانات جاية من دوال admin_users و set_member_status في Supabase،
// واللي بيرجعوا فاضي أو بيرفضوا لأي حد مش مدير (الحماية على السيرفر مش هنا).
const ADMIN = { rows: [], loaded: false, loading: false, error: '', filter: 'all', at: 0 };

async function loadAdmin(force) {
  if (!SB || !SYNC.admin || ADMIN.loading) return;
  if (!force && Date.now() - ADMIN.at < 15000) return;
  ADMIN.loading = true;
  const { data, error } = await SB.rpc('admin_users');
  ADMIN.loading = false; ADMIN.at = Date.now();
  if (error) ADMIN.error = /schema cache|does not exist/i.test(error.message) ? 'شغّل ملف members.sql في Supabase الأول' : 'مقدرناش نجيب البيانات: ' + error.message;
  else { ADMIN.rows = data || []; ADMIN.error = ''; ADMIN.loaded = true; }
  // متغيّرش الشاشة وسط جولة مذاكرة أو والمدير بيكتب
  if (!R && !document.querySelector('.modal')) render();
}

const fullName = r => [r.first_name, r.last_name].filter(Boolean).join(' ') || 'من غير اسم';
const fmtDate = d => d ? new Date(d).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
function ago(d) {
  if (!d) return 'لسه مبدأش';
  const days = Math.floor((new Date(today()) - new Date(new Date(d).toISOString().slice(0, 10))) / 864e5);
  return days <= 0 ? 'النهاردة' : days === 1 ? 'امبارح' : days <= 10 ? `من ${days} أيام` : `من ${days} يوم`;
}

function viewAdmin() {
  loadAdmin();
  if (!ADMIN.loaded) return `<div class="card"><h2>الإدارة</h2><p class="small ${ADMIN.error ? 'msg err' : 'muted'}">${ADMIN.error || 'بيحمّل...'}</p>
    ${ADMIN.error ? `<button class="btn ghost sm" onclick="loadAdmin(true)">جرب تاني</button>` : ''}</div>`;
  const rows = ADMIN.rows;
  const pending = rows.filter(r => r.status === 'pending');
  const members = rows.filter(r => r.status !== 'pending');
  const week = addDays(today(), -6);
  const activeWeek = rows.filter(r => r.status === 'approved' && r.last_save && new Date(r.last_save).toISOString().slice(0, 10) >= week).length;
  const shown = members.filter(r => ADMIN.filter === 'all' || r.status === ADMIN.filter);
  const counts = { all: members.length };
  for (const k of ['approved', 'disabled', 'rejected']) counts[k] = members.filter(r => r.status === k).length;
  return `
  <div class="card">
    <div class="row between"><h2>طلبات الانضمام</h2><span class="small muted num-t">${pending.length ? pending.length + ' مستني' : ''}</span></div>
    ${pending.length ? `<div class="wlist">${pending.map(r => `<div class="member">
      <div class="who"><b>${esc(fullName(r))}</b>
        <span class="small muted"><bdi dir="ltr">${esc(r.phone || '')}</bdi> · <bdi dir="ltr">${esc(r.email)}</bdi></span>
        <span class="small muted">طلب ${fmtDate(r.signed_up)}</span></div>
      <div class="row acts"><button class="btn sm" onclick="setMember('${r.user_id}','approved')">اقبل</button><button class="btn plain sm" onclick="setMember('${r.user_id}','rejected')">ارفض</button>${delBtn(r)}</div>
    </div>`).join('')}</div>` : '<p class="small muted" style="margin:0">مفيش طلبات جديدة</p>'}
  </div>
  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat"><b>${counts.approved}</b><span>حساب مفعّل</span></div>
    <div class="stat"><b>${activeWeek}</b><span>ذاكروا الأسبوع ده</span></div>
    <div class="stat"><b>${pending.length}</b><span>مستنيين</span></div>
  </div>
  <div class="card">
    <div class="row between"><h2>الأعضاء</h2><button class="link" onclick="loadAdmin(true)">تحديث</button></div>
    <div class="chips">${[['all', 'الكل'], ['approved', 'مفعّلين'], ['disabled', 'متعطلين'], ['rejected', 'مرفوضين']].map(([k, t]) =>
      `<button class="chip ${ADMIN.filter === k ? 'on' : ''}" onclick="ADMIN.filter='${k}';render()">${t} ${counts[k]}</button>`).join('')}</div>
    ${shown.length ? `<div class="wlist">${shown.map(memberRow).join('')}</div>` : '<p class="small muted">مفيش أعضاء هنا</p>'}
  </div>`;
}

function memberRow(r) {
  const me = SYNC.user && r.user_id === SYNC.user.id;
  const tag = r.is_admin ? '<span class="tag">المدير</span>'
    : r.status === 'disabled' ? '<span class="tag off">متعطل</span>'
    : r.status === 'rejected' ? '<span class="tag bad">مرفوض</span>' : '';
  const action = me || r.is_admin ? ''
    : r.status === 'approved' ? `<button class="btn plain sm" onclick="setMember('${r.user_id}','disabled')">تعطيل</button>`
    : r.status === 'disabled' ? `<button class="btn ghost sm" onclick="setMember('${r.user_id}','approved')">تفعيل</button>`
    : `<button class="btn ghost sm" onclick="setMember('${r.user_id}','approved')">اقبل</button>`;
  return `<div class="member">
    <div class="who"><span class="row" style="gap:8px"><b>${esc(fullName(r))}</b>${tag}</span>
      <span class="small muted"><bdi dir="ltr">${esc(r.phone || '')}</bdi>${r.phone ? ' · ' : ''}<bdi dir="ltr">${esc(r.email)}</bdi></span>
      ${r.status === 'approved' || r.status === 'disabled' ? `<span class="nums small num-t">
        <span><b>${r.words ?? 0}</b> كلمة</span><span><b>${r.mastered ?? 0}</b> محفوظة</span><span><b>${r.grammar ?? 0}</b> درس</span>
        <span><b>${r.active_days ?? 0}</b> يوم</span><span><b>${r.accuracy ?? '—'}${r.accuracy != null ? '%' : ''}</b> صح</span></span>
      <span class="small muted">آخر مذاكرة ${ago(r.last_save)} · اتسجل ${fmtDate(r.signed_up)}</span>` : ''}
    </div>
    ${action ? `<div class="row acts">${action}${delBtn(r)}</div>` : ''}
  </div>`;
}

// زرار الحذف: مش بيظهر للمدير ولا لحسابك إنت
const delBtn = r => r.is_admin || (SYNC.user && r.user_id === SYNC.user.id) ? ''
  : `<button class="btn danger sm" onclick="deleteMember('${r.user_id}')">حذف</button>`;

async function deleteMember(id) {
  const r = ADMIN.rows.find(x => x.user_id === id); if (!r) return;
  const name = esc(fullName(r));
  const ok = await dialog({
    title: `تحذف حساب ${name} نهائياً؟`, danger: true, ok: 'احذف نهائياً',
    text: `الحساب <bdi dir="ltr">${esc(r.email)}</bdi> وكل تقدمه هيتمسحوا ومش هيرجعوا. لو عايز توقفه بس، استخدم «تعطيل». اكتب كلمة السر بتاعتك عشان تأكد.`,
    fields: [{ label: 'كلمة السر بتاعتك', type: 'password', ac: 'current-password' }],
    onOk: async ([p]) => {
      const v = await verifyPassword(p); if (v !== true) return v;
      const { error } = await SB.rpc('admin_delete_user', { target: id });
      return error ? (/schema cache|does not exist/i.test(error.message) ? 'شغّل ملف members.sql الجديد في Supabase الأول' : 'مقدرناش نحذفه: ' + error.message) : true;
    },
  });
  if (!ok) return;
  ADMIN.rows = ADMIN.rows.filter(x => x.user_id !== id); render();
  toast('الحساب اتحذف');
  loadAdmin(true);
}

async function setMember(id, status) {
  const r = ADMIN.rows.find(x => x.user_id === id); if (!r) return;
  const name = esc(fullName(r));
  const q = status === 'approved' && r.status === 'disabled'
    ? { title: `تفعّل حساب ${name}؟`, text: 'هيقدر يدخل ويكمّل مذاكرة من مكان ما وقف.', ok: 'تفعيل' }
    : status === 'approved'
    ? { title: `تقبل ${name}؟`, text: 'هيقدر يدخل ويذاكر على الموقع على طول.', ok: 'اقبل' }
    : status === 'disabled'
    ? { title: `تعطّل حساب ${name}؟`, text: 'مش هيقدر يدخل الموقع لحد ما تفعّله تاني. تقدمه هيفضل محفوظ.', ok: 'تعطيل', danger: true }
    : { title: `ترفض ${name}؟`, text: 'مش هيقدر يستخدم الموقع. تقدر تقبله بعدين من قايمة المرفوضين.', ok: 'ارفض', danger: true };
  const ok = await dialog(Object.assign(q, {
    onOk: async () => {
      const { error } = await SB.rpc('set_member_status', { target: id, new_status: status });
      return error ? 'مقدرناش نحفظ: ' + error.message : true;
    },
  }));
  if (!ok) return;
  const prev = r.status; r.status = status; render();
  const done = status === 'disabled' ? 'الحساب اتعطل' : status === 'rejected' ? 'اترفض' : prev === 'disabled' ? 'الحساب اتفعّل' : 'اتقبل';
  loadAdmin(true);
  // إيميل للعضو لما يتقبل من الطلبات أو يترفض
  if (prev === 'pending' && (status === 'approved' || status === 'rejected')) toast(done + '. ' + await notifyMember(id));
  else toast(done);
}

// بيطلب من Edge Function «notify-member» تبعت الإيميل؛ بيرجّع جملة توصف اللي حصل
async function notifyMember(id) {
  try {
    const { error } = await SB.functions.invoke('notify-member', { body: { user_id: id } });
    if (!error) return 'وبعتناله إيميل';
    // FunctionsFetchError: الـ function مش متركّبة على Supabase أو مفيش نت
    if (error.name === 'FunctionsFetchError') return 'بس الإيميل موصلش، اتأكد إن خدمة الإيميل متركّبة على Supabase';
    return 'بس الإيميل موصلش';
  } catch (e) { return 'بس الإيميل موصلش'; }
}
