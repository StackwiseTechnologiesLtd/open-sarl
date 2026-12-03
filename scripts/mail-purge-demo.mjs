#!/usr/bin/env node
/**
 * Remove dev/ops test messages from mail store (D1 and optional file store).
 *
 *   npm run mail:purge-demo              # local D1
 *   npm run mail:purge-demo -- --remote  # production D1
 *   npm run mail:purge-demo -- --file    # .data/mail/store.json
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const args = new Set(process.argv.slice(2));
const remote = args.has("--remote");
const fileOnly = args.has("--file");
const local = !remote && !fileOnly;

const DEMO_FROM = [
  "probe@opensarl.com",
  "verify@gmail.com",
  "demo.partner@example.com",
];

const DEMO_SUBJECTS = ["Ingest probe", "post-fix verify", "Demo — shared webmail inbox"];

const DELETE_SQL = `DELETE FROM mail_messages WHERE from_addr IN ('probe@opensarl.com','verify@gmail.com','demo.partner@example.com') OR subject IN ('Ingest probe','post-fix verify','Demo — shared webmail inbox') OR subject LIKE 'Demo —%'`;

function isDemoMessage(m) {
  const from = (m.from_addr ?? m.from ?? "").toLowerCase();
  const subject = (m.subject ?? "").trim();
  if (DEMO_FROM.some((a) => from === a.toLowerCase())) return true;
  if (DEMO_SUBJECTS.includes(subject)) return true;
  if (subject.startsWith("Demo —")) return true;
  return false;
}

function purgeFileStore() {
  const base = process.env.MAIL_DATA_DIR?.trim() || path.join(process.cwd(), ".data", "mail");
  const file = path.join(base, "store.json");
  if (!existsSync(file)) {
    console.log("No file store at", file);
    return 0;
  }
  const data = JSON.parse(readFileSync(file, "utf8"));
  const before = data.messages?.length ?? 0;
  data.messages = (data.messages ?? []).filter((m) => !isDemoMessage(m));
  const removed = before - data.messages.length;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
  console.log(`File store: removed ${removed} message(s)`);
  return removed;
}

function purgeD1() {
  const flag = remote ? "--remote" : "--local";
  const out = execSync(
    `npx wrangler d1 execute open-sarl-mail ${flag} --command ${JSON.stringify(DELETE_SQL)}`,
    { encoding: "utf8" },
  );
  const changesMatch = out.match(/"changes":\s*(\d+)/);
  const changes = changesMatch ? Number(changesMatch[1]) : 0;
  console.log(`${remote ? "Remote" : "Local"} D1: deleted ${changes} message(s)`);
  return changes;
}

let total = 0;
if (fileOnly || local) total += purgeFileStore();
if (fileOnly) process.exit(0);
if (local || remote) total += purgeD1();
console.log(`Done. Removed ${total} demo row(s) total.`);