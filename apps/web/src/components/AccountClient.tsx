"use client";
import { useCallback, useEffect, useState } from "react";
import { Locale } from "@/types";
import { ta } from "@/lib/accountStrings";
import Link from "next/link";
import { accountFetch, ApiError, backendFetch } from "@/lib/accountApi";

type Mode = "login" | "register" | "forgot";
const Note = ({ ok, children }: { ok: boolean; children: React.ReactNode }) => (
  <p role={ok ? "status" : "alert"} className={`text-sm font-semibold ${ok ? "text-palm" : "text-pom"}`}>{children}</p>
);
const form = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>; };

export default function AccountClient({ lang }: { lang: Locale }) {
  const t = (k: string) => ta(lang, k);
  const [me, setMe] = useState<any | null | undefined>(undefined); // undefined = loading, null = signed out
  const [mode, setMode] = useState<Mode>("login");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [stars, setStars] = useState(5);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    try {
      const u = await accountFetch("/me");
      setMe(u);
      setReviews(await accountFetch("/reviews"));
    } catch { setMe(null); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function run(fn: () => Promise<string | void>, failText?: (e: ApiError) => string) {
    setBusy(true); setMsg(null);
    try { const ok = await fn(); if (ok) setMsg({ ok: true, text: ok }); }
    catch (e: any) { setMsg({ ok: false, text: failText?.(e) ?? (e?.status === 429 ? e.message : t("err_generic")) }); }
    finally { setBusy(false); }
  }

  if (me === undefined) return <p className="py-10">…</p>;

  // ------------------------------------------------ signed out
  if (me === null) {
    return (
      <div className="max-w-md mx-auto bg-white border border-gray-light rounded-3xl p-6 sm:p-8 shadow-4xl animate-hero-1">
        <div role="tablist" className="flex gap-1.5 mb-6 bg-gray-light p-1.5 rounded-full">
          {(["login", "register"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setMsg(null); }}
              className={`flex-1 py-2.5 min-h-[44px] rounded-full text-sm font-semibold transition-all duration-200 ${mode === m ? "bg-primary text-white shadow-sm" : "text-gray-dark hover:text-black"}`}>{t(m)}</button>
          ))}
        </div>
        <div aria-live="polite" className="mb-4">{msg && <Note ok={msg.ok}>{msg.text}</Note>}</div>

        {mode === "login" && (
          <form className="space-y-4" onSubmit={(e) => { const d = form(e); run(async () => { await accountFetch("/login", { method: "POST", body: JSON.stringify(d) }); await load(); }, (er) => er.status === 401 ? t("err_login") : t("err_generic")); }}>
            <input name="email" type="email" required autoComplete="username" aria-label={t("email")} placeholder={t("email")} className="field" />
            <input name="password" type="password" required autoComplete="current-password" aria-label={t("password")} placeholder={t("password")} className="field" />
            <button disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60">{t("login")}</button>
            <button type="button" className="text-sm text-blue underline" onClick={() => { setMode("forgot"); setMsg(null); }}>{t("forgot")}</button>
          </form>
        )}

        {mode === "register" && (
          <form className="space-y-4" onSubmit={(e) => { const d = form(e); run(async () => { await accountFetch("/register", { method: "POST", body: JSON.stringify({ ...d, locale: lang }) }); (e.target as HTMLFormElement)?.reset?.(); return t("reg_done"); }, (er) => er.status === 400 || er.status === 429 ? er.message : t("err_generic")); }}>
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <input name="name" required minLength={2} maxLength={100} autoComplete="name" aria-label={t("name")} placeholder={t("name")} className="field" />
            <input name="email" type="email" required autoComplete="email" aria-label={t("email")} placeholder={t("email")} className="field" />
            <input name="country" autoComplete="country-name" aria-label={t("country")} placeholder={t("country")} className="field" />
            <input name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" aria-label={t("password")} placeholder={`${t("password")} — ${t("password_hint")}`} className="field" />
            <label className="flex items-start gap-2 text-sm text-muted"><input type="checkbox" required className="mt-1" /><span>{t("consent_terms")} <Link href={`/${lang}/legal/privacy`} className="text-blue underline" target="_blank">{t("privacy_link")}</Link></span></label>
            <button disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60">{t("register")}</button>
          </form>
        )}

        {mode === "forgot" && (
          <form className="space-y-4" onSubmit={(e) => { const d = form(e); run(async () => { await accountFetch("/forgot-password", { method: "POST", body: JSON.stringify(d) }); return t("forgot_sent"); }); }}>
            <input name="email" type="email" required aria-label={t("email")} placeholder={t("email")} className="field" />
            <button disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60">{t("send_link")}</button>
            <button type="button" className="text-sm text-blue underline" onClick={() => { setMode("login"); setMsg(null); }}>{t("login")}</button>
          </form>
        )}
      </div>
    );
  }

  // ------------------------------------------------ signed in
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="font-semibold text-night">{me.name} <span className="font-normal text-muted" dir="ltr">· {me.email}</span></p>
        <button className="btn btn-outline" onClick={() => run(async () => { await accountFetch("/logout", { method: "POST" }); setMe(null); })}>{t("signout")}</button>
      </div>
      <div aria-live="polite">{msg && <Note ok={msg.ok}>{msg.text}</Note>}</div>

      <section className={`rounded-2xl p-5 border ${me.verified ? "border-palm bg-[#eafaf1]" : "border-gold bg-[#fff8e8]"}`}>
        <p className="font-semibold">{me.verified ? t("verified_yes") : t("verified_no")}</p>
        {!me.verified && (
          <button className="btn btn-outline mt-3" disabled={busy} onClick={() => run(async () => { await accountFetch("/resend-verification", { method: "POST" }); return t("resent"); })}>{t("resend")}</button>
        )}
      </section>

      <section className="bg-white border border-line rounded-2xl p-6">
        <h2 className="font-serif text-2xl text-night mb-4">{t("profile")}</h2>
        <form className="grid sm:grid-cols-2 gap-3" onSubmit={(e) => { const d = form(e); run(async () => { setMe(await accountFetch("/me", { method: "PATCH", body: JSON.stringify(d) })); return t("saved"); }); }}>
          <input name="name" defaultValue={me.name} required minLength={2} aria-label={t("name")} className="field" />
          <input name="country" defaultValue={me.country ?? ""} aria-label={t("country")} placeholder={t("country")} className="field" />
          <div className="sm:col-span-2"><button disabled={busy} className="btn btn-primary">{t("save")}</button></div>
        </form>
      </section>

      <section id="review" className="bg-white border border-line rounded-2xl p-6">
        <h2 className="font-serif text-2xl text-night mb-1">{t("write_review")}</h2>
        <p className="text-sm text-muted mb-4">{me.verified ? t("review_hint") : t("verified_no")}</p>
        <form className="space-y-4" onSubmit={(e) => { const d = form(e); const f = e.currentTarget; run(async () => { await backendFetch("/reviews", { method: "POST", body: JSON.stringify({ rating: stars, text: d.text }) }); f.reset(); setReviews(await accountFetch("/reviews")); return t("review_sent"); }, (er) => er.status === 400 || er.status === 403 ? er.message : t("err_generic")); }}>
          <fieldset disabled={!me.verified} className="disabled:opacity-50">
            <legend className="text-sm font-semibold text-night mb-1">{t("rating_label")}</legend>
            <div className="flex gap-1" role="radiogroup" aria-label={t("rating_label")}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n}/5`} onClick={() => setStars(n)}
                  className={`w-11 h-11 text-2xl rounded-lg ${n <= stars ? "text-gold" : "text-line"}`}>★</button>
              ))}
            </div>
            <textarea name="text" required minLength={10} maxLength={2000} rows={4} aria-label={t("your_review")} placeholder={t("your_review")} className="field mt-3" />
            <button disabled={busy} className="btn btn-primary mt-3">{t("submit_review")}</button>
          </fieldset>
        </form>
      </section>

      {reviews.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl text-night mb-3">{t("my_reviews")}</h2>
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="bg-white border border-line rounded-xl p-4">
                <p className="text-gold" aria-label={`${r.rating}/5`}>{"★".repeat(r.rating)}</p>
                <p className="my-1">{r.text}</p>
                <p className="text-xs font-semibold text-muted">{t(`st_${r.status}`)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-t border-line pt-6 space-y-4">
        <button className="btn btn-outline" onClick={() => run(async () => {
          const data = await accountFetch("/export");
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
          const a = document.createElement("a"); a.href = url; a.download = "my-data.json"; a.click(); URL.revokeObjectURL(url);
        })}>{t("export")}</button>

        {!confirmDelete ? (
          <div><button className="text-sm text-pom underline" onClick={() => setConfirmDelete(true)}>{t("delete_account")}</button></div>
        ) : (
          <form className="space-y-3 bg-[#fbeaea] border border-pom rounded-xl p-4" onSubmit={(e) => { const d = form(e); run(async () => { await accountFetch("/me", { method: "DELETE", body: JSON.stringify({ password: d.password }) }); setMe(null); setConfirmDelete(false); }, (er) => er.status === 401 ? t("err_login") : t("err_generic")); }}>
            <p className="text-sm">{t("delete_warn")}</p>
            <input name="password" type="password" required autoComplete="current-password" aria-label={t("password")} placeholder={t("password")} className="field max-w-xs" />
            <div className="flex gap-3">
              <button disabled={busy} className="btn bg-pom text-white">{t("delete_btn")}</button>
              <button type="button" className="btn btn-outline" onClick={() => setConfirmDelete(false)}>{t("cancel")}</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
