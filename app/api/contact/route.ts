import { NextResponse } from "next/server";
import { parseContactInquiry } from "@/lib/contact-inquiry";
import { sendContactInquiry } from "@/lib/contact-mail";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const parsed = parseContactInquiry(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  if (parsed.data.email === "bot@invalid.invalid") {
    return NextResponse.json({ ok: true });
  }

  const sent = await sendContactInquiry(parsed.data);
  if (!sent) {
    return NextResponse.json({ error: "delivery_unavailable" }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}