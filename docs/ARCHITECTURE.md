# LoveVerse architecture and build plan

Goal: a Game of the Year 2027 contender, measured against *It Takes Two*
(GOTY 2021, co-op, a couple). Why and the phase overview: [REDESIGN.md](REDESIGN.md).
This file is the engineering plan: how the game is built today, the target
architecture, and an exact spec for each phase so building can resume cold.

## Build order, by priority

Highest impact per hour of work first. Build top to bottom.

| # | Work | Why this order | Size |
| --- | --- | --- | --- |
| 1 | ✅ **Phase 1 game feel** (section 3) | Every mission feels flat today; one change lifts all 13 | Small |
| 2 | ~~Character voices, step 1~~ (section 4) | Built, then removed at the owner's request | Small |
| 3 | **Real two-player test** with controllers, every difficulty | Only people can judge feel; it decides what to fix next | You |
| 4 | **Phase 4 cinematic scenes** for star scenes and endings | The emotional payoff is what juries remember | Medium |
| 5 | **Phase 2 shared puzzles** | Turns menu puzzles into real co-op play | Large |
| 6 | **Phase 3 in-world missions**, one per chapter | The biggest leap toward AAA, so it needs 1–5 first | Large |
| 7 | **Voices steps 2–3** (line ids, then voice actors) | Needs final scripts, and a budget for actors | Medium |
| 8 | **Phase 5 production** (modules, performance, accessibility) | Makes 4–7 safer; start the module split earlier if edits get risky | Large |
| 9 | **Phase 6 launch** (trailer, demo, store pages) | Last, once the game is polished | Medium |

## 1. Today

One HTML file (`LoveVerse-Skyfall.html`) built by `src/build.mjs` (esbuild):

- **Prologue bundle**: `sky.js` + `play.js` (with `park.js`, `montage.js`,
  `fall.js`, `music.js`, `state.js`). Three.js + Rapier. Montage → park
  argument → fall → first Sky Garden, then launches the open world.
- **Open world**: `world.html` (Three r160, one semi-minified 1.1 MB script),
  embedded as text; `apartment.js` is inserted at `/*APARTMENT_SCENE*/`.
- **Fallback**: `legacy.html` when WebGL 2 is missing.

Key systems in `world.html` (see README "Architecture" for the full table):
story arrays `Si Mu Su nc Wp na ia Av co`; puzzle builders `En jr _i Tn Qa $a`;
regions `ct`, interact spots `po()`, action switch `Au`; chases (`w === n`
blocks); arcade ids 0–22 (`vp bp Hb Mp`); action missions ids 23–35
(`rtInit rtStep rtAI rtDraw`, module level); rewards and saves in `ou()`,
`Xn`, `jl`, import validator `Lu`; endings in `case "silence"`,
`case "decision"`, `kv()`.

Constraints learned the hard way:
- Minified names collide (`Gl`, `Sl`, `Gb`, `n.last` were taken). New code
  uses long readable names (`dfLevel`, `rtStep`, `lastHit`).
- The `rt` engine is outside the main closure: it cannot call `_n` (sound),
  `Xe` (settings) or gamepads directly. It talks to the closure through the
  mission state object `zs`.
- Pet models are matched by child index in `petG`: append new pets last.
- New save fields must also be added to `Lu` or journey imports drop them.

Tests: `npm test` (end-to-end playtest, must print PASS), the AI-pair
simulation of every mission (`rt.test.mjs` pattern: extract the block
between "// Real-time missions" and "// The companion picker", run each id
12× at each level), and rule tests for the Chapter 2 and 4 games.

## 2. Target architecture

1. **Feedback bus** (Phase 1). Games raise named events; one table maps each
   event to sound, rumble, shake, hit-stop and flash.
2. **Modules** (Phase 5). Split `world.html` into `src/game/engine`,
   `world`, `story` (one data file per chapter), `missions` (one file per
   mission) and `ui`; esbuild still emits one HTML file.
3. **Data-driven chapters.** A chapter = guide, powers, puzzles, chase
   obstacles, missions, pet, star, scenes, in one data file.
4. **In-world missions** (Phase 3) on the 3D characters and camera.
5. **Tests per chapter** so redesign work can't silently break the story.

## 3. Phase 1 spec: game feel for all 13 action missions

Status: **built** (one clash fixed on the way: the field is `hitFlash`, because wraith duet already uses `flash`). Brush strokes in the portrait duel also raise events, and the countdown ticks on its first beat.

### 3.1 Engine side (module level, inside the "Real-time missions" block)

In `rtInit`, add to the `Object.assign`: `sfx: [], intro: 2.4, goT: 0,
freeze: 0, flash: 0`.

At the top of `rtStep`, after `if (n.over) return;` and **before**
`n.time += dt`:

```js
if (n.intro > 0) {                       // 3-2-1 countdown, 0.8 s a beat
    let was = Math.ceil(n.intro / .8);
    n.intro -= dt;
    let now = Math.ceil(Math.max(0, n.intro) / .8);
    now !== was && n.sfx.push({ k: now ? "tick" : "go", x: 270 }), now || (n.goT = .6);
    return;
}
n.goT = Math.max(0, n.goT - dt), n.flash = Math.max(0, n.flash - dt);
if (n.freeze > 0) return n.freeze -= dt, void 0;   // hit-stop
```

Extend `pop(x, y, c, txt)` to classify and queue an event:

| Event | Rule (from every pop in the engine today) | Extra |
| --- | --- | --- |
| `hit` | colour `#ff7b7b` except text `miss`, `not yet` ("−1", why, bump, soggy, singed) | `n.freeze = .07`, `n.flash = .18` |
| `soft` | text in `miss`, `missed`, `not yet`, `closer`, `together!`, `needs Alex`, `hm.`, `frozen`, `the spark sighs`, `ready` | none |
| `score` | everything else (+1/+3, petal!, tag!, saved, swept, ✦, letter, skip, giggles, restored, orb breaks, phase names) | none |

Queue as `n.sfx.push({ k, x })` (x for stereo pan).

At the end of `rtStep` (after all `if (id === …)` blocks): if `n.over &&
!n.endSfx`, set `n.endSfx = 1` and push `{ k: n.won ? "win" : "lose", x: 270 }`.
Versus games always set `won`; for those use `"win"`.

In `rtDraw`, before the `fx` text loop: red overlay when `n.flash`
(`#ff5a6e`, alpha `n.flash * 1.4`); big centred text `3 / 2 / 1` while
`n.intro > 0` (`Math.ceil(n.intro / .8)`), and `Go!` while `n.goT > 0`.

### 3.2 Closure side (the per-frame hook that calls `rtStep(zs, …)`)

After `rtStep`, drain `zs.sfx` and play each event. `_n(semitone, duration,
volume, delay, wave, pan)`; pan = `x / 540 * 1.6 - .8`.

| Event | Sound | Rumble (both pads) |
| --- | --- | --- |
| tick | `_n(7, .12, .14, 0, "square")` | none |
| go | `_n(19, .3, .16, 0, "square")`, `_n(24, .3, .12, .05, "square")` | weak .3, 120 ms |
| score | triangle, `.18 s`, vol `.12`; pitch climbs a streak: `[12,14,16,19,21,24,26,28][min(streak,7)]`; streak resets after 1.2 s without a score | weak .25, 60 ms |
| soft | `_n(-5, .08, .05, 0, "triangle")` | none |
| hit | `_n(-17, .3, .22, 0, "sawtooth")`, `_n(-22, .35, .18, .02)` | strong .9 / weak .6, 180 ms |
| win | triangle arpeggio `12,16,19,24`, .09 s apart | strong .5 / weak .5, 400 ms |
| lose | sine `7,3,0,-5`, .12 s apart | strong .3, 300 ms |

Rumble helper (closure level):

```js
function rumbleAll(strong, weak, ms) {
    if (Xe.rumble === false) return;
    for (const g of navigator.getGamepads?.() || []) {
        const p = g?.vibrationActuator?.playEffect?.("dual-rumble", { duration: ms, strongMagnitude: strong, weakMagnitude: weak });
        p?.catch?.(() => {});
    }
}
```

Settings: add `e("rumble", "Controller rumble")` next to "Reduced motion" in
`Dv()`, and `Xe.rumble ??= !0` where `Xe.level` is defaulted at launch.

### 3.3 Checks before commit

1. AI-pair simulation: every id 23–35 still ends at all three levels (the
   countdown adds 2.4 s; the cap is 120 s).
2. `npm test` prints PASS; Chapter 2 and 4 rule tests pass.
3. Headless tour: open one mission per chapter, screenshot the countdown
   and a hit flash; no console errors.
4. README: one paragraph on mission feedback and the rumble setting.

## 4. Character voices (removed)

The system-speech voices from step 1 were removed: the game no longer speaks.
Scenes and mission captions stay as text. The plan below is kept for reference
if recorded voices are wanted later.


Today: the "English system narration" setting reads each line with the
browser's speech engine (`Uv()` in `world.html`), changing only the pitch per
speaker (Pip 1.53, Emma 1.12, Alex 0.89). Every character shares one voice.

Plan, in three steps:

1. **Distinct voices now (no assets). Built.** A voice table per speaker code
   (`A` Alex, `E` Emma, `P` Pip, `G` Gardener, `S` the Silence, guides):
   choose a different installed system voice for each (by name, gender hint
   and language), plus its own pitch and rate. Browser speech can't play two
   voices at once, so the Silence uses Emma's voice pitched low and slowed.
   Missing voices fall back to the default. Code: a `voiceFor(code)` helper
   used by `Uv()`; a "Character voices" setting.
2. **Voice lines as data.** Give every scene line an id (chapter, scene,
   index) so audio files can replace speech per line. The build embeds
   compressed clips (Opus) where they exist; the rest keep the speech engine.
3. **Real performances for launch.** Award-level games use voice actors.
   Record Alex, Emma, Pip, the Gardener and the guides with actors under a
   written licence, starting with the star scenes and endings. Generated
   voices are fine for placeholders, but only from voices you have the
   rights to; never imitate a real person's voice.

Checks: every line plays or falls back silently; subtitles always show;
voice volume follows the sound setting.

## 5. Later phases (specs to write when each starts)

- **Phase 2, shared puzzles**: board puzzles become physical co-op rooms
  (pressure plates, carried pieces, powers), keeping each puzzle's solution
  string and the BFS solvability check.
- **Phase 3, in-world missions**: one flagship mission per chapter on the 3D
  characters (paper boat on the bay, tether battle on Starfall), reusing the
  `rt` rules with world coordinates; 2D versions stay in the arcade.
- **Phase 4, cinematic scenes**: camera paths, poses and music cues for each
  star scene and ending.
- **Phase 5, production**: module split, low-end laptop performance budget,
  accessibility (remapping, colour-blind palettes, hold options),
  localisation table, two-player controller test at every difficulty.
- **Phase 6, launch**: trailer captures, press kit, itch.io and a Steam
  desktop wrapper, a Chapters 1–3 demo.
