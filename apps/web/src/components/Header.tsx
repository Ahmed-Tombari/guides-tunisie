"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Locale } from "@/types";
import { td } from "@/lib/dictionaries";
import { ta } from "@/lib/accountStrings";
import { href as sectionHref } from "@/lib/routes";
import LangSwitch from "./LangSwitch";
import { Magnet } from "./motion/react-bits";

export default function Header({
  lang,
  transparentTop = false,
}: {
  lang: Locale;
  transparentTop?: boolean;
}) {
  const pathname = usePathname() || `/${lang}`;
  const [scrolled, setScrolled] = useState(!transparentTop);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!transparentTop) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparentTop]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const links = [
    { href: `/${lang}`, label: td(lang, "nav_home"), exact: true },
    { href: sectionHref("destinations", lang), label: td(lang, "nav_dest"), exact: false },
    { href: `/${lang}/experiences`, label: td(lang, "nav_exp"), exact: false },
    { href: sectionHref("tours", lang), label: td(lang, "nav_tours"), exact: false },
    { href: `/${lang}/about`, label: td(lang, "nav_about"), exact: false },
    { href: `/${lang}/blog`, label: td(lang, "nav_blog"), exact: false },
    { href: `/${lang}/contact`, label: td(lang, "nav_contact"), exact: false },
    { href: `/${lang}/faqs`, label: td(lang, "nav_faqs"), exact: false },
  ];

  const decodedPath = (() => {
    try { return decodeURIComponent(pathname).replace(/\/$/, "") || "/"; }
    catch { return pathname; }
  })();

  const isActive = (target: string, exact: boolean) => {
    const cleanTarget = (() => {
      try { return decodeURIComponent(target).replace(/\/$/, "") || "/"; }
      catch { return target; }
    })();
    if (exact) return decodedPath === cleanTarget;
    return decodedPath === cleanTarget || decodedPath.startsWith(`${cleanTarget}/`);
  };

  const isTransparent = transparentTop && !scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 duration-300 transition-all ${
          isTransparent
            ? "pt-3 lg:pt-8 bg-transparent"
            : "pt-0 bg-white xl:backdrop-blur-xl shadow-md"
        }`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:start-3 focus:z-50 focus:bg-white focus:text-black focus:px-4 focus:py-2 focus:rounded-full focus:shadow-lg"
        >
          {td(lang, "skip")}
        </a>

        <div className="wf-container flex items-center justify-between gap-3 py-2.5">
          <Link
            href={`/${lang}`}
            className={`inline-flex shrink-0 items-center gap-2 text-lg sm:text-xl font-semibold tracking-tight transition-colors ${
              isTransparent ? "text-white" : "text-black"
            }`}
          >
            <span
              aria-hidden="true"
              className={`grid size-9 place-content-center rounded-xl text-base font-bold transition-colors ${
                isTransparent ? "bg-white text-primary" : "bg-primary text-white"
              }`}
            >
              W
            </span>
            <span className="hidden sm:inline">
              Walid{" "}
              <span className="font-playfair italic font-medium">Chabbani</span>
            </span>
          </Link>

          {/* Desktop frosted pill menu + mobile slide-over */}
          <div
            className={`fixed top-0 z-50 flex h-screen w-80 flex-col gap-0 overflow-x-hidden overflow-y-auto bg-white/95 pb-5 shadow-xl backdrop-blur-md transition-all duration-300 xl:static xl:h-auto xl:w-auto xl:flex-row xl:items-center xl:overflow-visible xl:bg-transparent xl:p-0 xl:shadow-none xl:backdrop-blur-none ${
              menuOpen ? "end-0" : "-end-full xl:end-auto"
            }`}
          >
            <div className="sticky top-0 z-50 flex shrink-0 items-center justify-between bg-white p-5 shadow-sm xl:hidden">
              <Link href={`/${lang}`} onClick={() => setMenuOpen(false)} className="inline-flex items-center gap-2 text-lg font-semibold text-black">
                <span className="grid size-8 place-content-center rounded-lg bg-primary text-white text-sm font-bold">W</span>
                Walid Chabbani
              </Link>
              <button
                type="button"
                aria-label={td(lang, "close")}
                onClick={() => setMenuOpen(false)}
                className="p-2 text-black hover:opacity-70"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <ul
              className={`flex flex-col justify-center gap-1 p-5 xl:flex-row xl:items-center xl:rounded-full xl:px-2 xl:py-2 ${
                isTransparent
                  ? "xl:bg-white/30 xl:backdrop-blur-xs"
                  : "xl:bg-transparent menu"
              }`}
            >
              {links.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`nav-links !px-3 !py-2 !text-[13px] 2xl:!text-[15px] 2xl:!px-3.5 ${
                      isActive(item.href, item.exact) ? "active" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="px-5 mt-2 flex flex-col gap-3 xl:hidden">
              <Link
                href={sectionHref("gallery", lang)}
                onClick={() => setMenuOpen(false)}
                className="btn btn-outline w-full justify-center"
              >
                {td(lang, "nav_gallery")}
              </Link>
              <Link
                href={`/${lang}/account`}
                onClick={() => setMenuOpen(false)}
                className="btn btn-primary w-full justify-center"
              >
                {ta(lang, "account")}
              </Link>
            </div>
          </div>

          {menuOpen && (
            <div
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm xl:hidden"
            />
          )}

          <div className="flex items-center gap-2 shrink-0">
            <LangSwitch current={lang} lightOnTransparent={isTransparent} />
            <Magnet className="hidden md:inline-flex" strength={0.2} maxOffset={6}>
              <Link
                href={`/${lang}/account`}
                className={`inline-flex btn !px-4 !text-sm ${
                  isTransparent ? "" : "btn-primary"
                }`}
              >
                <span>{ta(lang, "login")}</span>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="arrow-spin rtl:-scale-x-100"
                >
                  <path d="M13 5H19V11" />
                  <path d="M19 5L5 19" />
                </svg>
              </Link>
            </Magnet>
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className={`p-2 transition hover:opacity-75 xl:hidden ${
                isTransparent ? "text-white" : "text-black"
              }`}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      {!transparentTop && <div className="h-[68px]" aria-hidden="true" />}
    </>
  );
}
