CREATE TABLE team_grants (
 id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES client_accounts(id), address TEXT NOT NULL, role TEXT NOT NULL,
 proof TEXT NOT NULL, invited INTEGER NOT NULL, expires INTEGER NOT NULL, member TEXT REFERENCES client_accounts(id),
 accepted INTEGER, revoked INTEGER
);
--> statement-breakpoint
CREATE UNIQUE INDEX team_active ON team_grants(account,address) WHERE revoked IS NULL;
--> statement-breakpoint
CREATE INDEX team_member ON team_grants(member,expires);
--> statement-breakpoint
CREATE TABLE customer_documents (
 id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES client_accounts(id), title TEXT NOT NULL, category TEXT NOT NULL,
 version INTEGER NOT NULL, body TEXT NOT NULL, recorded INTEGER NOT NULL, actor TEXT NOT NULL,
 UNIQUE(account,title,version)
);
--> statement-breakpoint
CREATE TABLE policy_receipts (
 lead TEXT PRIMARY KEY REFERENCES shop_orders(id), account TEXT NOT NULL REFERENCES client_accounts(id),
 edition TEXT NOT NULL, summary TEXT NOT NULL, recorded INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE delivery_choices (
 account TEXT PRIMARY KEY REFERENCES client_accounts(id), start_hour INTEGER NOT NULL, end_hour INTEGER NOT NULL,
 mute_sales INTEGER NOT NULL, updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE site_authority (
 account TEXT NOT NULL,hostname TEXT NOT NULL,provider TEXT NOT NULL,project TEXT NOT NULL,
 proof TEXT NOT NULL,verified INTEGER NOT NULL,consent INTEGER,checked INTEGER,result TEXT,
 PRIMARY KEY(account,hostname),FOREIGN KEY(account,hostname) REFERENCES managed_sites(account,hostname)
);
--> statement-breakpoint
CREATE TRIGGER reset_site_access AFTER UPDATE ON managed_sites
WHEN OLD.provider<>NEW.provider OR OLD.project<>NEW.project OR NEW.status='Retired'
BEGIN DELETE FROM site_authority WHERE account=NEW.account AND hostname=NEW.hostname; END;
--> statement-breakpoint
UPDATE launch_modes SET mode='Maintenance' WHERE mode='Open';
