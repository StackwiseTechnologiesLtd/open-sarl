import { NextResponse } from "next/server";
import {
  adminOtpChallengeCookie,
  isAdminAuthConfigured,
  isAdminAuthDisabled,
} from "@/lib/admin-config";
import { isAdminEmailAllowed, normalizeAdminEmail } from "@/lib/admin-allowlist";
import { createAdminOtpChallengeValue, generateAdminEmailOtp } from "@/lib/admin-email-otp";
import { sendAdminLoginCode } from "@/lib/admin-mail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (isAdminAuthDisabled()) {
    return NextResponse.json({ ok: true });
  }
  if (!isAdminAuthConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const emailRaw = typeof body.email === "string" ? body.email : "";
  const email = normalizeAdminEmail(emailRaw);
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }

  if (!isAdminEmailAllowed(email)) {
    return NextResponse.json({ ok: true });
  }

  const code = generateAdminEmailOtp();
  const challenge = await createAdminOtpChallengeValue(email, code);
  if (!challenge) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const sent = await sendAdminLoginCode(email, code);
  if (!sent) {
    return NextResponse.json({ error: "send_failed" }, { status: 503 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(adminOtpChallengeCookie.name, challenge, {
    httpOnly: adminOtpChallengeCookie.httpOnly,
    secure: adminOtpChallengeCookie.secure,
    sameSite: adminOtpChallengeCookie.sameSite,
    path: adminOtpChallengeCookie.path,
    maxAge: adminOtpChallengeCookie.maxAge,
  });
  return res;
}