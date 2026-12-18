import http from "node:http";
import os from "node:os";
import { execFile } from "node:child_process";
import https from "node:https";
import { gzipSync } from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
// A single process owns the game files, rooms, and WebSocket relay.
const bind = process.env.BIND_ADDRESS || "0.0.0.0";
let port = Number(process.env.PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
const { TLS_KEY, TLS_CERT, PUBLIC_URL, STUN_URL } = process.env;
if (!!TLS_KEY !== !!TLS_CERT) throw new Error("Set both TLS_KEY and TLS_CERT for direct HTTPS.");
const secure = !!TLS_KEY;
const protocol = secure ? "https" : "http";
const publicURL = PUBLIC_URL ? new URL(PUBLIC_URL) : null;
if (publicURL && (!["http:", "https:"].includes(publicURL.protocol) ||
    publicURL.href !== publicURL.origin + "/" || publicURL.username || publicURL.password))
  throw new Error("PUBLIC_URL must be the game origin, e.g. https://play.example.com");
if (STUN_URL && !/^stuns?:[a-z0-9.-]+(:[0-9]{1,5})?$/i.test(STUN_URL))
  throw new Error("Expected STUN_URL like stun:stun.example.com:3478");
let lanOrigin = "";
const maxClients = 128;
const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
// Largest WebSocket message accepted, fragments included. Game state and call setup are far smaller;
// without a cap, one client could announce a huge frame and make the server buffer it forever.
const MAX_MESSAGE = 1 << 20;

/** @type {Map<string, { code: string, host: WsClient | null, guest: WsClient | null }>} */
const rooms = new Map();
/** @type {Set<WsClient>} */
const clients = new Set();

class WsClient {
  constructor(socket, origin) {
    this.inviteOrigin = publicURL?.origin || (["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)
      ? lanOrigin || origin.origin : origin.origin);
    this.alive = true;
    this.socket = socket;
    this.closed = false;
    this.roomCode = null;
    this.role = null;
    this.name = "";
    this.buffer = Buffer.alloc(0);
    this.fragments = [];
    this.fragmentBytes = 0;
    this.fragmentOpcode = 0;

    clients.add(this);
    socket.setNoDelay(true);
    socket.on("data", (chunk) => this.#onData(chunk));
    socket.on("close", () => this.#onClose());
    socket.on("error", () => this.#onClose());
  }

  heartbeat() {
    if (!this.alive || this.socket.writableLength > MAX_MESSAGE) return this.socket.destroy();
    this.alive = false;
    this.#sendFrame(0x9, Buffer.alloc(0));
  }

  sendJson(obj) {
    this.sendText(JSON.stringify(obj));
  }

  sendText(text) {
    this.#sendFrame(0x1, Buffer.from(text, "utf8"));
  }

  close(code = 1000, reason = "") {
    if (this.closed) return;
    const reasonBuf = Buffer.from(reason, "utf8");
    const payload = Buffer.alloc(2 + reasonBuf.length);
    payload.writeUInt16BE(code, 0);
    reasonBuf.copy(payload, 2);
    this.#sendFrame(0x8, payload);
    this.closed = true;
    this.socket.end();
    handleDisconnect(this);
  }

  #sendFrame(opcode, payload) {
    if (this.closed || this.socket.destroyed) return;
    const len = payload.length;
    let header;
    if (len < 126) {
      header = Buffer.alloc(2);
      header[0] = 0x80 | opcode;
      header[1] = len;
    } else if (len < 65536) {
      header = Buffer.alloc(4);
      header[0] = 0x80 | opcode;
      header[1] = 126;
      header.writeUInt16BE(len, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x80 | opcode;
      header[1] = 127;
      header.writeBigUInt64BE(BigInt(len), 2);
    }
    this.socket.write(Buffer.concat([header, payload]));
  }

  #onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    if (this.buffer.length > MAX_MESSAGE + 14) return this.close(1009, "Message too big");
    while (!this.closed && this.buffer.length >= 2) {
      const b0 = this.buffer[0];
      const b1 = this.buffer[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      if (!masked || (b0 & 0x70)) return this.close(1002);
      let len = b1 & 0x7f;
      let offset = 2;

      if (len === 126) {
        if (this.buffer.length < 4) return;
        len = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (len === 127) {
        if (this.buffer.length < 10) return;
        len = Number(this.buffer.readBigUInt64BE(2));
        offset = 10;
      }

      if (len > MAX_MESSAGE) return this.close(1009, "Message too big");
      const maskLen = masked ? 4 : 0;
      if (this.buffer.length < offset + maskLen + len) return;

      let payload = this.buffer.subarray(offset + maskLen, offset + maskLen + len);
      if (masked) {
        const mask = this.buffer.subarray(offset, offset + 4);
        const unmasked = Buffer.allocUnsafe(len);
        for (let i = 0; i < len; i++) {
          unmasked[i] = payload[i] ^ mask[i & 3];
        }
        payload = unmasked;
      }

      this.buffer = this.buffer.subarray(offset + maskLen + len);
      this.#handleFrame(fin, opcode, payload);
    }
  }

  #handleFrame(fin, opcode, payload) {
    if (opcode >= 8 && (!fin || payload.length > 125)) return this.close(1002);
    if (opcode === 0x8) {
      this.close(1000);
      return;
    }
    if (opcode === 0x9) {
      this.#sendFrame(0xa, payload);
      return;
    }
    if (opcode === 0xa) { this.alive = true; return; }

    if (opcode === 1) {
      if (this.fragmentOpcode) return this.close(1002);
      this.fragmentBytes = payload.length;
      this.fragmentOpcode = opcode;
      this.fragments = [payload];
    } else {
      if (opcode !== 0 || !this.fragmentOpcode) return this.close(1002);
      this.fragmentBytes += payload.length;
      if (this.fragmentBytes > MAX_MESSAGE || this.fragments.length >= 1024) return this.close(1009, "Message too big");
      this.fragments.push(payload);
    }

    if (!fin) return;
    const full = this.fragments.length === 1 ? this.fragments[0] : Buffer.concat(this.fragments);
    const msgOpcode = this.fragmentOpcode;
    this.fragmentOpcode = 0;
    this.fragments = [];

    if (msgOpcode === 0x1) {
      handleMessage(this, full.toString("utf8"));
    }
  }

  #onClose() {
    if (this.closed) return;
    this.closed = true;
    handleDisconnect(this);
  }
}

function generateRoomCode() {
  let code;
  do {
    code = crypto.randomBytes(4).toString("hex");
  } while (rooms.has(code));
  return code;
}

function getPresenceMap() {
  const users = Object.create(null);
  for (const c of clients) {
    if (c.closed || !c.name) continue;
    const key = c.name.toLowerCase();
    // Presence must never disclose an invitation or a private room's participants.
    if (!c.roomCode) users[key] = { name: c.name };
  }
  return users;
}

function broadcastPresence() {
  const payload = JSON.stringify({ onlineUsers: getPresenceMap() });
  for (const c of clients) {
    if (!c.closed && !c.roomCode && c.name) {
      c.sendText(payload);
    }
  }
}

function handleMessage(client, raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }

  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return;
  if (typeof msg.register === "string" && !client.roomCode) {
    const clean = msg.register.trim().slice(0, 20);
    if (clean) {
      client.name = clean;
      broadcastPresence();
      client.sendJson({ onlineUsers: getPresenceMap() });
    }
    return;
  }

  if (msg.create && !client.roomCode) {
    if (typeof msg.name === "string" && msg.name.trim()) {
      client.name = msg.name.trim().slice(0, 20);
    }
    const code = generateRoomCode();
    rooms.set(code, { code, host: client, guest: null });
    client.roomCode = code;
    client.role = "host";
    client.sendJson({ code, role: "host", inviteOrigin: client.inviteOrigin, stun: STUN_URL || undefined });
    broadcastPresence();
    return;
  }

  if (typeof msg.join === "string" && !client.roomCode) {
    if (typeof msg.name === "string" && msg.name.trim()) {
      client.name = msg.name.trim().slice(0, 20);
    }
    const code = msg.join.trim().toLowerCase();
    const room = rooms.get(code);
    if (!room || !room.host) {
      client.sendJson({ error: "Room not found." });
      client.close(1000);
      return;
    }
    if (room.guest && !room.guest.closed) {
      client.sendJson({ error: "Room is full." });
      client.close(1000);
      return;
    }
    room.guest = client;
    client.roomCode = code;
    client.role = "guest";
    client.sendJson({ code, role: "guest", stun: STUN_URL || undefined, partnerName: room.host.name || "Host" });
    room.host.sendJson({ connected: true, partnerName: client.name || "Partner" });
    client.sendJson({ connected: true, partnerName: room.host.name || "Host" });
    broadcastPresence();
    return;
  }

  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  if (!room) return;

  // Only the server can set room membership. Only Alex can publish a snapshot.
  const peer = client.role === "host" ? room.guest : room.host;
  if (!peer || peer.closed) return;
  if (typeof msg.chat === "string") {
    peer.sendJson({ chat: msg.chat.slice(0, 200), from: client.name });
  } else if (msg.rtc && typeof msg.rtc === "object") {
    peer.sendJson({ rtc: msg.rtc });
  } else if (client.role === "host") {
    if (msg.state && peer.socket.writableLength < 256 * 1024)
      peer.sendJson({ state: msg.state, beat: msg.beat });
  } else if (Array.isArray(msg.input)) {
    peer.sendJson({ input: msg.input.slice(0, 8).map(Boolean) });
  } else if (typeof msg.action === "string") {
    peer.sendJson({ action: msg.action.slice(0, 24) });
  }
}

function handleDisconnect(client) {
  clients.delete(client);
  if (!client.roomCode) {
    if (client.name) broadcastPresence();
    return;
  }
  const room = rooms.get(client.roomCode);
  if (!room) {
    if (client.name) broadcastPresence();
    return;
  }

  if (client.role === "host") {
    rooms.delete(client.roomCode);
    if (room.guest && !room.guest.closed) {
      room.guest.sendJson({ error: "Host closed the room." });
      room.guest.close(1000);
    }
  } else if (client.role === "guest" && room.guest === client) {
    room.guest = null;
    if (room.host && !room.host.closed) {
      room.host.sendJson({ lost: true });
    }
  }
  broadcastPresence();
}

// Store two shared representations; no per-request compression or disk reads.
const game = fs.readFileSync(path.join(ROOT, "LoveVerse-Skyfall.html"));
const compressed = gzipSync(game, { level: 5 });
const tag = 'W/"' + crypto.createHash("sha256").update(game).digest("hex") + '"';

function respond(req, res) {
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
  const route = req.url.split("?")[0];
  if (route === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain", "Cache-Control": "no-store" });
    return res.end("ok\n");
  }
  if (route !== "/" && route !== "/LoveVerse-Skyfall.html") return res.writeHead(404).end();
  res.setHeader("ETag", tag);
  res.setHeader("Vary", "Accept-Encoding");
  res.setHeader("Cache-Control", "no-cache");
  if (req.headers["if-none-match"] === tag) return res.writeHead(304).end();
  const gzip = (req.headers["accept-encoding"] || "").split(",").some(value => {
    const [name, q] = value.trim().toLowerCase().split(/\s*;\s*q=/);
    return name === "gzip" && (q === undefined || Number(q) > 0);
  });
  const data = gzip ? compressed : game;
  if (gzip) res.setHeader("Content-Encoding", "gzip");
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Length": data.length });
  res.end(req.method === "HEAD" ? undefined : data);
}

const server = secure
  ? https.createServer({ key: fs.readFileSync(TLS_KEY), cert: fs.readFileSync(TLS_CERT) }, respond)
  : http.createServer(respond);

server.on("upgrade", (req, socket, head) => {
  let origin;
  try {
    origin = new URL(req.headers.origin);
    // Do not infer an external origin from client-supplied forwarding headers.
    const expected = publicURL?.origin || protocol + "://" + req.headers.host;
    if (req.url !== "/" || req.method !== "GET" || origin.origin !== expected)
      return socket.destroy();
  } catch { return socket.destroy(); }
  const key = req.headers["sec-websocket-key"];
  if (clients.size >= maxClients || !/^[A-Za-z0-9+/]{22}==$/.test(key || "") ||
      req.headers["sec-websocket-version"] !== "13" || req.headers.upgrade?.toLowerCase() !== "websocket")
    return socket.destroy();
  const accept = crypto.createHash("sha1").update(key + WS_GUID).digest("base64");
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
    "Upgrade: websocket\r\n" +
    "Connection: Upgrade\r\n" +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );
  new WsClient(socket, origin);
  if (head.length) socket.unshift(head);
});

setInterval(() => {
  for (const client of clients) client.heartbeat();
}, 25000).unref();

function shutdown() {
  server.close();
  for (const client of clients) client.close(1001, "Server stopping");
  setTimeout(() => process.exit(0), 2500).unref();
}
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);

server.on("error", err => {
  if (err.code === "EADDRINUSE" && !process.env.PORT && !publicURL && port < 8090)
    return server.listen(++port, bind);
  console.error("Cannot host the game.", err.message);
  process.exitCode = 1;
});

server.on("listening", () => {
  const localURL = publicURL?.origin || new URL(protocol + "://localhost:" + port).origin;
  const shared = !publicURL && !secure && bind === "0.0.0.0";
  let addresses = [];
  if (shared) {
    try {
      addresses = Object.values(os.networkInterfaces()).flat()
        .filter(x => x.family === "IPv4" && !x.internal && !x.address.startsWith("169.254."))
        .map(x => x.address)
        .sort((a,b) => Number(b.startsWith("192.168.")) - Number(a.startsWith("192.168.")));
    } catch { console.warn("LAN detection unavailable. Set PUBLIC_URL to your LAN address if needed."); }
    if (addresses.length) lanOrigin = new URL("http://" + addresses[0] + ":" + port).origin;
  }
  const lobby = localURL + "/#online";
  console.log("Host game", lobby);
  console.log("Title screen", localURL + "/");
  for (const ip of addresses) console.log("LAN", "http://" + ip + ":" + port);
  console.log("Keep this window open while playing. Press Ctrl+C to stop.");
  if (process.platform === "win32" && process.argv.some(x => ["--open", "--lan", "--online"].includes(x)))
    execFile("rundll32.exe", ["url.dll,FileProtocolHandler", lobby], err => {
      if (err) console.log("Open the host address above in your browser.");
    });
});
server.listen(port, bind);
