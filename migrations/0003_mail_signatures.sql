CREATE TABLE IF NOT EXISTS mail_signatures (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  html_body TEXT NOT NULL,
  text_body TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mail_signature_hidden (
  id TEXT PRIMARY KEY
);