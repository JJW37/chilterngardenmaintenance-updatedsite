-- Private Plantag pilot. Apply only to a disposable/local D1 database first.
CREATE TABLE IF NOT EXISTS plantag_pilot_gardens (
  id INTEGER PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  maintenance_active INTEGER NOT NULL DEFAULT 0 CHECK (maintenance_active IN (0,1))
);
CREATE TABLE IF NOT EXISTS plantag_pilot_plants (
  id INTEGER PRIMARY KEY,
  tag_code TEXT NOT NULL UNIQUE,
  garden_id INTEGER NOT NULL REFERENCES plantag_pilot_gardens(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS plantag_pilot_observations (
  id INTEGER PRIMARY KEY,
  plant_id INTEGER NOT NULL REFERENCES plantag_pilot_plants(id) ON DELETE CASCADE,
  author_client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  health INTEGER NOT NULL CHECK (health BETWEEN 1 AND 10),
  symptoms_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_plantag_pilot_history
  ON plantag_pilot_observations(plant_id,author_client_id,id DESC);
