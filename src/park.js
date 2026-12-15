import * as T from "three";
const { sin, cos, PI, abs } = Math,
  tau = 2 * PI,
  V = (...a) => new T.Vector3(...a);
const sat = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => {
    x = sat(x);
    return x * x * (3 - 2 * x);
  };
export function park(actors, glow, shadowTex, skin) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(39, 1, 0.025, 180);
  let seed = 73;
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296,
    r = (a, b) => a + (b - a) * rand(),
    pick = (a) => a[Math.floor(rand() * a.length)];
  const at = (o, x, y, z, p = scene) => {
    p.add(o);
    o.position.set(x, y, z);
    return o;
  };
  scene.fog = new T.FogExp2(0xf4a090, 0.0175);
  const sun = at(new T.DirectionalLight(0xffb172, 4), 2, 5, -9);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 0.5, far: 30 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.014;
  sun.shadow.bias = -0.0004;
  scene.add(new T.HemisphereLight(0xffe6fc, 0xe18c74, 1.55));
  at(new T.DirectionalLight(0xffdfc3, 1.15), -3, 5, 4);
  const time = { value: 0 };
  const noise = `
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fb(vec2 p){return n(p)*.55+n(p*2.1)*.27+n(p*4.3)*.13+n(p*9.)*.05;}`;
  function shader(geo, frag, p = scene) {
    return at(
      new T.Mesh(
        geo,
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: { t: time },
          vertexShader: `
 varying vec3 w; varying vec2 v;
 void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.); w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
          fragmentShader: `varying vec3 w;varying vec2 v; uniform float t;` + noise + frag,
        }),
      ),
      0,
      0,
      0,
      p,
    );
  }
  const sky = shader(
    new T.SphereGeometry(124, 48, 24),
    `
 void main(){vec3 d=normalize(w-cameraPosition);float y=d.y;
 float s=distance(d,normalize(vec3(.006,.154,-1.)));
 vec3 col=mix(vec3(1.,.68,.43),vec3(.91,.39,.49),smoothstep(.03,.32,y));
 col=mix(col,vec3(.20,.22,.46),smoothstep(.2,.65,y));
 float c=fb(d.xy*vec2(3.,21.)+vec2(.009*t,0.));
 col=mix(col,vec3(.63,.32,.49),.65*smoothstep(.52,.76,c));
 col+=vec3(1.,.50,.13)*.55*exp(-s*4.5)+vec3(.15,.18,.13)*smoothstep(.61,.75,c);
 col=mix(col,vec3(1.,1.,.85),1.-smoothstep(.060,.063,s));
 gl_FragColor=vec4(col,1.);}`,
  );
  const water = shader(
    new T.PlaneGeometry(170, 85),
    `
 void main(){vec3 d=normalize(w-cameraPosition);
 float h=fb(w.xz*vec2(2.3,14.)+vec2(t*.36,t*.74));
 float s=abs(d.x-.006+(h-.5)*.35);
 vec3 c=mix(vec3(.32,.22,.40),vec3(.97,.49,.49),h);
 c+=vec3(1.,.67,.26)*exp(-s*14.)*smoothstep(.41,.69,h)*1.6;
 gl_FragColor=vec4(c,1.);}`,
  );
  water.rotation.x = -PI / 2;
  water.position.set(0, -0.36, -46);
  const batches = new Map(),
    box = new T.BoxGeometry(),
    windowPane = new T.PlaneGeometry(),
    leaf = new T.IcosahedronGeometry(1, 0),
    pole = new T.CylinderGeometry(0.8, 1, 1, 9),
    ball = new T.SphereGeometry(1, 10, 8);
  function shape(geo, col, x, y, z, a, b, c, lit = false, cast = true) {
    let key = geo.uuid + lit + cast;
    if (!batches.has(key)) batches.set(key, { geo, lit, cast, list: [] });
    // Store only placement data until the instanced mesh is ready.
    const m = {x, y, z, a, b, c, rotation:new T.Euler()};
    batches.get(key).list.push([m, col]);
    return m;
  }
  function rod(a, b, w, col = 0x392733, geo = pole) {
    let m = shape(geo, col, ...a.clone().lerp(b, 0.5).toArray(), w, a.distanceTo(b), w);
    m.quaternion = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  }
  function halo(x, y, z, size, col = 0xff9944, opacity = 0.6, p = scene) {
    let b = at(
      new T.Sprite(
        new T.SpriteMaterial({
          map: glow,
          color: col,
          blending: T.AdditiveBlending,
          opacity,
          depthWrite: false,
        }),
      ),
      x,
      y,
      z,
      p,
    );
    b.scale.setScalar(size);
    return b;
  }
  for (let i = -42; i < 42; i++) {
    let x = i * 1.34,
      z = r(-51, -32),
      h = r(1.2, 7.5) * (0.38 + 0.7 * sat(abs(x) / 15));
    shape(box, pick([0x58345b, 0x352c50, 0x78425a, 0x443856]), x, h / 2 - 1, z, 1.58, h, 2, false, false);
    if (rand() < 0.35) shape(pole, 0x493454, x, h - 0.2, z, 0.055, 2, 0.055, false, false);
    for (let j = 0; j < 27; j++)
      shape(
        windowPane,
        pick([0xffca87, 0xf6966e]),
        x + pick([-0.5, 0, 0.5]),
        Math.floor(r(0, h - 1) * 3) / 3,
        z + 1.03,
        0.17,
        0.095,
        0.04,
        true,
        false,
      );
  }
  for (let i = -11; i <= 11; i++)
    for (let j = -5; j < 9; j++)
      shape(
        box,
        pick([0xa5817c, 0xae877a, 0x9e7876, 0xb88b78]),
        i * 1.25 + (j % 2) * 0.62,
        -0.112,
        j * 0.88,
        1.242,
        0.22,
        0.871,
        false,
        false,
      );
  for (let i = -35; i <= 35; i++) shape(pole, 0x322238, i * 0.45, 0.38, -4.1, 0.019, 0.78, 0.019);
  for (let y of [0.16, 0.76]) shape(box, 0x372336, 0, y, -4.1, 30, 0.055, 0.064);
  for (let i of [-1, 1]) {
    let bx = 3 * i,
      bz = -1.51;
    for (let j = 0; j < 5; j++) shape(box, 0x7e4131, bx, 0.45, bz - 0.24 + j * 0.115, 2.06, 0.066, 0.105);
    for (let j = 0; j < 3; j++)
      shape(box, 0x8d4732, bx, 0.61 + j * 0.15, bz - 0.31 - j * 0.027, 2.06, 0.127, 0.06);
    for (let d of [-0.82, 0.82]) {
      for (let k of [-0.21, 0.21]) shape(box, 0x302336, bx + d, 0.22, bz + k, 0.084, 0.48, 0.084);
      rod(V(bx + d, 0.17, bz - 0.22), V(bx + d, 0.98, bz - 0.4), 0.035);
      shape(box, 0x332334, bx + d, 0.39, bz, 0.09, 0.085, 0.58);
    }
    for (let z of [-2.5, 3.9]) {
      let x = (z < 0 ? 3.85 : 5.65) * i;
      for (let [y, w, h] of [
        [1.31, 0.065, 2.62],
        [0.26, 0.145, 0.53],
        [0.56, 0.115, 0.16],
        [2.46, 0.13, 0.15],
        [2.58, 0.215, 0.085],
        [3.06, 0.275, 0.075],
        [3.21, 0.066, 0.27],
      ])
        shape(pole, 0x2c1c30, x, y, z, w, h, w);
      shape(pole, 0xffefba, x, 2.82, z, 0.187, 0.46, 0.187, true);
      for (let a = 0; a < 4; a++)
        shape(
          pole,
          0x372737,
          x + 0.17 * cos((a * PI) / 2),
          2.82,
          z + 0.17 * sin((a * PI) / 2),
          0.018,
          0.48,
          0.018,
        );
      halo(x, 2.82, z, 2.45, 0xff8033, 0.84);
      at(new T.PointLight(0xff922e, 3, 4), x, 2.75, z);
    }
    for (let j = 0; j < 6; j++) {
      let x = i * (j === 0 ? 4.75 : r(5.7, 9)),
        z = j === 0 ? -2.65 : r(-3, 6);
      let top = V(x - i * 0.5, 3.9, z);
      rod(V(x, -0.2, z), top, 0.32);
      for (let m = 0; m < 9; m++) {
        let tip = V(x + r(-2.85, 2.85), r(3.52, 5.7), z + r(-2, 2)),
          elbow = top.clone().lerp(tip, 0.6);
        elbow.y -= 0.59;
        rod(V(x - i * 0.28, 2.28, z), elbow, 0.104);
        rod(elbow, tip, 0.075);
        for (let k = 0; k < 22; k++) {
          let q = r(0.18, 0.78),
            dx = tip.x + r(-1, 1),
            dy = tip.y + r(-0.6, 0.7),
            dz = tip.z + r(-0.96, 0.96);
          shape(
            leaf,
            pick([0xd84c52, 0xff8365, 0xb33b54, 0x9b3053, 0x6b2749, 0xf06b59]),
            dx,
            dy,
            dz,
            q,
            0.68 * q,
            q,
          ).rotation.y = rand() * 6;
          shape(leaf, 0xff9874, dx, dy - q * 0.74, dz, 0.115, 0.04, 0.095).rotation.z = rand() * 5;
        }
      }
    }
    for (let j = 0; j < 730; j++) {
      let x = r(1.8, 6) * i,
        z = r(-4, 5);
      if (abs(x) < 4.2 && z < 0.5 && z > -2.35) continue;
      if (z > 0.5 && abs(x) < 3.8 && z < 2.5) continue;
      const h = r(0.09, 0.43);
      shape(leaf, pick([0x173c40, 0x576130, 0x35533e, 0x243838]), x, 0, z, 0.14, h, 0.13).rotation.z = r(
        -0.67,
        0.67,
      );
      if (j % 3 == 0)
        shape(leaf, pick([0xffda93, 0xf24f58, 0xff8166, 0xffadba]), x, h * 0.93, z, 0.061, 0.052, 0.07);
    }
  }
  for (let j = 0; j < 830; j++) {
    let x = r(-6, 6),
      z = r(-4, 4);
    shape(
      leaf,
      pick([0xffae88, 0xea5a56, 0xffc998, 0xff7664]),
      x,
      0.008,
      z,
      r(0.018, 0.069),
      0.007,
      0.026,
      false,
      false,
    ).rotation.y = rand() * tau;
  }
  for (let k = 0; k < 2; k++) {
    let v = (x) => V(x, 3.42 + k * 0.56 + 0.053 * x * x + 0.13 * x * (k ? -1 : 1), -3.2 + k * 3.4);
    for (let j = -18; j < 18; j++) {
      let a = v(j * 0.36);
      rod(a, v((j + 1) * 0.36), 0.009);
      if (j % 2 === 0) {
        a.y -= 0.085;
        shape(ball, 0xffefb1, ...a.toArray(), 0.047, 0.073, 0.047, true);
        halo(...a.toArray(), 0.65);
      }
    }
  }
  const placement = new T.Object3D(), tint = new T.Color();
  for (let { geo, lit, cast, list } of batches.values()) {
    let m = new T.InstancedMesh(
      geo,
      lit ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial(),
      list.length,
    );
    list.forEach(([o, c], i) => {
      placement.position.set(o.x, o.y, o.z);
      placement.scale.set(o.a, o.b, o.c);
      if (o.quaternion) placement.quaternion.copy(o.quaternion);
      else placement.rotation.copy(o.rotation);
      placement.updateMatrix();
      m.setMatrixAt(i, placement.matrix);
      m.setColorAt(i, tint.set(c));
    });
    m.castShadow = cast && !lit;
    m.receiveShadow = !lit;
    scene.add(m);
  }
  batches.clear();
  const particleTarget = new T.Vector3();
  const motes = new T.InstancedMesh(leaf, new T.MeshBasicMaterial(), 240),
    dummy = new T.Object3D();
  scene.add(motes);
  let seeds = Array.from({ length: 240 }, (_, i) => {
    motes.setColorAt(i, new T.Color(pick([0xffbb8b, 0xff8077, 0xffdf90, 0xffebe9])));
    return [r(-6, 6), rand() * 6, r(-4, 1.7), r(0.012, 0.052)];
  });
  const portal = at(new T.Group(), 0, 1.62, -1.4);
  shader(
    new T.PlaneGeometry(4.75, 4.75),
    `
 void main(){vec2 p=(v-.5)*2.;float l=length(p); if(l>.98)discard;
 float a=atan(p.y,p.x);float u=a+l*4.-t*2.3;
 float m=fb(vec2(cos(u),sin(u))*3.+l*3.+t*.5);
 float h=l+.094*(m-.5);float line=abs(h-.70);
 vec3 col=mix(vec3(.085,.03,.22),vec3(.08,.6,.97),pow(m,2.)*1.45);
 col+=vec3(.45,.26,.60)*pow(.5+.5*sin(47.*h-t*3.+m*7.),4.)*m;
 col+=vec3(1.,.50,.24)*.028/(.014+line)+vec3(.37,.96,1.)*.012/(.008+abs(h-.665));
 float alpha=1.-smoothstep(.70,.85,h);
 if(hash(floor(p*85.))>.997)col+=.9;
 gl_FragColor=vec4(col,alpha);}`,
    portal,
  ).material.transparent = true;
  for (let j = 0; j < 3; j++) {
    let ring = at(
      new T.Mesh(
        new T.TorusGeometry(1.65 + j * 0.098, 0.012, 5, 128),
        new T.MeshBasicMaterial({ color: j ? 0xffcf80 : 0xfffaee }),
      ),
      0,
      0,
      0,
      portal,
    );
    ring.rotation.y = 0.14 * j;
    ring.rotation.x = 0.13 * j;
    ring.rotation.z = 0.74 * j;
  }
  const dust = new T.InstancedMesh(leaf, new T.MeshBasicMaterial({ color: 0xffefb4 }), 260);
  portal.add(dust);
  const flash = at(new T.PointLight(0x64ceff, 0, 7), 0, 1.42, -0.56);
  const pendant = at(new T.Group(), 0, 1.14, 0);
  at(
    new T.Mesh(
      new T.OctahedronGeometry(0.098),
      new T.MeshStandardMaterial({ color: 0xffc84a, emissive: 0xb6751a }),
    ),
    0,
    0,
    0,
    pendant,
  );
  at(
    new T.Mesh(new T.TorusGeometry(0.126, 0.012, 6, 40), new T.MeshBasicMaterial({ color: 0xffefac })),
    0,
    0,
    0,
    pendant,
  );
  halo(0, 0, 0, 0.77, 0xffab3a, 0.8, pendant);
  const details = actors.map((p, i) => {
    scene.add(p.base, p.shadow);
    const eyes = p.head.children.filter((a) => a.position.z > 0.23);
    let brows = [-1, 1].map((j) =>
      skin(p.head, ball, 0x392333, j * 0.104, 0.215, 0.234, 0.056, 0.012, 0.013),
    );
    const mouth = skin(p.head, ball, 0x6f3034, 0, 0.045, 0.252, 0.039, 0.011, 0.012);
    return { eyes, brows, mouth };
  });
  function frame(t, clock, mx, my, speaker) {
    let home = t < 0,
      q = home ? clock : t;
    time.value = clock;
    let burst = home ? 0 : ease((t - 15.8) / 0.69),
      pull = home ? 0 : ease((t - 19.9) / 2.57);
    portal.visible = burst > 0;
    portal.scale.setScalar(0.001 + burst * (1 + 0.025 * sin(q * 4) + ease((q - 21.3) / 1.8) * 1.56));
    portal.rotation.z = q * 0.43;
    flash.intensity = burst * (15 + sin(q * 8) * 3);
    pendant.visible = t > 11 && t < 16.6;
    pendant.position.set(
      0.48 * (1 - ease((q - 11) / 3)),
      1.13 + ease((q - 12.7) / 2.8) * 0.48,
      -ease((q - 13) / 2.8) * 1.4,
    );
    pendant.rotation.y = q * 2.3;
    for (let j = 0; j < 260 && burst; j++) {
      let a = j * 2.39 + q * (0.5 + (j % 4) * 0.14),
        h = (q * 0.63 + j * 0.72) % 1,
        d = 1.66 + h * h * 0.8;
      dummy.position.set(cos(a) * d, sin(a) * d, 0.15 + sin(j) * h * 0.64);
      dummy.rotation.set(0, 0, a);
      dummy.scale.set(0.011, 0.062 * (1 - h), 0.016);
      dummy.updateMatrix();
      dust.setMatrixAt(j, dummy.matrix);
    }
    if (burst) dust.instanceMatrix.needsUpdate = true;
    seeds.forEach(([x, y, z, l], j) => {
      let h = (y + 60 - ((clock * 0.41) % 6)) % 6,
        a = j + q * (1 + burst * 3);
      dummy.position
        .set(x + sin(clock + j) * 0.45, h, z)
        .lerp(particleTarget.set(cos(a) * 1.68, 1.6 + sin(a) * 1.68, -1.27), burst * 0.65);
      dummy.rotation.set(clock * 2 + j, j, clock + 2 * j);
      dummy.scale.set(l, 0.16 * l, 0.56 * l);
      dummy.updateMatrix();
      motes.setMatrixAt(j, dummy.matrix);
    });
    motes.instanceMatrix.needsUpdate = true;
    actors.forEach((p, i) => {
      let hand = home ? 0 : ease((q - 18.25) / 1.65);
      let side = p.side,
        d = details[i],
        speaking = speaker === i,
        angry = t < 11,
        lean = speaking ? 0.065 * sin(q * 4) : 0;
      p.base.position.set(
        side * ((home ? 0.97 : 0.89) + burst * 0.27 - hand * 0.36) * (1 - 0.78 * pull),
        pull * 0.92,
        -pull * 1.58,
      );
      p.shadow.position.set(p.base.position.x, 0.014, p.base.position.z);
      p.shadow.visible = pull < 0.1;
      p.base.scale.setScalar(1 - 0.78 * pull);
      p.base.rotation.y = -side * ((home ? 1.13 : 1.32) + burst * 1.01 + hand * (PI - 2.33));
      p.body.position.y = 0.73 + 0.012 * sin(clock * 2 + i);
      p.body.rotation.x = lean + (speaking ? 0.08 : 0) - burst * 0.16;
      p.head.rotation.set(
        (speaking ? 0.084 * sin(q * 6) : 0.04 * sin(q * 2 + i)) +
          (i && t > 7 && t < 11 ? 0.125 : 0) -
          burst * 0.19,
        -side * 0.15 + 0.09 * sin(q * 2 + i),
        0.07 * sin(q + i),
      );
      d.mouth.scale.y = speaking ? 0.013 + 0.029 * abs(sin(q * 12)) : 0.008;
      d.eyes.forEach((o) => {
        if (!o.userData.h) o.userData.h = o.scale.y;
        o.scale.y = o.userData.h * ((q + i * 2) % 3.8 < 0.126 ? 0.1 : 1);
      });
      d.brows.forEach((o, k) => (o.rotation.z = (k ? 1 : -1) * (angry ? 0.32 : -0.14)));
      p.arms.forEach((a, k) => {
        let dir = k ? 1 : -1;
        a.rotation.z = dir * (0.22 + 0.05 * sin(q * 2) + burst * 0.55 + pull * 0.73);
        a.rotation.x = -(
          0.13 +
          (speaking ? 0.72 + 0.41 * sin(q * 4 + k) : 0.06) +
          (!home && i && k === 0 && q > 10 && q < 16 ? 1.0 : 0) +
          burst * 0.52
        );
        if (dir === side) {
          a.rotation.z += (dir * 1.57 - a.rotation.z) * hand;
          a.rotation.x *= 1 - hand;
        }
        p.limbs[k].rotation.x = dir * (0.085 + pull * 0.5);
        p.tails[k].rotation.x = -0.92 + burst * 0.96 + 0.12 * sin(q * 4);
      });
    });
    const portrait = innerWidth / innerHeight < 1.15;
    let a = [0, 1.39, 4.9],
      b = [0, 1.16, 0],
      f = 37;
    if (home) {
      const shift = portrait ? 0 : Math.min(1.38, (innerWidth / innerHeight) * 0.72);
      a = [-shift + 0.24 * sin(q * 0.17) + mx * 0.28, 1.46 + my * 0.16, 5.65 + 0.12 * cos(q * 0.23)];
      b = [-shift, portrait ? -0.31 : 1.18, 0];
      f = portrait ? 59 : 38;
    } else if (t < 4) {
      a = [-1.16 + 0.22 * t, 1.65, 5.86 - t * 0.34];
      b = [0, 1.24, 0];
    } else if (t < 7.5) {
      a = [0.98, 1.67, 1.93 - 0.05 * (t - 4)];
      b = [-0.58, 1.47, 0];
      f = 35;
    } else if (t < 11.2) {
      a = [-1.07, 1.67, 1.74 + 0.039 * (t - 7.5)];
      b = [0.58, 1.5, 0];
      f = 35;
    } else if (t < 15.8) {
      a = [0.33, 1.48, 3.92 - (t - 11.2) * 0.37];
      b = [0.1, 1.36, -0.28];
      f = 39;
    } else {
      a = [sin(q * 26) * 0.05 * (1 - burst), 1.51, 5.46 - (q - 16) * 0.12 - ease((q - 21) / 2.3) * 6.1];
      b = [0, 1.47, -1.8];
      f = 42 + pull * 11;
    }
    cam.aspect = innerWidth / innerHeight;
    cam.fov = f + (home ? 0 : Math.min(39, Math.max(0, 1 / cam.aspect - 0.85) * 27));
    cam.updateProjectionMatrix();
    cam.position.set(...a);
    cam.lookAt(...b);
  }
  return { frame, scene, cam, details };
}
