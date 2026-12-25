CREATE TABLE shop_orders (
  id TEXT PRIMARY KEY REFERENCES inquiries(id) ON DELETE RESTRICT,
  ticket_hash TEXT NOT NULL UNIQUE,
  fingerprint TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('preview','sandbox','live')),
  phone TEXT NOT NULL,
  cart TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total>0),
  payment TEXT NOT NULL DEFAULT 'Pending' CHECK (payment IN ('Pending','Paid','Failed','Review')),
  fulfillment TEXT NOT NULL DEFAULT 'Awaiting payment',
  revision INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE payment_attempts (
  txn TEXT PRIMARY KEY,
  lead TEXT NOT NULL REFERENCES shop_orders(id),
  attempt INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'Pending',
  provider_id TEXT UNIQUE,
  created INTEGER NOT NULL,
  checked INTEGER,
  UNIQUE(lead,attempt)
);
--> statement-breakpoint
CREATE TABLE order_updates (
  lead TEXT NOT NULL REFERENCES shop_orders(id),
  revision INTEGER NOT NULL,
  status TEXT NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY(lead,revision)
);
