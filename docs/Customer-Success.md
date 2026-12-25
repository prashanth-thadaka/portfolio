# Veehoster v49 pilot guide

Use the [v48 setup and approval checklist](Release-Candidate.md) with a separate preview Worker, database and test accounts. The GitHub root supports static review only. Disable live integrations, communications and provider writes. Use fictional records. Preserve a verified encrypted backup before applying migrations in sequence through `drizzle/0020_success.sql`. This migration pauses an open checkout for renewed acceptance. Leave it paused for review.

## Customer journey

1. **Choose a plan.** Use the hosting advisor to check site count, workload, storage, mailboxes and budget. Try an insufficient budget and verify the recommendation explains the constraint.
2. **Compare costs.** Compare the three tiers, annual savings and renewal terms. Switch billing periods and check that the cart retains the selection.
3. **Resume work.** Sign in, save a planner, migration or domain draft and resume from a second device. Tool drafts expire after seven days. A stale revision should require a refresh. Use the private saved basket for checkout. Always recheck prices and availability.
4. **Validate an order.** Try an incompatible combination, an already purchased site and a retry of an unpaid order. Check both the main domain and additional sites.
5. **Complete setup.** Under Setup, follow the next action for each service. Check the timestamp and distinguish verified observations, manual tasks and simulations.
6. **Check capacity.** Review hosting usage including databases and mailboxes. Check the warning at 80% of an applicable quota. Investigate stale or missing readings with the provider.
7. **Review domain changes.** From service details, review the proposed nameservers or DNS record, host, value and TTL. Confirm the exact change before submitting it.
8. **Request recovery.** Select a recorded restore point and specify file or database scope. Verify that the point still exists with the provider before approving a restore.
9. **Review subscriptions.** Check plan, cycle and capacity changes. Same-family, same-term upgrades use a remaining-day list-price estimate with 30 or 365 days. Review other changes for renewal. Confirm the price and effective date before fulfilment.

Items 7–9 create review requests. The owner checks the proposal in Operations, records a decision and tracks accepted work through completion. These requests do not charge customers, change external records or run restores. Verify the actual outcome separately before marking work complete. Decline and request fresh confirmation if the scope changes.

## Business operations

10. **Check margins.** Review shared supplier costs, customer and site contribution, available capacity, migration estimates and annual run rate. Verify cost allocations before using forecasts for pricing.
11. **Review customer needs.** Look for incomplete setups, upcoming renewals, payment issues, recent support load and satisfaction trends. Review cancellations in Today. Use the existing CRM to plan any permitted follow-up.
12. **Track referrals.** Create a campaign link, check clicks and attributed orders, export a statement and raise a private question on a paid referral. Check the reply from both partner and owner accounts.
13. **Inspect integrations.** Under Operations, check configuration and evidence for PayU, ResellerClub, WHM, hosting inventory, email and WhatsApp. Configuration alone cannot establish live availability.
14. **Recover safely.** Simulate a supplier shortfall. Preserve payment, resolve the balance issue, check upstream status and use the guarded retry. Reconcile uncertain results manually. A confirmed email rate rejection allows one delayed attempt with renewed consent and delivery-window checks. Never replay an ambiguous delivery automatically.
15. **Check isolation and scanning.** Try another account's draft and an obsolete service proposal. Confirm both fail. Inspect sanitised recovery history. On a private scanner host with FreshClam configured, run `npm run security:update` and `npm run check:security:fresh` against the staged source. Keep the 72-hour signature limit in force.
16. **Repeat acceptance.** Run `npm run check:release` and `npm run check:backup`. The local concurrency check exercises 100 synthetic journeys with 300 reads. Follow the v48 browser steps, including signed-in journeys. Check all 60 pages at 320, 390, 768, 1024, 1440 and 1920 pixels. Check key flows with Chromium, Firefox and WebKit and repeat on branded Chrome, Edge and Safari before launch. Target at least 95 in each Lighthouse category on Home, Pricing and Website Planner.

## Release decision

Run `npm run check:rc` with fresh signatures. Verify private bindings, provider sandbox behaviour and approval evidence separately. Keep migrations and deployment separate from source review. To rehearse rollback, stop scheduled work, keep checkout closed, restore the pre-migration backup in isolation with the matching application version, verify counts and reconcile outstanding orders before resuming.
