# 📖 Open Books Africa

**African indie products, making real money — in public.**

The leaderboard of revenue-transparent African indie products: 90 products across 13 countries, every figure sourced and date-stamped, ranked by what their makers actually earn.

🌐 **Live:** https://open-books-africa.vercel.app

![Open Books Africa launch flyer](graphics/launch-flyer.png)

## Why

African indie makers are building profitable products — but their revenue stories are scattered across posts, podcasts and threads. Open Books Africa collects them in one place, with receipts:

- **Every figure is sourced** — each listing links to where the maker shared it, with the date it was stated.
- **Trust labels** — `Verified` (payment-provider confirmed), `Claimed` (maker-reported), `Public` (sourced from their own posts), and `Provisional` (stale, undated or conflicting — shown unranked until confirmed).
- **No invented numbers** — if a figure can't be sourced, it doesn't go on the board. Local-currency figures (₦, DH, KSh…) are shown as stated, never force-converted.
- **Diaspora makers are labelled**, with filters for "Based in Africa" vs "African diaspora".

## What's inside

- Leaderboard with milestone bands ($10K+ Club → Getting Started), top-3 podium, search + filters (country, category, trust, band, diaspora)
- A shareable page per product (`?product=<slug>`) with revenue, trust explainer, source links and related products
- **Maker badges** — embeddable SVG/PNG rank badges (light/dark, standard/compact) served live at `/badges/<slug>-<theme>-<size>.svg`
- **Claim flow** — makers can verify, update, correct or remove their listing; proof required for verify/update, contact details never published
- Light editorial theme (warm white/brown, royal-blue actions) with a softened warm dark mode, ledger identity throughout
- SEO: per-product meta/OG/JSON-LD, `sitemap.xml`, `robots.txt`

Current board: **90 products · 13 countries · $172K/mo combined · 44 verified**, topped by Senja ($1M ARR), Instatus ($50K MRR) and ScribeMe ($150K ARR).

## Repo layout

| Path | What |
| --- | --- |
| `index.html`, `assets/` | The deployed static site (no build step on Vercel) |
| `api/submit.js` | Claim/submission endpoint (validation + storage) |
| `api/badge.js`, `api/badge-data.json` | Live badge SVG endpoint |
| `src/` | App source (React + TypeScript) |
| `build.mjs`, `products.json` | Bundle build + catalogue data |
| `data/` | Seed + expansion research datasets (sourced figures) |
| `graphics/` | Launch flyer |
| `vercel.json`, `sitemap.xml`, `robots.txt`, `og.png` | Deploy + SEO plumbing |

## Deploying

Static site + two zero-dependency Node serverless functions. On Vercel: framework preset **Other**, output directory = repo root, no build command.

Submission storage needs one env var (see `api/submit.js`):

- `BLOB_READ_WRITE_TOKEN` — Vercel Blob store (recommended); submissions stored as private JSON blobs
- or `SUBMIT_WEBHOOK_URL` — any HTTPS endpoint accepting a JSON POST

Without either, the form honestly falls back to copy/email instead of faking success.

## Updating the catalogue

Product data is baked in at build time. After changing products/figures: rebuild the bundle (`node build.mjs`), regenerate `sitemap.xml` and `api/badge-data.json`, then redeploy. Approved claims are reviewed manually and folded into the next update — they never auto-publish.

## Contributing a listing

Building something in Africa (or from the diaspora) and sharing your revenue in public? Submit it on the site — bring a source link. Makers already listed can claim their page to verify or update their figure and unlock their badge.

---

*Built in one evening, 24 December 2026. The receipts are in.* 🧾
