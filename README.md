# Guides touristiques en Tunisie — Walid Chabbani

Multilingual (AR/FR/EN/DE, RTL) portfolio + back office.
Next.js 14 (public site + `/admin`) · NestJS 10 API · Prisma · PostgreSQL · Vercel.

| Read this | When |
|---|---|
| **`DEPLOY.md`** | putting the site online, step by step (accounts, secrets, two Vercel projects, smoke test, troubleshooting) |
| **`LAUNCH_CHECKLIST.md`** | what Walid must provide and what a lawyer must review before the public sees it |
| `CHANGES.md` | what each build round added and fixed, and what is **not** done or **not measured** |
| `pnpm test` | runs the 298 automated checks in ~25 s (no database or internet needed) |

## Quick start
```bash
npm i -g pnpm
pnpm install
cp .env.example .env        # fill DATABASE_URL, DIRECT_URL, JWT_SECRET, REVALIDATION_SECRET, ADMIN_PASSWORD
pnpm db:push                # create tables
pnpm db:seed                # demo content + admin user (walid@guides-tunisie.tn)
pnpm dev                    # web :3000 · admin :3000/admin · api :4000/api/v1
```
Each app reads env vars from its own folder when run locally: copy `.env` to `apps/api/.env`,
`apps/web/.env.local` and `packages/db/.env` (or export them in your shell).

## Deploy (two Vercel projects, one repo)
- **API**: root `apps/api`, framework "Other". Env: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `REVALIDATION_SECRET`, `WEB_URL`.
- **Web**: root `apps/web`, framework Next.js. Env: `NEXT_PUBLIC_API_URL`, `REVALIDATION_SECRET`.
- Run `pnpm db:seed` once against production, then change nothing else by hand: edit content in `/admin`.

## What changed vs. the original PDF codebase
See `CHANGES.md`.

## Photo uploads (one-time setup)
Photos go from the admin's browser straight to an S3-compatible bucket (Cloudflare R2, AWS S3, Supabase Storage…).
1. Create a bucket and make its files publicly readable (or put a CDN / custom domain in front).
2. Fill the `STORAGE_*` variables on the **API** project (see `.env.example`). `STORAGE_PUBLIC_URL` is the public base URL of the bucket.
3. Add a CORS rule on the bucket, otherwise browsers block the upload:
```json
[{ "AllowedOrigins": ["https://your-site.com"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["*"], "MaxAgeSeconds": 3600 }]
```
Until step 2 is done the upload button reports "Image storage is not configured"; pasting an https link still works.

## Email notifications (one-time setup)
1. Create an account with a transactional email provider (the code speaks the Resend API; `EMAIL_API_URL` can point at a compatible one).
2. Verify your sending domain with them (SPF/DKIM) — without this, mail lands in spam or is refused.
3. Set on the **API** project: `EMAIL_API_KEY`, `EMAIL_FROM` (an address on the verified domain), `NOTIFY_EMAIL` (Walid's inbox).
4. Submit the contact form once and check both mails arrive.

What is sent: Walid gets an email for each contact message, call request and new review (hitting *Reply* answers the visitor directly).
Visitors get a confirmation in their own language, and a second email when Walid confirms their call.
If email is not configured, or the provider is down, requests are still saved and appear in the admin.

## Admin security (read before launch)
- Sessions are an **HttpOnly, Secure, SameSite=Strict cookie** (8 h). The admin pages call the API through the same-origin path `/backend/*`
  (a rewrite in `apps/web/next.config.mjs`), so `NEXT_PUBLIC_API_URL` must be set on the **web** project *at build time*.
- Set `JWT_SECRET`, `TOTP_ENCRYPTION_KEY`, `IP_HASH_SECRET` (each `openssl rand -hex 32`) on the API project. Rotating `TOTP_ENCRYPTION_KEY` invalidates enrolled 2FA.
- After the first sign-in go to **Admin → Security** and turn on two-factor authentication, then change the seeded password (12+ characters).
- 5 wrong passwords lock the account for 15 minutes. "Sign out of all devices" and password changes revoke every session instantly.
- Roles: `SUPER_ADMIN` everything · `EDITOR` destinations, tours, gallery, profile, uploads · `MODERATOR` reviews, messages, call requests. New routes are SUPER_ADMIN-only unless tagged with `@Roles(...)`.
- Every admin change and every sign-in attempt appears in **Admin → Activity log** (who, what, when, hashed IP; no request bodies).
- There is no screen yet to create more staff users; insert them with the seed script or SQL (role `EDITOR` / `MODERATOR`, bcrypt-hashed password).

## Visitor accounts and reviews
- Visitors register at `/{lang}/account`, confirm their email from a link (valid 24 h), then can write one review at a time (max 5 per account). Reviews always go through moderation.
- Sessions use their own HttpOnly cookie (`gt_visitor`, 14 days), separate from the admin cookie; the two token types cannot be swapped.
- **"Verified customer"** is added automatically when the reviewer's email matches a contact or call request that Walid marked **Completed** in the admin; Walid can also toggle it by hand on the Reviews tab.
- Reviews show the reviewer as "Claire D." (first name + last initial) and the country from the account.
- Visitors can reset a forgotten password, download all their data, and delete their account (this also deletes their reviews; contact/call requests are kept until the retention period ends).
- Links in emails are built from `WEB_URL` — make sure it is the real public address of the web project.

## Analytics, cookie banner and legal pages
- **Nothing is measured without consent.** The banner offers *Reject*, *Customize* and *Accept* with equal weight; the choice is kept 6 months in `gt_consent` and can be changed from **Cookie settings** in the footer. A browser Do-Not-Track / Global Privacy Control signal is always honoured.
- When allowed, each page view sends: a random anonymous ID (`gt_vid`, 13 months), the page path (no query string, no `#`), the visit source (referrer host or `utm_source`), device and browser category, and an approximate country (from Vercel's `x-vercel-ip-country` header). **No IP address, name or email is stored.** Account, verification and password-reset pages are never measured.
- The browser talks to the site's own `/api/collect`, which re-checks consent and forwards to the API with a shared secret. Set the **same** `ANALYTICS_SECRET` on the web and API projects.
- **Admin → Analytics** (super admin): visitors, page views, countries, languages, devices, sources, top pages, daily trend and contact/call/sign-up/review counts.
- **Retention:** a daily Vercel Cron job (`/api/v1/maintenance/purge`, needs `CRON_SECRET` on the API project) deletes analytics after 13 months, audit logs after 24 months, spent email links, and visitor accounts never verified after 30 days. Contact/call requests are only purged after 24 months if you set `RETENTION_PURGE_REQUESTS=true`.
- **Legal pages** (`/{lang}/legal/privacy|cookies|terms`) are editable in **Admin → Legal pages**. The seeded text describes what this code actually does, but it contains **[bracketed placeholders]** (business address, registration number, list of service providers, cancellation terms, governing law). **Have a lawyer review and complete them before launch.**

## Translated addresses and tour ↔ destination link
- Each destination and tour has a **permanent URL name** (never changes) plus an optional **public address per language**, e.g. `/de/reiseziele/karthago`, `/fr/circuits/carthage-sidi-bou-said`, `/ar/الوجهات/قرطاج`. Empty = the permanent name is used.
- Section words per language live in `apps/web/src/lib/segments.ts` (destinations / reiseziele / الوجهات, tours / circuits / touren / الجولات, gallery / galerie / المعرض). The middleware serves them from the real routes and 308-redirects any other form (English folder name, another language's word, the permanent slug, an old address) to the one canonical URL. Canonical and `hreflang` links and the sitemap use the translated addresses.
- Address rules: fr/en/de = lowercase a–z, digits, hyphens (write `ue` for ü); Arabic may use Arabic letters. Every address must be unique across all items, whatever the language.
- **Changing an address** makes the old address stop working, but the permanent URL name always redirects to the current one. Use it in newsletters or printed material.
- A tour now points at a **destination record** (dropdown in the tour form). The destination page lists its published tours and each tour links back. After `pnpm db:push`, run `pnpm db:seed` to fill addresses and links for the demo content; tours you created earlier keep their old free-text destination until you pick one.

## Tests
`pnpm test` compiles the API, runs seven suites against an in-memory stand-in for the database, then boots the **real NestJS application**
and drives it over HTTP (admin and visitor login cookies, CSRF, roles, audit log, contact + email, the whole visitor/review journey,
analytics, the cleanup job, CORS). Add a check to `tests/suites/` whenever you change behaviour. What the tests cannot cover is listed
under *Not measured* in `CHANGES.md`.
