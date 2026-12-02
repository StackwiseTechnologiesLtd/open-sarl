/** Mirrors server preview bypass for client routing (vinext `dev:mail`). */
export function isAdminAuthDisabledClient(): boolean {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_MAIL_PREVIEW === "1") return true;
  return false;
}