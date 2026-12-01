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

## Email Routing: admin addresses → deancin@gmail.com

`ADMIN_ALLOWED_EMAILS` today is only `contact@opensarl.com` (see `.env.example`). Inbound mail for that address should forward to **deancin@gmail.com**.

### 1. Verify the destination

Cloudflare sent a verification link to **deancin@gmail.com**. Open it so the destination status is **Verified** (Dashboard → Email → Email Routing → Destination addresses).

### 2. Switch MX to Cloudflare

Remove legacy Namecheap mail-forward **MX** and old SPF if still present, then enable routing:

```bash
npx wrangler email routing enable opensarl.com
```

Or Dashboard → Email → Email Routing → enable for `opensarl.com` (Cloudflare will propose MX + DKIM + SPF).

### 3. Create the custom address rule

Dashboard → Email Routing → Routing rules → **Create address** → `contact@opensarl.com` → forward to **deancin@gmail.com**.

Or after verification:

```bash
npx wrangler email routing rules create \
  --zone opensarl.com \
  --name "Admin contact" \
  --matcher "contact@opensarl.com" \
  --action forward:deancin@gmail.com
```

If you add more admin emails later, mirror each in Cloudflare routing (and in `ADMIN_ALLOWED_EMAILS`).

### Shared webmail (`/[locale]/admin/mail`)

Production mail is stored on-domain (not in personal Gmail):

1. Create D1: `wrangler d1 create open-sarl-mail` → set `database_id` in `wrangler.jsonc`, run `npm run d1:migrate:local` (and `wrangler d1 execute open-sarl-mail --remote --file=migrations/0001_mail.sql`).
2. Set `MAIL_INGEST_SECRET` on **`open-sarl`** (`npm run secrets:push`) and the same secret on **`open-sarl-mail`** (`wrangler secret put MAIL_INGEST_SECRET -c workers/wrangler.mail.jsonc`).
3. Route **`contact@opensarl.com`** to Worker **`open-sarl-mail`** (not Gmail forward) — Dashboard → Email Routing → Send to a Worker, or `addresses` in `workers/wrangler.mail.jsonc`.
4. Deploy web app + mail worker: `npm run deploy:vinext` and `npm run deploy:mail-worker`.
5. Open **`/fr/admin/mail`** after admin sign-in. Local dev uses `.data/mail/store.json` when D1 is not bound.

Outbound compose uses **Resend** until Cloudflare Email Sending replaces it (`send_email` in `wrangler.jsonc`).

## Smoke test after deploy

1. https://opensarl.com/fr and https://www.opensarl.com/fr
2. Contact form → check Resend logs / inbox
3. `/fr/admin/login` → OTP to `contact@opensarl.com` (Resend) and/or forward to Gmail once routing is live
4. Google Search Console: submit `https://opensarl.com/sitemap.xml`