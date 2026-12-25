CREATE TABLE client_accounts (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  email TEXT NOT NULL,
  salt TEXT,
  password_hash TEXT,
  code_hash TEXT,
  code_expiry INTEGER,
  revision INTEGER NOT NULL DEFAULT 0,
  UNIQUE(channel,email)
);
--> statement-breakpoint
CREATE TABLE client_sessions (
  token TEXT PRIMARY KEY,
  account TEXT NOT NULL REFERENCES client_accounts(id),
  revision INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE client_services (
  lead TEXT NOT NULL REFERENCES shop_orders(id),
  kind TEXT NOT NULL CHECK(kind IN ('hosting','domain')),
  hostname TEXT NOT NULL DEFAULT '',
  renewal TEXT NOT NULL DEFAULT '',
  notice INTEGER NOT NULL DEFAULT 30,
  revision INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(lead,kind)
);
--> statement-breakpoint
CREATE TABLE client_requests (
  id TEXT PRIMARY KEY,
  lead TEXT NOT NULL REFERENCES shop_orders(id),
  kind TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  due TEXT NOT NULL,
  created INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'Open',
  response TEXT,
  closed INTEGER
);
--> statement-breakpoint
CREATE UNIQUE INDEX one_open_service_request ON client_requests(lead,kind,action) WHERE state='Open';
--> statement-breakpoint
CREATE INDEX client_activity ON client_requests(lead,created);
--> statement-breakpoint
CREATE INDEX client_expiry ON client_sessions(expires);
