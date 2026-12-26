# Automatic service fulfilment

For sandbox WHM, confirm that the server is disposable with `WHM_TEST_DISPOSABLE=true`. Leave this unset on any shared customer server. See [sandbox preparation](Sandbox-Setup.md).

## Try the private demo

Open `/client-dashboard/?demo=1`. Choose **Try domain registration**, approve the example contact and simulate success. Check the expiry and invoice. Choose **Try hosting renewal**, approve the one-time invoice, start checkout and simulate success. The existing hosting service advances by one year.

Choose **Try hosting setup → Simulate PayU success**. The sample order becomes paid and displays the cPanel username and next renewal. Then choose **Try domain renewal**, approve the sample invoice, try checkout and simulate success. Check the new expiry and the corresponding receipt. The interactive example uses session storage only. Start a fresh session to repeat it.

To test the actual queue locally, build with `npm run build` then run `SERVICE_AUTOMATION=preview npm run dev`. Use a fictional checkout with a supported hosting package and an existing domain, simulate payment, wait for the minute schedule and refresh the dashboard. The local preview simulates provider confirmation without network requests to WHM or the registrar. The private demo and the static export do not run live infrastructure jobs.

## Scope and prerequisites

1. Back up D1. Apply all migrations through `drizzle/0015_experience.sql` before updating the Worker. Use the existing minute schedule in `wrangler.example.toml`. Keep production and testing databases, secrets and endpoints separate.
2. Configure [PayU](PayU.md), the owner, confirmed pricing and [renewal billing](Renewals.md). Set `SERVICE_AUTOMATION` to the exact checkout channel only after testing the matching provider configuration. Supported values are `preview`, `sandbox` and `live`. Unset or `off` leaves new work with the owner. No historical charges are replayed. Changing the mode pauses processing for other channels.
3. **Sandbox WHM creates real accounts on the configured server.** Use a dedicated disposable test server, separate reseller account and test token. Never point the sandbox configuration at the production WHM. Verify that the Worker network can reach WHM over HTTPS on port 2087 and that the registrar allows the Worker egress address.
4. Store provider credentials as Worker secrets, never in browser code, logs or committed configuration. Limit provider privileges to the operations required. Verify against a controlled sandbox before allowing paid production orders. The included tests use mocked provider responses.

## WHM and cPanel

Configure the following variables using the `WHM_TEST_` prefix for sandbox or `WHM_LIVE_` for live.

| Suffix | Setting |
| --- | --- |
| `ORIGIN` | HTTPS WHM origin such as `https://panel.example.com:2087` with no path |
| `USER` | Reseller username, with create-account and account-summary privileges |
| `TOKEN` | Secret API token for that reseller |
| `PLANS` | JSON mapping catalogue keys to exact WHM package names, ordered by Launch, Grow, Scale |

Example mapping for a single category

```json
{"shared":["reseller_Launch","reseller_Grow","reseller_Scale"]}
```

Add the `wordpress` and `business` arrays for the corresponding categories. Reseller products, orders without a confirmed hosting domain and unrelated services remain manual. Configure `CLIENT_CPANEL_ORIGIN` for the client sign-in link. Check that cPanel password recovery works with the customer's contact email. The generated password is discarded immediately. If self-service recovery is unavailable, verify the customer and arrange access through your existing secure support process.

- For an existing domain, the customer opens the paid order and publishes the displayed TXT value at `_veehoster.<domain>`. The scheduled worker checks the exact record using Google Public DNS. No nameserver change is required. Remove the TXT record after activation.
- For a hosting bundle with a new domain, setup waits for a matching active registrar record. The registration can be automated or managed by the owner.
- The server selects the package from the paid cart, generates a username and random password and requests a non-reseller account without forced DNS replacement. It checks the account summary against the expected domain, username, package, contact email and reseller before marking hosting active. The next date is one calendar term from submission, clamped to the last day of the target month. Other paid services in a mixed order remain available for manual delivery.

## ResellerClub

Use the matching [registration configuration](ResellerClub.md). Set `RC_TEST_RENEW=true` for sandbox or `RC_LIVE_RENEW=true` for live. Live renewal also requires `RENEWALS_ENABLED=true`. Keep sufficient registrar balance for the approved one-year renewals. Customers approve and pay each invoice individually.

The worker checks the original order, customer binding, domain, active status and registry expiry against the service date in India time. It sends the current registry epoch with a one-year renewal and uses NoInvoice since Veehoster already invoiced the customer. It supplies no optional purchases. Expired dates, inconsistent records and flagged add-ons require owner review. The new expiry is recorded only after a matching active registration shows a one-year advance.

## New domain orders

1. Enable the matching registrar search, nameservers and registration permissions in [ResellerClub setup](ResellerClub.md). Leave automatic registration off until the reseller account, balance, retail prices, TLD requirements and egress allowlist are verified. Set `RC_TEST_AUTO_REGISTER=true` in sandbox or `RC_LIVE_AUTO_REGISTER=true` in production in addition to the corresponding `REGISTER` flag. Registration can spend reseller funds. Use only extensions and contacts approved for the same registrant, administrative, technical and billing roles.
2. Verify the client email before issuing [dashboard access](Client-Dashboard.md). The customer signs in, adds an available domain and reviews checkout. The server looks up an active customer under this reseller with the same username and email. It requires one active standard contact with that email. Guest orders, unmatched profiles and unchecked approvals stay with the owner. Create any missing customer and contact separately after verifying customer details.
3. Checkout displays the matching contact for approval. The server binds approval to the contact details, domain, term, retail rates, channel and nameservers. It stores a fingerprint and timestamp instead of copying the registrar address into the job. Keep authenticated provider URLs out of infrastructure logs. Review the privacy notice, registry terms, consent process and provider requirements before enabling real orders.
4. After PayU capture, the worker repeats the contact and availability checks, locks the domain and sends one registration with the chosen term, configured nameservers, `NoInvoice` and provider auto-renewal disabled. It accepts only an active order with matching customer, domain, reference and expected expiry. If the response is lost, it looks up the existing reference by domain. Bundled hosting waits for confirmation. Other items remain open for the owner.
5. If review is required, check PayU and the registrar before any manual action. For a submitted registration use **Verify existing order** and confirm the actual service date under **Client access & services**. If the domain is unavailable, agree on a replacement or refund with the customer. Never retry an ambiguous order as a new purchase.

## Hosting subscriptions

Keep `SERVICE_AUTOMATION` on the same channel as the original automated WHM setup. Live renewal payments require `RENEWALS_ENABLED=true`. Customers explicitly pay each invoice. No recurring card mandate is created.

After capture, the worker checks the original paid order, plan, invoice amount, billing cycle, hostname and paid-through date. A read-only WHM account summary must match the original provider, username, owner, domain, email and active package. Veehoster maintains the subscription date. The worker extends that date by one calendar month or year from the invoice due date, clamping to month end. It preserves the cPanel account and reminder preferences. It never creates another account. For [eligible overdue hosting](Hosting-Access.md), the worker can restore a verified Veehoster billing suspension and start a fresh term. Legacy accounts without a verified setup record, unrelated suspensions and changed mappings require owner review.

## Monitoring and recovery

Use **CRM → Orders → Setup** to inspect the current state. Webhooks and PayU browser returns only reconcile payment. The scheduled worker handles provider requests after a verified capture. A preview payment can only simulate actions. Use **Orders → Access** for [hosting suspension and reactivation](Hosting-Access.md).

- **Queued** waits for the next check, domain proof, registration or configuration. Taking over an order with **Start work** or **Put on hold** moves queued work to manual handling.
- **Checking** validates the prerequisites. **Verifying** means a write may already have happened. Credentials, response bodies and API errors are never copied into client-facing notes.
- The worker records its submission before calling the provider. After an interrupted write it performs read-only checks. No automatic resubmission occurs, even if the original request might never have reached the provider. Unresolved confirmations go to **Review** after 12 scheduled checks. Verify the provider account or registry and payment before performing any manual action. Never clear submission markers to force a retry.
- **Completed** records the service date, updates the client portal and completes the corresponding order when all its items are covered. A subsequent payment dispute requires owner reconciliation. Disputes do not trigger automatic suspension, deletion, cancellation or refund.

To pause, set `SERVICE_AUTOMATION=off`. Check in-flight operations directly with providers before changing credentials or restoring a backup. Reconcile pending jobs before re-enabling.

## Provider references

- [WHM account creation](https://api.docs.cpanel.net/specifications/whm.openapi/account-creation) and [API tokens](https://api.docs.cpanel.net/whm/tokens)
- [Customer lookup](https://manage.resellerclub.com/kb/answer/874), [contact search](https://manage.resellerclub.com/kb/answer/793), [registration](https://manage.resellerclub.com/kb/answer/752) and [order lookup](https://manage.resellerclub.com/kb/answer/763)
- [ResellerClub order details](https://manage.resellerclub.com/kb/answer/770) and [domain renewal](https://manage.resellerclub.com/kb/answer/746)
- [DNS over HTTPS](https://developers.google.com/speed/public-dns/docs/doh/)
