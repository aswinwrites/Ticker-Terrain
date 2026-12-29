# GitHub + Cloudflare Pages production

The GitHub source repository is `aswinwrites/Ticker-Terrain`. Cloudflare Pages is the only production hosting target. No credentials, generated dist files or in-app deployment metadata belong in this public repository.

## Native Git integration (recommended)

1. In Cloudflare Dashboard, Workers & Pages → Create application → Pages → Import a Git repository. Select only `aswinwrites/Ticker-Terrain` and authorize the GitHub integration.
2. Project name: `ticker-terrain` (or the available chosen name). Production branch `main`, framework None, root directory repository root.
3. Build command: `npm run build && npm test`. Output directory: `dist`.
4. Environment variables for production **and preview**: `NODE_VERSION=22`, `SITE_ORIGIN=https://actual-project.pages.dev` (replace with the real deployed origin). Optional: `LOGO_DEV_PUBLISHABLE_KEY=pk_...` after getting a Logo.dev account and confirming its free-plan terms. Use only the publishable key; the build enforces its prefix. The footer includes Logo.dev attribution.
5. Deploy. Cloudflare will rebuild on pushes to main. Preview builds include noindex. After a custom domain is connected, update SITE_ORIGIN, set HTTPS and canonical redirects, then submit public sitemap.

## Verification

- Home `/`, company `/stocks/nvda/`, biotech `/themes/biotech/`, physical AI `/themes/robotics/`.
- `/investors/`, `/filings/`, `/markets/`, `/community/`, `/integrations/`, `/datasets/events.json`, `/feed.xml`, `/sitemap.xml`, custom 404.
- Verify mobile navigation and external widget rendering from the public browser. The chart needs third-party provider access; no extraction of its data.
- Verify all canonical URLs match the actual production site; if project name was changed the initially proposed URL isn't correct.
- Enable Actions refresh with repo variable `ENABLE_SEC_REFRESH=true` and Actions secret `SEC_CONTACT_EMAIL` in GitHub Settings → Secrets and variables → Actions. Confirm scheduled output; no email, signup or alert triggers are created by this action.
- In the event native Git integration does not trigger on an Actions-generated commit, create a scoped Cloudflare Pages deploy hook in the account, store as an encrypted Actions secret, and use it after a validated metadata update. Don't publish secret values.

## Optional: direct Wrangler deployment via GitHub Actions (alternative only)

Use the manual workflow if the account owner creates a Pages **Direct Upload** project instead of Git integration. Set repository variables `SITE_ORIGIN`, `CLOUDFLARE_PAGES_PROJECT` and Actions secrets `CLOUDFLARE_API_TOKEN` (only necessary Cloudflare Pages permission on selected account), `CLOUDFLARE_ACCOUNT_ID`. Run "Deploy static site via Wrangler" on main. Never run both native Git and direct upload on the same project; no secret should be sent through chat or committed.

References: [Cloudflare Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/), [static deploy guide](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/), [Wrangler direct upload](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).
