import type { D1Database } from "@cloudflare/workers-types";

type WorkersEnv = { MAIL_DB?: D1Database };

export async function resolveMailDb(): Promise<D1Database | null> {
  const g = globalThis as typeof globalThis & { MAIL_DB?: D1Database; env?: WorkersEnv };
  if (g.MAIL_DB) return g.MAIL_DB;
  if (g.env?.MAIL_DB) return g.env.MAIL_DB;
  try {
    const mod = (await import("cloudflare:workers")) as { env?: WorkersEnv };
    return mod.env?.MAIL_DB ?? null;
  } catch {
    return null;
  }
}