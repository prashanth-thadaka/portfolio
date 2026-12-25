-- Separate preview sessions have no authority in any partner or client API.
CREATE TABLE demo_sessions (
  token TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  expires INTEGER NOT NULL
);
