"use client";
import { useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { ta } from "@/lib/accountStrings";

export default function NewsletterForm({ lang }: { lang: Locale }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true);
    setEmail("");
  }

  return (
    <div className="w-full max-w-sm space-y-4">
      <h2 className="text-xl lg:text-2xl font-medium text-white">{td(lang, "newsletter_h2")}</h2>
      <form onSubmit={submit} className="relative">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label={td(lang, "newsletter_ph")}
          placeholder={td(lang, "newsletter_ph")}
          className="w-full rounded-full border-0 bg-white py-3 ps-5 pe-14 text-base text-black outline-none placeholder:text-[#848381]"
        />
        <button
          type="submit"
          aria-label={td(lang, "f_submit")}
          className="group absolute top-1/2 end-3.5 -translate-y-1/2 text-black"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="transition duration-300 group-hover:rotate-45 rtl:-scale-x-100"
          >
            <path d="M13 5H19V11" />
            <path d="M19 5L5 19" />
          </svg>
        </button>
      </form>
      {done ? (
        <p className="text-sm text-white font-medium" role="status">{td(lang, "newsletter_ok")}</p>
      ) : (
        <p className="text-xs sm:text-sm text-white/80">
          {ta(lang, "privacy_link")}:{" "}
          <Link href={`/${lang}/legal/privacy`} className="font-medium underline hover:no-underline text-white">
            {ta(lang, "privacy_link")}
          </Link>
        </p>
      )}
    </div>
  );
}
