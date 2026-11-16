import {
  adminOtpChallengeCookie,
  resolveAdminSessionSecret,
} from "@/lib/admin-config";
import { normalizeAdminEmail } from "@/lib/admin-allowlist";
import { adminHmacSign, timingSafeEqualStr } from "@/lib/admin-session";

const OTP_TTL_MS = adminOtpChallengeCookie.maxAge * 1000;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToString(value: string): string | null {
  try {
    const pad = value.length % 4 === 0 ? "" : "=".repeat(4 - (value.length % 4));
    const b64 = value.replace(/-/g, "+").replace(/_/g, "/") + pad;
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

type ChallengePayload = {
  e: string;
  x: number;
  h: string;
};

function parseChallengePayload(raw: string): ChallengePayload | null {
  try {
    const data = JSON.parse(raw) as ChallengePayload;
    if (typeof data.e !== "string" || typeof data.x !== "number" || typeof data.h !== "string") {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

async function codeHash(email: string, code: string, exp: number, secret: string): Promise<string> {
  return adminHmacSign(`${email}\n${code}\n${exp}`, secret);
}

export function generateAdminEmailOtp(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000;
  return String(n).padStart(6, "0");
}

/** Signed challenge cookie value (email + expiry + code hash). */
export async function createAdminOtpChallengeValue(
  email: string,
  code: string,
): Promise<string | null> {
  const secret = resolveAdminSessionSecret();
  if (!secret) return null;
  const e = normalizeAdminEmail(email);
  const x = Date.now() + OTP_TTL_MS;
  const h = await codeHash(e, code, x, secret);
  const payloadJson = JSON.stringify({ e, x, h } satisfies ChallengePayload);
  const payloadB64 = bytesToBase64Url(new TextEncoder().encode(payloadJson));
  const sig = await adminHmacSign(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export async function verifyAdminOtpChallenge(
  token: string | undefined,
  email: string,
  code: string,
): Promise<boolean> {
  if (!token) return false;
  const secret = resolveAdminSessionSecret();
  if (!secret) return false;

  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const payloadB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);

  const expectedSig = await adminHmacSign(payloadB64, secret);
  if (!timingSafeEqualStr(sig, expectedSig)) return false;

  const raw = base64UrlToString(payloadB64);
  if (!raw) return false;
  const data = parseChallengePayload(raw);
  if (!data) return false;

  if (data.x < Date.now()) return false;

  const e = normalizeAdminEmail(email);
  if (e !== data.e) return false;

  const digits = code.replace(/\D/g, "");
  if (digits.length !== 6) return false;

  const expectedH = await codeHash(e, digits, data.x, secret);
  return timingSafeEqualStr(data.h, expectedH);
}