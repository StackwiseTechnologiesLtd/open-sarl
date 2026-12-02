import { sendViaCloudflareEmail } from "@/lib/mail/cloudflare-email";
import { contactEmail } from "@/lib/site";

export type OutboundMail = {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

function mailFrom(): string {
  return process.env.MAIL_FROM?.trim() || process.env.CONTACT_EMAIL_FROM?.trim() || `OPEN SARL <${contactEmail}>`;
}

export async function sendOutboundMail(payload: OutboundMail): Promise<boolean> {
  return sendViaCloudflareEmail({
    ...payload,
    from: mailFrom(),
    replyTo: payload.replyTo ?? contactEmail,
  });
}