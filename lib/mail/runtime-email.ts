type EmailAttachmentPart = {
  filename: string;
  content: ArrayBuffer | Uint8Array | string;
  type?: string;
  disposition?: "attachment" | "inline" | string;
  contentId?: string;
};

type EmailSendPayload = {
  to: string | string[];
  cc?: string[];
  bcc?: string[];
  from: string | { email: string; name?: string };
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string | { email: string; name?: string };
  attachments?: EmailAttachmentPart[];
};

export type CloudflareEmailBinding = {
  send(payload: EmailSendPayload): Promise<{ messageId?: string }>;
};

type WorkersEnv = { EMAIL?: CloudflareEmailBinding };

export async function resolveEmailBinding(): Promise<CloudflareEmailBinding | null> {
  const g = globalThis as typeof globalThis & {
    EMAIL?: CloudflareEmailBinding;
    env?: WorkersEnv;
  };
  if (g.EMAIL) return g.EMAIL;
  if (g.env?.EMAIL) return g.env.EMAIL;
  try {
    const mod = (await import("cloudflare:workers")) as { env?: WorkersEnv };
    return mod.env?.EMAIL ?? null;
  } catch {
    return null;
  }
}