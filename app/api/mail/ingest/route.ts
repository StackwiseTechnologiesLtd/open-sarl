import { NextResponse } from "next/server";
import { ingestInboundMail } from "@/lib/mail/ingest";

function ingestAuthorized(request: Request): boolean {
  const secret = process.env.MAIL_INGEST_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV === "development";
  const header = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  return header === secret;
}

export async function POST(request: Request) {
  if (!ingestAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const from = typeof raw.from === "string" ? raw.from : "";
  if (!from) return NextResponse.json({ error: "missing_from" }, { status: 400 });

  const to = Array.isArray(raw.to) ? raw.to.filter((x): x is string => typeof x === "string") : undefined;
  const cc = Array.isArray(raw.cc) ? raw.cc.filter((x): x is string => typeof x === "string") : undefined;
  const subject = typeof raw.subject === "string" ? raw.subject : "";
  const text = typeof raw.text === "string" ? raw.text : undefined;
  const html = typeof raw.html === "string" ? raw.html : undefined;

  const message = await ingestInboundMail({ from, to, cc, subject, text, html });
  return NextResponse.json({ ok: true, id: message.id });
}