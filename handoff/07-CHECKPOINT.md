# 07 • Resume record

## 27 December 2026 • Veehoster Corporate

The light alternative lives on veehoster-corporate, based on [d425b9c](https://github.com/prashanth-thadaka/portfolio/commit/d425b9ce5265d99c52057ac259f28dbd91869801). Compare the three independent private previews before selecting a direction. Leave veehoster-development and veehoster-next intact. Each preview uses separate data.

The homepage now introduces custom web apps alongside website design, domains, hosting and marketing. The Web Apps link leads directly to software development. The five shortcuts include domain search, hosting plans, migration, website audit and support. Each industry page links to a relevant app example. All 20 profiles reuse the existing Website Planner identifiers. The workflow examples are simulations, with editable choices and a local brief download on the app page. Keep them free of customer data and outbound actions. The shared motion styles honour reduced motion preferences.

Update src/components/applications.mjs, src/scripts/applications.js and src/styles/_interactions.scss for this journey. The private preview is https://veehoster-corporate.veehoster.chatgpt.site and the previous Corporate design is preserved in commit 345b060.

Pricing rows keep billing and renewal amounts together. Desktop checkout uses a side panel. Account selection and workspace navigation share a light theme. Keep existing roles, payment verification and provider gates intact. Demo logins stay local. No live transactions, customer messages, DNS changes or production deployment are approved.

Edit src/styles/_corporate.scss and src/components for this version. The new artwork is in src/assets/atrium.webp and src/assets/office.webp. Use npm run refresh:static to regenerate the static copy. The Git branch retains the provider and preflight code. The private demo uses the isolated preview backend from Next. Never copy development credentials or databases into the preview.

## 27 December 2026 • Veehoster Next design exploration

This branch, veehoster-next, is an independent design alternative based on [2e97bfe](https://github.com/prashanth-thadaka/portfolio/commit/2e97bfe74dc81a73e433ca9f5fe09d5d4afe6068). Keep veehoster-development and the original private Studio preview intact. Compare both designs before choosing a direction. The owner has deferred Cloudflare configuration.

The public header has four expandable groups, plus pricing and referrals. Hosting links from the homepage go directly to the shared hosting options. The cart presents domain choices upfront. Existing pricing data, planner calculations, provider controls and roles remain in place. Private preview builds use isolated test data. Keep sample logins local. Do not activate payments, communications, DNS or production deployment.

Edit src and run npm run refresh:static to regenerate preview files. New brand artwork is in src/assets/azure.webp and src/assets/suite.webp. Shared styles are in src/styles/_next.scss. Browser checks include the domain choices in tests/qa.js.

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
