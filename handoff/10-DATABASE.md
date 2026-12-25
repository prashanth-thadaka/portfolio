# 10 • Schema inventory

Fresh in-memory SQLite database from the tracked development branch. Filenames are migration order. Tables include SQLite metadata where present. This is schema information only. Use incremental migrations on existing data.

| Migration | Added tables | Other tables altered |
|---|---|---|
| 0000_partners.sql | attempts, events, leads, partners, sessions | — |
| 0001_inquiries.sql | inquiries | — |
| 0002_crm.sql | crm_manual, crm_sales | — |
| 0003_communications.sql | crm_email_templates, crm_messages, crm_suppression | — |
| 0004_domains.sql | domain_registrations | — |
| 0005_orders.sql | order_updates, payment_attempts, shop_orders | — |
| 0006_clients.sql | client_accounts, client_requests, client_services, client_sessions | — |
| 0007_renewals.sql | renewal_alerts, renewal_bills | client_services |
| 0008_fulfillment.sql | service_jobs | — |
| 0009_automation.sql | registration_jobs | domain_registrations |
| 0010_hosting_access.sql | hosting_access | — |
| 0011_billing_alerts.sql | billing_alerts | client_services |
| 0012_demo_sessions.sql | demo_sessions | — |
| 0013_foundation.sql | access_events, account_proofs, account_security, client_profiles, login_addresses, order_billing, staff_sessions, staff_steps | — |
| 0014_service_setup.sql | service_setup | — |
| 0015_experience.sql | client_factors, client_inbox, journey_counts, launch_reviews, operations_log, order_costs, ticket_posts | client_requests |
| 0016_business.sql | approved_stories, book_versions, business_documents, help_votes, launch_modes, ledger_entries, partner_clicks, provider_reads, referred_orders, refund_cases, release_checks, sqlite_sequence, status_events | — |
| 0017_operations.sql | private_files, project_events, publications, recovery_carts, sale_lines, service_backups, settlement_checks, supplier_quotes | client_requests |
| 0018_care.sql | managed_sites, migration_events, project_pages, shared_plans | project_events |
| 0019_release.sql | customer_documents, delivery_choices, policy_receipts, site_authority, team_grants | — |
| 0020_success.sql | campaign_clicks, campaign_sales, commission_cases, failure_log, journey_drafts, recovery_events, service_changes | crm_messages |

## Tables and column names

See the SQL itself for constraints, triggers, indexes and defaults.

- **access_events** — actor, action, reference, recorded
- **account_proofs** — purpose, recipient, proof, expires
- **account_security** — account, second_factor, locked
- **approved_stories** — id, channel, kind, title, body, proof, actor, recorded, visible
- **attempts** — bucket, counter, expires
- **billing_alerts** — bill, event, channel, recipient, permission, state, updated, stop_hash, provider_id
- **book_versions** — channel, sku, version, stage, payload, actor, recorded
- **business_documents** — number, lead, merchant, issued
- **campaign_clicks** — partner, channel, campaign, clicks
- **campaign_sales** — lead, campaign
- **client_accounts** — id, channel, email, salt, password_hash, code_hash, code_expiry, revision
- **client_factors** — account, sealed, recovery, enabled, issued
- **client_inbox** — account, muted, read_ids
- **client_profiles** — account, name, phone, company, address, city, region, postal, country, tax_id, revision, updated
- **client_requests** — id, lead, kind, action, details, due, created, state, response, closed, priority, assignee, version, rating, department
- **client_services** — lead, kind, hostname, renewal, notice, revision, email_at, whatsapp_at, verified_phone, billing_at
- **client_sessions** — token, account, revision, expires
- **commission_cases** — lead, question, answer, opened, resolved
- **crm_email_templates** — template, subject, body, updated
- **crm_manual** — id, name, email, service, brief, priority, consent_at, profile_version, edited
- **crm_messages** — id, lead, inquiry, referral, manual, revision, profile_version, channel, destination, recipient, template, subject, body, permission, mode, state, created, scheduled, updated, detail, provider_id, stop_hash, retries
- **crm_sales** — lead, revision, inquiry, referral, manual, stage, value, priority, due, task, action, note, reason, closed, created
- **crm_suppression** — recipient, stopped
- **customer_documents** — id, account, title, category, version, body, recorded, actor
- **delivery_choices** — account, start_hour, end_hour, mute_sales, updated
- **demo_sessions** — token, role, expires
- **domain_registrations** — lead, domain, years, price, renewal, channel, state, customer_hash, order_id, updated, submission_claim
- **events** — lead, revision, stage, quote, note, receipt, actor, created
- **failure_log** — id, area, recorded
- **help_votes** — article, helpful, improve
- **hosting_access** — bill, channel, suspend_on, marker, state, note, next_check, checks, suspend_sent, suspended, provider_time, restore_sent, restored, updated
- **inquiries** — id, name, email, service, priority, brief, consent_at, mode, status
- **journey_counts** — day, event, count
- **journey_drafts** — account, tool, payload, revision, expires
- **launch_modes** — channel, mode, actor, recorded
- **launch_reviews** — item, actor, recorded, evidence
- **leads** — id, partner, client, email, service, brief, submitted
- **ledger_entries** — number, channel, lead, kind, amount, reference, note, actor, recorded
- **login_addresses** — account, channel, address
- **managed_sites** — account, hostname, provider, project, status, ssl, php, used, capacity, cost, price, renewal, maintenance, revision, updated
- **migration_events** — lead, revision, stage, details, preview, slot, recorded, actor
- **operations_log** — area, ok, recorded, failures
- **order_billing** — lead, account, billing, prices, created, selection
- **order_costs** — lead, paise, updated
- **order_updates** — lead, revision, status, created
- **partner_clicks** — partner, clicks
- **partners** — id, name, email, password_hash, recovery_hash, created
- **payment_attempts** — txn, lead, attempt, state, provider_id, created, checked
- **policy_receipts** — lead, account, edition, summary, recorded
- **private_files** — id, scope, subject, label, media, content, actor, recorded
- **project_events** — lead, revision, stage, event, body, link, actor, recorded, deadline
- **project_pages** — lead, page, revision, body, actor, recorded
- **provider_reads** — channel, summary, recorded
- **publications** — channel, slug, title, summary, body, destination, published, revision, modified
- **recovery_carts** — account, selection, expires, reminder, saved
- **recovery_events** — id, lead, task, state, recorded
- **referred_orders** — lead, partner, buyer, commission, state, recorded, receipt
- **refund_cases** — lead, amount, reason, state, recorded
- **registration_jobs** — id, channel, proof, consent_at, state, note, updated, next_check, attempts, submitted, claim, completed_date
- **release_checks** — channel, item, actor, tested, proof
- **renewal_alerts** — bill, channel, recipient, permission, state, updated, stop_hash, provider_id
- **renewal_bills** — id, lead, kind, due, hostname, term, total, issued
- **sale_lines** — lead, sku, industry, net, cost, operations, commission, recurring, supplier
- **service_backups** — lead, stamp, label, recorded
- **service_changes** — request, effective, estimated, phase, updated, revision
- **service_jobs** — id, source, kind, host, channel, challenge, username, package, provider, previous, state, note, submitted, updated, next_check, attempts, receipt, completed_date
- **service_setup** — lead, kind, hostname, progress, revision, updated
- **sessions** — token, partner, expires
- **settlement_checks** — channel, reference, amount, recorded, kind, outcome, actor
- **shared_plans** — token, channel, selection, expires
- **shop_orders** — id, ticket_hash, fingerprint, channel, phone, cart, total, payment, fulfillment, revision, updated
- **site_authority** — account, hostname, provider, project, proof, verified, consent, checked, result
- **sqlite_sequence** — name, seq
- **staff_sessions** — token, binding
- **staff_steps** — partner, step
- **status_events** — id, channel, service, state, message, recorded, actor
- **supplier_quotes** — channel, supplier, sku, mapping, method, monthly, annual, renewal, balance, warning, checked, available, revision
- **team_grants** — id, account, address, role, proof, invited, expires, member, accepted, revoked
- **ticket_posts** — request, version, author, kind, body, attachment, created
