import type { MailFolder, MailListQuery, MailListResult, MailMessage } from "@/lib/mail/types";
import { resolveMailDb } from "@/lib/mail/runtime-db";
import * as file from "@/lib/mail/store-file";
import * as d1 from "@/lib/mail/store-d1";

function canUseFileStore(): boolean {
  if (process.env.MAIL_STORE === "d1") return false;
  return typeof process !== "undefined" && Boolean(process.versions?.node);
}

export async function listMailMessages(query: MailListQuery): Promise<MailListResult> {
  const db = await resolveMailDb();
  if (db) {
    await d1.d1EnsureSchema(db);
    return d1.d1ListMessages(db, query);
  }
  if (canUseFileStore()) return file.fileListMessages(query);
  return { items: [] };
}

export async function getMailMessage(id: string): Promise<MailMessage | null> {
  const db = await resolveMailDb();
  if (db) {
    await d1.d1EnsureSchema(db);
    return d1.d1GetMessage(db, id);
  }
  if (canUseFileStore()) return file.fileGetMessage(id);
  return null;
}

function warnNoMailStore(action: string): void {
  console.error(`[mail-store] ${action}: no D1 binding and file store unavailable`);
}

export async function upsertMailMessage(message: MailMessage): Promise<void> {
  const db = await resolveMailDb();
  if (db) {
    await d1.d1EnsureSchema(db);
    await d1.d1UpsertMessage(db, message);
    return;
  }
  if (canUseFileStore()) {
    await file.fileUpsertMessage(message);
    return;
  }
  warnNoMailStore("upsertMailMessage");
  throw new Error("mail_store_unavailable");
}

export async function patchMailMessage(
  id: string,
  patch: Partial<Pick<MailMessage, "folder" | "isRead">>,
): Promise<MailMessage | null> {
  const db = await resolveMailDb();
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
  const db = await resolveMailDb();
  if (db) {
    await d1.d1EnsureSchema(db);
    await d1.d1InsertAudit(db, action, opts);
    return;
  }
  if (canUseFileStore()) await file.fileInsertAudit(action, opts);
}

export async function mailFolderCounts(): Promise<Record<MailFolder, number>> {
  const db = await resolveMailDb();
  if (db) {
    await d1.d1EnsureSchema(db);
    const counts: Record<MailFolder, number> = {
      inbox: 0,
      sent: 0,
      drafts: 0,
      archive: 0,
      unread: 0,
    };
    for (const folder of Object.keys(counts) as MailFolder[]) {
      const { items } = await d1.d1ListMessages(db, { folder, limit: 500 });
      counts[folder] = items.length;
    }
    return counts;
  }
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