# Fixes applied to the PDF codebase
- `@gt/db` is now compiled (`tsc`) — Node cannot run a raw `index.ts` workspace package.
- Added missing `express` dependency to the API; API `tsconfig` limited to `src` so `dist/main.js` is correct.
- Replaced the root layout (no `<html>`) with two real root layouts: `[lang]` and `admin`.
- Web app no longer depends on Prisma; API client falls back to empty data instead of crashing builds.
- Admin/CRUD endpoints whitelist writable fields (no mass assignment); statuses validated; public forms validated and length-capped.
- Revalidation secret moved from URL to `x-revalidation-secret` header, compared in constant time, tags allow-listed.
- Seed admin password comes from `ADMIN_PASSWORD` (or is generated); login form no longer pre-filled with credentials.
- Registration rejects duplicate emails; bcrypt cost 12; password min 8.
- Hero stats use real data (years, languages, review average) instead of invented "850+ travelers / 4.9★".
- Contact form: consent checkbox, error state, labels, 44px targets, call method selector.
- Language choice persisted in a cookie and honoured by the middleware.
- Arabic strings retyped (the PDF text layer had them scrambled).

# Added in round 2
- Detail pages: `/[lang]/destinations/[slug]` and `/[lang]/tours/[slug]` (SSG + on-demand revalidation, canonical + hreflang, JSON-LD).
- API: `GET /destinations/:slug`, `GET /tours/:slug` (published only, 404 otherwise); optional translatable `description` on both.
- `sitemap.xml` (per language, with alternates) and `robots.txt` (blocks /admin and /api). Set `NEXT_PUBLIC_SITE_URL` in production.
- Known simplification: slugs are shared across languages (the brief wants translated slugs, e.g. /de/reiseziele/...).
- Known simplification: "related tours" on a destination page is matched heuristically; replace with a real relation.

# Added in round 3 — admin editing
- `/admin/edit/destinations/new|:id`, `/admin/edit/tours/new|:id`, `/admin/edit/profile/profile`: one reusable form, 4-language fields (Arabic inputs are RTL), live "Missing: de, ar" translation hints, URL name locked after creation.
- Dashboard: New / Edit / Publish-Unpublish / Delete (with in-page confirmation), "My profile" link.
- API `common/validate.ts`: slug format, 4-language objects (French required for name/title/summary), whole-number prices ≥ 0, status/currency allow-lists, https-only image URLs, duplicate slug → 409, missing fields → 400 (never 500).
- Images are still pasted as https URLs. Upload (object storage) is the next gap.

# Added in round 4 — photo upload
- `POST /media/presign` (admin only): returns a 5-minute signed PUT URL. Allowed: JPEG/PNG/WebP/AVIF, 1 B–8 MB. Size and content-type are part of the signature, so the bucket itself rejects anything else. Files get random names under `uploads/YYYY/MM/`.
- Admin forms: image fields now have Upload/Replace with preview, still accepting a pasted https link.
- Not covered yet: alt text, captions, photographer credit and consent status per image (brief section 15.4), image resizing/AVIF variants, deleting unused files.

# Added in round 5 — media library and gallery
- New `MediaItem` model (alt text ×4, caption ×4, credit, destination, date taken, consent, status). Run `pnpm db:push`.
- **Consent rule, enforced in the API:** a photo can only be PUBLISHED when consent is NOT_REQUIRED or OBTAINED. Defaults are PENDING + DRAFT. Withdrawing consent on a published photo is refused until it is unpublished. The public endpoint re-checks consent when reading.
- French alt text is required for every photo (accessibility); other languages fall back to French.
- `GET /gallery` (public), admin CRUD under `/gallery`; deleting a photo also deletes the file from the bucket (only our own `uploads/…` files, strict key pattern).
- Public `/[lang]/gallery` with accessible lightbox (native `<dialog>`: focus trap, Esc, arrow keys, focus returns to the thumbnail, RTL-aware arrows) plus a 6-photo preview on the homepage.
- Header links now work from every page (`/fr#contact`, `/fr/gallery`).
- Not covered: bulk upload, drag-and-drop ordering, per-tour/destination galleries, image resizing.

# Added in round 6 — email and anti-abuse
- `EmailService` (HTTP API, 5 s timeout, awaited so serverless doesn't freeze it, never throws) and templates in FR/EN/DE/AR (Arabic is RTL). All user text is HTML-escaped; subjects are single-line.
- Walid is notified of contact messages, call requests and reviews awaiting moderation; visitors get a localized receipt; a call confirmation email is sent once.
- Anti-abuse (brief §26 "spam contact requests"): per-email limit (3 per 24 h), global circuit breaker (40 per hour), hidden honeypot field. DB-based, so it works on serverless and stores no IP addresses. Friendly localized message on HTTP 429.
- Visitor emails are lower-cased before storing.
- Not covered: email verification for visitors, a "reply from the admin" button, reminders before calls, per-IP/CAPTCHA protection.

# Added in round 7 — admin security
- **Session:** HttpOnly + Secure + SameSite=Strict cookie instead of a token in `localStorage`; same-origin `/backend` proxy so it works across Vercel projects and in Safari. The old `Authorization: Bearer` path for staff is gone.
- **CSRF:** every state-changing admin call must carry `x-gt-csrf: 1` (cross-site pages can't add it); CORS no longer allows credentials.
- **Login:** lockout after 5 failures (15 min), identical error for unknown user / wrong password / locked (no account enumeration), constant-time dummy compare, staff can't use the visitor login.
- **2FA (TOTP, RFC 6238):** setup/enable/disable screens, secrets AES-256-GCM encrypted at rest, a code works once (replay-proof), ±30 s clock tolerance.
- **Revocation:** `tokenVersion` checked against the database on every request — password change, "sign out everywhere" or demotion take effect immediately.
- **Roles enforced** server-side with deny-by-default; dashboard hides what a role can't use.
- **Audit log:** global interceptor records every staff mutation + login events; "Activity log" tab. Stores no bodies; IPs only as keyed hashes.
- Password policy for changes: 12–128 chars; seed refuses shorter `ADMIN_PASSWORD`.
- Security headers on the site (nosniff, frame, referrer, HSTS, permissions) and `no-store` on authenticated API responses.
- **Bug fixed (since round 1):** `middleware.ts` sat outside `src/` so Next ignored it — language auto-detection and `/` → `/fr` never ran. Moved to `src/middleware.ts` and verified.
- Not covered: CSP header, per-IP login throttling, "previous/new values" in the audit log, staff-management screen, 2FA recovery codes (if the phone is lost, reset `totpEnabled` in the database).

# Added in round 8 — visitor accounts and verified reviews
- API `/account/*`: register, login, logout, me, update, verify-email, resend-verification, forgot/reset-password, reviews, export, delete. New `EmailToken` table (only SHA-256 hashes stored; verify 24 h, reset 1 h, max 3 per hour per user, single-use). Run `pnpm db:push`.
- No account enumeration: registering an existing address, or asking to reset an unknown one, gives the same answer. Same lockout rule as staff (5 failures → 15 min). Sign-ups capped at 20/hour overall + honeypot.
- Reset revokes all sessions; verification links are idempotent (mail scanners / double clicks can't break them).
- **Token typing:** admin and visitor JWTs carry `typ`; each guard rejects the other. The old `/auth/login` and `/auth/register` (token in the response body) were removed.
- **Reviews now require a verified, signed-in visitor.** Name/status/verified in the request body are ignored. One pending review at a time, 5 max, 10–2000 chars, rating 1–5.
- Web: `/[lang]/account` (login, register, forgot, profile, review form with accessible star rating, my reviews + status, export, delete with password), `/[lang]/verify-email`, `/[lang]/reset-password` — all 4 languages, noindex, blocked in robots.txt. "Account" link in the header; "Write a review" button under the reviews.
- Admin: "Mark verified" toggle on reviews; "Mark completed" on messages and calls (this is the evidence behind the Verified label); new `PATCH /call-requests/:id/complete`.
- Not covered: story comments (stories don't exist yet), review photos, editing a review after submitting, a privacy-policy/terms page (the consent checkboxes mention data use but link nowhere yet), social login.

# Added in round 9 — analytics, cookie consent, legal pages, retention
- **Consent banner** (4 languages, RTL-aware, keyboard accessible, reject as prominent as accept), re-openable from the footer; respects DNT / Global Privacy Control.
- **Collector** `/api/collect`: refuses unless the consent cookie says yes, drops bots/oversized bodies/privacy-signal requests, forwards only whitelisted fields (an `ip` or `email` field in the request is discarded). API side validates every field: paths must be `/{lang}/…` without query or hash, private pages are never recorded, flood guard of 300 events/hour per anonymous ID, endpoint protected by a shared secret compared in constant time.
- **Admin analytics tab** with KPIs, daily chart, top countries/languages/devices/sources/pages, conversions. `VisitEvent` reshaped (source, browser; no referrer URL). Run `pnpm db:push`.
- **Retention job** (Vercel Cron, `CRON_SECRET`): 13 months analytics, 24 months audit logs, expired email tokens, stale unverified accounts; customer requests only if `RETENTION_PURGE_REQUESTS=true`.
- **Legal pages** (privacy, cookies, terms) × 4 languages, stored in the database, editable in the admin, rendered as plain elements (no raw HTML). Linked from footer, banner, contact form and sign-up. Seed never overwrites edits.
- Fixed: help text under translatable admin fields (e.g. alt-text guidance) was never displayed.
- **Not legal advice:** seeded policies are drafts with placeholders; a lawyer must review them. Not covered: per-event consent log, "session duration", marketing cookies (none exist), deleting a visitor's analytics history on request (IDs are anonymous, but there is no lookup by person).

# Added in round 10 — translated addresses and real tour ↔ destination relation
- **Schema (run `pnpm db:push`, non-destructive):** `slugs` (JSON per language) on Destination and Tour; `Tour.destinationId` → `Destination` (set null on delete); `Tour.destination` text kept as optional legacy. Seed adds a 5th destination (Tunis medina) so every demo tour has one.
- **API:** `GET /destinations/:x` and `GET /tours/:x` accept the permanent slug or an address in any language; destination detail includes its published tours; tours include a small `destinationRef`. Address validation (ASCII for fr/en/de, Arabic letters for ar, NFC-normalised, no slashes/dots/spaces/uppercase), global uniqueness across rows and languages (409 with a clear message), unknown destination → 400. Renaming a destination refreshes both destination and tour caches.
- **Web:** translated section names via middleware rewrite + 308 canonicalisation; pages redirect permanently when the address isn't the canonical one for that language; canonical/hreflang/sitemap use translated, percent-encoded addresses; cards, header and homepage links updated; destination page shows its real tours; tour page links back to its destination.
- **Admin:** per-language address fields with a live URL preview; destination dropdown on tours; tours table shows the linked destination.
- **Verified end to end** on a production build against a mock API: 8 translated pages served (incl. Arabic), 8 kinds of wrong URL redirected correctly, unknown addresses 404, sitemap and hreflang correct.
- Not covered: redirect history for old addresses (only the permanent slug survives a change), translated address for the About/Stories pages (those pages don't exist yet), `/legal/...` keeps the English word in every language.

# Added in round 11 — launch readiness
- **Real-application test.** Until now the API had only been tested piece by piece (Prisma cannot download its engine in the build environment). The actual NestJS app is now booted (61 routes, every module's dependencies resolve) with an in-memory stand-in for the database and exercised over HTTP: **90 checks, no wiring bugs found**. Everything is in `tests/` and runs with `pnpm test` (298 checks in ~25 s).
- **Fonts are self-hosted** (variable Inter, Cormorant Garamond, Noto Sans Arabic via `@fontsource-variable`): no request goes to Google at page-load or build time. The production CSS references only `/_next/static/media/*.woff2`; the browser downloads only the subsets a page uses (616 KB are shipped in total, all subsets).
- **Content-Security-Policy** (production only): no third-party scripts, styles, fonts or connections; https images allowed (photos from the admin); admin pages may also connect to the image bucket for uploads. Exactly one policy header per page (two would be intersected). `CSP_REPORT_ONLY=1` turns it into a log-only mode for a safe first deployment.
- **Contact form now posts through the same-origin `/backend` proxy** (it called the API's domain directly, which the policy would have blocked and which needed CORS).
- **Favicon, home-screen icon, social-share image (1200×630) and web manifest** are generated at build time (`next/og`), plus `og:site_name`, Twitter card and `metadataBase`. *Bug found by testing and fixed:* the language middleware redirected `/icon`, `/apple-icon` and `/opengraph-image` to `/fr/…`, which would have broken the favicon and every shared-link preview. The first version of the share image contained Arabic text, which made the build download a font from Google; removed.
- **Photo upload shrinks images in the browser** (longest side 2000 px, WebP) before sending: much faster pages, and re-encoding removes EXIF data including the **GPS position** phones embed in JPEGs. Falls back to the original file on any problem.
- **Health endpoint** `GET /api/v1/health` (503 when the database is down) for uptime monitors. **`pnpm staff`** creates editor/moderator accounts. Prisma `binaryTargets` now includes Vercel's `rhel-openssl-3.0.x`. API Vercel config moved off the legacy `builds` setting (`vercel-build` script + `rewrites`). `engines.node >= 20`. Removed a deprecated `baseUrl` TypeScript option.
- **Seed:** `SEED_DEMO=false` skips demo destinations, tours and the invented customer reviews. **Always use it for the real site.**
- **`pnpm-lock.yaml` is included** and a clean `pnpm install --frozen-lockfile` was verified (Vercel installs this way).
- New: `DEPLOY.md`, `LAUNCH_CHECKLIST.md`.

## Not measured / not verified (be aware before launch)
These could not be checked from the environment this was built in. None is known to be broken; all are untested.
- **A real PostgreSQL database and Prisma's real query engine.** Queries were run against an in-memory stand-in that implements the filters the code uses. First run of `pnpm db:push` / `db:seed` / the API on a real database is the real test.
- **The API on Vercel.** Node + Prisma inside a pnpm monorepo is a known awkward case for serverless; see "If the API will not start" in `DEPLOY.md` for the tested-in-principle fallback (any Node host).
- **A real browser.** Page structure, headers, redirects and assets were checked on a production build with `curl`; nothing was rendered or clicked in Chrome/Safari/Firefox. Unverified in a browser: the cookie banner interaction, the gallery lightbox, the star-rating widget, the photo-shrinking canvas code (its logic is unit-tested with stubs), the CSP in practice (use `CSP_REPORT_ONLY=1` first), and right-to-left layout *quality* (it renders `dir="rtl"`, but nobody has looked at it).
- **Lighthouse / Core Web Vitals.** The brief asks for performance ≥ 90 and LCP < 2.5 s. The home page ships 104 kB of JavaScript on first load, images are lazy-loaded and uploads are shrunk, but nothing has been measured. Run PageSpeed Insights after deploying. Photos served straight from the bucket are not resized per device; a CDN with image resizing is the next step if scores disappoint.
- **Email deliverability and the email provider's real API**, **R2/S3 uploads and the bucket's CORS**, **Cloudflare/Vercel country header** for the analytics country (the countries chart will show "??" outside Vercel).
- **Accessibility audit** (screen reader, keyboard-only walkthrough). Semantics, labels, focus styles and 44 px targets were built in; no audit was done.
- **Translation quality.** French/German/Arabic UI strings, emails and the legal drafts were written by an AI and need a native review.
