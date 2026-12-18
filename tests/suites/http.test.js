const BUILD = require("path").join(__dirname, "..", ".build");
const SENT = process.env.SENT_FILE, FAIL_FLAG = process.env.FAIL_FLAG;
const fs = require("fs");
const B = (process.env.API_URL || "http://localhost:4000/api/v1");
let pass = 0, fail = 0; const bad = [];
const ok = (n, c, x = "") => { c ? pass++ : (fail++, bad.push(n)); console.log(c ? "ok  " : "FAIL", n, c ? "" : x); };
const sent = () => fs.existsSync(SENT) ? fs.readFileSync(SENT, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l).body) : [];

function client() {
  const jar = new Map();
  return {
    jar,
    async req(method, path, { body, csrf = false, headers = {} } = {}) {
      const h = { ...headers };
      if (body !== undefined) h["content-type"] = "application/json";
      if (csrf) h["x-gt-csrf"] = "1";
      if (jar.size) h.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
      const res = await fetch(B + path, { method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined, redirect: "manual" });
      const raw = res.headers.getSetCookie?.() ?? [];
      for (const c of raw) { const [kv] = c.split(";"); const i = kv.indexOf("="); const k = kv.slice(0, i), v = kv.slice(i + 1); if (/Max-Age=0|Expires=Thu, 01 Jan 1970/i.test(c) || v === "") jar.delete(k); else jar.set(k, v); }
      let data = null; const t = await res.text(); try { data = t ? JSON.parse(t) : null; } catch { data = t; }
      return { status: res.status, data, headers: res.headers, setCookie: raw };
    },
  };
}
const L = (t) => ({ fr: t, en: t, de: t, ar: t });
const GOODDEST = (slug, extra = {}) => ({ slug, name: L("N"), summary: L("S"), region: "R", image: "https://x.com/i.jpg", fromPrice: 10, status: "PUBLISHED", ...extra });

(async () => {
  const anon = client();
  // ---------------- health
  let h = await client().req("GET", "/health"); ok("GET /health -> 200 {status:ok}", h.status === 200 && h.data.status === "ok");
  // ---------------- public
  let r = await anon.req("GET", "/destinations"); ok("GET /destinations -> 200 list", r.status === 200 && Array.isArray(r.data) && r.data.length === 1);
  r = await anon.req("GET", "/destinations/karthago"); ok("lookup by German address", r.status === 200 && r.data.slug === "carthage");
  r = await anon.req("GET", "/destinations/" + encodeURIComponent("قرطاج")); ok("lookup by Arabic address (percent-encoded in URL)", r.status === 200 && r.data.slug === "carthage");
  r = await anon.req("GET", "/destinations/nope"); ok("unknown address -> 404", r.status === 404);
  r = await anon.req("GET", "/destinations/all"); ok("/destinations/all is NOT swallowed by /:slug (-> 401, not 200/404)", r.status === 401);
  r = await anon.req("GET", "/profile"); ok("GET /profile public", r.status === 200 && r.data.fullName === "Walid");
  r = await anon.req("GET", "/legal/privacy"); ok("GET /legal/privacy public", r.status === 200);
  r = await anon.req("GET", "/tours"); ok("GET /tours public", r.status === 200 && r.data.length === 1);
  r = await anon.req("GET", "/gallery"); ok("GET /gallery public", r.status === 200);
  r = await anon.req("GET", "/reviews"); ok("GET /reviews public (approved only)", r.status === 200 && r.data.length === 0);
  ok("security header on every response", r.headers.get("x-content-type-options") === "nosniff");

  // ---------------- admin login
  const admin = client();
  r = await admin.req("POST", "/auth/admin/login", { body: { email: "admin@x.tn", password: "wrong-password-xx" } }); ok("wrong password -> 401 generic", r.status === 401 && /Invalid credentials/.test(r.data.message));
  r = await admin.req("POST", "/auth/admin/login", { body: { email: "admin@x.tn", password: "Admin-pass-1234" } });
  const sc = r.setCookie.find((c) => c.startsWith("gt_admin="));
  ok("login OK -> cookie set", r.status === 201 && !!sc);
  ok("cookie is HttpOnly + SameSite=Strict + Path=/", /HttpOnly/i.test(sc) && /SameSite=Strict/i.test(sc) && /Path=\//.test(sc), sc);
  ok("response body has NO token", !JSON.stringify(r.data).includes("eyJ") && r.data.role === "SUPER_ADMIN");
  r = await admin.req("GET", "/auth/admin/me"); ok("GET /auth/admin/me with cookie", r.status === 200 && r.data.email === "admin@x.tn");
  ok("authenticated responses are no-store", /no-store/.test(r.headers.get("cache-control") ?? ""));

  // ---------------- CSRF + CRUD
  r = await admin.req("POST", "/destinations", { body: GOODDEST("kairouan") }); ok("POST without CSRF header -> 403", r.status === 403);
  r = await admin.req("POST", "/destinations", { csrf: true, body: GOODDEST("kairouan") }); ok("POST with CSRF header -> 201", r.status === 201 && r.data.slug === "kairouan");
  const kid = r.data.id;
  r = await admin.req("POST", "/destinations", { csrf: true, body: GOODDEST("kairouan") }); ok("duplicate slug -> 409", r.status === 409);
  r = await admin.req("POST", "/destinations", { csrf: true, body: GOODDEST("Bad Slug") }); ok("invalid slug -> 400 with message", r.status === 400 && /slug/i.test(JSON.stringify(r.data)));
  r = await admin.req("POST", "/destinations", { csrf: true, body: GOODDEST("sousse", { slugs: { de: "karthago" } }) }); ok("address already used by another item -> 409", r.status === 409);
  r = await admin.req("POST", "/destinations", { csrf: true, body: { ...GOODDEST("evil"), role: "SUPER_ADMIN", id: "hack" } }); ok("unknown fields ignored (no mass assignment)", r.status === 201 && r.data.id !== "hack" && !("role" in r.data));
  r = await admin.req("PATCH", `/destinations/${kid}`, { csrf: true, body: { status: "DRAFT" } }); ok("PATCH partial", r.status === 200 && r.data.status === "DRAFT");
  r = await anon.req("GET", "/destinations/kairouan"); ok("draft item is hidden from the public", r.status === 404);
  r = await admin.req("DELETE", `/destinations/${kid}`, { csrf: true }); ok("DELETE", r.status === 200);

  // ---------------- roles
  const editor = client(), mod = client();
  await editor.req("POST", "/auth/admin/login", { body: { email: "editor@x.tn", password: "Editor-pass-1234" } });
  await mod.req("POST", "/auth/admin/login", { body: { email: "mod@x.tn", password: "Moder-pass-12345" } });
  r = await editor.req("GET", "/destinations/all"); ok("EDITOR can list destinations", r.status === 200);
  r = await editor.req("GET", "/reviews/all"); ok("EDITOR cannot see reviews -> 403", r.status === 403);
  r = await editor.req("GET", "/audit"); ok("EDITOR cannot read the audit log -> 403", r.status === 403);
  r = await editor.req("GET", "/analytics/summary"); ok("EDITOR cannot read analytics -> 403", r.status === 403);
  r = await mod.req("GET", "/reviews/all"); ok("MODERATOR can see reviews", r.status === 200);
  r = await mod.req("POST", "/destinations", { csrf: true, body: GOODDEST("zz") }); ok("MODERATOR cannot create destinations -> 403", r.status === 403);
  r = await mod.req("GET", "/contact"); ok("MODERATOR can read contact requests", r.status === 200);

  // ---------------- audit log
  r = await admin.req("GET", "/audit"); const acts = (r.data ?? []).map((a) => a.action);
  ok("audit log recorded sign-ins and mutations", r.status === 200 && acts.includes("LOGIN") && acts.includes("LOGIN_FAILED") && acts.some((a) => a.startsWith("POST destinations")) && acts.some((a) => a.startsWith("DELETE destinations")), acts.join(","));
  ok("audit entries carry actor + hashed IP, never a raw IP", r.data.every((a) => !a.ipHash || /^[0-9a-f]{16}$/.test(a.ipHash)) && r.data.some((a) => a.userEmail === "admin@x.tn"));

  // ---------------- contact + anti-abuse + email
  fs.existsSync(SENT) && fs.unlinkSync(SENT);
  r = await anon.req("POST", "/contact", { body: { name: "Anna", email: "anna@x.de", message: "Hallo Walid", locale: "de", destination: "Carthage" } });
  ok("POST /contact -> 201 {ok:true}", r.status === 201 && r.data?.ok === true);
  ok("two emails sent (Walid + visitor, German)", sent().length === 2 && sent().some((m) => /Ihre Anfrage/.test(m.subject)));
  r = await anon.req("POST", "/contact", { body: { name: "Bot", email: "bot@x.com", message: "m", website: "spam" } });
  ok("honeypot: pretends success", r.status === 201);
  r = await anon.req("GET", "/contact"); ok("GET /contact (admin list) is protected", r.status === 401);
  r = await anon.req("POST", "/contact", { body: { name: "A", email: "nope", message: "m" } }); ok("invalid email -> 400", r.status === 400);
  for (let i = 0; i < 2; i++) await anon.req("POST", "/contact", { body: { name: "Anna", email: "anna@x.de", message: "again" } });
  r = await anon.req("POST", "/contact", { body: { name: "Anna", email: "anna@x.de", message: "4th" } }); ok("4th request from one email in a day -> 429", r.status === 429);
  r = await mod.req("GET", "/contact"); ok("admin sees stored requests (bot not stored)", r.status === 200 && r.data.some((c) => c.email === "anna@x.de") && !r.data.some((c) => c.email === "bot@x.com"));

  // ---------------- visitor journey
  const v = client();
  fs.unlinkSync(SENT);
  r = await v.req("POST", "/account/register", { body: { name: "Test Visitor", email: "Visitor@X.fr", password: "visitor-pass-12", country: "France", locale: "en" } });
  ok("register -> 201 {ok:true}", r.status === 201 && r.data.ok === true);
  const mail = sent().find((m) => m.to[0] === "visitor@x.fr");
  const vtok = mail && /token=([A-Za-z0-9_-]+)/.exec(mail.text)?.[1];
  ok("verification email in English with a token link", !!vtok && /Confirm your email/.test(mail.subject));
  r = await v.req("POST", "/account/login", { body: { email: "visitor@x.fr", password: "visitor-pass-12" } });
  const vc = r.setCookie.find((c) => c.startsWith("gt_visitor="));
  ok("visitor login -> HttpOnly cookie (SameSite=Lax)", r.status === 201 && /HttpOnly/i.test(vc) && /SameSite=Lax/i.test(vc));
  r = await v.req("GET", "/account/me"); ok("/account/me: not verified yet", r.status === 200 && r.data.verified === false);
  r = await v.req("POST", "/reviews", { csrf: true, body: { rating: 5, text: "Wonderful guide, truly." } }); ok("review before verification -> 403", r.status === 403);
  r = await v.req("POST", "/account/verify-email", { body: { token: vtok } }); ok("verify-email with the emailed token", r.status === 201 && r.data.ok);
  r = await v.req("POST", "/account/verify-email", { body: { token: vtok } }); ok("verify link is idempotent", r.status === 201);
  r = await v.req("POST", "/reviews", { body: { rating: 5, text: "Wonderful guide, truly." } }); ok("review without CSRF header -> 403", r.status === 403);
  r = await v.req("POST", "/reviews", { csrf: true, body: { rating: 5, text: "Wonderful guide, truly.", name: "HACKER", status: "APPROVED" } });
  ok("review after verification -> 201, PENDING, name from account", r.status === 201 && r.data.status === "PENDING" && r.data.name === "Test V.", JSON.stringify(r.data));
  const rid = r.data.id;
  r = await anon.req("GET", "/reviews"); ok("pending review is NOT public", !r.data.some((x) => x.id === rid));
  r = await mod.req("PATCH", `/reviews/${rid}/approve`, { csrf: true }); ok("moderator approves", r.status === 200);
  r = await anon.req("GET", "/reviews"); ok("approved review is public", r.data.some((x) => x.id === rid));
  r = await mod.req("PATCH", `/reviews/${rid}/verified`, { csrf: true, body: { verified: true } }); ok("moderator can mark Verified customer", r.status === 200 && r.data.verified === true);
  r = await admin.req("GET", "/account/me"); ok("admin cookie is NOT a visitor session", r.status === 401);
  r = await v.req("GET", "/auth/admin/me"); ok("visitor cookie is NOT an admin session", r.status === 401);
  r = await v.req("GET", "/account/export"); ok("data export", r.status === 200 && r.data.reviews.length === 1 && !JSON.stringify(r.data).includes("$2"));
  // password reset
  fs.unlinkSync(SENT);
  r = await anon.req("POST", "/account/forgot-password", { body: { email: "visitor@x.fr" } }); ok("forgot-password -> generic ok", r.status === 201);
  const rmail = sent().find((m) => /Reset your password/.test(m.subject)); const rtok = rmail && /token=([A-Za-z0-9_-]+)/.exec(rmail.text)?.[1];
  ok("reset email sent", !!rtok);
  r = await anon.req("POST", "/account/forgot-password", { body: { email: "ghost@nowhere.fr" } }); ok("unknown address -> same answer, no mail", r.status === 201 && sent().length === 1);
  r = await anon.req("POST", "/account/reset-password", { body: { token: rtok, password: "a-brand-new-pass-9" } }); ok("reset-password", r.status === 201);
  r = await v.req("GET", "/account/me"); ok("reset revoked the old session", r.status === 401);
  r = await anon.req("POST", "/account/login", { body: { email: "visitor@x.fr", password: "visitor-pass-12" } }); ok("old password rejected", r.status === 401);
  const v2 = client(); r = await v2.req("POST", "/account/login", { body: { email: "visitor@x.fr", password: "a-brand-new-pass-9" } }); ok("new password works", r.status === 201);
  r = await v2.req("DELETE", "/account/me", { csrf: true, body: { password: "wrong" } }); ok("delete account needs the password", r.status === 401);
  r = await v2.req("DELETE", "/account/me", { csrf: true, body: { password: "a-brand-new-pass-9" } }); ok("delete account", r.status === 200);
  r = await anon.req("GET", "/reviews"); ok("account deletion removed the person's review", !r.data.some((x) => x.id === rid));

  // ---------------- analytics + maintenance
  r = await anon.req("POST", "/analytics/events", { body: { vid: "3f2b8c1e-5d4a-4e7b-9a10-123456789abc", path: "/fr" } }); ok("analytics event without secret -> 401", r.status === 401);
  r = await anon.req("POST", "/analytics/events", { headers: { "x-analytics-secret": "wrong" }, body: { vid: "3f2b8c1e-5d4a-4e7b-9a10-123456789abc", path: "/fr" } }); ok("wrong secret -> 401", r.status === 401);
  r = await anon.req("POST", "/analytics/events", { headers: { "x-analytics-secret": "asecret" }, body: { vid: "3f2b8c1e-5d4a-4e7b-9a10-123456789abc", path: "/fr/destinations/carthage", country: "FR", device: "mobile", browser: "safari", source: "google.com" } }); ok("valid event -> 204", r.status === 204);
  r = await anon.req("POST", "/analytics/events", { headers: { "x-analytics-secret": "asecret" }, body: { vid: "3f2b8c1e-5d4a-4e7b-9a10-123456789abc", path: "/fr/verify-email?token=SECRET" } }); ok("path with a token is accepted by HTTP but NOT stored", r.status === 204);
  r = await admin.req("GET", "/analytics/summary?days=30"); ok("summary counts exactly the 1 valid event", r.status === 200 && r.data.pageViews === 1 && r.data.uniqueVisitors === 1, JSON.stringify(r.data).slice(0, 120));
  r = await anon.req("GET", "/maintenance/purge"); ok("purge without secret -> 401", r.status === 401);
  r = await anon.req("GET", "/maintenance/purge", { headers: { authorization: "Bearer csecret" } }); ok("purge with Cron secret -> 200", r.status === 200 && "analytics" in r.data);

  // ---------------- media (storage not configured here)
  r = await editor.req("POST", "/media/presign", { csrf: true, body: { contentType: "image/png", size: 1000 } }); ok("presign: not configured -> 503 (clear error, no crash)", r.status === 503);
  r = await editor.req("POST", "/media/presign", { csrf: true, body: { contentType: "image/svg+xml", size: 1000 } }); ok("presign: svg refused -> 400", r.status === 400);
  r = await mod.req("POST", "/media/presign", { csrf: true, body: { contentType: "image/png", size: 1000 } }); ok("presign: MODERATOR not allowed -> 403", r.status === 403);

  // ---------------- 2FA over HTTP
  const totp = require(BUILD + "/common/totp.js");
  r = await admin.req("POST", "/auth/admin/2fa/setup", { csrf: true }); const secret = r.data.secret; ok("2FA setup returns key + otpauth URI", r.status === 201 && /^otpauth:/.test(r.data.uri));
  const code = () => totp.hotp(totp.base32Decode(secret), Math.floor(Date.now() / 30000));
  r = await admin.req("POST", "/auth/admin/2fa/enable", { csrf: true, body: { code: "000000" } }); ok("2FA enable with wrong code -> 400", r.status === 400);
  r = await admin.req("POST", "/auth/admin/2fa/enable", { csrf: true, body: { code: code() } }); ok("2FA enable with right code", r.status === 201);
  const a2 = client();
  r = await a2.req("POST", "/auth/admin/login", { body: { email: "admin@x.tn", password: "Admin-pass-1234" } }); ok("login now demands the code (TOTP_REQUIRED)", r.status === 401 && r.data.message === "TOTP_REQUIRED");

  // ---------------- logout + revocation
  r = await mod.req("POST", "/auth/admin/logout", { csrf: true }); ok("logout clears the cookie", r.status === 201 && !mod.jar.has("gt_admin"));
  r = await mod.req("GET", "/reviews/all"); ok("after logout -> 401", r.status === 401);
  const e2 = client(); await e2.req("POST", "/auth/admin/login", { body: { email: "editor@x.tn", password: "Editor-pass-1234" } });
  r = await editor.req("POST", "/auth/admin/logout-all", { csrf: true }); ok("logout-all", r.status === 201);
  r = await e2.req("GET", "/auth/admin/me"); ok("logout-all killed the OTHER device's session too", r.status === 401);

  // ---------------- CORS
  let res = await fetch(B + "/destinations", { method: "OPTIONS", headers: { Origin: "http://localhost:3999", "Access-Control-Request-Method": "GET" } });
  ok("CORS: configured web origin allowed", res.headers.get("access-control-allow-origin") === "http://localhost:3999");
  ok("CORS: credentials NOT allowed (admin goes through the same-origin proxy)", res.headers.get("access-control-allow-credentials") !== "true");
  res = await fetch(B + "/destinations", { method: "OPTIONS", headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "GET" } });
  ok("CORS: other origins get no allow header", !res.headers.get("access-control-allow-origin"));

  console.log(`\n${pass} passed, ${fail} failed`); if (bad.length) console.log("FAILED:", bad.join(" | "));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error("CRASH", e); process.exit(2); });
