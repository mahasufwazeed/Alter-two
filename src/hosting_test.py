"""Run from any directory with Python, websockets >= 14, openssl and Node on PATH."""
import gzip
import http.client
import json
import os
import ssl
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path
from websockets.sync.client import connect

root = Path(__file__).resolve().parent.parent
html = (root / "LoveVerse-Skyfall.html").read_bytes()


@contextmanager
def serve(port, origin, **flags):
    env = dict(os.environ, PORT=str(port), PUBLIC_URL=origin, BIND_ADDRESS="127.0.0.1",
               TLS_KEY="", TLS_CERT="", STUN_URL="")
    with subprocess.Popen(["node", "server.mjs"], cwd=root, env={**env, **flags},
                          stdout=subprocess.PIPE, text=True) as proc:
        try:
            assert proc.stdout.readline().strip() == "Host game " + origin + "/#online"
            yield
        finally:
            proc.terminate()
            proc.wait(timeout=5)


def check_http(conn):
    def request(path, headers=None):
        conn.request("GET", path, headers=headers or {})
        response = conn.getresponse()
        return response.status, response.headers, response.read()
    assert request("/healthz")[2] == b"ok\n"
    status, headers, payload = request("/", {"Accept-Encoding": "gzip"})
    assert status == 200 and gzip.decompress(payload) == html
    assert request("/", {"If-None-Match": headers["etag"]})[0] == 304
    assert request("/", {"Accept-Encoding": "gzip;q=0"})[2] == html
    for path in ["/server.mjs", "/.env", "/hosting.env", "/Caddyfile"]:
        assert request(path)[0] == 404
    conn.close()


def check_room(address, origin, ctx=None):
    def client():
        return connect(address, origin=origin, ssl=ctx, open_timeout=5)
    def receive(socket):
        return json.loads(socket.recv(timeout=4))
    with client() as first, client() as second:
        first.send(json.dumps({"create": True, "name": "Alex"}))
        info = receive(first)
        assert info["inviteOrigin"] == origin and "stun" not in info
        join = json.dumps({"join": info["code"], "name": "Emma"})
        second.send(join)
        assert receive(second)["role"] == "guest" and receive(second)["connected"]
        assert receive(first)["connected"]
        with client() as third:
            third.send(join)
            assert receive(third)["error"] == "Room is full."
        second.send(json.dumps({"input": [True, False]}))
        assert receive(first)["input"] == [True, False]
        first.send(json.dumps({"state": {"page": "play"}}))
        assert receive(second)["state"]["page"] == "play"


with serve(18173, "https://play.example.com"):
    check_http(http.client.HTTPConnection("127.0.0.1", 18173, timeout=5))
    # The proxy terminates TLS. Its upstream connection carries the external Origin.
    check_room("ws://127.0.0.1:18173/", "https://play.example.com")
    print("HTTP, cache, private files, external invite origin and two-seat relay passed")

with tempfile.TemporaryDirectory() as tmp:
    key, cert = (str(Path(tmp) / s) for s in ("test.key", "test.crt"))
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes",
                    "-keyout", key, "-out", cert, "-days", "1", "-subj", "/CN=localhost",
                    "-addext", "subjectAltName=IP:127.0.0.1"], check=True, stderr=subprocess.PIPE)
    ctx = ssl.create_default_context(cafile=cert)
    origin = "https://127.0.0.1:18174"
    with serve(18174, origin, TLS_CERT=cert, TLS_KEY=key):
        check_http(http.client.HTTPSConnection("127.0.0.1", 18174, context=ctx, timeout=5))
        check_room("wss://127.0.0.1:18174/", origin, ctx)
        print("HTTPS and WSS with a locally trusted test certificate passed")
