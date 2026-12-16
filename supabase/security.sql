-- حماية إضافية لقاعدة البيانات. شغّله بعد schema.sql و members.sql.
-- تشغيله أكتر من مرة مش بيبوّظ حاجة.

-- ===== جدول التقدم =====
-- الزوار من غير حساب (anon) ملهمش أي صلاحية عليه خالص
revoke all on public.progress from anon;
-- محدش يمسح صف من الموقع (المسح بيحصل بس لو الحساب نفسه اتمسح)
revoke delete, truncate on public.progress from authenticated;

-- التقدم لازم يكون object، ومش أكبر من 1 ميجا، عشان محدش يملا السيرفر ببيانات زبالة.
-- not valid: بيتطبق على أي حفظ جديد من غير ما يقفل الصفوف القديمة.
alter table public.progress drop constraint if exists progress_data_shape;
alter table public.progress add constraint progress_data_shape
  check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 1000000) not valid;

-- ===== بيانات الحساب (الاسم والموبايل) =====
-- المستخدم يقدر يغيّر بياناته من غير الموقع (بالـ API على طول)، فبنتأكد منها على السيرفر:
-- الاسم مش أطول من 50 حرف ومفيهوش < أو >، والموبايل أرقام بس، والبيانات كلها صغيرة
create or replace function public.check_user_meta() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if pg_column_size(m) > 4096
     or length(coalesce(m->>'first_name', '')) > 50
     or length(coalesce(m->>'last_name', '')) > 50
     or coalesce(m->>'first_name', '') ~ '[<>]'
     or coalesce(m->>'last_name', '') ~ '[<>]'
     or (m ? 'phone' and coalesce(m->>'phone', '') !~ '^\+?[0-9]{10,15}$') then
    raise exception 'invalid profile data' using errcode = '22023';
  end if;
  return new;
end $$;
revoke all on function public.check_user_meta() from public, anon, authenticated;
drop trigger if exists check_user_meta on auth.users;
create trigger check_user_meta before insert or update of raw_user_meta_data on auth.users
  for each row execute function public.check_user_meta();

-- ===== جدول المديرين =====
-- مقفول تماماً من الموقع؛ بيتعدّل بس من SQL Editor
revoke all on public.admins from anon, authenticated;
