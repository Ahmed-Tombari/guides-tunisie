---
name: template-design-port
description: >-
  Port a static HTML/CSS/Tailwind reference template directory into a CSP-strict,
  multilingual Next.js App Router application. Use when the user asks to apply
  the design of a local template folder or reference site to the web app.
---

# Porting a Reference Template to Next.js

## Steps

1. **Inspect the local template first**: Read the template's `index.html`, CSS/Tailwind config, and `assets/` directory (`fonts/`, `images/`) to extract exact hex colors, font families, spacing, shadows, and section cadence.
2. **Self-host fonts and decorative assets (CSP compliance)**:
   - Copy local `.woff2`/`.woff` font files into `apps/web/public/fonts/` and register them via `@fontsource-variable/*` or `@font-face` in `globals.css` (never use external `@import url('https://fonts.googleapis.com/...')`).
   - Copy decorative background images, dividers, and SVG icons into `apps/web/public/<theme>/`.
3. **Map Tailwind theme tokens**: Update `apps/web/tailwind.config.ts` and `apps/web/src/app/globals.css` with the extracted palette, font stacks, shadows, and reusable component classes (`.btn`, `.card`, `.field`, `.tag`).
4. **Adapt components while preserving app logic**:
   - Keep transparent-to-sticky headers conditional (`transparentTop`) so inner pages with light backgrounds maintain readable contrast.
   - Use logical directional utilities (`start-`, `end-`, `ps-`, `pe-`, `rtl:rotate-180`) so RTL (`ar`) renders cleanly.
   - Wire interactive template controls (e.g., hero trip-planner bar) into existing form state without breaking honeypots, consent checkboxes, or API routes.
5. **Verify**: Run `pnpm build`, `pnpm test`, and check live HTTP `200` status on localized routes and copied font/asset URLs.
