import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
export function database(file = ':memory:') {
  const db = new DatabaseSync(file)
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='partners'").get())
    db.exec(fs.readFileSync('drizzle/0000_partners.sql', 'utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='inquiries'").get())
    db.exec(fs.readFileSync('drizzle/0001_inquiries.sql', 'utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='crm_manual'").get())
    db.exec(fs.readFileSync('drizzle/0002_crm.sql', 'utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='crm_messages'").get())
    db.exec(fs.readFileSync('drizzle/0003_communications.sql', 'utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='domain_registrations'").get())
    db.exec(fs.readFileSync('drizzle/0004_domains.sql', 'utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='shop_orders'").get())
    db.exec(fs.readFileSync('drizzle/0005_orders.sql', 'utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='client_accounts'").get())
    db.exec(fs.readFileSync('drizzle/0006_clients.sql', 'utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='renewal_bills'").get())
    db.exec(fs.readFileSync('drizzle/0007_renewals.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='service_jobs'").get())
    db.exec(fs.readFileSync('drizzle/0008_fulfillment.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='registration_jobs'").get())
    db.exec(fs.readFileSync('drizzle/0009_automation.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='hosting_access'").get())
    db.exec(fs.readFileSync('drizzle/0010_hosting_access.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='billing_alerts'").get())
    db.exec(fs.readFileSync('drizzle/0011_billing_alerts.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='demo_sessions'").get())
    db.exec(fs.readFileSync('drizzle/0012_demo_sessions.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='client_profiles'").get())
    db.exec(fs.readFileSync('drizzle/0013_foundation.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='service_setup'").get())
    db.exec(fs.readFileSync('drizzle/0014_service_setup.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='ticket_posts'").get())
    db.exec(fs.readFileSync('drizzle/0015_experience.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='book_versions'").get())
    db.exec(fs.readFileSync('drizzle/0016_business.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='project_events'").get())
    db.exec(fs.readFileSync('drizzle/0017_operations.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='shared_plans'").get())
    db.exec(fs.readFileSync('drizzle/0018_care.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='team_grants'").get())
    db.exec(fs.readFileSync('drizzle/0019_release.sql','utf8'))
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='journey_drafts'").get())
    db.exec(fs.readFileSync('drizzle/0020_success.sql','utf8'))
  return {
    prepare(sql) {
      const statement = db.prepare(sql)
      return {
        bind(...args) {
          return {
            first: () => statement.get(...args),
            run: () => ({ meta: statement.run(...args) }),
            all: () => ({ results: statement.all(...args) }),
          }
        },
      }
    },
    batch(items) {
      db.exec('BEGIN')
      try {
        const out = items.map((i) => i.run())
        db.exec('COMMIT')
        return out
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      }
    },
  }
}
