import { sendViaCloudflareEmail, isMailDevLogEnabled } from "@/lib/mail/cloudflare-email";
import { workerEnvString } from "@/lib/worker-env";
import { mailSubject } from "@/lib/i18n";
import { contactEmail, siteUrl } from "@/lib/site";
import type { ContactInquiryPayload } from "@/lib/contact-inquiry";
import { isContactDevLogEnabled } from "@/lib/contact-inquiry";

function contactEmailFrom(): string {
  return (
    workerEnvString("CONTACT_EMAIL_FROM") ||
    workerEnvString("ADMIN_EMAIL_FROM") ||
    "OPEN SARL <contact@opensarl.com>"
  );
}

export async function sendContactInquiry(payload: ContactInquiryPayload): Promise<boolean> {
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

  const sent = await sendViaCloudflareEmail({
    from: contactEmailFrom(),
    to: [contactEmail],
    replyTo: payload.email,
    subject: emailSubject,
    text,
  });

  if (sent) return true;
  if (isContactDevLogEnabled() || isMailDevLogEnabled()) {
    console.info("[contact]", emailSubject, text);
    return true;
  }
  return false;
}