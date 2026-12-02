/// <reference types="@cloudflare/workers-types" />
import PostalMime from "postal-mime";
import type { D1Database } from "@cloudflare/workers-types";

const CONTACT = "contact@opensarl.com";

export type MailWorkerEnv = {
  MAIL_DB: D1Database;
};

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
        subject, text_body, html_body, snippet, is_read, created_at, sent_by_admin
      ) VALUES (?, ?, 'in', 'inbox', ?, ?, ?, '[]', ?, ?, ?, ?, 0, ?, NULL)`,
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
    )
    .run();
}

export default {
  async email(message: ForwardableEmailMessage, env: MailWorkerEnv): Promise<void> {
    if (!env.MAIL_DB) {
      console.error("[open-sarl-mail] MAIL_DB binding missing");
      await message.setReject("Mail store not configured");
      return;
    }

    try {
      const raw = await new Response(message.raw).arrayBuffer();
      const parsed = await PostalMime.parse(raw);

      const from =
        parsed.from?.address?.trim() || message.from?.trim() || "unknown-sender@invalid";
      const to =
        parsed.to?.map((a) => a.address).filter(Boolean) ??
        (message.to ? [message.to] : [CONTACT]);
      const cc = parsed.cc?.map((a) => a.address).filter(Boolean) ?? [];
      const subject = parsed.subject ?? message.headers.get("subject") ?? "";
      const text = parsed.text ?? "";
      const html = parsed.html ?? "";

      await persistInbound(env.MAIL_DB, { from, to, cc, subject, text, html });
    } catch (err) {
      console.error("[open-sarl-mail] inbound store failed", err);
      await message.setReject("Temporary failure");
    }
  },
} satisfies ExportedHandler<MailWorkerEnv>;