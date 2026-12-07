DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE step_progress (
  step_key TEXT PRIMARY KEY,
  done INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE profile (
  id INTEGER PRIMARY KEY,
  stage TEXT NOT NULL DEFAULT 'act1',
  char_level INTEGER,
  updated_at INTEGER NOT NULL
);
