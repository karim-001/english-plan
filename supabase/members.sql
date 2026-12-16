-- إدارة الأعضاء: المدير بيوافق على أي حساب جديد قبل ما يقدر يذاكر،
-- وصفحة الإدارة في الموقع بتقرا البيانات من الدوال اللي تحت (للمدير بس).
-- شغّل الملف ده مرة واحدة من SQL Editor في Supabase. تشغيله تاني مش بيبوّظ حاجة.

-- ===== المديرين =====
-- مفيش أي policy على الجدول ده، فمحدش يقدر يقراه أو يعدّله من الموقع
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
insert into public.admins (email) values ('karim.mohamedx01@gmail.com') on conflict do nothing;

-- ===== حالة كل عضو =====
create table if not exists public.members (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  status     text not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
alter table public.members enable row level security;
-- الحالات: مستني / مقبول / مرفوض / متعطل (اتقبل قبل كده والمدير عطّله)
alter table public.members drop constraint if exists members_status_check;
alter table public.members add constraint members_status_check
  check (status in ('pending', 'approved', 'rejected', 'disabled'));

-- دوال مساعدة في schema خاصة مش متاحة من الموقع:
-- بتقرا أرقام التقدم من غير ما تقع لو حد خزّن بيانات بايظة في حسابه
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create or replace function private.jnum(j jsonb) returns numeric
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'number' then (j::text)::numeric end;
$$;
create or replace function private.jkeys(j jsonb) returns int
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'object' then (select count(*)::int from jsonb_object_keys(j)) else 0 end;
$$;
create or replace function private.jlen(j jsonb) returns int
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'array' then jsonb_array_length(j) else 0 end;
$$;
create or replace function private.jmastered(j jsonb) returns int
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'object'
    then (select count(*)::int from jsonb_each(j) w where private.jnum(w.value->'b') >= 5) else 0 end;
$$;
create or replace function private.jaccuracy(t jsonb) returns int
language sql immutable set search_path = '' as $$
  select case when private.jnum(t->'answers') > 0
    then least(100, greatest(0, round(100 * coalesce(private.jnum(t->'correct'), 0) / private.jnum(t->'answers'))))::int end;
$$;

-- المدير = إيميله في جدول admins ومتأكَّد
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admins a join auth.users u on lower(u.email) = lower(a.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin()
      or exists (select 1 from public.members where user_id = auth.uid() and status = 'approved');
$$;

-- كل عضو يشوف حالته هو بس، والمدير يشوف الكل. محدش يعدّل حالته بنفسه.
revoke all on public.members from anon, authenticated;
grant select on public.members to authenticated;
drop policy if exists "read own status" on public.members;
create policy "read own status" on public.members
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

-- أي حساب جديد بيدخل "مستني الموافقة"، إلا المدير
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare adm boolean := exists (select 1 from public.admins where lower(email) = lower(new.email));
begin
  insert into public.members (user_id, status, decided_at)
  values (new.id, case when adm then 'approved' else 'pending' end, case when adm then now() end)
  on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_approved() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_approved() to authenticated;

-- الحسابات اللي كانت موجودة قبل الملف ده بتتقبل على طول عشان محدش يتقفل عليه
insert into public.members (user_id, status, decided_at)
select id, 'approved', now() from auth.users
on conflict (user_id) do nothing;

-- ===== التقدم: للأعضاء المقبولين بس، والمدير يقدر يقرا تقدم الكل =====
drop policy if exists "read own progress" on public.progress;
create policy "read own progress" on public.progress
  for select to authenticated using (((select auth.uid()) = user_id and public.is_approved()) or public.is_admin());

drop policy if exists "insert own progress" on public.progress;
create policy "insert own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id and public.is_approved());

drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id and public.is_approved())
  with check ((select auth.uid()) = user_id and public.is_approved());

-- ===== بيانات صفحة الإدارة (بترجع فاضي لأي حد مش مدير) =====
drop function if exists public.admin_users();
create function public.admin_users()
returns table (
  user_id uuid, email text, first_name text, last_name text, phone text, status text, is_admin boolean,
  signed_up timestamptz, last_sign_in timestamptz, last_save timestamptz,
  words int, mastered int, grammar int, active_days int, tests int, accuracy int
)
language sql stable security definer set search_path = '' as $$
  select
    u.id, u.email::text,
    u.raw_user_meta_data->>'first_name', u.raw_user_meta_data->>'last_name', u.raw_user_meta_data->>'phone',
    coalesce(m.status, 'pending'),
    exists (select 1 from public.admins a where lower(a.email) = lower(u.email)),
    u.created_at, u.last_sign_in_at, p.updated_at,
    private.jkeys(p.data->'words'), private.jmastered(p.data->'words'), private.jkeys(p.data->'grammar'),
    private.jlen(p.data->'active'), private.jlen(p.data->'history'), private.jaccuracy(p.data->'totals')
  from auth.users u
  left join public.members m on m.user_id = u.id
  left join public.progress p on p.user_id = u.id
  where public.is_admin()
  order by (coalesce(m.status, 'pending') = 'pending') desc, u.created_at desc;
$$;
revoke all on function public.admin_users() from public, anon;
grant execute on function public.admin_users() to authenticated;

-- قبول أو رفض أو تعطيل أو تفعيل عضو (للمدير بس، ومينفعش يغيّر حالته هو)
create or replace function public.set_member_status(target uuid, new_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if new_status not in ('approved', 'rejected', 'pending', 'disabled') then raise exception 'bad status'; end if;
  if target = auth.uid() then raise exception 'cannot change own status'; end if;
  insert into public.members (user_id, status, decided_at) values (target, new_status, now())
  on conflict (user_id) do update set status = excluded.status, decided_at = now();
end $$;
revoke all on function public.set_member_status(uuid, text) from public, anon;
grant execute on function public.set_member_status(uuid, text) to authenticated;

-- ===== رقم موبايل واحد وإيميل واحد لكل حساب =====
-- الرقم بيتوحّد قبل المقارنة: +201012345678 و 00201012345678 و 01012345678 نفس الرقم
create or replace function private.norm_phone(p text) returns text
language sql immutable set search_path = '' as $$
  select case
    when d = '' then null
    when d like '0020%' then '0' || substr(d, 5)
    when d like '20%' and length(d) = 12 then '0' || substr(d, 3)
    else d end
  from (select regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g') as d) s;
$$;
-- الإيميل بيتوحّد: حروف صغيرة، ومن غير +أي_حاجة، وفي Gmail من غير نقط
-- (karim.m+1@gmail.com و karimm@gmail.com بيروحوا لنفس الصندوق)
create or replace function private.norm_email(e text) returns text
language sql immutable set search_path = '' as $$
  select case when dom = '' or loc = '' then null else
    (case when dom in ('gmail.com', 'googlemail.com') then replace(loc, '.', '') else loc end)
    || '@' || (case when dom = 'googlemail.com' then 'gmail.com' else dom end) end
  from (select split_part(split_part(lower(trim(coalesce(e, ''))), '@', 1), '+', 1) as loc,
               split_part(lower(trim(coalesce(e, ''))), '@', 2) as dom) s;
$$;

alter table public.members add column if not exists phone text;
alter table public.members add column if not exists email_norm text;

-- الحسابات القديمة: لو فيه رقم أو إيميل متكرر، الحساب الأقدم بس هو اللي ياخده
update public.members m set phone = x.ph from (
  select id, ph, row_number() over (partition by ph order by created_at) as rn
  from (select id, private.norm_phone(raw_user_meta_data->>'phone') as ph, created_at from auth.users) s
  where ph is not null
) x
where x.id = m.user_id and x.rn = 1 and m.phone is null
  and not exists (select 1 from public.members o where o.phone = x.ph);

update public.members m set email_norm = x.em from (
  select id, em, row_number() over (partition by em order by created_at) as rn
  from (select id, private.norm_email(email) as em, created_at from auth.users) s
  where em is not null
) x
where x.id = m.user_id and x.rn = 1 and m.email_norm is null
  and not exists (select 1 from public.members o where o.email_norm = x.em);

create unique index if not exists members_phone_key on public.members (phone) where phone is not null;
create unique index if not exists members_email_norm_key on public.members (email_norm) where email_norm is not null;

-- قبل ما الحساب يتعمل أو يتعدّل: لو الرقم أو الإيميل مع حساب تاني، العملية بتترفض
create or replace function public.check_member_contact() returns trigger
language plpgsql security definer set search_path = '' as $$
declare ph text := private.norm_phone(new.raw_user_meta_data->>'phone');
        em text := private.norm_email(new.email);
begin
  if ph is not null and exists (select 1 from public.members where phone = ph and user_id <> new.id) then
    raise exception 'phone already used' using errcode = '23505';
  end if;
  if em is not null and exists (select 1 from public.members where email_norm = em and user_id <> new.id) then
    raise exception 'email already used' using errcode = '23505';
  end if;
  return new;
end $$;
drop trigger if exists check_member_contact on auth.users;
create trigger check_member_contact before insert or update of raw_user_meta_data, email on auth.users
  for each row execute function public.check_member_contact();

-- بعد ما الحساب يتعمل أو يتعدّل: نحفظ الرقم والإيميل الموحّدين (الفهرس الـ unique بيمنع أي سباق)
create or replace function public.sync_member_contact() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.members
     set phone = private.norm_phone(new.raw_user_meta_data->>'phone'), email_norm = private.norm_email(new.email)
   where user_id = new.id;
  return new;
end $$;
drop trigger if exists zz_sync_member_contact on auth.users;
create trigger zz_sync_member_contact after insert or update of raw_user_meta_data, email on auth.users
  for each row execute function public.sync_member_contact();
revoke all on function public.check_member_contact() from public, anon, authenticated;
revoke all on function public.sync_member_contact() from public, anon, authenticated;

-- الموقع بيسأل قبل التسجيل عشان يقول رسالة واضحة (المنع الحقيقي في الـ triggers اللي فوق)
create or replace function public.signup_check(p_email text, p_phone text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'email_taken',
      exists (select 1 from public.members where email_norm = private.norm_email(p_email) and user_id is distinct from auth.uid())
      or exists (select 1 from auth.users where lower(email) = lower(trim(p_email)) and id is distinct from auth.uid()),
    'phone_taken',
      exists (select 1 from public.members where phone = private.norm_phone(p_phone) and user_id is distinct from auth.uid())
  );
$$;
revoke all on function public.signup_check(text, text) from public;
grant execute on function public.signup_check(text, text) to anon, authenticated;

-- ===== حذف حساب نهائياً (للمدير بس) =====
-- بيمسح الحساب وتقدمه وحالته؛ مينفعش يمسح نفسه أو مدير تاني
create or replace function public.admin_delete_user(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if target = auth.uid() then raise exception 'cannot delete yourself'; end if;
  if exists (select 1 from auth.users u join public.admins a on lower(a.email) = lower(u.email) where u.id = target) then
    raise exception 'cannot delete an admin';
  end if;
  delete from auth.users where id = target;
end $$;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;
