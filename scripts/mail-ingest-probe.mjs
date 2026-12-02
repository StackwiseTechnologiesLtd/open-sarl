#!/usr/bin/env node
/**
 * Test POST /api/mail/ingest against production (or MAIL_INGEST_URL).
 * Usage: MAIL_INGEST_SECRET=xxx npm run mail:ingest-probe
 */
import { readFileSync, existsSync } from "node:fs";

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (!m || process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

loadEnvFile(".env");

const url = process.env.MAIL_INGEST_URL?.trim() || "https://opensarl.com/api/mail/ingest";
const secret = process.env.MAIL_INGEST_SECRET?.trim();
if (!secret) {
  console.error("Set MAIL_INGEST_SECRET in .env or the environment.");
  process.exit(1);
}

const res = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${secret}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    from: "probe@opensarl.com",
    to: ["contact@opensarl.com"],
    subject: "Ingest probe",
    text: "Probe from mail-ingest-probe.mjs",
  }),
});

const text = await res.text();
console.log(res.status, text);
process.exit(res.ok ? 0 : 1);