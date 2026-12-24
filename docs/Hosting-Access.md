# Hosting suspension and reactivation

v38 manages access to individually provisioned WHM accounts for overdue hosting renewal invoices. A suspension affects the entire cPanel account, including any additional sites on that account. Do not enable it for accounts shared by unrelated clients. Domain registrations, domain renewals and other products are excluded. No account is deleted. Payments remain customer-initiated.

## Enable in stages

1. Back up D1 and apply migrations through [0011_billing_alerts.sql](../drizzle/0011_billing_alerts.sql) before deploying the Worker. Keep the one-minute schedule. Configure [PayU](PayU.md), [WHM setup](Fulfillment.md) and [renewals](Renewals.md) first.
2. Validate your billing terms, grace period, notices, payment recovery and support process with the owner. The client dashboard shows the planned date. Existing reminder preferences still apply. Access automation alone sends no messages. Configure [billing updates](Billing-Alerts.md) separately for customers who opt in.
3. Use a dedicated test reseller, server and disposable accounts. **WHM sandbox writes affect the configured server.** Grant only the required operations. Verify account lookup, reading suspended accounts, suspending and unsuspending with your reseller token. Keep the token in Worker secrets. Make sure WHM preserves the exact reason, reports the owner, lock flag and Unix suspension time and supports reactivation by this reseller.
4. In staging match `HOSTING_ACCESS=sandbox` to `SERVICE_AUTOMATION=sandbox` and `PAYU_MODE=sandbox`. For local simulation use `npm run build` then `SERVICE_AUTOMATION=preview HOSTING_ACCESS=preview npm run dev`. In the review dashboard, `?demo=1` uses fictional browser data and has no provider connection.
5. After testing the full cycle, use `HOSTING_ACCESS=live` only with the live service, payment and renewal gates enabled, approved pricing, and the correct live WHM server. The supplied configuration is off. The static export does not run scheduled jobs.

| Setting | Effect |
| --- | --- |
| `HOSTING_ACCESS` | `off`, `preview`, `sandbox` or `live`. Only the matching channel runs. |
| `HOSTING_GRACE_DAYS` | Whole days from 0 to 27, default 7. Invalid values prevent new enrolments. |
| `HOSTING_RESTORE_ONLY` | Set to `true` to pause new enrolments and suspension writes while retaining confirmation checks and paid reactivation. |

Only newly issued hosting bills tied to a completed automated setup receive a policy. The date is fixed at issue. With seven full grace days an invoice due 31 January is payable throughout 7 February and eligible for suspension from 8 February at 00:00 India time. Zero starts eligibility the day after the due date. Scheduled processing may take longer. Changes to the grace period affect future invoices only.

## Access checks

- Before suspension the original order must still be paid and completed, the client account activated and the service date and hostname unchanged. Pending or disputed payments, lost leads, waived invoices and superseded services cannot trigger suspension. A failed checkout must still have a matching automatic renewal job. The worker checks the provider, account username, reseller, domain, package, email and active status. A final conditional database update checks the unpaid invoice again before submitting one WHM request.
- A customer can pay from **Hosting** or **Renewals**. During grace the next term extends the existing due date. If an entire term has elapsed without a confirmed suspension, request owner review. For an automatically suspended account a fresh term starts on the day restoration is confirmed. Month-end dates are clamped to the next valid date.
- A verified PayU capture for the exact renewal invoice is required. Redirects and browser-supplied outcomes cannot authorize a live restoration. The worker checks the original account and verifies the WHM suspension reason against the unique billing marker, the recorded suspension time and the unlocked status. An unrelated, changed or locked suspension stays with the owner. The service date is advanced only after WHM confirms the account is active.
- Separate claims for suspension and restoration prevent duplicate writes. If the provider response is lost, the worker checks status without resending the operation. A capture arriving during suspension is handled after the suspension is confirmed. External WHM operations and database changes cannot be made atomic together. Avoid concurrent manual edits while a transition is in progress.

## Owner controls and recovery

Open **CRM → Orders → Access** for suspended, transitioning or review cases. For a scheduled invoice open the original order under **Client access & services** and choose **Waive suspension for this invoice** before the worker claims it. The waiver is specific to one invoice and does not forgive its balance.

Use restore-only mode during maintenance. Existing scheduled bills may become immediately eligible when it ends, so check their dates and waive any exceptions before resuming. Setting `HOSTING_ACCESS=off` pauses both directions, including reactivation. Reconcile outstanding accounts before turning it off or switching server credentials.

For **Review**, unresolved payment attempts or a prolonged transition, match the original order and invoice to PayU and WHM. Check for a separate provider restriction and consult the account owner. Do not remove a security or administrative hold, repeat an uncertain write, delete a claim or ask for another payment while the charge is unresolved. The `hosting_access` row retains the billing reference, scheduled date, attempt times, confirmation times and latest status. Treat its marker as internal. Verify any manual recovery independently before updating service dates.

## Checks

Run `npm run build` and `npm test`. The integration tests use mocked providers. In a disposable sandbox exercise the grace boundary, an outstanding PayU transaction, a failed retry, a completed payment, a changed WHM hold and a missing provider response. Verify the resulting account, invoice, renewal date and order history before enabling live access automation.

WHM API references cover [suspension](https://api.docs.cpanel.net/specifications/whm.openapi/suspensions/accounts-suspendacct), [suspension records](https://api.docs.cpanel.net/specifications/whm.openapi/suspensions/accounts-listsuspended) and [reactivation](https://api.docs.cpanel.net/specifications/whm.openapi/suspensions/accounts-unsuspendacct).
