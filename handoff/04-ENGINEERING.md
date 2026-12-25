# 04 • Engineering and recovery

## Open the correct development branch

Use [the working branch](https://github.com/prashanth-thadaka/portfolio/tree/veehoster-development). In a fresh working directory run the following. Skip cloning if the correct project is open.

```sh
git clone --single-branch --branch veehoster-development https://github.com/prashanth-thadaka/portfolio.git veehoster
cd veehoster
git status --short --branch
git rev-parse HEAD
git log -4 --oneline
git fsck --full --no-dangling
python3 handoff/verify.py
```

The verifier targets v49. Future intentional changes may require inventory updates. Inspect differences before changing expectations. For a reused checkout, first confirm the remote is prashanth-thadaka/portfolio and the intended branch is active.

```sh
git fetch origin refs/heads/veehoster-development:refs/remotes/origin/veehoster-development
git rev-list --left-right --count HEAD...origin/veehoster-development
```

If only the remote is ahead and the tree is clean, fast-forward before editing. When histories differ, inspect both sides and preserve local work. Do not reset to the v49 baseline or overwrite other branches. For an authorised push, use a non-force update and compare the remote SHA with the result. Keep a dated checkpoint. For read-only access return proposed changes and report what remains local.

## Local preview and test commands

Use Node 24, npm and Python 3. The transfer used Node 24.24.0 and Python 3.12.16. Backup tests require Python cryptography. Use an isolated environment without inherited live provider settings. Install from the lockfile. These commands assume the working directory contains package.json.

```sh
npm ci
npm run build
npm run dev
```

Open http://127.0.0.1:4173/ in a regular local setup. A managed preview environment may supply a different URL. Stop the process before changing environments. The local adapter uses test.sqlite, separate from any hosted database. Do not share it.

| Command | Use |
|---|---|
| `npm run build` | Review pages and Worker in dist, with bundled browser assets. |
| `npm run refresh:static` | Refresh tracked root preview after frontend changes. Inspect the resulting diff. |
| `node src/build.mjs offline` | Rebuild file-friendly pages in build/offline. No server dependency for visual browsing. |
| `node src/build.mjs qa && node server/package.mjs` | Local QA harness for browser checks. See docs/Release-Candidate.md. Restore normal review build afterwards. |
| `npm run check:release` | Build both targets, run automated application, price, domain, planner, concurrency, static and scanner tests. Builds locally, makes no deployment. |
| `npm run check:backup` | Synthetic encrypted backup and wrong-key restore drill. |
| `npm run security:update` | Refresh local ClamAV data on a prepared scanner host with FreshClam. |
| `npm run check:security:fresh` | Dependency audit and malware check of staged Git files and both builds. A recent database is required. |
| `npm run check:rc` | Release checks, backup and signature freshness together. |
| `npm run check:launch` | Operator preflight for a separately approved target. Never inject live settings into preview just to pass. |

If time is limited, test changed journeys first, then complete applicable release checks before declaring a release. Open `build/offline/index.html` after building the offline target. The [tracked homepage](../index.html) is a generated browser asset. GitHub file links show source code.

## File map

Paths below start at the repository root.

| Change | First places to inspect |
|---|---|
| Build pipeline | package.json, src/build.mjs, src/config.mjs, src/ui.mjs, server/package.mjs, server/static-preview.mjs |
| Public templates | src/pages/, src/components/, src/assets/, src/styles/site.scss. Header and logo use navigation.mjs, _navigation.scss and wordmark assets. |
| Typography | _base.scss, _type-scale.scss, _pricing.scss, _services.scss, _editorial.scss and _polish.scss under src/styles. Inspect the cascade and computed styles. |
| Pricing and orders | src/pricing.mjs, src/components/cart.mjs, src/scripts/cart-model.mjs, cart.js, purchase.js, checkout.js, server/orders.mjs, business.mjs and commercial.mjs |
| Site planning and acquisition | src/components/industry-content.mjs, src/pages/industry-sites.mjs, src/scripts/website-planner.js, planner-model.mjs, hub.js, hub-model.mjs, drafts.js and server/success.mjs |
| Partner and dashboards | src/pages/dashboard.mjs, client.mjs, src/scripts/workspace.js, client.js, partner.js, client-business.js, owner-billing.js, crm.js and server counterparts |
| Sessions and API | server/worker.mjs, api.mjs, foundation.mjs, clients.mjs, demo.mjs, local.mjs, db.mjs and src/scripts/demo-entry.js |
| Billing and providers | server/payments.mjs, billing.mjs, renewals.mjs, registration.mjs, registrar.mjs, providers.mjs, fulfillment.mjs and access.mjs |
| Communications | server/messages.mjs, inquiries.mjs, crm.mjs, billing.mjs and src/scripts/messages-model.mjs |
| Projects, service and team | server/onboarding.mjs, projects.mjs, care.mjs, success.mjs, organisation.mjs, service-desk.mjs, monitor.mjs and experience.mjs |
| Owner operations | server/launch.mjs, owner-billing.mjs, business.mjs, finance.mjs, operations.mjs and resilience.mjs |
| Data and release | drizzle/, scripts/, tests/, wrangler.example.toml, docs/ and README.md |

The frontend is generated HTML and vanilla JavaScript with Sass, Bootstrap foundations and Lucide. Build scripts compose browser and Worker entry points from modules. Review and production differ. Edit source, then regenerate. Do not hand-edit generated root HTML, assets/site.css or compiled JS as the sole fix. Check production-specific loading of planning scripts and dashboard CSS.

## Data and configuration

- Use the application’s D1-compatible prepared statements and existing scoped authorisation. Fresh local DB initialisation uses server/db.mjs. Incremental production migrations and new-demo bootstrapping are separate workflows. Preserve deployed migration history. Do not replay a baseline on an existing database.
- Payment amounts in the server order pipeline are integer paise. Display prices in rupees. Check each catalogue or provider conversion at its boundary. Billing snapshots, accepted policy editions, provider references and recorded authorisations must survive price changes.
- Never trust a browser success screen alone. Preserve independent payment verification, idempotent jobs, ambiguous-result review and separate service state. Keep customer ownership checks server-side.
- The reference guides sometimes describe older migration numbers or 52-page builds. Current source has 60 documents and migrations 0000–0020. Read docs/Customer-Success.md, Release-Candidate.md, Customer-Experience.md, Go-Live.md and Business-Launch.md in that order, then the relevant provider guide.
- Before migration or rollback, preserve a verified backup and avoid losing callbacks, payments or customer changes. Use the same automation version as the deployed schema for recovery. Never include production database exports or recovery keys in a handoff.
