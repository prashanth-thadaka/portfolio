CREATE TABLE journey_drafts (
 account TEXT NOT NULL REFERENCES client_accounts(id), tool TEXT NOT NULL, payload TEXT NOT NULL,
 revision INTEGER NOT NULL, expires INTEGER NOT NULL, PRIMARY KEY(account,tool)
);
--> statement-breakpoint
CREATE TABLE campaign_clicks (
 partner TEXT NOT NULL REFERENCES partners(id), channel TEXT NOT NULL, campaign TEXT NOT NULL,
 clicks INTEGER NOT NULL, PRIMARY KEY(partner,channel,campaign)
);
--> statement-breakpoint
CREATE TABLE campaign_sales (
 lead TEXT PRIMARY KEY REFERENCES referred_orders(lead), campaign TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE commission_cases (
 lead TEXT PRIMARY KEY REFERENCES referred_orders(lead), question TEXT NOT NULL, answer TEXT,
 opened INTEGER NOT NULL, resolved INTEGER
);
--> statement-breakpoint
CREATE TABLE service_changes (
 request TEXT PRIMARY KEY REFERENCES client_requests(id), effective TEXT NOT NULL, estimated INTEGER,
 phase TEXT NOT NULL, updated INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE TABLE recovery_events (
 id INTEGER PRIMARY KEY, lead TEXT NOT NULL, task TEXT NOT NULL,
 state TEXT NOT NULL, recorded INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX recovery_order ON recovery_events(lead,id);
--> statement-breakpoint
CREATE TRIGGER record_service_progress AFTER UPDATE OF state ON service_jobs WHEN OLD.state<>NEW.state
BEGIN INSERT INTO recovery_events(lead,task,state,recorded) VALUES(NEW.id,NEW.kind,NEW.state,NEW.updated); END;
--> statement-breakpoint
CREATE TRIGGER record_domain_progress AFTER UPDATE OF state ON registration_jobs WHEN OLD.state<>NEW.state
BEGIN INSERT INTO recovery_events(lead,task,state,recorded) VALUES(NEW.id,'registration',NEW.state,NEW.updated); END;
--> statement-breakpoint
CREATE TRIGGER record_access_progress AFTER UPDATE OF state ON hosting_access WHEN OLD.state<>NEW.state
BEGIN INSERT INTO recovery_events(lead,task,state,recorded) VALUES(NEW.bill,'access',NEW.state,NEW.updated); END;
--> statement-breakpoint
CREATE TRIGGER record_change_progress AFTER UPDATE OF phase ON service_changes WHEN OLD.phase<>NEW.phase
BEGIN INSERT INTO recovery_events(lead,task,state,recorded)
 SELECT lead,action,NEW.phase,NEW.updated FROM client_requests WHERE id=NEW.request; END;
--> statement-breakpoint
CREATE TABLE failure_log (id INTEGER PRIMARY KEY, area TEXT NOT NULL, recorded INTEGER NOT NULL);
--> statement-breakpoint
CREATE TRIGGER record_failure AFTER UPDATE ON operations_log WHEN NEW.ok=0
BEGIN INSERT INTO failure_log(area,recorded) VALUES(NEW.area,NEW.recorded); END;
--> statement-breakpoint
CREATE TRIGGER record_first_failure AFTER INSERT ON operations_log WHEN NEW.ok=0
BEGIN INSERT INTO failure_log(area,recorded) VALUES(NEW.area,NEW.recorded); END;
--> statement-breakpoint
ALTER TABLE crm_messages ADD COLUMN retries INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
UPDATE launch_modes SET mode='Maintenance' WHERE mode='Open';
