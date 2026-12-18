# LoveVerse · Self-hosted edition

Use the Windows launcher for two computers on the same network. For friends on different networks, use the domain setup below. The package includes the playable game, all 220 voice clips and a single Node server for two-player rooms. There is no build step.

## Windows and home Wi-Fi

1. Install [Node.js 24 LTS](https://nodejs.org/) on the host PC. Extract the complete ZIP and double-click **Start-LoveVerse.cmd**. The original Wi-Fi and Online shortcuts also open this launcher.
2. The host opens the co-op lobby. If the browser stays closed, copy the **Host game** address from the terminal. The usual address is [localhost on port 8080](http://localhost:8080/#online).
3. Enter a name, choose **Create room as Alex**, and copy the invite. Send it privately to one friend. They open it in Chrome or Edge on the same trusted network, enter their name, and choose **Join as Emma**. Only the host needs the game files.
4. Choose **Start in slot** or **Resume**. Both players use WASD, Space to jump, and E to interact. Walk together to the gold marker in Hearthvale. Keep both game tabs visible.
5. Keep the terminal open. Press Ctrl+C to stop hosting. To play solo or use the full title screen, remove the fragment starting with # from the address.

On macOS or Linux, run `node server.mjs` in the extracted folder and open the printed address. The server listens on all IPv4 interfaces by default. Use only a trusted network. For this computer alone set `BIND_ADDRESS=127.0.0.1`.

**If the invite cannot connect**, check that its address belongs to the host's Wi-Fi adapter. An address starting with localhost or 127.0.0.1 reaches only the current device. Multiple network adapters can cause the wrong address to be selected. On Windows, find the Wi-Fi IPv4 address with `ipconfig`. Copy `hosting.env.example` to `hosting.env`, set `PUBLIC_URL=http://192.168.1.15:8080` using the actual host address and port, and restart. Open the printed address on the host too. Guest Wi-Fi can isolate devices.

## Internet play on your own domain

Use a server you control with Docker Engine and Docker Compose. A public domain makes the game page available to anyone who can reach it. Room codes reserve a single guest seat. They do not provide site-wide login or identity verification. Share invites only with people you trust.

1. Point a hostname such as `play.example.com` to the reachable server. The hostname must resolve to that server and TCP ports 80 and 443 must reach Caddy. Keep the internal game port private.
2. Copy the extracted folder to the server. In that folder, create a plain-text file named `.env` with one line, replacing the example hostname with yours. Use just the hostname.

```dotenv
DOMAIN=play.example.com
```

3. Start the deployment from that folder.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=60 caddy
```

4. Visit `https://play.example.com/healthz` on your domain. It should return `ok`. Open the root address for the title screen, or add `/#online` for the lobby. Create and share an invite as above. Verify the invite starts with the public HTTPS address.
5. To update, replace the game files while preserving your configuration and run `docker compose up -d --build` again. To stop, run `docker compose down`. Keep the named volumes for Caddy's certificate state.

The Compose configuration places Caddy in front of a single game process. Caddy requests certificates and forwards WebSocket upgrades. The game fetches no external character audio. The first Docker build needs network access for the base images, and certificate issuance and renewal need internet access. See [Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https) and [reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy).

## Existing proxy or direct HTTPS

Run a single replica. Rooms live in process memory. Use a dedicated hostname at the root path. With an existing reverse proxy on the same machine, set the following in `hosting.env`, then run `node --env-file=hosting.env server.mjs`. Forward HTTP and WebSocket upgrades from your HTTPS proxy to `127.0.0.1:8080` and preserve the browser's Origin header.

```dotenv
PUBLIC_URL=https://play.example.com
BIND_ADDRESS=127.0.0.1
PORT=8080
```

For direct Node HTTPS with your own trusted certificate instead, configure a reachable bind address, set `TLS_CERT` and `TLS_KEY` to the full certificate chain and private key paths, and set `PUBLIC_URL` to the matching HTTPS origin including any nonstandard port. Store private keys outside the game directory. Restart the process after certificate renewal. Never put credentials in the game HTML.

## What stays on your host

- The server delivers the game and relays inputs, game snapshots, text chat and optional microphone setup. Character dialogue works without a microphone. The server uses no external tunnel or mandatory voice service.
- The player controlling Alex runs the simulation. That player's browser saves progress per origin and profile. Export a save before changing the hostname, port or browser. Closing the host tab or restarting the server ends active rooms. Create a new room and select **Resume** to continue. A disconnected guest can reuse the same invite while the original room is open.
- Co-op starts in Hearthvale. The opening montage and local arcade games are outside online mode. Internet gameplay uses WebSockets. Microphone calls use peer-to-peer WebRTC and may fail across different networks. A secure browser context is needed for microphone access. You may set `STUN_URL` to your own STUN server to assist connectivity. It is unset by default.
