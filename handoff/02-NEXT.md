# 02 • Priorities, choices and acceptance

## First “Continue” in the receiving account

1. Read the entry guide and latest checkpoint. Read the development branch or verify a clean clone with `python3 handoff/verify.py` at the v49 handoff. Report the exact source revision, whether the remote has advanced and what is available locally. Never overwrite newer work.
2. Test the handoff in the receiving environment. Open the review build, check the homepage, category switches, industry-to-planner preselection and a private sample client journey. Where possible use a disposable review build and DB. Use the existing five-role test before changing anything. The source-account transfer test already covered backend session isolation. The next useful work is the receiving account’s browser and access verification.
3. Capture a small acceptance record for each tested role and screen. Check incorrect credentials, sign-out, direct route switching, back navigation and expiry. Use temporary synthetic identities locally and never save their values in this pack. If a real defect is observed, make a small reversible local fix and regression test it. Avoid redesign. Do not treat the move itself as permission to publish, grant roles or rotate remote secrets.
4. If GitHub or hosting access is unavailable, complete local checks first. Give the specific blocked operation and a fallback. Update the dated checkpoint. If browser acceptance is complete, proceed to the next unblocked item below. Ask only about decisions that genuinely affect work.

## Ranked backlog

| Priority | Next item | Completion evidence |
|---|---|---|
| P0 | Preserve the project before retiring the original account | Branch is readable, current HEAD is identified, the app files match the baseline or newer reviewed work, and the new chat recognises the milestone. |
| P0 | Decide how to keep demo access | Owner confirms retaining old private site or separately creating a new owner-private preview. Verify final audience and URL. No public access by default. |
| P0 | Reconnect GitHub when remote work is wanted | Correct owner, repository, branch and HEAD established. GitHub login and ChatGPT login are independent. |
| P0 | Rehearse five role experiences in isolation | Each role opens the intended sample view, expires and signs out. No access to real customer or staff records. |
| P0 | Resolve release evidence gaps | Fresh signature scan, browser/device validation, binding and provider sandbox checks, restore and reversal evidence. Keep checkout paused. |
| P1 | Approve real products and margins | Confirm supplier cost, capacity, taxes, payment charges, support, referral cost, first term, renewal price and minimum margin for every enabled product. |
| P1 | Finish operator configuration | Confirm seller data, owner and staff role assignments, MFA, private storage and monitoring, sender identities, policies, DNS, support targets and data retention. |
| P1 | Run an isolated end-to-end pilot | Demonstrate successful, failed, repeated, delayed and ambiguous provider events, cancellation, support, renewal, suspension and restoration with test records. No duplicate charges or provider operations. |
| P2 | Decide the next release | Present verified gaps, customer impact, effort and dependencies. No fixed v50 list or name has been approved. |
| Later | Hosting mix, schools rollout and design system | Use the example planning calculator after refreshing inputs. Validate economics on a small cohort before expansion. Revisit Storybook and the visual editor after website priorities. |

## Decisions the owner still needs to make

- **Demo credentials.** The last offer was to enable five separate demo IDs for Owner, CRM, Billing, Client and Partner. No acceptance was recorded. Prefer a local rehearsal first. Confirm the target private site before any hosted configuration. Do not confuse sample owner access with real admin access.
- **Hosting and deployment.** Preserve Worker and D1 for the current dynamic application. Confirm the production host, domain and DNS ownership before any move. Shared cPanel can host static exports, but copying PHP-free public files there does not run the Worker. WHM is also a fulfilment provider for customer hosting.
- **Provider choices.** Confirm ResellerClub product and term mappings, nameservers, balances, WHM plans and capacity, PayU merchant configuration and which automated writes should eventually be allowed. Earlier intent included manual WHM setup. Later automation exists behind gates. Keep manual review where the target scope is unclear.
- **Business approvals.** Confirm seller identity, address, tax treatment, invoice details, service limits, guarantees, cancellation, refunds, referral qualification, hold periods and payout terms with the owner. Marketing examples are provisional.
- **Communication.** Confirm approved mail sender, transactional versus promotional consent, quiet hours, unsubscribe route, WhatsApp templates, coverage and verified callback URLs. No outbound testing to customers.
- **Scale.** Validate the target of up to 100 websites and 10 applications. Compare static versus dynamic workloads, client ownership, support time, traffic, custom domains, backups, email and reseller terms. No hosting platform purchase or VPS supplier has been selected here.

## Optional v50 direction for discussion

A focused pilot would turn the evidence register into a practical acceptance report. Start with private role testing, a school customer journey and a hosting migration with recovery. Measure where users abandon or need help. Fix reproducible issues first. Present a ranked proposal to the owner before expanding scope. This is a recommendation from the handoff, not an agreed development release.
