# Hosting and domain renewals

## Review v35

Open `/client-dashboard/?demo=1&renewals=1` on the private preview. Choose the nearest domain. Download the invoice, select Email and WhatsApp and save a seven-day reminder. The browser simulates both reminders if the service falls inside the chosen window. Approve the sample amount, try PayU checkout, simulate a failure and then a successful retry. Check Payments, Invoices and Orders. The demo is isolated in session storage and makes no provider calls. Open a fresh session to reset it.

## Service and billing rules

- Apply migrations in order through `drizzle/0011_billing_alerts.sql` before switching the Worker. Keep a database backup and retain the invoice and payment history across rollbacks.
- In the owner CRM open the original paid order. Under **Client access & services** confirm the actual hostname and renewal date after provisioning or registration. Verify ownership of the checkout mobile number separately before selecting the WhatsApp verification box. Only Indian mobile numbers with country code +91 are supported. No box authorises outbound messages on a customer's behalf.
- The scheduled handler and authenticated dashboard issue one invoice for each service and confirmed due date within the next 60 days, including today in India time. Hosting uses its current plan rate for the original billing interval without first-order discounts. A domain uses the configured one-year renewal price for its suffix. The total is stored in paise and frozen on issue. Review plan changes, incorrect dates, rate changes and any missing or disputed invoices with the owner before payment.
- The **Renewals** tab lists dates and amounts. The **Invoices** tab shows open renewal invoices and paid receipts. Guest tickets cannot view or pay renewals. For [eligible hosting invoices](Hosting-Access.md), the client can pay after the due date. Other expired invoices require owner review. Confirm supplier details, invoice numbering and tax treatment separately before using the downloaded summaries for statutory billing.
- Each payment requires explicit confirmation. A new R- order appears in the owner queue with a reference to the original order in its brief. PayU uses the existing signed checkout, callback verification and server reconciliation. Refresh pending payments without creating another transaction. Retry only after a confirmed failure, up to four attempts. Investigate Review and unresolved Pending statuses with the provider before taking further payment.
- For automated hosting and domain renewals, check [the fulfilment queue](Fulfillment.md) before any manual action. For manually managed services only, provision the extension after verified payment. On the original service enter the new confirmed date, preserving the hostname. Then mark the renewal order complete. Payment alone never changes the date, charges a subscription or modifies DNS. A pending or disputed renewal locks date changes until reconciled.

## Reminder delivery

See [Billing alerts](Billing-Alerts.md) for the separate opt-in, templates and scheduling rules for overdue invoices, suspension warnings and reactivation confirmations. The following rules cover the original pre-due reminder.

1. Clients enable each channel themselves under **Renewals**. The default is dashboard-only. Options are off, 1, 7, 14, 30 and 60 days. Selecting Off clears both outbound choices. Preferences persist across cycles for the same service. Revoking account access clears them.
2. The existing minute schedule runs in the standalone Worker. Its delivery window is 09:00–17:59 India time. It sends at most one reminder per service, invoice and selected channel within the window before or on the due date. Another invoice for the same recipient and channel within 24 hours is deferred and rechecked hourly until the due date. Customers with a shorter window might see only the dashboard notice.
3. No reminder goes out for a pending, disputed or paid renewal. The job checks service dates, active accounts, consent and global opt-outs. The **Unsubscribe** link and signed WhatsApp STOP events share CRM suppression. The dashboard and original CRM service display current invoice delivery states. Accepted means the provider acknowledged the submission. Check provider logs for Unknown or Failed results. There is no automatic resend after an uncertain response.
4. Preview and sandbox use simulated alerts. Only the scheduled handler can submit live reminders. The static build alone cannot run schedules, sign in clients or accept payments.

## Live configuration

Start with preview mode. Configure the owner, approved pricing, live registrar rates, D1 and PayU as described in [PayU](PayU.md) and [ResellerClub](ResellerClub.md). Test callbacks on a separate HTTPS sandbox origin. Live checkout requires approved non-example pricing. Keep all credentials in the host secret store.

- Enable `RENEWALS_ENABLED=true` only after configuring live checkout. For delivery the Worker also requires `HUB_LIVE=true`, `PAYU_MODE=live`, `PAYU_LIVE_ENABLED=true`, `MESSAGING_MODE=live` and `FOLLOWUP_ORIGIN` matching `PAYU_PUBLIC_ORIGIN`. Do not include a trailing slash.
- Email uses the existing verified `FOLLOWUP_FROM` and `RESEND_API_KEY`. Keep the unsubscribe route reachable. The email contains a dashboard link with no login or payment credentials.
- WhatsApp uses the existing Cloud API credentials and signed events route documented in the README. Register and approve the English (US) utility template `veehoster_renewal_v1`. Configure `WA_TEMPLATES_APPROVED=true` and `WA_RENEWAL_APPROVED=true` only after approval. The body takes five ordered parameters for service type, hostname, due date, invoice ID and INR amount. Include a static button to your HTTPS dashboard at `/client-dashboard/?renewals=1`.

Suggested template copy

> Your Veehoster {{1}} service for {{2}} is due on {{3}}. Invoice {{4}} totals {{5}}. Open your Client Dashboard to review and pay. No automatic charge. Reply STOP to opt out.

Run `npm run build`, `npm test` and `python tests/static.py`. In an isolated QA build visit `/qa.html?clients`. Review the provider logs and one approved end-to-end sandbox payment before launch. No live credentials, contact data or real provider transactions are needed for the automated tests.
