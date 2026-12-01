import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-api-auth";
import { defaultMailTemplates } from "@/lib/mail/templates";

export async function GET() {
  const denied = await requireAdminApiSession();
  if (denied) return denied;
  return NextResponse.json({ items: defaultMailTemplates });
}