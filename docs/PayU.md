# PayU India hosted checkout

Follow the [v42 production guide](Production-Foundation.md) before enabling payments. Only verified customers can check out in production. The sandbox and production builds require separate databases.

## Try the private preview

1. Open **Pricing**, add a package and choose **Proceed to checkout**. Optional domain registrations must have a matching simulator, sandbox or live quote. A cart containing any unpriced service stays on the guest enquiry path.
2. Review the one-time INR amount and renewal terms. Use a fictional name, ten digits and an email such as buyer@example.test. Choose **Start payment simulation**. The simulator never calls PayU or asks for a payment instrument.
3. Try **Simulate failure**, **Retry payment** and **Simulate success**. A retry keeps the order reference and creates a fresh transaction. The private preview labels test orders and excludes them from live totals.
4. Save the order summary. Use **Track an order** in the cart. The current tab can resume its latest order. The reference and matching email provide limited status on another device. Only the original checkout session can retry. Preserve the order reference before leaving the site.
5. In **Lead management → Orders**, search by order ID, transaction ID, PayU reference or customer. Review the payment history, start work, place it on hold or mark it completed. Complete the separate owner domain approval before finishing a registration order. Verified payments can trigger [configured hosting provisioning and registrar renewals](Fulfillment.md). New registrations still require owner approval.

## Environments

The hosted preview defaults to simulation. The static files alone cannot run checkout. Use the standalone HTTPS Worker and D1 for PayU. Apply all migrations through [0011_billing_alerts.sql](../drizzle/0011_billing_alerts.sql) before enabling the Worker. Local SQLite applies migrations automatically.

| Setting | Preview | PayU sandbox | Live |
| --- | --- | --- | --- |
| PAYU_MODE | preview or unset | sandbox | live |
| HUB_LIVE | false | false | true |
| Merchant key | None | PAYU_TEST_KEY | PAYU_LIVE_KEY |
| Salt | None | PAYU_TEST_SALT | PAYU_LIVE_SALT |
| PAYU_PUBLIC_ORIGIN | Unused | Sandbox shop origin | Live shop origin |
| PAYU_LIVE_ENABLED | Unset | Unset | true |
| RC_MODE for domain carts | preview | sandbox | live |

Keep each environment in a separate database with the relevant merchant account. Store credentials in the deployment secret manager. Never commit keys or salts. The merchant key is part of the PayU form. The salt always stays on the server. Set PAYU_PUBLIC_ORIGIN to the exact lowercase HTTPS origin without a trailing slash or path. It must match the incoming request origin. Keep the Worker, storefront and callbacks on the same host. Use an independently verified OWNER_PARTNER_ID. The private hosted owner shortcut cannot manage non-preview payments.

1. Build with `npm run build`. Run `npm test` and `python tests/static.py`. Keep the existing scheduled Worker trigger for reconciliation. The local development server does not enable live payments.
2. In a public HTTPS **sandbox** deployment, configure PayU for classic hosted checkout. Select successful and failed payment webhooks at `/api/payu/webhook`. Both browser return fields use `/api/payu/return`. The callbacks must accept form-encoded POSTs without a sales login. Prevent proxies from caching callbacks or logging their bodies. The merchant must permit the correct return origin. Do not point PayU at an owner-private login wall.
3. Test the sandbox with test data only. Confirm accepted and declined payments, abandonment, repeated callbacks and server verification against the PayU dashboard. Verify that a successful return cannot mark an unpaid order paid. Verify customer tracking and CRM fulfilment. Confirm the web server permits checkout form posts to the PayU environment.
4. Before enabling live payments, review package rates, tax-inclusive first-invoice totals, setup fees, renewal terms, service eligibility, refunds, policies, access and support arrangements. Publish the approved catalogue in `src/pricing.mjs` and set `examplePricing` to false. Rebuild. Live orders reject example pricing and preview codes. Approve the [ResellerClub configuration](ResellerClub.md) independently for domain carts. Validate real hosting and DNS settings. Keep quote-only fees outside this flow.
5. Switch to the live environment and enable PAYU_LIVE_ENABLED only after sandbox sign-off. To stop new payments, set PAYU_LIVE_ENABLED to false and retain the same PayU mode, origin and credentials for existing callbacks and reconciliation. HUB_LIVE also affects existing enquiry intake.

## Operational behaviour

- Each order stores a server-calculated first invoice in paise with its item snapshot, billing cycle, buyer contact, approval time, CRM record and optional domain request. The domain term is prepaid. Future package invoices and domain renewals require separate action. No payment mandates are created.
- An opaque per-checkout token stays in the current tab. Its hash links repeated requests to one order. Payment credentials are entered only on PayU. The application does not store raw payment responses or card data.
- The server generates the SHA-512 payment request and validates the return hash. It calls PayU Verify Payment independently. A matching successful capture is required. Auth-only, missing or unavailable confirmations remain pending. Mismatches and late captures on previous attempts block fulfilment for review.
- The Worker schedule checks up to five pending attempts per invocation, from two minutes after creation through 24 hours, with ten minutes between scheduled checks. The owner can also use **Verify with PayU** on failed or pending orders. No check initiates another charge.
- Only a confirmed failure allows a retry, with up to four attempts per order. Never request a new payment for a pending or disputed charge. For **Review**, compare the merchant transaction ID, order reference, amount and PayU ID against the provider dashboard. Investigate with PayU before any manual correction. Refunds, settlement and chargebacks are handled separately through the merchant account. There is no manual paid override.
- A paid order moves to **Ready**. Owner actions and payment attempts are retained. An order is protected against CRM deletion. Check [automatic fulfilment](Fulfillment.md) before taking over an order. A payment does not reserve a name and a domain availability check can change before registration. Hold the order and agree on an alternative or refund if fulfilment becomes impossible.

## Test coverage

The Worker tests mock outbound requests. Run isolated browser checks on a local QA build using `/qa.html?checkout` for the simulation and `/qa.html?orderDesk` for the owner interface fixture. Neither page ships in the release. Run cart tests separately because they share site storage.

PayU documentation covers [hosted checkout](https://docs.payu.in/docs/payu-hosted-checkout-build-integration), [Verify Payment](https://docs.payu.in/reference/verify_payment_api) and the [go-live checklist](https://docs.payu.in/docs/payu-hosted-checkout-go-live-checklist).
