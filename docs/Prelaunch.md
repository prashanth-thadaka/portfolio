# Pre-launch checks for the development branch

The application remains closed to real orders until the operator configures a target, the owner validates the business settings and the required evidence is current. The published private v49 review is a separate build. The changes here do not update it.

## Rehearse locally

Use Node 24 with the locked dependencies installed. Run `npm run demo:local` from a private interactive terminal. Open the printed loopback address and use the temporary ID and password for Owner, CRM, Billing, Client or Partner. Use separate tabs for the sample roles. The command ignores provider settings, blocks Worker fetches, uses a disposable in-memory database and discards the accounts at shutdown. Keep the terminal private. Sign out and stop the process after review. Each restart creates new credentials.

Run `npm run check:release` and `npm run check:backup`. On the scanner host, stage the intended revision, refresh official signatures and run `npm run check:security:fresh`. The combined `npm run check:rc` performs the three checks. Use the migration files from the same revision as each backup. The restore drill checks all application tables and column layouts, integrity, foreign keys, sample data and failure cases. Keep exports and keys outside Git.

## Gather acceptance evidence

| Area | Covered locally | Evidence still needed |
|---|---|---|
| 1. Sample roles | Five temporary logins, wrong credentials, role isolation, expiry and logout | Walk through the screens on the intended browsers. Keep accounts local. |
| 2. PayU | Simulated callbacks, capture verification, replay, retry and reconciliation | Isolated merchant sandbox results and return URL verification |
| 3. ResellerClub | Mock registration, contact approval, renewal and uncertain outcomes | Test credentials, nameservers, product mapping and sandbox records |
| 4. WHM and cPanel | Simulated setup, duplicate prevention, suspension and recovery | Disposable reseller environment, capacity and per-tier mapping checks |
| 5. Email and WhatsApp | Consent, suppression, templates, reminder timing and configuration | Verified sender, approved templates and a separately authorised internal delivery test, or keep optional messaging disabled |
| 6. Pricing | Launch, Grow and Scale annual checkout and renewal totals, including failed renewal recovery | Confirm supplier costs, capacity, margins, monthly terms and all other products. Publish disabled entries where appropriate. |
| 7. Billing | Tax configuration must match the reviewed merchant rate. A missing or conflicting value blocks checkout. | Confirm seller details, applicable tax treatment and invoice wording. Keep unconfirmed values unset. |
| 8. Access | Owner enrollment, unique factors, assigned support access and revocation tests | Real owner enrollment, permissions review and recovery drill on the target |
| 9. Security | Dependency audit, scanner contracts and staged source plus both build outputs | Repeat with signatures under 72 hours old on the exact release and verify private scanner binding |
| 10. Infrastructure | Review and production builds, route checks and scheduler guards | Choose a host, verify bindings, DNS, TLS, callbacks, scheduling, monitoring and rollback |
| 11. Recovery | Synthetic encrypted restore and rejection of incomplete backups and wrong keys | Rehearse with a private target export and document recovery time |
| 12. Customer pilot | Local cart to activation, renewal, retry and duplicate handling, 100 simulated journeys | Device acceptance and an authorised isolated provider pilot, including a rollback |

## Configuration checks

Start with [sandbox preparation](Sandbox-Setup.md) for provider-by-provider checks with writes disabled. The full pilot below is a later step.

Both commands below are read-only. Neither sends a request nor records owner approval. Run them in separate protected environments. Never copy credentials into this repository, tickets or chat.

- `npm run check:sandbox` checks inputs for a combined PayU, ResellerClub and disposable WHM pilot. It expects matching sandbox modes, the HTTPS callback origin, test merchant credentials, test registrar registration and renewal settings, distinct nameservers, and three shared hosting plan mappings. Keep live credentials and external messaging out. See [PayU](PayU.md), [domains](ResellerClub.md) and [fulfilment](Fulfillment.md). This command does not start a provider pilot.
- `npm run check:launch` checks the proposed production configuration and enabled integrations. The owner’s Open action applies the same checks plus database, product, supplier, scheduler and review controls. Keep the actual launch switches off until separately authorised. Set the private tax rate in basis points only after confirmation and use the same value in Business. Do not assume a missing rate means zero.

Record dated non-secret references in the private owner workspace after validating the exact catalogue. The [30-item template](../handoff/11-LAUNCH-CHECKS.csv) is for private use. Keep its completed copy outside the public repository. Reviews must follow the latest publication, cannot be future dated and expire after 30 days, or 72 hours for malware evidence. Refer to the [business guide](Business-Launch.md) for the release procedure.
