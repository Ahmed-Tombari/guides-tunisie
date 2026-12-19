import { NextRequest, NextResponse } from "next/server";

const done = () => new NextResponse(null, { status: 204 }); // always the same answer: nothing to learn from probing

function analyticsEndpoint(): string {
  const bound = process.env.API_INTERNAL_URL?.trim();
  if (bound) {
    return new URL("api/v1/analytics/events", bound.endsWith("/") ? bound : `${bound}/`).toString();
  }
  const fallback = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");
  return `${fallback}/analytics/events`;
}

function browserOf(ua: string) {
  if (/edg\//i.test(ua)) return "edge";
  if (/firefox|fxios/i.test(ua)) return "firefox";
  if (/chrome|crios/i.test(ua)) return "chrome";
  if (/safari/i.test(ua)) return "safari";
  return "other";
}
const deviceOf = (ua: string) => (/ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop");

// Browser -> this endpoint -> API. It re-checks consent on the server (the cookie travels with the request),
// derives country/device from request headers, and forwards ONLY those fields. The IP address is never sent on.
export async function POST(req: NextRequest) {
  const h = req.headers;
  if (h.get("sec-gpc") === "1" || h.get("dnt") === "1") return done();
  if (req.cookies.get("gt_consent")?.value !== "a1") return done();
  const secret = process.env.ANALYTICS_SECRET;
  if (!secret) return done();

  const ua = h.get("user-agent") ?? "";
  if (!ua || /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget/i.test(ua)) return done();
  if (Number(h.get("content-length") ?? 0) > 2000) return done();

  let b: any;
  try { b = await req.json(); } catch { return done(); }
  const country = (h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "").toUpperCase();

  try {
    await fetch(analyticsEndpoint(), {
      method: "POST",
      headers: { "content-type": "application/json", "x-analytics-secret": secret },
      body: JSON.stringify({
        vid: b?.vid, path: b?.path, source: b?.source,
        country: /^[A-Z]{2}$/.test(country) ? country : null, device: deviceOf(ua), browser: browserOf(ua),
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch { /* analytics must never break the site */ }
  return done();
}
