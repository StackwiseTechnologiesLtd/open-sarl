import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-api-auth";
import {
  attachmentsForStorage,
  parseOutboundAttachments,
  SEND_MAX_ATTACHMENTS,
  totalOutboundBytes,
  SEND_MAX_FILE_BYTES,
} from "@/lib/mail/attachments";
import { isValidEmailList, parseAddressList } from "@/lib/mail/addresses";
import { htmlToPlainText } from "@/lib/mail/html-to-text";
import { mailId, mailSnippet, threadIdFromSubject } from "@/lib/mail/ids";
import { sendOutboundMail } from "@/lib/mail/send-outbound";
import { recordMailAudit, upsertMailMessage } from "@/lib/mail/store";
import type { MailMessage } from "@/lib/mail/types";
import { contactEmail } from "@/lib/site";

export async function POST(request: Request) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  let body: {
    to?: string;
    cc?: string;
    bcc?: string;
    subject?: string;
    html?: string;
    draftId?: string;
    attachments?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const to = parseAddressList(body.to ?? "");
  const cc = parseAddressList(body.cc ?? "");
  const bcc = parseAddressList(body.bcc ?? "");
  const subject = (body.subject ?? "").trim();
  const html = (body.html ?? "").trim();

  if (!isValidEmailList(to)) return NextResponse.json({ error: "invalid_to" }, { status: 400 });
  if (!subject) return NextResponse.json({ error: "missing_subject" }, { status: 400 });
  if (!html) return NextResponse.json({ error: "missing_body" }, { status: 400 });

  const attachments = parseOutboundAttachments(body.attachments);
  if (attachments === null) return NextResponse.json({ error: "invalid_attachments" }, { status: 400 });
  if (attachments.length > SEND_MAX_ATTACHMENTS) {
    return NextResponse.json({ error: "too_many_attachments" }, { status: 400 });
  }
  if (totalOutboundBytes(attachments) > SEND_MAX_FILE_BYTES) {
    return NextResponse.json({ error: "attachments_too_large" }, { status: 400 });
  }

  const text = htmlToPlainText(html);
  const sent = await sendOutboundMail({ to, cc, bcc, subject, html, text, attachments });
  if (!sent) return NextResponse.json({ error: "delivery_unavailable" }, { status: 503 });

  const id = body.draftId ?? mailId();
  const message: MailMessage = {
    id,
    threadId: threadIdFromSubject(subject),
    direction: "out",
    folder: "sent",
    from: contactEmail,
    to,
    cc,
    bcc,
    subject,
    text,
    html,
    snippet: mailSnippet(text),
    isRead: true,
    createdAt: new Date().toISOString(),
    sentByAdmin: contactEmail,
    attachments: attachments.length ? attachmentsForStorage(attachments, true) : undefined,
  };
  try {
    await upsertMailMessage(message);
    await recordMailAudit("message_sent", { messageId: id, detail: to.join(", ") });
  } catch (err) {
    console.error("[admin/mail/send] store failed after delivery", err);
    return NextResponse.json(
      { error: "stored_after_send_failed", messageId: id, delivered: true },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, message });
}