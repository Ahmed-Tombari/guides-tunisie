# Before the site goes public

The code is ready for content; the content and the legal details can only come from Walid.
Where to enter each item is in the right-hand column. Tick everything before announcing the site.

## 1. Walid's identity (Admin → My profile)
- [ ] Exact spelling of the name in Latin letters **and** Arabic (the site currently says "Walid Chabbani" / «وليد الشباني»)
- [ ] Professional title, in four languages
- [ ] Homepage introduction and full biography, in four languages
- [ ] Years of experience, languages spoken
- [ ] Public email, public phone, WhatsApp number (decide which of these may be public)
- [ ] Professional portrait (replaces the placeholder hero photo; the file is uploaded in the profile form)
- [ ] Qualifications, certificates and guide-licence number — **only if Walid wants them shown.** *(Not built yet: no field exists. Add them to the biography text for now.)*

## 2. Destinations and tours (Admin → Destinations / Tours)
- [ ] Every destination Walid covers: name, summary and description in four languages, region, "from" price, a real photo
- [ ] Every tour: title, summary, description, destination, duration, group size, price, photo — in four languages
- [ ] A public address per language for each (optional; otherwise the permanent URL name is used)
- [ ] Prices checked: the site says "from" prices are indicative. Confirm that is how Walid wants it
- [ ] Remove or unpublish anything left over from testing

## 3. Photos (Admin → Gallery)
- [ ] Real photographs only, each with **alternative text** (French is required; add the other languages)
- [ ] Photographer credit and date where known
- [ ] **Consent**: for every photo showing a recognisable person, set *Consent obtained* only after that person agreed to publication. Photos stay unpublishable while *Pending*
- [ ] Order the photos (lower number first)

## 4. Reviews
- [ ] The demo reviews are **not** in production if you seeded with `SEED_DEMO=false`. Check Admin → Reviews is empty
- [ ] Never type customer reviews in on their behalf. Ask real customers to register and write their own (the "Write a review" button), then approve them
- [ ] Past customers' emails that match a *Completed* contact/call request get the **Verified customer** label automatically. Mark old requests *Completed* if they were real

## 5. Legal pages (Admin → Legal pages) — **needs a professional**
The three pages are drafts that describe what the software really does. They contain `[bracketed placeholders]`. Have a lawyer in Tunisia and/or the EU review them (Walid's visitors are mostly European, so the GDPR applies in practice) and fill in:
- [ ] Walid's business address and registration / tax number
- [ ] The list of service providers (hosting, database, photo storage, email — the ones you really use) and where they store data
- [ ] Cancellation and refund terms, limitation of liability, governing law and court
- [ ] Contact address for privacy requests
- [ ] Whether a legal notice ("mentions légales" / "Impressum" for German visitors) is required for Walid's situation

## 6. Settings to confirm
- [ ] `NOTIFY_EMAIL` is an inbox Walid reads every day. The site promises an answer within 24 hours
- [ ] Walid knows how to: approve reviews, reply to requests, mark a request *Completed*, unpublish a photo
- [ ] Two-factor authentication is on for every staff account; the six secrets are stored in a password manager
- [ ] Domain emails (SPF/DKIM) are verified so confirmations don't go to spam
- [ ] The Cookie banner wording and the Analytics section of the privacy policy match what is actually switched on

## 7. Final checks
- [ ] Walk through `DEPLOY.md` §10 (smoke test) on the real domain
- [ ] Open the site on a phone, in all four languages, including Arabic
- [ ] Run <https://pagespeed.web.dev> on the home page and a destination page (targets in the brief: performance ≥ 90, LCP < 2.5 s). *This has not been measured yet — see "Not measured" in `CHANGES.md`.*
- [ ] Share a link in WhatsApp to check the preview image
- [ ] Ask two people who did not build it to try the contact form and the call request

## Not part of this version (decide later)
Stories / travel blog with comments · online payment and live availability calendar · a screen to create staff accounts (use `pnpm staff`) ·
two-factor recovery codes (if a phone is lost, a developer resets it in the database) · error monitoring (e.g. Sentry) · automated browser tests.
