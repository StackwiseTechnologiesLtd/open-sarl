import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-api-auth";
import { listMailTemplatesWithSignatures } from "@/lib/mail/signatures-store";

export async function GET() {
  const denied = await requireAdminApiSession();
  if (denied) return denied;
  const items = await listMailTemplatesWithSignatures();
  return NextResponse.json({ items });
}