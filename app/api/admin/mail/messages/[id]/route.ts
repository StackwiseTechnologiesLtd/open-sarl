import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-api-auth";
import { getMailMessage, patchMailMessage, recordMailAudit } from "@/lib/mail/store";
import { mailFolders, type MailFolder } from "@/lib/mail/types";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  const { id } = await params;
  const message = await getMailMessage(id);
  if (!message) return NextResponse.json({ error: "not_found" }, { status: 404 });

  return NextResponse.json({ message });
}

export async function PATCH(request: Request, { params }: Params) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  const { id } = await params;
  let body: { isRead?: boolean; folder?: MailFolder };
  try {
    body = (await request.json()) as { isRead?: boolean; folder?: MailFolder };
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const patch: { isRead?: boolean; folder?: MailFolder } = {};
  if (typeof body.isRead === "boolean") patch.isRead = body.isRead;
  if (body.folder && (mailFolders as readonly string[]).includes(body.folder)) patch.folder = body.folder;

  const updated = await patchMailMessage(id, patch);
  if (!updated) return NextResponse.json({ error: "not_found" }, { status: 404 });

  if (patch.isRead === true) await recordMailAudit("message_read", { messageId: id });
  if (patch.folder) await recordMailAudit("folder_move", { messageId: id, detail: patch.folder });

  return NextResponse.json({ message: updated });
}