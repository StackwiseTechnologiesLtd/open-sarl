/// <reference types="@cloudflare/workers-types" />
import PostalMime from "postal-mime";

export type MailWorkerEnv = {
  MAIL_INGEST_URL: string;
  MAIL_INGEST_SECRET: string;
};

export default {
  async email(message: ForwardableEmailMessage, env: MailWorkerEnv): Promise<void> {
    const raw = await new Response(message.raw).arrayBuffer();
    const parsed = await PostalMime.parse(raw);

    const ingestUrl = env.MAIL_INGEST_URL?.trim();
    const secret = env.MAIL_INGEST_SECRET?.trim();
    if (!ingestUrl || !secret) {
      console.error("[open-sarl-mail] MAIL_INGEST_URL or MAIL_INGEST_SECRET missing");
      await message.setReject("Mail ingest not configured");
      return;
    }

    const to = parsed.to?.map((a) => a.address).filter(Boolean) as string[] | undefined;
    const from = parsed.from?.address ?? message.from;
    const res = await fetch(ingestUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        cc: parsed.cc?.map((a) => a.address),
        subject: parsed.subject ?? "",
        text: parsed.text ?? "",
        html: parsed.html ?? "",
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[open-sarl-mail] ingest failed", res.status, detail.slice(0, 200));
      await message.setReject("Temporary failure");
    }
  },
} satisfies ExportedHandler<MailWorkerEnv>;