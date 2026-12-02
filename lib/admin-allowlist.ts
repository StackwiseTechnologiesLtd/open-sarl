import { contactEmail } from "@/lib/site";
import { workerEnvString } from "@/lib/worker-env";

export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getAdminAllowedEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS?.trim();
  if (!raw) {
    if (process.env.NODE_ENV === "development") return [contactEmail];
    return [];
  }
  return [...new Set(raw.split(/[,;\s]+/).map(normalizeAdminEmail).filter(Boolean))];
}

export function isAdminEmailAllowed(email: string): boolean {
  const normalized = normalizeAdminEmail(email);
  return getAdminAllowedEmails().includes(normalized);
}