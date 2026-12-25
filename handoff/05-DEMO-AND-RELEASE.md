# 05 • Private demo, operational evidence and launch controls

## Access and provenance

- The original v49 demo was published as an owner-only preview. Its address and hosting identifiers remain with the owner. Confirm access in the intended account before using it. An independent local build requires neither hosted access nor a previous ChatGPT account.
- On a local review build, `/client-dashboard/?demo=1` opens sample data. `/partners/dashboard/?demo=workspace` is a separate role login. This requires explicitly configured preview-only identities. No hosted logins were issued as part of the v49 deployment.
- The [application source](https://github.com/prashanth-thadaka/portfolio/tree/fe46c5b9699a561953c272e8fe1d10d70a14415e) is the full baseline. Read [demo reconstruction](demo/README.md) for the fresh schema and Worker checksum.
- Two independent permissions matter. ChatGPT hosting controls who can reach the private website. Veehoster application sessions control which fictional workspace or real account can be opened. Never grant a real staff role to resolve a demo access issue.

## Recreate an isolated demo only if requested

1. Use a separate clean copy of the intended source revision. For the exact v49 baseline, replace its drizzle directory with the 21 files from handoff/demo/fresh-drizzle only in the new, empty preview workspace. Preserve drizzle for canonical development. The demo splits SQL at statement boundaries and omits legacy data backfills, pauses and deletions that have no records to affect on a new DB. Never apply these demo files over a populated DB. See handoff/demo/README.md.
2. Use a new owner-private hosting project with a newly assigned ID, or use the original project only if the owner asks and access is confirmed. Use the host's supported source workflow. Bind an isolated D1 database as DB. No original project ID in the new manifest. No production database, cron scheduler, live provider keys or messaging credentials. For the demo, avoid inheriting live runtime flags.
3. Install lockfile dependencies, run `npm run build` for review and confirm `dist/server/index.js`. Install only the matching preview schema on the new database. Keep hosting metadata outside the development branch. Use the host's build and deployment process. Validate access mode before reporting the actual returned URL.
4. Test Home, Planner, pricing, existing-domain hosting, private enquiry, sample client orders, disabled live actions and role separation. Verify the private gate independently from application login. Do not infer a successful new deployment from an older URL.
5. If hosted demo logins are explicitly authorised, configure `VH_DEMO_USERS` as a private preview-only secret using the existing README “Dashboard review” format. Generate fresh unique passwords and salts privately. Use independent Owner, CRM, Billing, Client and Partner accounts. Never store plaintext credentials in the repository, code, screenshot, public demo page or checkpoint. Provide any credentials by an owner-approved private channel. Clear demo sessions when rotating according to the operating guide. Sign-out, token expiry and denial of real account access must hold.
6. For local verification after a review build, use `node server/package.mjs test` and `node --test --test-name-pattern="v41 private demo sessions" tests/referrals.mjs`. This test uses generated credentials and checks API separation. A browser walkthrough remains distinct.

## Evidence and limitations

| Evidence | Result and scope |
|---|---|
| Handoff recovery | Git history restored in a clean folder. Git fsck passed. HEAD matched GitHub, dependency versions reused from the clean demo install, review Worker matched the published build byte for byte. |
| Handoff tests | 130 application and 4 production-build checks, 36 domain cases, 20 industry profiles, 1,440 planner combinations and 3 scanner contract tests passed. |
| Static and load | 60 documents in each target, no reference issues. 100 simulated local journeys yielded 300 responses. The recovery run measured local p95 1,110 ms. This is an in-process test without live traffic. |
| Backup | Encrypted synthetic restore passed for 79 tables, including wrong-key rejection. This is not an export of a live database. |
| Prior visual QA after final typography | Chromium checked all 60 pages at 320, 390, 768, 1024, 1440 and 1920 pixels. 190 pricing states across 19 widths passed. Sampled header and dashboard text matched the pre-change baseline. |
| Earlier v49 browser results | Selected routes passed Chromium, Firefox and WebKit checks before the last typography commit. Branded Chrome, Edge and Safari and physical devices still need acceptance. |
| Earlier v49 Lighthouse | Home 98, Pricing 97 and Planner 98 for performance, each 100 for accessibility, best practices and SEO in the earlier local run. Recheck after typography and on the final delivery target. |
| Earlier dependency and malware scans | The reported audit found zero known vulnerabilities. ClamAV reported no infected files in 626 files, using signatures older than the allowed 72 hours. That run predates final changes and does not clear the release gate. The handoff verifier checks integrity only. |

## What must remain gated

The 30 owner checks in `11-LAUNCH-CHECKS.csv` are taken from the source, with no acceptance silently granted. Evidence must be current for the catalogue revision. Recheck malware evidence within 72 hours and other checks within 30 days. Confirm against server/business.mjs at the release date. Keep operator evidence non-sensitive.

- **Catalogue and financial approval.** Review seller details, tax treatment, costs, first and renewal rates, margins, handling of missing costs, 15 base plans including disabled products, commissions, refunds, policy editions and approval status. Keep unapproved checkout closed.
- **Identity and data.** Confirm owner mapping, staff scopes and MFA, test client registration and recovery, revoke sessions, exercise assigned support access, test team invitations and access loss. Enforce tenant boundaries, attachment scanning and deletion. Production excludes sample credentials.
- **Order and service reliability.** Test PayU verification, callback delays, duplicates and mismatches. Reconcile the authoritative payment record. Prove provider balance, nameservers, SKU and account mappings, WHM limits and recovery for partial fulfilment. Hold a paid order for supplier shortfall and resume only after a safe recheck. No duplicate payment, provisioning, renewal or suspension.
- **Customer controls.** Preserve sign-off, clear confirmation and effective dates for sensitive changes. Review DNS, nameservers, backups and restoration scope directly with a verified operator. An estimated prorated amount is not a charge. Record completion only after verifying actual results.
- **Messages.** Confirm channel permissions and distinction among sales, renewal and additional billing notices. Preserve opt-outs, suppression and quiet hours. Treat unconfirmed delivery as uncertain. Never automatically replay it. Test approved senders and templates only under separate authorisation.
- **Recovery and rollout.** Independently verify a private backup, rollback, host limits, error monitoring, support escalations, incident handling and provider callbacks. Maintain reconciliation for existing payments while pausing new checkout if needed. Require a separate owner decision for any production launch.

## Integration guide index

Use docs/PayU.md, ResellerClub.md, Fulfillment.md, Renewals.md, Hosting-Access.md, Billing-Alerts.md, Owner-Billing.md and Client-Dashboard.md for specific flows. Read Production-Foundation.md, Customer-Onboarding.md, Production-Readiness.md and Business-Launch.md for role, migration and release procedures. Read README.md for Resend and Meta WhatsApp. wrangler.example.toml is a template. Release-Candidate.md explains the eight private inventory connectors and monitoring. Do not copy live settings to a personal chat.
