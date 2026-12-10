<div align="center">

<img src="static/images/favicon.svg" alt="Convetta" width="88" height="88">

# Convetta

**Free online image converter and resizer.**
All conversions and resizing run in your browser.

[![CI](https://github.com/YakupEmreYerli/Convetta/actions/workflows/ci.yml/badge.svg)](https://github.com/YakupEmreYerli/Convetta/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)
[![SvelteKit](https://img.shields.io/badge/SvelteKit-2-FF3E00?logo=svelte&logoColor=white)](https://kit.svelte.dev)
[![Node](https://img.shields.io/badge/Node-%E2%89%A522-5FA04E?logo=node.js&logoColor=white)](package.json)

[**www.convetta.com/en**](https://www.convetta.com/en/) &nbsp;·&nbsp; [Resizer](https://www.convetta.com/en/resizer/) &nbsp;·&nbsp; [Privacy](https://www.convetta.com/en/privacy/) &nbsp;·&nbsp; [Türkçe](README.md)

<img src="docs/banner.en.png" alt="Convetta: convert and resize, simple and secure, with the converter interface" width="720">

</div>

---

## Contents

- [Why Convetta](#why-convetta)
- [How it works](#how-it-works)
- [Quick start](#quick-start)
- [Commands](#commands)
- [Project layout](#project-layout)
- [Deployment](#deployment)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## Why Convetta

| | |
|---|---|
| 🔒 **Private by default** | Images are processed on your device. |
| 📦 **Batch work** | Convert many files at once and download them as a single ZIP. |
| 🖼️ **Resizer** | Aspect-ratio lock, resize by pixels or percentage. |
| 🌍 **Two languages** | Turkish is the default (`/`), English lives under `/en`; each page has its own canonical URL and hreflang tags. |
| 🌓 **Dark theme** | Follows the system preference, remembers the choice, no flash of unstyled content. |
| 🧩 **No account** | No sign-up, no quota, no tracking, no ads. |

Target formats: **JPG · PNG · WEBP · GIF · ICO · PDF**
Accepted inputs: JPEG, PNG, WEBP, GIF, BMP, AVIF — up to 20 MB per file.

## How it works

Canvas produces JPG, PNG and WEBP. GIF uses `gifenc` and PDF uses `jsPDF`.
An ICO file contains six PNG sizes. Animated GIF and WebP inputs keep their
animation when converted to GIF. In a PDF, each frame gets its own page.

## Quick start

Requires **Node ≥ 22.12**.

```bash
git clone https://github.com/YakupEmreYerli/Convetta.git
cd Convetta
npm ci
npm run dev          # http://localhost:4470
```

To run the production output locally:

```bash
npm run build
npm run preview      # http://localhost:4470
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Prerenders pages into `build/` with `adapter-static` |
| `npm run preview` | SvelteKit's own preview server |
| `npm run check` | `svelte-kit sync` + `svelte-check` (type checking) |
| `npm test` | Vitest over `src/**/*.test.ts` |

Single file: `npx vitest run src/lib/convert.test.ts` — single test: `npx vitest run -t "test name"`.

## Project layout

```
src/
├─ routes/
│  ├─ [[lang=locale]]/          converter, /resizer, /privacy — prerendered
│  │  └─ ...                    Turkish unprefixed (/), English under /en
│  └─ +layout.svelte            shell, theme, locale
├─ lib/
│  ├─ convert.ts resize.ts      pure conversion logic — the core of the test suite
│  ├─ formats.ts                output formats and file-size limit
│  ├─ encodeImage.ts            GIF, ICO and PDF encoders
│  ├─ components/               Svelte 5 components
│  ├─ i18n/                     en.ts defines the schema, tr.ts is derived from it
│  └─ state/                    `*.svelte.ts` — rune-based state
├─ hooks.server.ts              HTML language and development headers
└─ params/locale.ts             `[[lang=locale]]` matcher

static/                         fonts, icons, robots.txt, sitemaps
```

`src/lib/i18n/en.ts` also defines the dictionary schema: adding a key there makes `tr.ts` fail to compile, so a translation can never be forgotten.

## Deployment

Run `npm ci && npm run build`, then upload `build/` to Cloudflare Pages.
It contains the Turkish and English pages, sitemaps, `robots.txt` and Pages rules.

## Security

- Pages applies the security headers and CSP in `static/_headers`.
- Conversion and resizing run in the browser. The per-file limit is 20 MB.

Found a vulnerability? Please do not open an issue — follow [SECURITY.md](SECURITY.md).

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md); in short, if

```bash
npm run check && npm test
```

is green, open a PR. Note that code comments and documentation in this repo are written in Turkish.

## License

[GNU AGPL-3.0](LICENSE) © Yakup Emre Yerli

AGPL prevents taking this code and offering it as a closed-source service: if you run a modified version over a network, you must publish its source too.
