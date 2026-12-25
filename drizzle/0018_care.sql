CREATE TABLE shared_plans (
 token TEXT PRIMARY KEY, channel TEXT NOT NULL, selection TEXT NOT NULL, expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX shared_expiry ON shared_plans(expires);
--> statement-breakpoint
CREATE TABLE managed_sites (
 account TEXT NOT NULL REFERENCES client_accounts(id), hostname TEXT NOT NULL,
 provider TEXT NOT NULL, project TEXT NOT NULL, status TEXT NOT NULL, ssl TEXT NOT NULL,
 php TEXT NOT NULL, used INTEGER NOT NULL, capacity INTEGER NOT NULL,
 cost INTEGER NOT NULL, price INTEGER NOT NULL, renewal TEXT NOT NULL, maintenance TEXT NOT NULL,
 revision INTEGER NOT NULL, updated INTEGER NOT NULL,
 PRIMARY KEY(account,hostname)
);
--> statement-breakpoint
CREATE TABLE migration_events (
 lead TEXT NOT NULL REFERENCES shop_orders(id), revision INTEGER NOT NULL, stage TEXT NOT NULL,
 details TEXT NOT NULL, preview TEXT NOT NULL, slot TEXT NOT NULL, recorded INTEGER NOT NULL, actor TEXT NOT NULL,
 PRIMARY KEY(lead,revision)
);
--> statement-breakpoint
CREATE TABLE project_pages (
 lead TEXT NOT NULL REFERENCES shop_orders(id), page TEXT NOT NULL, revision INTEGER NOT NULL,
 body TEXT NOT NULL, actor TEXT NOT NULL, recorded INTEGER NOT NULL, PRIMARY KEY(lead,page,revision)
);
--> statement-breakpoint
ALTER TABLE project_events ADD COLUMN deadline TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
UPDATE launch_modes SET mode='Maintenance' WHERE mode='Open';
