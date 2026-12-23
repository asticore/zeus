-- Zeus memory table for SQLite and Cloudflare D1. Safe to run again.
CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL DEFAULT (date('now')),
  project TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('short', 'long')),
  text TEXT NOT NULL,
  source TEXT,
  expires TEXT,
  CHECK (kind = 'long' OR expires IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS notes_project ON notes (project, kind);
CREATE VIEW IF NOT EXISTS live_notes AS SELECT * FROM notes WHERE expires IS NULL OR expires >= date('now');
CREATE VIRTUAL TABLE IF NOT EXISTS notes_fts USING fts5(text, content='notes', content_rowid='id');
CREATE TRIGGER IF NOT EXISTS notes_added AFTER INSERT ON notes BEGIN
  INSERT INTO notes_fts (rowid, text) VALUES (new.id, new.text);
END;
CREATE TRIGGER IF NOT EXISTS notes_removed AFTER DELETE ON notes BEGIN
  INSERT INTO notes_fts (notes_fts, rowid, text) VALUES ('delete', old.id, old.text);
END;
CREATE TRIGGER IF NOT EXISTS notes_changed AFTER UPDATE ON notes BEGIN
  INSERT INTO notes_fts (notes_fts, rowid, text) VALUES ('delete', old.id, old.text);
  INSERT INTO notes_fts (rowid, text) VALUES (new.id, new.text);
END;
