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
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    if (process.env.MAIL_DEV_LOG === "1" || process.env.NODE_ENV === "development") {
      console.info("[mail-outbound]", payload.subject, payload.to, payload.text);
      return true;
    }
    return false;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: mailFrom(),
      to: payload.to,
      cc: payload.cc?.length ? payload.cc : undefined,
      bcc: payload.bcc?.length ? payload.bcc : undefined,
      reply_to: payload.replyTo ? [payload.replyTo] : [contactEmail],
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    }),
  });

  return res.ok;
}