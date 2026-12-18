let ctx,
  bus,
  delay,
  last = -1,
  enabled = true;
function start() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    bus = ctx.createGain();
    bus.gain.value = enabled ? 0.43 : 0;
    bus.connect(ctx.destination);
    delay = ctx.createDelay();
    delay.delayTime.value = 0.38;
    let tail = ctx.createGain();
    tail.gain.value = 0.27;
    bus.connect(delay);
    delay.connect(tail);
    tail.connect(delay);
    tail.connect(ctx.destination);
  }
  ctx.resume();
}
function note(m, sec = 2, g = 0.09, wait = 0, down = 0) {
  if (!ctx || !enabled || !Number.isFinite(m)) return;
  let at = ctx.currentTime + wait,
    o = ctx.createOscillator(),
    a = ctx.createGain(),
    hz = 440 * 2 ** ((m - 69) / 12);
  o.frequency.value = hz;
  if (down) o.frequency.exponentialRampToValueAtTime(hz * down, at + sec);
  a.gain.setValueAtTime(0.0001, at);
  a.gain.exponentialRampToValueAtTime(g, at + 0.04);
  a.gain.exponentialRampToValueAtTime(0.0001, at + sec);
  o.connect(a);
  a.connect(bus);
  o.onended = () => { o.disconnect(); a.disconnect(); };
  o.start(at);
  o.stop(at + sec + 0.05);
}
function tick(t, play) {
  // A clock that jumps (or starts) below zero would index past the note tables.
  if (!(t >= 0)) return;
  let b = Math.floor(t * (play ? 2.24 : 1.88));
  if (last === b) return;
  last = b;
  let root = (play ? [50, 45, 47, 43] : [47, 43, 50, 45])[Math.floor(b / 8) % 4];
  if (b % 8 === 0) {
    note(root - 12, 5, 0.21);
    note(root + 7, 4, 0.07);
  }
  let n = [12, 19, 26, 19, 24, 19, 14, 19][b % 8];
  if (b % 4 !== 3) note(root + n, 2, 0.075);
}
function toggle() {
  enabled = !enabled;
  if (ctx) bus.gain.setTargetAtTime(enabled ? 0.43 : 0, ctx.currentTime, 0.05);
  return enabled;
}
export const score = {
  get context() { return ctx; },
  start,
  toggle,
  tick,
  note,
  stop: () => ctx?.close(),
  // The Silence drains the score; the portal brings it back.
  hush: (on) => {
    if (ctx && enabled) bus.gain.setTargetAtTime(on ? 0.012 : 0.43, ctx.currentTime, on ? 0.35 : 0.04);
  },
  spark: () => [74, 81, 86, 90].forEach((m, i) => note(m, 2, 0.14, i * 0.103)),
  burst: () => {
    note(68, 2.6, 0.38, 0, 0.07);
    note(36, 3.4, 0.32, 0, 0.38);
    note(49, 3, 0.16, 0.33, 3.72);
  },
};
