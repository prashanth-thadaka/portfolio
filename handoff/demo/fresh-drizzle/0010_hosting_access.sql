-- Only newly issued hosting bills with an explicit policy get a row.
CREATE TABLE hosting_access (
  bill TEXT PRIMARY KEY REFERENCES renewal_bills(id),
  channel TEXT NOT NULL CHECK(channel IN ('preview','sandbox','live')),
  suspend_on TEXT NOT NULL,
  marker TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT 'Scheduled' CHECK(state IN
    ('Scheduled','Exempt','Suspending','Suspended','Restoring','Restored','Renewed','Review')),
  note TEXT NOT NULL DEFAULT '',
  next_check INTEGER NOT NULL DEFAULT 0,
  checks INTEGER NOT NULL DEFAULT 0,
  suspend_sent INTEGER,
  suspended INTEGER,
  provider_time INTEGER,
  restore_sent INTEGER,
  restored INTEGER,
  updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX hosting_due ON hosting_access(channel,state,suspend_on,next_check);
