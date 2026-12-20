import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const LOCALES = ["ar", "fr", "en", "de"];
const DEFAULT = "fr";

// Node.js replacement for middleware.ts root locale detection (Vercel Services does not allow Edge Runtime).
// 1) saved cookie choice, 2) browser Accept-Language preference, 3) default ("fr").
export function GET(req: NextRequest) {
  const saved = req.cookies.get("gt_lang")?.value;
  const accept = (req.headers.get("accept-language") ?? "").toLowerCase();
  const fromBrowser = accept
    .split(",")
    .map((p) => p.trim().slice(0, 2))
    .find((l) => LOCALES.includes(l));
  const guess = (saved && LOCALES.includes(saved) ? saved : fromBrowser) ?? DEFAULT;

  // Relative Location header so redirects stay on the public origin behind Vercel's proxy.
  return new NextResponse(null, { status: 307, headers: { Location: `/${guess}` } });
}
