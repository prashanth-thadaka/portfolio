-- A renewal is a separate paid order, never a second setup.
DROP INDEX one_host_setup;
--> statement-breakpoint
CREATE UNIQUE INDEX one_host_setup ON service_jobs(channel,host)
  WHERE kind='hosting' AND submitted IS NOT NULL AND id=source;
--> statement-breakpoint
-- Registration and hosting can both belong to one cart.
ALTER TABLE domain_registrations ADD COLUMN submission_claim TEXT;
--> statement-breakpoint
CREATE TABLE registration_jobs (
  id TEXT PRIMARY KEY REFERENCES shop_orders(id),
  channel TEXT NOT NULL,
  proof TEXT NOT NULL,
  consent_at INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'Awaiting payment',
  note TEXT NOT NULL DEFAULT '',
  updated INTEGER NOT NULL,
  next_check INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  submitted INTEGER,
  claim TEXT,
  completed_date TEXT
);
--> statement-breakpoint
CREATE INDEX registration_queue ON registration_jobs(channel,state,next_check);
