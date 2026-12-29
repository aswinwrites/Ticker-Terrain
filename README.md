# Ticker Terrain

A static-first business intelligence website for US-listed companies. Initial launch intentionally has 11 researched companies, 5 industry ecosystems and 5 verified historical commercial announcements. No live stock feeds, anonymous recommendations or fabricated financial metrics.

## Run locally

Requires Node 20+; no dependencies or API keys for building.
- `npm run build` generates real, deep-linkable HTML in `dist/`.
- `npm test` verifies data integrity, a mocked SEC annual selection case and internal links.
- Serve `dist` with any local static server.
- `SITE_ORIGIN=https://your-domain.com npm run build` changes all canonical and sitemap URLs.

## Low-cost production plan

Static build generation is deliberately framework-free: no runtime dependency bundle, database per page view, server costs, or market-data licence. Deploy `dist` to Cloudflare Pages or any static host. For Cloudflare Pages use the Git integration with build command `npm run build` and output `dist`. Static assets are free/unlimited under the documented Pages pricing; free tiers and provider policies can change. The direct Cloudflare connection/custom domain are not configured by this repository.

Data lives in structured versioned files, with stable company ticker slugs and distinct disclosure IDs. A future catalog can move to SQLite/D1 or Postgres while preserving URLs; the build can read normalized JSON extracts. Keep private accounts/watchlists, alert emails and payment systems separate from crawlable content. The current watchlist is browser-local. Use incremental rebuilds for large catalogs; never rebuild thousands of pages for a single user visit.

## Refresh and quality controls

Set `SEC_CONTACT_EMAIL` to a legitimate contact address for the SEC User-Agent and run `npm run refresh:sec` externally. It resolves tickers to CIKs, downloads company facts and submissions, selects annual duration facts with reporting currency, deduplicates by fiscal end, and stages the supporting filing and data. It intentionally requests roughly once per second and fails closed when access or schema changes.

`npm run refresh:awards` stages recent USAspending API search candidates. Recipient text is not verified parent-company identity: a reviewer must check legal entity, award ID, agency, modifications, value basis/obligation, source and reporting delay. Never sum award-level totals across repeated updates; distinguish federal obligations and ceiling/base/options. These source jobs are provided but live external requests could not be exercised in the restricted development environment. Do not mistake staged records for published data.

A GitHub Actions schedule is provided for an ordinary GitHub repo; enable Actions after migrating there and set repository variable SEC_CONTACT_EMAIL. Standard runners in public repos are generally free; private repos have allowances. The hourly/daily pipeline can later be incrementally refined. The staged artifacts are reviewed before editing `data/catalog.mjs` and redeploying. Commercial releases and segment/backlog metrics are editorial review tasks. No scheduled pipeline is currently running in the ChatGPT Sites deployment.

## Launch growth sequence

1. Public domain + Search Console/Bing verification. Submit sitemap only once public; no paid SEO tools.
2. Validate company profiles with Search Console impressions, long-tail queries and commercial keywords. Expand into missing-data-demand gaps, not duplicate thin pages.
3. Add 3–5 primary-source company profiles weekly; select 2–3 commercial events and one research story from each review cycle.
4. Repurpose each into Short/Reel, visual source card, and a useful original industry dataset. Link only where community rules permit; disclose affiliation.
5. Track search clicks, returning visitors, comparison/CSV usage, watchlist usage once consented analytics are connected. Launch no paid analytics or user tracking initially.
6. At scale use a normalized SQL schema: issuer(CIK, ticker history), filing(accession), fact(period, currency, tag, value, accession), event(id, verb, amount, basis, source, date), entity_alias(recipient ID, reviewed corporate parent), relation(type, source, dated), editorial_revision. Keep annual facts, quarterly data and actual orders separate.

## References
- SEC EDGAR APIs: https://www.sec.gov/search-filings/edgar-application-programming-interfaces
- SEC fair access: https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data
- USAspending API: https://api.usaspending.gov/docs/endpoints
- Cloudflare Pages pricing: https://developers.cloudflare.com/pages/functions/pricing/
- GitHub Actions billing: https://docs.github.com/en/actions/concepts/billing-and-usage
- Google Search spam/deceptive scaled content: https://developers.google.com/search/docs/essentials/spam-policies
