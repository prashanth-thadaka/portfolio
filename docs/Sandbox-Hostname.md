# Sandbox setup for sandbox.veehoster.com

This guide prepares a new sandbox-only Cloudflare Pages project, its own D1 database and encrypted test credentials. It preserves the current nameservers, website, email and private demo. No deployment command runs as part of the build. No change to the main website's hosting account is needed.

**For the current preparation phase, stop after step 5.** The subdomain and provider callbacks stay inactive until a separate sandbox publication decision. Never use a project or database that already serves customers.

## 1. Create a separate account workspace

Sign up at [Cloudflare](https://dash.cloudflare.com/sign-up) or sign in to the intended Cloudflare account. Verify your account and enable two-factor authentication. You only need Workers & Pages and D1. Skip any invitation to transfer the domain or change its nameservers. Keep the cPanel Zone Editor closed for now.

## 2. Build on your computer without credentials

Use Git, Node.js 24 and a PowerShell terminal. The first two commands assume a new local folder. If you have a checkout, verify its branch and update it before building.

```powershell
git clone --single-branch --branch veehoster-development https://github.com/prashanth-thadaka/portfolio.git veehoster-sandbox
Set-Location veehoster-sandbox
npm.cmd ci
npm.cmd run sandbox:build
```

The command runs local tests and produces a folder named `build/sandbox-pages` containing only the guarded `_worker.js` script. It separately produces `build/sandbox-db.sql`. No credentials are required in the checkout. Never upload the repository, SQL file, environment files, normal review output or production build as the Pages site.

## 3. Create empty sandbox resources

Use [Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/pages/) to create an empty Direct Upload project with no Git auto-deployment. The following names are examples. Choose fresh names if taken, and use those names consistently. Confirm the correct Cloudflare account in the browser.

```powershell
npx.cmd wrangler@4 login
npx.cmd wrangler@4 whoami
npx.cmd wrangler@4 pages project create veehoster-sandbox --production-branch sandbox
npx.cmd wrangler@4 d1 create veehoster-sandbox-db
```

The Pages flag sets the default branch name on this new, isolated project. It does not publish code. Cloudflare calls its default environment **Production** even on a sandbox-only project. The public website must never be selected. Do not use a branch preview alias for the external DNS record.

Only if the preceding database creation succeeded for a **new, empty sandbox database**, initialise it once. If the name exists already or the active account is uncertain, stop and resolve that before executing SQL.

```powershell
npx.cmd wrangler@4 d1 execute veehoster-sandbox-db --remote --file=build/sandbox-db.sql
```

Go to **Workers & Pages → veehoster-sandbox → Settings → Bindings → Add → D1 database**. Set the variable name to **DB**, choose the new sandbox database and save. The schema contains a sandbox marker. A missing or unexpected marker blocks the app.

## 4. Locate the four provider values

| Provider | Where to look | Cloudflare secret name |
|---|---|---|
| PayU India | [Merchant Dashboard](https://onboarding.payu.in/app/account/signin) → **Test Mode → Developer → API Keys** → Key | PAYU_TEST_KEY |
| PayU India | Same test panel → **Salt v1** for hosted checkout | PAYU_TEST_SALT |
| ResellerClub | **Demo reseller account** → top-right profile icon → Manage Profile → Reseller ID | RC_TEST_USER_ID |
| ResellerClub | **Demo reseller account** → Settings → API → View API Key | RC_TEST_API_KEY |

Use the demo account for both registrar values. The test endpoint alone cannot make a live reseller credential safe. Do not regenerate a key or enter a dashboard password. Never copy a credential into Git, a chat message, screenshots or a shell command. The PayU merchant key appears in the test payment form by design. The salt and registrar API key stay server-side.

## 5. Add secrets without publishing

1. In [Cloudflare](https://dash.cloudflare.com/), select **Workers & Pages → veehoster-sandbox → Settings → Variables and Secrets → Add**. Check the project name before every change. Select its default environment.
2. Select **Secret** or **Encrypt**, enter the exact uppercase variable name and paste the corresponding value. Save it encrypted. Enter values without extra quotes or spaces. If the dashboard requires deploying to save, stop before deployment.
3. Repeat for the other three values. Use a password manager to generate a separate random 40-character alphanumeric password. Save it in the password manager, then add it as the fifth encrypted secret, **VH_SANDBOX_PASSWORD**. This is the outer test-site password for username **sandbox**. It is independent of the five local demo accounts and provider passwords.
4. Check that all five names are present as encrypted values and that the **DB** binding points to the new database. Clear the clipboard. Do not add plaintext values, custom production flags, messaging tokens or WHM credentials. The sandbox package fixes the HTTPS origin, provider test modes and disabled automation settings internally.

**Pause here.** Report only whether the project, DB binding and five secret names are ready. No credential, account identifier or screenshot is needed. If a menu requires a first deployment, leave it pending.

## 6. Later, after approval for sandbox publication

- Use a Direct Upload of **only** the generated sandbox-pages folder to this new sandbox-only Pages project. No production branch of the Veehoster website should be touched. The default pages.dev address is deliberately blocked by the script. Use its exact assigned hostname only as the DNS target.
- In the Pages project, open **Custom domains → Set up a custom domain** and enter `sandbox.veehoster.com` first. Then go to **cPanel → Zone Editor → Manage** for veehoster.com. If your provider manages DNS outside cPanel, use the authoritative DNS panel instead. Add one **CNAME**, with host **sandbox** and target **the exact assigned project hostname ending in .pages.dev**. Use the default TTL. Some panels expect the full host name. Check that the result reads sandbox.veehoster.com exactly once. Never include https, a path or a wildcard. Stop if any existing record conflicts. Do not change root, www, MX, TXT or nameserver records.
- Wait for the Pages domain to be active and HTTPS valid. Open [private status](https://sandbox.veehoster.com/_sandbox/status). The site must prompt for the sandbox login. A 404 on the default pages.dev host is intentional. A 503 on the sandbox host means settings, password or schema need attention. A successful status confirms configuration only. It does not validate provider authentication.
- Only after HTTPS works, use **PayU Test Mode → Developers → Webhooks → Create Webhook → Payments**. Use the Successful and Failed events, separately if needed, with `https://sandbox.veehoster.com/api/payu/webhook`. The checkout already sends `https://sandbox.veehoster.com/api/payu/return` for success and failure. Only POSTs on those exact paths bypass the browser prompt. The app still checks payment signatures and independently verifies status. Do not run test payments during setup.
- ResellerClub availability uses the test endpoint. If access is denied, check the demo account's outbound-IP requirements before proceeding. Do not whitelist the DNS target, a home IP or a broad IP range as a workaround. Confirm the actual server egress or plan a controlled fixed egress with the provider.
- Use synthetic .test addresses only. Leave all domain purchases, renewals, provisioning, external messages and scheduled actions disabled. [Provider preparation](Sandbox-Setup.md) covers the offline pilot.

## References

[Pages with external DNS](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Pages secret and database bindings](https://developers.cloudflare.com/pages/functions/bindings/) · [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [D1 commands](https://developers.cloudflare.com/d1/cli-commands/) · [PayU test credentials](https://docs.payu.in/docs/generate-test-merchant-key-and-salt) · [PayU webhooks](https://docs.payu.in/docs/create-a-new-webhook) · [ResellerClub authentication](https://manage.india.resellerclub.com/kb/answer/753)
