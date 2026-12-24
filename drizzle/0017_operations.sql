CREATE TABLE project_events (
 lead TEXT NOT NULL REFERENCES shop_orders(id), revision INTEGER NOT NULL, stage INTEGER NOT NULL,
 event TEXT NOT NULL, body TEXT NOT NULL, link TEXT NOT NULL, actor TEXT NOT NULL, recorded INTEGER NOT NULL,
 PRIMARY KEY(lead,revision)
);
--> statement-breakpoint
CREATE TABLE private_files (
 id TEXT PRIMARY KEY, scope TEXT NOT NULL, subject TEXT NOT NULL, label TEXT NOT NULL, media TEXT NOT NULL,
 content TEXT NOT NULL, actor TEXT NOT NULL, recorded INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX file_scope ON private_files(scope,subject);
--> statement-breakpoint
ALTER TABLE client_requests ADD COLUMN department TEXT NOT NULL DEFAULT 'Support';
--> statement-breakpoint
CREATE TABLE supplier_quotes (
 channel TEXT NOT NULL, supplier TEXT NOT NULL, sku TEXT NOT NULL, mapping TEXT NOT NULL,
 method TEXT NOT NULL, monthly INTEGER NOT NULL, annual INTEGER NOT NULL, renewal INTEGER NOT NULL,
 balance INTEGER, warning INTEGER NOT NULL, checked INTEGER NOT NULL, available INTEGER NOT NULL,
 revision INTEGER NOT NULL, PRIMARY KEY(channel,supplier,sku)
);
--> statement-breakpoint
CREATE TABLE sale_lines (
 lead TEXT NOT NULL REFERENCES shop_orders(id), sku TEXT NOT NULL, industry TEXT NOT NULL,
 net INTEGER NOT NULL, cost INTEGER, operations INTEGER NOT NULL, commission INTEGER NOT NULL,
 recurring INTEGER NOT NULL, supplier TEXT NOT NULL, PRIMARY KEY(lead,sku)
);
--> statement-breakpoint
CREATE TABLE recovery_carts (
 account TEXT PRIMARY KEY REFERENCES client_accounts(id), selection TEXT NOT NULL, expires INTEGER NOT NULL,
 reminder INTEGER NOT NULL, saved INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE publications (
 channel TEXT NOT NULL, slug TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, body TEXT NOT NULL,
 destination TEXT NOT NULL, published INTEGER NOT NULL, revision INTEGER NOT NULL, modified INTEGER NOT NULL,
 PRIMARY KEY(channel,slug)
);
--> statement-breakpoint
CREATE TABLE settlement_checks (
 channel TEXT NOT NULL, reference TEXT NOT NULL, amount INTEGER NOT NULL, recorded INTEGER NOT NULL,
 kind TEXT NOT NULL, outcome TEXT NOT NULL, actor TEXT NOT NULL, PRIMARY KEY(channel,kind,reference)
);
--> statement-breakpoint
CREATE TABLE service_backups (
 lead TEXT NOT NULL REFERENCES shop_orders(id), stamp TEXT NOT NULL, label TEXT NOT NULL,
 recorded INTEGER NOT NULL, PRIMARY KEY(lead,stamp)
);
--> statement-breakpoint
CREATE TRIGGER pause_for_supplier_change AFTER UPDATE ON supplier_quotes
WHEN EXISTS(SELECT 1 FROM book_versions v WHERE v.channel=NEW.channel AND v.sku=NEW.sku
 AND v.stage='Published' AND json_extract(v.payload,'$.supplier')=NEW.supplier
 AND v.version=(SELECT max(version) FROM book_versions b WHERE b.channel=v.channel AND b.sku=v.sku AND b.stage='Published'))
BEGIN
 UPDATE launch_modes SET mode='Maintenance' WHERE channel=NEW.channel AND mode='Open';
 DELETE FROM release_checks WHERE channel=NEW.channel AND item='Catalogue and margins';
END;
--> statement-breakpoint
CREATE TRIGGER clear_saved_basket AFTER UPDATE OF payment ON shop_orders
WHEN NEW.payment='Paid' AND OLD.payment<>'Paid' AND NEW.id LIKE 'O-%'
BEGIN
 DELETE FROM recovery_carts WHERE account=(SELECT account FROM order_billing WHERE lead=NEW.id);
END;
--> statement-breakpoint
UPDATE launch_modes SET mode='Maintenance' WHERE mode='Open';
--> statement-breakpoint
DELETE FROM release_checks WHERE item='Catalogue and margins';
