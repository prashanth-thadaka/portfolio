# Owner billing dashboard

Sign in with the owner account, open **Lead management CRM → Billing**, then select a record to open the existing order details. The CRM path is `/partners/dashboard/#crm`. **Refresh** updates both the order data and billing report. Lead creation filters do not narrow billing results.

## Read the figures

- **Gross collected** uses the time the payment was verified. Choose 7, 30 or 90 days to compare the period through now with the preceding full period of the same length. Days start at midnight in India. Amounts are summed in paise and displayed in INR. The comparison covers gross payments before fees or refunds. Use PayU settlement records for reconciliation.
- **Payments** shows the orders behind the total. Live and sandbox require a provider reference on the final paid attempt and a paid order. A failed attempt followed by a successful retry contributes once. Renewals are identified by the renewal invoice, so bundled purchases count once even when they generate multiple jobs.
- **Overdue** lists current unpaid or failed renewal invoices after the due date, oldest first. A change of service date or hostname removes the old invoice from this view. An open checkout or payment review stays out of the overdue balance.
- **Renewals** covers today and the next 29 days, independent of the payment period. Look for unbilled services and paid invoices awaiting an updated expiry. A dash means the invoice amount is unavailable.
- **Suspended** shows confirmed suspensions for the current hosting term. A customer can have paid and still be waiting for reactivation. **Check status** includes pending payments, access changes, reviews and past service dates awaiting billing or extension. Lists overlap, so avoid adding their counts.
- **Automation history** shows the latest recorded outcome per setup, registration, extension and invoice message, together with suspension and restoration milestones. It includes prior cycles. Use the order details to investigate a review. History reflects the records retained by the Worker and does not capture every provider request or intermediate state.

## Deployment and access

Deploy the matching browser assets and Worker together. The v39 schema through `0011_billing_alerts.sql` is sufficient. Both `crm-billing` and `crm-billing-history` require the existing CRM owner authorization. The server selects the same environment as the client dashboard. Preview and sandbox show test amounts only. A mismatched configuration makes the report unavailable.

Opening the report reads stored data only. It never issues invoices, charges a card, sends a message or changes hosting access. Existing [renewal](Renewals.md), [hosting access](Hosting-Access.md) and [notification](Billing-Alerts.md) settings still govern scheduled work. The static site and the client-only sample account cannot populate owner records.

## Local verification

Run `npm run build` followed by `npm test` for database and Worker tests. In a local QA build, `/qa.html?orderDesk` exercises the dashboard with isolated fixtures at 320, 768 and 1440 pixels.
