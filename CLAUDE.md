# CLAUDE.md — SignPDF Web

> This document describes the project's **current state**. It's being built phase-by-phase per
> an approved plan — only proceed to work beyond what's marked done below on explicit instruction.

## Project Overview

Landing page + download page for **SignPDF**, a PDF signature/initial tool available on Android
and Desktop. Fully static site: Astro 4 + Tailwind CSS v3, deployed to GitHub Pages via GitHub
Actions on every push to `main`. Same stack as `~/Documents/Github/KangPaket-web` (the reference
project this was modeled on) — deliberately, not a coincidence.

**Why Astro, not Next.js/etc.:** the site is 100% static — no login, no runtime API calls, no
user-specific content. Astro outputs pure HTML/CSS servable by GitHub Pages directly, no Node.js
process needed at runtime.

---

## Relation to the other SignPDF repos

One of **four** repos in the product family (three clients/backend + this site), no shared code:

| Repo | Role |
|---|---|
| `signPdf` (`~/Documents/Github/signPdf`) | Android client, has Cloud Signature Sync (merged to `main` via PR #4) |
| `signPDF-Desktop` (`~/Documents/Github/signPDF-Desktop`) | Windows/macOS/Linux client, no cloud sync yet |
| `signPDF-Backend` (`~/Documents/Github/signPDF-Backend`) | Cloud Signature Sync API, Go + MySQL, private |
| `signPDF-web` (this repo) | Public landing/download page — links out to the other three, doesn't call any of their APIs |

This site is purely informational/marketing — it does not integrate with `signPDF-Backend` or
any other repo's code at runtime. It only *links* to them (GitHub repo pages, and eventually
release download URLs — see "Known Gap" below).

---

## Known Gap: Desktop has no real download yet (Android does)

**Android — solved.** `signPdf` has a tag-triggered release workflow
(`.github/workflows/release.yml`) that builds and publishes a GitHub Release with the debug-
signed APK attached as `SignPDF.apk` on every `v*` tag push. First release: `v1.0.0`
(https://github.com/wantox86/signPdf/releases/tag/v1.0.0). `Download.astro`'s Android button
links straight to `releases/latest/download/SignPDF.apk` — verified this resolves with a 200
before wiring it up, not just assumed.

**Desktop — still pending.** `signPDF-Desktop` can't cross-compile (each platform must be built
on that platform), so there's no CI for it and no automation possible the way Android has. A
draft release (tag `v1.0.0`, see that repo's README "Publishing a Release" section) exists as the
upload destination once someone builds and manually uploads Windows/macOS/Linux binaries via
`gh release upload`. Until that draft has real assets and is published, `Download.astro`'s
Desktop button stays pointed at build-from-source instructions, not a `releases/latest/download/`
URL that would 404. When it's ready: update the Desktop entry in `Download.astro` the same way
the Android one was (real URL, verify with `curl` before pushing, update the status badge copy).

---

## Directory Structure

```
signPDF-web/
├── astro.config.mjs        # site: https://wantox86.github.io, base: /signPDF-web, output: static
├── tailwind.config.mjs     # brand color #5B2BE0 -- matches signPdf's Material 3 sp_primary,
│                            # shared brand identity across the product family, not a new color
├── .github/workflows/deploy.yml   # build + deploy to GitHub Pages, copied from KangPaket-web
├── public/                 # favicon, og-image, screenshots (screenshots pending -- see status)
└── src/
    ├── layouts/BaseLayout.astro   # HTML shell: meta tags, Inter font, dark body
    ├── pages/index.astro
    └── components/
        ├── Navbar.astro    # sticky, links to #features/#platforms/#download + GitHub
        ├── Hero.astro      # tagline, sub-copy, CTA -> #download, CTA -> GitHub
        ├── Footer.astro
        ├── Features.astro  # (phase 2)
        ├── Platforms.astro # (phase 2) -- Android/Windows/macOS/Linux cards
        ├── Download.astro  # (phase 2) -- placeholder mode, see "Known Gap" above
        └── Screenshots.astro  # (phase 3) -- blocked on real screenshots being supplied
```

---

## Design System

Dark theme, mirrors KangPaket-web's palette structure but with SignPDF's own brand color:

```
Background:   #030712 (gray-950)
Card:         #111827 (gray-900)
Border:       #1f2937 (gray-800)
Text primary: #f9fafb (gray-50)
Text muted:   #9ca3af (gray-400)
Brand:        #5B2BE0  (signPdf's Material 3 sp_primary)
Brand hover:  #3F1CA3
```

Typography: Inter (Google Fonts). H1 `text-5xl md:text-6xl font-semibold`, body
`text-gray-300`/`text-gray-400`.

---

## Status

- [x] **Phase 1** — repo scaffold, Astro 4 + Tailwind v3 (matching KangPaket-web exactly, not the
  newer Astro/Tailwind defaults `create-astro`/`astro add` install today — see "Known gotcha"
  below), `BaseLayout`/`Navbar`/`Hero`/`Footer`, GitHub Actions deploy workflow. Verified: local
  `npm run build` succeeds, Tailwind compiles the brand color correctly.
- [x] **Phase 2** — `Features.astro`, `Platforms.astro`, `Download.astro` (placeholder mode).
  Download buttons link to each repo's build-from-source README section (verified those anchor
  IDs actually exist on GitHub), not a `releases/latest/download/` URL.
- [x] **Phase 3** — `Screenshots.astro`. Real screenshots weren't available yet, so this renders
  a dashed-border "Screenshot coming soon" placeholder per slot, driven by a build-time
  `fs.existsSync` check against `public/screenshots/{android-editor,desktop-editor}.png`. Drop a
  real file at either exact path and the next build switches that slot to the real image
  automatically — no code change needed. See "Screenshot Format" below for what to supply.
- [x] **Phase 4** — sitemap (`@astrojs/sitemap`, pinned to `3.2.1` — see gotcha below),
  `robots.txt`, full meta tags (canonical, Open Graph, Twitter Card) + `og-image.png` (generated
  from `og-image.svg` via `npx resvg-cli`, 1200×630), branded `favicon.png`/`favicon.ico` (from
  `signPdf`'s app icon). Two real bugs were caught and fixed during this pass — see "Known
  gotcha" below (`BASE_URL` trailing slash) and the sitemap version pin.
- [x] **Post-launch tweak** — Hero headline dropped "Offline by default" (now "Sign, Initial, and
  Manage Your PDF. Anywhere."). Added two real image assets: `public/logo.jpg` (signPdf's actual
  app icon, copied from `signPdf/res/sign-pdf.jpg`, shown as a small rounded badge above the
  headline) and `public/hero-graphic.jpg` (a marketing graphic supplied by the user, shown full-
  width below the CTA buttons as the hero visual — re-encoded from the original 1.5MB PNG to an
  ~326KB JPEG at quality 85 via `sips`, same visual result, much lighter page weight).

### Screenshot Format (for Phase 3's placeholders)

When real screenshots are ready, drop them in `public/screenshots/` with these exact names:
- `android-editor.png` — SignPDF Android, mid-signing (a page with a placed signature/initial visible)
- `desktop-editor.png` — SignPDF Desktop, main editor window

Any reasonable resolution works (the component scales to fit a 16:9-ish card via `object-cover`);
PNG or JPG both fine. No device-frame mockup needed — the component already adds a rounded
border/shadow. `signPDF-Desktop`'s default window size is 1280×800 if a desktop screenshot needs
a concrete target size to match the real app.

### Known gotcha: `create-astro`/`astro add tailwind` install newer majors by default

Running `npm create astro@latest` today scaffolds **Astro 7**, and `astro add tailwind` installs
**Tailwind v4** (via `@tailwindcss/vite`, no `tailwind.config.mjs`, different integration model
entirely) — not the Astro 4 + Tailwind v3 + `@astrojs/tailwind` combination this project
deliberately uses to match KangPaket-web. If you ever re-scaffold or add a new dependency here,
pin versions explicitly (`npm install astro@^4.16.19 @astrojs/tailwind@^5.1.5
tailwindcss@^3.4.19`) rather than trusting the CLI's defaults.

### Known gotcha: `@astrojs/sitemap` 3.7.x crashes the build against Astro 4.16.19

Both `3.7.2` and `3.7.3` fail with `Cannot read properties of undefined (reading 'reduce')`
inside the plugin's `astro:build:done` hook — the `routes` field it expects from Astro core's
hook payload comes back `undefined` with this exact Astro version. Confirmed via direct
comparison against KangPaket-web (same Astro `4.16.19`, but that project has `@astrojs/sitemap`
listed in `package.json` and never actually wires it into `astro.config.mjs`'s `integrations`
array — so it never hit this bug there, it's just an unused dependency in that repo). Pinned to
`@astrojs/sitemap@3.2.1` here instead, which builds cleanly. Don't bump this without testing a
real `npm run build` first.

### Known gotcha: `import.meta.env.BASE_URL` has no trailing slash

With `base: '/signPDF-web'` in `astro.config.mjs`, `import.meta.env.BASE_URL` resolves to
`/signPDF-web` (no trailing `/`) — verified by inspecting build output. Writing `` `${base}favicon.ico` ``
(no separator) silently produces `/signPDF-webfavicon.ico`, a 404 both locally and once deployed
(this exact bug shipped in the phase 1 commit and was only caught during the phase 4 pass, via
`curl`-checking the live favicon URL). Always join with an explicit `/`:
`` `${base}/favicon.ico` ``. `Navbar.astro`'s bare `href={base}` for the home link is the one safe
exception, since there's nothing concatenated after it.

---

## GitHub Pages Setup (one-time, manual)

Settings → Pages → **Source: GitHub Actions**. This is a repo setting, not something committable
— must be done once via the GitHub UI (or `gh api`) before the first deploy workflow run will
actually publish anything, even if the build step succeeds.
