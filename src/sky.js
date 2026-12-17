import * as T from "three";
import { RoundedBoxGeometry as Ho } from "three/addons/geometries/RoundedBoxGeometry.js";
import RAPIER from "@dimforge/rapier3d-compat";
import { createSlerpVec3 } from "ecctrl/utils";
import { resolveEcctrlAnimationState } from "./state.js";
import { park, beats } from "./park.js";
import { score } from "./music.js";
const {
  Scene: Ks,
  WebGLRenderer: Vo,
  PCFShadowMap: Ui,
  Vector3: N,
  Group: qn,
  CanvasTexture: lr,
  SRGBColorSpace: He,
  FogExp2: $s,
  HemisphereLight: _r,
  DirectionalLight: vr,
  MeshStandardMaterial: Ni,
  MeshBasicMaterial: li,
  BoxGeometry: Pn,
  SphereGeometry: fr,
  DodecahedronGeometry: ur,
  IcosahedronGeometry: dr,
  CylinderGeometry: hi,
  ConeGeometry: hr,
  Object3D: xe,
  Mesh: Ce,
  TorusGeometry: pr,
  Sprite: er,
  SpriteMaterial: gs,
  AdditiveBlending: yr,
  PlaneGeometry: Di,
  OctahedronGeometry: Li,
  BufferGeometry: Ee,
  Float32BufferAttribute: Fe,
  Points: ar,
  PointsMaterial: xs,
  InstancedMesh: rr,
  Color: Ut,
} = T;
// Geometry, rigging and scenery from the supplied Sky Garden Play.
const lowMemory = navigator.deviceMemory <= 4;
var we = (i) => document.getElementById(i),
  vn = Math.PI,
  Zo = 2 * vn,
  { sin: Re, cos: Ps, max: Nr, min: Mi, abs: Hi } = Math,
  wu = 183,
  Ve = () => (wu = (Math.imul(wu, 1664525) + 1013904223) >>> 0) / 4294967296,
  wt = (i, t) => i + Ve() * (t - i),
  nn = (i) => i[Math.floor(Ve() * i.length)],
  kt = new Ks(),
  zn = new Vo({
    canvas: window.skyCanvas,
    antialias: !lowMemory,
    powerPreference: "high-performance",
  });
delete window.skyCanvas;
zn.shadowMap.enabled = !0;
zn.shadowMap.type = Ui;
document.body.prepend(zn.domElement);
var Jo = (...i) => new N(...i),
  Or = (i, t, e, n) => (i.position.set(t, e, n), i);
function On(i = kt, t = 0, e = 0, n = 0) {
  let s = new qn();
  return (i.add(s), Or(s, t, e, n));
}
var $o = (i, t, e) => {
    let n = document.createElement("canvas");
    ((n.width = i), (n.height = t));
    let s = n.getContext("2d");
    e(s, i, t);
    let r = new lr(n);
    return ((r.colorSpace = He), r);
  },
  S0 = $o(2048, 1024, (i, t, e) => {
    let n = i.createLinearGradient(0, 0, 0, e);
    (["#6375a2", "#ce8c9f", "#ffc29a", "#ffdcad", "#eed0b7", "#957da0"].forEach((r, a) =>
      n.addColorStop([0, 0.13, 0.25, 0.34, 0.49, 1][a], r),
    ),
      (i.fillStyle = n),
      i.fillRect(0, 0, t, e));
    let s = i.createRadialGradient(1390, 220, 10, 1390, 220, 475);
    (s.addColorStop(0, "#fffde2"),
      s.addColorStop(0.12, "#ffebafbb"),
      s.addColorStop(1, "#ffbf6900"),
      (i.fillStyle = s),
      i.fillRect(0, 0, t, e));
    for (let r = 0; r < 180; r++) {
      let a = Ve() * t,
        o = wt(0, 390);
      ((i.fillStyle = "rgba(255,218,187," + wt(0.03, 0.13) + ")"),
        i.beginPath(),
        i.ellipse(a, o, wt(25, 230), wt(1, 10), -0.04, 0, Zo),
        i.fill());
    }
    (i.beginPath(), (i.fillStyle = "#fffde2"), i.arc(1390, 220, 42, 0, Zo), i.fill());
  });
kt.background = S0;
kt.fog = new $s(16039084, 0.031);
var M0 = new _r(16771548, 9930663, 1.7);
kt.add(M0);
var Ei = Or(new vr(16765072, 3.1), 9, 12, -13);
kt.add(Ei, Ei.target);
Ei.target.position.z = -4;
Ei.castShadow = !0;
Object.assign(Ei.shadow.camera, {
  left: -14,
  right: 14,
  top: 14,
  bottom: -14,
  near: 0.1,
  far: 48,
});
Ei.shadow.mapSize.set(1024, 1024);
Ei.shadow.bias = -35e-5;
Ei.shadow.normalBias = 0.022;
var b0 = $o(256, 256, (i, t, e) => {
    ((i.fillStyle = "#e6e2df"), i.fillRect(0, 0, t, e));
    for (let n = 0; n < 12e3; n++) {
      let s = wt(0.3, 4);
      ((i.fillStyle = Ve() > 0.5 ? "#45392d21" : "#ffffff66"), i.fillRect(Ve() * t, Ve() * e, s, s * 0.68));
    }
  }),
  yn = new Ni({
    roughness: 0.88,
  }),
  Ls = new Ni({
    map: b0,
    roughness: 1,
  }),
  Ie = new li(),
  ry = new Ni({
    color: 16760408,
    metalness: 0.45,
    roughness: 0.32,
  }),
  Cu = new Pn(),
  Si = new Ho(1, 1, 1, 1, 0.07),
  $e = new fr(1, 16, 12),
  Ko = new ur(1, 0),
  T0 = new dr(1, 0),
  Fn = new hi(1, 1, 1, 12),
  bc = new hr(1, 1, 8),
  Wo = new hi(0.68, 1, 1, 9),
  Ur = new Map(),
  vc = new Map();
function Zt(i, t, e, n, s, r, a = 1, o = 1, c = 1, l = yn, u = 0, p = 0, h = 0) {
  let f;
  if (i === kt) {
    let _ = t.uuid + l.uuid;
    (Ur.has(_) ||
      Ur.set(_, {
        geo: t,
        mat: l,
        parts: [],
      }),
      (f = new xe()),
      Ur.get(_).parts.push([f, e]));
  } else {
    let _ = l.uuid + e;
    if (!vc.has(_)) {
      let S = l.clone();
      (S.color.set(e), vc.set(_, S));
    }
    ((f = new Ce(t, vc.get(_))), i.add(f), (f.castShadow = l !== Ie), (f.receiveShadow = !0));
  }
  return (Or(f, n, s, r), f.scale.set(a, o, c), f.rotation.set(u, p, h), f);
}
var ze = (...i) => Zt(kt, Si, ...i),
  bi = (...i) => Zt(kt, T0, ...i),
  Ti = (...i) => Zt(kt, Fn, ...i);
function Xo(i, t, e, n, s, r = Wo, a = yn) {
  let o = e.clone().sub(t),
    c = t.clone().lerp(e, 0.5),
    l = Zt(i, r, s, ...c.toArray(), n, o.length(), n, a);
  return (l.quaternion.setFromUnitVectors(Jo(0, 1, 0), o.normalize()), l);
}
function Rs(i, t, e, n, s, r, a, o = !1, c = Ie) {
  let l = new pr(s, r, 6, 64);
  return Zt(i, l, a, t, e, n, 1, 1, 1, c, o ? 0 : vn / 2);
}
var Ru = $o(128, 128, (i) => {
  let t = i.createRadialGradient(64, 64, 0, 64, 64, 64);
  (t.addColorStop(0, "#ffffffff"),
    t.addColorStop(0.2, "#ffffff77"),
    t.addColorStop(1, "#ffffff00"),
    (i.fillStyle = t),
    i.fillRect(0, 0, 128, 128));
});
function Is(i, t, e, n, s, r, a = 0.6) {
  let o = new er(
    new gs({
      map: Ru,
      color: r,
      opacity: a,
      blending: yr,
      depthWrite: !1,
    }),
  );
  return (i.add(o), Or(o, t, e, n), o.scale.setScalar(s), o);
}
var xn = 4727346,
  Fr = 10434855,
  ki = 2634313,
  Kn = 14915651,
  Qn = 16771236;
for (let i = 0; i < 92; i++) {
  let t = wt(-65, 65),
    e = wt(-57, -21),
    n = wt(-5, 9),
    s = wt(2, 9);
  (Hi(t) < 8 && (n -= 7),
    Zt(kt, Ko, nn([6444408, 3619153, 6640492]), t, n - 15, e, s, 15, s, Ls, 0, Ve(), wt(-0.15, 0.15)));
  for (let r = 0; r < 14; r++)
    Zt(kt, bc, 1587524, t + wt(-1, 1) * s * 0.46, n - 1, e + wt(-1, 1) * s * 0.45, wt(0.3, 1), wt(1, 6), 0.7);
}
for (let i of [-1, 1])
  for (let t = 0; t < 18; t++) {
    let e = i * wt(10, 33),
      n = wt(-22, 4),
      s = wt(-5, 3),
      r = wt(1, 4);
    (Zt(kt, Ko, 4276572, e, s - 11, n, r, 11, r, Ls, 0, Ve()),
      bi(3492936, e, s - 0.65, n, r * 0.8, 1.1, r * 0.8));
    for (let a = 0; a < 6; a++) Zt(kt, bc, 2570817, e + wt(-1, 1), s, n + wt(-1, 1), 0.5, wt(1, 4), 0.6);
  }
for (let i = 0; i < 100; i++)
  bi(16770519, wt(-35, 35), wt(-8, -5), wt(-36, 6), wt(2, 7), wt(0.6, 2), wt(2, 7), Ie);
function Iu(i, t, e) {
  for (let n = -e; n < e; n++)
    for (let s = i; s < t; s++) {
      let r = Hi(n + 0.5) > e - 1;
      (ze(
        nn([9929338, 12561568, 11377291, 11244417]),
        n + 0.5,
        -0.18 + wt(-0.012, 0.008),
        s + 0.5,
        0.99,
        0.34,
        0.99,
        Ls,
        0,
        wt(-0.01, 0.01),
      ),
        (r || s === i || s === t - 1) &&
          (Zt(kt, Ko, 4801362, n + 0.5, -1.7, s + 0.5, 0.95, wt(1.6, 2.3), 1, Ls, 0, Ve()),
          Hi(n + 0.5) > 1.7 && bi(5468220, n + 0.5, -0.06, s + 0.5, 0.67, 0.22, 0.6)));
    }
  for (let n = 0; n < 245; n++) {
    let s = nn([-1, 1]) * wt(e - 1.5, e + 0.2),
      r = wt(i, t);
    bi(nn([4612661, 8160558, 3296822]), s, 0.08, r, 0.35, wt(0.12, 0.47), 0.4);
    for (let a = 0; a < 3; a++)
      Zt(
        kt,
        bc,
        nn([7312430, 11581512, 5473606]),
        s + Ve() * 0.24,
        0.32,
        r,
        0.05,
        wt(0.25, 0.73),
        0.04,
        yn,
        wt(-0.5, 0.5),
        0,
        wt(-0.6, 0.6),
      );
    n % 2 === 0 && bi(nn([16760407, 16751773, 16772041]), s, 0.45, r, 0.074, 0.065, 0.078);
  }
}
Iu(-3, 9, 6);
Iu(-19, -8, 6);
function yc(i, t, e, n) {
  let s = [
    [0, 0, 0],
    [-0.25, 1, 0],
    [0.16, 2, 0.3],
    [0.3, 3.2, 0.12],
    [1, 4, -0.3],
  ].map(([r, a, o]) => Jo(i + r * e * n, a * e, t + o * e));
  for (let r = 0; r < 4; r++) Xo(kt, s[r], s[r + 1], e * (0.39 - 0.065 * r), xn);
  for (let r = 0; r < 10; r++) {
    let a = r * 2.4,
      o = wt(1.25, 2.7) * e,
      c = s[2 + (r % 3)],
      l = Jo(i + Ps(a) * o + n * e * 0.5, wt(3.1, 5.1) * e, t + Re(a) * o * 0.81),
      u = c.clone().lerp(l, 0.65);
    ((u.y -= 0.4 * e), Xo(kt, c, u, 0.15 * e, xn), Xo(kt, u, l, 0.096 * e, xn));
    for (let p = 0; p < 25; p++) {
      let h = wt(-0.45, 0.55),
        f = wt(0.2, 0.75) * e,
        _ = h < -0.25 ? 10434394 : nn([16746132, 16350345, 14175089, 16757422, 15163523]),
        S = bi(_, l.x + wt(-1, 1) * e, l.y + h * e, l.z + wt(-0.8, 0.8) * e, f, f * 0.77, f, yn, Ve(), Ve());
      for (let m = 0; m < 3; m++) {
        let d = Ve() * Zo,
          M = wt(-1, 1),
          A = Math.sqrt(1 - M * M);
        Zt(
          kt,
          Ko,
          nn([16280445, 16757933, 16752032, 15895447]),
          S.position.x + Ps(d) * f * A,
          S.position.y + M * f * 0.79,
          S.position.z + Re(d) * f * A,
          0.14,
          0.082,
          0.105,
          yn,
          d,
          M,
        );
      }
    }
  }
}
for (let i of [-1, 1]) (yc(5.9 * i, 1.2, 1.12, i), yc(5.7 * i, -12, 1, i), yc(5.4 * i, -17, 1.4, i));
function E0(i, t, e) {
  (ze(4866634, i, 0.14 * e, t, 0.8 * e, 0.3 * e, 0.8 * e, Ls),
    Ti(xn, i, 0.65 * e, t, 0.14 * e, 0.9 * e, 0.14 * e),
    ze(ki, i, 1.05 * e, t, 0.66 * e, 0.15 * e, 0.66 * e),
    ze(Qn, i, 1.4 * e, t, 0.43 * e, 0.56 * e, 0.43 * e, Ie));
  for (let n of [-1, 1])
    for (let s of [-1, 1])
      ze(xn, i + n * 0.22 * e, 1.4 * e, t + s * 0.22 * e, 0.052 * e, 0.58 * e, 0.052 * e);
  (Zt(kt, new hi(0.16, 0.55, 0.34, 4), ki, i, 1.83 * e, t, e, e, e, yn, 0, vn / 4),
    bi(Kn, i, 2.07 * e, t, 0.09 * e, 0.14 * e, 0.09 * e),
    Is(kt, i, 1.4 * e, t, 2.1 * e, 16755766, 0.67));
}
for (let i of [-1, 1]) {
  for (let t of [5, 0, -2.6, -8.5, -13, -17]) E0(i * (t === -2.6 || t === -8.5 ? 1.85 : 4.3), t, 0.8);
  for (let t of [-16, -11, -1, 4])
    (ze(Fr, i * 4.65, 0.65, t, 0.2, 1.3, 0.2), ze(Kn, i * 4.65, 1.34, t, 0.24, 0.12, 0.24));
  for (let t of [-13.5, 1.5]) for (let e of [0.48, 1.06]) ze(Fr, i * 4.65, e, t, 0.15, 0.13, 5.1);
}
function w0(i, t) {
  for (let e of [-1, 1]) {
    let n = e * 2.25 * t;
    (Ti(Fr, n, 2.55 * t, i, 0.235 * t, 5.1 * t, 0.235 * t),
      Ti(ki, n, 0.55 * t, i, 0.3 * t, 1.1 * t, 0.3 * t));
    for (let s of [1.1, 3.84, 4.62]) Ti(Kn, n, s * t, i, 0.26 * t, 0.105 * t, 0.26 * t);
  }
  (ze(Fr, 0, 4 * t, i, 6.1 * t, 0.26 * t, 0.28 * t), ze(Fr, 0, 4.84 * t, i, 6.65 * t, 0.32 * t, 0.54 * t));
  for (let e = -4; e <= 4; e++)
    ze(ki, e * 0.83 * t, (5.11 + 0.024 * e * e) * t, i, 0.92 * t, 0.3 * t, 0.92 * t, yn, 0, 0, 0.058 * e);
  (ze(Kn, 0, 4.45 * t, i + 0.28 * t, 0.76 * t, 0.94 * t, 0.15 * t),
    ze(ki, 0, 4.45 * t, i + 0.38 * t, 0.59 * t, 0.78 * t, 0.1 * t),
    ze(Qn, 0, 4.45 * t, i + 0.45 * t, 0.25 * t, 0.25 * t, 0.06 * t, Ie, 0, 0, 0.785));
  for (let e = -10; e < 10; e++) {
    let n = (s) => Jo(s * 0.22 * t, (3.15 + 0.005 * s * s) * t, i + 0.2 * t);
    if ((Xo(kt, n(e), n(e + 1), 0.035 * t, Kn, Fn), e % 3 === 0)) {
      let s = n(e);
      ze(Qn, s.x, s.y - 0.17 * t, s.z, 0.115 * t, 0.31 * t, 0.04 * t, yn, 0, 0, 0.23);
    }
  }
}
w0(-15.6, 1.25);
for (let i = 0; i < 46; i++) {
  let t = nn([-1, 1]) * wt(6, 20),
    e = wt(-2, 10),
    n = wt(-20, 0),
    s = wt(0.16, 0.39);
  (Zt(kt, $e, 16756566, t, e, n, s, s * 1.35, s, Ie),
    Ti(xn, t, e - s * 1.3, n, s * 0.66, s * 0.22, s * 0.66),
    Is(kt, t, e, n, s * 6, 16745012, 0.7));
}
var Dr = [3599103, 16741208],
  qo = [1070976, 11478598],
  A0 = $o(128, 128, (i) => {
    let t = i.createRadialGradient(64, 64, 0, 64, 64, 64);
    (t.addColorStop(0, "#160d20cd"),
      t.addColorStop(1, "#160d2000"),
      (i.fillStyle = t),
      i.fillRect(0, 0, 128, 128));
  });
function Au(i) {
  let t = On(),
    e = On(t, 0, 0.73, 0),
    n = On(e, 0, 0.83, 0),
    s = i ? 13271138 : 10310977,
    r = i ? 5776952 : 2758946,
    a = [],
    o = [],
    c = [],
    l = (...h) => Zt(e, ...h),
    u = (...h) => Zt(n, ...h);
  (l(Wo, qo[i], 0, 0.35, 0, 0.35, 0.7, 0.27),
    l($e, qo[i], 0, 0.58, 0, 0.31, 0.19, 0.22),
    l(Fn, xn, 0, 0.19, 0, 0.328, 0.09, 0.245),
    l(Fn, Kn, 0, 0.035, 0, 0.353, 0.034, 0.271),
    u($e, s, 0, 0.12, 0, 0.28, 0.32, 0.255),
    u($e, r, 0, 0.25, -0.066, 0.311, 0.298, 0.275));
  for (let h = 0; h < 15; h++) {
    let f = (h * Zo) / 15;
    u($e, r, 0.232 * Ps(f), 0.345 + 0.058 * Re(3 * f), 0.205 * Re(f) - 0.015, 0.115, 0.159, 0.111);
  }
  i &&
    (u($e, r, 0, 0.17, -0.22, 0.28, 0.255, 0.16),
    u($e, r, 0, 0.61, -0.19, 0.21, 0.2, 0.21),
    u(Fn, Dr[i], 0, 0.465, -0.142, 0.15, 0.04, 0.15, Ie));
  for (let h of [-1, 1]) {
    (u($e, s, h * 0.275, 0.1, 0, 0.048, 0.076, 0.052),
      u($e, 2102816, h * 0.101, 0.14, 0.238, 0.027, 0.044, 0.02),
      u($e, 16777215, h * 0.104, 0.154, 0.256, 0.009, 0.009, 0.008, Ie),
      u($e, r, h * 0.247, 0.234, 0.087, 0.058, 0.104, 0.073),
      u($e, Kn, h * 0.287, 0.042, 0.026, 0.023, 0.042, 0.025));
    let f = On(t, h * 0.137, 0.77, 0);
    (a.push(f),
      Zt(f, Wo, 2696251, 0, -0.203, 0, 0.107, 0.42, 0.114),
      Zt(f, Fn, xn, 0, -0.485, 0, 0.106, 0.38, 0.116),
      Zt(f, Fn, Kn, 0, -0.388, 0, 0.112, 0.037, 0.121),
      Zt(f, Si, 3744822, 0, -0.672, 0.056, 0.236, 0.19, 0.36));
    let _ = On(e, h * 0.298, 0.586, 0);
    ((_.rotation.z = h * 0.15),
      o.push(_),
      Zt(_, Wo, qo[i], 0, -0.21, 0, 0.119, 0.44, 0.122),
      Zt(_, Fn, Kn, 0, -0.385, 0, 0.122, 0.05, 0.122),
      Zt(_, $e, xn, 0, -0.502, 0, 0.093, 0.14, 0.103),
      l(Si, xn, h * 0.143, 0.458, -0.189, 0.068, 0.397, 0.08));
  }
  (l(Si, 7619119, 0, 0.376, -0.255, 0.405, 0.39, 0.192),
    l(Si, 12154172, 0, 0.484, -0.357, 0.413, 0.148, 0.054),
    l(Si, Dr[i], 0, 0.4, -0.393, 0.092, 0.092, 0.033, Ie, 0, 0, 0.785),
    l(Fn, Dr[i], 0, 0.718, 0, 0.312, 0.123, 0.281, yn, 0, 0, 0.09));
  for (let h = 0; h < 2; h++) {
    let f = On(e, -0.19 + h * 0.11, 0.75, -0.226);
    (c.push(f), Zt(f, Si, Dr[i], 0, -0.04, -0.33, 0.101, 0.039, 0.68, yn));
  }
  let p = new Ce(
    new Di(1.48, 1.08),
    new li({
      map: A0,
      transparent: !0,
      depthWrite: !1,
    }),
  );
  return (
    kt.add(p),
    (p.rotation.x = -vn / 2),
    {
      base: t,
      body: e,
      head: n,
      limbs: a,
      arms: o,
      tails: c,
      shadow: p,
      side: i ? 1 : -1,
      i: i,
      phase: 0,
      joy: [0, 0],
    }
  );
}
var Be = [Au(0), Au(1)],
  Pu = [],
  Yo = [],
  Lu = [];
for (let { side: i, i: t } of Be) {
  let e = i * 2.8,
    n = -0.9,
    s = Dr[t];
  (Ti(ki, e, 0.042, n, 1.09, 0.13, 1.09),
    Ti(qo[t], e, 0.12, n, 0.96, 0.04, 0.96),
    Rs(kt, e, 0.15, n, 1.01, 0.038, s),
    Rs(kt, e, 0.15, n, 0.79, 0.015, s));
  for (let c = 0; c < 12; c++)
    ze(s, e + 0.887 * Ps((c * vn) / 6), 0.153, n + 0.887 * Re((c * vn) / 6), 0.043, 0.016, 0.043, Ie);
  let r = On(kt, e, 1.04, n);
  (Zt(r, new Li(0.19), s, 0, 0, 0, 1, 1.5, 1, Ie), Is(r, 0, 0, 0, 1.78, s));
  let a = Is(kt, e, 0.24, n, 2.7, s, 0.32);
  Pu.push({
    mark: r,
    halo: a,
  });
  let o = On(kt, i * 3, 1.28, -11.55);
  (Zt(o, new Li(0.28), s, 0, 0, 0, 1, 1.62, 1, Ie),
    Rs(o, 0, 0, 0, 0.52, 0.021, Qn, !0),
    Is(o, 0, 0, 0, 2.5, s),
    Yo.push(o),
    Ti(ki, i * 3, 0.1, -11.55, 0.8, 0.22, 0.8),
    Rs(kt, i * 3, 0.23, -11.55, 0.72, 0.03, s));
}
for (let i = 0; i < 10; i++) {
  let t = On(kt, 0, -6, -3.25 - i * 0.5);
  (Lu.push(t), Zt(t, Si, 10049079, 0, -0.13, 0, 3.2, 0.24, 0.484, Ls));
  for (let e of [-1, 1])
    (Zt(t, Cu, Qn, e * 1.44, 0.006, 0, 0.04, 0.02, 0.46, Ie),
      i % 3 === 0 &&
        (Zt(t, Fn, xn, e * 1.56, 0.23, 0, 0.061, 0.64, 0.061),
        Zt(t, $e, Qn, e * 1.56, 0.6, 0, 0.072, 0.08, 0.072, Ie)));
}
var Ds = On(kt, 0, 1.84, -15.55);
Rs(Ds, 0, 0, 0, 1.88, 0.045, Qn, !0);
Rs(Ds, 0, 0, 0, 1.72, 0.018, Qn, !0);
for (let i = 0; i < 32; i++)
  Zt(
    Ds,
    Cu,
    Qn,
    1.8 * Ps((i * vn) / 16),
    1.8 * Re((i * vn) / 16),
    0,
    0.071,
    0.071,
    0.055,
    Ie,
    0,
    0,
    (i * vn) / 16,
  );
Is(Ds, 0, 0, 0, 7, 16758347, 1);
var Tc = new Ee(),
  Bn = new Float32Array(3 * 460);
for (let i = 0; i < Bn.length; i += 3)
  ((Bn[i] = wt(-8, 8)), (Bn[i + 1] = wt(0, 8)), (Bn[i + 2] = wt(-20, 8)));
Tc.setAttribute("position", new T.BufferAttribute(Bn, 3));
var C0 = new ar(
  Tc,
  new xs({
    color: 16767920,
    size: 0.071,
    opacity: 0.85,
    transparent: !0,
    map: Ru,
    depthWrite: !1,
  }),
);
kt.add(C0);
var R0 = new Li(1);
for (let i = 0; i < 750; i++) {
  let t = nn([-1, 1]) * (0.15 + 4.7 * Math.sqrt(Ve())),
    e = Ve() < 0.65 ? wt(-2.9, 7) : wt(-18, -8.2);
  Zt(
    kt,
    R0,
    nn([16761006, 16751258, 16765110, 12606564]),
    t,
    0.015,
    e,
    0.022,
    0.01,
    wt(0.026, 0.065),
    yn,
    0.16,
    Ve() * vn,
  );
}
for (let i = 0; i < 200; i++) {
  let t = nn([-1, 1]) * wt(3.68, 4.64),
    e = nn([1, -12, -16]) + wt(-1.9, 1.9);
  bi(6914875, t, 0.017, e, 0.15, 0.046, 0.21);
}
for (let [i, { geo: t, mat: e, parts: n }] of Ur) {
  let s = new rr(t, e, n.length);
  (n.forEach(([r, a], o) => {
    (r.updateMatrix(), s.setMatrixAt(o, r.matrix), s.setColorAt(o, new Ut(a)));
  }),
    (s.castShadow = e !== Ie && n.length < 1500),
    (s.receiveShadow = e !== Ie),
    kt.add(s));
}
Ur.clear();
