# Domain registration

See [automatic fulfilment](Fulfillment.md) for v37 paid checkout, contact verification, activation and recovery. The manual instructions below apply to enquiries, guests, ineligible contacts and orders handed over by the worker.

## Check the private preview

Use the home page or /domains/ to search for blue-oak.co.in. The default simulator never contacts ResellerClub. Search taken.in, unknown.net or premium.shop to try the other outcomes. These are fixtures, not registry data. Change the preferred name in the shortlist to check another result. Existing domains stay on the connection or transfer path.

Choose **Add domain to cart**, select one to three years and optionally choose hosting. A project can include one registration. The whole domain term is added to the first invoice. Each extra year uses the displayed renewal rate. Package discounts never apply to registration. The next package invoice excludes the prepaid domain. No automatic renewals are requested. Sales tax, setup and unpriced services require confirmation.

Changing the name or ownership removes the attached price. The hosting, planner and toolkit flows can pass a preferred name to the cart. Use **Check availability** and then add it explicitly. A seven-day save excludes the domain and registration quote. The static export supports manual enquiries only.

Submit a direct test enquiry with fictional details and a .test email. Open the cart lead in **Lead management**, expand **Domain registration**, confirm simulation and choose **Simulate registration**. The customer can check the public milestone using the reference and email. The simulation never reserves or registers a domain. Email and WhatsApp drafts do not create registration records.

## Set up a standalone Worker

1. Apply all D1 migrations through [0004_domains.sql](../drizzle/0004_domains.sql) before serving v32. The local SQLite harness migrates at startup. Build with `npm run build`. Keep the API and site on the same origin.
2. Provision an owner and verify their ID independently before setting `OWNER_PARTNER_ID`. A public visitor cannot run the registration action. The private hosted owner shortcut is restricted to simulation.
3. Use the host’s secret manager for credentials. Do not put keys in the repository, client bundle, source maps or chat. Allowlist the runtime’s outbound IP with ResellerClub. Verify stable egress before enabling the integration. Redact outbound URLs, request bodies and provider responses in any infrastructure logging. The availability endpoint uses credentials in its query string.
4. Start with a dedicated test account. Keep the sandbox and live databases, accounts and keys separate. Confirm connectivity, contact eligibility, currency, current registrar fees, DNS and returned order fields in the sandbox before enabling purchases.

| Setting | Sandbox | Live |
| --- | --- | --- |
| RC_MODE | sandbox | live |
| HUB_LIVE | false | true |
| Reseller ID | RC_TEST_USER_ID | RC_LIVE_USER_ID |
| API key | RC_TEST_API_KEY | RC_LIVE_API_KEY |
| Comma-separated DNS hostnames | RC_TEST_NAMESERVERS | RC_LIVE_NAMESERVERS |
| Explicit purchase switch | RC_TEST_REGISTER | RC_LIVE_REGISTER |
| Retail INR rates | Example prices | RC_PRICES_INR |

The default RC_MODE is preview. Keep purchase switches unset until ready. The exact string `true` enables a switch. Use two to five distinct nameserver hostnames. The local development server supports simulation and sandbox only. Production requires the standalone authenticated owner and live intake. HUB_LIVE also changes the existing guest enquiry flow.

RC_PRICES_INR is a JSON map of extensions without dots at the start. Each pair contains whole rupees for the first year and each additional year or renewal. For example, `{"in":[650,850],"com":[1100,1400]}` illustrates the format only. Supply your approved retail prices and verify the same additional-year rate applies at the registrar. Rates are maintained by the owner. The API checks availability, and does not synchronise wholesale pricing. Omitted or malformed rates require manual review. Supported standard ASCII endings are com, in, co.in, net, org, shop, store, tech, online and design. Premium names, early access, trademark claims, IDNs and special requirements need manual handling.

## Manual authorisation and reconciliation

The server validates the cart, rechecks the price and availability at enquiry, and records a request alongside the CRM lead. The owner must independently obtain the registrant’s approval, confirm payment in the linked checkout order or verify external payment for an enquiry, verify eligibility and confirm nameservers. Create or verify the ResellerClub customer and authorised contact in the provider panel. Use this flow only if the same contact may serve all four contact roles.

The owner enters both IDs and confirms the exact name and term. After a fresh check, the Worker claims the domain atomically and sends one registration POST. **NoInvoice executes the order using reseller funds.** The domain request itself does not collect payment. For a [checkout order](PayU.md), confirm the verified payment already on file before registration. Never collect payment a second time. Do not enable live registration on an untested deployment.

Only a matching domain, numeric order ID and successful action are reported as registered. A pending response, interrupted process or unclear outcome leaves a locked record. Check the provider panel by domain and order reference before taking action. Do not resubmit. Use **Verify existing order** in the CRM. If the initial response had no order ID, supply the existing ID from ResellerClub. The read-only check requires an active order with the same domain, order ID and customer. The Worker compares a stored hash of the customer reference and lead ID. It never forwards private provider details to the browser. If verification fails, escalate to the provider for manual reconciliation. Pending records do not poll automatically. The CRM prevents deletion of submitted provider records. Disable the registration switch to stop new orders. Existing provider orders are unaffected.

## Verification

Run `npm test` after building. The integration tests mock all outbound registrar calls and cover missing configuration, price manipulation, repeated submission, consent, owner access, provider payloads and ambiguous outcomes. In an isolated QA build with the default simulated backend, open `/qa.html?registration` to test search, pricing, cross-page persistence, package combination, edits and guest review across five viewport widths. The QA runner never requests a purchase.

Provider references include [authentication and network access](https://www.resellerclub.com/help/article/HTTP-API-Access-and-Authentication-Reference), [availability](https://manage.resellerclub.com/kb/node/764) [registration](https://manage.resellerclub.com/kb/answer/752) and [order details](https://manage.resellerclub.com/kb/answer/770).
