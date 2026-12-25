CREATE TABLE partners (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, recovery_hash TEXT NOT NULL, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE sessions (
 token TEXT PRIMARY KEY, partner TEXT NOT NULL REFERENCES partners(id), expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE leads (
 id TEXT PRIMARY KEY, partner TEXT NOT NULL REFERENCES partners(id), client TEXT NOT NULL,
 email TEXT NOT NULL, service TEXT NOT NULL, brief TEXT NOT NULL, submitted INTEGER NOT NULL,
 UNIQUE(email,service)
);
--> statement-breakpoint
CREATE INDEX leads_partner ON leads(partner,submitted);
--> statement-breakpoint
CREATE TABLE events (
 lead TEXT NOT NULL REFERENCES leads(id), revision INTEGER NOT NULL,
 stage TEXT NOT NULL, quote INTEGER NOT NULL, note TEXT NOT NULL,
 receipt TEXT UNIQUE, actor TEXT NOT NULL REFERENCES partners(id), created INTEGER NOT NULL,
 PRIMARY KEY(lead,revision)
);
--> statement-breakpoint
CREATE TABLE attempts (bucket TEXT PRIMARY KEY, counter INTEGER NOT NULL, expires INTEGER NOT NULL);
