"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function MobileNav({
  links,
  accountHref,
  accountLabel,
  ctaHref,
  ctaLabel,
}: {
  links: { href: string; label: string }[];
  accountHref: string;
  accountLabel: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "Close menu" : "Menu"}
        onClick={() => setOpen((v) => !v)}
        className="w-11 h-11 rounded-full border border-line bg-white/80 grid place-items-center text-night hover:border-blue transition-colors"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {open && (
        <div
          id="mobile-nav-panel"
          className="fixed inset-x-3 top-[82px] z-50 bg-bg/98 backdrop-blur-xl border border-line rounded-3xl shadow-lifted p-5 animate-dialog-pop"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="px-4 py-3 rounded-2xl text-[15px] font-medium text-ink hover:bg-surface hover:text-terra transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={accountHref}
              onClick={() => setOpen(false)}
              className="px-4 py-3 rounded-2xl text-[15px] font-medium text-blue hover:bg-surface transition-colors"
            >
              {accountLabel}
            </Link>
          </nav>
          <div className="mt-4 pt-4 border-t border-line">
            <Link href={ctaHref} onClick={() => setOpen(false)} className="btn btn-primary w-full justify-center">
              {ctaLabel}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
