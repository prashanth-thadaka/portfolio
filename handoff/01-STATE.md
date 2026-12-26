# 01 • What is done

## Working agreement

This is the Veehoster business website, customer portal and operating software. Continue the actual project. Avoid rebuilding a static mockup or introducing a parallel CRM, cart, dashboard, theme or provider adapter. Use small targeted edits, reuse coverage and minimise credit consumption. Prefer a concise report with an actual deliverable and verified result. Later explicit instructions supersede earlier preferences when they conflict.

The GitHub development branch is the source of truth for application development. The separately published preview uses the earlier v49 baseline with a schema tailored to an empty demo database. Private access remains with the original account. Original account access is unnecessary to work locally. Nothing in this handoff grants authority to publish, launch or contact customers.

## What the customer can do

| Area | Implemented scope | Boundary |
|---|---|---|
| Discover | Goal chooser, services, pricing, industries, Planner, hosting recommendations, audit, migration and domain ideas | The audit evaluates supplied answers or a local HTML file. It does not authorise external scans. |
| Decide | Compare three tiers, annual savings and renewal terms. Choose existing domain, registration, migration or transfer review. Save the journey. | Account tool drafts expire in seven days. Recheck price, capacity and availability on return. |
| Buy | Smart Cart, consent-based enquiry, verified account, billing details, payment tracking and recovery | One hosting package per order. Additional sites depend on plan capacity. Unpriced work needs staff review. The demo simulates payment. |
| Get started | Setup checklist, project intake, design and page approvals, migration tracking, service checks | An observation, a manual task and a verified result are different states. Never infer that a domain is registered from payment alone. |
| Manage | Invoices, hosting, domains, renewals, capacity, projects, tickets, team, documents, inbox and preferences | Staff review changes to DNS, nameservers, plans and restores. Some monitoring requires external private bindings. |
| Operate | CRM pipeline and calendar, Today queue, billing analytics, finance, catalogue approvals, suppliers, inventory, operations, campaigns, referrals, cases and launch review | Demo sessions have fictional records. Real permissions are enforced separately. Configured code does not establish business approval or a live connection. |

## Timeline and decision trail

- Early static explorations evolved into Studio, with 41-page navigation work followed by v22 goal-based discovery. See the Git log for the available historical snapshots.
- v23–25 added Website Planner, five dedicated industry funnels and the Client Acquisition Hub. v26–27 added the sales CRM and scheduled, consent-aware email and WhatsApp functions.
- v28–30 tried alternative typography, then restored v27 exactly. The later public typography refinement is now the baseline. Do not revert it by overlooking the latest commit.
- v31–34 joined Smart Cart, enquiries, ResellerClub, PayU and the Client Dashboard.
- v35–40 added renewals, invoices, WHM provisioning, registrations, hosting renewal, overdue suspension and reactivation, reminder channels and owner billing reporting.
- v41 introduced premium Owner, CRM, Billing, Client and Partner workspaces and direct enquiries. The old send-quotation popups were intentionally removed. Existing business records and pricing logic still matter.
- v42–45 introduced verified accounts, unified checkout, onboarding, service management, support, operational safeguards, catalogue controls, finance and launch review. The default changed from a new branch per version to one development branch.
- v46 connected pricing, supplier margins, project approvals and recovery. v47 connected checkout, migration, customer records and managed websites. v48 added team and document access, verified site reporting, expanded content and release controls.
- v49 delivered the 16 areas below. The latest separate commit revised typography after studying Hostinger India and MilesWeb. Then a new owner-private demo and offline/source package were delivered. The account handoff itself made no website changes.

## All 16 v49 workstreams

| # | Current implementation | Where to look first |
|---|---|---|
| 1 | Hosting recommendations by business needs, workload, budget, storage, mailboxes and sites | purchase.js, advisor.js |
| 2 | Three-tier comparisons and renewal costs | pricing.js, src/pricing.mjs |
| 3 | Account drafts and saved checkout work | drafts.js, success.mjs, projects.mjs |
| 4 | Duplicate paid sites, retry and compatibility checks | orders.mjs, checkout.js |
| 5 | Launch guidance and verification states | onboarding.js and onboarding.mjs |
| 6 | Usage and capacity warnings, including mailboxes and databases | service-desk.mjs |
| 7 | Reviewed DNS and nameserver requests | client-business.js, success.mjs |
| 8 | Recorded restore points and scoped recovery requests | launch.mjs, success.mjs |
| 9 | Plan, cycle, extra capacity requests and indicative proration | success.mjs |
| 10 | Supplier allocations, profit and annual forecasts | resilience.mjs, operations.js |
| 11 | Retention signals, support history, payment and renewal attention | resilience.mjs, operations.js |
| 12 | Campaign tracking, statements, commission questions | links.js, finance.mjs |
| 13 | Integration configuration and evidence | resilience.mjs, operations.js |
| 14 | Shortfall holds, reviewed retries, recovery history and limited retry on explicit email rate rejection | fulfillment.mjs, messages.mjs, resilience.mjs |
| 15 | Role, revision and confirmation controls plus scanner signature refresh support | success.mjs, scripts/update_signatures.py |
| 16 | Automated checks, 60-page review and synthetic concurrency | tests/acceptance.mjs, tests/qa.js, docs/Customer-Success.md |

Short .js names above belong to src/scripts. Short server .mjs names belong to server. The 17 detailed guides in docs include the individual operating steps. Read the newest guide first when counts or instructions differ.

## Source and scope

[Development branch](https://github.com/prashanth-thadaka/portfolio/tree/veehoster-development) · [Application baseline](https://github.com/prashanth-thadaka/portfolio/tree/fe46c5b9699a561953c272e8fe1d10d70a14415e) · [Updated checkpoint](07-CHECKPOINT.md).

This working record summarises the relevant decisions and code. Git preserves the development history. Private account conversations, access, unpublished commercial terms and production data stay outside the repository.
