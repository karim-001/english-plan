// Edge Function: notify-member
// بتبعت إيميل للعضو لما المدير يقبل حسابه أو يرفضه.
// الموقع بيبعت user_id بس؛ الحالة والإيميل والاسم بيتقروا من قاعدة البيانات، فمحدش يقدر يبعت كلام من عنده.
//
// الإعدادات (Edge Functions → Secrets في Supabase):
//   GMAIL_USER          الإيميل اللي هيبعت منه (مثلاً karim.mohamedx01@gmail.com)
//   GMAIL_APP_PASSWORD  App Password من حساب جوجل (مش كلمة السر العادية)
//   SITE_URL            لينك الموقع، مثلاً https://karim-001.github.io/english-plan/
// أو بدل Gmail: RESEND_API_KEY و MAIL_FROM (لو عندك دومين متأكَّد في Resend)
// SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY بيتحطوا لوحدهم في Supabase.
//
// مهم: اقفل «Verify JWT with legacy secret» في إعدادات الـ function.
// المشروع بيستخدم مفاتيح JWT الجديدة، والبوابة بترفض توكن المستخدم لو الإعداد ده شغال.
// الكود هنا بيتأكد من المستخدم بنفسه (auth.getUser) ومن إنه المدير، فمحدش يقدر يستخدمها من غير تسجيل دخول.

import { createClient } from "npm:@supabase/supabase-js@2.120.1";
import nodemailer from "npm:nodemailer@6.9.16";

const ALLOWED_ORIGINS = ["https://karim-001.github.io", "http://localhost:8765"];

function cors(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const json = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

// @template-start
const escHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// شكل الإيميل: نفس ألوان الموقع (ورق دافي وحبر أخضر)، من اليمين للشمال
function buildEmail(kind, firstName, siteUrl) {
  const name = escHtml(firstName || "");
  const hi = name ? `أهلاً ${name}،` : "أهلاً،";
  const c = kind === "approved"
    ? {
      subject: "حسابك في خطة الإنجليزي اتقبل",
      title: "حسابك اتقبل",
      lines: ["المدير وافق على حسابك في خطة الإنجليزي، وتقدر تبدأ تذاكر من النهاردة.",
        "كل يوم هتلاقي خطة صغيرة: مراجعة للقديم، وكلمات جديدة، ودرس جرامر، واختبار قصير."],
      button: "ابدأ المذاكرة",
    }
    : {
      subject: "بخصوص طلب انضمامك لخطة الإنجليزي",
      title: "طلبك متقبلش",
      lines: ["للأسف المدير موافقش على طلب انضمامك لخطة الإنجليزي.",
        "لو شايف إن فيه غلط، رد على الإيميل ده أو كلّم المدير."],
      button: "",
    };
  const url = escHtml(siteUrl);
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#f7f4ee;font-family:Tahoma,'Segoe UI',Arial,sans-serif;color:#1f1b16">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f4ee;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fdfbf7;border:1px solid #e7e1d6;border-radius:16px">
<tr><td dir="rtl" style="padding:32px 28px;text-align:right">
<p style="margin:0 0 24px;font-size:14px;color:#7b7266">خطة الإنجليزي</p>
<h1 style="margin:0 0 16px;font-size:22px;font-weight:600;color:#1f1b16">${c.title}</h1>
<p style="margin:0 0 12px;font-size:16px;line-height:1.8">${hi}</p>
${c.lines.map((l) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.8;color:#5e554a">${l}</p>`).join("")}
${c.button ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px"><tr><td style="background:#0f6b5f;border-radius:10px">
<a href="${url}" style="display:inline-block;padding:12px 28px;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600">${c.button}</a></td></tr></table>
<p style="margin:16px 0 0;font-size:13px;color:#7b7266">أو افتح اللينك ده: <a href="${url}" style="color:#0f6b5f" dir="ltr">${url}</a></p>` : ""}
</td></tr></table>
<p style="margin:16px 0 0;font-size:12px;color:#7b7266">الإيميل ده اتبعت لوحده من موقع خطة الإنجليزي.</p>
</td></tr></table></body></html>`;
  const text = [c.title, "", firstName ? `أهلاً ${firstName}،` : "أهلاً،", ...c.lines, ...(c.button ? ["", siteUrl] : [])].join("\n");
  return { subject: c.subject, html, text };
}
// @template-end

async function sendMail(to: string, mail: { subject: string; html: string; text: string }) {
  const resendKey = Deno.env.get("RESEND_API_KEY"), from = Deno.env.get("MAIL_FROM");
  if (resendKey && from) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject: mail.subject, html: mail.html, text: mail.text }),
    });
    if (!r.ok) throw new Error(`resend ${r.status}: ${await r.text()}`);
    return;
  }
  const user = Deno.env.get("GMAIL_USER"), pass = Deno.env.get("GMAIL_APP_PASSWORD");
  if (!user || !pass) throw new Error("mail is not configured");
  // بورت 465 (SSL): Supabase بيقفل 25 و 587
  const transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
  await transport.sendMail({ from: `"خطة الإنجليزي" <${user}>`, to, subject: mail.subject, html: mail.html, text: mail.text });
}

// المفتاح السري بيتحط لوحده في Supabase (الاسم القديم أو الجديد)
function serviceKey(): string {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try { return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? ""; } catch { return ""; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { error: "method not allowed" });
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 1) اللي بيطلب لازم يكون المدير: إيميله في جدول admins ومتأكَّد
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: caller, error: authErr } = await admin.auth.getUser(token);
    const me = caller?.user;
    if (!me?.email || !me.email_confirmed_at) {
      console.warn("notify-member: not signed in", authErr?.message ?? "no confirmed email");
      return json(req, 401, { error: "not signed in" });
    }
    // مقارنة مظبوطة بالحرف (مش ilike، عشان _ و % ميتحسبوش رموز)
    const { data: admins } = await admin.from("admins").select("email");
    const isAdmin = (admins ?? []).some((a) => String(a.email).toLowerCase() === me.email!.toLowerCase());
    if (!isAdmin) { console.warn("notify-member: not admin"); return json(req, 403, { error: "not allowed" }); }

    // 2) العضو وحالته من قاعدة البيانات
    const body = await req.json().catch(() => ({}));
    const id = String(body.user_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json(req, 400, { error: "bad user_id" });
    const { data: member } = await admin.from("members").select("status").eq("user_id", id).maybeSingle();
    const kind = member?.status === "approved" ? "approved" : member?.status === "rejected" ? "rejected" : null;
    if (!kind) return json(req, 409, { error: "no email for this status" });
    const { data: target, error: getErr } = await admin.auth.admin.getUserById(id);
    if (getErr || !target?.user?.email) return json(req, 404, { error: "user not found" });

    // 3) الإيميل
    const siteUrl = Deno.env.get("SITE_URL") ?? "https://karim-001.github.io/english-plan/";
    const first = String(target.user.user_metadata?.first_name ?? "").slice(0, 50);
    await sendMail(target.user.email, buildEmail(kind, first, siteUrl));
    return json(req, 200, { sent: true, kind });
  } catch (e) {
    console.error(e);
    return json(req, 500, { error: String((e as Error)?.message ?? e) });
  }
});
