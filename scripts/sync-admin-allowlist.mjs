#!/usr/bin/env node
/**
 * Push ADMIN_ALLOWED_EMAILS + OTP from addresses to open-sarl (no full .env required).
 *
 *   npm run secrets:allowlist
 *   ADMIN_ALLOWED_EMAILS="a@x.com,b@y.com" npm run secrets:allowlist
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const wrangler = resolve(ROOT, "node_modules/wrangler/bin/wrangler.js");

const allowlist =
  process.env.ADMIN_ALLOWED_EMAILS?.trim() ||
  "contact@opensarl.com,deancin@gmail.com,tshikombadaniel@gmail.com";

const adminFrom = process.env.ADMIN_EMAIL_FROM?.trim() || "OPEN Admin <noreply@opensarl.com>";
const contactFrom = process.env.CONTACT_EMAIL_FROM?.trim() || "OPEN SARL <contact@opensarl.com>";
const mailFrom = process.env.MAIL_FROM?.trim() || "OPEN SARL <contact@opensarl.com>";

function put(name, value, worker = "open-sarl") {
  const run = spawnSync(process.execPath, [wrangler, "secret", "put", name, "--name", worker], {
    cwd: ROOT,
    stdio: ["pipe", "inherit", "inherit"],
    env: process.env,
    input: value,
  });
  if (run.status !== 0) process.exit(run.status ?? 1);
}

console.log(`Updating open-sarl allowlist (${allowlist.split(",").length} addresses)…`);
put("ADMIN_ALLOWED_EMAILS", allowlist);
put("ADMIN_EMAIL_FROM", adminFrom);
put("CONTACT_EMAIL_FROM", contactFrom);
put("MAIL_FROM", mailFrom);
console.log("Done. Redeploy if you changed app code: npm run deploy:vinext");