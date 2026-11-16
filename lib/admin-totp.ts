import { authenticator } from "otplib";
import { resolveAdminTotpSecret } from "@/lib/admin-config";

authenticator.options = { window: 1 };

export function verifyAdminOtp(code: string): boolean {
  const secret = resolveAdminTotpSecret();
  if (!secret) return false;
  const normalized = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;
  try {
    return authenticator.check(normalized, secret);
  } catch {
    return false;
  }
}