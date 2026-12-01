import type { D1Database } from "@cloudflare/workers-types";
import type { MailFolder, MailListQuery, MailListResult, MailMessage } from "@/lib/mail/types";
import * as file from "@/lib/mail/store-file";
import * as d1 from "@/lib/mail/store-d1";

function getD1(): D1Database | null {
  const g = globalThis as typeof globalThis & { MAIL_DB?: D1Database; env?: { MAIL_DB?: D1Database } };
  return g.MAIL_DB ?? g.env?.MAIL_DB ?? null;
}

function canUseFileStore(): boolean {
  if (process.env.MAIL_STORE === "d1") return false;
  return typeof process !== "undefined" && Boolean(process.versions?.node);
}

export async function listMailMessages(query: MailListQuery): Promise<MailListResult> {
  const db = getD1();
  if (db) {
    await d1.d1EnsureSchema(db);
    return d1.d1ListMessages(db, query);
  }
  if (canUseFileStore()) return file.fileListMessages(query);
  return { items: [] };
}

export async function getMailMessage(id: string): Promise<MailMessage | null> {
  const db = getD1();
  if (db) {
    await d1.d1EnsureSchema(db);
    return d1.d1GetMessage(db, id);
  }
  if (canUseFileStore()) return file.fileGetMessage(id);
  return null;
}

export async function upsertMailMessage(message: MailMessage): Promise<void> {
  const db = getD1();
  if (db) {
    await d1.d1EnsureSchema(db);
    await d1.d1UpsertMessage(db, message);
    return;
  }
  if (canUseFileStore()) await file.fileUpsertMessage(message);
}

export async function patchMailMessage(
  id: string,
  patch: Partial<Pick<MailMessage, "folder" | "isRead">>,
): Promise<MailMessage | null> {
  const db = getD1();
  if (db) {
    await d1.d1EnsureSchema(db);
    return d1.d1PatchMessage(db, id, patch);
  }
  if (canUseFileStore()) return file.filePatchMessage(id, patch);
  return null;
}

export async function recordMailAudit(
  action: string,
  opts?: { messageId?: string; actor?: string; detail?: string },
): Promise<void> {
  const db = getD1();
  if (db) {
    await d1.d1EnsureSchema(db);
    await d1.d1InsertAudit(db, action, opts);
    return;
  }
  if (canUseFileStore()) await file.fileInsertAudit(action, opts);
}

export async function mailFolderCounts(): Promise<Record<MailFolder, number>> {
  if (canUseFileStore()) return file.fileFolderCounts();
  const inbox = await listMailMessages({ folder: "inbox", limit: 500 });
  const sent = await listMailMessages({ folder: "sent", limit: 500 });
  const drafts = await listMailMessages({ folder: "drafts", limit: 500 });
  const archive = await listMailMessages({ folder: "archive", limit: 500 });
  const unread = await listMailMessages({ folder: "unread", limit: 500 });
  return {
    inbox: inbox.items.length,
    sent: sent.items.length,
    drafts: drafts.items.length,
    archive: archive.items.length,
    unread: unread.items.length,
  };
}