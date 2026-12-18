"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { ta } from "@/lib/accountStrings";
import { browserOptsOut, getConsent, OPEN_EVENT, setConsent } from "@/lib/consent";

export default function ConsentBanner({ lang }: { lang: Locale }) {
  const t = (k: string) => ta(lang, k);
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [gpc, setGpc] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGpc(browserOptsOut());
    if (getConsent() === null) setOpen(true);
    const reopen = () => { setAnalytics(getConsent() === "a1"); setCustom(true); setOpen(true); setTimeout(() => box.current?.focus(), 0); };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const choose = (v: "a1" | "a0") => { setConsent(v); setOpen(false); setCustom(false); };
  if (!open) return null;

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      className="fixed inset-x-3 bottom-3 z-[60] max-w-3xl mx-auto bg-white border border-gray-light rounded-3xl shadow-4xl p-5 sm:p-6 outline-none animate-dialog-pop"
    >
      <h2 id="consent-title" className="text-xl font-semibold text-black mb-1.5">{t("consent_title")}</h2>
      <p className="text-sm text-gray-dark mb-4 leading-relaxed">
        {t("consent_text")}{" "}
        <Link href={`/${lang}/legal/cookies`} className="text-primary underline hover:opacity-80">{t("cookies_link")}</Link>
        {" · "}
        <Link href={`/${lang}/legal/privacy`} className="text-primary underline hover:opacity-80">{t("privacy_link")}</Link>
      </p>
      {gpc && <p role="status" className="text-sm font-semibold text-green mb-3">{t("consent_gpc")}</p>}

      {custom && (
        <div className="mb-4 space-y-2.5 text-sm bg-gray-light rounded-2xl p-4 text-gray-dark">
          <label className="flex items-center gap-2.5 opacity-75"><input type="checkbox" checked disabled className="accent-primary" /> {t("consent_necessary")}</label>
          <label className="flex items-center gap-2.5 font-medium text-black cursor-pointer">
            <input type="checkbox" checked={analytics && !gpc} disabled={gpc} onChange={(e) => setAnalytics(e.target.checked)} className="accent-primary" /> {t("consent_analytics")}
          </label>
        </div>
      )}

      {/* Reject and accept have equal visual weight on purpose: refusing must be as easy as accepting. */}
      <div className="flex flex-wrap gap-3">
        <button className="btn btn-outline" onClick={() => choose("a0")}>{t("consent_reject")}</button>
        {!custom && <button className="btn btn-outline" onClick={() => setCustom(true)}>{t("consent_customize")}</button>}
        {custom
          ? <button className="btn btn-outline" onClick={() => choose(analytics && !gpc ? "a1" : "a0")}>{t("consent_save")}</button>
          : <button className="btn btn-outline" onClick={() => choose("a1")} disabled={gpc}>{t("consent_accept")}</button>}
      </div>
    </div>
  );
}
