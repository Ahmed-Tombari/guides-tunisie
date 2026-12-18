import { NextRequest, NextResponse } from "next/server";
import { INTERNAL, Lang, SEGMENTS, sectionOf } from "@/lib/segments";

const LOCALES = ["ar", "fr", "en", "de"];
const DEFAULT = "fr";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Admin pages need a session cookie (the API re-verifies it on every request; this only avoids a flash of the page).
  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !req.cookies.get("gt_admin")) return NextResponse.redirect(new URL("/admin/login", req.url));
    return;
  }
  if (
    pathname.startsWith("/backend") || pathname.startsWith("/api") ||
    // generated image routes (favicon, home-screen icon, social preview) live outside any language
    pathname === "/icon" || pathname === "/apple-icon" || pathname === "/opengraph-image" ||
    pathname.startsWith("/_next") || pathname.includes(".")
  ) return;

  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) {
    // Translated section names: /de/reiseziele/x is served by the internal /de/destinations/x route,
    // and a URL that uses another language's word (or the English folder name) is redirected to the right one.
    const m = /^\/(ar|fr|en|de)\/([^/]+)(\/.*)?$/.exec(pathname);
    if (m) {
      const lang = m[1] as Lang;
      let seg = m[2];
      try { seg = decodeURIComponent(seg); } catch { /* keep as is */ }
      const section = sectionOf(seg.normalize("NFC"));
      if (section) {
        const wanted = SEGMENTS[section][lang];
        const rest = m[3] ?? "";
        const url = req.nextUrl.clone();
        if (seg !== wanted) { url.pathname = `/${lang}/${wanted}${rest}`; return NextResponse.redirect(url, 308); }
        if (wanted !== INTERNAL[section]) { url.pathname = `/${lang}/${INTERNAL[section]}${rest}`; return NextResponse.rewrite(url); }
      }
    }
    return;
  }

  // 1) saved choice, 2) browser preference, 3) default
  const saved = req.cookies.get("gt_lang")?.value;
  const accept = (req.headers.get("accept-language") ?? "").toLowerCase();
  const fromBrowser = accept.split(",").map((p) => p.trim().slice(0, 2)).find((l) => LOCALES.includes(l));
  const guess = (saved && LOCALES.includes(saved) ? saved : fromBrowser) ?? DEFAULT;

  return NextResponse.redirect(new URL(`/${guess}${pathname === "/" ? "" : pathname}`, req.url));
}

export const config = { matcher: ["/((?!_next|.*\\..*).*)"] };
