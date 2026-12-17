import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8080;
const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
// Largest WebSocket message accepted, fragments included. Game state and call setup are far smaller;
// without a cap, one client could announce a huge frame and make the server buffer it forever.
const MAX_MESSAGE = 1 << 20;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".md": "text/markdown; charset=utf-8",
};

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

    if (opcode !== 0x0) {
      this.fragmentOpcode = opcode;
      this.fragments = [payload];
    } else {
      this.fragments.push(payload);
      if (this.fragments.reduce((n, f) => n + f.length, 0) > MAX_MESSAGE) return this.close(1009, "Message too big");
    }

    if (!fin) return;
    const full = this.fragments.length === 1 ? this.fragments[0] : Buffer.concat(this.fragments);
    const msgOpcode = this.fragmentOpcode;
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
  const users = {};
  for (const c of clients) {
    if (c.closed || !c.name) continue;
    const key = c.name.toLowerCase();
    const room = c.roomCode ? rooms.get(c.roomCode) : null;
    const hostingCode =
      c.role === "host" && room && (!room.guest || room.guest.closed) ? room.code : null;
    if (!users[key] || hostingCode) {
      users[key] = { name: c.name, hostingCode };
    }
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

  if (typeof msg.register === "string") {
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
    client.sendJson({ code, role: "host" });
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

  if (client.role === "host" && room.guest && !room.guest.closed) {
    room.guest.sendText(raw);
  } else if (client.role === "guest" && room.host && !room.host.closed) {
    room.host.sendText(raw);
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
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const relPath = urlPath === "/" ? "LoveVerse-Skyfall.html" : urlPath.replace(/^\/+/, "");
  const filePath = path.resolve(ROOT, relPath);

  // The server listens on the whole network for online play, so it serves only the game's own files:
  // nothing hidden (.git, .claude), no dependencies, and not this server's own source.
  const parts = path.relative(ROOT, filePath).split(path.sep);
  if (parts.some(p => p.startsWith(".") || p === "node_modules") || /^server\.mjs$/i.test(parts.join("/"))) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.on("upgrade", (req, socket) => {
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

server.listen(PORT, "0.0.0.0", () => {
  console.log(`LoveVerse server listening on http://localhost:${PORT}`);
});
