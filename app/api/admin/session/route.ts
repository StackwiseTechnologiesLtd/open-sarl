import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookie, isAdminAuthDisabled, isAdminAuthConfigured } from "@/lib/admin-config";
import { verifyAdminSessionValue } from "@/lib/admin-session";

export async function GET() {
  if (isAdminAuthDisabled()) {
    return NextResponse.json({ authenticated: true, mode: "disabled" });
  }
  if (!isAdminAuthConfigured()) {
    return NextResponse.json({ authenticated: false, mode: "unconfigured" });
  }
  const token = (await cookies()).get(adminCookie.name)?.value;
  return NextResponse.json({
    authenticated: await verifyAdminSessionValue(token),
    mode: "email_otp",
  });
}