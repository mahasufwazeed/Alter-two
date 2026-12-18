"""Check the bundled prologue, voice controls, and every MP3 in Chromium."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent
game = (base.parent / "LoveVerse-Skyfall.html").as_uri()
bank = json.loads((base / "voices.json").read_text(encoding="utf-8"))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),
                                 args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.add_init_script("""
    let now = performance.now(), frames = [];
    window.requestAnimationFrame = f => frames.push(f);
    window.step = count => {
      while (count--) {
        const callbacks = frames;
        frames = [];
        now += 100;
        callbacks.forEach(f => f(now));
      }
    };
    // Draw calls are irrelevant to the audio clock.
    for (const key of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced','clear'])
      WebGL2RenderingContext.prototype[key] = () => {};
    window.starts = [];
    window.stops = 0;
    const proto = AudioBufferSourceNode.prototype;
    const start = proto.start, stop = proto.stop;
    proto.start = function(...args) {
      starts.push(this.buffer.duration);
      return start.apply(this, args);
    };
    proto.stop = function(...args) {
      stops++;
      return stop.apply(this, args);
    };
    """)
    def choose(selector):
        page.locator(selector).focus()
        page.keyboard.press("Enter")

    def enter_park():
        page.wait_for_selector("#begin")
        choose("#begin")
        page.keyboard.press("Escape")
        page.evaluate("step(5)")
        assert "front row" in page.inner_text("#words")

    page.goto(game)
    page.wait_for_selector("#begin")
    choose("#voices")
    page.reload()
    assert page.inner_text("#voices") == "Voices off"
    enter_park()
    page.wait_for_timeout(200)
    assert page.evaluate("starts.length") == 0
    page.reload()
    page.wait_for_selector("#begin")
    choose("#voices")
    choose("#sound")
    enter_park()
    page.wait_for_timeout(200)
    assert page.evaluate("starts.length") == 0
    page.reload()
    enter_park()
    page.wait_for_function("starts.length === 1", polling=30, timeout=5000)
    page.evaluate("step(14)")
    assert page.evaluate("starts.length") == 1
    choose("#skip")
    assert page.evaluate("stops") == 1
    page.evaluate("step(31)")
    page.wait_for_function("starts.length === 2", polling=30, timeout=5000)
    assert "sofa" in page.inner_text("#fline")
    print("Voice preference, mute, park, skip and fall passed")
    duration = page.evaluate("""async bank => {
      const ctx = new OfflineAudioContext(1, 1, 24000);
      let total = 0;
      for (const [key, encoded] of Object.entries(bank)) {
        const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
        const buf = await ctx.decodeAudioData(bytes.buffer);
        if (!buf.getChannelData(0).some(value => Math.abs(value) > .05))
          throw Error("Silent clip " + key);
        total += buf.duration;
      }
      return total;
    }""", bank)
    assert not errors, errors
    print(f"{len(bank)} clips decoded, {duration:.1f} seconds")
    browser.close()
