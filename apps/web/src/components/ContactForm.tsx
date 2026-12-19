"use client";
import { useEffect, useState } from "react";
import { Locale } from "@/types";
import Link from "next/link";
import { td } from "@/lib/dictionaries";
import { ta } from "@/lib/accountStrings";

const BASE = "/api/v1"; // same-origin API prefix (vercel.json service rewrite / local next.config.mjs proxy)

export default function ContactForm({
  lang,
  destinations,
  profile,
}: {
  lang: Locale;
  destinations: any[];
  profile: any;
}) {
  const [mode, setMode] = useState<"message" | "call">("message");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "limited">("idle");
  const [dest, setDest] = useState(destinations[0]?.name?.fr ?? "");
  const [prefDate, setPrefDate] = useState("");
  const [msgPrefill, setMsgPrefill] = useState("");

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        destination?: string;
        date?: string;
        mode?: "message" | "call";
        people?: number;
        note?: string;
      };
      if (!detail) return;
      if (detail.mode) setMode(detail.mode);
      if (detail.destination) setDest(detail.destination);
      if (detail.date) setPrefDate(detail.date);
      if (detail.note) {
        setMsgPrefill(detail.note);
      } else if (detail.people) {
        setMsgPrefill((prev) =>
          prev || `${td(lang, "people")}: ${detail.people}${detail.date ? ` · ${detail.date}` : ""}`
        );
      }
    };
    window.addEventListener("gt:prefill", onPrefill);
    return () => window.removeEventListener("gt:prefill", onPrefill);
  }, [lang]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());
    delete (body as any).consent;
    setState("sending");
    try {
      const res = await fetch(`${BASE}${mode === "call" ? "/call-requests" : "/contact"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, locale: lang }),
      });
      if (res.status === 429) { setState("limited"); return; }
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setMsgPrefill("");
      setPrefDate("");
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <section
      id="contact"
      className="py-14 lg:py-20 bg-[radial-gradient(50%_190.38%_at_55.72%_50%,rgba(0,117,149,0.1)_0%,rgba(255,255,255,0.1)_100%)]"
    >
      <div className="wf-container grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <span className="tag">{td(lang, "nav_contact")}</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl/tight font-medium text-black">
            {td(lang, "contact_h2")}
          </h2>
          <p className="text-gray-dark text-base lg:text-lg leading-relaxed">
            {profile?.heroLead?.[lang] ?? ""}
          </p>

          <div className="space-y-3 pt-2">
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-3.5 rounded-2xl border border-gray-light bg-white p-4 shadow-3xl hover:border-primary/40 transition-colors"
              >
                <span className="grid size-10 shrink-0 place-content-center rounded-xl bg-primary/10 text-primary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <span className="text-sm sm:text-base font-medium text-black truncate" dir="ltr">
                  {profile.email}
                </span>
              </a>
            )}
            {profile?.phone && (
              <div className="flex items-center gap-3.5 rounded-2xl border border-gray-light bg-white p-4 shadow-3xl">
                <span className="grid size-10 shrink-0 place-content-center rounded-xl bg-primary/10 text-primary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
                <span className="text-sm sm:text-base font-medium text-black" dir="ltr">
                  {profile.phone}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-gray-light rounded-3xl p-6 sm:p-8 shadow-4xl">
          <div role="tablist" className="flex gap-2 mb-6 bg-gray-light p-1.5 rounded-full">
            {(["message", "call"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2.5 min-h-[44px] rounded-full text-sm font-semibold transition-all duration-200 ${
                  mode === m ? "bg-primary text-white shadow-sm" : "text-gray-dark hover:text-black"
                }`}
              >
                {td(lang, m === "message" ? "tab_message" : "tab_call")}
              </button>
            ))}
          </div>

          <div aria-live="polite">
            {state === "sent" && <p className="bg-green/10 border border-green/30 text-green p-3.5 rounded-xl text-sm font-semibold text-center mb-4">{td(lang, "sent")}</p>}
            {state === "limited" && <p className="bg-red/10 border border-red/30 text-red p-3.5 rounded-xl text-sm font-semibold text-center mb-4">{td(lang, "too_many")}</p>}
            {state === "error" && <p className="bg-red/10 border border-red/30 text-red p-3.5 rounded-xl text-sm font-semibold text-center mb-4">{td(lang, "failed")}</p>}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {/* Honeypot: invisible to people, tempting to bots. The API silently drops submissions that fill it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <input name="name" required maxLength={100} aria-label={td(lang, "f_name")} placeholder={td(lang, "f_name")} className="field" />
              <input name="email" type="email" required aria-label={td(lang, "f_email")} placeholder={td(lang, "f_email")} className="field" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <input name="country" aria-label={td(lang, "f_country")} placeholder={td(lang, "f_country")} className="field" />
              <input name="phone" type="tel" aria-label={td(lang, "f_phone")} placeholder={td(lang, "f_phone")} className="field" />
            </div>
            {mode === "call" && (
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  name="date"
                  type="date"
                  value={prefDate}
                  onChange={(e) => setPrefDate(e.target.value)}
                  aria-label={td(lang, "f_date")}
                  className="field"
                />
                <select name="method" aria-label="Call method" className="field" defaultValue="WhatsApp">
                  {["Phone", "WhatsApp", "WhatsApp video", "Google Meet", "Zoom"].map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
            )}
            <select
              name="destination"
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              aria-label={td(lang, "f_dest")}
              className="field"
            >
              {destinations.map((d) => <option key={d.id} value={d.name?.fr}>{d.name?.[lang]}</option>)}
            </select>
            <textarea
              name="message"
              required={mode === "message"}
              maxLength={3000}
              value={msgPrefill}
              onChange={(e) => setMsgPrefill(e.target.value)}
              aria-label={td(lang, "f_msg")}
              placeholder={td(lang, "f_msg")}
              className="field min-h-[110px]"
            />
            <label className="flex items-start gap-2.5 text-sm text-gray-dark cursor-pointer">
              <input type="checkbox" name="consent" required className="mt-1 accent-primary" />
              <span>
                {td(lang, "f_consent")}{" "}
                <Link href={`/${lang}/legal/privacy`} className="text-primary underline hover:opacity-80" target="_blank">
                  {ta(lang, "privacy_link")}
                </Link>
              </span>
            </label>
            <button type="submit" disabled={state === "sending"} className="btn btn-primary w-full justify-center disabled:opacity-60">
              <span>{td(lang, "f_submit")}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="arrow-spin rtl:-scale-x-100">
                <path d="M13 5H19V11" />
                <path d="M19 5L5 19" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
