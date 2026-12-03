import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-api-auth";
import {
  deleteMailSignature,
  isBuiltinSignatureId,
  restoreBuiltinSignature,
  upsertMailSignature,
} from "@/lib/mail/signatures-store";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  const { id } = await params;
  let body: { title?: string; html?: string; text?: string; restore?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  if (body.restore) {
    if (!isBuiltinSignatureId(id)) {
      return NextResponse.json({ error: "not_builtin" }, { status: 400 });
    }
    await restoreBuiltinSignature(id);
    return NextResponse.json({ ok: true });
  }

  try {
    const item = await upsertMailSignature({
      id,
      title: body.title ?? "",
      html: body.html ?? "",
      text: body.text,
    });
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  const { id } = await params;
  const ok = await deleteMailSignature(id);
  if (!ok) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}