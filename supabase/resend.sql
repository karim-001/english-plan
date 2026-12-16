-- إعادة إرسال إيميل التفعيل: 3 مرات بس لكل حساب، ودقيقة على الأقل بين كل مرة
-- شغّله في SQL Editor بعد members.sql. ينفع يتشغل أكتر من مرة.

create table if not exists private.resend_log (
  user_id uuid primary key references auth.users (id) on delete cascade,
  sent int not null default 0,
  last_at timestamptz
);
revoke all on private.resend_log from public, anon, authenticated;

-- الموقع بيسأل هنا قبل ما يطلب من Supabase يبعت الإيميل تاني.
-- بيرجّع: allowed (ينفع يبعت)، left (فاضل كام مرة)، reason لو مينفعش، wait (ثواني لو لازم يستنى)
create or replace function public.resend_confirm(p_email text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  max_sends constant int := 3;
  uid uuid; confirmed boolean; n int; last timestamptz;
begin
  select u.id, u.email_confirmed_at is not null into uid, confirmed
    from auth.users u where lower(u.email) = lower(trim(p_email)) limit 1;
  if uid is null then return jsonb_build_object('allowed', false, 'reason', 'none'); end if;
  if confirmed then return jsonb_build_object('allowed', false, 'reason', 'confirmed'); end if;

  insert into private.resend_log (user_id) values (uid) on conflict (user_id) do nothing;
  select sent, last_at into n, last from private.resend_log where user_id = uid for update;
  if n >= max_sends then return jsonb_build_object('allowed', false, 'reason', 'max', 'left', 0); end if;
  if last is not null and last > now() - interval '60 seconds' then
    return jsonb_build_object('allowed', false, 'reason', 'wait', 'left', max_sends - n,
      'wait', ceil(extract(epoch from (last + interval '60 seconds' - now())))::int);
  end if;

  update private.resend_log set sent = sent + 1, last_at = now() where user_id = uid;
  return jsonb_build_object('allowed', true, 'left', max_sends - n - 1);
end $$;
revoke all on function public.resend_confirm(text) from public;
grant execute on function public.resend_confirm(text) to anon, authenticated;
