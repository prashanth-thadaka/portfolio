CREATE TABLE service_jobs (
  id TEXT PRIMARY KEY REFERENCES shop_orders(id),
  source TEXT NOT NULL REFERENCES shop_orders(id),
  kind TEXT NOT NULL CHECK(kind IN ('hosting','domain')),
  host TEXT NOT NULL,
  channel TEXT NOT NULL,
  challenge TEXT,
  username TEXT,
  package TEXT,
  provider TEXT,
  previous INTEGER,
  state TEXT NOT NULL DEFAULT 'Awaiting payment',
  note TEXT NOT NULL DEFAULT '',
  submitted INTEGER,
  updated INTEGER NOT NULL,
  next_check INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  receipt TEXT,
  completed_date TEXT
);
--> statement-breakpoint
CREATE INDEX service_queue ON service_jobs(channel,state,next_check);
--> statement-breakpoint
CREATE INDEX source_jobs ON service_jobs(source,kind);
--> statement-breakpoint
CREATE UNIQUE INDEX one_host_setup ON service_jobs(channel,host)
  WHERE kind='hosting' AND submitted IS NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX one_domain_extension ON service_jobs(channel,provider,previous)
  WHERE kind='domain' AND submitted IS NOT NULL;
