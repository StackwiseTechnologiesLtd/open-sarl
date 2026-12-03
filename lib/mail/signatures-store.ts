import type { D1Database } from "@cloudflare/workers-types";
import type { MailTemplate } from "@/lib/mail/types";
import { defaultMailTemplates } from "@/lib/mail/templates";
import { BUILTIN_SIGNATURE_IDS, isBuiltinSignatureId } from "@/lib/mail/signature-ids";
import { mailId } from "@/lib/mail/ids";
import { htmlToPlainText } from "@/lib/mail/html-to-text";
import { resolveMailDb } from "@/lib/mail/runtime-db";
import type { FileSignaturesData } from "@/lib/mail/signatures-store-file";

type SignatureRow = {
  id: string;
  title: string;
  html_body: string;
  text_body: string;
  created_at: string;
  updated_at: string;
};

function canUseFileStore(): boolean {
  if (process.env.MAIL_STORE === "d1") return false;
  return typeof process !== "undefined" && Boolean(process.versions?.node);
}

async function loadFileModule() {
  return import("@/lib/mail/signatures-store-file");
}

function defaultSignatures(): MailTemplate[] {
  return defaultMailTemplates.filter((t) => t.kind === "signature");
}

function rowToTemplate(row: SignatureRow): MailTemplate {
  return {
    id: row.id,
    kind: "signature",
    title: row.title,
    html: row.html_body,
    text: row.text_body || htmlToPlainText(row.html_body),
  };
}

function mergeSignatures(hidden: string[], stored: MailTemplate[]): MailTemplate[] {
  const hiddenSet = new Set(hidden);
  const byId = new Map(stored.map((s) => [s.id, s]));
  const out: MailTemplate[] = [];

  for (const builtin of defaultSignatures()) {
    if (hiddenSet.has(builtin.id)) continue;
    out.push(byId.get(builtin.id) ?? builtin);
  }

  for (const s of stored) {
    if (BUILTIN_SIGNATURE_IDS.has(s.id) || hiddenSet.has(s.id)) continue;
    out.push(s);
  }

  return out;
}

export { isBuiltinSignatureId } from "@/lib/mail/signature-ids";

async function d1EnsureSignatureSchema(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS mail_signatures (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      html_body TEXT NOT NULL,
      text_body TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    )
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS mail_signature_hidden (
      id TEXT PRIMARY KEY
    )`,
    )
    .run();
}

async function d1ListStored(db: D1Database): Promise<MailTemplate[]> {
  await d1EnsureSignatureSchema(db);
  const { results } = await db.prepare(`SELECT * FROM mail_signatures ORDER BY updated_at DESC`).all<SignatureRow>();
  return ((results ?? []) as SignatureRow[]).map(rowToTemplate);
}

async function d1ListHidden(db: D1Database): Promise<string[]> {
  await d1EnsureSignatureSchema(db);
  const { results } = await db.prepare(`SELECT id FROM mail_signature_hidden`).all<{ id: string }>();
  return ((results ?? []) as { id: string }[]).map((r) => r.id);
}

async function fileListMerged(): Promise<MailTemplate[]> {
  const mod = await loadFileModule();
  const file = await mod.fileLoadSignatures();
  const stored = [...file.overrides, ...file.custom];
  return mergeSignatures(file.hidden, stored);
}

export async function listMailSignatures(): Promise<MailTemplate[]> {
  const db = await resolveMailDb();
  if (db) {
    const [stored, hidden] = await Promise.all([d1ListStored(db), d1ListHidden(db)]);
    return mergeSignatures(hidden, stored);
  }
  if (canUseFileStore()) return fileListMerged();
  return defaultSignatures();
}

export async function listMailTemplatesWithSignatures(): Promise<MailTemplate[]> {
  const bodies = defaultMailTemplates.filter((t) => t.kind === "template");
  const sigs = await listMailSignatures();
  return [...bodies, ...sigs];
}

export async function upsertMailSignature(input: {
  id?: string;
  title: string;
  html: string;
  text?: string;
}): Promise<MailTemplate> {
  const title = input.title.trim();
  const html = input.html.trim();
  if (!title || !html) throw new Error("invalid_signature");
  const text = input.text?.trim() || htmlToPlainText(html);
  const id = input.id ?? mailId();
  const now = new Date().toISOString();
  const template: MailTemplate = { id, kind: "signature", title, html, text };

  const db = await resolveMailDb();
  if (db) {
    await d1EnsureSignatureSchema(db);
    const existing = await db.prepare(`SELECT created_at FROM mail_signatures WHERE id = ?`).bind(id).first<{ created_at: string }>();
    const created = existing?.created_at ?? now;
    await db
      .prepare(
        `INSERT INTO mail_signatures (id, title, html_body, text_body, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           html_body = excluded.html_body,
           text_body = excluded.text_body,
           updated_at = excluded.updated_at`,
      )
      .bind(id, title, html, text, created, now)
      .run();
    if (isBuiltinSignatureId(id)) {
      await db.prepare(`DELETE FROM mail_signature_hidden WHERE id = ?`).bind(id).run();
    }
    return template;
  }

  if (!canUseFileStore()) throw new Error("mail_store_unavailable");
  const mod = await loadFileModule();
  const file = await mod.fileLoadSignatures();
  if (isBuiltinSignatureId(id) || file.overrides.some((o) => o.id === id)) {
    file.overrides = [...file.overrides.filter((o) => o.id !== id), template];
    file.hidden = file.hidden.filter((h) => h !== id);
  } else {
    const idx = file.custom.findIndex((c) => c.id === id);
    if (idx >= 0) file.custom[idx] = template;
    else file.custom.push(template);
  }
  await mod.fileSaveSignatures(file);
  return template;
}

export async function deleteMailSignature(id: string): Promise<boolean> {
  const db = await resolveMailDb();
  if (db) {
    await d1EnsureSignatureSchema(db);
    if (isBuiltinSignatureId(id)) {
      await db.prepare(`INSERT OR IGNORE INTO mail_signature_hidden (id) VALUES (?)`).bind(id).run();
      await db.prepare(`DELETE FROM mail_signatures WHERE id = ?`).bind(id).run();
      return true;
    }
    const r = await db.prepare(`DELETE FROM mail_signatures WHERE id = ?`).bind(id).run();
    return (r.meta?.changes ?? 0) > 0;
  }

  if (!canUseFileStore()) return false;
  const mod = await loadFileModule();
  const file = await mod.fileLoadSignatures();
  if (isBuiltinSignatureId(id)) {
    if (!file.hidden.includes(id)) file.hidden.push(id);
    file.overrides = file.overrides.filter((o) => o.id !== id);
    await mod.fileSaveSignatures(file);
    return true;
  }
  const before = file.custom.length;
  file.custom = file.custom.filter((c) => c.id !== id);
  await mod.fileSaveSignatures(file);
  return file.custom.length < before;
}

export async function restoreBuiltinSignature(id: string): Promise<boolean> {
  if (!isBuiltinSignatureId(id)) return false;
  const db = await resolveMailDb();
  if (db) {
    await d1EnsureSignatureSchema(db);
    await db.prepare(`DELETE FROM mail_signature_hidden WHERE id = ?`).bind(id).run();
    await db.prepare(`DELETE FROM mail_signatures WHERE id = ?`).bind(id).run();
    return true;
  }
  if (!canUseFileStore()) return false;
  const mod = await loadFileModule();
  const file = await mod.fileLoadSignatures();
  file.hidden = file.hidden.filter((h) => h !== id);
  file.overrides = file.overrides.filter((o) => o.id !== id);
  await mod.fileSaveSignatures(file);
  return true;
}