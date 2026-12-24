# Client Dashboard

Live client access uses [v42 verified registration, recovery and billing profiles](Production-Foundation.md). Owner-issued codes below are specific to the private preview.

For service checklists, DNS, SSL and migration requests, see [Customer onboarding](Customer-Onboarding.md).

## Try the private preview

Open the sample account on a preview build or visit `/client-dashboard/?demo=1`. Use fictional details only. The sample account runs in the tab, independent of the site database. No activation, messages, live payments or DNS changes occur. For a fresh copy open a new browser session. The production build omits this fixture.

1. Review a pending order and compare the payment timeline with a completed order.
2. Open Invoices, choose a paid order and download the itemised HTML invoice. Use the browser print dialog for a PDF. Sample invoices carry a preview label.
3. Review [additional billing updates](Billing-Alerts.md) for hosting and domain invoices. Open Renewals, select the nearest domain, save a seven-day reminder and add the event to a calendar. Re-export after changing a date or alert. Calendar imports are snapshots.
4. Open Hosting, choose Change plan, enter a short note and save the sample request. Reopen the service to see its status.

## Operate the private preview

- Apply migrations in order through `drizzle/0014_service_setup.sql` before updating the Worker. The local SQLite adapter applies missing migrations at startup. Keep the database, API and login on the same HTTPS origin. The static export is only a preview.
- Use the v33 checkout environment. Preview, sandbox and live account access are separate. Use fictional .test addresses for preview orders. If configured, `CLIENT_CPANEL_ORIGIN` accepts a trusted HTTPS hostname and optional port 2083 without a path. This links to the provider's own sign-in for active hosting. Otherwise the cPanel guide remains available.
- Open the owner CRM, Orders, then an order and **Client access & services**. Verify control of the checkout email independently. The code grants access to every order under that email in this environment. Only issue codes for verified, individually controlled addresses. Deliver each code privately to the verified address. Never paste it into CRM notes. No automatic delivery occurs.
- Clients choose **Sign in → Client sign in → Use owner code**, enter the code and choose a 12–128 character password. Codes expire in 30 minutes, are single-use and are replaced on reissue. Resetting invalidates previous sessions. Revoke client access to invalidate credentials and sessions immediately. Client sessions expire after eight hours and use a dedicated HTTP-only cookie. A guest checkout ticket grants read-only access to its own order. An order reference and email alone cannot open this dashboard.
- Confirm a hosting hostname and renewal date only after provisioning. For domains, complete registration before confirming the renewal date. Dates use India time. For [managed hosting](Hosting-Access.md) the invoice shows the scheduled suspension date, current access status and eligible late payment options. The dashboard highlights upcoming and overdue renewals by default, with alerts configurable per service. Exporting a calendar file is optional. The [renewals guide](Renewals.md) covers opt-in email and WhatsApp reminders and one-time PayU payment.
- Check [automated fulfilment](Fulfillment.md) first. Review **Orders → Requests**. Handle remaining hosting, plan, renewal and nameserver changes with the provider after verifying authorisation and any applicable payment. Record the new date before completing a renewal. Complete or decline each request with a customer-facing response. Clients can refresh the service to see the result. Never include passwords or payment credentials.
- Invoice amounts come from the checkout snapshot in INR. Paid orders have receipts. Renewal invoices are also available before payment. Confirm the merchant identity, tax details and numbering requirements before using these order invoices for statutory billing. Clients explicitly approve each renewal payment. Payment checks use the configured v33 verification flow.

## Verification

Run `npm run build`, `npm test` and `python tests/static.py`. On an isolated local QA build run `/qa.html?clients` for dashboard journeys and `/qa.html?orderDesk` for owner orders. Confirm the production bundle has no sample account and that the dashboard is excluded from the sitemap. Retain the v33 backups and migration history for rollback.
