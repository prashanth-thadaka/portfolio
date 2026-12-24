CREATE TABLE book_versions (
 channel TEXT NOT NULL, sku TEXT NOT NULL, version INTEGER NOT NULL,
 stage TEXT NOT NULL CHECK(stage IN ('Draft','Reviewed','Published')),
 payload TEXT NOT NULL, actor TEXT NOT NULL, recorded INTEGER NOT NULL,
 PRIMARY KEY(channel,sku,version)
);
--> statement-breakpoint
CREATE INDEX active_book ON book_versions(channel,stage,sku,version);
--> statement-breakpoint
CREATE TABLE provider_reads (
 channel TEXT PRIMARY KEY, summary TEXT NOT NULL, recorded INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE business_documents (
 number INTEGER PRIMARY KEY AUTOINCREMENT, lead TEXT NOT NULL UNIQUE REFERENCES shop_orders(id),
 merchant TEXT NOT NULL, issued INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TRIGGER issue_paid_invoice AFTER UPDATE OF payment ON shop_orders
WHEN NEW.payment='Paid' AND OLD.payment<>'Paid'
BEGIN
 INSERT OR IGNORE INTO business_documents(lead,merchant,issued) VALUES(NEW.id,COALESCE(json_extract(NEW.cart,'$.merchant'),'{}'),NEW.updated);
END;
--> statement-breakpoint
INSERT INTO business_documents(lead,merchant,issued)
 SELECT id,'{}',updated FROM shop_orders WHERE payment='Paid' ORDER BY updated,id;
--> statement-breakpoint
CREATE TABLE ledger_entries (
 number INTEGER PRIMARY KEY AUTOINCREMENT, channel TEXT NOT NULL, lead TEXT,
 kind TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount>0), reference TEXT NOT NULL,
 note TEXT NOT NULL, actor TEXT NOT NULL, recorded INTEGER NOT NULL, UNIQUE(channel,reference)
);
--> statement-breakpoint
CREATE INDEX ledger_lead ON ledger_entries(lead,kind);
--> statement-breakpoint
CREATE TABLE refund_cases (
 lead TEXT PRIMARY KEY REFERENCES shop_orders(id), amount INTEGER NOT NULL,
 reason TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'Requested', recorded INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE status_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT, channel TEXT NOT NULL, service TEXT NOT NULL,
 state TEXT NOT NULL, message TEXT NOT NULL, recorded INTEGER NOT NULL, actor TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE help_votes (article TEXT PRIMARY KEY, helpful INTEGER DEFAULT 0, improve INTEGER DEFAULT 0);
--> statement-breakpoint
CREATE TABLE partner_clicks (partner TEXT PRIMARY KEY REFERENCES partners(id), clicks INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE referred_orders (
 lead TEXT PRIMARY KEY REFERENCES shop_orders(id), partner TEXT NOT NULL REFERENCES partners(id),
 buyer TEXT NOT NULL, commission INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'Pending',
 recorded INTEGER NOT NULL, receipt TEXT UNIQUE
);
--> statement-breakpoint
CREATE UNIQUE INDEX one_attribution ON referred_orders(buyer) WHERE state IN ('Approved','Requested','Paid');
--> statement-breakpoint
CREATE TABLE launch_modes (channel TEXT PRIMARY KEY, mode TEXT NOT NULL, actor TEXT NOT NULL, recorded INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE release_checks (channel TEXT NOT NULL,item TEXT NOT NULL,actor TEXT NOT NULL,tested INTEGER NOT NULL,proof TEXT NOT NULL,PRIMARY KEY(channel,item));
--> statement-breakpoint
CREATE TABLE approved_stories (
 id INTEGER PRIMARY KEY AUTOINCREMENT, channel TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL,
 body TEXT NOT NULL, proof TEXT NOT NULL, actor TEXT NOT NULL, recorded INTEGER NOT NULL, visible INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TRIGGER pause_on_review_revocation AFTER DELETE ON release_checks
BEGIN
 UPDATE launch_modes SET mode='Maintenance' WHERE mode='Open' AND channel=OLD.channel;
END;
--> statement-breakpoint
CREATE TRIGGER pause_on_publication AFTER INSERT ON book_versions WHEN NEW.stage='Published'
BEGIN
 UPDATE launch_modes SET mode='Maintenance' WHERE mode='Open' AND channel=NEW.channel;
END;
--> statement-breakpoint
CREATE TRIGGER block_partial_payment_retry BEFORE INSERT ON payment_attempts
WHEN EXISTS(SELECT 1 FROM ledger_entries WHERE lead=NEW.lead AND kind='Partial')
BEGIN
 SELECT RAISE(ABORT,'Reconcile the partial payment first');
END;
