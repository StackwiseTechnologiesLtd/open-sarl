import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/admin-api-auth";
import { listMailMessages, mailFolderCounts } from "@/lib/mail/store";
import type { MailFolder } from "@/lib/mail/types";
import { mailFolders } from "@/lib/mail/types";

function parseFolder(value: string | null): MailFolder {
  if (value && (mailFolders as readonly string[]).includes(value)) return value as MailFolder;
  return "inbox";
}

export async function GET(request: Request) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  const url = new URL(request.url);
  const folder = parseFolder(url.searchParams.get("folder"));
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 50), 100);
  const cursor = url.searchParams.get("cursor") ?? undefined;

  const [list, counts] = await Promise.all([
    listMailMessages({ folder, limit, cursor }),
    mailFolderCounts(),
  ]);

  return NextResponse.json({ ...list, counts });
}