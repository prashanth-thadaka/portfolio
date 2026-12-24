ALTER TABLE client_services ADD COLUMN email_at INTEGER;
--> statement-breakpoint
ALTER TABLE client_services ADD COLUMN whatsapp_at INTEGER;
--> statement-breakpoint
ALTER TABLE client_services ADD COLUMN verified_phone TEXT;
--> statement-breakpoint
CREATE TABLE renewal_bills (
  id TEXT PRIMARY KEY,
  lead TEXT NOT NULL,
  kind TEXT NOT NULL,
  due TEXT NOT NULL,
  hostname TEXT NOT NULL,
  term TEXT NOT NULL,
  total INTEGER NOT NULL CHECK(total>0),
  issued INTEGER NOT NULL,
  FOREIGN KEY(lead,kind) REFERENCES client_services(lead,kind),
  UNIQUE(lead,kind,due)
);
--> statement-breakpoint
CREATE TABLE renewal_alerts (
  bill TEXT NOT NULL REFERENCES renewal_bills(id),
  channel TEXT NOT NULL CHECK(channel IN ('Email','WhatsApp')),
  recipient TEXT NOT NULL,
  permission INTEGER NOT NULL,
  state TEXT NOT NULL,
  updated INTEGER NOT NULL,
  stop_hash TEXT UNIQUE,
  provider_id TEXT,
  PRIMARY KEY(bill,channel)
);
--> statement-breakpoint
CREATE INDEX renewal_window ON client_services(renewal);
--> statement-breakpoint
CREATE INDEX renewal_recipient ON renewal_alerts(recipient,updated);
