# 📖 Open Books Africa

**African indie products, making real money, in public.**

The leaderboard of revenue transparent African indie products: 90 products across 13 countries, every figure sourced and date stamped, ranked by what their makers actually earn.

🌐 **Live:** https://open-books-africa.vercel.app

![Open Books Africa launch flyer](graphics/launch-flyer.png)

## Why

African indie makers are building profitable products, but their revenue stories are scattered across posts, podcasts and threads. Open Books Africa collects them in one place, with receipts:

- **Every figure is sourced.** Each listing links to where the maker shared it, with the date it was stated.
- **Trust labels.** `Verified` (payment provider confirmed), `Claimed` (maker reported), `Public` (sourced from their own posts), and `Provisional` (stale, undated or conflicting, shown unranked until confirmed).
- **No invented numbers.** If a figure cannot be sourced, it does not go on the board. Local currency figures are shown as stated, never force converted.
- **Diaspora makers are labelled**, with filters for "Based in Africa" versus "African diaspora".
- **Maker privacy.** Contact emails are never published. Listings show public handles and links only.

## What is inside

- Leaderboard with milestone bands ($10K+ Club to Getting Started), top 3 podium, search and filters (country, category, trust, band, diaspora)
- Statistics section, "The board in numbers", with revenue bands, trust breakdown and a by country view
- A shareable page per product (`?product=<slug>`) with revenue, trust explainer, source links and related products
- **Maker badges.** Embeddable SVG and PNG rank badges (light and dark, standard and compact) served live at `/badges/<slug>-<theme>-<size>.svg`
- **Claim flow.** Makers can verify, update, correct or remove their listing. Proof is required for verify and update, and contact details are never published
- Light editorial theme (warm white and brown, royal blue actions) with a softened warm dark mode, ledger identity throughout, fully responsive
- Security headers including a content security policy, badge endpoint hardening, and rate limited claim submissions
- SEO: per product meta, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`

Current board: **90 products, 13 countries, $172K/mo combined, 44 verified**, topped by Senja ($1M ARR), Instatus ($50K MRR) and ScribeMe ($150K ARR).

## Repo layout

| Path | What |
| --- | --- |
| `index.html`, `assets/` | The deployed static site (no build step on Vercel) |
| `api/submit.js` | Claim and submission endpoint (validation, honeypot, rate limit, storage) |
| `api/badge.js`, `api/badge-data.json` | Live badge SVG endpoint |
| `src/` | App source (React and TypeScript) |
| `build.mjs`, `products.json` | Bundle build and catalogue data |
| `data/` | Seed and expansion research datasets (sourced figures, emails removed) |
| `graphics/` | Launch flyer |
| `vercel.json`, `sitemap.xml`, `robots.txt`, `og.png` | Deploy and SEO plumbing |

## Deploying

Static site plus two zero dependency Node serverless functions. On Vercel: framework preset **Other**, output directory is the repo root, no build command.

Submission storage needs one environment variable (see `api/submit.js`):

- `BLOB_READ_WRITE_TOKEN` for a Vercel Blob store (recommended). Submissions are stored as private JSON blobs
- or `SUBMIT_WEBHOOK_URL`, any HTTPS endpoint accepting a JSON POST

Without either, the form honestly falls back to copy and email instead of faking success. Never commit real tokens or keys to this repo.

## Updating the catalogue

Product data is baked in at build time. After changing products or figures: rebuild the bundle (`node build.mjs`), regenerate `sitemap.xml` and `api/badge-data.json`, preview, then redeploy. Approved claims are reviewed manually and folded into the next update. They never auto publish.

## Contributing a listing

Building something in Africa, or from the diaspora, and sharing your revenue in public? Submit it on the site and bring a source link. Makers already listed can claim their page to verify or update their figure and unlock their badge.

---

*Built in public by Daniel Fuster, launched Boxing Day, 26 December 2026. The receipts are in.* 🧾
