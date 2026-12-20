# Guides Tunisie — Workspace Rules

## Package Manager & Windows Compatibility
- Always use `pnpm` (never `npm install`, which creates a `package-lock.json` that fails on `workspace:*` dependencies).
- Keep static metadata images (`apps/web/src/app/icon.png`, `apple-icon.png`, `opengraph-image.png`) instead of Edge `next/og` routes or `src/middleware.ts`: Vercel Services rejects Edge Runtime outputs, and Next.js 14.2.5's Node `@vercel/og` bundle throws `TypeError: Invalid URL` on Windows during `next build`.
- Keep `pnpm test` wired to the cross-platform runner (`node tests/run.js`) so tests do not fail on WSL/POSIX `NODE_PATH` differences on Windows.
- Ensure `apps/api/src/env.ts` remains imported before `AppModule` in `apps/api/src/main.ts` so local `pnpm dev` loads `.env` automatically.

## Security & CSP Constraints for Frontend Design
- `apps/web/next.config.mjs` enforces `font-src 'self'` and `connect-src 'self'` on public pages in production. Never load Google Fonts or external CDN CSS/JS/fonts in web components or `globals.css`; always self-host fonts under `apps/web/public/fonts/` or `@fontsource-variable/*` packages and copy static decorative assets under `apps/web/public/`.
- Maintain full multilingual (`ar`, `fr`, `en`, `de`) and RTL (`dir="rtl"`, logical Tailwind properties `ps-`/`pe-`/`start-`/`end-`/`ms-`/`me-`) support as well as `prefers-reduced-motion: reduce` overrides.
- Keep equal visual weight on Reject and Accept controls in `ConsentBanner.tsx`.

## Design References
- Use the Wayfare design system (`primary: #007595`, `blue: #003248`, `Switzer` + `Playfair Display` italic) derived from `apps/web/wayfare-free-version`. Avoid generic boilerplate card layouts.
- When a local reference template folder exists in the workspace, inspect and extract its tokens, fonts, and assets directly rather than scraping an external URL or inventing new styles.

## Verification
- Run `pnpm build` and `pnpm test` after edits before reporting completion.
