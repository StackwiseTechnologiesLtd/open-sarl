import { base64ToBytes, type OutboundAttachmentInput } from "@/lib/mail/attachments";
import { parseFromAddress } from "@/lib/mail/parse-from";
import { resolveEmailBinding, type CloudflareEmailBinding } from "@/lib/mail/runtime-email";

export type CloudflareOutboundMail = {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html?: string;
  text: string;
  from: string;
  replyTo?: string;
  attachments?: OutboundAttachmentInput[];
};

export function isMailDevLogEnabled(): boolean {
  if (process.env.MAIL_DEV_LOG === "1" || process.env.MAIL_DEV_LOG === "true") return true;
  return process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
}

export async function isCloudflareEmailAvailable(): Promise<boolean> {
  const binding = await resolveEmailBinding();
  return binding != null;
}

export async function sendViaCloudflareEmail(payload: CloudflareOutboundMail): Promise<boolean> {
  const binding = await resolveEmailBinding();
  if (!binding) {
    if (isMailDevLogEnabled()) {
      console.info("[cloudflare-email]", payload.subject, { to: payload.to, from: payload.from }, payload.text);
      return true;
    }
    return false;
  }

  const from = parseFromAddress(payload.from);
  const message: Parameters<CloudflareEmailBinding["send"]>[0] = {
    from,
    to: payload.to.length === 1 ? payload.to[0]! : payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html ?? undefined,
    cc: payload.cc?.length ? payload.cc : undefined,
    bcc: payload.bcc?.length ? payload.bcc : undefined,
    replyTo: payload.replyTo ? parseFromAddress(payload.replyTo).email : undefined,
    attachments: payload.attachments?.map((a) => ({
      filename: a.filename,
      type: a.mimeType,
      disposition: "attachment" as const,
      content: base64ToBytes(a.contentBase64),
    })),
  };

  try {
    await binding.send(message);
    return true;
  } catch (err) {
    console.error("[cloudflare-email] send failed", err);
    return false;
  }
}