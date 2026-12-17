// Chapter 1 prologue, beat 3: the fall through the portal.
// Both characters skydive through a sky of keepsakes and their own drifting furniture.
// The world scrolls upward; the players steer in the horizontal plane.
import * as T from "three";
const { sin, cos, PI, hypot, min, max, abs } = Math;
const sat = (v, a = 0, b = 1) => min(b, max(a, v));
const LENGTH = 44,
  RISE = 15,
  START = -58;

const keepsakeNames = [
  "Our first key, cut slightly crooked",
  "Two mugs from the station",
  "A receipt for six forks",
  "A birthday card signed twice",
  "The sketch on a napkin",
];
// [arrival second, x, z] for keepsakes and [arrival second, x, z, kind] for furniture.
const sparks = [
  [4.5, -2, 0],
  [6, 2.4, -1],
  [8.2, 0, 1.2],
  [10.5, -3.2, -1.5],
  [12, 3, 1],
  [14.5, -1, -2],
  [16, 1.2, 0.5],
  [18.5, -3.5, 1],
  [20, 3.4, -1.8],
  [22.5, 0, -0.5],
  [24.5, -2.2, 1.6],
  [26, 2.2, 1.6],
  [28.5, -0.6, -1.8],
  [30.5, 3.6, 0.2],
  [32.5, -3.6, 0.2],
  [34.5, 0, 0.8],
];
const junk = [
  [5.2, 0, -0.5, "sofa"],
  [9, -2.6, 0.8, "lamp"],
  [11.2, 2.6, -0.6, "chair"],
  [13.5, 0.4, 1.4, "shelf"],
  [17.2, -2, -1, "sofa"],
  [19.2, 2.2, 1, "lamp"],
  [21.3, -0.2, 0, "chair"],
  [23.4, 3, -1.4, "shelf"],
  [25.3, -3, 0, "chair"],
  [27.3, 1, -1.2, "sofa"],
  [29.4, -1.6, 1.5, "lamp"],
  [31.4, 2.8, 0.8, "shelf"],
  [33.3, -2.6, -1.4, "sofa"],
];
const script = [
  [2.6, 0, "Is that our sofa?"],
  [5.4, 1, "You said you'd sell it!"],
  [8.2, 0, "I said I'd think about selling it!"],
  [14.8, 1, "Alex, grab my hand. We catch more together."],
  [22.6, 0, "Our lamp. Our chairs. Did the whole flat fall in with us?"],
  [26.4, 1, "I'm still holding the programme. Of course I am."],
  [37.2, 0, "Emma... is that ground?"],
  [39.6, 1, "Bend your knees!"],
];
const ouch = [
  "Ow. Bookshelf.",
  "Who packed the lamp?",
  "That chair has never liked me.",
  "I'm fine! The sofa is fine!",
];

export function skyfall(actors, glow) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(52, 1, 0.1, 170);
  scene.fog = new T.Fog(0x41306a, 34, 86);
  scene.add(new T.HemisphereLight(0xfff0f6, 0x6a3f7c, 2.4));
  const sun = new T.DirectionalLight(0xffcf9e, 2.4);
  sun.position.set(3, 9, 5);
  scene.add(sun);

  // Sky: indigo above, a warm sunrise glow far below where the garden waits.
  scene.add(
    new T.Mesh(
      new T.SphereGeometry(120, 40, 20),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        vertexShader: "varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
        fragmentShader:
          "varying vec3 w;void main(){float y=normalize(w).y;vec3 c=mix(vec3(1.,.72,.55),vec3(.55,.33,.62),smoothstep(-.95,-.25,y));c=mix(c,vec3(.15,.13,.36),smoothstep(-.2,.6,y));gl_FragColor=vec4(c,1.);}",
      }),
    ),
  );
  scene.fog.near = 60;

  // Drifting specks and speed streaks give the sense of falling.
  const specks = new T.InstancedMesh(
    new T.BoxGeometry(0.03, 1, 0.03),
    new T.MeshBasicMaterial({ color: 0xfff3dc, transparent: true, opacity: 0.55 }),
    220,
  );
  scene.add(specks);
  const speckSeed = Array.from({ length: 220 }, () => [
    (Math.random() - 0.5) * 34,
    START + Math.random() * 70,
    (Math.random() - 0.5) * 26 - 3,
    0.4 + Math.random() * 1.6,
  ]);
  const clouds = Array.from({ length: 14 }, (_, i) => {
    const s = new T.Sprite(
      new T.SpriteMaterial({ map: glow, color: 0xffe3ef, transparent: true, opacity: 0.32, depthWrite: false }),
    );
    s.scale.setScalar(9 + (i % 4) * 3);
    s.userData.base = [(i % 2 ? 1 : -1) * (5 + (i * 3.7) % 9), START + i * 5, -4 - (i % 3) * 3];
    scene.add(s);
    return s;
  });

  const materials = new Map(), cube = new T.BoxGeometry();
  function solid(col) {
    if (!materials.has(col)) materials.set(col, new T.MeshLambertMaterial({ color: col }));
    return materials.get(col);
  }
  const boxAt = (g, w, h, d, col, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(cube, solid(col));
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  function makeJunk(kind) {
    const g = new T.Group();
    if (kind === "sofa") {
      boxAt(g, 2.3, 0.45, 0.95, 0x8d4f6a, 0, 0, 0);
      boxAt(g, 2.3, 0.7, 0.28, 0x7a4260, 0, 0.45, -0.34);
      for (const s of [-1, 1]) boxAt(g, 0.3, 0.6, 0.95, 0x7a4260, s * 1.1, 0.2, 0);
      for (const s of [-1, 1]) boxAt(g, 0.95, 0.18, 0.7, 0xb06a84, s * 0.5, 0.3, 0.06);
      g.userData.r = 1.25;
    } else if (kind === "lamp") {
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.8, 8), solid(0x3b2a40));
      g.add(pole);
      const shade = new T.Mesh(new T.ConeGeometry(0.45, 0.5, 14, 1, true), solid(0xffd59a));
      shade.material.side = T.DoubleSide;
      shade.position.y = 0.95;
      g.add(shade);
      boxAt(g, 0.5, 0.08, 0.5, 0x3b2a40, 0, -0.9, 0);
      const h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffb35a, blending: T.AdditiveBlending, depthWrite: false }));
      h.scale.setScalar(1.6);
      h.position.y = 0.85;
      g.add(h);
      g.userData.r = 0.65;
    } else if (kind === "chair") {
      boxAt(g, 0.8, 0.1, 0.8, 0xc98a52);
      boxAt(g, 0.8, 0.9, 0.1, 0xc98a52, 0, 0.45, -0.35);
      for (const a of [-1, 1]) for (const b of [-1, 1]) boxAt(g, 0.08, 0.7, 0.08, 0x8a5a36, a * 0.34, -0.38, b * 0.34);
      g.userData.r = 0.75;
    } else {
      boxAt(g, 1.3, 2, 0.4, 0x6b4a3a);
      const cols = [0xe66a5a, 0x5ab1c9, 0xf2c45a, 0x9b6ad6, 0x6ac48a];
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 5; k++) boxAt(g, 0.16, 0.42, 0.3, cols[(r + k) % 5], -0.42 + k * 0.21, -0.55 + r * 0.6, 0.06);
      g.userData.r = 0.95;
    }
    return g;
  }

  const gem = new T.OctahedronGeometry(0.32),
    gemMat = new T.MeshStandardMaterial({ color: 0xffd36a, emissive: 0xc98320, roughness: 0.35 });
  const ground = new T.Group();
  {
    const top = new T.Mesh(new T.CylinderGeometry(14, 9, 3, 28), solid(0x7cc46a));
    ground.add(top);
    const rock = new T.Mesh(new T.ConeGeometry(9, 9, 28), solid(0x8c6a7a));
    rock.rotation.x = PI;
    rock.position.y = -6;
    ground.add(rock);
    const flower = new T.SphereGeometry(0.28, 8, 6);
    for (let k = 0; k < 40; k++) {
      const f = new T.Mesh(flower, solid([0xff8fa3, 0xffd36a, 0xffffff, 0xb08cff][k % 4]));
      const a = k * 2.4,
        d = 2 + ((k * 7) % 11);
      f.position.set(cos(a) * d, 1.6, sin(a) * d);
      ground.add(f);
    }
    scene.add(ground);
  }

  // Hands: a glowing link when the two are close enough to hold on.
  const link = new T.Mesh(
    new T.CylinderGeometry(0.035, 0.035, 1, 6),
    new T.MeshBasicMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.9 }),
  );
  scene.add(link);

  let t, objects, players, said, count, hud, over;
  const dummy = new T.Object3D();

  function spawnAll() {
    objects.forEach((o) => scene.remove(o.mesh, o.ring));
    objects = [];
    for (const [at, x, z] of sparks) {
      const g = new T.Group();
      g.add(new T.Mesh(gem, gemMat));
      const h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffc463, blending: T.AdditiveBlending, depthWrite: false }));
      h.scale.setScalar(1.7);
      g.add(h);
      objects.push({ kind: "spark", at, x, z, r: 0.75, mesh: g, hit: false });
    }
    for (const [at, x, z, kind] of junk) {
      const g = makeJunk(kind);
      objects.push({ kind, at, x, z, r: g.userData.r, mesh: g, hit: false, spin: [0.7 + at % 1, 0.4 + (at * 3) % 1] });
    }
    objects.forEach((o) => {
      o.mesh.visible = false;
      scene.add(o.mesh);
      // A flat ring on the players' plane shows where each object will pass: gold to catch, red to dodge.
      o.ring = new T.Mesh(
        new T.RingGeometry(o.r * 0.78, o.r, 36),
        new T.MeshBasicMaterial({
          color: o.kind === "spark" ? 0xffd36a : 0xff5f6d,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      o.ring.rotation.x = -PI / 2;
      o.ring.position.set(o.x, -0.35, o.z);
      scene.add(o.ring);
    });
  }

  function begin(coop, ui) {
    hud = ui;
    t = 0;
    over = false;
    said = 0;
    count = 0;
    objects = objects || [];
    spawnAll();
    players = actors.map((p, i) => {
      scene.add(p.base);
      p.shadow.visible = false;
      return { p, x: i ? 1.3 : -1.3, z: 0, vx: 0, vz: 0, knock: 0, roll: 0 };
    });
    hud.count(0);
    ground.position.set(0, -140, -2);
  }

  // Height of an object now: it reaches the players' plane (y = 0) at its arrival second.
  const yOf = (o) => (t - o.at) * RISE;

  function ai(me) {
    // Seek the next keepsake on this side; steer away from furniture close below.
    let tx = me.x,
      tz = 0,
      best = 1e9;
    for (const o of objects) {
      const y = yOf(o);
      // The partner only reacts to keepsakes it can see coming, and keeps to its own side.
      if (o.kind !== "spark" || o.hit || y > 0.5 || y < -16 || o.x * (me.p.i ? 1 : -1) < -0.5) continue;
      const d = abs(o.x - me.x) + (o.x * (me.p.i ? 1 : -1) < -1 ? 3 : 0) - y * 0.05;
      if (d < best) {
        best = d;
        tx = o.x;
        tz = o.z;
      }
    }
    let ax = tx - me.x,
      az = tz - me.z;
    for (const o of objects) {
      if (o.kind === "spark" || o.hit) continue;
      const y = yOf(o);
      if (y > 1 || y < -9) continue;
      const dx = me.x - o.x,
        dz = me.z - o.z,
        d = hypot(dx, dz);
      if (d < o.r + 1.6) {
        ax += (dx / (d || 1)) * 4;
        az += (dz / (d || 1)) * 4;
      }
    }
    const l = hypot(ax, az),
      pace = 0.72;
    return l > 0.15 ? [(pace * ax) / max(1, l), (pace * az) / max(1, l)] : [0, 0];
  }

  function step(dt, c) {
    if (over) return;
    t += dt;
    while (said < script.length && script[said][0] <= t) {
      hud.say(script[said][1], script[said][2]);
      said++;
    }
    // Players.
    players.forEach((m, i) => {
      let [ix, iz] = c.human(i) ? c.axis(i) : ai(m);
      if (m.knock > 0) {
        m.knock -= dt;
        ix = iz = 0;
      }
      const k = min(1, dt * 6);
      m.vx += (ix * 7 - m.vx) * k;
      m.vz += (iz * 5.5 - m.vz) * k;
      m.x = sat(m.x + m.vx * dt, -5.6, 5.6);
      m.z = sat(m.z + m.vz * dt, -3.4, 2.6);
      m.roll += (m.knock > 0 ? 14 : 0) * dt;
      if (m.knock <= 0) m.roll += (Math.round(m.roll / (2 * PI)) * 2 * PI - m.roll) * min(1, dt * 5);
    });
    const [a, b] = players,
      apart = hypot(a.x - b.x, a.z - b.z),
      holding = apart < 1.7;
    if (holding) {
      // Holding hands keeps the pair at arm's length. In solo play only the partner
      // is pulled, so the player still has to steer for themselves.
      const pull = (1.25 - apart) * dt * 2,
        dir = (b.x - a.x) / (apart || 1),
        both = c.human(0) === c.human(1);
      if (both || !c.human(0)) a.x -= dir * pull;
      if (both || !c.human(1)) b.x += dir * pull;
    }
    // Objects rise past the players.
    for (const o of objects) {
      const y = yOf(o);
      o.mesh.visible = !o.hit && y > START - 1 && y < 14;
      o.mesh.position.set(o.x, y, o.z);
      const near = o.hit || y > 0.8 ? 0 : sat(1 - -y / 28);
      o.ring.material.opacity = near * 0.75;
      o.ring.scale.setScalar(0.5 + near * 0.5);
      if (o.kind === "spark") o.mesh.rotation.y = t * 2.5;
      else o.mesh.rotation.set(t * o.spin[0], t * o.spin[1], 0.4);
      if (o.hit || abs(y) > 0.7) continue;
      for (const m of players) {
        const reach = o.kind === "spark" && holding ? o.r + 0.3 : o.r;
        if (hypot(m.x - o.x, m.z - o.z) > reach + 0.35) continue;
        if (o.kind === "spark") {
          o.hit = true;
          count++;
          hud.count(count);
          hud.collect(count <= keepsakeNames.length ? keepsakeNames[count - 1] : "A spark of memory");
        } else if (m.knock <= 0) {
          o.hit = true;
          m.knock = 0.9;
          const dx = m.x - o.x || 0.5;
          m.vx = Math.sign(dx) * 6;
          hud.hit(m.p.i, ouch[(count + m.p.i) % ouch.length]);
        }
        break;
      }
    }
    // Ground rises at the end.
    const g = sat((t - 36) / (LENGTH - 36));
    ground.position.y = -140 + g * g * 136;
    if (t >= LENGTH) over = true;
  }

  const ha = new T.Vector3(), hb = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  function draw(clock) {
    // Rigs: belly down, arms out, hair and scarf fluttering.
    players.forEach((m, i) => {
      const p = m.p,
        side = i ? 1 : -1;
      p.base.position.set(m.x, 0.25 * sin(clock * 2.2 + i * 2), m.z - 0.8);
      p.base.rotation.set(PI / 2 - 0.42 + m.vz * 0.04, 0, -m.vx * 0.06 + m.roll);
      p.base.scale.setScalar(1);
      p.body.rotation.set(0, 0, 0);
      p.head.rotation.set(-0.45, 0.15 * sin(clock + i), 0);
      p.arms.forEach((arm, k) => {
        const d = k ? 1 : -1;
        arm.rotation.set(0.2 * sin(clock * 9 + k), 0, d * (1.35 + 0.12 * sin(clock * 7 + k + i)));
      });
      p.limbs.forEach((leg, k) => (leg.rotation.x = (k ? 1 : -1) * 0.35 * sin(clock * 5 + i) - 0.25));
      p.tails.forEach((tail, k) => {
        tail.rotation.x = -0.25 + 0.35 * sin(clock * 16 + k * 2);
        tail.rotation.y = 0.2 * sin(clock * 11 + k);
      });
      void side;
    });
    const [a, b] = players, apart = hypot(a.x - b.x, a.z - b.z);
    ha.set(a.x + 0.55, a.p.base.position.y + 0.25, a.z);
    hb.set(b.x - 0.55, b.p.base.position.y + 0.25, b.z);
    link.visible = apart < 1.7;
    if (link.visible) {
      link.position.copy(ha).lerp(hb, 0.5);
      link.scale.set(1, max(0.05, ha.distanceTo(hb)), 1);
      link.quaternion.setFromUnitVectors(up, hb.sub(ha).normalize());
    }
    speckSeed.forEach(([x, y0, z, len], k) => {
      const y = ((((y0 - START + t * RISE * 1.6) % 70) + 70) % 70) + START;
      dummy.position.set(x, y, z);
      dummy.scale.set(1, len, 1);
      dummy.updateMatrix();
      specks.setMatrixAt(k, dummy.matrix);
    });
    specks.instanceMatrix.needsUpdate = true;
    clouds.forEach((s) => {
      const [x, y0, z] = s.userData.base;
      s.position.set(x, ((((y0 - START + t * RISE * 0.7) % 75) + 75) % 75) + START, z);
    });
    const portrait = innerWidth / innerHeight < 1.1,
      back = portrait ? 1.45 : 1,
      shake = 0.04 * sin(clock * 31) * (1 - sat((t - 40) / 4));
    cam.aspect = innerWidth / innerHeight;
    // Near top-down: objects rise out of the depths toward the centre of the screen.
    cam.fov = portrait ? 66 : 56;
    cam.updateProjectionMatrix();
    cam.position.set(shake, 10.5 * back, 3 * back);
    cam.lookAt(0, -3, -0.8);
  }

  return {
    scene,
    cam,
    begin,
    step,
    draw,
    get over() {
      return over;
    },
    get time() {
      return t;
    },
    get count() {
      return count;
    },
    skip() {
      over = true;
    },
  };
}
