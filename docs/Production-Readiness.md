# Veehoster v44 release guide

## Purchase and service journeys

The public cart uses the existing package catalogue. Compare monthly and annual prices, websites or cPanel accounts, storage and mailboxes. The recommendation is the smallest tier in the chosen family that fits the requested capacity. Review workload requirements separately. Optional unpriced services use the enquiry workflow. Registration still requires a fresh availability check. A transfer submits a request for eligibility and cost review with consent. Do not collect a transfer code in a ticket.

Use **Save for 7 days** to save plan identifiers and billing cycle on the current device. Domain, contact and payment details are excluded. Billing edits stay in the current page during cart changes. A signed-in client can resume a matching unresolved order. The checkout separates billing entry from final review and consent. The amount, tax and renewal breakdown come from the Worker.

Payment results have dedicated views in the existing checkout at `#payment/paid`, `#payment/pending`, `#payment/failed` and `#payment/review`. Refresh rechecks the saved order or requests identification. URL fragments never establish payment. A failed payment can retry the original order under the existing attempt limit. Pending and review states require confirmation. Investigate the PayU record before making a manual change.

## Tickets and notifications

**Client Dashboard → Tickets** uses paid service requests. Choose a service, submit the request with consent, and open the resulting conversation to reply or attach a UTF-8 text log of up to 32 KiB. Logs appear as escaped text. Remove credentials, private data and payment details before sending. Customers can escalate a ticket, reopen a resolution and rate a closed case from 1 to 5.

**Owner, Admin or Support → Tickets** lists accessible requests. The owner and admins route work to Support IDs configured in `VH_STAFF`. An explicit assignment takes precedence over order grants. Internal notes stay in the staff conversation. Resolve renewal requests from Orders after verifying the updated renewal date. Review the access log after changes to staff roles. Production controls are absent from isolated role samples and the hosted preview identity.

**Inbox** shows the latest 200 matching events, including 20 recent security actions. Mark items read or unread and choose which types of dashboard updates to display. Security events stay visible. Existing email and WhatsApp reminder settings remain separate and opt-in. No marketing enrolment or new outgoing message job is created.

## Security and release steps

1. Back up production and rehearse restoration. Apply pending D1 migrations in order through `0015_experience.sql`. Keep preview and production separate. For rollback, return to the previous Worker before any schema rollback. Retain new tables and columns.
2. Follow [Production Foundation](Production-Foundation.md) and [Customer onboarding](Customer-Onboarding.md). Set `CLIENT_FACTOR_KEY` in the Worker secret store to 32 random bytes encoded as 64 lowercase hexadecimal characters. Use a different key in each environment. Back it up separately. Changing this key without migrating enrolled records prevents normal authenticator verification.
3. In **Profile**, confirm the password, enter the manual setup key into the authenticator and verify the six-digit code within ten minutes. Store the recovery key privately. The authenticator takes precedence over an email sign-in challenge. Password reset alone does not remove it. After a recovery sign-in, disable and re-enrol from that session before signing out. Other sessions cannot use that recovery grant. Changes invalidate previous sessions.
4. Set `VH_ANALYTICS=true` only after enabling the optional counts in your data policy. The customer must opt in through the cart. Browser privacy signals disable collection. Daily totals contain no domain, visitor ID or URL. Each stage is counted once per browser tab. Rates are directional estimates affected by consent, session changes and the reporting window. LCP, layout shifts and slow interaction samples are diagnostics, not a formal Core Web Vitals certification.
5. Run `npm run check:release`, `npm run check:backup` and `npm run check:launch`. The last command checks the intended production environment. Sample prices deliberately block live checkout. Confirm final prices, taxes, policies, sender delivery, permissions, scheduled processing and payment callbacks before launch. Never commit secrets or real customer records.
6. Use the existing QA build and local Worker to check `/qa.html?checkout`, `/qa.html?clients` and `/qa.html?orderDesk`. Run provider acceptance tests on controlled staging accounts separately. The local tests use simulations.

## Owner operations

**Operations** lists pending payments, unfulfilled orders, service or registration jobs requiring verification, scheduled processing health and recent request errors. The scheduled Worker retains its existing reconciliation and provider safety rules. Check external records and the order history before intervening. Never blindly repeat a registration, provisioning operation or charge.

Record provider costs in INR before tax. Gross profit uses only the latest 100 paid orders with recorded costs and a net billing snapshot. Missing costs are never treated as zero. The report excludes overhead, fees and other costs unless included in the recorded amount. Repeat buyers are grouped by original order email. Support metrics use tickets created within 30 days. First response uses the first team reply or the resolution time when no earlier reply exists.

The readiness checklist separates configuration indicators from operator acceptance. Record a short non-secret approval or test reference. Clear reviews after configuration changes. These indicators cannot establish provider availability, legal compliance or backup freshness. They never enable live operations.

## Encrypted exports and recovery

Run on a private backup host with Python 3.10+, the `cryptography` package and Wrangler configured for the intended database. Provide `VH_D1_DATABASE`, an absolute private `VH_BACKUP_DIR` outside the repository and `VH_BACKUP_KEY` through a protected runner. Generate a separate Fernet key with `Fernet.generate_key()` and store it in a secret manager with offline recovery. The key is different from `CLIENT_FACTOR_KEY`.

- Run `python3 tests/backup.py` for an isolated synthetic export, restore and wrong-key test.
- Run `python3 scripts/backup.py --remote` on the configured host. The script validates a trusted SQL export in disposable SQLite, checks schema, foreign keys and integrity, and saves an authenticated encrypted snapshot. It uses temporary storage and memory proportional to database size. Use a private encrypted volume with adequate space.
- Adapt `scripts/backup.cron` for daily exports. Monitor exit codes, off-site replication, retention and available space. Scheduling and retention are operator-controlled. The script never deletes earlier snapshots.
- Run `python3 scripts/backup.py --drill /private/path/snapshot.sql.enc` on a trusted isolated runner. This only restores into memory. Before launch, rehearse a separate D1 import to a fresh staging database, verify application workflows with external operations disabled, and document recovery and cutover. Never restore active sessions into a public test environment.
