# STATUS · Harding Christian Academy Website

Updated: 2026-12-11 | Branch: main (be8e85c) | Checks: build, check, ESLint, and local production smoke passed

## DONE

- Confirmed Codeberg and GitHub main both point to `be8e85c`.
- Restored the typed root layout props declaration. Vercel adapter output builds locally.
- Kept one business-profile verification tag in the rendered head across all 12 public pages.
- Verified public pages, robots, sitemap, favicon, 404, and empty admissions and contact form rejection in production preview.

## NEXT

- Fix is in the working tree. Release when authorized.
- `pnpm lint` still flags existing formatting in `.commandcode/taste/taste.md`. Changed-file formatting and standalone ESLint pass.

## FILES

- `src/routes/+layout.svelte` — typed child snippet and verification tag.
- `src/app.html` — shared HTML shell.
