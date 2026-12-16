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

-- المدير = إيميله في جدول admins ومتأكَّد
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins a join auth.users u on lower(u.email) = lower(a.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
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
language plpgsql security definer set search_path = public as $$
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
language sql stable security definer set search_path = public as $$
  select
    u.id, u.email::text,
    u.raw_user_meta_data->>'first_name', u.raw_user_meta_data->>'last_name', u.raw_user_meta_data->>'phone',
    coalesce(m.status, 'pending'),
    exists (select 1 from public.admins a where lower(a.email) = lower(u.email)),
    u.created_at, u.last_sign_in_at, p.updated_at,
    (select count(*) from jsonb_object_keys(coalesce(p.data->'words', '{}')))::int,
    (select count(*) from jsonb_each(coalesce(p.data->'words', '{}')) w where (w.value->>'b')::int >= 5)::int,
    (select count(*) from jsonb_object_keys(coalesce(p.data->'grammar', '{}')))::int,
    jsonb_array_length(coalesce(p.data->'active', '[]'))::int,
    jsonb_array_length(coalesce(p.data->'history', '[]'))::int,
    case when (p.data->'totals'->>'answers')::int > 0
         then round(100.0 * (p.data->'totals'->>'correct')::int / (p.data->'totals'->>'answers')::int)::int end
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
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if new_status not in ('approved', 'rejected', 'pending', 'disabled') then raise exception 'bad status'; end if;
  if target = auth.uid() then raise exception 'cannot change own status'; end if;
  insert into public.members (user_id, status, decided_at) values (target, new_status, now())
  on conflict (user_id) do update set status = excluded.status, decided_at = now();
end $$;
revoke all on function public.set_member_status(uuid, text) from public, anon;
grant execute on function public.set_member_status(uuid, text) to authenticated;
