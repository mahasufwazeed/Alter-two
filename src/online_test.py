"""Two fresh client contexts, one real game server, no external relay required."""
import json
import os
import re
from pathlib import Path
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent.parent
env = dict(os.environ, PORT="18172", BIND_ADDRESS="127.0.0.1",
           PUBLIC_URL="http://127.0.0.1:18172", TLS_CERT="", TLS_KEY="")
with Popen(["node", "server.mjs"], cwd=base, env=env, stdout=PIPE, text=True) as server:
    try:
        host_url = server.stdout.readline().strip().split()[-1]
        assert host_url.endswith("/#online")
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),
                args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader",
                      "--disable-background-timer-throttling", "--disable-renderer-backgrounding"])
            errors, snapshots = [], []
            def capture(raw):
                msg = json.loads(raw)
                if "state" in msg:
                    snapshots.append(msg["state"])
            def open_client(url):
                page = browser.new_page(viewport={"width":960,"height":600})
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.on("websocket", lambda ws: ws.on("framereceived", capture))
                page.set_default_timeout(15000)
                page.add_init_script("""
                for (const key of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced','clear'])
                    WebGL2RenderingContext.prototype[key] = () => {};
                """)
                page.goto(url)
                page.wait_for_selector("#playerNameInput")
                return page
            def click(page, name):
                page.locator('[data-id="'+name+'"]').click()
            def wait_state(page, condition):
                for _ in range(100):
                    if snapshots and condition(snapshots[-1]):
                        return snapshots[-1]
                    page.wait_for_timeout(50)
                raise AssertionError((page.inner_text('body')[:350],errors))
            host = open_client(host_url)
            host.fill("#playerNameInput", "Orchid")
            click(host,"host")
            url = host.input_value("#roomLink")
            assert re.fullmatch(re.escape(env["PUBLIC_URL"]) + r"/#join=[a-f0-9]{8}", url)
            print("Invite created", url, flush=True)
            guest = open_client(url)
            assert guest.input_value("#invite") == url[-8:]
            guest.fill("#playerNameInput", "Fern")
            click(guest,"join")
            host.wait_for_selector('[data-id="netstart"]')
            guest.wait_for_selector("#chatInput")
            guest.fill("#chatInput","Ready to play")
            guest.press("#chatInput","Enter")
            host.get_by_text("Ready to play",exact=False).first.wait_for()
            guest.locator("#chatInput").blur()
            print("Partner joined and chat passed",flush=True)
            click(host,"netstart")
            first = wait_state(guest, lambda s: s["mode"] == "online" and s["page"] == "play")
            guest.wait_for_selector("#dist")
            assert "Emma" in guest.inner_text("#dist")
            assert "Alex" in host.inner_text("#dist")
            start = [p["z"] for p in first["players"]]
            guest.keyboard.down("w")
            moved = wait_state(guest, lambda s: s["players"][1]["z"] < start[1] - 1)
            guest.keyboard.up("w")
            assert abs(moved["players"][0]["z"]-start[0]) < .1
            host.keyboard.down("w")
            wait_state(host, lambda s: s["players"][0]["z"] < start[0]-1)
            host.keyboard.up("w")
            guest.keyboard.press("Space")
            wait_state(guest, lambda s: s["players"][1]["y"] > .2)
            print("Alex and Emma moved independently, quick jump passed",flush=True)
            # Walk both players to the same story marker. Verify a dialogue
            # change propagates in both directions over the socket.
            for i, player in enumerate((host, guest)):
                player.keyboard.down("w")
                wait_state(player, lambda s: s["players"][i]["z"] <= 176.2)
                player.keyboard.up("w")
            guest.keyboard.press("e")
            host.get_by_text("The cake is whole.", exact=False).first.wait_for()
            guest.get_by_text("The cake is whole.", exact=False).first.wait_for()
            click(guest, "next")
            host.get_by_text("happened if I’d come home",exact=False).first.wait_for()
            click(host,"skip")
            guest.wait_for_selector("#guide")
            print("Shared scene, guest Continue and host Skip passed",flush=True)
            guest.close()
            host.wait_for_selector("#roomLink")
            guest = open_client(url)
            guest.fill("#playerNameInput", "Fern")
            click(guest,"join")
            guest.wait_for_selector("#guide")
            print("Disconnect and rejoin passed",flush=True)
            assert not errors, errors
            browser.close()
    finally:
        server.terminate()
