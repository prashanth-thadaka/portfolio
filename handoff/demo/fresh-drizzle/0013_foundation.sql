CREATE TABLE client_profiles (
  account TEXT PRIMARY KEY REFERENCES client_accounts(id),
  name TEXT NOT NULL, phone TEXT NOT NULL, company TEXT NOT NULL,
  address TEXT NOT NULL, city TEXT NOT NULL, region TEXT NOT NULL,
  postal TEXT NOT NULL, country TEXT NOT NULL, tax_id TEXT NOT NULL,
  revision INTEGER NOT NULL, updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE account_proofs (
  purpose TEXT NOT NULL, recipient TEXT NOT NULL, proof TEXT NOT NULL, expires INTEGER NOT NULL,
  PRIMARY KEY(purpose,recipient)
);
--> statement-breakpoint
CREATE TABLE account_security (
  account TEXT PRIMARY KEY REFERENCES client_accounts(id),
  second_factor INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE staff_sessions (
  token TEXT PRIMARY KEY REFERENCES sessions(token) ON DELETE CASCADE, binding TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE staff_steps (partner TEXT PRIMARY KEY, step INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE order_billing (
  lead TEXT PRIMARY KEY REFERENCES shop_orders(id), account TEXT NOT NULL REFERENCES client_accounts(id),
  billing TEXT NOT NULL, prices TEXT NOT NULL, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX order_billing_account ON order_billing(account,created);
--> statement-breakpoint
CREATE TABLE access_events (
  actor TEXT NOT NULL, action TEXT NOT NULL, reference TEXT NOT NULL, recorded INTEGER NOT NULL
);
--> statement-breakpoint
ALTER TABLE order_billing ADD COLUMN selection TEXT;
--> statement-breakpoint
CREATE INDEX pending_checkout ON order_billing(account,selection);
--> statement-breakpoint
CREATE TRIGGER one_pending_checkout BEFORE INSERT ON order_billing
WHEN EXISTS (SELECT 1 FROM order_billing b JOIN shop_orders o ON o.id=b.lead
  WHERE b.account=NEW.account AND b.selection=NEW.selection AND o.payment IN ('Pending','Review','Failed'))
BEGIN
  SELECT RAISE(ABORT,'Check existing order');
END;
--> statement-breakpoint
CREATE TABLE login_addresses (
  account TEXT PRIMARY KEY REFERENCES client_accounts(id),
  channel TEXT NOT NULL, address TEXT NOT NULL,
  UNIQUE(channel,address)
);
--> statement-breakpoint
CREATE TRIGGER reserve_login_email BEFORE INSERT ON client_accounts
WHEN EXISTS (SELECT 1 FROM login_addresses WHERE channel=NEW.channel AND address=NEW.email)
BEGIN
  SELECT RAISE(ABORT,'Email in use');
END;
