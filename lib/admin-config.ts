const SESSION_COOKIE = "open_admin_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 12; // 12 hours

export const adminCookie = {
  name: SESSION_COOKIE,
  maxAge: SESSION_MAX_AGE_SEC,
  path: "/",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

export function isAdminAuthDisabled(): boolean {
  return process.env.ADMIN_AUTH_DISABLED === "1" || process.env.ADMIN_AUTH_DISABLED === "true";
}

export function isAdminAuthConfigured(): boolean {
  if (isAdminAuthDisabled()) return false;
  return Boolean(resolveAdminSessionSecret() && resolveAdminTotpSecret());
}

export function getAdminSessionSecret(): string | undefined {
  const value = process.env.ADMIN_SESSION_SECRET?.trim();
  return value || undefined;
}

export function getAdminTotpSecret(): string | undefined {
  const value = process.env.ADMIN_TOTP_SECRET?.trim();
  return value || undefined;
}

/** Dev-only fallback so local work does not require env on first clone (still requires OTP from dev secret). */
export function resolveAdminSessionSecret(): string | undefined {
  if (getAdminSessionSecret()) return getAdminSessionSecret();
  if (process.env.NODE_ENV === "development") return "open-dev-admin-session-secret-change-me";
  return undefined;
}

export function resolveAdminTotpSecret(): string | undefined {
  if (getAdminTotpSecret()) return getAdminTotpSecret();
  if (process.env.NODE_ENV === "development") return "JBSWY3DPEHPK3PXP";
  return undefined;
}