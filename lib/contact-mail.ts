import { mailSubject } from "@/lib/i18n";
import { contactEmail, siteUrl } from "@/lib/site";
import type { ContactInquiryPayload } from "@/lib/contact-inquiry";
import { isContactDevLogEnabled } from "@/lib/contact-inquiry";

function contactEmailFrom(): string {
  return process.env.CONTACT_EMAIL_FROM?.trim() || process.env.ADMIN_EMAIL_FROM?.trim() || "OPEN SARL <noreply@opensarl.com>";
}

export async function sendContactInquiry(payload: ContactInquiryPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const subjectLine = mailSubject(payload.locale, payload.kind);
  const emailSubject = `OPEN — ${subjectLine} · ${payload.name}`;

  const text = [
    "Nouveau message depuis le formulaire OPEN",
    "----------------------------------------",
    `Langue : ${payload.locale.toUpperCase()}`,
    `Motif : ${subjectLine} (${payload.kind})`,
    `Nom : ${payload.name}`,
    `Organisation : ${payload.organization || "—"}`,
    `E-mail : ${payload.email}`,
    `Téléphone : ${payload.phone || "—"}`,
    "",
    "Message",
    "-------",
    payload.message,
    "",
    `Source : ${siteUrl}/${payload.locale}/contact`,
  ].join("\n");

  if (!apiKey) {
    if (isContactDevLogEnabled()) {
      console.info("[contact]", emailSubject, text);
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
      from: contactEmailFrom(),
      to: [contactEmail],
      reply_to: [payload.email],
      subject: emailSubject,
      text,
    }),
  });

  return res.ok;
}