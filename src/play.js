// Appended to sky.js by build.mjs. The park and garden share the same two rigs.
// Story order: playable montage → park argument (film) → the fall → Sky Garden → open world.
import { voices } from "./voices.js";
import { montage } from "./montage.js";
import { skyfall } from "./fall.js";
const cast = Be,
  camera = [new T.PerspectiveCamera(), new T.PerspectiveCamera()],
  el = we,
  canvas = zn.domElement;
let intro = park(cast, Ru, A0, Zt);
const faces = intro.details,
  names = ["Alex", "Emma"],
  colors = ["#80edff", "#ff9b87"],
  keys = new Set(),
  pi = Math.PI,
  { sin, cos, hypot } = Math;
const sat = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  soft = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
let phase = "home",
  coop = false,
  lead = 0,
  split = false,
  clock = 0,
  film = 0,
  t = 0,
  ending = 0,
  unlocked = false,
  lift = 0,
  follow = true,
  ready = false,
  muted = false;
let yaw = 0,
  pitch = 0.34,
  zoom = 5.4,
  aimYaw = 0,
  aimPitch = 0.34,
  aimZoom = 5.4,
  mx = 0,
  my = 0,
  joy = [0, 0],
  hintUntil = 0,
  previous = "",
  camSnap = true;
let world,
  bridge,
  loopId,
  loading = false;
const zero = { x: 0, y: 0, z: 0 };
// The night Alex missed Emma's first exhibition. Times match beats in park.js.
const introLines = [
  [0, 1, "You said front row. You said it twice."],
  [3.6, 0, "The client call ran over. I came as fast as I could."],
  [7.4, 1, "You came after everyone left. The gallery was dark, Alex."],
  [11.2, 0, "I’m doing all of this for us."],
  [14, 1, "Then why does “us” always come second?"],
  [17.2, 0, "That’s not fair. You’ve been somewhere else for weeks. You don’t tell me anything anymore."],
  [beats.envelope, -1, ""],
  [beats.envelope + 3.2, 1, "…Maybe we just stopped talking."],
  [28.4, 0, "Maybe."],
  [beats.hush, -1, ""],
  [beats.burst + 1.05, 0, "Emma! Grab my hand!"],
  [beats.burst + 4.1, 1, "Alex!"],
];
let memories, drop;
const hits = new Set(); // keys pressed since the last frame
// Montage and fall input. Character i is human in co-op, or when it is the solo lead.
// Co-op: Alex uses WASD + Space, Emma the arrows + Enter. Solo: either set drives the lead.
const pads = [
  ["KeyA", "KeyD", "KeyW", "KeyS"],
  ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
];
const ctl = {
  solo: 0,
  human: (i) => coop || i === ctl.solo,
  pressed: (i) => ctl.human(i) && (coop ? hits.has(i ? "Enter" : "Space") : hits.has("Space") || hits.has("Enter")),
  held: (i) => ctl.human(i) && (coop ? keys.has(i ? "Enter" : "Space") : keys.has("Space") || keys.has("Enter")),
  axis(i) {
    if (!ctl.human(i)) return [0, 0];
    let x = 0,
      z = 0;
    for (const [l, r, u, d] of coop ? [pads[i]] : pads) {
      x += key(r) - key(l);
      z += key(d) - key(u);
    }
    if (!coop || i === 0) {
      x += joy[0];
      z += joy[1];
    }
    return [sat(x, -1, 1), sat(z, -1, 1)];
  },
  dir(i) {
    if (!ctl.human(i)) return null;
    for (const [l, r, u, d] of coop ? [pads[i]] : pads)
      for (const [k, n] of [
        [l, "left"],
        [r, "right"],
        [u, "up"],
        [d, "down"],
      ])
        if (hits.has(k)) return n;
    return null;
  },
};
function speak(code, line) {
  voices.say(score.context, code, line, muted ? 0 : 0.82);
}
let fallTalkUntil = 0,
  fallNoteUntil = 0;
const fallHud = {
  say(i, text) {
    speak(names[i][0], text);
    el("fwho").textContent = names[i];
    el("fwho").style.color = colors[i];
    el("fline").textContent = text;
    fallTalkUntil = drop.time + 2.6;
  },
  count: (n) => (el("fcount").textContent = "Keepsakes  " + n),
  collect(name) {
    el("fnote").textContent = name;
    fallNoteUntil = drop.time + 2.2;
    score.spark();
  },
  hit(i, text) {
    fallHud.say(i, text);
    score.note(40, 0.5, 0.2, 0, 0.5);
  },
};
function screen(id) {
  voices.stop();
  for (let h of ["home", "montage", "film", "fall", "ui"]) el(h).hidden = id !== h;
}
function beginFilm() {
  memories = null;
  el("mstage").replaceChildren();
  canvas.style.filter = "";
  phase = "film";
  film = 0;
  screen("film");
}
function beginFall() {
  if (phase === "fall") return;
  // Skipping the film can land mid-silence: bring the sound back and drop the film-only props.
  score.hush(false);
  intro.hide();
  phase = "fall";
  screen("fall");
  keys.clear();
  hits.clear();
  el("fwho").textContent = el("fline").textContent = el("fnote").textContent = "";
  el("fkeys").innerHTML = coop
    ? "Alex: WASD &nbsp;·&nbsp; Emma: arrow keys &nbsp;·&nbsp; Fly close together to hold hands"
    : "Steer with WASD &nbsp;·&nbsp; Fly close to Emma to hold hands and catch more";
  drop = skyfall(cast, Ru);
  drop.begin(coop, fallHud);
  // The actors move to the fall scene. Keep their shadows for the garden.
  for (const player of cast) kt.add(player.shadow);
  releaseScene(intro.scene, drop.scene, kt);
  intro = null;
}
function msg(line, duration = 3) {
  el("hint").textContent = line;
  hintUntil = t + duration;
}
function label() {
  el("mode").textContent = coop ? "Solo" : "Co-op";
  el("view").textContent = split ? "Single view" : "Split view";
  el("divider").hidden = !split;
  el("who").style.color = coop ? "#fff6de" : colors[lead];
  el("who").textContent = coop
    ? "Alex  ·  Emma"
    : names[lead] + "   /   " + (follow ? "Partner assist" : "Partner waits");
  el("keys").innerHTML = coop
    ? "WASD + Space &nbsp; / &nbsp; Arrows + Enter"
    : "WASD  ·  Space to jump<br>Tab to swap  ·  F to wait";
  el("how").textContent = coop
    ? "Alex uses WASD and Space. Emma uses the arrows and Enter. Both move relative to the camera. Hold Shift to run."
    : "Move with WASD, hold Shift to run and press Space to jump. Your partner takes the matching seal, light and gate. Tab switches characters. F toggles partner assist.";
}
function size() {
  const w = innerWidth,
    h = innerHeight;
  zn.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt((lowMemory ? 960000 : 1700000) / (w * h))));
  zn.setSize(w, h, false);
  for (let c of camera) {
    c.aspect = w / (split ? 2 : 1) / h;
    c.fov = split ? 61 : 56;
    c.near = 0.075;
    c.far = 140;
    c.updateProjectionMatrix();
  }
  camSnap = true;
}
function resetCam() {
  aimYaw = yaw = 0;
  aimPitch = pitch = 0.34;
  aimZoom = zoom = 5.4;
  camSnap = true;
}
function showHome() {
  phase = "home";
  screen("home");
  el("loading").hidden = true;
  try {
    el("resumeWorld").hidden = ![1, 2, 3].some((n) => localStorage.getItem("lvpark" + n));
  } catch {}
}
// The two actors and their textures move from the park to the garden.
function releaseScene(scene, ...survivors) {
  if (!scene) return;
  const resources = new Set();
  scene.traverse((obj) => {
    if (obj.isInstancedMesh) resources.add(obj);
    if (obj.geometry) resources.add(obj.geometry);
    if (obj.material) resources.add(obj.material);
    if (obj.material?.map) resources.add(obj.material.map);
    if (obj.shadow) resources.add(obj.shadow);
  });
  for (const keep of survivors) keep.traverse((obj) => {
    resources.delete(obj.geometry);
    resources.delete(obj.material);
    resources.delete(obj.material?.map);
  });
  for (const resource of resources) resource.dispose();
  scene.clear();
  zn.renderLists.dispose();
}
function visitWorld(resume = false, style = null) {
  if (loading) return;
  loading = true;
  phase = "world";
  cancelAnimationFrame(loopId);
  voices.stop();
  window.lvVoices = voices;
  score.stop();
  document.exitPointerLock?.();
  releaseScene(intro?.scene);
  intro = null;
  releaseScene(kt);
  zn.dispose();
  zn.forceContextLoss();
  world?.free();
  const next = window.worldSource
    .replace("/*START_STYLE*/", JSON.stringify(style || (resume ? "resume" : coop ? "local" : "solo")))
    .replace("/*SOUND_SETTING*/", muted ? "true" : "false");
  delete window.worldSource;
  delete window.fallback;
  document.open();
  document.write(next);
  document.close();
}
function createWorld() {
  world = new RAPIER.World({ x: 0, y: -17, z: 0 });
  world.timestep = 1 / 60;
  const tile = (x, y, z, w, h, l) =>
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(w / 2, h / 2, l / 2)
        .setTranslation(x, y, z)
        .setFriction(0),
    );
  tile(0, -0.5, 3, 12, 1, 12);
  tile(0, -0.5, -13.5, 12, 1, 11);
  bridge = tile(0, -0.14, -5.5, 3.2, 0.28, 5.02);
  bridge.setEnabled(false);
  for (let side of [-1, 1]) {
    tile(4.69 * side, 1, -5, 0.36, 4, 29);
    tile(2.8 * side, 1.6, -15.6, 0.32, 3.2, 0.32);
    for (let z of [-2.6, -8.5]) tile(1.85 * side, 0.66, z, 0.44, 1.32, 0.44);
  }
  tile(0, 1, 7.15, 12, 4, 0.4);
  tile(0, 1, -18.3, 12, 4, 0.4);
  for (let p of cast) {
    p.rb = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().lockRotations().setCanSleep(false).setCcdEnabled(true),
    );
    p.col = world.createCollider(
      RAPIER.ColliderDesc.capsule(0.57, 0.28).setFriction(0).setRestitution(0).setCollisionGroups(0x00010002),
      p.rb,
    );
    p.slerp = createSlerpVec3();
    p.dir = Jo(0, 0, -1);
  }
}
function spawn(p) {
  let x = p.side * (p.check ? 1 : 0.94),
    z = p.check ? -9.2 : 4.5;
  p.rb.setTranslation({ x, y: 0.851, z }, true);
  p.rb.setLinvel(zero, true);
  p.base.position.set(x, 0, z);
  p.base.rotation.set(0, pi, 0);
  p.base.scale.setScalar(1);
  p.dir.set(0, 0, -1);
  p.body.rotation.set(0, 0, 0);
  p.head.rotation.set(0, 0, 0);
  p.ground = true;
  p.on = false;
  p.buffer = 0;
  p.grace = 0;
  p.step = 0;
  let d = faces[p.i];
  d.brows.forEach((b) => (b.rotation.z = 0));
  d.mouth.scale.y = 0.009;
  d.eyes.forEach((o) => (o.scale.y = o.userData.h || o.scale.y));
}
function garden() {
  keys.clear();
  joy = [0, 0];
  phase = "play";
  screen("ui");
  t = lift = ending = lead = 0;
  unlocked = false;
  follow = true;
  previous = "";
  resetCam();
  bridge.setEnabled(false);
  for (let p of cast) {
    kt.add(p.base, p.shadow);
    p.got = p.check = false;
    spawn(p);
  }
  if (intro) {
    releaseScene(intro.scene, kt);
    intro = null;
  }
  if (drop) {
    releaseScene(drop.scene, kt);
    drop = null;
  }
  el("flash").style.opacity = 0;
  size();
  label();
  msg(
    coop
      ? "Alex takes blue. Emma takes coral."
      : "Move the mouse to look around  ·  Walk to your glowing seal",
    4,
  );
  score.spark();
  visuals(0);
}
function start(dual = false, skip = false) {
  if (!ready || phase !== "home") return;
  score.start();
  coop = dual;
  split = false;
  film = 0;
  if (skip) return garden();
  phase = "montage";
  screen("montage");
  el("begin").blur();
  keys.clear();
  hits.clear();
  canvas.style.filter = "sepia(.3) saturate(1.15) brightness(1.04)";
  memories = montage(el, score, speak);
  memories.begin(coop);
}
function press(id, fn) {
  el(id).onclick = (e) => {
    e.currentTarget.blur();
    fn();
  };
}
press("begin", () => start());
press("quick", () => start(false, true));
press("duo", () => start(true));
press("resumeWorld", () => visitWorld(true));
press("onlineWorld", () => visitWorld(false, "online"));
press("skip", beginFall);
press("mskip", () => memories?.skip());
press("fskip", () => drop?.skip());
press("screen", () => {
  try {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    )?.catch(() => {});
  } catch {}
});
function voiceLabels() {
  for (const id of ["voices", "pauseVoices"]) {
    el(id).textContent = voices.enabled ? "Voices on" : "Voices off";
    el(id).setAttribute("aria-pressed", String(voices.enabled));
  }
}
voices.bind();
voiceLabels();
for (const id of ["voices", "pauseVoices"]) press(id, () => {
  voices.setEnabled(!voices.enabled);
  voiceLabels();
});
function sound() {
  muted = !score.toggle();
  if (muted) voices.stop();
  el("sound").textContent = el("audio").textContent = muted ? "Sound off" : "Sound on";
}
press("audio", sound);
press("sound", sound);
function clear() {
  keys.clear();
  joy = [0, 0];
}
function pause() {
  if (phase !== "play" || ending) return;
  clear();
  document.exitPointerLock?.();
  voices.stop();
  el("panel").showModal();
}
press("pause", pause);
press("back", () => el("panel").close());
press("reset", () => {
  el("panel").close();
  garden();
});
press("quit", () => location.reload());
function swap() {
  lead = 1 - lead;
  label();
  msg(names[lead] + " leads", 1.1);
}
function view() {
  split = !split;
  size();
  label();
}
press("mode", () => {
  coop = !coop;
  lead = 0;
  follow = true;
  label();
  msg(coop ? "Emma uses the arrow keys and Enter." : "Your partner will help with the puzzle.");
});
press("view", view);
press("swap", swap);
press("jump", () => (cast[lead].buffer = 0.15));
document.addEventListener("visibilitychange", () => {
  prev = performance.now();
  clear();
});
window.addEventListener("blur", clear);
window.addEventListener("resize", size);
window.addEventListener("keydown", (e) => {
  if (el("panel").open || e.altKey || e.ctrlKey || e.metaKey) return;
  let k = e.code;
  if (phase === "home") {
    if (k === "Enter" && document.activeElement === document.body) {
      e.preventDefault();
      start();
    }
    return;
  }
  if (phase === "montage" || phase === "fall") {
    if (["Space", "Tab", "Enter", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(k)) e.preventDefault();
    if (k === "Escape" && !e.repeat) (phase === "montage" ? memories : drop).skip();
    if (!e.repeat) hits.add(k);
    keys.add(k);
    return;
  }
  if (phase === "film") {
    if (["Enter", "Space", "Escape"].includes(k) && !e.repeat) {
      e.preventDefault();
      beginFall();
    }
    return;
  }
  if (phase !== "play" || ending) return;
  if (["Space", "Tab", "Enter", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(k))
    e.preventDefault();
  keys.add(k);
  if (e.repeat) return;
  if (k === "Escape" || k === "KeyP") {
    e.preventDefault();
    pause();
    return;
  }
  if (k === "KeyV") view();
  if (k === "KeyN") resetCam();
  if (k === "KeyR") garden();
  if (k === "Tab") swap();
  if (k === "KeyF" && !coop) {
    follow = !follow;
    label();
    msg(follow ? "Partner assist on" : "Partner will wait here", 1.4);
  }
  if (k === "Space" || k === "Enter")
    cast[k === "Space" ? (coop ? 0 : lead) : coop ? 1 : 1 - lead].buffer = 0.15;
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
let touchId = null,
  lastXY;
canvas.addEventListener("pointerdown", (e) => {
  if (phase === "montage") hits.add("Space"); // a tap or click is Alex's action button
  if (phase !== "play") return;
  if (e.pointerType === "mouse") {
    try {
      canvas.requestPointerLock?.()?.catch(() => {});
    } catch {}
  } else {
    touchId = e.pointerId;
    canvas.setPointerCapture(touchId);
    lastXY = [e.clientX, e.clientY];
  }
});
canvas.onlostpointercapture = () => (touchId = null);
window.addEventListener("pointermove", (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
  if (phase !== "play" || el("panel").open || ending) return;
  let x = e.movementX,
    y = e.movementY;
  if (e.pointerType !== "mouse") {
    if (e.pointerId !== touchId) return;
    x = (e.clientX - lastXY[0]) * 1.55;
    y = (e.clientY - lastXY[1]) * 1.55;
    lastXY = [e.clientX, e.clientY];
  }
  aimYaw -= x * 0.004;
  aimPitch = sat(aimPitch + y * 0.003, 0.025, 1.16);
});
canvas.onwheel = (e) => {
  if (phase === "play") aimZoom = sat(aimZoom + e.deltaY * 0.004, 2.55, 9);
};
const stick = el("stick");
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) {
    let b = stick.getBoundingClientRect();
    joy = [(e.clientX - b.left - b.width / 2) / 28, (e.clientY - b.top - b.height / 2) / 28];
  }
};
stick.onlostpointercapture = () => (joy = [0, 0]);
function navigate(p) {
  let a = p.base.position,
    side = p.side,
    x = side * 2.8,
    z = -0.9;
  if (unlocked) {
    if (lift < 1) return [0, 0];
    if (a.z > -3.1 && absX(a.x) > 0.8) {
      x = side * 0.53;
      z = -1.72;
    } else if (a.z > -9.24) {
      x = side * 0.51;
      z = -9.55;
    } else if (!p.got) {
      x = side * 3;
      z = -11.55;
    } else if (cast[lead].got) {
      x = side * 0.64;
      z = -15.55;
    } else return [0, 0];
  }
  let l = hypot(x - a.x, z - a.z);
  if (l < 0.1) return [0, 0];
  let f = Math.min(1, l * 1.8) / l;
  return [(x - a.x) * f, (z - a.z) * f];
}
const absX = Math.abs;
const key = (k) => +keys.has(k);
function move(p, dt) {
  let second = coop ? p.i === 1 : p.i !== lead;
  let x = second ? key("ArrowRight") - key("ArrowLeft") : key("KeyD") - key("KeyA"),
    z = second ? key("ArrowDown") - key("ArrowUp") : key("KeyS") - key("KeyW");
  if (p.i === lead) {
    x += joy[0];
    z += joy[1];
  }
  let dir = Jo(x, 0, z).applyAxisAngle(Jo(0, 1, 0), yaw);
  let ai = !coop && second && !x && !z;
  if (ai && follow) {
    [dir.x, dir.z] = navigate(p);
  }
  let mag = sat(dir.length()),
    running = !ai && (key("ShiftLeft") || key("ShiftRight"));
  if (mag < 0.09 || ending) mag = 0;
  let speed = mag * (running ? 6.45 : ai ? 4.65 : 4.18);
  if (mag) {
    dir.normalize();
    p.dir.copy(p.slerp(p.dir, dir, 1 - Math.exp(-16 * dt), Jo(0, 1, 0))).normalize();
    p.base.rotation.y = Math.atan2(p.dir.x, p.dir.z);
  }
  p.buffer -= dt;
  p.grace = p.ground ? 0.083 : p.grace - dt;
  let jump = p.grace > 0 && p.buffer > 0;
  if (jump) {
    p.buffer = p.grace = 0;
    score.note(57 + p.i * 5, 0.45, 0.09, 0, 1.8);
  }
  // Flat terrain version of Ecctrl's projected velocity / impulse controller.
  let vel = p.rb.linvel(),
    planar = Jo(vel.x, 0, vel.z),
    reject = planar.clone().sub(planar.clone().projectOnVector(dir));
  let imp = dir
    .multiplyScalar(speed)
    .sub(planar)
    .addScaledVector(reject, p.ground && mag ? -0.52 : 0)
    .multiplyScalar(p.rb.mass() * (p.ground ? 0.39 : 0.17));
  if (jump) imp.y = (6.78 - vel.y) * p.rb.mass();
  p.rb.applyImpulse(imp, true);
  p.state = resolveEcctrlAnimationState({
    isOnGround: p.ground,
    wasOnGround: p.was ?? true,
    isFalling: vel.y < 0,
    isMoving: !!mag,
    runActive: !!running,
    jumpActive: jump,
  });
  p.was = p.ground;
}
function animate(p, dt) {
  let a = p.base.position,
    v = p.rb.linvel(),
    b = p.rb.translation();
  a.set(b.x, b.y - 0.85, b.z);
  if (a.y < -3.4) {
    spawn(p);
    msg("Back on solid ground. Cross at the center.", 2.3);
    return;
  }
  p.ground = a.y < 0.05 && a.y > -0.12 && Math.abs(v.y) < 0.3;
  if (p.ground) {
    if (a.z < -8.55) p.check = true;
    if (a.z > -2.57) p.check = false;
  }
  p.shadow.visible = a.y > -0.08 && (a.z >= -3 || a.z <= -8 || (lift === 1 && absX(a.x) < 1.6));
  p.shadow.position.set(a.x, 0.025, a.z);
  let on = p.ground && hypot(a.x - p.side * 2.8, a.z + 0.9) < 1.055;
  if (on && !p.on && !unlocked) score.note(p.i ? 76 : 69);
  p.on = on;
  if (lift === 1 && !p.got && hypot(a.x - p.side * 3, a.z + 11.55) < 1.15) {
    p.got = true;
    score.spark();
    msg(p.i ? "Emma found the coral light." : "Alex found the blue light.", 1.75);
  }
  let walk = p.state === "WALK" || p.state === "RUN",
    run = p.state === "RUN",
    spd = hypot(v.x, v.z);
  p.phase += dt * (walk ? (run ? 14 : 10) : 3);
  let swing = p.ground ? (walk ? sin(p.phase) * (run ? 0.84 : 0.61) : 0) : 0.51;
  if (walk && p.ground && t > p.step && spd > 2 && p.i === lead) {
    p.step = t + (run ? 0.22 : 0.32);
    score.note(37 + Math.random() * 3, 0.135, 0.081, 0, 0.48);
  }
  p.body.position.y = 0.73 + (walk ? 0.048 * absX(sin(p.phase)) : 0.014 * sin(t * 2 + p.i));
  p.body.rotation.x = run ? 0.19 : walk ? 0.08 : 0;
  p.head.rotation.y = walk ? 0 : sin(t * 1.4 + p.i) * 0.16;
  for (let k = 0; k < 2; k++) {
    let d = k ? 1 : -1;
    p.limbs[k].rotation.x = d * swing;
    p.arms[k].rotation.x = -d * swing * 0.85;
    p.arms[k].rotation.z = d * (ending ? 2.24 : p.ground ? 0.17 : 1.14);
    p.tails[k].rotation.x = (walk ? -0.12 : -0.89) + 0.14 * sin(t * 5 + k);
    p.tails[k].rotation.y = 0.19 * sin(t * 4 + k * 0.6);
  }
}
function step(dt) {
  t += dt;
  for (let p of cast) move(p, dt);
  world.step();
  for (let p of cast) animate(p, dt);
  if (!unlocked && cast.every((p) => p.on)) {
    unlocked = true;
    score.spark();
    speak("E", "We still know how to do this.");
    msg("Emma  ·  We still know how to do this.", 2.7);
  }
  if (unlocked && lift < 1) {
    lift = Math.min(1, lift + dt * 0.68);
    if (lift === 1) bridge.setEnabled(true);
  }
  if (!ending && cast.every((p) => p.got && hypot(p.base.position.x, p.base.position.z + 15.55) < 1.95)) {
    ending = dt;
    score.burst();
    clear();
    speak("A", "This time, I’m listening.");
    msg("Alex  ·  This time, I’m listening.", 3);
  }
  if (ending) {
    ending += dt;
    el("flash").style.opacity = soft((ending - 1.14) / 1.1);
    if (ending > 2.5) visitWorld();
  }
}
function visuals(dt) {
  if (t > hintUntil) el("hint").textContent = "";
  Lu.forEach((m, i) => {
    let f = sat(lift * 2 - i / 10);
    m.position.y = -6 * (1 - f) ** 3;
    m.rotation.z = (1 - f) * 0.32;
  });
  Pu.forEach(({ mark, halo }, i) => {
    mark.position.y = 1.07 + 0.13 * sin(2 * t + i);
    mark.rotation.y = t;
    mark.visible = !unlocked && !cast[i].on;
    halo.material.opacity = unlocked || cast[i].on ? 0.92 : 0.27;
    Yo[i].visible = unlocked && !cast[i].got;
    Yo[i].rotation.y = t;
    Yo[i].position.y = 1.31 + 0.16 * sin(t * 2 + i);
  });
  Ds.visible = cast.every((p) => p.got);
  Ds.rotation.z = t * 0.28;
  let n = cast.filter((p) => (unlocked ? p.got : p.on)).length;
  let desc = ending
    ? ["HEARTHVALE", "Beyond the gate", "The apartment is a memory. Find the gold diamond."]
    : Ds.visible
      ? ["03 / 03", "Meet inside the golden gate", "Step into the ring together."]
      : unlocked
        ? lift < 1
          ? ["01 / 03", "The bridge is rising", "Wait for the last plank to land."]
          : [
              "02 / 03",
              "Collect the sky lights  ·  " + n + "/2",
              "Cross the center bridge and find your color.",
            ]
        : ["01 / 03", "Awaken the two seals  ·  " + n + "/2", "Alex stands on blue. Emma stands on coral."];
  if (desc[1] !== previous) {
    previous = desc[1];
    ["step", "goal", "detail"].forEach((id, i) => (el(id).textContent = desc[i]));
  }
  for (let i = 1; i < Bn.length; i += 3) {
    Bn[i] -= dt * 0.36;
    if (Bn[i] < 0) Bn[i] += 8;
    Bn[i - 1] += sin(i + t) * dt * 0.24;
  }
  Tc.attributes.position.needsUpdate = true;
}
function drawPlay(dt) {
  let damp = 1 - Math.exp(-dt * 18);
  yaw += (aimYaw - yaw) * damp;
  pitch += (aimPitch - pitch) * damp;
  zoom += (aimZoom - zoom) * damp;
  let w = innerWidth / (split ? 2 : 1),
    h = innerHeight;
  for (let i = 0; i < (split ? 2 : 1); i++) {
    let c = camera[i],
      o = cast[split ? i : lead].base.position.clone(),
      other = cast[1 - lead].base.position,
      d = zoom;
    if (coop && !split) {
      d += Math.min(13, o.distanceTo(other) * 0.67);
      o.lerp(other, 0.5);
    }
    o.y = 1.24 + Math.max(0, o.y) * 0.54;
    c.userData.focus ??= o.clone();
    if (camSnap) c.userData.focus.copy(o);
    else c.userData.focus.lerp(o, 1 - Math.exp(-dt * 13));
    let target = c.userData.focus;
    d *= Math.max(1, Math.min(1.35, 0.82 / c.aspect));
    c.position.copy(target).addScaledVector(Jo(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)), d);
    c.lookAt(target);
    c.near = Math.max(0.07, d * 0.46);
    c.updateProjectionMatrix();
    zn.setViewport(i * w, 0, w, h);
    zn.setScissor(i * w, 0, w, h);
    zn.shadowMap.autoUpdate = i === 0;
    zn.render(kt, c);
  }
  camSnap = false;
}
let lastMenuFrame = -Infinity,
  prev = performance.now(),
  acc = 0,
  frameCost = 0,
  frames = 0;
function loop(now) {
  if (loading) return;
  loopId = requestAnimationFrame(loop);
  if (phase === "home" && now - lastMenuFrame < 32) return;
  lastMenuFrame = now;
  let dt = Math.min(0.125, (now - prev) / 1000),
    real = Math.min(0.5, (now - prev) / 1000);
  prev = now;
  if (document.hidden || el("panel").open) return;
  frameCost += real;
  frames++;
  if (frames === 60) {
    if (frameCost > 2.45 && zn.getPixelRatio() > 0.81)
      zn.setPixelRatio(Math.max(0.8, zn.getPixelRatio() * 0.85));
    frameCost = frames = 0;
  }
  clock += real;
  if (phase !== "home") score.tick(phase === "film" ? film : phase === "play" ? t : clock, phase !== "film");
  if (phase === "montage") {
    memories.update(real, ctl);
    hits.clear();
    if (memories.over) beginFilm();
    // The park, warm and slowly circling, behind the memory cards.
    intro.frame(-1, clock, 0, 0, -1);
    const a = clock * 0.11;
    intro.cam.position.set(Math.sin(a) * 4.4, 1.9, 3.4 + Math.cos(a) * 1.2);
    intro.cam.lookAt(0, 1.05, 0);
    zn.setViewport(0, 0, innerWidth, innerHeight);
    zn.setScissor(0, 0, innerWidth, innerHeight);
    zn.render(intro.scene, intro.cam);
  } else if (phase === "fall") {
    // Fixed small steps keep collisions honest when frames are long.
    for (let left = real; left > 0.0001; left -= 0.05) drop.step(Math.min(left, 0.05), ctl);
    hits.clear();
    if (drop.time > fallTalkUntil) el("fwho").textContent = el("fline").textContent = "";
    if (drop.time > fallNoteUntil) el("fnote").textContent = "";
    el("flash").style.opacity = Math.max(1 - soft(drop.time / 0.8), soft((drop.time - 42.6) / 1.3));
    drop.draw(clock);
    zn.setViewport(0, 0, innerWidth, innerHeight);
    zn.setScissor(0, 0, innerWidth, innerHeight);
    zn.render(drop.scene, drop.cam);
    if (drop.over) {
      garden();
      el("flash").style.opacity = 1;
    }
  } else if (phase === "home" || phase === "film") {
    let speaker = -1;
    if (phase === "film") {
      let old = film;
      film += real;
      if (old < beats.envelope && film >= beats.envelope) score.note(55, 3.2, 0.08);
      if (old < beats.hush && film >= beats.hush) score.hush(true);
      if (old < beats.burst && film >= beats.burst) {
        score.hush(false);
        score.burst();
      }
      let [at, who, line] = introLines.filter((a) => a[0] <= film).at(-1);
      if (old === 0 || old < at) {
        if (who < 0) voices.stop();
        else speak(names[who][0], line);
      }
      speaker = who;
      el("speaker").textContent = names[who] || "";
      el("speaker").style.color = colors[who] || "";
      el("words").textContent = line;
      el("flash").style.opacity = Math.max(
        0.71 * Math.exp(-Math.abs(film - (beats.burst + 0.32)) * 8),
        soft((film - (beats.end - 1.25)) / 1.01),
      );
      if (film >= beats.end) {
        beginFall();
        el("flash").style.opacity = 1;
        return;
      }
    }
    intro.frame(phase === "home" ? -1 : film, clock, mx, my, speaker);
    zn.setViewport(0, 0, innerWidth, innerHeight);
    zn.setScissor(0, 0, innerWidth, innerHeight);
    zn.render(intro.scene, intro.cam);
  } else {
    if (!ending) el("flash").style.opacity = 1 - soft(t / 0.68);
    acc += dt;
    while (acc >= 1 / 60 && !loading) {
      step(1 / 60);
      acc -= 1 / 60;
    }
    if (loading) return;
    visuals(dt);
    drawPlay(dt);
  }
}
zn.setScissorTest(true);
size();
RAPIER.init()
  .then(() => {
    createWorld();
    ready = true;
    if (/^#(online|join=[a-f0-9]{8})$/i.test(location.hash) && /^https?:$/.test(location.protocol)) {
      visitWorld(false, "online");
      return;
    }
    showHome();
    loopId = requestAnimationFrame(loop);
  })
  .catch((e) => {
    console.error(e);
    window.fallback();
  });
