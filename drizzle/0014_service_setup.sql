CREATE TABLE service_setup (
  lead TEXT NOT NULL REFERENCES shop_orders(id),
  kind TEXT NOT NULL CHECK(kind IN ('hosting','domain')),
  hostname TEXT NOT NULL,
  progress TEXT NOT NULL,
  revision INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY(lead,kind,hostname)
);
