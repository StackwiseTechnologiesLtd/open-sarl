import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminCookie, isAdminAuthDisabled, isAdminAuthConfigured } from "@/lib/admin-config";
import { verifyAdminSessionValue } from "@/lib/admin-session";

export async function requireAdminApiSession(): Promise<NextResponse | null> {
  if (isAdminAuthDisabled()) return null;
  if (!isAdminAuthConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const token = (await cookies()).get(adminCookie.name)?.value;
  const ok = await verifyAdminSessionValue(token);
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return null;
}