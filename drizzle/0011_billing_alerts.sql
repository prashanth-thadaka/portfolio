-- Keep v35 reminder consent and delivery history separate from the additional notices.
ALTER TABLE client_services ADD COLUMN billing_at INTEGER;
--> statement-breakpoint
CREATE TABLE billing_alerts (
  bill TEXT NOT NULL REFERENCES renewal_bills(id),
  event TEXT NOT NULL CHECK(event IN ('Overdue payment','Suspension warning','Reactivation')),
  channel TEXT NOT NULL CHECK(channel IN ('Email','WhatsApp')),
  recipient TEXT NOT NULL,
  permission INTEGER NOT NULL,
  state TEXT NOT NULL,
  updated INTEGER NOT NULL,
  stop_hash TEXT UNIQUE,
  provider_id TEXT,
  PRIMARY KEY(bill,event,channel)
);
--> statement-breakpoint
CREATE INDEX billing_recipient ON billing_alerts(recipient,updated);
--> statement-breakpoint
CREATE INDEX billing_delivery ON billing_alerts(provider_id);
--> statement-breakpoint
CREATE VIEW invoice_alerts AS
  SELECT bill,'Renewal' event,channel,recipient,state,updated,stop_hash FROM renewal_alerts
  UNION ALL
  SELECT bill,event,channel,recipient,state,updated,stop_hash FROM billing_alerts;
