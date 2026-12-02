#!/usr/bin/env node
/**
 * Push production Worker secrets from a local .env file to Cloudflare.
 *
 * Usage:
 *   npm run secrets:push              # reads .env in repo root
 *   npm run secrets:push -- --dry-run
 *   node scripts/push-worker-secrets.mjs --env-file .env.production
 *
 * Auth: wrangler login or CLOUDFLARE_API_TOKEN (Workers Scripts Edit).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const WORKER_NAME = process.env.CLOUDFLARE_WORKER_NAME?.trim() || "open-sarl";

/** Always required in .env before push. */
const REQUIRED_SECRET_KEYS = [
  "ADMIN_ALLOWED_EMAILS",
  "ADMIN_SESSION_SECRET",
  "ADMIN_EMAIL_FROM",
  "CONTACT_EMAIL_FROM",
];

/** Pushed when set; skip silently when empty (may already exist on the Worker). */
const OPTIONAL_SECRET_KEYS = ["MAIL_INGEST_SECRET"];

const SECRET_KEYS = [...REQUIRED_SECRET_KEYS, ...OPTIONAL_SECRET_KEYS];

/** Never upload these even if present in .env */
const NEVER_PUSH = new Set([
  "CONTACT_DEV_LOG",
  "ADMIN_EMAIL_DEV_LOG",
  "ADMIN_AUTH_DISABLED",
]);

function parseArgs(argv) {
  let envFile = resolve(ROOT, ".env");
  let dryRun = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") dryRun = true;
    else if (arg === "--env-file" && argv[i + 1]) {
      envFile = resolve(ROOT, argv[++i]);
    } else if (arg === "-h" || arg === "--help") {
      console.log(`Usage: push-worker-secrets.mjs [--env-file <path>] [--dry-run]

Worker: ${WORKER_NAME}
Keys:   ${SECRET_KEYS.join(", ")}`);
      process.exit(0);
    }
  }
  return { envFile, dryRun };
}

function parseEnvFile(content) {
  const out = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function wranglerBin() {
  return resolve(ROOT, "node_modules/wrangler/bin/wrangler.js");
}

function main() {
  const { envFile, dryRun } = parseArgs(process.argv.slice(2));

  if (!existsSync(envFile)) {
    console.error(
      `Missing ${envFile}. Copy .env.example to .env and fill in values.`,
    );
    process.exit(1);
  }

  const parsed = parseEnvFile(readFileSync(envFile, "utf8"));
  const payload = {};
  const missing = [];
  const skippedOptional = [];
  const skippedDev = [];

  for (const key of REQUIRED_SECRET_KEYS) {
    const value = parsed[key];
    if (value === undefined || value === "") missing.push(key);
    else payload[key] = value;
  }

  for (const key of OPTIONAL_SECRET_KEYS) {
    const value = parsed[key];
    if (value === undefined || value === "") skippedOptional.push(key);
    else payload[key] = value;
  }

  for (const key of Object.keys(parsed)) {
    if (NEVER_PUSH.has(key) && parsed[key]) skippedDev.push(key);
  }

  if (missing.length) {
    console.error(
      `These keys are empty or missing in ${envFile}: ${missing.join(", ")}`,
    );
    process.exit(1);
  }

  if (skippedOptional.length) {
    console.warn(
      `Skipped optional empty keys (unchanged on Worker): ${skippedOptional.join(", ")}`,
    );
  }

  if (skippedDev.length) {
    console.warn(
      `Note: dev-only vars in .env are not pushed: ${skippedDev.join(", ")}`,
    );
  }

  console.log(
    `Worker "${WORKER_NAME}": ${Object.keys(payload).length} secret(s) from ${envFile}`,
  );

  if (dryRun) {
    console.log("Dry run — would push:", Object.keys(payload).join(", "));
    process.exit(0);
  }

  const dir = mkdtempSync(resolve(tmpdir(), "open-sarl-secrets-"));
  const jsonPath = resolve(dir, "secrets.json");
  writeFileSync(jsonPath, JSON.stringify(payload, null, 2), { mode: 0o600 });

  try {
    const wrangler = wranglerBin();
    const args = ["secret", "bulk", jsonPath, "--name", WORKER_NAME];
    const run = spawnSync(process.execPath, [wrangler, ...args], {
      cwd: ROOT,
      stdio: "inherit",
      env: process.env,
    });
    if (run.status !== 0) {
      process.exit(run.status ?? 1);
    }
    console.log(`Secrets updated on "${WORKER_NAME}".`);

    const ingestSecret = payload.MAIL_INGEST_SECRET;
    if (ingestSecret) {
      const mailArgs = ["secret", "put", "MAIL_INGEST_SECRET", "--name", "open-sarl-mail"];
      const mailRun = spawnSync(process.execPath, [wrangler, ...mailArgs], {
        cwd: ROOT,
        stdio: ["pipe", "inherit", "inherit"],
        env: process.env,
        input: ingestSecret,
      });
      if (mailRun.status !== 0) {
        console.error(
          "Failed to sync MAIL_INGEST_SECRET to open-sarl-mail — run:\n" +
            '  npx wrangler secret put MAIL_INGEST_SECRET --name open-sarl-mail',
        );
        process.exit(mailRun.status ?? 1);
      }
      console.log('Synced MAIL_INGEST_SECRET to "open-sarl-mail".');
    }
  } finally {
    try {
      unlinkSync(jsonPath);
    } catch {
      /* ignore */
    }
  }
}

main();