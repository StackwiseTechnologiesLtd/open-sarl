import PostalMime from "postal-mime";
import type { D1Database, ExportedHandler } from "@cloudflare/workers-types";

const CONTACT = "contact@opensarl.com";
const STORE_MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;

type StoredAttachment = {
  filename: string;
  mimeType: string;
  size: number;
  contentBase64?: string;
};

export type MailWorkerEnv = {
  MAIL_DB: D1Database;
};

function nonEmptyAddresses(addresses: (string | undefined)[] | undefined): string[] {
  return (addresses ?? []).filter((value): value is string => Boolean(value?.trim()));
}

function mailSnippet(text: string, max = 140): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max - 1)}…`;
}

function threadIdFromSubject(subject: string): string {
  const base = subject
    .replace(/^(re|fw|fwd):\s*/gi, "")
    .trim()
    .toLowerCase();
  return base ? `subj:${base.slice(0, 200)}` : crypto.randomUUID();
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function attachmentBytes(content: import("postal-mime").Attachment["content"], encoding?: string): Uint8Array {
  if (typeof content === "string") {
    if (encoding === "base64") {
      const binary = atob(content.replace(/\s/g, ""));
      const out = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
      return out;
    }
    return new TextEncoder().encode(content);
  }
  if (content instanceof Uint8Array) return content;
  return new Uint8Array(content);
}

function extractAttachments(parsed: Awaited<ReturnType<typeof PostalMime.parse>>): StoredAttachment[] {
  const out: StoredAttachment[] = [];
  for (const att of parsed.attachments ?? []) {
    if (att.related && att.disposition === "inline") continue;
    const filename = att.filename?.trim();
    if (!filename) continue;
    const bytes = attachmentBytes(att.content, att.encoding);
    const mimeType = att.mimeType || "application/octet-stream";
    out.push({
      filename,
      mimeType,
      size: bytes.byteLength,
      contentBase64: bytes.byteLength <= STORE_MAX_ATTACHMENT_BYTES ? bytesToBase64(bytes) : undefined,
    });
  }
  return out;
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
}

async function persistInbound(
  db: D1Database,
  payload: {
    from: string;
    to: string[];
    cc: string[];
    subject: string;
    text: string;
    html: string;
    attachments: StoredAttachment[];
  },
): Promise<void> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const subject = payload.subject.trim() || "(no subject)";
  const text = payload.text.trim();
  const html =
    payload.html.trim() || (text ? `<p>${text.replace(/\n/g, "<br>")}</p>` : "");
  const snippet = mailSnippet(text || htmlToPlainText(html));

  await db
    .prepare(
      `INSERT INTO mail_messages (
        id, thread_id, direction, folder, from_addr, to_json, cc_json, bcc_json,
        subject, text_body, html_body, snippet, is_read, created_at, sent_by_admin, attachments_json
      ) VALUES (?, ?, 'in', 'inbox', ?, ?, ?, '[]', ?, ?, ?, ?, 0, ?, NULL, ?)`,
    )
    .bind(
      id,
      threadIdFromSubject(subject),
      payload.from,
      JSON.stringify(payload.to.length ? payload.to : [CONTACT]),
      JSON.stringify(payload.cc),
      subject,
      text,
      html,
      snippet,
      createdAt,
      JSON.stringify(payload.attachments),
    )
    .run();
}

const handler = {
  async email(message, env: MailWorkerEnv): Promise<void> {
    if (!env.MAIL_DB) {
      console.error("[open-sarl-mail] MAIL_DB binding missing");
      await message.setReject("Mail store not configured");
      return;
    }

    try {
      const raw = await new Response(message.raw as unknown as BodyInit).arrayBuffer();
      const parsed = await PostalMime.parse(raw);

      const from =
        parsed.from?.address?.trim() || message.from?.trim() || "unknown-sender@invalid";
      const parsedTo = nonEmptyAddresses(parsed.to?.map((a) => a.address));
      const to = parsedTo.length ? parsedTo : message.to ? [message.to] : [CONTACT];
      const cc = nonEmptyAddresses(parsed.cc?.map((a) => a.address));
      const subject = parsed.subject ?? message.headers.get("subject") ?? "";
      const text = parsed.text ?? "";
      const html = parsed.html ?? "";

      const attachments = extractAttachments(parsed);
      await persistInbound(env.MAIL_DB, { from, to, cc, subject, text, html, attachments });
    } catch (err) {
      console.error("[open-sarl-mail] inbound store failed", err);
      await message.setReject("Temporary failure");
    }
  },
} satisfies ExportedHandler<MailWorkerEnv>;

export default handler;