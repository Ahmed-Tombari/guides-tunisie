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

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  // The browser only ever talks to its own origin: /backend/* is proxied to the API, so the HttpOnly session
  // cookies belong to the site's domain and no CORS or third-party-cookie problems exist.
  async rewrites() {
    return [{ source: "/backend/:path*", destination: `${API}/:path*` }];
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
      { source: "/backend/:path*", headers: noStore },
    ];
  },
};
export default nextConfig;
