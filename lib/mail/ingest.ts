import type { MailAttachment } from "@/lib/mail/attachments";
import type { MailMessage } from "@/lib/mail/types";
import { mailId, mailSnippet, threadIdFromSubject } from "@/lib/mail/ids";
import { upsertMailMessage, recordMailAudit } from "@/lib/mail/store";
import { htmlToPlainText } from "@/lib/mail/html-to-text";
import { contactEmail } from "@/lib/site";

export type InboundMailPayload = {
  from: string;
  to?: string[];
  cc?: string[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: MailAttachment[];
};

export async function ingestInboundMail(payload: InboundMailPayload): Promise<MailMessage> {
  const text = payload.text?.trim() || (payload.html ? htmlToPlainText(payload.html) : "");
  const html = payload.html?.trim() || (text ? `<p>${text.replace(/\n/g, "<br>")}</p>` : "");
  const message: MailMessage = {
    id: mailId(),
    threadId: threadIdFromSubject(payload.subject),
    direction: "in",
    folder: "inbox",
    from: payload.from.trim(),
    to: payload.to?.length ? payload.to : [contactEmail],
    cc: payload.cc ?? [],
    bcc: [],
    subject: payload.subject.trim() || "(no subject)",
    text,
    html,
    snippet: mailSnippet(text || htmlToPlainText(html)),
    isRead: false,
    createdAt: new Date().toISOString(),
    attachments: payload.attachments?.length ? payload.attachments : undefined,
  };
  await upsertMailMessage(message);
  await recordMailAudit("inbound_received", { messageId: message.id, detail: message.from });
  return message;
}