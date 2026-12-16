-- لوحة متابعة المستخدمين (ليك إنت بس من داشبورد Supabase)
-- متحطة في schema لوحدها اسمها reports ومش متاحة من الموقع،
-- عشان الإيميلات متتشافش من برّه.
-- محتاج ملف members.sql يكون اتشغل الأول (فيه دوال private.*).

create schema if not exists reports;

-- مفيش أي حد من الموقع (anon / authenticated) يقدر يوصل لها
revoke all on schema reports from public, anon, authenticated;

-- drop الأول عشان أعمدة الاسم والموبايل اتضافت في الأول (create or replace مينفعش يغيّر ترتيب الأعمدة)
drop view if exists reports.users_progress;

create view reports.users_progress as
select
  trim(coalesce(u.raw_user_meta_data->>'first_name', '') || ' ' ||
       coalesce(u.raw_user_meta_data->>'last_name', ''))               as "الاسم",
  u.raw_user_meta_data->>'phone'                                       as "الموبايل",
  u.email                                                              as "الإيميل",
  u.created_at                                                         as "اتسجل إمتى",
  u.last_sign_in_at                                                    as "آخر دخول",
  p.updated_at                                                         as "آخر حفظ",
  private.jkeys(p.data->'words')                                       as "كلمات اتعلمتها",
  private.jmastered(p.data->'words')                                   as "كلمات محفوظة",
  private.jkeys(p.data->'grammar')                                     as "دروس جرامر خلصتها",
  private.jlen(p.data->'active')                                       as "أيام ذاكرت فيها",
  private.jlen(p.data->'history')                                      as "اختبارات عملتها",
  private.jaccuracy(p.data->'totals')                                  as "نسبة الصح %"
from auth.users u
left join public.progress p on p.user_id = u.id
order by p.updated_at desc nulls last;

revoke all on reports.users_progress from public, anon, authenticated;
