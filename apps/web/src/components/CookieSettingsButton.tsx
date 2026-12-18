"use client";
import { Locale } from "@/types";
import { ta } from "@/lib/accountStrings";
import { OPEN_EVENT } from "@/lib/consent";

export default function CookieSettingsButton({ lang }: { lang: Locale }) {
  return (
    <button type="button" className="footer-links text-start" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      {ta(lang, "cookie_settings")}
    </button>
  );
}
