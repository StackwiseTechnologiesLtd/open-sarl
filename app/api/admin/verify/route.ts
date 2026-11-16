import { NextResponse } from "next/server";
import { adminCookie, isAdminAuthConfigured, isAdminAuthDisabled } from "@/lib/admin-config";
import { createAdminSessionValue } from "@/lib/admin-session";
import { verifyAdminOtp } from "@/lib/admin-totp";

export async function POST(request: Request) {
  if (isAdminAuthDisabled()) {
    return NextResponse.json({ ok: true });
  }
  if (!isAdminAuthConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  let body: { code?: string };
  try {
    body = (await request.json()) as { code?: string };
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code : "";
  if (!verifyAdminOtp(code)) {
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
  return res;
}