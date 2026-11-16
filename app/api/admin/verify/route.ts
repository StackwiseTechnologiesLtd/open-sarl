import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  adminCookie,
  adminOtpChallengeCookie,
  isAdminAuthConfigured,
  isAdminAuthDisabled,
} from "@/lib/admin-config";
import { normalizeAdminEmail } from "@/lib/admin-allowlist";
import { createAdminSessionValue } from "@/lib/admin-session";
import { verifyAdminOtpChallenge } from "@/lib/admin-email-otp";

export async function POST(request: Request) {
  if (isAdminAuthDisabled()) {
    return NextResponse.json({ ok: true });
  }
  if (!isAdminAuthConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  let body: { email?: string; code?: string };
  try {
    body = (await request.json()) as { email?: string; code?: string };
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? normalizeAdminEmail(body.email) : "";
  const code = typeof body.code === "string" ? body.code : "";
  if (!email || !code) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const challenge = (await cookies()).get(adminOtpChallengeCookie.name)?.value;
  if (!(await verifyAdminOtpChallenge(challenge, email, code))) {
    return NextResponse.json({ error: "invalid_code" }, { status: 401 });
  }

  const session = await createAdminSessionValue();
  if (!session) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(adminCookie.name, session, {
    httpOnly: adminCookie.httpOnly,
    secure: adminCookie.secure,
    sameSite: adminCookie.sameSite,
    path: adminCookie.path,
    maxAge: adminCookie.maxAge,
  });
  res.cookies.set(adminOtpChallengeCookie.name, "", {
    httpOnly: adminOtpChallengeCookie.httpOnly,
    secure: adminOtpChallengeCookie.secure,
    sameSite: adminOtpChallengeCookie.sameSite,
    path: adminOtpChallengeCookie.path,
    maxAge: 0,
  });
  return res;
}