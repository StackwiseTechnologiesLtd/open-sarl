import { isValidEmailList, parseAddressList } from "@/lib/mail/addresses";

export type ComposeValidationError = "invalid_to" | "missing_subject" | "missing_body";

function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateComposeFields(to: string, subject: string, html: string): ComposeValidationError | null {
  const recipients = parseAddressList(to);
  if (!isValidEmailList(recipients)) return "invalid_to";
  if (!subject.trim()) return "missing_subject";
  if (!stripHtml(html)) return "missing_body";
  return null;
}