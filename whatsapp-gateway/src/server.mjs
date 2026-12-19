/**
 * WhatsApp gateway for the New Visa CRM, built on Baileys (WhatsApp Web
 * multi-device protocol).
 *
 *  - Links a WhatsApp number with a *pairing code* (WhatsApp → Linked devices
 *    → Link with phone number) — no QR code to scan.
 *  - Keeps the session in AUTH_DIR so it survives restarts.
 *  - HTTP API for the CRM (Bearer GATEWAY_TOKEN):
 *      GET  /health          liveness (no auth)
 *      GET  /status          connection state, linked number, pairing code
 *      POST /pair {phone}    start linking → { code, expiresAt }
 *      POST /send {to,text}  send a text → { id, to }
 *      POST /logout          unlink the device and wipe the session
 *  - Pushes incoming messages and delivery/read receipts to CRM_WEBHOOK_URL
 *    (Bearer WEBHOOK_SECRET).
 *
 * Runs as a long-lived Node process (VPS, Railway, Render, Fly.io, Docker…);
 * it cannot run on serverless/edge functions because it holds a WebSocket.
 */
import { createServer } from "node:http";
import { rm, mkdir } from "node:fs/promises";
import { timingSafeEqual } from "node:crypto";
import pino from "pino";
import makeWASocket, { Browsers, DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } from "baileys";

const PORT = Number(process.env.PORT ?? 8080);
const AUTH_DIR = process.env.AUTH_DIR ?? "./auth";
const GATEWAY_TOKEN = process.env.GATEWAY_TOKEN ?? "";
const CRM_WEBHOOK_URL = process.env.CRM_WEBHOOK_URL ?? "";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET ?? "";
const SEND_INTERVAL_MS = Number(process.env.SEND_INTERVAL_MS ?? 1500);

if (GATEWAY_TOKEN.length < 24) {
  console.error("Set GATEWAY_TOKEN to a random string of at least 24 characters.");
  process.exit(1);
}

const logger = pino({ level: process.env.LOG_LEVEL ?? "warn" });

/** @type {{ state: "disconnected" | "connecting" | "pairing" | "open", phone: string | null, name: string | null, pairingCode: string | null, pairingExpiresAt: string | null, lastError: string | null }} */
const status = { state: "disconnected", phone: null, name: null, pairingCode: null, pairingExpiresAt: null, lastError: null };
let sock = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
const sentByApi = new Map(); // message id → time, to skip our own echoes
let onPairingReady = null;

const digits = (jid) => (jid ?? "").split("@")[0].split(":")[0].replace(/\D/g, "");
const phoneJid = (...jids) => jids.find((j) => typeof j === "string" && j.endsWith("@s.whatsapp.net"));

// ---------------------------------------------------------------------------
// Webhook delivery (batched, retried with backoff)
// ---------------------------------------------------------------------------
let queue = [];
let flushing = false;
function emit(event) {
  if (!CRM_WEBHOOK_URL) return;
  queue.push(event);
  setTimeout(flush, 250);
}
async function flush(attempt = 0) {
  if (flushing || !queue.length) return;
  flushing = true;
  const batch = queue.splice(0, 50);
  try {
    const res = await fetch(CRM_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${WEBHOOK_SECRET}` },
      body: JSON.stringify({ events: batch }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok && res.status >= 500) throw new Error(`CRM webhook ${res.status}`);
    if (!res.ok) logger.error({ status: res.status }, "CRM webhook rejected events");
    flushing = false;
    if (queue.length) setTimeout(flush, 100);
  } catch (err) {
    flushing = false;
    if (attempt < 6) {
      queue = [...batch, ...queue];
      setTimeout(() => flush(attempt + 1), 2 ** attempt * 1000);
    } else logger.error({ err: String(err) }, "Dropping webhook events after retries");
  }
}

// ---------------------------------------------------------------------------
// Message parsing
// ---------------------------------------------------------------------------
function unwrap(message) {
  let m = message;
  for (let i = 0; i < 5 && m; i++) {
    const inner = m.ephemeralMessage?.message ?? m.viewOnceMessage?.message ?? m.viewOnceMessageV2?.message ?? m.documentWithCaptionMessage?.message ?? m.editedMessage?.message;
    if (!inner) break;
    m = inner;
  }
  return m ?? {};
}
function describe(message) {
  const m = unwrap(message);
  const text = m.conversation ?? m.extendedTextMessage?.text ?? m.imageMessage?.caption ?? m.videoMessage?.caption ?? m.documentMessage?.caption ?? m.buttonsResponseMessage?.selectedDisplayText ?? m.listResponseMessage?.title ?? null;
  const mediaType = m.imageMessage ? "image" : m.videoMessage ? "video" : m.audioMessage ? "audio" : m.documentMessage ? "document" : m.stickerMessage ? "sticker" : m.locationMessage ? "location" : m.contactMessage ? "contact" : null;
  const extra = m.documentMessage?.fileName ? ` ${m.documentMessage.fileName}` : "";
  return { text: text ?? (mediaType ? `[${mediaType}${extra}]` : null), mediaType, isProtocol: !!(m.protocolMessage || m.reactionMessage || m.senderKeyDistributionMessage) && !text };
}
const RECEIPT = { 0: "failed", 2: "sent", 3: "delivered", 4: "read", 5: "read" };

// ---------------------------------------------------------------------------
// Socket lifecycle
// ---------------------------------------------------------------------------
async function start({ fresh = false } = {}) {
  clearTimeout(reconnectTimer);
  if (sock) { const old = sock; sock = null; try { old.end(undefined); } catch {} }
  if (fresh) await rm(AUTH_DIR, { recursive: true, force: true });
  await mkdir(AUTH_DIR, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: undefined }));
  status.state = "connecting";

  const s = makeWASocket({
    version, auth: state, logger, browser: Browsers.ubuntu("Chrome"),
    markOnlineOnConnect: false, syncFullHistory: false, generateHighQualityLinkPreview: false,
  });
  sock = s;
  s.ev.on("creds.update", saveCreds);

  s.ev.on("connection.update", (u) => {
    if (s !== sock) return;
    if (u.qr && onPairingReady) { onPairingReady(); onPairingReady = null; }
    if (u.connection === "open") {
      reconnectAttempts = 0;
      Object.assign(status, { state: "open", phone: digits(s.user?.id), name: s.user?.name ?? null, pairingCode: null, pairingExpiresAt: null, lastError: null });
      logger.warn({ phone: status.phone }, "WhatsApp connected");
    }
    if (u.connection === "close") {
      const code = u.lastDisconnect?.error?.output?.statusCode;
      const registered = !!s.authState.creds.registered;
      if (code === DisconnectReason.loggedOut) {
        Object.assign(status, { state: "disconnected", phone: null, name: null, pairingCode: null, lastError: "Logged out from the phone" });
        rm(AUTH_DIR, { recursive: true, force: true }).catch(() => {});
        sock = null;
      } else if (registered || code === DisconnectReason.restartRequired) {
        // After pairing WhatsApp asks for a restart (515); otherwise reconnect with backoff.
        const delay = code === DisconnectReason.restartRequired ? 500 : Math.min(60_000, 2 ** reconnectAttempts++ * 1000);
        status.state = "connecting";
        status.lastError = code ? `Connection closed (${code}), reconnecting` : null;
        reconnectTimer = setTimeout(() => start().catch((e) => logger.error(e)), delay);
      } else {
        Object.assign(status, { state: "disconnected", pairingCode: null, pairingExpiresAt: null, lastError: status.pairingCode ? "Pairing code expired — request a new one" : `Connection closed (${code ?? "unknown"})` });
        sock = null;
      }
    }
  });

  s.ev.on("messages.upsert", ({ messages, type }) => {
    if (type !== "notify" && type !== "append") return;
    for (const msg of messages) {
      const key = msg.key ?? {};
      if (!key.id || key.remoteJid?.endsWith("@g.us") || key.remoteJid === "status@broadcast" || key.remoteJid?.endsWith("@newsletter")) continue;
      if (key.fromMe && sentByApi.has(key.id)) continue;
      const jid = phoneJid(key.remoteJid, key.remoteJidAlt, key.senderPn);
      if (!jid) { logger.info({ jid: key.remoteJid }, "Skipping message without a phone number JID"); continue; }
      const { text, mediaType, isProtocol } = describe(msg.message);
      if (isProtocol || (!text && !mediaType)) continue;
      emit({ type: "message", id: key.id, from: digits(jid), fromMe: !!key.fromMe, pushName: msg.pushName ?? null, text, mediaType, timestamp: Number(msg.messageTimestamp ?? 0) || undefined });
    }
  });

  s.ev.on("messages.update", (updates) => {
    for (const { key, update } of updates) {
      if (!key?.fromMe || !key.id || update?.status === undefined) continue;
      const st = RECEIPT[update.status];
      if (st) emit({ type: "status", id: key.id, status: st });
    }
  });
  return s;
}

async function pair(phone) {
  if (status.state === "open") throw Object.assign(new Error("Already connected. Disconnect first to link another number."), { status: 409 });
  // Wait until the socket is ready to register (it emits a QR we never show).
  const ready = new Promise((resolve, reject) => {
    const t = setTimeout(() => { onPairingReady = null; reject(new Error("WhatsApp did not respond in time. Try again.")); }, 30_000);
    onPairingReady = () => { clearTimeout(t); resolve(); };
  });
  const s = await start({ fresh: true });
  await ready;
  const code = await s.requestPairingCode(phone);
  const expiresAt = new Date(Date.now() + 3 * 60_000).toISOString();
  Object.assign(status, { state: "pairing", pairingCode: code, pairingExpiresAt: expiresAt, lastError: null, phone: null, name: null });
  return { code, expiresAt };
}

// Sends are serialised and spaced out (WhatsApp flags bursts from linked devices).
let sendChain = Promise.resolve();
function send(to, text) {
  const job = sendChain.then(async () => {
    if (!sock || status.state !== "open") throw Object.assign(new Error("WhatsApp is not connected"), { status: 503 });
    const [result] = await sock.onWhatsApp(`${to}@s.whatsapp.net`);
    if (!result?.exists) throw Object.assign(new Error("This number is not on WhatsApp"), { status: 422 });
    const sent = await sock.sendMessage(result.jid, { text });
    sentByApi.set(sent.key.id, Date.now());
    await new Promise((r) => setTimeout(r, SEND_INTERVAL_MS + Math.floor(Math.random() * 500)));
    return { id: sent.key.id, to };
  });
  sendChain = job.catch(() => {});
  return job;
}
setInterval(() => { const cutoff = Date.now() - 3_600_000; for (const [id, t] of sentByApi) if (t < cutoff) sentByApi.delete(id); }, 600_000).unref();

// ---------------------------------------------------------------------------
// HTTP API
// ---------------------------------------------------------------------------
function authorized(req) {
  const h = req.headers.authorization ?? "";
  const got = Buffer.from(h.startsWith("Bearer ") ? h.slice(7) : "");
  const want = Buffer.from(GATEWAY_TOKEN);
  return got.length === want.length && timingSafeEqual(got, want);
}
async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const c of req) { size += c.length; if (size > 64_000) throw Object.assign(new Error("Body too large"), { status: 413 }); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { throw Object.assign(new Error("Invalid JSON"), { status: 400 }); }
}
const reply = (res, code, body) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(body)); };
const intlNumber = (v) => { const d = String(v ?? "").replace(/\D/g, ""); return /^[1-9][0-9]{9,14}$/.test(d) ? d : null; };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname === "/health") return reply(res, 200, { ok: true });
    if (!authorized(req)) return reply(res, 401, { error: "Unauthorized" });

    if (req.method === "GET" && url.pathname === "/status") {
      if (status.state === "pairing" && status.pairingExpiresAt && status.pairingExpiresAt < new Date().toISOString()) status.pairingCode = null;
      return reply(res, 200, status);
    }
    if (req.method === "POST" && url.pathname === "/pair") {
      const phone = intlNumber((await readJson(req)).phone);
      if (!phone) return reply(res, 400, { error: "Send the number in international format, digits only (e.g. 918130091200)" });
      return reply(res, 200, await pair(phone));
    }
    if (req.method === "POST" && url.pathname === "/send") {
      const body = await readJson(req);
      const to = intlNumber(body.to);
      const text = typeof body.text === "string" ? body.text.trim() : "";
      if (!to || !text || text.length > 4096) return reply(res, 400, { error: "Send { to: international number, text: 1–4096 characters }" });
      return reply(res, 200, await send(to, text));
    }
    if (req.method === "POST" && url.pathname === "/logout") {
      try { await sock?.logout(); } catch {}
      try { sock?.end(undefined); } catch {}
      sock = null;
      await rm(AUTH_DIR, { recursive: true, force: true });
      Object.assign(status, { state: "disconnected", phone: null, name: null, pairingCode: null, pairingExpiresAt: null, lastError: null });
      return reply(res, 200, { ok: true });
    }
    return reply(res, 404, { error: "Not found" });
  } catch (err) {
    logger.error({ err: String(err) }, "Request failed");
    return reply(res, err.status ?? 500, { error: err.message ?? "Internal error" });
  }
}).listen(PORT, () => console.log(`WhatsApp gateway listening on :${PORT}`));

// Resume a previously linked session on boot.
const boot = await useMultiFileAuthState(AUTH_DIR).catch(() => null);
if (boot?.state.creds.registered) start().catch((e) => logger.error(e));
