-- لوحة متابعة المستخدمين (ليك إنت بس من داشبورد Supabase)
-- متحطة في schema لوحدها اسمها reports ومش متاحة من الموقع،
-- عشان الإيميلات متتشافش من برّه.

create schema if not exists reports;

-- مفيش أي حد من الموقع (anon / authenticated) يقدر يوصل لها
revoke all on schema reports from public, anon, authenticated;

create or replace view reports.users_progress as
select
  u.email                                                              as "الإيميل",
  u.created_at                                                         as "اتسجل إمتى",
  u.last_sign_in_at                                                    as "آخر دخول",
  p.updated_at                                                         as "آخر حفظ",
  (select count(*) from jsonb_object_keys(coalesce(p.data->'words', '{}')))        as "كلمات اتعلمتها",
  (select count(*) from jsonb_each(coalesce(p.data->'words', '{}')) w
     where (w.value->>'b')::int >= 5)                                  as "كلمات محفوظة",
  (select count(*) from jsonb_object_keys(coalesce(p.data->'grammar', '{}')))      as "دروس جرامر خلصتها",
  jsonb_array_length(coalesce(p.data->'active', '[]'))                 as "أيام ذاكرت فيها",
  jsonb_array_length(coalesce(p.data->'history', '[]'))                as "اختبارات عملتها",
  case when (p.data->'totals'->>'answers')::int > 0
       then round(100.0 * (p.data->'totals'->>'correct')::int / (p.data->'totals'->>'answers')::int)
  end                                                                  as "نسبة الصح %"
from auth.users u
left join public.progress p on p.user_id = u.id
order by p.updated_at desc nulls last;

revoke all on reports.users_progress from public, anon, authenticated;
