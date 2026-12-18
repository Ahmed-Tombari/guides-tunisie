import { Mail } from "./email.service";

type Locale = "fr" | "en" | "de" | "ar";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const oneLine = (s: unknown) => String(s ?? "").replace(/[\r\n\u2028\u2029]+/g, " ").trim().slice(0, 120);

const T: Record<Locale, Record<string, string>> = {
  fr: { subject: "Votre demande a bien été reçue", hello: "Bonjour {name},", contact: "Merci pour votre message. Walid vous répondra personnellement dans les 24 heures.", call: "Merci pour votre demande d'appel. Walid vous confirmera l'horaire très prochainement.", recap: "Récapitulatif", sign: "À bientôt en Tunisie,", cSubject: "Votre appel est confirmé", cBody: "Walid a accepté votre demande d'appel et vous contactera.", date: "Date souhaitée", method: "Méthode", message: "Votre message" },
  en: { subject: "Your request has been received", hello: "Hello {name},", contact: "Thank you for your message. Walid will reply to you personally within 24 hours.", call: "Thank you for your call request. Walid will confirm the time shortly.", recap: "Summary", sign: "See you soon in Tunisia,", cSubject: "Your call is confirmed", cBody: "Walid has accepted your call request and will contact you.", date: "Preferred date", method: "Method", message: "Your message" },
  de: { subject: "Ihre Anfrage ist eingegangen", hello: "Hallo {name},", contact: "Vielen Dank für Ihre Nachricht. Walid antwortet Ihnen persönlich innerhalb von 24 Stunden.", call: "Vielen Dank für Ihre Anfrage. Walid bestätigt Ihnen den Termin in Kürze.", recap: "Zusammenfassung", sign: "Bis bald in Tunesien,", cSubject: "Ihr Anruf ist bestätigt", cBody: "Walid hat Ihre Anrufanfrage angenommen und meldet sich bei Ihnen.", date: "Wunschdatum", method: "Methode", message: "Ihre Nachricht" },
  ar: { subject: "تم استلام طلبك", hello: "مرحبًا {name}،", contact: "شكرًا على رسالتك. سيردّ عليك وليد شخصيًا خلال 24 ساعة.", call: "شكرًا على طلب المكالمة. سيؤكد لك وليد الموعد قريبًا.", recap: "ملخّص الطلب", sign: "إلى لقاء قريب في تونس،", cSubject: "تم تأكيد مكالمتك", cBody: "قبِل وليد طلب المكالمة وسيتواصل معك.", date: "التاريخ المفضّل", method: "الطريقة", message: "رسالتك" },
};
const loc = (l: unknown): Locale => (["fr", "en", "de", "ar"].includes(l as string) ? (l as Locale) : "fr");

function layout(locale: Locale, title: string, bodyHtml: string) {
  const rtl = locale === "ar";
  return `<!doctype html><html lang="${locale}" dir="${rtl ? "rtl" : "ltr"}"><body style="margin:0;background:#F3EEE5;padding:24px;font-family:${rtl ? "'Noto Sans Arabic'," : ""}Arial,sans-serif;color:#172326">
<div style="max-width:560px;margin:0 auto;background:#FFFDF8;border-radius:16px;overflow:hidden">
<div style="background:#075B72;color:#fff;padding:20px 24px;font-size:18px;font-weight:bold">Walid Chabbani — ${esc(title)}</div>
<div style="padding:24px;line-height:1.6;text-align:${rtl ? "right" : "left"}">${bodyHtml}</div></div></body></html>`;
}

const table = (rows: [string, unknown][]) =>
  `<table style="border-collapse:collapse;width:100%;margin:16px 0">${rows
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
    .map(([k, v]) => `<tr><td style="padding:8px;border-bottom:1px solid #e6ddcd;color:#4d5d61;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px;border-bottom:1px solid #e6ddcd;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("")}</table>`;

const plain = (rows: [string, unknown][]) =>
  rows.filter(([, v]) => v && String(v).trim()).map(([k, v]) => `${k}: ${v}`).join("\n");

// ---- to the visitor -------------------------------------------------------
export function visitorReceipt(kind: "contact" | "call", r: any): Mail {
  const l = loc(r.locale), t = T[l];
  const rows: [string, unknown][] = kind === "call"
    ? [[t.date, r.date], [t.method, r.method], [t.message, r.message]]
    : [[t.message, r.message]];
  const intro = kind === "call" ? t.call : t.contact;
  return {
    to: r.email, subject: t.subject,
    html: layout(l, t.subject, `<p>${esc(t.hello.replace("{name}", oneLine(r.name)))}</p><p>${esc(intro)}</p><h3 style="margin:20px 0 0;color:#063B4A">${esc(t.recap)}</h3>${table(rows)}<p>${esc(t.sign)}<br>Walid Chabbani</p>`),
    text: `${t.hello.replace("{name}", oneLine(r.name))}\n\n${intro}\n\n${t.recap}\n${plain(rows)}\n\n${t.sign}\nWalid Chabbani`,
  };
}

export function callConfirmed(r: any): Mail {
  const l = loc(r.locale), t = T[l];
  const rows: [string, unknown][] = [[t.date, r.date], [t.method, r.method]];
  return {
    to: r.email, subject: t.cSubject,
    html: layout(l, t.cSubject, `<p>${esc(t.hello.replace("{name}", oneLine(r.name)))}</p><p>${esc(t.cBody)}</p>${table(rows)}<p>${esc(t.sign)}<br>Walid Chabbani</p>`),
    text: `${t.hello.replace("{name}", oneLine(r.name))}\n\n${t.cBody}\n\n${plain(rows)}\n\n${t.sign}\nWalid Chabbani`,
  };
}

// ---- to Walid (always French) ---------------------------------------------
const adminUrl = () => `${(process.env.WEB_URL ?? "").split(",")[0]}/admin`;

export function ownerNotice(kind: "contact" | "call" | "review", r: any, to: string): Mail {
  const title = kind === "contact" ? "Nouveau message de contact" : kind === "call" ? "Nouvelle demande d'appel" : "Nouvel avis à modérer";
  const rows: [string, unknown][] =
    kind === "review"
      ? [["Nom", r.name], ["Pays", r.country], ["Note", `${r.rating}/5`], ["Avis", r.text]]
      : [["Nom", r.name], ["E-mail", r.email], ["Téléphone", r.phone], ["Pays", r.country], ["Langue", r.locale],
         ...(kind === "call" ? ([["Date souhaitée", r.date], ["Méthode", r.method]] as [string, unknown][]) : ([["Destination", r.destination]] as [string, unknown][])),
         ["Message", r.message]];
  const link = adminUrl();
  return {
    to,
    subject: oneLine(`${title} — ${r.name}`),
    replyTo: kind === "review" ? undefined : r.email, // "Reply" goes straight to the visitor
    html: layout("fr", title, `${table(rows)}<p><a href="${esc(link)}" style="color:#C85D3A;font-weight:bold">Ouvrir l'espace d'administration</a></p>`),
    text: `${title}\n\n${plain(rows)}\n\n${link}`,
  };
}

// ---- account links (verify / reset), localized ------------------------------
const LINK: Record<Locale, Record<"verify" | "reset", [string, string, string, string]>> = {
  fr: { verify: ["Confirmez votre adresse e-mail", "Bonjour {name}, merci de vous être inscrit. Confirmez votre adresse e-mail pour pouvoir publier des avis :", "Confirmer mon e-mail", "Ce lien est valable 24 heures. Si vous n'êtes pas à l'origine de cette inscription, ignorez ce message."],
        reset: ["Réinitialisation de votre mot de passe", "Bonjour {name}, vous avez demandé à réinitialiser votre mot de passe :", "Choisir un nouveau mot de passe", "Ce lien est valable 1 heure. Si vous n'avez rien demandé, ignorez ce message : votre mot de passe reste inchangé."] },
  en: { verify: ["Confirm your email address", "Hello {name}, thanks for signing up. Please confirm your email address so you can publish reviews:", "Confirm my email", "This link is valid for 24 hours. If you didn't sign up, you can ignore this message."],
        reset: ["Reset your password", "Hello {name}, you asked to reset your password:", "Choose a new password", "This link is valid for 1 hour. If you didn't ask for this, ignore this message — your password stays unchanged."] },
  de: { verify: ["Bestätigen Sie Ihre E-Mail-Adresse", "Hallo {name}, danke für Ihre Registrierung. Bitte bestätigen Sie Ihre E-Mail-Adresse, um Bewertungen veröffentlichen zu können:", "E-Mail bestätigen", "Dieser Link ist 24 Stunden gültig. Wenn Sie sich nicht registriert haben, ignorieren Sie diese Nachricht."],
        reset: ["Passwort zurücksetzen", "Hallo {name}, Sie haben das Zurücksetzen Ihres Passworts angefordert:", "Neues Passwort wählen", "Dieser Link ist 1 Stunde gültig. Wenn Sie nichts angefordert haben, ignorieren Sie diese Nachricht – Ihr Passwort bleibt unverändert."] },
  ar: { verify: ["أكّد عنوان بريدك الإلكتروني", "مرحبًا {name}، شكرًا لتسجيلك. أكّد بريدك الإلكتروني لتتمكن من نشر الآراء:", "تأكيد بريدي", "هذا الرابط صالح لمدة 24 ساعة. إذا لم تقم بالتسجيل فتجاهل هذه الرسالة."],
        reset: ["إعادة تعيين كلمة المرور", "مرحبًا {name}، لقد طلبت إعادة تعيين كلمة المرور:", "اختيار كلمة مرور جديدة", "هذا الرابط صالح لمدة ساعة. إذا لم تطلب ذلك فتجاهل هذه الرسالة؛ ستبقى كلمة مرورك كما هي."] },
};

export function linkMail(kind: "verify" | "reset", user: any, link: string): Mail {
  const l = loc(user.locale), [subject, intro, button, foot] = LINK[l][kind];
  const hello = intro.replace("{name}", oneLine(user.name));
  return {
    to: user.email, subject,
    html: layout(l, subject, `<p>${esc(hello)}</p><p style="margin:24px 0"><a href="${esc(link)}" style="background:#C85D3A;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold;display:inline-block">${esc(button)}</a></p><p style="font-size:13px;color:#4d5d61;word-break:break-all">${esc(link)}</p><p style="font-size:13px;color:#4d5d61">${esc(foot)}</p>`),
    text: `${hello}\n\n${link}\n\n${foot}`,
  };
}
