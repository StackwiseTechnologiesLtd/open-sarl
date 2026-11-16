import { adminCookie, resolveAdminSessionSecret } from "@/lib/admin-config";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let ok = 0;
  for (let i = 0; i < a.length; i++) ok |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return ok === 0;
}

export async function adminHmacSign(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return bytesToBase64Url(new Uint8Array(sig));
}

/** Issue a signed session value (expiry unix ms). */
export async function createAdminSessionValue(): Promise<string | null> {
  const secret = resolveAdminSessionSecret();
  if (!secret) return null;
  const exp = String(Date.now() + adminCookie.maxAge * 1000);
  const sig = await adminHmacSign(exp, secret);
  return `${exp}.${sig}`;
}

export async function verifyAdminSessionValue(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = resolveAdminSessionSecret();
  if (!secret) return false;

  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const exp = Number(payload);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;

  const expected = await adminHmacSign(payload, secret);
  return timingSafeEqualStr(sig, expected);
}