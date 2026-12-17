// Chapter 1. Local to the world bundle, with shared Three primitives.
// N is flattened to two vertex-colour draws. Maps and glows stay in root
// so the normal scene release path can reclaim every room-owned resource.
function buildApartment(N, root, morning) {
  let seed = 87121;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tau = Math.PI * 2,
    brass = 0xefaf62,
    oak = 0x63343a,
    dark = 0x342032,
    cream = 0xffde9e;
  const box = (...params) => de(N, ...params),
    ball = (...params) => ie(N, ...params);
  const compact = navigator.deviceMemory <= 4;
  function paint(width, height, draw) {
    const canvas = document.createElement("canvas");
    const scale = compact ? 0.625 : 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    draw(ctx, width, height);
    const texture = new _l(canvas);
    texture.colorSpace = "srgb";
    texture.anisotropy = 2;
    return new Fi({ map: texture, fog: false });
  }
  function panel(mat, x, y, z, w, h, yaw = 0) {
    const mesh = Mn(root, new Tt(new Ir(w, h), mat), x, y, z);
    mesh.rotation.y = yaw;
    return mesh;
  }
  function fill(c, color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function fade(c, x, y, w, h, colors) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    fill(c, g, -1, -1, 2, 2);
    c.restore();
  }
  function wash(c, h, colors) {
    const g = c.createLinearGradient(0, 0, 0, h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function disc(c, color, x, y, r) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  // Curved panorama beyond the glass. A nearer row of real roofs moves
  // against the distant skyline as the player crosses the apartment.
  const skyline = paint(2048, 768, (c, W, H) => {
    fill(
      c,
      wash(
        c,
        530,
        morning
          ? ["#528fd4", "#f2bdd4", "#fff3c5", "#ffa670"]
          : ["#151332", "#282961", "#9a668f", "#ff9771", "#ffc877"],
      ),
      0,
      0,
      W,
      H,
    );
    for (let i = 0; i < 1450; i++) disc(c, "#fff9de99", rnd() * W, rnd() * 397, rnd() * 1.1);
    for (let i = 0; i < 64; i++)
      fade(c, rnd() * W, 220 + rnd() * 235, 60 + rnd() * 240, 1 + rnd() * 14, ["#ffc1a341", "#ffa59900"]);
    const mx = 1106,
      my = 371;
    fade(c, mx, my, 123, 123, ["#fff9d5bb", "#ffc7af40", "#ffb08300"]);
    disc(c, "#fff9d2", mx, my, 28);
    for (let row = 0; row < 3; row++) {
      let x = -20;
      while (x < W) {
        const w = 12 + rnd() * 24 + row * 7;
        const y = 479 + row * 23 - rnd() * 79 + 22 * Math.sin(x * 0.037 + row);
        const tint = ["#986489", "#5b4c77", "#302d56"][row];
        fill(c, tint, x, y, w, 600 - y);
        fill(c, "#ffbea440", x, y, w * 0.13, 600 - y);
        if (rnd() < 0.64) {
          fill(c, tint, x + w * 0.17, y - 10, w * 0.61, 11);
          fill(c, tint, x + w * 0.54, y - 24, 1, 19);
          disc(c, "#ffe1af", x + w * 0.54, y - 24, 1.1);
        }
        for (let j = 4; j < w - 3; j += 5)
          for (let k = y + 4; k < 572; k += 6) {
            if (rnd() < 0.41) fill(c, rnd() < 0.74 ? "#ffdd9dbe" : "#b4d1ff87", x + j, k, 2.2, 2.7);
          }
        x += w + 1;
      }
    }
    // Brass clock tower opposite the flat.
    for (const [w, y] of [
      [42, 426],
      [32, 406],
      [24, 379],
      [19, 373],
      [12, 362],
      [6, 353],
      [2, 331],
    ]) {
      fill(c, "#363158", 939 - w / 2, y, w, 540 - y);
      fill(c, "#ffc782", 939 - w / 2, y, w, 1.8);
    }
    disc(c, "#ffc977", 939, 392, 9);
    disc(c, "#fff6bf", 939, 392, 7.5);
    fill(c, "#713759", 938, 386, 2, 7);
    fill(c, "#713759", 936, 392, 2.5, 4.3);
    for (let j = 0; j < 5; j++) fill(c, "#ffd88c", 925 + j * 6.5, 409, 2.3, 14);
    fill(c, wash(c, 768, ["#534674", "#1c1935"]), 0, 554, W, H - 554);
    for (let i = 0; i < 4600; i++)
      fill(c, rnd() > 0.4 ? "#feac805c" : "#81bcff48", rnd() * W, 557 + rnd() * 188, 1 + 12 * rnd(), 1.7);
  });
  const arc = new Ir(1, 1, 72, 1),
    pos = arc.attributes.position;
  for (let j = 0; j < pos.count; j++) {
    const a = pos.getX(j) * 3.32;
    pos.setXYZ(j, 46 * Math.sin(a), pos.getY(j) * 57 + 5, -8 - 46 * Math.cos(a));
  }
  root.add(new Tt(arc, skyline));
  for (let j = 0; j < 18; j++) {
    const x = (j - 8.5) * 3.55,
      z = -21 - rnd() * 8,
      y = -0.55 + rnd() * 2.4 + Math.abs(x) * 0.21;
    box(0x1e1b38, x, y - 6, z, 3.4, 12, 2, false);
    box(0x423251, x, y, z, 3.6, 0.16, 2.2, false);
    for (let k = 0; k < 6; k++)
      for (let u = 0; u < 6; u++)
        if (rnd() < 0.5)
          box(
            rnd() < 0.58 ? 0xffb477 : 0x937caa,
            x - 1.39 + k * 0.54,
            y - 0.65 - u * 0.81,
            z + 1.01,
            0.27,
            0.38,
            0.05,
            false,
          );
  }

  // Window ledge and the neighbouring rooftop below the sightline.
  box(0x262039, 0, -1.5, -15, 48, 0.52, 14);
  for (let j = 0; j < 22; j++) {
    const x = j * 1.02 - 11;
    box(0x4a3955, x, -1, -10.7, 0.085, 1.82, 0.09);
    ball(0xffbc77, x, -0.23, -10.67, 0.06, 0.063, 0.06, false);
  }
  box(0x462845, 0, -0.12, -10.71, 25, 0.094, 0.12);
  // Parquet, window reflections, pools of lamplight and contact shadows
  // are baked just once at room entry, without shadow-map render targets.
  const floor = paint(1024, 1024, (c, W, H) => {
    c.scale(W / 20, H / 18);
    c.translate(10, 8);
    fill(c, "#321926", -10, -8, 20, 18);
    const boards = ["#844330", "#985138", "#994432", "#a6563f", "#90503b", "#8c4936"];
    for (let i = 0; i < 48; i++) {
      const z = -8 + i * 0.375;
      for (let x = -10 - rnd() * 4; x < 10; x += 4.1) {
        fill(c, boards[Math.floor(rnd() * boards.length)], x, z, 4.09, 0.36);
        fill(c, "#ffc99562", x, z, 4.09, 0.018);
        for (let j = 0; j < 20; j++)
          fill(c, j % 3 ? "#39142522" : "#ffae8933", x + rnd(), z + rnd() * 0.35, 0.2 + 2.7 * rnd(), 0.012);
      }
    }
    fill(c, wash(c, 9, ["#42192c16", "#1c0e2950", "#100c27aa"]), -10, -8, 20, 18);
    fade(c, -0.7, -6, 7.7, 9, ["#9c9bff98", "#7765cc57", "#856bcb00"]);
    c.save();
    c.transform(1, 0, -0.27, 1, 0, 0);
    for (let i = -3; i < 3; i++)
      for (let j = 0; j < 42; j++)
        fill(c, "rgba(255,192,154," + rnd() * 0.29 + ")", i * 1.38 - 2, -8 + j * 0.19, 1.23, 0.04 + rnd() * 0.13);
    c.restore();
    for (const [x, z] of [
      [-8.69, 3.9],
      [8.61, 3.71],
      [-4.9, -1.15],
      [0, -6.9],
      [-7, -4],
      [0, 8],
    ])
      fade(c, x, z, 3.7, 3.3, ["#ffab55db", "#ff884354", "#e6714000"]);
    for (const [x, z, w, h] of [
      [-7.4, -3, 2, 6],
      [6, -5.6, 3, 3.6],
      [6.64, 0.68, 2.2, 3.8],
      [-4.9, -1.15, 1.85, 1.32],
      [2.9, -6.5, 2, 1.5],
      [-8.69, 3.9, 0.8, 0.5],
      [8.61, 3.71, 0.8, 0.5],
      [-4.14, -7.54, 1.62, 0.62],
      [0, 1, 4.3, 4.3],
      [-7, 6.1, 2, 2],
      [7, 6.4, 2, 2],
    ])
      fade(c, x, z, w, h, ["#170a21f9", "#1e0b22a0", "#220c2600"]);
    for (const s of [-1, 1]) fade(c, s * 10, 1, 3, 18, ["#130b21ed", "#1c0a2000"]);
    for (const z of [-8, 10]) fade(c, 0, z, 20, 2.5, ["#130b21ef", "#1c0a2000"]);
  });
  panel(floor, 0, 0, 1, 20.2, 18.2).rotation.x = -Math.PI / 2;
  const rug = paint(512, 512, (c, W, H) => {
    c.translate(256, 256);
    for (const [r, color] of [
      [256, "#451427"],
      [252, "#c5804e"],
      [246, "#741f36"],
      [223, "#eaac64"],
      [219, "#2b3240"],
      [208, "#eea979"],
      [205, "#903042"],
      [197, "#ab4141"],
      [186, "#912539"],
      [147, "#a03339"],
      [95, "#77213b"],
      [68, "#922439"],
      [45, "#41233a"],
    ])
      disc(c, color, 0, 0, r);
    function petal(y, r, w, colour) {
      c.beginPath();
      c.moveTo(0, y - r);
      c.quadraticCurveTo(w, y, 0, y + r);
      c.quadraticCurveTo(-w, y, 0, y - r);
      c.fillStyle = colour;
      c.fill();
    }
    for (let i = 0; i < 72; i++) {
      petal(234, 6, 13, "#e7a460");
      disc(c, "#e79560", 0, 214, 1.9);
      if (i % 3 === 0) {
        petal(166, 35, 32, "#c15c49");
        petal(164, 25, 17, "#832d3b");
        petal(118, 32, 19, "#ce6450");
        disc(c, "#ecb473", 0, 119, 3);
      }
      if (i % 9 === 0) {
        petal(60, 56, 45, "#edac70");
        petal(60, 49, 36, "#4d2b43");
        petal(63, 33, 18, "#ce6547");
      }
      c.rotate(tau / 72);
    }
    disc(c, "#f8bf7b", 0, 0, 13);
    for (let i = 0; i < 10000; i++) fill(c, "#ffdaae21", rnd() * 512 - 256, rnd() * 512 - 256, 1.9, 1);
  });
  const carpet = Mn(root, new Tt(new vl(3.18, 96), rug), 0.2, 0.012, 0.9);
  carpet.rotation.x = -Math.PI / 2;
  const wallpaper = paint(768, 256, (c, W, H) => {
    fill(c, wash(c, H, ["#2d182f", "#733443", "#863946", "#481f32"]), 0, 0, W, H);
    for (let i = 0; i < W; i += 24) {
      fill(c, "#ffae8018", i, 0, 2, H);
      for (let j = 0; j < H; j += 28) {
        c.save();
        c.translate(i + 12, j);
        c.rotate(0.785);
        c.strokeStyle = "#ffbc871e";
        c.lineWidth = 1;
        c.strokeRect(-5, -5, 10, 10);
        c.restore();
      }
    }
    for (const x of [135, 380, 640]) fade(c, x, 163, 142, 168, ["#ff994b8b", "#ff7a3e00"]);
    for (const x of [0, W]) fade(c, x, 128, 164, 300, ["#1e0b22b3", "#220c2600"]);
  });
  function wall(x, z, width, angle) {
    const group = Ie(N, x, 0, z);
    group.rotation.y = angle;
    const board = (col, ...args) => de(group, col, ...args);
    panel(wallpaper, x, 3.4, z, width, 6.85, angle);
    board(oak, 0, 0.75, 0.05, width, 1.5, 0.12);
    for (const [y, h, d, color] of [
      [0.16, 0.3, 0.24, dark],
      [0.36, 0.045, 0.2, brass],
      [1.42, 0.16, 0.21, dark],
      [1.53, 0.035, 0.24, brass],
      [5.5, 0.23, 0.32, oak],
      [5.34, 0.05, 0.22, brass],
      [6.35, 0.44, 0.43, dark],
      [6.05, 0.15, 0.35, oak],
    ]) {
      board(color, 0, y, 0.11, width, h, d);
    }
    for (let j = 0; j < Math.round(width / 1.5); j++) {
      const w = width / Math.round(width / 1.5);
      board(0x492332, (j + 0.5) * w - width / 2, 0.85, 0.123, w - 0.14, 0.86, 0.04);
    }
    for (const s of [-1, 1]) board(dark, s * (width * 0.5 - 0.12), 3.2, 0.12, 0.28, 6.6, 0.26);
    return group;
  }
  wall(10, 0.25, 19.5, -Math.PI / 2);
  wall(-10, 0.25, 19.5, Math.PI / 2);
  wall(0, 10, 20, Math.PI);
  // Recess the entire glazed bay beyond the rear camera stop. Even at a
  // steep pitch, the curtain rod and festoon stay behind the viewer.
  box(oak, 0, -0.104, -8.79, 20, 0.19, 1.7);
  box(brass, 0, 0.003, -8.03, 20, 0.012, 0.04);
  wall(7.35, -9.5, 5.3, 0);
  wall(-7.35, -9.5, 5.3, 0);
  box(0x362039, 0, 6.87, 0.25, 20.3, 0.22, 19.8);
  for (let i = -2; i <= 2; i++) box(oak, i * 4, 6.66, 0.25, 0.24, 0.3, 19.5);
  // Broad bronze mullions, linen drapes, a scalloped string of warm bulbs.
  box(dark, 0, 6.04, -9.45, 9.8, 1.66, 0.23);
  box(oak, 0, 0.28, -9.45, 9.8, 0.57, 0.35);
  for (const x of [-4.65, -2.83, 0, 2.83, 4.65]) {
    box(dark, x, 2.92, -9.38, 0.095, 5.5, 0.16);
    box(brass, x + 0.035, 2.92, -9.288, 0.013, 5.5, 0.015);
  }
  for (const y of [0.6, 4.41, 5.25]) box(dark, 0, y, -9.38, 9.6, 0.105, 0.18);
  box(oak, 0, 0.62, -9.23, 9.75, 0.14, 0.55);
  box(brass, 0, 0.67, -8.93, 9.75, 0.032, 0.032);
  box(brass, 0, 5.54, -8.89, 11.5, 0.075, 0.075);
  for (const s of [-1, 1]) {
    ball(brass, s * 5.81, 5.54, -8.89, 0.13);
    for (let j = 0; j < 8; j++) {
      const x = 4 + j * 0.174,
        waist = 4.6 + j * 0.086,
        z = -8.91 + Math.sin(j * 2.2) * 0.057;
      const color = [0x932739, 0xc04443, 0x772039][j % 3];
      Kt(N, color, [s * x, 5.49, z], [s * waist, 1.79, z], 0.14);
      Kt(N, color, [s * waist, 1.79, z], [s * x, 0.03, z], 0.138);
      We(N, brass, s * x, 5.48, z, 0.087, 0.016);
    }
    for (let j = 0; j < 3; j++) box(brass, s * 4.89, 1.77 + j * 0.061, -8.73, 0.99, 0.04, 0.086);
    for (let j = 0; j <= 14; j++) {
      const a = j / 14,
        x = s * a * 4.69,
        y = 5.23 - Math.sin(a * Math.PI) * 0.69;
      if (j !== 0) {
        Kt(
          N,
          0x412337,
          [x, y, -8.53],
          [((s * (j - 1)) / 14) * 4.69, 5.23 - Math.sin(((j - 1) * Math.PI) / 14) * 0.69, -8.53],
          0.012,
        );
        ball(0xffe2a0, x, y - 0.07, -8.53, 0.045, 0.064, 0.045, false);
        if (j % 2) pi(root, 0xff902e, x, y - 0.075, -8.5, 0.64, 0.47);
      }
    }
  }
  // Several paintings on one atlas, so the walls tell different stories.
  const art = paint(512, 768, (c, W, H) => {
    H = 256;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    fill(c, wash(c, 215, ["#244161", "#aa7690", "#ffae7e", "#ffcc8d"]), 0, 0, W, H);
    disc(c, "#fff3b6", 335, 98, 36);
    for (let row = 0; row < 4; row++) {
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 4)
        c.lineTo(
          x,
          129 + row * 26 + 21 * Math.sin(x * 0.019 + row * 3) + Math.sin(x * 0.047 + row) * 13 + rnd() * 7,
        );
      c.lineTo(W, H);
      c.fillStyle = ["#985772", "#603657", "#374461", "#18323e"][row];
      c.fill();
    }
    for (let j = 0; j < 54; j++) {
      const x = rnd() * W,
        y = 245 + Math.sin(x * 0.053) * 11;
      const size = 17 + rnd() * 66;
      for (let k = 0; k < 5; k++) {
        c.fillStyle = "#132339";
        c.beginPath();
        c.moveTo(x, y - size + (k * size) / 6);
        c.lineTo(x - k * 2 - 3, y - size * 0.63 + (k * size) / 6);
        c.lineTo(x + k * 2 + 3, y - size * 0.63 + (k * size) / 6);
        c.fill();
      }
    }
    for (let j = 0; j < 90; j++) disc(c, "#ffeeb8c9", rnd() * W, rnd() * 103, rnd() * 1.7);
    c.restore();
    c.translate(0, 256);
    fill(c, wash(c, H, ["#191a3e", "#3e3558", "#8d4b64"]), 0, 0, W, H);
    for (let i = 0; i < 190; i++) disc(c, "#ffe4a6", rnd() * W, rnd() * H, 1.5 * rnd());
    c.beginPath();
    for (const [x, y] of [
      [52, 146],
      [116, 177],
      [163, 117],
      [202, 129],
      [255, 97],
      [324, 153],
      [390, 80],
      [457, 53],
    ]) {
      c.lineTo(x, y);
      fade(c, x, y, 22, 22, ["#ffdc8c9e", "#ffb67500"]);
      fill(c, "#ffecb6", x - 2, y - 10, 4, 20);
      fill(c, "#ffecb6", x - 9, y - 2, 18, 4);
    }
    c.strokeStyle = "#ffdc8c";
    c.lineWidth = 1.6;
    c.stroke();
    c.translate(0, 256);
    fill(c, wash(c, H, ["#174356", "#30776f"]), 0, 0, W, H);
    for (let k = 0; k < 14; k++) {
      const x = rnd() * W,
        y = 40 + rnd() * 170;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x - 40, y + 58, x + 25, 256);
      c.lineWidth = 3;
      c.stroke();
      for (let j = 0; j < 5; j++)
        disc(
          c,
          k % 2 ? "#ffd38c" : "#fa8265",
          x + 14 * Math.cos((j * tau) / 5),
          y + 14 * Math.sin((j * tau) / 5),
          10,
        );
      disc(c, "#fff7d4", x, y, 6);
    }
  });
  function picture(x, y, z, width, angle = 0, index = 0) {
    const g = Ie(N, x, y, z);
    g.rotation.y = angle;
    for (const [d, pad, col] of [
      [0, 0.24, dark],
      [0.06, 0.18, brass],
      [0.1, 0.12, cream],
    ])
      de(g, col, 0, 0, d, width + pad, width * 0.5 + pad, 0.08);
    const mesh = panel(art, x + 0.15 * Math.sin(angle), y, z + 0.15 * Math.cos(angle), width, width / 2, angle);
    const uv = mesh.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (2 - index + 0.01 + uv.getY(i) * 0.98) / 3);
  }
  picture(7.27, 3.28, -9.08, 3.56, 0, 1);
  picture(-7.28, 3.28, -9.08, 3.56, 0, 2);
  picture(9.66, 3.45, 0.76, 4.7, -Math.PI / 2);
  picture(-9.66, 3.45, 4.65, 3.77, Math.PI / 2, 1);
  // A stopped brass wall clock, hands at seven as in Emma’s first line.
  const clock = paint(256, 256, (c, W, H) => {
    c.translate(128, 128);
    disc(c, "#53283c", 0, 0, 128);
    disc(c, "#ffc678", 0, 0, 117);
    disc(c, "#ffedbf", 0, 0, 107);
    for (let i = 0; i < 12; i++) {
      fill(c, "#562437", -3, -101, 6, 13);
      c.rotate(tau / 12);
    }
    fill(c, "#562437", -3, -92, 6, 96);
    c.rotate((tau * 7) / 12);
    fill(c, "#562437", -5, -62, 10, 66);
    disc(c, "#d39449", 0, 0, 10);
  });
  Mn(root, new Tt(new vl(0.78, 48), clock), 0, 5.15, 9.5).rotation.y = Math.PI;
  // Furniture keeps its original footprint near all four puzzle markers.
  const bookColours = [0x8e3941, 0xcc8243, 0x295566, 0x425f55, 0xd5a765, 0x642840];
  function bookcase(x, z, angle) {
    const g = Ie(N, x, 0, z);
    g.rotation.y = angle;
    de(g, dark, 0, 2.28, 0, 3.55, 4.56, 0.72);
    for (let j = 0; j < 6; j++) {
      const y = 0.43 + j * 0.81;
      de(g, oak, 0, y, 0.15, 3.62, 0.097, 0.76);
      de(g, brass, 0, y, 0.54, 3.62, 0.02, 0.013);
      if (j === 5) break;
      for (let u = -1.56; u < 1.49; ) {
        const w = 0.11 + 0.17 * rnd(),
          h = 0.36 + rnd() * 0.35;
        de(g, bookColours[Math.floor(rnd() * 6)], u, y + h * 0.5 + 0.05, 0.4, w, h, 0.25);
        de(g, brass, u, y + 0.16, 0.532, w * 0.86, 0.024, 0.022);
        u += w + 0.023 + (rnd() < 0.13 ? 0.19 : 0);
      }
    }
  }
  for (let s of [-1, 1]) {
    bookcase(s * 6.45, 9.48, Math.PI);
    box(oak, s * 1.03, 2, 9.65, 2, 4, 0.2);
    for (const y of [1, 2.87]) {
      box(dark, s * 1.03, y, 9.53, 1.65, 1.64, 0.09);
      box(0x824237, s * 1.03, y, 9.46, 1.52, 1.51, 0.09);
    }
    ball(brass, s * 0.26, 1.78, 9.35, 0.104);
    box(dark, s * 2.1, 2.05, 9.43, 0.19, 4.12, 0.27);
    box(brass, s * 2.1, 2.05, 9.28, 0.045, 4.12, 0.022);
    box(oak, s * 3.5, 2.94, 9.46, 0.16, 0.96, 0.34);
    pe(N, cream, s * 3.5, 3.2, 9.21, 0.22, 0.48, 0.29, 12, false);
    pi(root, 0xffb052, s * 3.5, 3.2, 9.18, 2.6, 0.46);
  }
  box(dark, 0, 4.15, 9.45, 4.7, 0.22, 0.36);
  box(0xffd783, 0, 0.03, 9.43, 4.1, 0.054, 0.09, false);
  // Kitchen cupboards, a tiled splashback and open shelf.
  box(0x244550, -8.14, 0.57, -3, 3.45, 1.14, 6.42);
  box(0xf3c997, -8.12, 1.16, -3, 3.65, 0.124, 6.6);
  for (let j = 0; j < 6; j++) {
    const z = -5.59 + j * 1.04;
    box(0x357078, -6.37, 0.58, z, 0.12, 0.9, 0.96);
    box(brass, -6.27, 0.86, z, 0.1, 0.044, 0.34);
    box(0x274e58, -9.3, 3.68, z, 0.94, 1.65, 1.03);
    box(0x37616a, -8.8, 3.68, z, 0.08, 1.46, 0.91);
    box(brass, -8.73, 3.12, z, 0.08, 0.19, 0.04);
    pe(N, bookColours[j], -7.22, 1.41, z, 0.16, 0.38);
    pe(N, brass, -7.22, 1.62, z, 0.18, 0.056);
  }
  for (let j = 0; j < 16; j++)
    for (let k = 0; k < 4; k++)
      box((j + k) % 2 ? 0xb67956 : 0xf4bb82, -9.59, 1.48 + k * 0.39, -5.94 + j * 0.4, 0.21, 0.38, 0.39);
  // The dinner table and the celebration cake for the exhibition night.
  pe(N, oak, -4.9, 0.46, -1.15, 0.12, 0.93, 0.28);
  pe(N, oak, -4.9, 0.06, -1.15, 0.59, 0.13);
  pe(N, brass, -4.9, 0.88, -1.15, 1.31, 0.14, 1.31, 40);
  pe(N, cream, -4.9, 0.96, -1.15, 1.34, 0.074, 1.34, 40);
  for (const s of [-1, 1]) {
    const x = -4.9 + s * 0.84;
    pe(N, 0xffeee1, x, 1.035, -1.15, 0.316, 0.071);
    pe(N, 0x8c3047, x, 1.083, -1.15, 0.189, 0.027);
    const cx = -4.9 + s * 0.51;
    pe(N, cream, cx, 1.33, -1.65, 0.055, 0.69);
    ball(0xffffb6, cx, 1.764, -1.65, 0.046, 0.12, 0.045, false);
    pi(root, 0xff941b, cx, 1.75, -1.65, 0.95, 0.8);
  }
  pe(N, 0xa65042, -4.9, 1.19, -1.03, 0.425, 0.37, 0.425, 28);
  for (const y of [1.11, 1.26, 1.39]) pe(N, 0xffe0ad, -4.9, y, -1.03, 0.43, 0.07, 0.43, 28);
  for (let j = 0; j < 8; j++)
    ball(0xcf2943, -4.9 + 0.31 * Math.cos((j * tau) / 8), 1.48, -1.03 + 0.31 * Math.sin((j * tau) / 8), 0.068);
  // Bed, stitched quilt, sofa, cushions.
  box(oak, 6.27, 0.38, -5.77, 3.38, 0.68, 3.64);
  box(cream, 6.27, 0.76, -5.77, 3.26, 0.32, 3.63);
  box(0x245264, 6.27, 0.89, -5.13, 3.33, 0.32, 2.49);
  for (let j = 0; j < 9; j++) box(j % 2 ? 0xd88352 : 0xe6a458, 6.27, 1.067, -4.56 + j * 0.06, 3.33, 0.043, 0.064);
  for (const s of [-1, 1]) ball(0xffe7c7, 6.27 + s * 0.71, 1, -6.93, 0.72, 0.24, 0.51);
  box(0x203948, 6.8, 0.51, 0.68, 1.89, 0.75, 4.26);
  box(0x245466, 7.53, 1.08, 0.68, 0.47, 1.57, 4.29);
  for (let j = 0; j < 3; j++) {
    box(0x427985, 6.54, 0.94, j * 1.26 - 0.58, 1.41, 0.32, 1.22);
    ball([0xff9a47, 0x983750, 0xf9bc7d][j], 7, 1.45, j * 1.22 - 0.58, 0.24, 0.51, 0.57).rotation.x =
      0.19 - j * 0.3;
  }
  for (const s of [-1, 1]) box(0x356776, 6.7, 1, 0.68 + s * 1.98, 1.88, 0.81, 0.35);
  // Music box and mirror.
  box(oak, 2.95, 0.51, -6.54, 2.14, 0.96, 1.2);
  for (const y of [0.33, 0.76]) {
    box(0x914333, 2.95, y, -5.92, 1.98, 0.36, 0.087);
    for (const s of [-1, 1]) ball(brass, 2.95 + s * 0.56, y, -5.83, 0.059);
  }
  box(brass, 2.95, 1.27, -6.49, 0.78, 0.53, 0.6);
  box(0x983648, 2.95, 1.27, -6.17, 0.6, 0.34, 0.03);
  We(N, brass, 2.95, 1.86, -6.49, 0.37);
  We(N, brass, -4.14, 2.06, -7.04, 1.24, 0.098);
  for (const s of [-1, 1]) {
    const x = -4.14 + s * 1.34;
    pe(N, oak, x, 1.14, -7.84, 0.076, 2.28);
    ball(brass, x, 2.29, -7.84, 0.106);
    box(oak, x, 0.081, -7.84, 0.29, 0.16, 1);
    ball(brass, x, 2.06, -7.77, 0.12);
  }
  box(oak, -4.14, 0.48, -7.84, 2.65, 0.11, 0.11);
  const glass = paint(256, 256, (c, W, H) => {
    fill(c, wash(c, H, ["#493158", "#8d9dc1", "#d79588", "#653657"]), 0, 0, W, H);
    c.transform(1, 0, -0.55, 1, 0, 0);
    for (const [x, w] of [
      [118, 12],
      [144, 49],
      [210, 6],
      [266, 21],
    ])
      fill(c, "#f9eafe38", x, 0, w, H);
    fade(c, 180, 143, 100, 155, ["#ffc99328", "#fdb07000"]);
  });
  Mn(root, new Tt(new vl(1.225, 64), glass), -4.14, 2.06, -7.79);
  ball(dark, -4.14, 2.06, -7.88, 1.24, 1.24, 0.077);
  // Ferns, terracotta and lamplight at the edge of the playable space.
  function fern(x, y, z, size) {
    const g = Ie(N, x, y, z);
    g.scale.setScalar(size);
    pe(g, 0xa24838, 0, 0.34, 0, 0.46, 0.68, 0.31);
    pe(g, brass, 0, 0.64, 0, 0.49, 0.08);
    for (let j = 0; j < 22; j++) {
      const a = j * 2.4,
        len = 0.19 + rnd() * 0.53,
        h = 1 + rnd() * 1.45;
      const end = [Math.cos(a) * len, h, Math.sin(a) * len];
      Kt(g, 0x355046, [0, 0.43, 0], end, 0.017);
      const leaf = Ue(g, [0x347362, 0x28544c, 0x729049, 0x497543][j % 4], ...end, 0.185, 0.465, 0.083);
      leaf.rotation.order = "YXZ";
      leaf.rotation.y = Math.PI / 2 - a;
      leaf.rotation.x = 1.96 - h * 0.6;
    }
  }
  for (const p of [
    [-8.15, 0, 2.3, 1.38],
    [8.61, 0, 5.67, 1.29],
    [-7.9, 0, 7.6, 1.1],
    [-2.76, 0.7, -9.14, 0.56],
    [1.45, 0.71, -9.14, 0.39],
    [8.84, 0, -6.41, 1.09],
    [-8.6, 1.23, -4.2, 0.56],
  ])
    fern(...p);
  for (const [x, z] of [
    [-8.69, 3.9],
    [8.61, 3.71],
    [-2.56, -8.41],
  ]) {
    pe(N, oak, x, 0.09, z, 0.39, 0.17);
    pe(N, brass, x, 1, z, 0.036, 2);
    pe(N, 0xffcf7e, x, 2.15, z, 0.313, 0.57, 0.55, 20, false);
    pe(N, brass, x, 1.86, z, 0.553, 0.033, 0.553, 20);
    ball(0xffe6ad, x, 1.81, z, 0.112, 0.112, 0.112, false);
    pi(root, 0xff9b39, x, 2.02, z, 3.25, 0.38);
  }
}

// x, z, horizontal clearance and top of the large foreground pieces.
const apartmentObstacles = [
  [-4.9, -1.15, 1.75, 1.92],
  [2.95, -6.49, 1.25, 2.48],
  [6.65, 0.68, 2.04, 2.19],
  [6.27, -5.77, 2.24, 1.56],
  [-7.5, -3, 2.94, 1.72],
  [-8.69, 3.9, 1.05, 2.94],
  [8.61, 3.71, 1.05, 2.94],
];
