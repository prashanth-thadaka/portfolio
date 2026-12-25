# Veehoster v48 pilot guide

The GitHub root is a static review copy. Use the Worker with a separate preview database for authenticated journeys. Run migrations through `drizzle/0019_release.sql` in order. Migration 0019 puts an open checkout into Maintenance. It adds five tables and a trigger that clears site permissions after retirement or reassignment. Back up the database before applying it.

## Review checklist

1. **Journey audit** — Check the main action, links, anchors, metadata, heading and assets across all 60 pages. Follow a customer from the homepage to their first service.
2. **Service discovery** — Choose among seven goals on Home or Before You Order. The last selection is a route key in session storage. Return to the chooser to continue. Use the existing advisor for a detailed comparison.
3. **Catalogue** — In Business, review the nine manual service categories including maintenance and SEO. Compare monthly, annual and renewal prices. Publish only approved offers. A visitor can prepare a CRM enquiry with the advertised rate. Manual products require staff confirmation.
4. **Profit planning** — Compare cost, commission, support, infrastructure, payment fees, inclusive tax and discount. The calculator estimates break-even, the price for the chosen margin, monthly and yearly contribution at constant sales volume and separate renewal contribution. It assumes no repeat referral payout on renewal. It never changes published prices.
5. **Provider inventory** — In Customers, add the provider and project reference. Use the read connectors below. Keep charges, changes and credentials outside the monitoring workflow.
6. **Site health** — Record the reference for an independent ownership check. In the verified customer account, enable monitoring under Websites. Review the observation time, response time, DNS, broken links, capacity and certificate, domain and backup dates. Stop monitoring and confirm that the report clears.
7. **Team** — A customer can privately share a single-use invitation code with the intended verified email account. It expires after 24 hours. Access lasts 1, 7, 30 or 90 days from invitation. Revoke access from Team and test a second browser. No invitation is sent automatically. Managers can submit staff-reviewed requests against eligible paid orders. They cannot make payments or change hosting directly.
8. **Documents** — From Customers, publish approved plain text by title and category. Historical copies remain available. Technical Managers see maintenance and handover records, Content Managers see requirements, design approvals and delivery records, Billing Managers see billing documents and order records. Viewers see site status only. Agreements remain with the account owner. Use Projects for existing file and design workflows.
9. **Communications** — In Team, narrow the delivery window within 09:00–18:00 IST and optionally pause sales follow-ups. Sales outside the selected window are suppressed. Renewal and billing reminders wait for eligible runs. Existing opt-outs, channel permissions and sign-in safeguards apply.
10. **Support** — Check the first response deadline, queue filters, topic frequency and satisfaction. An internal note does not count as a reply. Only authorised managers can export the filtered ticket set.
11. **Dashboard tools** — Search, sort, paginate and filter website inventory. Export the filtered list for a renewal review. Keep exported customer records private.
12. **Terms** — Review all eleven summaries in `server/organisation.mjs` before approval. Increment the edition whenever the text changes. Production checkout rejects stale editions. The authenticated order stores the accepted summary and edition. Review the copy in Team. This summary still needs business and policy approval.
13. **Discoverability** — Verify the new college, coaching, hotel, dental, local business and consultancy routes plus managed hosting and website maintenance. Review migration links and check the sitemap. Each industry has three configurable starting points.
14. **Isolation and recovery** — Use separate preview and production databases and secrets. Set `VH_ENVIRONMENT` to `preview` or `production` matching the build. Explicit mismatches block API and scheduled operations. Leave live integrations disabled for the pilot. Restore an encrypted backup into an isolated database and compare record counts. Keep checkout paused during rollback.
15. **Regression checks** — Run `npm run check:release` and `npm run check:backup`. Build browser QA with `node src/build.mjs qa && node server/package.mjs`. Run `npm run dev` on loopback and open `/qa.html` with the query flags `pilot`, `industry`, `checkout`, `registration`, `clients`, `cart`, `orderDesk` and `hub` separately. Rebuild the normal preview afterwards. Stage files before the security scan since it reads the Git index. Run `npm run check:rc` with ClamAV and current signatures to repeat release, recovery and security checks.
16. **Pilot approval** — Use fictional customers and isolated test bindings first. Rehearse a payment retry, a migration hold, team revocation, a support escalation and a recovery. Record evidence in Business for all 30 checks. Do not mark gates complete based on simulations alone. A fresh malware scan is required within 72 hours. Confirm the remaining checks within 30 days and after catalogue changes. Run `npm run check:launch` in a secure environment before a separate launch decision.

## Private read connectors

Provision only reviewed private service bindings. The Worker issues GET requests to fixed paths at `inventory.internal` with a URL-encoded `id`. The binding must enforce project access and confine credentials to its own environment. The operator verifies the assignment before customer consent. A missing binding leaves the corresponding data unavailable.

| Provider | Binding | Path and response fields |
| --- | --- | --- |
| WHM/cPanel | VH_WHM_READ | `/whm` with user and numeric suspended flag |
| ResellerClub | VH_RC_READ | `/domains` with orderid and currentstatus |
| Cloudflare Pages | VH_PAGES_READ | `/pages` with result.name and result.latest_deployment.latest_stage.status |
| Vercel | VH_VERCEL_READ | `/projects` with id and latestDeployments[0].readyState |
| Netlify | VH_NETLIFY_READ | `/sites` with id and published_deploy.state |
| Firebase | VH_FIREBASE_READ | `/hosting` with name and defaultUrl. This reports configuration only |
| AWS Amplify | VH_AMPLIFY_READ | `/apps` with app.appId and app.productionBranch.status |
| VPS | VH_VPS_READ | `/instances` with id and state |

`VH_MONITOR` serves `GET https://monitor.internal/report` with hostname and account. Return both identifiers, observed time in epoch milliseconds, status (Online, Offline or Degraded), dns (Matched, Mismatch or Unknown), ms, broken, ssl, domain and backup. Dates use YYYY-MM-DD or null. Reports older than an hour, future timestamps and identifier mismatches are rejected. The Worker consumes reports from the private service. It does not crawl customer URLs.

Manual reads have a 30-minute cooldown. Ownership review expires after 90 days. Production scheduled refresh requires `VH_MONITOR_ENABLED=true`, considers up to four due records per run and waits at least one hour between checks per site. Keep it off until the bindings, consent and operating capacity have been reviewed. See the [previous operator guide](Customer-Experience.md) for scanner, vault, inventory and attachment prerequisites.
