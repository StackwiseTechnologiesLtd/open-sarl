#!/usr/bin/env node
/**
 * POST a sample message to the local ingest API (dev only; no auth when MAIL_INGEST_SECRET unset).
 *
 *   npm run dev:vinext
 *   npm run mail:seed-dev
 */
const base = process.env.MAIL_SEED_URL?.trim() || "http://localhost:3001";
const secret = process.env.MAIL_INGEST_SECRET?.trim();

const headers = { "Content-Type": "application/json" };
if (secret) headers.Authorization = `Bearer ${secret}`;

const body = {
  from: "demo.partner@example.com",
  to: ["contact@opensarl.com"],
  subject: "Demo — shared webmail inbox",
  text: "This is a local dev message. Open /fr/admin/mail after signing in.",
  html: "<p>This is a local dev message. Open <strong>/fr/admin/mail</strong> after signing in.</p>",
};

const res = await fetch(`${base}/api/mail/ingest`, {
  method: "POST",
  headers,
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error("Ingest failed:", res.status, text);
  process.exit(1);
}
console.log("Ingest OK:", text);