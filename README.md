# Ticker Terrain

A source-linked research desk for US-listed businesses: **what they do, who buys from them, and which orders, disclosures and institutional positions are publicly reported**.

## V2 product

- 71 company profiles across 10 ecosystems: AI infrastructure, physical AI/robotics, biotech, power, space, enterprise software, quantum, cybersecurity, aerospace/defense and payments.
- 13 reviewed annual financial snapshots, original fiscal periods/currencies, selected commercial disclosures and contextual company relationships. Other companies have qualitative profiles; numerical gaps are intentionally blank.
- SEC filing library and archive filters for every company; 8 initial direct dated documents.
- Four selected institutional managers and 23 source-linked 13F cash-equity positions for the September 2026 reporting quarter. Quarter-over-quarter share changes are displayed only where matching prior table rows were reviewed.
- Curated Reddit debates and an X topic with evidence checks, plus direct platform search links. No unlicensed social scraping or fake sentiment scoring.
- Market chart tool and click-to-load TradingView history on every company. Market prices are hosted by the widget, not retained or redistributed by Ticker Terrain.
- Local watchlist, CSV/JSON/RSS data exports, Google Sheets IMPORTDATA formulas, opt-in user-owned Apps Script email digest.

## Local build

Requires Node 20+; Node 22 recommended. No npm dependencies, API keys or database needed for the static build.

```sh
npm run build
npm test
python3 scripts/test-13f.py
```

Serve `dist/` from a local static server during development. Website deployment is **Cloudflare only**, using Workers static assets in production. GitHub main is the source of truth; see [DEPLOYMENT.md](DEPLOYMENT.md).

## Low-cost architecture

Static HTML pages and versioned JSON/MJS data. Cloudflare builds from GitHub; the CDN serves static assets. No hosted server, authentication database, per-visit API calls or recurring market-data API expense. Generated `dist/` stays out of GitHub. The current production URL is [ticker-terrain.aswinsampathkumar.workers.dev](https://ticker-terrain.aswinsampathkumar.workers.dev/). The build defaults to that origin; set `SITE_ORIGIN` explicitly when moving to a new domain. Canonicals, feeds, sitemap and Sheets formulas use it. Cloudflare Workers and Pages preview branches are noindex.

TradingView provides its own widget data; availability and exchange delays vary. Logo.dev ticker logos can be enabled by adding the **publishable** key as `LOGO_DEV_PUBLISHABLE_KEY` in the build environment, with attribution. Without it, the site uses ticker monograms, never broken or guessed brand logos. No secret API keys in the browser. Provider permissions and pricing may change.

## Refresh and quality controls

Set repository variable `ENABLE_SEC_REFRESH=true` and repository Actions secret `SEC_CONTACT_EMAIL` (valid contact email for the SEC User-Agent). Then:

- `Update SEC filing metadata` (daily or manual): reads SEC issuer mapping and recent submissions, validates CIK/accession/document/form, retains prior entries on individual failures, tests, and commits **only** metadata. It preserves manually reviewed quarterly metrics. If most issuers fail, it stops, rather than overwrite the last good snapshot.
- `Stage public data updates`: creates SEC annual revenue candidates, 13F XML candidate holdings and USAspending award candidates as review artifacts. 13F parser aggregates identical CUSIP/class cash-equity rows, excludes options/principal amounts, flags amendments and links raw filings. No unsupervised financial or social assertions are published.
- Review and merge researched values into the catalog, manager table or contract table. The initial snapshot does not guarantee current or exhaustive filing coverage; SEC archives are always available.
- GitHub schedule/SEC external access has not been validated in the development sandbox. Verify successful action logs and a new Cloudflare deployment after enabling. If app-based deploy triggers don't fire from bot commits, use a scoped Cloudflare deploy hook or owner-authorized direct deploy workflow.

## Data rights and user privacy

The public site does not collect emails or store watchlists server-side. The optional Apps Script digest uses the visitor's own account, explicit destination and chosen tickers, first-run baseline and daily quota check. A public subscription/login service would require separate consent, unsubscribe and delivery infrastructure. Personal spreadsheets can consume public data exports with native formulas; GOOGLEFINANCE historical data is not accessible via Apps Script or Sheets API and is not a public data-redistribution feed.

Free-tier Alpha Vantage, Twelve Data, Finnhub and Massive are evaluation/personal options, not assumed commercial display licenses. Use licensed widget embeds or obtain explicit commercial rights before publishing raw prices. X API is metered; Reddit commercial API use needs compliance with applicable terms. Social links are hand-curated opinions and are not facts.

Data sources: [SEC EDGAR](https://www.sec.gov/search-filings/edgar-application-programming-interfaces), [13F](https://www.sec.gov/data-research/sec-markets-data/form-13f-data-sets), [USAspending](https://api.usaspending.gov/), [ClinicalTrials.gov](https://clinicaltrials.gov/data-api/api), [openFDA](https://open.fda.gov/apis/drug/drugsfda/). Biotech-specific study and FDA ingestion are next planned sources, not currently automated. All figures are historical and independently sourced, not investment guidance.

## Product growth

Start with public domain, Search Console/Bing and technical validation; publish evergreen company pages only when useful. Add original company profiles, transparent contract details, 13F quarter updates, biotech trial timelines and original visual ecosystem maps. Repurpose high-quality sourced notes for Instagram/YouTube. Track search clicks and repeat usage. Build an opt-in newsletter once there is organic demand.

### Logo cache and refreshed editorial design
Company marks are locally served from `src/logos/` when cached. The manifest records provenance, and the site exposes it at `/datasets/logo-sources.json`. The cache job fetches missing ticker/domain marks from LogoAPI, rejecting generated fallback responses and unsupported SVGs. No paid key is necessary. Marks are used as identification, not endorsement; unresolved logos retain their ticker label. Run the **Cache company logos** GitHub workflow manually if needed. If a bot-generated commit doesn't trigger Cloudflare's Git integration, retry deployment of the latest main commit in the Cloudflare Workers dashboard.

Annual snapshots are fiscal-year data with reporting currencies and source links, not live values. Newly reviewed snapshots live in `data/fundamentals.mjs`.
For Search Console, set the optional public build variable `GOOGLE_SITE_VERIFICATION` to the HTML-tag token (not the entire tag), redeploy, then verify the URL-prefix property and submit `sitemap.xml` in Search Console.

The weekly **Refresh validated annual revenue** job (opt-in with `ENABLE_SEC_REFRESH=true` and private `SEC_CONTACT_EMAIL`) publishes only annual, comparable two-year consolidated revenue pairs from the same SEC filing and rejects conflicting tags. It fills missing coverage without overwriting editorial figures; unvalidated data, 13F changes and award candidates remain in the review queue. No live SEC requests are made by the static website.

### Google Tag Manager
Web container `GTM-NBB8ZZL9` is included in the shared production template using the current Google Tag Manager bootstrap after the visitor allows optional analytics. Preview builds exclude the container. Ad-related consent signals remain denied. In Google Tag Manager, create and publish the Google tag for the GA4 measurement ID and configure consent requirements for any additional tags; Tag Assistant testing requires clicking **Allow analytics** first.

### Broad equity directory, logo cache, and market quotes

- `/markets/` now distinguishes the source-linked company research catalog from the much larger listed-equity directory. The latter includes S&P 500 securities and eligible Nasdaq common/ordinary equities (including depositary shares). ETFs, test issues, preferred stock, rights, warrants, units and debt are excluded. This is not a Nasdaq index or an exhaustive guarantee of every listing. It is refreshed from the attributed DataHub/Wikipedia constituent file and the public Nasdaq Trader symbol directory. Source dates and partial-import status are displayed rather than assuming a successful refresh.
- `Cache company logos` runs daily and on manual dispatch. It imports the listing universe, caches up to 300 previously unattempted marks per run for actual use in the directory, prioritizes the researched catalog and S&P constituents, and retries unavailable marks after 30 days. Pinned October 2023 MIT-licensed archived logo collections are also used for missing ticker-and-issuer-name matches; nonunique fallback artwork is rejected. These older marks may not reflect a later rebrand, and every asset records its source. Only supported, non-generated SVG/PNG assets are stored. The provider terms and trademark ownership remain applicable. No logo redistribution service or downloadable bulk archive is offered.
- Provider-hosted TradingView quote widgets load when a market or researched-company page opens. Exchange entitlements, delays and holidays are handled by the provider; quotes are not scraped or cached. Daily history is available via the interactive chart.
- The optional `Refresh licensed daily closing-price snapshots` workflow at 12:30 UTC is deliberately disabled until a feed explicitly permits public display, storage and distribution of the snapshots as public JSON. Set Actions variables `ENABLE_PRICE_REFRESH=true` and `PRICE_FEED_DISPLAY_APPROVED=true` only after confirming rights, and secret `PRICE_FEED_URL` (HTTPS endpoint), plus optional `PRICE_FEED_TOKEN` (bearer token). The approved endpoint should return JSON `{"asOf":"YYYY-MM-DD","source":"Provider name","prices":[{"ticker":"NVDA","date":"YYYY-MM-DD","close":123.45,"currency":"USD","changePercent":1.25}]}`. Missing symbols retain the last dated snapshot; invalid data is rejected. No keys or feed URL are published. The public site can display validated dated closes; there is no automatic fallback to personal-use API data.
- The community feed is manually curated, with original-source links, a verification checklist, platform filters and direct discovery links. It does not scrape social platforms or imply an automatically refreshed stream.
- GitHub Actions jobs that commit snapshots may require a Cloudflare redeploy if Git integration doesn't build bot commits. No paid infrastructure or new provider subscription is enabled by these changes.
