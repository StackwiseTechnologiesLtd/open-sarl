# Cloudflare: opensarl.com + open-sarl Worker

This site deploys to the existing **`open-sarl`** Worker on Cloudflare via [vinext](https://vinext.dev/) (`npm run build:vinext` → `npm run deploy:vinext`).

## One-time: CLI auth

Deploy uses the **`cf`** CLI (installed by vinext init):

```bash
cf auth login
```

Alternatively set `CLOUDFLARE_API_TOKEN` with Workers Scripts edit + Account read permissions.

## Deploy

```bash
npm install
npm run build:vinext
npm run deploy:vinext
```

## Worker secrets (production)

Set on the `open-sarl` script (Dashboard → Workers → open-sarl → Settings → Variables, or `wrangler secret put`):

| Name | Purpose |
| --- | --- |
| `ADMIN_ALLOWED_EMAILS` | Admin OTP allowlist (comma-separated), e.g. `contact@opensarl.com,deancin@gmail.com,tshikombadaniel@gmail.com` |
| `ADMIN_SESSION_SECRET` | Long random string for session cookies |
| _(binding)_ | Outbound mail uses Worker `EMAIL` send binding (see `wrangler.jsonc`) |
| `ADMIN_EMAIL_FROM` | e.g. `OPEN Admin <noreply@opensarl.com>` |
| `CONTACT_EMAIL_FROM` | e.g. `OPEN SARL <noreply@opensarl.com>` |

Never commit real values; copy from `.env.example`.

### Sync from a local `.env` file

Wrangler is already a dev dependency. With `wrangler login` or `CLOUDFLARE_API_TOKEN` set:

```bash
cp .env.example .env   # fill in secrets locally (.env is gitignored)
npm run secrets:push   # uploads all production keys in one bulk request
npm run secrets:list   # verify names (values are hidden)
```

Options:

```bash
npm run secrets:push -- --dry-run
node scripts/push-worker-secrets.mjs --env-file .env.production
```

Override worker name: `CLOUDFLARE_WORKER_NAME=open-sarl npm run secrets:push`.

Dev-only variables (`CONTACT_DEV_LOG`, `ADMIN_EMAIL_DEV_LOG`, `ADMIN_AUTH_DISABLED`) in `.env` are never pushed.

## Routes and DNS (already applied)

- Zone routes: `opensarl.com/*` and `www.opensarl.com/*` → **`open-sarl`**
- Apex: proxied `A` on `opensarl.com` (Cloudflare)
- **`www` (manual)**: Dashboard → DNS — change `www` CNAME from `parkingpage.namecheap.com` to **`opensarl.com`** (proxied). Until then, apex works but `www` may still show parking.

Optional later: [Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) (remove conflicting apex/`www` DNS first).

## Email Routing + shared webmail (`contact@opensarl.com`)

Compliance setup: inbound mail is stored in **D1** and read in **`/[locale]/admin/mail`** (not in personal Gmail). OTP messages are sent **from** `noreply@opensarl.com` (`ADMIN_EMAIL_FROM`); webmail outbound uses `contact@opensarl.com` (`CONTACT_EMAIL_FROM` / `MAIL_FROM`).

**Production state (2026-12):** D1 `open-sarl-mail` migrated; **`open-sarl`** + **`open-sarl-mail`** deployed; Email Routing **enabled** (`status: ready`); apex MX `route{1,2,3}.mx.cloudflare.net`; SPF `include:_spf.mx.cloudflare.net`; rule **Webmail contact** → **`open-sarl-mail`**; `MAIL_INGEST_SECRET` on both Workers.

### 1. Cut over MX (Namecheap → Cloudflare)

**Done** — Namecheap **`eforward*`** MX removed; Cloudflare MX + SPF live. Verify:

```bash
dig @1.1.1.1 +short MX opensarl.com
npx wrangler email routing settings opensarl.com
```

Preview / re-apply Cloudflare records if needed:

```bash
npx wrangler email routing dns get opensarl.com
```

Then (this **removes** the current mail-forward MX):

```bash
npx wrangler email routing dns unlock opensarl.com
npx wrangler email routing enable opensarl.com
```

### 2. Send `contact@` to the mail Worker

In **Email Routing** → **Routing rules** → **Custom address** → `contact@opensarl.com` → **Send to a Worker** → **`open-sarl-mail`**.

Or create the rule with Wrangler (do **not** also put `addresses` in `wrangler.mail.jsonc` — that conflicts with Dashboard/CLI rules):

```bash
npx wrangler email routing rules create opensarl.com \
  --name "Webmail contact" \
  --match-type literal --match-field to --match-value contact@opensarl.com \
  --action-type worker --action-value open-sarl-mail
npm run deploy:mail-worker
```

### 3. Secrets and outbound

- Onboard **opensarl.com** in Dashboard → Email Service → **Email Sending** (SPF/DKIM on sending subdomain).
- **`wrangler.jsonc`** already defines `send_email` → `EMAIL` with `remote: true` for local dev.
- **`MAIL_INGEST_SECRET`** must match on **`open-sarl`** and **`open-sarl-mail`**. `npm run secrets:push` (with `MAIL_INGEST_SECRET` in `.env`) updates **both** Workers.

Local dev (optional sample message): `npm run mail:seed-dev` while `npm run dev:vinext` is running. Remove test rows later with `npm run mail:purge-demo` (add `-- --remote` for production D1).

Outbound compose, contact form, and admin OTP use **Cloudflare Email Sending** (`send_email` / `EMAIL` binding). Vinext deploy must declare `EMAIL: bindings.sendEmail()` in `cloudflare.config.ts` (not only `wrangler.jsonc`). Smoke send: `npm run mail:smoke-send`.

**Workers Free / plan limits:** on accounts without arbitrary-recipient Email Sending, outbound only succeeds for [verified destination addresses](https://developers.cloudflare.com/email-service/configuration/email-routing-addresses/#destination-addresses) (API error `recipient_plan_restricted` / Worker `E_RECIPIENT_PLAN_RESTRICTED`). Verify admin Gmail addresses under **Email Service → Email Routing → Destination addresses** before testing OTP to `deancin@gmail.com` or `tshikombadaniel@gmail.com`. Workers Paid allows sending to any recipient once `opensarl.com` is onboarded for Email Sending.

**Troubleshooting empty inbox/sent:** production mail lives in remote D1 (`npm run mail:d1-count`). Inbound mail requires `open-sarl-mail` → `POST /api/mail/ingest` with matching `MAIL_INGEST_SECRET` on both Workers (the ingest route reads secrets via `workerEnvString`, not only `process.env`). After changing ingest or store code, `npm run deploy:vinext` and `npm run deploy:mail-worker`.

## Smoke test after deploy

1. https://opensarl.com/fr and https://www.opensarl.com/fr
2. Contact form → check Resend logs / inbox
3. `/fr/admin/login` → OTP (Cloudflare **`EMAIL`** binding)
4. Send mail **to** `contact@opensarl.com` from an external inbox → appears in `/fr/admin/mail` within a minute
5. Google Search Console: submit `https://opensarl.com/sitemap.xml`