# Veehoster Studio v49

**Resuming development?** Open [CONTINUE.md](CONTINUE.md) on [veehoster-development](https://github.com/prashanth-thadaka/portfolio/tree/veehoster-development) for the latest checkpoint, project instructions and next tasks.

Start with the [v49 pilot guide](docs/Customer-Success.md) and [v48 prerequisites](docs/Release-Candidate.md). Migration 0020 pauses any open checkout for fresh acceptance. The GitHub root is a static preview. Private workflows require the Worker, authentication and a separate database. Earlier release notes below provide background.

## Production launch and business operations

Read the [v45 launch guide](docs/Business-Launch.md) before deployment. The authenticated owner workspace adds **Business** and **Finance**. The client area adds service checks, invoice downloads and refund requests. The referral overview adds link performance and payout requests. Public guides are under `/help/`, `/status/` and `/why-veehoster/`.

Production checkout defaults to staging until the operator approves the catalogue, configures production and opens checkout. Use separate databases for review, sandbox and production. A Git push does not run migrations or enable live trading.

## Production readiness and customer experience

See the [v44 release guide](docs/Production-Readiness.md) for the cart, payments, support queue, inbox, authenticator setup, owner operations and recovery drills. Run `npm run check:release` and `python3 tests/backup.py`. Back up the database, then apply migrations through `0020_success.sql` before updating the Worker. Live checkout remains blocked until pricing and the production configuration are approved.

## Customer onboarding and service management

Open **Client Dashboard → Setup** to resume a hosting or domain checklist, check DNS and SSL, or request help. The [v43 setup guide](docs/Customer-Onboarding.md) covers provider settings, the client walkthrough and CRM follow-up. Apply pending migrations through `0020_success.sql` before updating the Worker.

Continue routine changes on `veehoster-development`. Record each version in the commit message and tag approved releases. Use a temporary branch when a change needs separate review or parallel work. The original static site remains on `veehoster-website`.

## Production Foundation and Unified Checkout

See the [v42 release guide](docs/Production-Foundation.md) for verified client registration, role assignments, account security, billing snapshots, order recovery and production packaging. Run `npm run check:release` for isolated tests and `npm run check:launch` in the intended deployment environment to identify missing settings. Live checkout stays closed while pricing is provisional.


## Dashboard review

The private review build provides five sample workspaces at `/partners/dashboard/?demo=workspace`. Use the assigned login, then sign out to switch roles. Sessions expire after one hour. Owner links the CRM, orders and billing views. The dedicated CRM and Billing logins open their respective views. Partner and Client use separate sample records. Dashboard simulations do not contact customers or move money.

Apply all migrations through `drizzle/0020_success.sql`. Only on the private preview Worker, configure `VH_DEMO_USERS` as a secret JSON object keyed by lowercase login ID. Each value contains `role` (Owner, CRM, Billing, Client or Partner), a unique random `salt` string and `hash` (32 bytes in lowercase hex from PBKDF2-HMAC-SHA256, 100000 iterations, UTF-8 password and salt). Use unique random passwords. Clear demo_sessions when rotating credentials. Leave this variable unset on production. The review login is disabled with live intake or non-preview payment mode. Production CRM and billing still require owner authorization.

Enquiry forms now submit directly with consent. They show a reference for tracking and never open an email or WhatsApp draft. Existing opt-in reminder settings and support links remain separate.

## Owner billing dashboard

Open **Lead management CRM → Billing** to compare verified payments, review overdue invoices and upcoming renewals, check suspended hosting accounts and inspect automation history. See the [owner billing guide](docs/Owner-Billing.md) for reporting rules and access. The dashboard uses the existing v39 tables.

## Billing updates

The scheduled Worker supports overdue renewal reminders, hosting suspension warnings and verified reactivation confirmations by email and WhatsApp. Clients choose channels and explicitly enable additional billing updates for each service. Existing reminder preferences alone do not enable them.

Read the [billing alert setup and template guide](docs/Billing-Alerts.md) before enabling delivery. Live sending defaults to off. To try the review build, open `/client-dashboard/?demo=1`, select **Try hosting renewal**, choose email and WhatsApp, tick the additional updates option and save. Simulate overdue suspension and then a successful payment. Open **Previous invoice messages** to review the simulated events.

## Overdue hosting

Open `/client-dashboard/?demo=1` in the review build. Select **Try hosting renewal → Simulate overdue suspension**. Try a failed payment and then retry successfully. The sample account stays suspended until success.

Read the [suspension and reactivation guide](docs/Hosting-Access.md) before enabling this on a standalone Worker. The default configuration leaves access automation off. No existing invoice is enrolled retroactively.

## Domain registration and hosting renewals

Open `/client-dashboard/?demo=1` to try registration, hosting setup and both renewal flows after simulated payment. For the standalone Worker, apply migrations through `0020_success.sql` and follow the [WHM and ResellerClub setup guide](docs/Fulfillment.md). Provider writes require explicit configuration.

## Renewal reminders and payments

Open `/client-dashboard/?demo=1&renewals=1` to try email and WhatsApp reminders, renewal invoices and one-time PayU checkout. The private demo simulates all external actions. Review [renewal configuration and fulfilment](docs/Renewals.md) before enabling live delivery.

## Client Dashboard

Open `/client-dashboard/?demo=1` for a sample account in the private preview. For checkout orders use **Sign in → Client sign in**. See the [client access, service management and renewal guide](docs/Client-Dashboard.md). Apply the client migration before serving the updated Worker.

## PayU checkout and orders

Choose a priced package, open **Proceed to checkout** and test the one-time payment simulation. Use **Track an order** in the cart or **Orders** in the owner CRM. The default preview uses fictional details and never moves money. See [PayU configuration, verification and release checks](docs/PayU.md) before connecting the standalone Worker. Apply all migrations through `drizzle/0020_success.sql`.

## ResellerClub and the Smart Cart

Search from the homepage, Domains or a cart with a new domain. Select a term. Eligible signed-in clients can approve the matching registrant during checkout. Other registrations go to the owner for review. The default preview simulates the entire process. See [setup, testing and order handling](docs/ResellerClub.md) before enabling any provider access.

## Cart and guest enquiries

This private preview uses the original v27 design and type system restored in v30. It accepts enquiries and simulated orders. It does not place live orders, register domains, charge cards, provision hosting or schedule outbound messages.

1. Start with a service, project guide, pricing card, industry Website Planner or Toolkit assessment. Choose **Add to cart**. The bag in the header reopens the cart on another page. Choosing a different hosting or design tier replaces that selection. The billing switch applies to the whole project.
2. Review the package subtotal, first invoice, annual cost or saving and next invoice at current rates. Unpriced work, taxes and setup need separate confirmation. The private preview's optional PREVIEW10 code applies only to the package portion of the first example invoice. Live intake rejects it. Full invoice prices come from src/pricing.mjs and the Worker recomputes the cart before saving.
3. Pick an existing domain, request a new name, or ask for help. **Send an enquiry** opens the existing enquiry flow. Use fictional details such as Alex and alex@example.test. Review the message and package summary. Enter the reply email, give consent and submit. The review Worker accepts only fictional .test addresses.
4. Save the confirmation and reference. **Track an enquiry** in the cart or Contact page needs the matching email and reference. Only the public milestone is returned. The owner can review the source, scope and history in **Lead management** and update the stage. Estimated spend does not count as a sale. Message scheduling still requires separate channel permission.
5. Apply the domain and order migrations after the v27 schema. The existing owner, preview and HUB_LIVE settings apply. Direct enquiries need the Worker and database. The static export supports local cart calculations and downloads. Identical submissions are deduplicated. Status checks and intake have separate request limits.

Cart selections, project notes and domain choices stay in the current tab. An explicit seven-day save stores only service IDs, tiers, billing and expiry on this device. A fresh tab restores that snapshot. Update it after edits or remove it with **Forget saved cart**. Emptying or submitting the cart clears the saved copy. Contact fields, notes, domains and promotion codes are excluded from the seven-day copy.

Run npm run build followed by npm test and python tests/static.py. In a QA build on an isolated test origin, /qa.html?cart exercises the planner, cross-page handoff, pricing, saving, resuming, removing and guest review at five widths without submitting a lead. Never deploy the QA build.

## CRM communications

Open **Sign in → Admin sign in → Messages**. The queue and history respect the CRM lead filters. Select a lead or choose **Messages & schedules** in a lead’s details. Templates cover enquiry follow-up, proposal review and requested reminders. The lead's follow-up date pre-fills the proposed time if still in the future. Internal notes and tasks are never copied into a message.

1. Confirm separate, explicit permission for the chosen channel. General enquiry permission alone is insufficient. Enter the source and date of the permission. The owner is responsible for checking the evidence.
2. Review the recipient, personalised copy and time. Email uses the recorded address. For WhatsApp, verify the number with the customer and include the country code. The private preview accepts fictional numbers from +12025550100 through +12025550199.
3. Schedule one message. The default preview sends nothing. Refreshing the CRM simulates up to five due records per refresh. A preview job cannot be promoted to live. No provider accounts or recurring cloud tasks are connected in this preview.
4. To reschedule, cancel the pending item, then review and approve a new one. Saving a lead edit or closing it cancels pending messages. Template edits apply to new schedules. Use **Record opt-out** for withdrawal requests received outside the system. This blocks that destination across leads on the same channel.
5. **History** shows outgoing content, channel, scheduled time, permission record, status and provider reference when available. Accepted means the provider acknowledged the request. Signed WhatsApp updates can mark it delivered or failed. Email delivery confirmation and general inbound conversations are outside this version. A timeout is marked Unknown and requires operator review. No automatic retries are attempted.

### Sending safeguards

Scheduling is restricted to open leads, 09:00 through 17:59 India time and a 30-day horizon. Only one pending follow-up per lead or destination is allowed. New schedules must respect a 24-hour gap after the last attempted message and a workspace limit of 25 non-cancelled schedules created in a rolling day. There is no list upload, campaign or automatic enrolment. Stop requests suppress future follow-ups and cancel pending ones. A request already handed to a provider cannot be recalled.

Communication history is private to the CRM owner. Lead deletion cascades to associated message records. A separate destination fingerprint remains on the suppression list after deletion. Do not enter passwords, payment information or sensitive client documents in permission records or templates.

### Standalone delivery setup

The private site remains in preview mode. For live operation, use a dedicated Worker deployment with the existing CRM database, production owner authentication and a public HTTPS origin for the two provider callbacks. Never commit credentials or include them in browser code.

- Apply migrations in order through `drizzle/0020_success.sql`. Build with `npm run build`. Use `wrangler.example.toml` as a configuration example with the correct D1 database binding. Preserve any existing deployment configuration. Configure the Worker scheduled handler every minute. No public endpoint can invoke delivery. It checks at most five jobs per tick, revalidates the lead and claims each job before the provider request. Live jobs more than 30 minutes late or outside the contact window are cancelled.
- Email uses Resend. Configure `RESEND_API_KEY`, `FOLLOWUP_FROM` with a verified sender address, and `FOLLOWUP_ORIGIN` with the public Worker HTTPS origin and no trailing slash. Keep `/follow-up/unsubscribe/<token>` reachable. Opening a link displays a confirmation page. POST applies the opt-out. The email includes a one-click unsubscribe header.
- WhatsApp uses Meta Cloud API. Set `WA_ACCESS_TOKEN`, `WA_PHONE_ID`, `WA_GRAPH_VERSION` (a supported version in vN.N format), `WA_APP_SECRET` and `WA_VERIFY_TOKEN`. Configure the webhook at `/api/whatsapp/events` and subscribe to messages and delivery status updates. Verify signed STOP handling and template approval before setting `WA_TEMPLATES_APPROVED=true`. Other inbound message contents are discarded.
- Submit English (US) templates named `veehoster_enquiry_v1`, `veehoster_proposal_v1` and `veehoster_reminder_v1` to Meta. Copy the exact WhatsApp text from `src/scripts/messages-model.mjs`, substituting positional parameters `{{1}}` for `{name}` and `{{2}}` for `{service}`. Keep the approved wording in sync.
- The owner account must match `OWNER_PARTNER_ID`. Enable `HUB_LIVE=true` and `MESSAGING_MODE=live` only after testing the schedule, subscriber permissions, credentials, callback routing and opt-outs with controlled accounts. Missing channel configuration pauses that channel. Switching back to preview disables live dispatch. Cancel outstanding live items before re-enabling. Never use the review authentication system for real clients.

Run `npm run build && npm test` to verify CRM access, scheduling, overlap handling, signed callbacks, opt-outs, timeouts and rendering with an isolated database, test clock and mocked providers.

Provider references include [Resend email](https://resend.com/docs/api-reference/emails/send-email), [Meta WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/) and [Worker Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/).

## Lead management CRM

Choose **Sign in → Admin sign in**, or open `/partners/dashboard/#crm`. The owner can also reach the CRM from the partner workspace. This is a server-backed dashboard. The static GitHub preview alone cannot open private records.

1. Open **Overview** for leads, open pipeline value, reminders due through today and won value. Use **Refresh** to load new submissions. Search by name, email, service, referrer or ID. Source, service and creation-date filters apply across all five views. The mobile filter panel collapses to keep totals in view.
2. **Pipeline** offers a board and list. Open a card to change stage, priority and INR value or record an owner-only note. Stages are New, Contacted, Qualified, Proposal, Won and Lost. A win requires a positive value. A loss needs a reason. Choosing any open stage reopens a deal. Every change is recorded in the activity history. A stale save is rejected if another session changed that lead.
3. **Follow-ups** lists overdue, today, upcoming and unscheduled work. Set one next action and date per lead. Check Complete to finish an action, then optionally schedule another. Closing a lead clears its reminder. Calendar days use Asia/Kolkata. A saved reminder can be downloaded as an all-day ICS event containing the lead ID. Calendar imports are one-time copies. Update them after rescheduling. Internal tasks alone do not send messages. Schedule a separate, consented follow-up in Messages.
4. **Analytics** counts current wins divided by all filtered leads for conversion, or by wins plus losses for win rate. Won value is the sum of won deals. Open value excludes both won and lost leads. Time to win uses elapsed time from receipt to the current won date. Source, service and monthly breakdowns use lead creation dates. Reopening a deal changes those totals. CSV export includes aggregated counts and INR values by stage and source without personal details. Amounts are stored in paise. Sales totals do not represent payments received.
5. Use **Add lead** with contact permission for a manually sourced opportunity. Correct manual details via **Edit contact & brief**. The same manual email and service combination cannot be entered twice. Deleting a manual or Toolkit lead also deletes its original record and CRM history. Partner referrals stay in the partner system.

### Source records and access

Toolkit requests and partner referrals appear automatically, including existing records. CRM updates do not change commissions, partner-visible notes, invoices or payments. Previously closed records begin in Lost. Existing quotations, approvals and paid commissions start in Proposal until the owner explicitly records a sale. The first CRM activity sets an independent sales stage and value. Partner changes remain visible under the original brief. Use `/partners/dashboard/#manage` for referral and commission administration.

Apply all migrations in order, including `drizzle/0002_crm.sql`. The local server applies migrations automatically. Use a confirmed owner ID via `OWNER_PARTNER_ID` as described below. Every operation requires server-side authorisation. Ordinary partners and anonymous requests cannot open the CRM. A private hosted build may use a platform-verified owner identity for CRM access only. The standalone build trusts no identity headers.

Keep fictional .test contacts in the private preview. Live manual contact capture follows the Toolkit setting and requires the configured owner. Before live use, complete the production authentication, privacy and retention work below. No sample leads are seeded in the release.

The CRM UI lives in `src/scripts/crm.js` and `src/styles/_crm.scss`. Rules and metrics are in `src/scripts/crm-model.mjs`, with owner operations in `server/crm.mjs`. Run `npm run build && npm test` for isolated database, permission, stage, queue, contact edit and analytics tests.

## Client Acquisition Hub

The customer-facing name is **Website Toolkit**. Find it under Resources or visit `/client-acquisition-hub/`. Links ending in `#audit`, `#migration` or `#names` open the relevant tool. The free results and downloaded plan require no contact details.

- The seven-point guided review uses visitor answers. The HTML option reads one local file up to 1 MB in an inert template. No page source is uploaded, executed or inserted into the page. It checks title, H1, labelled actions, mobile viewport, image alt attributes, H2 and description. It does not fetch sites or measure speed, ranking or full accessibility.
- The migration checklist accounts for platform, access, size, email, backups and expiry. It does not change DNS or hosting.
- The name generator suggests six options based on brand, optional location or speciality and audience. Visitors can shortlist three. Confirm availability and pricing with a registrar.
- The action plan stays on this page until added to the cart or shared. Review the enquiry before submitting. Only a consented direct submission sends the visitor’s name, email and structured choices, including an optional current domain. Standalone static hosting supports downloads.

### Direct requests

Apply `drizzle/0001_inquiries.sql` after the original migration. Local SQLite applies both automatically. Direct requests use the existing Worker and DB. Keep preview mode on for review. It accepts fictional .test email addresses only. Open **Lead management** as the owner to review, update or permanently delete direct requests. Partners cannot access them. There is no automatic email, WhatsApp delivery or partner commission.

The Worker recomputes the brief with `src/scripts/hub-model.mjs`. Hosting takes priority for moves, then website work for missing checks, then domains. A one-week timeline or hosting expiry within seven days raises urgency. Identical email, brief and mode combinations return the existing reference while retained. The service limits direct saves to eight per ten-minute window per network address on Cloudflare. No automatic deletion schedule is enabled.

Before accepting real enquiries, configure production verification and staff authentication, confirm privacy and retention procedures and configure the verified owner as described below. Enable `HUB_LIVE=true` on the server only after these steps. Live capture requires an existing account matching `OWNER_PARTNER_ID`. If unavailable, visitors can still prepare a draft.

Use `/qa.html?hub` in a QA build to exercise both audit paths, changing migration inputs, shortlisting, domain validation and the enquiry form across six viewport sizes. The browser checks do not send leads. Run `npm run build && npm test` to test submission and owner controls with isolated databases.

## Industry websites

Visit `/industries/` for the full directory. The dedicated pages are `/industries/schools/`, `/industries/healthcare/`, `/industries/real-estate/`, `/industries/restaurants/` and `/industries/e-commerce/`. Each includes three starting packages, billing and hosting choices, an enquiry checklist and a link to the Website Planner.

The links carry only public catalogue identifiers for industry, focus, billing term and hosting. The planner matches the focus against the selected industry and recalculates the estimate from the same INR catalogue as the landing page. Portals, calendar connections, listing feeds, live reservations and checkout require separate pricing.

To edit the options and page copy, use `src/components/industry-content.mjs`. The landing layouts and illustrations are in `src/pages/industry-sites.mjs` and `src/components/industry-art.mjs`. Run `/qa.html?industry` in the QA build for all 60 combinations, including planner summaries and draft enquiries. The test does not send messages.

## Website Planner

Open `/website-planner/` or choose Website Planner from the Websites menu. Thirteen sector profiles and a general option recommend a goal, starting pages and launch advice. The package step accepts up to six additional page names, uses the catalogue's design plans and optional Launch hosting, and separates custom work from example INR totals. Changing industry replaces page suggestions and the industry-specific extra.

The summary supports text download, browser printing and an editable enquiry. Project choices stay on this page until added to the cart or shared. No account, database change or third-party service is required. Payment integration, domain prices and additional services require separate confirmation.

Edit the industry content in `src/components/website-planner.mjs`, the interface in `src/pages/website-planner.mjs` and `src/scripts/website-planner.js`, and the estimate logic in `src/scripts/planner-model.mjs`. Run `npm test` for package and billing checks. The responsive checks also exercise page selection, custom page limits, hosting, billing, editing and the enquiry handoff.

## Project guide and mobile navigation

“Plan my project” asks three questions and recommends a service or a plan. The guide uses the same example annual bills as the pricing page. It links to the matching category and tier, prepares an editable enquiry and offers a downloadable brief. Visitors choose when to send their message. Adding a recommendation to the cart carries the chosen package and guide labels into this tab.

The footer groups collapse on phones. Desktop menus keep the context card on the right with a light blur behind the menu.

To run responsive checks, use `node src/build.mjs qa && node server/package.mjs && npm run dev` and visit `/qa.html` and `/qa.html?navigation`. The first runs all pages at nine widths and checks 48 guide combinations per width. The second checks 28 homepage widths. Run `npm run build` again before release to remove the QA harness.

The header uses task-based menus. Domain lookup, guide search and lead filtering remain specific to their pages. The partner portal uses a Worker and a D1 database. Use the server and schema with the static pages to run the dashboard.

## Repository layout

The root contains a static preview of the 49 pages. For the partner portal and its API, run the local server below. The static files alone cannot handle sign-in, referral records or payments. The old single-page assets remain available for reference. Edit the source in `src/`, then rebuild. The build writes to `dist/`. Use `npm run refresh:static` to regenerate the root preview after editing source.

This repository excludes hosted project identifiers, secrets and databases. To deploy the Worker independently, configure a D1 binding named `DB`, apply the schema in `drizzle/` and deploy the production build at `build/production/server/index.js` with your hosting provider.

## Local review

Use Node 24. Run `npm ci`, `npm run build`, `npm test` and `npm run dev`, then visit http://127.0.0.1:4173/partners/. The local server binds to loopback and uses test.sqlite. Rebuild and restart after source changes. The hosted preview has its own independent D1 database.

## Account access and pricing

The Sign in link always opens /sign-in/. The admin route uses the same account store as partner login, with an additional owner check before the server issues a session. The User card opens private cPanel and webmail instructions. There is no general customer SSO connection. Do not enter live credentials here.

Homepage starting prices are in src/components/catalogue.mjs. Web design and shared hosting use the annual invoice amounts from src/pricing.mjs divided by 12. Seven additional services have provisional INR rates. Confirm all amounts and terms before launch.

## Partner flow

1. Create a fictional account using an address such as partner@example.test and a unique test password. Save the ID and one-time recovery key. Sign in with the partner ID or test email. Password resets require the test email and recovery key, rotate the key and expire existing sessions.
2. Submit one consented fictional client per email and service. Use a different .test email. All client attribution comes from the signed-in session. No private client data belongs in the preview.
3. Check Leads for a record and timeline. Commissions lists estimated, approved and paid entries. Payments lists outstanding approved items and payment references. CSV exports respect the current filter and exclude client names, email and free text.
4. For owner access, the business owner must confirm their own generated VH- partner ID. Set the server environment value OWNER_PARTNER_ID to that confirmed ID and redeploy. Locally set the same variable and restart the local server. No registration grants owner rights. The ID is an identifier, never a password.
5. Under Owner review, open a lead and record contact, a quotation or closure. Each change requires a partner-visible note. Only the owner may revise a quotation before approval. Approved amounts are locked. A completed external payment needs a unique reference. Use fictional references during review. The portal records transfers only.

## Calculations and review decisions

30% of the latest quotation in INR, rounded to the nearest paisa per project. A quoted commission is an estimate. Approval is manual and separate from recording an external payment. Closed referrals do not count toward commission. One email and service combination per referral is a preview deduplication rule. No referral messages or funds are sent automatically.

Before launch confirm eligible services, tax and discount basis, duplicate window, client acceptance and payment conditions, reversals, disputes, payout method, threshold and timing. Validate the actual hosting resource limits, backup availability, retention and retail package allocations. Confirm privacy terms, consent evidence, deletion and retention procedures. Enable verified email, account recovery, production authentication controls, monitoring and notification delivery. Run production security and accessibility checks, refresh malware definitions and verify external integrations before public release. Draft delivery and registrar checks remain manual. This review build requests no indexing. Use a private deployment for testing.

## Source map

- src/components/navigation.mjs, src/scripts/navigation.js and src/styles/_navigation.scss define the five header dropdowns. Arrow keys move through links. Escape returns focus to the trigger.
- src/components/catalogue.mjs, src/components/service-icons.mjs, src/assets/services/ and src/styles/_services.scss define the catalogue and service illustrations.
- src/pages/directory.mjs and src/styles/_access.scss define account choices. The partner forms also use src/components/access-art.mjs.
- src/pages/partners.mjs and src/styles/_earn.scss define the referral journey. The calculator in src/scripts/app.js rounds commission per project before multiplying by project count.

- src/pages/partners.mjs and src/components/hero-art.mjs define the programme and original SVG illustrations.
- src/pages/dashboard.mjs and src/scripts/partner.js contain the partner interface.
- server/api.mjs handles server-side authorisation, validation and the lead history. drizzle holds ordered schema migrations.
- server/package.mjs packages the built pages in the Worker for the private preview.
- src/styles/_referrals.scss, src/scripts/dropdowns.js and src/ui.mjs define shared interactions and design refinements.
- tests/referrals.mjs exercises the deployed bundle against isolated local SQLite databases. tests/prices.mjs and tests/domain.mjs check the existing pricing and domain logic.
