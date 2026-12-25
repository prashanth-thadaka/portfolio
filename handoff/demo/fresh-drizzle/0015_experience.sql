ALTER TABLE client_requests ADD COLUMN priority TEXT NOT NULL DEFAULT 'Normal';
--> statement-breakpoint
ALTER TABLE client_requests ADD COLUMN assignee TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE client_requests ADD COLUMN version INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE client_requests ADD COLUMN rating INTEGER;
--> statement-breakpoint
CREATE TABLE ticket_posts (
  request TEXT NOT NULL REFERENCES client_requests(id), version INTEGER NOT NULL,
  author TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, attachment TEXT NOT NULL,
  created INTEGER NOT NULL, PRIMARY KEY(request,version)
);
--> statement-breakpoint
CREATE TABLE client_inbox (
  account TEXT PRIMARY KEY REFERENCES client_accounts(id), muted TEXT NOT NULL DEFAULT '[]',
  read_ids TEXT NOT NULL DEFAULT '[]'
);
--> statement-breakpoint
CREATE TABLE client_factors (
  account TEXT PRIMARY KEY REFERENCES client_accounts(id), sealed TEXT NOT NULL,
  recovery TEXT NOT NULL, enabled INTEGER NOT NULL, issued INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE operations_log (
  area TEXT PRIMARY KEY, ok INTEGER NOT NULL, recorded INTEGER NOT NULL, failures INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE launch_reviews (
  item TEXT PRIMARY KEY, actor TEXT NOT NULL, recorded INTEGER NOT NULL, evidence TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE order_costs (
  lead TEXT PRIMARY KEY REFERENCES shop_orders(id), paise INTEGER NOT NULL, updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE journey_counts (
  day TEXT NOT NULL, event TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(day,event)
);
--> statement-breakpoint
CREATE INDEX recent_access ON access_events(actor,recorded);
--> statement-breakpoint
CREATE INDEX support_by_order ON client_requests(lead,created);
--> statement-breakpoint
CREATE TRIGGER ticket_version BEFORE INSERT ON ticket_posts
WHEN NEW.version<>(SELECT version+1 FROM client_requests WHERE id=NEW.request)
BEGIN
  SELECT RAISE(ABORT,'Ticket version constraint');
END;
