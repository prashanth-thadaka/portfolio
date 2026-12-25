CREATE TABLE crm_manual (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  service TEXT NOT NULL,
  brief TEXT NOT NULL,
  priority TEXT NOT NULL,
  consent_at INTEGER NOT NULL,
  profile_version INTEGER NOT NULL DEFAULT 0,
  edited INTEGER,
  UNIQUE(email,service)
);
--> statement-breakpoint
CREATE TABLE crm_sales (
  lead TEXT NOT NULL,
  revision INTEGER NOT NULL,
  inquiry TEXT REFERENCES inquiries(id) ON DELETE CASCADE,
  referral TEXT REFERENCES leads(id) ON DELETE CASCADE,
  manual TEXT REFERENCES crm_manual(id) ON DELETE CASCADE,
  stage TEXT NOT NULL,
  value INTEGER NOT NULL,
  priority TEXT NOT NULL,
  due TEXT NOT NULL,
  task TEXT NOT NULL,
  action TEXT NOT NULL,
  note TEXT NOT NULL,
  reason TEXT NOT NULL,
  closed INTEGER,
  created INTEGER NOT NULL,
  PRIMARY KEY(lead,revision),
  CHECK ((inquiry IS NOT NULL)+(referral IS NOT NULL)+(manual IS NOT NULL)=1)
);
