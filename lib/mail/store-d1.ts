import type { D1Database } from "@cloudflare/workers-types";
import type { MailAttachment } from "@/lib/mail/attachments";
import type { MailFolder, MailListQuery, MailListResult, MailMessage } from "@/lib/mail/types";
import { mailId } from "@/lib/mail/ids";

type D1Row = {
  id: string;
  thread_id: string;
  direction: string;
  folder: string;
  from_addr: string;
  to_json: string;
  cc_json: string;
  bcc_json: string;
  subject: string;
  text_body: string;
  html_body: string;
  snippet: string;
  is_read: number;
  created_at: string;
  sent_by_admin: string | null;
  attachments_json?: string;
};

function parseAttachments(raw: string | null | undefined): MailAttachment[] {
  if (!raw || raw === "[]") return [];
  try {
    const v = JSON.parse(raw) as unknown;
    if (!Array.isArray(v)) return [];
    return v.filter((x): x is MailAttachment => {
      if (!x || typeof x !== "object") return false;
      const o = x as MailAttachment;
      return typeof o.filename === "string" && typeof o.mimeType === "string" && typeof o.size === "number";
    });
  } catch {
    return [];
  }
}

function parseJsonArray(raw: string): string[] {
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function rowToMessage(row: D1Row): MailMessage {
  return {
    id: row.id,
    threadId: row.thread_id,
    direction: row.direction as MailMessage["direction"],
    folder: row.folder as MailFolder,
    from: row.from_addr,
    to: parseJsonArray(row.to_json),
    cc: parseJsonArray(row.cc_json),
    bcc: parseJsonArray(row.bcc_json),
    subject: row.subject,
    text: row.text_body,
    html: row.html_body,
    snippet: row.snippet,
    isRead: row.is_read === 1,
    createdAt: row.created_at,
    sentByAdmin: row.sent_by_admin ?? undefined,
    attachments: parseAttachments(row.attachments_json ?? "[]"),
  };
}

export async function d1EnsureSchema(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS mail_messages (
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
      sent_by_admin TEXT,
      attachments_json TEXT NOT NULL DEFAULT '[]'
    )`,
    )
    .run();
  try {
    await db.prepare(`ALTER TABLE mail_messages ADD COLUMN attachments_json TEXT NOT NULL DEFAULT '[]'`).run();
  } catch {
    /* column may exist */
  }
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS mail_audit (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      message_id TEXT,
      actor TEXT,
      detail TEXT,
      created_at TEXT NOT NULL
    )`,
    )
    .run();
}

export async function d1ListMessages(db: D1Database, query: MailListQuery): Promise<MailListResult> {
  const limit = query.limit ?? 50;
  const folder = query.folder;
  const sql =
    folder === "unread"
      ? `SELECT * FROM mail_messages WHERE is_read = 0 AND folder != 'archive' ORDER BY created_at DESC LIMIT ?`
      : `SELECT * FROM mail_messages WHERE folder = ? ORDER BY created_at DESC LIMIT ?`;
  const stmt =
    folder === "unread" ? db.prepare(sql).bind(limit + 1) : db.prepare(sql).bind(folder, limit + 1);
  const { results } = await stmt.all<D1Row>();
  const rows = (results ?? []) as D1Row[];
  const items = rows.slice(0, limit).map(rowToMessage);
  const nextCursor = rows.length > limit ? items[items.length - 1]?.id : undefined;
  return { items, nextCursor };
}

export async function d1GetMessage(db: D1Database, id: string): Promise<MailMessage | null> {
  const row = await db.prepare(`SELECT * FROM mail_messages WHERE id = ?`).bind(id).first<D1Row>();
  return row ? rowToMessage(row) : null;
}

export async function d1UpsertMessage(db: D1Database, message: MailMessage): Promise<void> {
  await db
    .prepare(
      `INSERT INTO mail_messages (
        id, thread_id, direction, folder, from_addr, to_json, cc_json, bcc_json,
        subject, text_body, html_body, snippet, is_read, created_at, sent_by_admin, attachments_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        folder = excluded.folder,
        text_body = excluded.text_body,
        html_body = excluded.html_body,
        snippet = excluded.snippet,
        is_read = excluded.is_read,
        to_json = excluded.to_json,
        cc_json = excluded.cc_json,
        bcc_json = excluded.bcc_json,
        subject = excluded.subject,
        attachments_json = excluded.attachments_json`,
    )
    .bind(
      message.id,
      message.threadId,
      message.direction,
      message.folder,
      message.from,
      JSON.stringify(message.to),
      JSON.stringify(message.cc),
      JSON.stringify(message.bcc),
      message.subject,
      message.text,
      message.html,
      message.snippet,
      message.isRead ? 1 : 0,
      message.createdAt,
      message.sentByAdmin ?? null,
      JSON.stringify(message.attachments ?? []),
    )
    .run();
}

export async function d1PatchMessage(
  db: D1Database,
  id: string,
  patch: Partial<Pick<MailMessage, "folder" | "isRead">>,
): Promise<MailMessage | null> {
  const existing = await d1GetMessage(db, id);
  if (!existing) return null;
  const next = { ...existing, ...patch };
  await d1UpsertMessage(db, next);
  return next;
}

export async function d1InsertAudit(
  db: D1Database,
  action: string,
  opts?: { messageId?: string; actor?: string; detail?: string },
): Promise<void> {
  await db
    .prepare(`INSERT INTO mail_audit (id, action, message_id, actor, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(mailId(), action, opts?.messageId ?? null, opts?.actor ?? null, opts?.detail ?? null, new Date().toISOString())
    .run();
}