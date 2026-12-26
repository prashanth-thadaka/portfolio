# Provider sandbox and business preparation

For sandbox.veehoster.com, use the [dedicated Pages and cPanel walkthrough](Sandbox-Hostname.md). It supports encrypted dashboard entry without placing any test credentials in a local file. The private-file method below is optional.

## Safe starting point

Run `npm run sandbox:pilot` with the locked dependencies installed and Node 24. It builds the review Worker and runs isolated tests with synthetic identities, temporary databases and mocked providers. It creates no external accounts and uses no provider credentials. A passing run demonstrates local behavior only.

Use the combined `payu-domains` profile for the two available test accounts. It needs no WHM access. A production host is unnecessary for local validation. Keep email and WhatsApp disconnected.

## Private setup

Copy [the blank template](../sandbox.example.env) **outside the checkout** to a file readable only by the operator. Choose the matching profile, keep the shared safety settings and include only that provider's section. The template selects PayU and ResellerClub together. For a single provider, set the profile to the corresponding table entry and remove the other provider sections. Do not commit filled files, send credentials through chat or put them in browser code.

With a private environment file, run the following from the project root in a clean shell without inherited production variables. Replace the example path with your private path.

```sh
node --env-file=/private/path/veehoster.env tests/preflight.mjs --sandbox --prepare
```

If an isolated secret store already supplies these variables, use `npm run sandbox:prepare` instead. The checker reads settings and reports fixed labels. It makes **no network requests** and cannot verify whether an account exists, a key is valid or the target is disposable. An explicit scope such as `npm run sandbox:prepare -- payu` must match `VH_SANDBOX_SETUP`.

| Profile | Private inputs | What can be tested after separate setup |
|---|---|---|
| payu-domains | PAYU_TEST_KEY, PAYU_TEST_SALT, PAYU_PUBLIC_ORIGIN, RC_TEST_USER_ID, RC_TEST_API_KEY | Monthly or annual hosting checkout and separate domain availability checks. Use the template's sandbox modes and keep WHM disconnected. |
| payu | PAYU_MODE=sandbox, PAYU_TEST_KEY, PAYU_TEST_SALT, PAYU_PUBLIC_ORIGIN | PayU test checkout for one monthly or annual shared plan |
| domains | RC_MODE=sandbox, RC_TEST_USER_ID, RC_TEST_API_KEY | Availability against the test endpoint with illustrative rates. External checkout stays off. |
| whm | WHM_TEST_ORIGIN, WHM_TEST_USER, WHM_TEST_TOKEN, WHM_TEST_PLANS, WHM_TEST_DISPOSABLE=true | Validate three distinct plan mappings without calling WHM. External checkout stays off. |
| all | All three sections | Test hosting checkout and domain search separately. Registration, provisioning, renewals and scheduled follow-ups stay off. |

- **PayU** — Use [test credentials](https://docs.payu.in/docs/generate-test-merchant-key-and-salt). The origin must be a dedicated HTTPS test origin with no path or trailing slash. Browser returns use `/api/payu/return` and payment webhooks use `/api/payu/webhook`. The provider must be able to reach both. Keep all other test pages restricted. The owner-private review and the loopback HTTP development server are unsuitable for callbacks.
- **ResellerClub** — Use a demo reseller ID and test API key only. Check [API access](https://manage.tr.resellerclub.com/kb/answer/753) and whether the test host's outbound IP must be allowed. For later registration tests, supply two to five distinct test nameservers, eligible synthetic registrant details, target extensions and test pricing. Do not enable registration during preparation.
- **WHM** — Use HTTPS on port 2087 and a separate disposable test reseller account with a [limited API token](https://docs.cpanel.net/whm/development/manage-api-tokens-in-whm/). Set the three package names in Launch, Grow, Scale order. WHM writes can create actual accounts. Leave this profile unused if only a customer server is available. The disposable flag is an operator confirmation, not an automatic check of server ownership.

## Business decisions

The sandbox business draft keeps the trading name separate from the company name. Support is available 24 hours at info@veehoster.com. Support availability does not set an activation deadline or guaranteed response time.

| Shared hosting | Monthly INR | Annual INR |
|---|---:|---:|
| Launch | 199 | 1,990 |
| Grow | 399 | 3,990 |
| Scale | 799 | 7,990 |

Use the same term price for renewals in the offline rehearsal. The next monthly invoice falls within the existing 60-day window and remains unpaid until a separate payment is initiated. Multi-year prepayment, discounts, other products and combined registration are outside this first rehearsal. Test calculations use the preview tax placeholder. The merchant record keeps the tax decision unset. This profile cannot publish a catalogue or issue renewal invoices.

Confirm the legal invoice name, billing address, applicable tax treatment, response target and typical activation time privately before invoice sign-off. Separately review provider costs, storage, mailboxes, site counts, support costs, payment fees, referral terms, minimum margin, cancellation and refund rules. The full [launch checklist](Prelaunch.md) remains in effect.

## Boundaries

No deployment is performed by these commands. For any future connection, use a dedicated non-production Worker and empty isolated database. Keep the setup profile enabled and use only fictional test data. Never point a test profile at customer data. The full `check:sandbox` command is for a later authorised rehearsal with write permissions and a separate configuration. Do not enable write switches to pass it during setup. Live checkout and production deployment remain separate decisions.
