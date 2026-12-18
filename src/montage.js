// Chapter 1 prologue, beat 1: five playable memories, one per year, before the argument.
// Each memory is a ten-second toy drawn in the DOM over the warm park scene.
// Controls come from play.js through `c`: c.human(i), c.pressed(i), c.held(i), c.axis(i), c.dir(i).
const sat = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const { sin, abs, random } = Math;
const fork =
  '<svg viewBox="0 0 24 64" width="22" height="58"><path d="M5 2v16q0 8 6 10v34h2V28q6-2 6-10V2h-2v15h-2V2h-2v15h-2V2h-2v15H7V2z" fill="#ffe7c2"/></svg>';
const arrowGlyph = { up: "↑", down: "↓", left: "←", right: "→" };

export function montage(el, score, speak) {
  const stage = el("mstage");
  let list, index, t, game, lines, finale, over;

  // Lines play one after another under the card.
  function talk(seq) {
    let at = t;
    for (const [who, text, wait = 1.9, spoken = text] of seq) {
      lines.push([at, who, text, spoken]);
      at += wait;
    }
    return at;
  }

  const games = [
    {
      year: "Year one",
      title: "The first key",
      how: (co) =>
        co
          ? "Emma holds Enter to keep the blank steady. Alex presses Space when the blade is on gold."
          : "Press Space when the blade crosses the gold.",
      solo: 0,
      setup() {
        stage.innerHTML =
          '<div class="track"><i class="zone"></i><b class="marker"></b></div><div class="note" id="steady"></div>';
        return { cut: null, end: 0 };
      },
      tick(s, c, dt) {
        const steady = c.held(1) || !c.human(1);
        const w = steady ? 0.24 : 0.11,
          x = 0.5 + 0.47 * sin(t * (2.1 + t * 0.22));
        const zone = stage.querySelector(".zone");
        zone.style.left = (0.5 - w / 2) * 100 + "%";
        zone.style.width = w * 100 + "%";
        stage.querySelector(".marker").style.left = x * 100 + "%";
        el("steady").textContent = c.human(1)
          ? steady
            ? "Emma is holding it steady"
            : "Emma, hold Enter to steady the blank"
          : "Emma holds the blank steady";
        if (s.cut === null && (c.pressed(0) || t > 9)) {
          s.cut = abs(x - 0.5) < w / 2;
          score.note(s.cut ? 81 : 62, 0.6, 0.12);
          s.end =
            talk(
              s.cut
                ? [
                    ["Alex", "Perfect cut!"],
                    ["Emma", "It's still crooked."],
                    ["Alex", "It's got character."],
                  ]
                : [
                    ["Emma", "Is that... a key?"],
                    ["Alex", "It's got character."],
                  ],
            ) + 0.4;
        }
        return s.cut !== null && t > s.end;
      },
    },
    {
      year: "Year two",
      title: "Two mugs in the rain",
      how: (co) =>
        co
          ? "Keep your mug level all the way home. Alex uses A and D. Emma uses the left and right arrows."
          : "Keep Alex's mug level with A and D. Emma carries hers.",
      solo: 0,
      setup() {
        stage.innerHTML =
          '<div class="rain"></div><div class="mugs">' +
          ["Alex", "Emma"]
            .map((n, i) => `<div class="mugbox"><div class="mug" id="mug${i}"><i></i></div><span>${n}</span></div>`)
            .join("") +
          '</div><div class="note" id="spills"></div>';
        return { tilt: [0, 0], wind: [0, 0], spills: [0, 0], end: 0 };
      },
      tick(s, c, dt) {
        for (let i = 0; i < 2; i++) {
          s.wind[i] += (random() - 0.5) * 7 * dt;
          s.wind[i] = sat(s.wind[i], -0.9, 0.9);
          const steer = c.human(i) ? c.axis(i)[0] : -s.tilt[i] * 1.3 - s.wind[i] * 0.6;
          s.tilt[i] += (s.wind[i] * 1.25 + steer * 1.9) * dt;
          if (abs(s.tilt[i]) > 1) {
            s.spills[i]++;
            s.tilt[i] = 0;
            s.wind[i] *= -0.5;
            score.note(45, 0.5, 0.11, 0, 0.6);
          }
          el("mug" + i).style.transform = `rotate(${s.tilt[i] * 38}deg)`;
        }
        el("spills").textContent = `Spills: Alex ${s.spills[0]} · Emma ${s.spills[1]}`;
        if (!s.end && t > 9) {
          const total = s.spills[0] + s.spills[1];
          s.end =
            talk(
              total
                ? [
                    ["Emma", total + (total > 1 ? " spills." : " spill.") + " The tea was mostly rain anyway.", 2.4, "The tea was mostly rain anyway."],
                    ["Alex", "Best tea I've ever had."],
                  ]
                : [
                    ["Alex", "Not one drop."],
                    ["Emma", "Show-off."],
                  ],
            ) + 0.4;
        }
        return s.end && t > s.end;
      },
    },
    {
      year: "Year three",
      title: "Pack the picnic",
      how: (co) =>
        co
          ? "Alex packs each item with Space as it reaches the basket. Emma checks the basket with Enter at the end."
          : "Press Space to pack each item as it reaches the basket.",
      solo: 0,
      setup() {
        stage.innerHTML =
          '<div class="belt"><div class="basket"></div><div id="items"></div></div><div class="note" id="packed">Packed: forks 0 · plates 0</div>';
        return { items: [], spawned: 0, packed: 0, check: false, end: 0, prompt: false };
      },
      tick(s, c, dt) {
        const box = el("items");
        if (s.spawned < 6 && t > 0.6 + s.spawned * 1.05) {
          const d = document.createElement("div");
          d.className = "item";
          d.innerHTML = fork;
          box.append(d);
          s.items.push({ d, x: 1.05, done: false });
          s.spawned++;
        }
        for (const it of s.items) {
          if (it.done) continue;
          it.x -= dt * 0.42;
          it.d.style.left = it.x * 100 + "%";
          if (it.x < 0.38) {
            it.done = true;
            it.d.style.opacity = 0.25;
          }
        }
        if (c.pressed(0)) {
          const it = s.items.find((a) => !a.done && a.x < 0.62 && a.x > 0.38);
          if (it) {
            it.done = true;
            it.d.classList.add("packed");
            s.packed++;
            score.note(76 + s.packed, 0.35, 0.09);
          }
        }
        el("packed").textContent = `Packed: forks ${s.packed} · plates 0`;
        if (s.spawned === 6 && s.items.every((a) => a.done) && !s.check) {
          if (c.human(1)) {
            if (!s.prompt) {
              s.prompt = true;
              el("packed").textContent += "   ·   Emma, press Enter to check the basket";
            }
            if (c.pressed(1)) s.check = true;
          } else s.check = true;
          if (s.check)
            s.end =
              talk([
                ["Emma", "Alex. Where are the plates?"],
                ["Alex", "I brought forks for every possible situation.", 2.7],
                ["Emma", "We're eating cake off the lid, aren't we?", 2.7],
              ]) + 0.4;
        }
        return s.check && t > s.end;
      },
    },
    {
      year: "Year four",
      title: "One birthday card",
      how: (co) =>
        co
          ? "Both of you want to sign first. Alex mashes Space, Emma mashes Enter. Pull the pen to your side."
          : "Emma wants to sign first. Mash Space to pull the pen to Alex's side.",
      solo: 0,
      setup() {
        stage.innerHTML =
          '<div class="card"><span class="side l">Alex</span><b class="pen" id="pen"></b><span class="side r">Emma</span></div><div class="note" id="tug"></div>';
        return { p: 0, ai: 0, end: 0 };
      },
      tick(s, c, dt) {
        if (!s.end) {
          if (c.pressed(0)) s.p -= 0.075;
          if (c.pressed(1)) s.p += 0.075;
          if (!c.human(1)) {
            s.ai -= dt;
            if (s.ai <= 0) {
              s.p += 0.075;
              s.ai = 0.15 + random() * 0.08;
            }
          }
          s.p = sat(s.p, -1, 1);
          el("pen").style.left = 50 + s.p * 42 + "%";
          el("tug").textContent = t < 7 ? "Mash!" : "";
          if (abs(s.p) >= 1 || t > 7) {
            const alex = s.p < 0;
            score.spark();
            s.end =
              talk([
                [alex ? "Alex" : "Emma", alex ? "Ha! First!" : "Mine first. As it should be."],
                [alex ? "Emma" : "Alex", "Give me that."],
                ["", "The card is signed twice. It reads: love, AlEmmax."],
              ]) + 0.4;
          }
        }
        return s.end && t > s.end;
      },
    },
    {
      year: "Year five",
      title: "A garden on a napkin",
      how: (co) =>
        co
          ? "Emma draws by pressing the arrows shown. Alex makes it rain with Space so the flowers grow."
          : "Draw Emma's garden: press the arrows shown, with the arrow keys or WASD.",
      solo: 1,
      setup() {
        const seq = ["right", "up", "right", "down", "right"];
        stage.innerHTML =
          '<div class="napkin">' +
          seq.map((_, k) => `<i class="bud" id="bud${k}" style="left:${12 + k * 19}%"></i>`).join("") +
          '</div><div class="seq">' +
          seq.map((d, k) => `<kbd id="key${k}">${arrowGlyph[d]}</kbd>`).join("") +
          "</div>";
        return { seq, at: 0, grow: [0, 0, 0, 0, 0], rain: 0, end: 0 };
      },
      tick(s, c, dt) {
        const d = c.dir(1);
        if (d && s.at < 5) {
          if (d === s.seq[s.at]) {
            el("key" + s.at).classList.add("ok");
            el("bud" + s.at).classList.add("drawn");
            score.note([72, 74, 76, 79, 81][s.at], 0.5, 0.09);
            s.at++;
          } else {
            stage.classList.remove("shake");
            void stage.offsetWidth;
            stage.classList.add("shake");
          }
        }
        let rain = c.pressed(0);
        if (!c.human(0)) {
          s.rain -= dt;
          if (s.rain <= 0 && s.at) {
            rain = true;
            s.rain = 0.8;
          }
        }
        if (rain) {
          score.note(88, 0.25, 0.04);
          for (let k = 0; k < s.at; k++) s.grow[k] = Math.min(1, s.grow[k] + 0.34);
        }
        s.grow.forEach((g, k) => (el("bud" + k).style.transform = `scale(${0.45 + g * 0.9})`));
        if (!s.end && ((s.at === 5 && s.grow.every((g) => g >= 1)) || t > 11)) {
          s.end =
            talk([
              ["Alex", "You drew our whole garden on a napkin.", 2.65],
              ["Emma", "One day it'll be real."],
              ["", "She kept the napkin for five years."],
            ]) + 0.4;
        }
        return s.end && t > s.end;
      },
    },
  ];

  function load(k) {
    index = k;
    t = 0;
    lines = [];
    const g = games[k];
    el("myear").textContent = g.year;
    el("mtitle").textContent = g.title;
    el("mhow").textContent = g.how(coopNow);
    el("mdots").innerHTML = games.map((_, j) => `<i class="${j < k ? "done" : j === k ? "now" : ""}"></i>`).join("");
    el("mline").textContent = "";
    el("mwho").textContent = "";
    stage.className = "";
    game = g.setup();
    score.spark();
  }

  let coopNow = false;
  return {
    get over() {
      return over;
    },
    begin(coop) {
      coopNow = coop;
      over = false;
      finale = -1;
      el("mcard").hidden = false;
      el("mfinal").hidden = true;
      load(0);
    },
    skip() {
      over = true;
    },
    update(dt, c) {
      if (over) return;
      t += dt;
      if (finale >= 0) {
        finale += dt;
        if (finale > 2.8) over = true;
        return;
      }
      c.solo = games[index].solo;
      const due = lines.filter((a) => a[0] <= t).at(-1);
      if (due && el("mline").textContent !== due[2]) {
        if (due[1]) speak(due[1][0], due[3]);
        el("mwho").textContent = due[1];
        el("mwho").style.color = due[1] === "Alex" ? "#80edff" : due[1] === "Emma" ? "#ff9b87" : "";
        el("mline").textContent = due[2];
      }
      if (games[index].tick(game, c, dt)) {
        if (index < games.length - 1) load(index + 1);
        else {
          finale = 0;
          el("mcard").hidden = true;
          el("mfinal").hidden = false;
          score.burst();
        }
      }
    },
  };
}
