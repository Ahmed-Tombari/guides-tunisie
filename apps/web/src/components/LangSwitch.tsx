"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Locale } from "@/types";
import { LANG_NAME, LOCALES, td } from "@/lib/dictionaries";

const CODE: Record<Locale, string> = {
  ar: "AR",
  fr: "FR",
  en: "EN",
  de: "DE",
};

function FlagIcon({ locale, className = "h-4 w-6 shrink-0" }: { locale: Locale; className?: string }) {
  if (locale === "fr") {
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={`${className} rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]`}>
        <rect width="8" height="16" x="0" y="0" fill="#002654" />
        <rect width="8" height="16" x="8" y="0" fill="#FFFFFF" />
        <rect width="8" height="16" x="16" y="0" fill="#CE1126" />
      </svg>
    );
  }
  if (locale === "de") {
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={`${className} rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]`}>
        <rect width="24" height="5.34" x="0" y="0" fill="#000000" />
        <rect width="24" height="5.34" x="0" y="5.33" fill="#DD0000" />
        <rect width="24" height="5.34" x="0" y="10.66" fill="#FFCE00" />
      </svg>
    );
  }
  if (locale === "ar") {
    // Tunisia flag
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={`${className} rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]`}>
        <rect width="24" height="16" fill="#E70013" />
        <circle cx="12" cy="8" r="4.2" fill="#FFFFFF" />
        <circle cx="12.25" cy="8" r="2.75" fill="#E70013" />
        <circle cx="13.05" cy="8" r="2.2" fill="#FFFFFF" />
        <polygon
          fill="#E70013"
          transform="translate(13.25 8) rotate(-18) scale(0.95)"
          points="0,-1.8 0.44,-0.55 1.75,-0.55 0.68,0.24 1.08,1.5 0,0.72 -1.08,1.5 -0.68,0.24 -1.75,-0.55 -0.44,-0.55"
        />
      </svg>
    );
  }
  // EN — United States (American) flag
  return (
    <svg viewBox="0 0 24 16" aria-hidden="true" className={`${className} rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]`}>
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect width="24" height="1.23" y="0" fill="#B22234" />
      <rect width="24" height="1.23" y="2.46" fill="#B22234" />
      <rect width="24" height="1.23" y="4.92" fill="#B22234" />
      <rect width="24" height="1.23" y="7.38" fill="#B22234" />
      <rect width="24" height="1.23" y="9.84" fill="#B22234" />
      <rect width="24" height="1.23" y="12.3" fill="#B22234" />
      <rect width="24" height="1.23" y="14.77" fill="#B22234" />
      <rect width="10.2" height="8.61" x="0" y="0" fill="#3C3B6E" />
      <g fill="#FFFFFF">
        <circle cx="1.9" cy="1.8" r="0.55" />
        <circle cx="4.1" cy="1.8" r="0.55" />
        <circle cx="6.3" cy="1.8" r="0.55" />
        <circle cx="8.5" cy="1.8" r="0.55" />
        <circle cx="3.0" cy="3.5" r="0.55" />
        <circle cx="5.2" cy="3.5" r="0.55" />
        <circle cx="7.4" cy="3.5" r="0.55" />
        <circle cx="1.9" cy="5.2" r="0.55" />
        <circle cx="4.1" cy="5.2" r="0.55" />
        <circle cx="6.3" cy="5.2" r="0.55" />
        <circle cx="8.5" cy="5.2" r="0.55" />
        <circle cx="3.0" cy="6.9" r="0.55" />
        <circle cx="5.2" cy="6.9" r="0.55" />
        <circle cx="7.4" cy="6.9" r="0.55" />
      </g>
    </svg>
  );
}

export default function LangSwitch({
  current,
  lightOnTransparent = false,
}: {
  current: Locale;
  lightOnTransparent?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function change(l: Locale) {
    setOpen(false);
    if (l === current) return;
    document.cookie = `gt_lang=${l}; path=/; max-age=31536000; samesite=lax`;
    const rest = pathname.replace(/^\/(ar|fr|en|de)/, "");
    router.push(`/${l}${rest}`);
  }

  return (
    <div ref={rootRef} className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={td(current, "lang_label")}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 min-h-[44px] text-sm font-semibold tracking-wide transition-all cursor-pointer focus:outline-none ${
          lightOnTransparent
            ? "bg-white/25 text-white border border-white/30 backdrop-blur-sm hover:bg-white/35"
            : "bg-gray-light text-black border border-gray-light hover:border-primary/40"
        }`}
      >
        <FlagIcon locale={current} className="h-[15px] w-[22px] shrink-0" />
        <span>{CODE[current]}</span>
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""} ${
            lightOnTransparent ? "text-white" : "text-gray-dark"
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={td(current, "lang_label")}
          className="absolute top-[calc(100%+8px)] end-0 z-50 min-w-[148px] overflow-hidden rounded-2xl border border-gray-light bg-white p-1.5 shadow-4xl"
        >
          {LOCALES.map((l) => {
            const active = l === current;
            return (
              <li key={l} role="option" aria-selected={active}>
                <button
                  type="button"
                  lang={l}
                  onClick={() => change(l)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-black hover:bg-gray-light font-medium"
                  }`}
                >
                  <FlagIcon locale={l} className="h-[15px] w-[22px] shrink-0" />
                  <span className="font-semibold tracking-wide">{CODE[l]}</span>
                  <span className={`ms-auto text-xs ${active ? "text-primary/80" : "text-gray"}`}>
                    {LANG_NAME[l]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
