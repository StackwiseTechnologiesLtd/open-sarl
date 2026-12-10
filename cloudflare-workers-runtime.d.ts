/** Vinext / Worker runtime import; types are generated locally under .cloudflare/ (gitignored). */
declare module "cloudflare:workers" {
  import type { D1Database } from "@cloudflare/workers-types";

  export const env: {
    MAIL_DB?: D1Database;
    EMAIL?: { send: (message: unknown) => Promise<void> };
    [binding: string]: unknown;
  };
}