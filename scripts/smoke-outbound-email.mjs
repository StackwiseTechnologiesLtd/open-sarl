#!/usr/bin/env node
/**
 * Send a one-off smoke email via Cloudflare Email Sending REST API.
 *
 *   CLOUDFLARE_API_TOKEN=… npm run mail:smoke-send
 *   npm run mail:smoke-send -- --to ohdearteddy@gmail.com
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

function loadDotEnv() {
  const path = resolve(ROOT, ".env");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(line.trim());
    if (!m || process.env[m[1]] != null) continue;
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

function parseArgs(argv) {
  let to = "ohdearteddy@gmail.com";
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--to" && argv[i + 1]) {
      to = argv[++i];
    }
  }
  return { to };
}

loadDotEnv();
const { to } = parseArgs(process.argv.slice(2));

const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
if (!token) {
  console.error("Set CLOUDFLARE_API_TOKEN (Email Sending: Edit).");
  process.exit(1);
}

const accountId =
  process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ||
  (await (async () => {
    const res = await fetch("https://api.cloudflare.com/client/v4/accounts?per_page=1", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    const id = data?.result?.[0]?.id;
    if (!id) {
      console.error("Could not resolve account id; set CLOUDFLARE_ACCOUNT_ID.");
      process.exit(1);
    }
    return id;
  })());

const from =
  process.env.CONTACT_EMAIL_FROM?.replace(/.*<([^>]+)>.*/, "$1")?.trim() || "contact@opensarl.com";
const fromName = "OPEN SARL";

const body = {
  from: { address: from, name: fromName },
  to,
  subject: "OPEN — local / Cloudflare Email smoke test",
  text: "Shared webmail and outbound are on Cloudflare Email Service (no Resend).",
  html: "<p>Shared webmail and outbound are on <strong>Cloudflare Email Service</strong> (no Resend).</p>",
  reply_to: "contact@opensarl.com",
};

const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

const data = await res.json();
if (!res.ok || data.success === false) {
  console.error("Send failed:", res.status, JSON.stringify(data, null, 2));
  process.exit(1);
}

console.log("Sent OK:", data.result?.message_id ?? data);