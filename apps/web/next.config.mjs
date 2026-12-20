const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");
const isProd = process.env.NODE_ENV === "production";

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// Content-Security-Policy: nothing may load from or talk to a third party, except https images
// (photos pasted or uploaded in the admin) and, on admin pages only, the image bucket for uploads.
// Inline scripts/styles stay allowed because Next.js emits them; a nonce-based policy would force every page to render per request.
// Set CSP_REPORT_ONLY=1 to log violations in the browser console instead of blocking anything.
const csp = (connect) => [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src ${connect}`,
  "frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
].join("; ");
const cspHeader = process.env.CSP_REPORT_ONLY === "1" ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";

// Keep in sync with src/lib/segments.ts.
// Handled here instead of src/middleware.ts because Next.js 14 middleware always compiles
// to Edge Runtime, which Vercel Services does not support.
const SEGMENTS = {
  destinations: { fr: "destinations", en: "destinations", de: "reiseziele", ar: "الوجهات" },
  tours: { fr: "circuits", en: "tours", de: "touren", ar: "الجولات" },
  gallery: { fr: "galerie", en: "gallery", de: "galerie", ar: "المعرض" },
};

const sectionRedirects = [];
const sectionRewrites = [];
for (const [internal, map] of Object.entries(SEGMENTS)) {
  const allWords = new Set(Object.values(map));
  for (const [lang, wanted] of Object.entries(map)) {
    for (const seg of allWords) {
      if (seg !== wanted) {
        const sources = [...new Set([seg, encodeURIComponent(seg)])];
        for (const src of sources) {
          sectionRedirects.push(
            { source: `/${lang}/${src}`, destination: `/${lang}/${wanted}`, statusCode: 308 },
            { source: `/${lang}/${src}/:rest+`, destination: `/${lang}/${wanted}/:rest+`, statusCode: 308 },
          );
        }
      }
    }
    if (wanted !== internal) {
      // Next.js rewrites match percent-encoded non-ASCII paths when requested by HTTP clients/browsers.
      const sources = [...new Set([wanted, encodeURIComponent(wanted)])];
      for (const src of sources) {
        sectionRewrites.push(
          { source: `/${lang}/${src}`, destination: `/${lang}/${internal}` },
          { source: `/${lang}/${src}/:rest+`, destination: `/${lang}/${internal}/:rest+` },
        );
      }
    }
  }
}

const adminRedirects = [
  // Avoids a flash of protected admin pages when the HttpOnly session cookie is absent;
  // the API always re-verifies authentication on every request.
  { source: "/admin", missing: [{ type: "cookie", key: "gt_admin" }], destination: "/admin/login", permanent: false },
  { source: "/admin/security", missing: [{ type: "cookie", key: "gt_admin" }], destination: "/admin/login", permanent: false },
  { source: "/admin/edit/:path*", missing: [{ type: "cookie", key: "gt_admin" }], destination: "/admin/login", permanent: false },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  async redirects() {
    return [...adminRedirects, ...sectionRedirects];
  },
  // Translated section rewrites always run (both Vercel and local).
  // In Vercel Services mode, top-level vercel.json routes /api/v1/* straight to the `api` service.
  // For standalone local `pnpm dev` (separate ports 3000 & 4000), proxy /api/v1/* (and legacy /backend/*)
  // so HttpOnly same-origin cookies work identically without CORS.
  async rewrites() {
    const apiRewrites = process.env.VERCEL
      ? []
      : [
          { source: "/api/v1/:path*", destination: `${API}/:path*` },
          { source: "/backend/:path*", destination: `${API}/:path*` },
        ];
    return [...sectionRewrites, ...apiRewrites];
  },
  async headers() {
    const noStore = [{ key: "Cache-Control", value: "no-store" }];
    return [
      { source: "/:path*", headers: security },
      ...(isProd ? [
        // two CSP headers would be intersected by the browser, so the public rule must not match /admin
        { source: "/((?!admin).*)", headers: [{ key: cspHeader, value: csp("'self'") }] },
        { source: "/admin/:path*", headers: [{ key: cspHeader, value: csp("'self' https:") }] },
      ] : []),
      { source: "/api/v1/:path*", headers: noStore },
      { source: "/backend/:path*", headers: noStore },
    ];
  },
};
export default nextConfig;
