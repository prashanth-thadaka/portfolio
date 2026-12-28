# 07 • Resume record
## 28 December 2026 • Studio v49 pricing and migration guidance

Starting from dd7f49e, the migration FAQ now links to the domain transfer steps, and the pricing description explains what to check at renewal. Updated src/pages/guides.mjs, src/build.mjs, tests/static.py and the matching two generated pages. Both builds have 61 public sitemap URLs. The domain transfer guide now has two distinct main-content sources. The local page inventory passed for both builds. Keep the preview protected. Verify the live host independently before launch.

## 28 December 2026 • Studio v49 search visibility

Based on development revision 6158a19. The release sitemap now contains 61 public routes. The sign-in entry point, both dashboards and 404 stay accessible as appropriate but carry noindex and are excluded from the sitemap. All preview pages remain noindex. Unknown paths return 404 and now also receive the noindex header. Keep authentication separate from indexing controls.

The Before You Order page links to the working approach on About, which links to Careers. Page descriptions avoid repeated punctuation. Changes cover src/build.mjs, src/pages/company.mjs, src/pages/customer-care.mjs, server/worker.mjs, tests/static.py and tests/production.mjs. The regenerated preview changes only the sitemap and the HTML for About, Before You Order, Help and Table Reservations.

Local checks covered both 65-document builds, with 18,927 preview and 18,874 production references and zero reported issues. All 61 sitemap pages had incoming main-content links. Five production checks, four sandbox page checks and 100 simulated preview journeys passed. Keep release gates in place. No deployment, live transactions or external updates to search systems. Verify redirects, HTTP responses and indexing on the deployed host separately when authorised.

## 27 December 2026 • Studio v49 visual refresh

The current branch is veehoster-development. The previous Studio checkpoint was e862ec9. Keep Studio, Next and Corporate independent. The public layout uses Manrope and DM Sans. The homepage uses the original illustrative portrait in src/assets/founder.webp. It depicts a fictional business owner. The traffic graphic and SSL badge are decorative. The hosting rate comes from the shared catalogue. Keep the real industry workflows in the interactive sample section and preserve the project planner, domain search, migration path and private demo safeguards.

Edit src/components/storefront.mjs and src/styles/_studio-home.scss for the homepage and src/styles/_studio-system.scss for shared controls and section styling. Run npm run refresh:static to update tracked pages. In a local QA build use qa.html?navigation to check 28 widths including sign-in contrast, menus, service cards and plan alignment. Keep QA files out of release builds. No change to billing approvals, messaging, DNS or the production lock.

## 27 December 2026 • Studio v49 application planning

Continue Studio on the latest veehoster-development branch. Keep the other design variants isolated. The previous Studio commit was 2e97bfe. Use the [owner-only Studio preview](https://veehoster-studio-v49.veehoster.chatgpt.site/) to review the storefront. GitHub contains the development backend and the private site retains its own preview backend. Local sample accounts stay local.

The application directory covers 20 industry profiles. Five dedicated pages show interactive examples for school visits, clinic appointments, property viewings, restaurant tables and retail dispatch. They demonstrate workflows with sample records. They do not create real reservations, patient records or orders. See src/components/solutions.mjs, src/scripts/solutions.js and src/styles/_solutions.scss. The website and application planners share industry IDs. One explicit device save keeps only application choices. The user can restore, delete or download a brief without submitting a lead.

The owner requested clearly labelled demo estimates. The chosen illustrative amounts are ₹29,999 for one workflow, ₹59,999 for multiple teams and ₹99,999 for multiple locations. They are review and QA display values only. Do not send them to the cart or billing catalogue. The approved Launch, Grow and Scale terms remain ₹199, ₹399 and ₹799 monthly and ₹1,990, ₹3,990 and ₹7,990 annually for purchase and renewal.

Keep live checkout locked and billing details pending by owner decision. Leave Cloudflare and public DNS alone. No production deployment, provider transactions or customer messages. Use [prelaunch evidence](../docs/Prelaunch.md) and the [approval register](11-LAUNCH-CHECKS.csv) for outstanding external steps. Simulations do not satisfy provider acceptance. Still needed are private sandbox bindings and callbacks, registrar and disposable hosting mappings, approved costs, capacity and policies, address, tax and invoice decisions, owner enrollment, target recovery and monitoring evidence and an approved pilot. Leave optional delivery disabled unless separately authorised. Keep credentials outside Git and chat.

## 27 December 2026 • Storefront and checkout revision

Start from the latest veehoster-development HEAD. The [previous baseline](https://github.com/prashanth-thadaka/portfolio/commit/47ee634fd44c199f4863fa9591de8dde01f1151c) includes the sandbox groundwork. Cloudflare setup is deferred by the owner.

The revised homepage prioritises hosting, website planning and domain search. Priced packages go to the cart. Transfers and unpriced work retain an explicit review step. Tools support local downloads or cart handoff. Contact requires a message and consent. Preserve the existing fonts, dashboards and launch controls. Edit source under src and run `npm run refresh:static` to update the tracked preview.

Local Chromium checks covered 60 routes at nine widths, 28 navigation widths, 132 industry journeys and simulated cart, registration and checkout. A fictional contact request was tested against an isolated local database. No real customer data or provider credentials were used.

Next, keep checkout gated until business, tax, policy, provider and hosting approvals are complete. Resume the [sandbox walkthrough](../docs/Sandbox-Hostname.md) when the owner is ready. No public deployment, DNS changes, customer messages or live transactions were made.

## 26 December 2026 • Sandbox hostname preparation

Start from the latest branch HEAD. Previous baseline [7f3fb8f](https://github.com/prashanth-thadaka/portfolio/commit/7f3fb8f0f60c845d7e0cc40caabf2b34aa6982ad). See the [setup walkthrough](../docs/Sandbox-Hostname.md). The owner has hosting DNS access. The hostname initially had no A, AAAA or CNAME record. Verify current state before any changes.

The offline Pages build is confined to the sandbox host with encrypted bindings, a password prompt, a separate fresh D1 schema, exact PayU callback paths and no scheduled handler. Run `npm run sandbox:build` for a local build with tests. No Cloudflare account, remote resources, secrets, DNS changes or deployments were created here. Next confirm private project setup and credentials by name only. Do not deploy or change public DNS without explicit approval. Never request credential values in chat.

## 26 December 2026 • Shared hosting terms and two-provider setup

**Starting revision** [cf9debc](https://github.com/prashanth-thadaka/portfolio/commit/cf9debcfb78a847945ee7864299b1941100739b5). Read HEAD for the latest changes. This update supersedes the earlier annual-only scope. Both monthly and annual shared prices are confirmed. The sandbox uses separate trading and company names, the existing company contact email and 24-hour support. Tax treatment, legal invoice details and activation timing remain pending.

**Provider status** — The owner confirmed PayU and ResellerClub test accounts. Use [the combined profile](../docs/Sandbox-Setup.md) with the [blank template](../sandbox.example.env). No remote authentication has been verified. Keep WHM disconnected. Test host access and provider credentials must be configured privately. Do not request secrets in chat.

**What to verify next** — Validate the five private setup inputs. Only after separate authorisation for a suitable test environment, confirm callback reachability and test-account access. Keep registration, provisioning, messaging, provider writes and production off. A local test passes when the next monthly invoice has a distinct ID, the correct amount, the next due date and no payment attempts.

## 26 December 2026 • Sandbox preparation

**Starting revision** [53f0e4c](https://github.com/prashanth-thadaka/portfolio/commit/53f0e4cfbe58dda92775b5aaff192aab46bf2396). Read the latest branch HEAD on resume. See [provider setup](../docs/Sandbox-Setup.md) and the [blank private configuration template](../sandbox.example.env).

**Scope** — Separate PayU, registrar and WHM configuration checks. The optional preparation profile limits checkout to the confirmed annual shared plans, keeps the catalogue read-only and suppresses scheduled actions. Sample access stays local. The offline pilot uses mocked providers. No external provider acceptance, hosted changes or business publication has taken place.

**Next** — Establish which test accounts are available. Validate one profile at a time with private settings. Confirm business details and provider mappings separately. Keep all customer communication, live operations and deployments off. Never store completed settings in Git.

## 26 December 2026 • Critical pre-launch work

**Starting revision** [6e3921b](https://github.com/prashanth-thadaka/portfolio/commit/6e3921b41f0a16c5d7e347c55b9444904f395f20). Read the latest branch HEAD for the current revision. The private v49 review stays on the earlier build. No production, DNS, live provider, hosted role or messaging changes.

**Completed locally** — Isolated role launcher, shared configuration checks for the owner and operator, separate sandbox preflight, tax consistency checks, future-dated evidence rejection and a schema-aware encrypted recovery drill. All three shared annual plan totals were tested through checkout, failed renewal, retry, payment replay and one-year extension. Public visuals remain unchanged.

**Next** — Use the [12-area checklist](../docs/Prelaunch.md). Keep sample access local. The production target is undecided. Only shared annual purchase and renewal totals have been confirmed. Keep the rest of the catalogue, seller and tax settings, provider acceptance and owner reviews pending. Keep private information and sign-offs out of Git. Repeat the scan against every release candidate. No production approval has been given.

## 25 December 2026 • Move to another account

**Last completed task.** Moved the project handoff into [veehoster-development](https://github.com/prashanth-thadaka/portfolio/tree/veehoster-development). The previous work published an owner-private v49 demo with refined typography. No website feature, hosted access, deployment or production setting changed during the Git handoff.

**Application baseline.** [fe46c5b9699a561953c272e8fe1d10d70a14415e](https://github.com/prashanth-thadaka/portfolio/commit/fe46c5b9699a561953c272e8fe1d10d70a14415e). The branch also contains the handoff commit. Read current HEAD on every resume. The Git history supersedes any old snapshot. See [demo and release](05-DEMO-AND-RELEASE.md) for hosting boundaries.

**Existing evidence.** A restored checkout built the same review Worker and passed release and backup tests. The five-role API test passed with temporary identities. No persistent passwords were issued. See [test evidence](12-RESTORE-TEST.txt). Prior visual checks do not guarantee the receiving account's browser or permissions.

**Do next.** Confirm the receiving account sees the intended project. Check the latest remote state if accessible. Verify the development checkout and visually exercise the review flows, including sample roles on a disposable local preview where possible. Record the actual receiving-account results. Use the ranked backlog next. Skip completed tasks unless the code, host or test environment changed.

**Waiting on owner.** Whether to recreate or share the private preview, whether to enable five separate hosted demo logins, final catalogue and supplier decisions, a future release scope and any production authorisation. None is implied by “Continue”.

**Stop conditions for external actions.** Fresh scan evidence, provider sandbox results, business and policy approval, controlled access, backup and launch sign-off are still required. A private preview is not a production release.

## Copy this block for the next checkpoint

- Date and task completed
- Source repository, branch, commit, working tree and remote verification
- Preview access type and date if changed. Keep private identifiers outside Git
- Files changed and why
- Decisions made and who approved them
- Automated, visual and manual checks, environment and results
- Known defects, assumptions and blocked external actions
- Next safe action for “Continue”
- One owner decision needed, if any
- Delivered files and integrity references

Keep new entries dated. Keep the newest checkpoint easy to find. Describe the app revision in the file and use Git to identify the commit that records it. Keep secrets and private evidence outside Git.
