import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-api-auth";
import { listMailSignatures, upsertMailSignature } from "@/lib/mail/signatures-store";

export async function GET() {
  const denied = await requireAdminApiSession();
  if (denied) return denied;
  const items = await listMailSignatures();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  let body: { title?: string; html?: string; text?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  try {
    const item = await upsertMailSignature({
      title: body.title ?? "",
      html: body.html ?? "",
      text: body.text,
    });
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }
}