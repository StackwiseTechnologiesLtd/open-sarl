import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MailAuditEvent, MailFolder, MailListQuery, MailListResult, MailMessage } from "@/lib/mail/types";
import { mailId } from "@/lib/mail/ids";

type FileStoreData = {
  messages: MailMessage[];
  audit: MailAuditEvent[];
};

const defaultData = (): FileStoreData => ({ messages: [], audit: [] });

function storePath(): string {
  const base = process.env.MAIL_DATA_DIR?.trim() || path.join(process.cwd(), ".data", "mail");
  return path.join(base, "store.json");
}

async function loadStore(): Promise<FileStoreData> {
  const file = storePath();
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as FileStoreData;
    if (!parsed.messages || !Array.isArray(parsed.messages)) return defaultData();
    return { messages: parsed.messages, audit: parsed.audit ?? [] };
  } catch {
    return defaultData();
  }
}

async function saveStore(data: FileStoreData): Promise<void> {
  const file = storePath();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2), "utf8");
}

function rowToMessage(m: MailMessage): MailMessage {
  return { ...m, to: [...m.to], cc: [...m.cc], bcc: [...m.bcc] };
}

export async function fileListMessages(query: MailListQuery): Promise<MailListResult> {
  const data = await loadStore();
  const limit = query.limit ?? 50;
  let items = data.messages.filter((m) => {
    if (query.folder === "unread") return !m.isRead && m.folder !== "archive";
    return m.folder === query.folder;
  });
  items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  if (query.cursor) {
    const idx = items.findIndex((m) => m.id === query.cursor);
    if (idx >= 0) items = items.slice(idx + 1);
  }
  const page = items.slice(0, limit).map(rowToMessage);
  const nextCursor = items.length > limit ? page[page.length - 1]?.id : undefined;
  return { items: page, nextCursor };
}

export async function fileGetMessage(id: string): Promise<MailMessage | null> {
  const data = await loadStore();
  const m = data.messages.find((x) => x.id === id);
  return m ? rowToMessage(m) : null;
}

export async function fileUpsertMessage(message: MailMessage): Promise<void> {
  const data = await loadStore();
  const idx = data.messages.findIndex((m) => m.id === message.id);
  if (idx >= 0) data.messages[idx] = message;
  else data.messages.push(message);
  await saveStore(data);
}

export async function filePatchMessage(
  id: string,
  patch: Partial<Pick<MailMessage, "folder" | "isRead">>,
): Promise<MailMessage | null> {
  const data = await loadStore();
  const idx = data.messages.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  data.messages[idx] = { ...data.messages[idx], ...patch };
  await saveStore(data);
  return rowToMessage(data.messages[idx]);
}

export async function fileInsertAudit(
  action: string,
  opts?: { messageId?: string; actor?: string; detail?: string },
): Promise<void> {
  const data = await loadStore();
  data.audit.push({
    id: mailId(),
    action,
    messageId: opts?.messageId,
    actor: opts?.actor,
    detail: opts?.detail,
    createdAt: new Date().toISOString(),
  });
  await saveStore(data);
}

export async function fileUnreadCount(): Promise<number> {
  const data = await loadStore();
  return data.messages.filter((m) => !m.isRead && m.folder !== "archive" && m.folder !== "sent").length;
}

export async function fileFolderCounts(): Promise<Record<MailFolder, number>> {
  const data = await loadStore();
  const counts: Record<MailFolder, number> = {
    inbox: 0,
    sent: 0,
    drafts: 0,
    archive: 0,
    unread: 0,
  };
  for (const m of data.messages) {
    if (m.folder in counts) counts[m.folder as MailFolder] += 1;
    if (!m.isRead && m.folder !== "archive") counts.unread += 1;
  }
  return counts;
}