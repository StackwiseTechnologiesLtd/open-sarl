CREATE TABLE IF NOT EXISTS mail_messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  direction TEXT NOT NULL,
  folder TEXT NOT NULL,
  from_addr TEXT NOT NULL,
  to_json TEXT NOT NULL,
  cc_json TEXT NOT NULL DEFAULT '[]',
  bcc_json TEXT NOT NULL DEFAULT '[]',
  subject TEXT NOT NULL,
  text_body TEXT NOT NULL DEFAULT '',
  html_body TEXT NOT NULL DEFAULT '',
  snippet TEXT NOT NULL DEFAULT '',
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  sent_by_admin TEXT
);

CREATE INDEX IF NOT EXISTS idx_mail_folder_created ON mail_messages (folder, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mail_thread ON mail_messages (thread_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mail_unread ON mail_messages (is_read, folder);

CREATE TABLE IF NOT EXISTS mail_audit (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  message_id TEXT,
  actor TEXT,
  detail TEXT,
  created_at TEXT NOT NULL
);