# Reproducing the owner-private v49 review

The [product repository at fe46c5b](https://github.com/prashanth-thadaka/portfolio/tree/fe46c5b9699a561953c272e8fe1d10d70a14415e) is sufficient for a local build. Run `npm ci` and `npm run build` with Node 24. Compare `dist/server/index.js` with [the review digest](worker.sha256). Then run `npm run dev`. Leave live integrations disabled.

For a separately authorised fresh private hosting preview only, start with a disposable application checkout at the above commit. Replace its drizzle folder with [fresh-drizzle](fresh-drizzle/) only in the separate preview copy. These 21 files split statements and omit unneeded legacy data backfills and updates for a new empty database. Never use them on existing data or replace the development migrations.

The [example manifest](hosting.example.json) requires a newly assigned private project identity. The [preview ignore file](gitignore.demo) allows that manifest in the separate hosting checkout. Bind an isolated database as DB. Preserve the hosting provider’s source workflow. No production credentials, live integrations, customer records or scheduled jobs belong in this preview.

For boundaries and testing see [demo and release guidance](../05-DEMO-AND-RELEASE.md). Nothing here transfers hosted access.
