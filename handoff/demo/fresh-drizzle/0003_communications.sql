CREATE TABLE crm_messages (
  id TEXT PRIMARY KEY,
  lead TEXT NOT NULL,
  inquiry TEXT REFERENCES inquiries(id) ON DELETE CASCADE,
  referral TEXT REFERENCES leads(id) ON DELETE CASCADE,
  manual TEXT REFERENCES crm_manual(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  profile_version INTEGER NOT NULL,
  channel TEXT NOT NULL CHECK(channel IN ('Email','WhatsApp')),
  destination TEXT NOT NULL,
  recipient TEXT NOT NULL,
  template TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  permission TEXT NOT NULL,
  mode TEXT NOT NULL,
  state TEXT NOT NULL,
  created INTEGER NOT NULL,
  scheduled INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  provider_id TEXT,
  stop_hash TEXT,
  CHECK ((inquiry IS NOT NULL)+(referral IS NOT NULL)+(manual IS NOT NULL)=1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX crm_pending_lead ON crm_messages(lead) WHERE state IN ('Scheduled','Sending');
--> statement-breakpoint
CREATE UNIQUE INDEX crm_pending_recipient ON crm_messages(recipient) WHERE state IN ('Scheduled','Sending');
--> statement-breakpoint
CREATE INDEX crm_queue ON crm_messages(state,scheduled);
--> statement-breakpoint
CREATE INDEX crm_conversation ON crm_messages(lead,created);
--> statement-breakpoint
CREATE INDEX crm_provider ON crm_messages(provider_id);
--> statement-breakpoint
CREATE UNIQUE INDEX crm_unsubscribe ON crm_messages(stop_hash);
--> statement-breakpoint
CREATE TABLE crm_suppression (
  recipient TEXT PRIMARY KEY,
  stopped INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE crm_email_templates (
  template TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  updated INTEGER NOT NULL
);
