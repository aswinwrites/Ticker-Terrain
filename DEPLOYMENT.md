# GitHub + Cloudflare Workers production

The GitHub source repository is `aswinwrites/Ticker-Terrain`. Cloudflare is the only production host. The verified live site is https://ticker-terrain.aswinsampathkumar.workers.dev/ (Workers static assets). No credentials, generated dist files or in-app deployment metadata belong in this public repository.

## Existing Workers deployment (recommended)

1. Cloudflare Dashboard → Compute → Workers & Pages → ticker-terrain → Settings → Build. If Git is not connected, connect only `aswinwrites/Ticker-Terrain`.
2. Production branch: `main`. Root: repository root. Build command: `npm run build && npm test`. The generated static asset directory is `dist`. Preserve the deploy command/configuration that already serves the live Worker.
3. Under **Settings → Build → Build variables and secrets**, set `SITE_ORIGIN=https://tickerbets.fyi`. Production is now https://tickerbets.fyi; set SITE_ORIGIN explicitly to that address. Optional: `NODE_VERSION=22`, and `LOGO_DEV_PUBLISHABLE_KEY=pk_...` after confirming Logo.dev terms. Runtime environment variables alone do not affect static HTML.
4. Build and deploy the latest commit. Production pushes to main should rebuild automatically when Workers Builds is connected. Branch previews use noindex. After attaching a custom domain, update SITE_ORIGIN and verify canonical URLs before submitting the sitemap.

## Verification

- Home `/`, company `/stocks/nvda/`, biotech `/themes/biotech/`, physical AI `/themes/robotics/`.
- `/investors/`, `/filings/`, `/markets/`, `/community/`, `/integrations/`, `/datasets/events.json`, `/feed.xml`, `/sitemap.xml`, custom 404.
- Verify mobile navigation and external widget rendering from the public browser. The chart needs third-party provider access; no extraction of its data.
- Verify all canonical URLs match the actual production site; including Google Sheets formulas and the Apps Script digest URL.
- Enable Actions refresh with repo variable `ENABLE_SEC_REFRESH=true` and Actions secret `SEC_CONTACT_EMAIL` in GitHub Settings → Secrets and variables → Actions. Confirm scheduled output; no email, signup or alert triggers are created by this action.
- In the event native Git integration does not trigger on an Actions-generated commit, use an account-authorized deploy trigger for the actual Workers project in the account, store as an encrypted Actions secret, and use it after a validated metadata update. Don't publish secret values.

## Legacy alternative: Cloudflare Pages Direct Upload (not used in production)

Do not use this manual workflow for the existing Workers deployment. It is retained only if the owner deliberately migrates to a Pages **Direct Upload** project. Set repository variables `SITE_ORIGIN`, `CLOUDFLARE_PAGES_PROJECT` and Actions secrets `CLOUDFLARE_API_TOKEN` (only necessary Cloudflare Pages permission on selected account), `CLOUDFLARE_ACCOUNT_ID`. Run "Deploy static site via Wrangler" on main. Never run both native Git and direct upload on the same project; no secret should be sent through chat or committed.

References: [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/), [static deploy guide](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/), [Wrangler direct upload](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).

## Custom-domain configuration

`wrangler.jsonc` manages the existing `ticker-terrain` Worker and both `tickerbets.fyi` and `www.tickerbets.fyi` as custom domains. Keep the existing Workers Git build and deploy command. This preserves static asset delivery without invoking a paid Worker script on every page or asset. The Cloudflare build token must have Workers Routes Write permission for the tickerbets.fyi zone; if it does not, add the www custom domain in the Worker dashboard instead and restore the existing deploy configuration. The authoritative canonical URL is the apex; configure a zone-level 301 redirect from www to apex using Cloudflare Redirect Rules once DNS resolves. Do not change GoDaddy nameservers while the apex is active.
