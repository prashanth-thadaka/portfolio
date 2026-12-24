# Customer onboarding and service management

## Customer journey

Open **Client Dashboard → Setup**, **Continue setup** in Overview or **Setup guide** in a service. Returning from checkout with a matching paid order in the same browser opens that service after sign-in. Choose another service in **My services**. Each hosting plan and each domain registration has its own progress, even if the hostname is the same.

1. Review the payment, activation status and any outstanding ownership challenge. The dashboard reads these from existing payment and service records. Only active, paid services with a confirmed hostname and current renewal date allow changes. A hold or suspension blocks completion.
2. For a migration, expand **Set up your website → Website migration** before switching DNS. Take backups and preserve existing mail records. Check nameservers for a registered domain or the hosting address for a hosted website.
3. For hosting, check SSL in cPanel and test HTTPS in a browser. Choose WordPress, file upload or a migration. Test the live pages. Set up and test a mailbox, keep the current provider or skip email.
4. Review the site or domain and confirm completion. Reopen to revise. Confirmation only records progress. Customers perform installation, DNS edits, uploads, email configuration and launch separately or request assistance.
5. Open **Service details** for renewals, reminder settings and request history. Assistance links select the relevant request. The client reviews the details and confirms submission. Never include credentials or payment data. A second open request of the same type is blocked.

In the CRM, open **Orders → Client access & services** for the checklist count and next step. Use the existing request queue to review requests and record replies. Follow existing verification procedures before changing a service. An acknowledgement on a checklist does not grant staff access or authorise an external operation.

## Before deployment

Back up D1. Apply pending migrations through `drizzle/0014_service_setup.sql` before deploying the Worker. The migration adds a table keyed by order, service type and hostname. Stale changes require a refresh. The client must be signed in to the account for the order. A receipt link alone cannot load or update progress. Roll back the Worker first if needed and keep saved progress intact.

| Optional Worker setting | Use |
| --- | --- |
| `CLIENT_NAMESERVERS` | Two to five comma-separated nameservers. Defaults to the matching `RC_TEST_NAMESERVERS` or `RC_LIVE_NAMESERVERS` configuration. |
| `CLIENT_HOSTING_IPV4` | Expected root A record for hosting. Leave empty to compare nameservers. Set only when shared by all applicable clients. |
| `CLIENT_CPANEL_ORIGIN` | Trusted HTTPS cPanel login origin, optionally on port 2083. Clients authenticate directly with cPanel. |
| `CLIENT_SSL_CHECK=true` | Enables read-only certificate lookup for completed WHM provisioning jobs with matching provider, package, account, email, hostname and owner. Requires the configured reseller's account summary and cPanel SSL installed-hosts access. Leave off until tested on the target server. |

**Check now** sends the recorded hostname to Google and Cloudflare DNS in sandbox and live modes. Both answer sets must match the configured target. Disagreement indicates an update in progress. Proxies and third-party DNS may require manual review. A matching NS set alone does not establish that a website is reachable. The certificate check compares the exact hostname, dates and self-signed flag on the installed certificate. Always test HTTPS separately, especially behind a proxy or CDN.

Results show their check time. Unfinished checklists require fresh automated evidence after 24 hours. A recent DNS mismatch or invalid certificate blocks the corresponding manual confirmation. When checks are unavailable, customers can record an external verification. These entries are labelled separately. A completed checklist is a historical review. Run a new check after changes. No background polling, bulk messages or provisioning tasks are added.

## Verification

Run `npm run check:release` to test ownership, concurrent edits, activation, request handling, mocked DNS and WHM responses, and production packaging. Run the QA build with `node src/build.mjs qa` and `node server/package.mjs` and open `/qa.html?clients` on the local preview for the responsive journey. The private sample at `/client-dashboard/?demo=1` simulates checks and stores progress in that browser tab. The preview Worker records simulated results without calling providers. Test live settings on a controlled staging service before enabling them.
