CREATE TABLE inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  service TEXT NOT NULL,
  priority TEXT NOT NULL,
  brief TEXT NOT NULL,
  consent_at INTEGER NOT NULL,
  mode TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New',
  UNIQUE(email, brief, mode)
);
