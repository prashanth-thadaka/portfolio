CREATE TABLE domain_registrations (
  lead TEXT PRIMARY KEY REFERENCES inquiries(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  years INTEGER NOT NULL CHECK (years BETWEEN 1 AND 3),
  price INTEGER NOT NULL,
  renewal INTEGER NOT NULL,
  channel TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Requested',
  customer_hash TEXT,
  order_id TEXT,
  updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX domain_claim ON domain_registrations(channel,domain)
  WHERE state IN ('Processing','Registered','Pending','Review');
