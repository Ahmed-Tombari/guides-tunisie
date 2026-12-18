# Putting the site online

Two Vercel projects (one for the website, one for the API) + a database + an image bucket + an email service.
Plan about half a day the first time. Do the steps in this order — each one feeds the next.

> **Never load the demo content on the real site.** The demo seed contains invented customer reviews.
> Always seed production with `SEED_DEMO=false` (step 3).

## 0. Accounts you need
| What | Suggested | Used for |
|---|---|---|
| Code host | GitHub | Vercel deploys from it |
| Hosting | Vercel | website + API |
| Database | Neon (PostgreSQL) | all content, accounts, requests |
| Image storage | Cloudflare R2 (or AWS S3) | photos |
| Email | Resend (or any Resend-compatible API) | notifications, verification, reset links |
| Domain | your registrar | e.g. `walid-chabbani.com` |

Install on your computer: Node 20+ and pnpm (`npm i -g pnpm`).

## 1. Generate the secrets (once)
Run `openssl rand -hex 32` **six times** and keep the results somewhere safe (a password manager):
`JWT_SECRET`, `REVALIDATION_SECRET`, `ANALYTICS_SECRET`, `CRON_SECRET`, `TOTP_ENCRYPTION_KEY`, `IP_HASH_SECRET`.
Losing `TOTP_ENCRYPTION_KEY` means everyone has to re-enrol two-factor authentication.

## 2. Database (Neon)
Create a project in the region closest to your visitors (Frankfurt suits France/Germany/Tunisia).
Neon shows two connection strings:
- **Pooled** (host contains `-pooler`) → `DATABASE_URL`, append `&pgbouncer=true`
- **Direct** → `DIRECT_URL`

## 3. Create the tables and the first account (from your computer)
```bash
pnpm install
export DATABASE_URL="<pooled string>"  DIRECT_URL="<direct string>"
export ADMIN_PASSWORD="<a 12+ character password you will change after first login>"
export SEED_DEMO=false
pnpm db:push      # creates the tables
pnpm db:seed      # creates walid@guides-tunisie.tn, Walid's profile skeleton and the three legal pages
```
Change the admin email in `packages/db/prisma/seed.ts` first if it should not be `walid@guides-tunisie.tn`.
Later, to add an editor or moderator: `STAFF_PASSWORD='…' pnpm staff -- someone@example.com "Full Name" EDITOR`.

## 4. Photo storage (Cloudflare R2)
1. Create a bucket (e.g. `walid-media`).
2. Make it publicly readable: attach a custom domain such as `media.your-domain.com` (best) or enable the `r2.dev` URL (fine for testing).
3. Create an API token with *Object Read & Write* on that bucket → `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`.
4. Add this **CORS rule** (without it, uploads from the admin are blocked by the browser):
```json
[{ "AllowedOrigins": ["https://www.your-domain.com"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["*"], "MaxAgeSeconds": 3600 }]
```
Values: `STORAGE_ENDPOINT` = `https://<account-id>.r2.cloudflarestorage.com`, `STORAGE_REGION` = `auto`,
`STORAGE_BUCKET`, `STORAGE_PUBLIC_URL` = the public address from step 2.

## 5. Email (Resend)
Add your domain, then add the DNS records they show (SPF, DKIM, and a DMARC record) at your registrar. Wait until it says *Verified* —
unverified domains land in spam or are refused. Then: `EMAIL_API_KEY`, `EMAIL_FROM` (e.g. `Walid Chabbani <contact@your-domain.com>`), `NOTIFY_EMAIL` (Walid's own inbox).

## 6. Deploy the API first
Vercel → *Add New → Project* → import the repo.
- **Root Directory:** `apps/api` · **Framework Preset:** Other · leave Build/Install commands empty (the `vercel-build` script builds the database package).
- **Environment variables:**

| Variable | Value |
|---|---|
| `DATABASE_URL`, `DIRECT_URL` | from step 2 |
| `JWT_SECRET`, `REVALIDATION_SECRET`, `ANALYTICS_SECRET`, `CRON_SECRET`, `TOTP_ENCRYPTION_KEY`, `IP_HASH_SECRET` | from step 1 |
| `WEB_URL` | `https://www.your-domain.com` (use a placeholder now, fix in step 8) |
| `STORAGE_*` (6 variables) | step 4 |
| `EMAIL_API_KEY`, `EMAIL_FROM`, `NOTIFY_EMAIL` | step 5 |
| `RETENTION_PURGE_REQUESTS` | `false` (see README before setting `true`) |

Deploy, then open `https://<your-api>.vercel.app/api/v1/health` → it must answer `{"status":"ok"}`.
**If it does not, read "If the API will not start" below before doing anything else.**

## 7. Deploy the website
A second Vercel project from the same repo.
- **Root Directory:** `apps/web` · **Framework:** Next.js
- **Environment variables:**

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://<your-api>.vercel.app/api/v1` — **needed at build time**; if it is wrong the admin cannot sign in |
| `NEXT_PUBLIC_SITE_URL` | `https://www.your-domain.com` |
| `REVALIDATION_SECRET`, `ANALYTICS_SECRET` | **same values as the API** |

## 8. Domain, then point the two projects at each other
1. Add `www.your-domain.com` (and the bare domain, redirecting to www) to the **web** project; follow Vercel's DNS instructions.
2. On the **API** project set `WEB_URL` to the final website address → *Redeploy*. (This is what allows email links, CORS and instant content refresh to work.)
3. If you changed `NEXT_PUBLIC_SITE_URL`, redeploy the web project.

## 9. First sign-in (do this immediately)
1. `https://www.your-domain.com/admin/login` with the seeded email and `ADMIN_PASSWORD`.
2. **Admin → Security:** change the password, turn on two-factor authentication.
3. Fill in the profile, destinations, tours, photos and the legal pages' `[placeholders]` — see `LAUNCH_CHECKLIST.md`.

## 10. Smoke test (about 15 minutes)
- [ ] `/` redirects to your browser's language; the language switcher works in all four languages; Arabic is right-to-left.
- [ ] Submit the contact form → **two emails arrive** (Walid and the visitor); the request shows in Admin → Messages.
- [ ] Admin → Destinations: create one, publish it → it appears on the public site **within a few seconds without redeploying** (this proves `REVALIDATION_SECRET` and `WEB_URL` are right).
- [ ] Upload a photo in a destination form → the preview appears (proves storage + CORS).
- [ ] Cookie banner appears; *Reject* → Admin → Analytics stays empty; accept, browse, reload analytics → one visitor.
- [ ] Register a visitor account → verification email arrives → confirm → write a review → it appears in Admin → Reviews, not on the site until approved.
- [ ] Paste a page link into WhatsApp or <https://www.opengraph.xyz> → title and image preview show.
- [ ] `/sitemap.xml` and `/robots.txt` load; footer legal pages load in all four languages.
- [ ] Add the uptime monitor of your choice on `https://<your-api>/api/v1/health` and on the home page.

## Troubleshooting
| Symptom | Likely cause and fix |
|---|---|
| `/api/v1/health` returns 503 | Wrong `DATABASE_URL`, or the database is paused. Check the string includes `sslmode=require`. |
| API logs: *Query engine library for current platform "rhel-openssl-3.0.x" could not be found* | Prisma client was generated without the Vercel engine. Confirm `binaryTargets` in `packages/db/prisma/schema.prisma` and that the build ran `vercel-build`; redeploy with *Clear build cache*. |
| Admin login does nothing / "Could not reach the server" | `NEXT_PUBLIC_API_URL` was missing or wrong **when the web project was built**. Fix it and redeploy the web project. |
| Public pages are empty | The API was unreachable while the site was building. Make sure the API is healthy, then redeploy the web project. |
| Edits in the admin don't appear on the site | `REVALIDATION_SECRET` differs between projects, or the API's `WEB_URL` is wrong. |
| Photo upload says it is blocked | Bucket CORS rule missing, or its allowed origin doesn't match the site address exactly. |
| Emails don't arrive | Domain not *Verified* at the email provider, or `EMAIL_FROM` is not on that domain. Check the API's function logs for `[email]` lines. |
| Something on the site looks unstyled or a script is blocked | The security policy may be blocking a resource. Set `CSP_REPORT_ONLY=1` on the **web** project and redeploy: the browser console then lists violations instead of blocking. |

## If the API will not start on Vercel
This is the least certain part of the setup: a Node API using Prisma inside a pnpm monorepo is a known awkward case on serverless platforms,
and it could not be tested from the machine this was built on. The code does not depend on Vercel. Any host that runs Node works —
Render, Railway and Fly.io are all fine and cost a few euros a month:

- **Build command:** `pnpm install --frozen-lockfile && pnpm --filter @gt/db build && pnpm --filter @gt/api build`
- **Start command:** `node apps/api/dist/main.js` (the host provides `PORT`)
- Same environment variables as step 6. Use the API's new public address as `NEXT_PUBLIC_API_URL` on the web project.
- Without Vercel Cron: schedule a daily request to `GET <api>/api/v1/maintenance/purge` with the header `Authorization: Bearer <CRON_SECRET>` (most hosts have a cron feature).

## Backups and upkeep
- Neon keeps point-in-time history (length depends on your plan): that is your backup. Test one restore before launch.
- Photos live in the bucket, not the database: enable versioning or a second copy if they matter to you.
- Monthly: `pnpm update` in a branch, check the preview deployment, merge.
- Keep the six secrets and the admin recovery process written down somewhere outside the project.
