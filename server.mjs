import http from "node:http";
import os from "node:os";
import { spawn, execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const internet = process.argv.includes("--online");
const lan = process.argv.includes("--lan");
const bind = internet ? "127.0.0.1" : "0.0.0.0";
let port = Number(process.env.PORT) || 8080;
let inviteOrigin = "", tunnel;
const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
// Largest WebSocket message accepted, fragments included. Game state and call setup are far smaller;
// without a cap, one client could announce a huge frame and make the server buffer it forever.
const MAX_MESSAGE = 1 << 20;

/** @type {Map<string, { code: string, host: WsClient | null, guest: WsClient | null }>} */
const rooms = new Map();
/** @type {Set<WsClient>} */
const clients = new Set();

class WsClient {
  constructor(socket) {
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
    socket.on("data", (chunk) => this.#onData(chunk));
    socket.on("close", () => this.#onClose());
    socket.on("error", () => this.#onClose());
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
    while (this.buffer.length >= 2) {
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
    if (opcode === 0x8) {
      this.close(1000);
      return;
    }
    if (opcode === 0x9) {
      this.#sendFrame(0xa, payload);
      return;
    }
    if (opcode === 0xa) return;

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
    client.sendJson({ code, role: "host", inviteOrigin });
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
    client.sendJson({ code, role: "guest", partnerName: room.host.name || "Host" });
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

const server = http.createServer((req, res) => {
  // The standalone build already contains every asset. Never expose the project directory.
  if (!["GET", "HEAD"].includes(req.method) ||
      !["/", "/LoveVerse-Skyfall.html"].includes(req.url.split("?")[0])) {
    res.writeHead(404).end();
    return;
  }
  const filePath = path.join(ROOT, "LoveVerse-Skyfall.html");
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "no-referrer" });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.on("upgrade", (req, socket) => {
  try {
    const origin = new URL(req.headers.origin);
    if (req.url !== "/" || (origin.host !== req.headers.host && origin.origin !== inviteOrigin))
      return socket.destroy();
  } catch { return socket.destroy(); }
  const key = req.headers["sec-websocket-key"];
  if (!key || req.headers.upgrade?.toLowerCase() !== "websocket") {
    socket.destroy();
    return;
  }
  const accept = crypto.createHash("sha1").update(key + WS_GUID).digest("base64");
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
      "Upgrade: websocket\r\n" +
      "Connection: Upgrade\r\n" +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );
  new WsClient(socket);
});

function launch() {
  const local = "http://localhost:" + port + "/#online";
  console.log("Host game", local);
  if (inviteOrigin) console.log("Guest address", inviteOrigin);
  console.log("Create a room, then copy its invite. Keep this window open. Ctrl+C stops hosting.");
  if (process.platform === "win32" && (internet || lan))
    execFile("rundll32.exe", ["url.dll,FileProtocolHandler", local], err => {
      if (err) console.log("Open the host address above in your browser.");
    });
}

function startTunnel() {
  console.log("Creating a temporary Cloudflare Quick Tunnel for this game...");
  tunnel = spawn("cloudflared", ["tunnel", "--url", "http://127.0.0.1:" + port],
                 { stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  function read(chunk) {
    log = (log + chunk.toString()).slice(-4096);
    const address = log.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/i);
    if (!inviteOrigin && address) {
      inviteOrigin = address[0];
      launch();
    }
  }
  tunnel.stdout.on("data", read);
  tunnel.stderr.on("data", read);
  const timer = setTimeout(() => {
    if (!inviteOrigin) {
      console.error("Tunnel timed out. Check your connection or use the Wi-Fi launcher.");
      tunnel.kill();
    }
  }, 60000);
  tunnel.on("error", err => console.error("Could not start cloudflared.", err.message));
  tunnel.on("close", () => {
    clearTimeout(timer);
    console.error("The temporary link closed.", log.slice(-600));
    process.exit(1);
  });
  process.on("exit", () => tunnel.kill());
  process.on("SIGINT", () => process.exit(0));
  process.on("SIGTERM", () => process.exit(0));
}

server.on("error", err => {
  if (err.code === "EADDRINUSE" && !process.env.PORT && port < 8090) {
    server.listen(++port, bind);
  } else {
    console.error("Cannot host the game.", err.message);
    process.exitCode = 1;
  }
});
server.on("listening", () => {
  if (internet) return startTunnel();
  let interfaces = {};
  try { interfaces = os.networkInterfaces(); } catch { console.warn("LAN detection unavailable. Use the host network address."); }
  const addresses = Object.values(interfaces).flat()
    .filter(x => x.family === "IPv4" && !x.internal)
    .sort((a, b) => Number(/^192\.168\./.test(b.address)) - Number(/^192\.168\./.test(a.address)));
  if (addresses.length) inviteOrigin = "http://" + addresses[0].address + ":" + port;
  for (const item of addresses.slice(1)) console.log("Other network address", "http://" + item.address + ":" + port);
  launch();
});
server.listen(port, bind);
