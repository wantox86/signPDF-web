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
| `signPdf` (`~/Documents/Github/signPdf`) | Android client, has Cloud Signature Sync (branch `feature/cloud-signature-sync`, not yet merged) |
| `signPDF-Desktop` (`~/Documents/Github/signPDF-Desktop`) | Windows/macOS/Linux client, no cloud sync yet |
| `signPDF-Backend` (`~/Documents/Github/signPDF-Backend`) | Cloud Signature Sync API, Go + MySQL, private |
| `signPDF-web` (this repo) | Public landing/download page — links out to the other three, doesn't call any of their APIs |

This site is purely informational/marketing — it does not integrate with `signPDF-Backend` or
any other repo's code at runtime. It only *links* to them (GitHub repo pages, and eventually
release download URLs — see "Known Gap" below).

---

## Known Gap: no real downloads yet

Neither `signPdf` nor `signPDF-Desktop` currently publishes a public, stable release artifact:
- `signPdf`: CI (`build-android.yml`) only uploads a `signpdf-debug-apk` **workflow artifact**
  (needs a GitHub login, 30-day retention, not a stable public URL).
- `signPDF-Desktop`: has PyInstaller build scripts but **no GitHub Actions workflow at all**, no
  git tags, no releases.

**Decision (confirmed with the user):** this site launches with placeholder/manual-instructions
download copy rather than blocking on building real release pipelines in those two repos first.
Setting up `releases/latest/download/...`-style real downloads is tracked as separate, later work
in `signPdf`/`signPDF-Desktop` — not part of this repo's scope. Don't wire `Download.astro` up to
a `releases/latest/download/` URL until those pipelines actually exist and have been verified to
produce a real asset at that URL — a broken download button is worse than an honest "coming soon."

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
- [ ] **Phase 3** — `Screenshots.astro`, blocked on real screenshots being supplied (none exist
  in `signPdf` or `signPDF-Desktop` today).
- [ ] **Phase 4** — sitemap, robots.txt, full meta tags + `og-image.png`, Lighthouse pass, mobile
  responsiveness, copy review.

### Known gotcha: `create-astro`/`astro add tailwind` install newer majors by default

Running `npm create astro@latest` today scaffolds **Astro 7**, and `astro add tailwind` installs
**Tailwind v4** (via `@tailwindcss/vite`, no `tailwind.config.mjs`, different integration model
entirely) — not the Astro 4 + Tailwind v3 + `@astrojs/tailwind` combination this project
deliberately uses to match KangPaket-web. If you ever re-scaffold or add a new dependency here,
pin versions explicitly (`npm install astro@^4.16.19 @astrojs/tailwind@^5.1.5
tailwindcss@^3.4.19`) rather than trusting the CLI's defaults.

---

## GitHub Pages Setup (one-time, manual)

Settings → Pages → **Source: GitHub Actions**. This is a repo setting, not something committable
— must be done once via the GitHub UI (or `gh api`) before the first deploy workflow run will
actually publish anything, even if the build step succeeds.
