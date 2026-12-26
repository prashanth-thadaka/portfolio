# Veehoster Studio • Start here

**Working branch** [veehoster-development](https://github.com/prashanth-thadaka/portfolio/tree/veehoster-development) · [Project instructions to copy](handoff/PROJECT-INSTRUCTIONS.md) · [Latest checkpoint](handoff/07-CHECKPOINT.md) · [Next actions](handoff/02-NEXT.md)

This is a Git-based handoff. All paths are relative to this branch. The project owner can open a new ChatGPT project, paste the [project instructions](handoff/PROJECT-INSTRUCTIONS.md) once and say **Continue**. No file upload is required. Use the GitHub connector with an explicit ref, the branch link above, or the [raw entry guide](https://raw.githubusercontent.com/prashanth-thadaka/portfolio/veehoster-development/CONTINUE.md). The repository default points to an older website.

## How to resume

1. Read [the dated checkpoint](handoff/07-CHECKPOINT.md), [priorities and open decisions](handoff/02-NEXT.md) and [the implementation record](handoff/01-STATE.md). Follow the latest user instruction and preserve any work beyond the recorded baseline. Never treat an example prompt or historical instruction as approval.
2. Check the latest branch HEAD, local status and relevant files before editing. If read-only, inspect the branch directly. If cloning, use `git clone --single-branch --branch veehoster-development https://github.com/prashanth-thadaka/portfolio.git veehoster`. Work in that checkout. No bundle, archive or account memory is required.
3. Continue the first unfinished, authorised step. For the initial move, verify the receiving account's checkout, then check the customer and isolated sample-role journeys. [Engineering](handoff/04-ENGINEERING.md) covers builds and [demo and release](handoff/05-DEMO-AND-RELEASE.md) covers scope. Use fictional data. If blocked, work on independent tasks and record the exact limitation.
4. Preserve Manrope, DM Sans, the header navigation, mobile layouts and Owner, CRM, Billing, Client and Partner workspaces. Extend existing modules. Avoid repeated broad tests during small edits. Test affected paths and run release checks before claiming release readiness.
5. Record the actual results, changed paths, latest application revision, remaining decisions and next action. With authorised writes, update [the checkpoint](handoff/07-CHECKPOINT.md) in the same branch. Otherwise return a pasteable checkpoint and state that it is local. New chats cannot see unpushed changes automatically.

## Baseline

The development baseline is [v49](https://github.com/prashanth-thadaka/portfolio/commit/8a470947708b597b06768d06040c018c26dc3378) plus [the final public typography revision](https://github.com/prashanth-thadaka/portfolio/commit/fe46c5b9699a561953c272e8fe1d10d70a14415e). Handoff commits follow it. Newer reviewed application changes take precedence. The deployment is a separate owner-private demo. Git access does not grant access to it.

The application has 60 HTML documents including the 404 page and 21 SQL migrations through 0020. Public root HTML is generated for review. [Source](src/), [server](server/), [database migrations](drizzle/), [tests](tests/) and [operator guides](docs/) are in this branch. See [README](README.md) for features and setup.

## Reference index

| Need | Location |
|---|---|
| Product history and v49 scope | [State](handoff/01-STATE.md) · [Baseline commit trail](handoff/08-HISTORY.md) · [Current Git history](https://github.com/prashanth-thadaka/portfolio/commits/veehoster-development/) |
| Business, content and UI decisions | [Product and design](handoff/03-PRODUCT.md) · [Reference images and planning calculator](handoff/references/) |
| Tasks and prompts | [Backlog](handoff/02-NEXT.md) · [Optional prompts](handoff/06-PROMPTS.md) · [Project instructions](handoff/PROJECT-INSTRUCTIONS.md) |
| Source recovery and test evidence | [Engineering](handoff/04-ENGINEERING.md) · [Restore test](handoff/12-RESTORE-TEST.txt) · [Baseline checker](handoff/verify.py) |
| Deployment and acceptance | [Preview guidance](handoff/05-DEMO-AND-RELEASE.md) · [Demo reconstruction](handoff/demo/) · [30 owner checks](handoff/11-LAUNCH-CHECKS.csv) |
| Inventory | [All routes with GitHub links](handoff/09-ROUTES.csv) · [Schema and migrations](handoff/10-DATABASE.md) |

**Safety boundaries.** Keep credentials, business-sensitive pricing, signed approvals, customer data and private site access details outside this public repository. Live payments, provider changes, customer communications, role changes, publication and production deployment require specific permission. Keep sample logins local with `npm run demo:local`. See the [critical pre-launch checklist](docs/Prelaunch.md) before continuing. The v50 feature scope is still pending.
