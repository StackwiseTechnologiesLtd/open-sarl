#!/usr/bin/env node
/**
 * Remote D1 mail row counts (requires wrangler auth).
 * Usage: npm run mail:d1-count
 */
import { execSync } from "node:child_process";

const sql = "SELECT folder, COUNT(*) as n FROM mail_messages GROUP BY folder";
const out = execSync(
  `npx wrangler d1 execute open-sarl-mail --remote --command ${JSON.stringify(sql)}`,
  { encoding: "utf8" },
);
console.log(out);