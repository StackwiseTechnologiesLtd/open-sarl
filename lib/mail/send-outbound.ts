import type { OutboundAttachmentInput } from "@/lib/mail/attachments";
import { sendViaCloudflareEmail } from "@/lib/mail/cloudflare-email";
import { contactEmail } from "@/lib/site";
import { workerEnvString } from "@/lib/worker-env";

export type OutboundMail = {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: OutboundAttachmentInput[];
};

function mailFrom(): string {
  return (
    workerEnvString("MAIL_FROM") ||
    workerEnvString("CONTACT_EMAIL_FROM") ||
    `OPEN SARL <${contactEmail}>`
  );
}

export async function sendOutboundMail(payload: OutboundMail): Promise<boolean> {
  return sendViaCloudflareEmail({
    ...payload,
    from: mailFrom(),
    replyTo: payload.replyTo ?? contactEmail,
  });
}