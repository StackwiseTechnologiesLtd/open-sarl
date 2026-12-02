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
| `ADMIN_ALLOWED_EMAILS` | Admin OTP allowlist (e.g. `contact@opensarl.com`) |
| `ADMIN_SESSION_SECRET` | Long random string for session cookies |
| `RESEND_API_KEY` | Outbound mail for contact form + admin OTP |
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

Compliance setup: inbound mail is stored in **D1** and read in **`/[locale]/admin/mail`** (not in personal Gmail). `ADMIN_ALLOWED_EMAILS` stays `contact@opensarl.com`.

**Already done in this repo:** D1 `open-sarl-mail`, schema migrated, Workers **`open-sarl`** + **`open-sarl-mail`** deployed, `MAIL_INGEST_SECRET` on both.

### 1. Cut over MX (Namecheap → Cloudflare)

Today the zone still has **Namecheap `eforward*` MX** — Email Routing cannot enable until those are replaced.

Preview Cloudflare records:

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

Or add to `workers/wrangler.mail.jsonc` and redeploy:

```jsonc
"addresses": ["contact@opensarl.com"]
```

```bash
npm run deploy:mail-worker
```

### 3. Secrets and outbound

- Add **`RESEND_API_KEY`** to `.env` for contact form + admin OTP + webmail compose, then `npm run secrets:push` (optional keys can stay on the Worker if already set).
- **`MAIL_INGEST_SECRET`** must match on **`open-sarl`** and **`open-sarl-mail`** (put the same value in `.env` before push, or `wrangler secret put` on each Worker).

Local dev: `npm run mail:seed-dev` while `npm run dev:vinext` is running (uses `.data/mail/` or local D1).

Outbound compose uses **Resend** until Cloudflare Email Sending replaces it (`send_email` in `wrangler.jsonc`).

## Smoke test after deploy

1. https://opensarl.com/fr and https://www.opensarl.com/fr
2. Contact form → check Resend logs / inbox
3. `/fr/admin/login` → OTP to `contact@opensarl.com` (Resend) and/or forward to Gmail once routing is live
4. Google Search Console: submit `https://opensarl.com/sitemap.xml`