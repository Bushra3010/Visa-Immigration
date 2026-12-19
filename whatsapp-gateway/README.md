# WhatsApp gateway (Baileys)

Connects the company WhatsApp number to the CRM so staff can chat with leads
and clients from **CRM → WhatsApp** and from each lead / customer page, send
payment links, and receive replies — all from the CRM.

It uses [Baileys](https://github.com/WhiskeySockets/Baileys) (the WhatsApp Web
multi-device protocol), so no Meta Business API account is needed. The number
is linked as a *linked device* with a **pairing code** — nobody scans a QR code.

## How linking works (no QR)

1. Admin opens **CRM → WhatsApp**, enters the business number, clicks
   **Get pairing code**.
2. On the business phone: WhatsApp → **Settings → Linked devices → Link a
   device → Link with phone number instead**, and type the 8-character code.
3. The CRM shows **Connected**. The session is stored in `AUTH_DIR`, so the
   gateway reconnects by itself after restarts. Unlinking from the phone (or
   **Disconnect** in the CRM) ends the session.

The phone must come online at least once every ~14 days or WhatsApp unlinks
the device.

## Deploy

The gateway keeps a WebSocket open to WhatsApp, so it must run as a
long-lived process — **not** on Vercel / Cloudflare Workers. Any small VPS,
Railway, Render (with a disk), Fly.io (with a volume) or a Docker host works.
Keep `AUTH_DIR` on a persistent disk.

```bash
cd whatsapp-gateway
npm install
cp .env.example .env     # fill in the values, then export them
npm start
```

or with Docker:

```bash
docker build -t newvisa-wa-gateway whatsapp-gateway
docker run -d --restart unless-stopped -p 8080:8080 -v wa-data:/data \
  -e GATEWAY_TOKEN=... -e WEBHOOK_SECRET=... \
  -e CRM_WEBHOOK_URL=https://<crm-domain>/api/crm/whatsapp/webhook newvisa-wa-gateway
```

Put it behind HTTPS (Caddy / nginx / the platform's TLS).

### CRM environment variables

| CRM variable | Value |
|---|---|
| `WHATSAPP_GATEWAY_URL` | Public HTTPS URL of this service |
| `WHATSAPP_GATEWAY_TOKEN` | Same as the gateway's `GATEWAY_TOKEN` |
| `WHATSAPP_WEBHOOK_SECRET` | Same as the gateway's `WEBHOOK_SECRET` |
| `WHATSAPP_ENABLED` | `true` to also send automatic notifications (e.g. payment confirmations) |

Generate secrets with `openssl rand -hex 32`.

## API (Bearer `GATEWAY_TOKEN`)

| Method | Path | Body | Result |
|---|---|---|---|
| GET | `/health` | — | `{ ok: true }` (no auth) |
| GET | `/status` | — | `{ state, phone, name, pairingCode, pairingExpiresAt, lastError }` |
| POST | `/pair` | `{ phone: "918130091200" }` | `{ code, expiresAt }` |
| POST | `/send` | `{ to: "919810011111", text }` | `{ id, to }` |
| POST | `/logout` | — | `{ ok: true }` |

Webhook to the CRM: `POST CRM_WEBHOOK_URL` with `{ events: [...] }`, each
`{ type: "message", id, from, fromMe, pushName, text, mediaType, timestamp }`
or `{ type: "status", id, status: "sent" | "delivered" | "read" | "failed" }`.

## Use responsibly

Baileys is an unofficial client. WhatsApp may restrict or ban numbers that
send bulk or unsolicited messages. The gateway spaces messages out
(`SEND_INTERVAL_MS`) and only sends what staff send from the CRM — message
people who contacted you or are your clients, and don't use it for bulk
marketing. For high-volume or template broadcasts use the official WhatsApp
Business Platform instead.
