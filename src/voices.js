// Each key is the script's speaker code, a space and the exact subtitle.
// Only decode the current MP3. A pending decode can finish after Skip or Continue.
import clips from "./voices.json";

let enabled = true, active, request = 0;
try {
  enabled = JSON.parse(localStorage.getItem("lvparksettings"))?.voices !== false;
} catch {}

function stop() {
  request++;
  if (active) {
    active.stop();
    active = null;
  }
}

async function say(ctx, code, text, volume) {
  stop();
  if (!ctx || !enabled || !volume || document.hidden) return;
  const clip = clips[code + " " + text];
  if (!clip) return;
  const id = request;
  try {
    const bytes = Uint8Array.from(atob(clip), c => c.charCodeAt(0));
    const buffer = await ctx.decodeAudioData(bytes.buffer);
    if (id !== request || document.hidden || ctx.state === "closed") return;
    const source = ctx.createBufferSource(), level = ctx.createGain();
    source.buffer = buffer;
    level.gain.value = Math.min(1, volume);
    source.connect(level).connect(ctx.destination);
    source.onended = () => {
      if (active === source) active = null;
      source.disconnect();
      level.disconnect();
    };
    active = source;
    source.start();
  } catch {
    // Audio is optional. Subtitles and player controls remain usable.
  }
}

export const voices = {
  say, stop,
  get enabled() { return enabled; },
  setEnabled(on) {
    enabled = on;
    if (!enabled) stop();
    try {
      const settings = JSON.parse(localStorage.getItem("lvparksettings")) || {};
      settings.voices = on;
      localStorage.setItem("lvparksettings", JSON.stringify(settings));
    } catch {}
  },
  // document.open() removes the prologue's handlers at the world handoff.
  bind() {
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    window.addEventListener("pagehide", stop);
  },
};
