import { getAdminAllowedEmails } from "@/lib/admin-allowlist";
import { isMailDevLogEnabled } from "@/lib/mail/cloudflare-email";
import { workerEnvIsDevelopment, workerEnvString } from "@/lib/worker-env";

const SESSION_COOKIE = "open_admin_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 12; // 12 hours
const OTP_CHALLENGE_COOKIE = "open_admin_otp";
const OTP_CHALLENGE_MAX_AGE_SEC = 60 * 10;

export const adminCookie = {
  name: SESSION_COOKIE,
  maxAge: SESSION_MAX_AGE_SEC,
  path: "/",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

export const adminOtpChallengeCookie = {
  name: OTP_CHALLENGE_COOKIE,
  maxAge: OTP_CHALLENGE_MAX_AGE_SEC,
  path: "/",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

function isVinextMailPreview(): boolean {
  return import.meta.env?.VITE_MAIL_PREVIEW === "1";
}

export function isAdminAuthDisabled(): boolean {
  if (isVinextMailPreview()) return true;
  const flag = workerEnvString("ADMIN_AUTH_DISABLED");
  return flag === "1" || flag === "true";
}

export function isAdminEmailDevLogEnabled(): boolean {
  const flag = workerEnvString("ADMIN_EMAIL_DEV_LOG");
  if (flag === "1" || flag === "true") return true;
  if (flag === "0" || flag === "false") return false;
  return workerEnvIsDevelopment();
}

/** Production Worker ships with the Cloudflare `EMAIL` send binding (`wrangler.jsonc`). */
export function isAdminEmailDeliveryConfigured(): boolean {
  if (process.env.NODE_ENV === "production") return true;
  return isAdminEmailDevLogEnabled() || isMailDevLogEnabled();
}

export function isAdminAuthConfigured(): boolean {
  if (isAdminAuthDisabled()) return false;
  return Boolean(
    resolveAdminSessionSecret() &&
      getAdminAllowedEmails().length > 0 &&
      isAdminEmailDeliveryConfigured(),
  );
}

export function getAdminSessionSecret(): string | undefined {
  return workerEnvString("ADMIN_SESSION_SECRET");
}

/** Dev/test fallback so local work does not require env on first clone. */
export function resolveAdminSessionSecret(): string | undefined {
  const configured = getAdminSessionSecret();
  if (configured) return configured;
  if (workerEnvIsDevelopment()) {
    return "open-dev-admin-session-secret-change-me";
  }
  return undefined;
}