# time-overlay

`time-overlay` is a Next.js app bootstrapped with `pnpm`, `TypeScript`, `ESLint`, App Router, Tailwind CSS v4, `src/` layout, and `shadcn/ui`.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript 5
- Tailwind CSS 4
- `shadcn/ui` with `base-nova` style and `@base-ui/react`
- `lucide-react` for icons

## Commands

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm test -- --run
pnpm release:test
```

## Export pipeline

Exports run locally in the browser; no frames or fonts are uploaded.

- Entitlements are free 300 seconds and Pro 3600 seconds. For PNG sequence, 600
  seconds is only the threshold that opens the long-export preparation step; it
  is not a duration limit.
- Short PNG jobs keep the single-download experience. Long PNG jobs ask for a
  save folder (desktop Chrome with the File System Access API) or stream into
  browser storage (OPFS) for per-part downloads.
- PNG parts are ordinary independent ZIPs capped at 512 MiB and 10,000 PNGs.
  Frame names use one fixed global width (for example `frame-000001.png` through
  `frame-108000.png`), so every part merges into one continuous sequence.
- A durable manifest plus an IndexedDB checkpoint let a cancelled, refreshed or
  crashed job resume after the last fully validated part. Recovery re-validates
  each part's size, central-directory digest and frame range before writing.
- If an OPFS flush fails, export reports the original storage error and releases
  the file handle so the incomplete part can be removed. A failed close remains
  eligible for another close attempt during cleanup.
- The first part contains `EXPORT-INSTRUCTIONS.txt` and macOS/Linux/Windows
  conversion scripts. The scripts verify every frame number from 1 to N and
  refuse to produce a shortened ProRes file when a part is missing.
- Built-in Geist Mono/Sans are bundled under `public/fonts` and loaded into the
  export worker before rendering. This pins the canvas face across recovery and
  prevents an OS fallback from changing glyphs mid-sequence.

The 3600-second PNG implementation and its acceptance contract live in
`docs/superpowers/specs/2026-11-03-long-png-sequence-export.md`. Observed
verification results, memory samples and remaining platform gates are recorded
in `docs/export/png-sequence-verification.md`.

## Production release

Run `pnpm release:solo` from a clean main checkout synced with origin/main.
The script builds inside local linux/amd64 Docker and uploads the finished
`.vercel/output` to Vercel with `--prebuilt --prod`. This avoids remote source
build usage; Vercel still hosts the site and runs its functions.

Git automatic deployments are disabled in `vercel.json`: pushing or merging
does not release the site. Validate a committed branch without deploying using
`pnpm release:solo --build-only`. Use `--reuse-artifact` to reuse only a matching,
verified cached output. Do not use Dashboard Redeploy or ordinary `vercel --prod`.

Setup, first cutover, environment handling and rollback:
[local prebuilt release runbook](docs/deploy/local-prebuilt-release.md).

## Public publication configuration

Trust pages read public, non-secret values from the build environment:

```bash
NEXT_PUBLIC_SITE_OPERATOR_NAME="Public operator or studio name"
NEXT_PUBLIC_SITE_AUTHOR_NAME="Public author or editorial team name"
NEXT_PUBLIC_SITE_CONTACT_EMAIL="public@example.com"
NEXT_PUBLIC_SITE_JURISDICTION="Country, state, or other governing jurisdiction"
```

The site does not serve advertising and publishes no `/ads.txt`. `src/proxy.ts`
generates a per-request nonce and a strict CSP; every first-party and third-party
script in the shared app shell receives that nonce. Adding a third-party frame,
style, font or form target requires an explicit change in
`src/lib/content-security-policy.ts`.

## Project Structure

```text
src/
  app/              App Router entry, layouts, pages, and global styles
  components/
    ui/             shadcn/ui primitives added through the shadcn CLI
  lib/              shared utilities such as cn()
```

## Development Conventions

### General

- Use `pnpm` for all package and script operations.
- Keep route files under `src/app`.
- Use the `@/*` import alias instead of long relative paths.
- Prefer React Server Components by default. Add `"use client"` only when a file needs client-only hooks, browser APIs, or event handlers.

### UI and Styling

- Prefer `shadcn/ui` primitives before writing custom UI wrappers.
- Add new primitives with `pnpm dlx shadcn@latest add <component>`.
- This project uses the `shadcn/ui` `base` foundation, not `radix`. Where composition APIs differ, prefer `render` over `asChild`.
- Use the existing aliases from `components.json`: `@/components`, `@/components/ui`, `@/lib`, `@/hooks`.
- Keep styling in Tailwind utility classes and semantic tokens from `src/app/globals.css`.
- Reuse the `cyber-*` utilities from `src/app/globals.css` for the public shell and homepage surfaces before introducing new long-form effect class stacks. The shared primitives are `cyber-panel`, `cyber-panel-muted`, `cyber-chamfer`, `cyber-grid`, `cyber-scanlines`, and `cyber-glitch`.
- Avoid raw one-off color utilities when an existing semantic token or component variant already fits.
- Use `gap-*` for spacing instead of `space-x-*` or `space-y-*`.

### Components

- Put reusable app-specific components in `src/components`.
- Keep `src/components/ui` for code generated by `shadcn/ui` or small local adjustments to generated primitives.
- Prefer composing existing primitives instead of creating large custom abstractions early.
- If width and height are equal, prefer Tailwind `size-*`.

### Workflow

- When adding UI, check whether the component already exists in `src/components/ui` before creating new markup.
- After adding a new `shadcn/ui` component, verify imports and keep the project on the installed `base-nova` style.
- Run `pnpm lint` before considering a change complete.

### SEO and Public Pages

- Public routes should live in `src/app/<segment>/page.tsx`.
- Export route metadata with `createPageMetadata(...)` from `src/lib/site.ts` so title, description, canonical, Open Graph, and Twitter fields stay aligned.
- Keep one visible H1 per public page and prefer plain `Link`-based internal navigation with descriptive anchor text.
- When adding a new public page, decide whether it belongs in `siteConfig.navItems` and add any homepage cross-links in the relevant `src/components/site/*` modules.

## Notes

- `components.json` is the source of truth for `shadcn/ui` configuration.
- `src/app/globals.css` is the shared place for global Tailwind and theme tokens.
- `/` is the tool-first homepage and the primary SEO surface.
- `/` is the tool-first homepage. Reviewed guides, a format comparison, and
  About, Privacy, Contact, and Terms pages provide the supporting public routes.
- The export strategy is client-side and local-first: prioritize `PNG sequence` and `WebM`, and avoid paid server rendering on Vercel.
