import { contactEmail } from "@/lib/site";
import { workerEnvIsDevelopment, workerEnvString } from "@/lib/worker-env";

/** Default allowlist when unset in dev (preview). Production always uses Worker secrets. */
export const defaultDevAdminEmails = [
  contactEmail,
  "deancin@gmail.com",
  "tshikombadaniel@gmail.com",
] as const;

export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getAdminAllowedEmails(): string[] {
  const raw = workerEnvString("ADMIN_ALLOWED_EMAILS");
  if (!raw) {
    if (workerEnvIsDevelopment()) return [...defaultDevAdminEmails];
    return [];
  }
  return [...new Set(raw.split(/[,;\s]+/).map(normalizeAdminEmail).filter(Boolean))];
}

export function isAdminEmailAllowed(email: string): boolean {
  const normalized = normalizeAdminEmail(email);
  return getAdminAllowedEmails().includes(normalized);
}