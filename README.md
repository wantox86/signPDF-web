# SignPDF Web

Landing page and download page for **SignPDF** — sign PDF documents on Android and Desktop,
fully offline by default, with optional cross-device cloud sync.

## Stack

| Layer | Choice |
|---|---|
| Framework | Astro 4 (static output) |
| Styling | Tailwind CSS v3 |
| Hosting | GitHub Pages |
| CI/CD | GitHub Actions (`.github/workflows/deploy.yml`) |

Same stack as [KangPaket-web](https://github.com/wantox86/KangPaket-web), by design — a fully
static site with no login and no runtime API calls doesn't need a Node.js server.

## Related repos

- [`signPdf`](https://github.com/wantox86/signPdf) — Android client (Kotlin)
- [`signPDF-Desktop`](https://github.com/wantox86/signPDF-Desktop) — Windows/macOS/Linux client (Python/tkinter)
- [`signPDF-Backend`](https://github.com/wantox86/signPDF-Backend) — Cloud Signature Sync API (Go + MySQL, private)

## Local development

```bash
npm install
npm run dev       # http://localhost:4321
npm run build      # -> ./dist/
npm run preview    # preview the production build locally
```

## Deployment

Every push to `main` triggers `.github/workflows/deploy.yml`: build the Astro site, then deploy
`./dist` to GitHub Pages. No server, no manual steps after the one-time GitHub Pages setup
(Settings → Pages → Source: GitHub Actions).

Live at: https://wantox86.github.io/signPDF-web/
