# LoveVerse · The Sky Garden

This is an editable build of the browser game. Download [LoveVerse-Skyfall.html](./LoveVerse-Skyfall.html?raw=true) to play. Open it in a desktop browser with WebGL 2 enabled. It includes all code for the local game. Use a single browser profile and leave the file in the same place to retain local saves. Save behavior on file URLs depends on the browser. The open-world menu offers save export. The new build uses the lvpark save prefix.

## Play

Choose **Begin story** for the Chapter 1 prologue, **Local co-op** for two players at one keyboard or **Jump to garden** to bypass it. The prologue has three beats:

1. **Five years in five memories:** short playable toys (cut the first key, carry two mugs in the rain, pack the picnic, sign one birthday card, draw a garden on a napkin). Escape skips them.
2. **The park argument:** the directed film, about 41 seconds. Alex missed Emma's first exhibition, and the camera finds the residency letter she hasn't mentioned. Then the Silence acts: the music drains, the fountain and falling leaves freeze, the ground shakes and the portal opens. Enter or Space skips it. The timeline lives in `beats` in park.js; the lines are in play.js.
3. **The fall:** skydive through the portal, steering with WASD (Emma uses the arrows in co-op). Catch gold keepsakes, dodge the drifting furniture, and fly close together to hold hands. Gold rings show where a keepsake will pass, red rings show furniture. Escape skips it.

In co-op, Alex uses WASD and Space and Emma uses the arrows and Enter throughout. In solo play, Emma's part is automatic.

### Online co-op

One host plays Alex. A guest opens an invitation in a desktop browser and plays Emma. Both use WASD, Space to jump and E to interact. The shared journey starts in Hearthvale. Go to the first gold marker together to trigger the apartment memory. The host stores the save. Online play uses the story puzzle boards and excludes the opening montage and local arcade games.

1. Extract the full ZIP. Only the host needs Node.js LTS. No npm install or rebuild is required.
2. On different networks, use **Start-Online.cmd**. It asks before starting a temporary [Cloudflare Quick Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/). On the same trusted Wi-Fi, use **Start-WiFi.cmd** instead. On macOS or Linux use `node server.mjs --online` or `node server.mjs --lan` and open the host address printed in the terminal.
3. Enter your name and choose **Create room as Alex**. Select **Copy invite link** and send it privately to one friend. Your friend opens it, enters a name and chooses **Join as Emma**. The invitation includes the eight-character room code.
4. Once your partner is connected, select **Start in slot** or **Resume**. If a slot already has progress, replacing it requires confirmation. Both players should keep their game tabs visible. A guest who disconnects can open the same invitation while the host is still in the room.
5. Press Ctrl+C in the host terminal to stop the server and tunnel. Each new tunnel has a new address. Create a fresh room and invite after restarting.

For Windows, install missing tools with the following commands in a terminal. Only internet hosting needs the second command. Reopen the launcher after installation.

```powershell
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Cloudflare.cloudflared -e
```

The Quick Tunnel is meant for temporary playtests. Anyone with its URL can open the game and anyone with the full invite can take the single guest seat. The node server serves only the game HTML and relays game state, controls, chat and optional voice-call signaling. For Wi-Fi, the invite must use the host's LAN address. If the host has multiple network adapters, use the matching address from the terminal with the same room code. A localhost address only works on the host PC. Microphone access may be unavailable on plain HTTP. Character dialogue works without a microphone.

| Garden control | Action |
| --- | --- |
| Move the mouse | Orbit and tilt without holding a button |
| Click the game view | Capture the pointer for continuous turns |
| Escape | Release a captured pointer or pause |
| Mouse wheel / N | Zoom / reset the camera |
| WASD / Shift / Space | Walk / run / jump |
| Tab / F | Change lead / toggle partner help in solo play |
| Arrows / Enter | Move Emma and jump in local co-op |
| V / P / R | Change view / pause / restart the garden |

In solo play, the partner moves to the other seal. Get Alex onto blue and Emma onto coral. When the bridge rises, move to the center before crossing. Get both matching lights, then meet under the golden gate. The game starts a new journey in an empty slot at Hearthvale or offers a choice if all slots are full. Walk to the gold marker and press E. Open the map with M, quests with J and the bag with B. Double jump to fly. In the open world, R calls your partner and N faces north. The original fixed camera applies to rides and story shots.

Beside each chapter guide there are side games. Next to Mira in Hearthvale: breakfast showdown, keepsake hunt, cushion fort, paper planes and tether swing. Next to Ivo in Petal Rise: Ivo's ride and kite tightrope (together) and the petal race (versus). Pip's brass wing lies bent nearby; mend it once and it stays mended in the save. In Moonwater Bay, a little cave hides Pip's secret walnut-shell boat, and in Mirror Court Emma can pocket Pip's smallest screw. Next to Rowan in Whisperwood: the firefly jar and the wait (together) and the echo duel (versus). The wait asks you to touch nothing for thirty seconds. Versus wins go on one running tally, shown as Mira's scoreboard in Hearthvale and Pip's slate from Petal Rise on.

Every chapter guide also offers real-time action missions, where both players move at once on keyboard, touch pads or two gamepads: cushion catch (Mira), petal tag (Ivo, versus), lantern lift (Dot), shadow siege (Rowan), clock-hand trams and gear whack (Orin, versus), the paper boat and shell skimming (Nila, versus), the swap walk, wraith duet and portrait duel (Vale, versus), and the Heart Constellation and First laugh (the Gardener). In single player the game plays Emma or the rival. Winning a mission unlocks a pet companion that follows you through the open world (choose it from any mission menu), and Very hard wins earn gold stars. Settings has a Difficulty option, Easy, Hard or Very hard, that sets the timing zones, chase speed and safe bridges across every chapter, and how hard the action missions are. Story puzzles that used to repeat a puzzle type are now real-time co-op games, 30 in all: The Impossible Reflection (Chapter 1), The Windmill and The Stone Tortoise (Chapter 2) every repeat in Chapter 3 (The Stolen Song, The Paper Bridge, The Lantern Stalls, The Lantern-Boat Race, The Paper Dragon) in Chapter 4 (The Whispering Trees, The Shadow Theatre, The Sleeping Giant, The Hollow Stag) in Chapter 5 (The Broken Highway, The Time Elevator, The Forgotten Café, The Clock Tower, The Timekeeper) in Chapter 6 (The Broken Sailboat, The Storm Navigator, Underwater Temple, The Two Lighthouses, The Deep Guardian), in Chapter 7 (The Two Versions, The Unsent Letters, The Rotating Apartment, The Broken Promise, The Silence) and in Chapter 8 (The Constellation, The Last Bridge, The Final Melody). In solo play, press X during a story mission to turn on Assist, and Emma plays both sides (see docs/CHAPTERS.md, section 1.3.1). Every mini-game has its own mechanic, and each one plays once per journey: finish a versus game, or win a together game, and it shows as ✓ Played until you start a new journey. [docs/CHAPTERS.md](docs/CHAPTERS.md) plans each of the eight chapters as an hour of play. Every mission starts with a 3-2-1 countdown and answers each catch, hit and miss with sound panned to where it happened, a short freeze and flash when someone is hurt, and controller rumble (Settings → Controller rumble). Pip, Alex and Emma call out mission starts, streaks, hits, wins and losses. Bram, the bridge-keeper behind Mira’s flat, hosts Tether swing. The first time a journey visits Mira, a scene introduces Bram and the floating promise stones, whose words are too worn to read yet.

Chapter 8 ends with the Heart Constellation, a three-phase battle against the Silence: Fear (stay close and sweep shadows with the tether), Anger (break corrupted memories together) and Silence (walk to each other and speak). Then each player chooses Stay or Let go on a bridge of starlight. Matching choices play A New Beginning or The Beautiful Goodbye, and different choices make Alex and Emma talk it through and choose again. With every memory, three discoveries, the embrace and the shared recording, the Eternal Garden epilogue follows either ending and opens the First laugh quest.

## Character voices

Choose **Begin story**, then press **Esc** during the five memories to hear Emma and Alex in the park. Use **Voices** on the title screen or garden pause menu, or **Settings → Character voices** in the open world. Sound off or zero sound volume also mutes dialogue. Subtitles stay visible. The co-op microphone call has its own controls.

The main WebGL 2 game carries 220 synthetic English clips for 14 characters, including the chapter scenes, both endings, guide dialogue and mission callouts. The voices were rendered with CMU Flite and processed for pitch, timing and effects. Playback works offline. Stage directions, variable counters and reward text stay on screen.

To replace a take, find its key in [src/voices.json](src/voices.json) and replace the value with the Base64 bytes of a mono MP3, without a data URL prefix. Rebuild the game after editing. Keep the key identical to the speaker code, one space and the line, including punctuation. A missing clip leaves the subtitle in place.

| Code | Character |
| --- | --- |
| A, E, P, B | Alex, Emma, Pip, Bram |
| G, S | The Gardener, The Silence |
| 0, 1, 2, 3 | Mira, Ivo, Dot, Rowan |
| 4, 5, 6, 8 | Orin, Nila, Vale, Jun |

## Build

From the src directory, use Node.js 22 or 24 and npm.

```sh
npm ci --legacy-peer-deps
npm run build
```

The build writes one HTML file in the parent folder. The browser needs no npm installation. The fallback for unavailable WebGL 2 is the earlier Sky Garden Play file, which lacks the cinematic and linked story mode.

## Project guide

The editable game files live in [src](src/).

- sky.js contains the adapted Sky Garden environment, character rigs, props and effects. The short variable names in the inherited scene come from the supplied bundled HTML.
- park.js builds the waterfront, city, water, lighting, portal, actor gestures and camera shots. The timed lines are in play.js.
- montage.js runs the five playable memories of the prologue as DOM mini-games over the park scene.
- fall.js builds the skydive scene: keepsakes, furniture, landing rings, the hand-hold link and the rising island.
- play.js handles the garden, Rapier capsule physics, partner navigation, camera, input, UI and transition. It shares the scene variables from sky.js through build.mjs.
- music.js synthesizes the score and cues using Web Audio. The dialogue is subtitled.
- apartment.js builds the first apartment memory and the return home. It draws the parquet, rug, skyline, framed art and wall coverings at room entry. The builder inserts it into world.html so it shares the existing renderer. The camera checks room boundaries and furniture for each viewport. Move the mouse to explore, use the wheel to zoom and press N to reset the view.
- world.html is the open-world game: eight chapters, their puzzles, chases, action missions, pets, saves and endings (see Architecture). The builder embeds it as text and the prologue fills two launch placeholders at the gate. Run the combined HTML, not this template.
- legacy.html is the original Sky Garden Play supplied with the project. template.html is the new interface.

## Architecture

LoveVerse ships as one HTML file that runs from disk in any browser with WebGL 2. Inside it are two programs that hand over to each other: the cinematic prologue and the open-world game.

```mermaid
flowchart LR
  subgraph Build["npm run build (build.mjs, esbuild)"]
    SJ[sky.js + play.js<br/>park.js · montage.js · fall.js<br/>music.js · state.js] --> B[bundle]
    W[world.html] --> E[embedded as text]
    A[apartment.js] -->|inserted at /*APARTMENT_SCENE*/| E
    T[template.html] --> OUT
    B --> OUT
    E --> OUT
    L[legacy.html] -->|fallback without WebGL 2| OUT
  end
  OUT[LoveVerse-Skyfall.html]
```

**1. The prologue** (`sky.js`, `play.js` and friends, Three.js with Rapier physics): the playable montage of five memories, the park argument, the fall through the portal and the first Sky Garden. When it ends, it starts the open world from the embedded `world.html`, filling in two launch values (solo or co-op, and sound).

**2. The open-world game** (`world.html`, Three.js r160, one semi-minified script). Its main systems:

| System | What it does | Where to look |
| --- | --- | --- |
| Story data | Per-chapter arrays indexed by chapter − 1: titles `Si`, powers `Mu`, chase names `Su`, stars `nc`, scenes `Wp`, keepsakes `na`, discoveries `ia`, objectives `Av`, endings `co` | near the top of the script |
| Puzzles | Six builders (`En` sequence, `jr` path, `_i` dials, `Tn` special, `Qa` timing, `$a` maze), each checked for solvability | the chapter puzzle blocks after each `Vi++` |
| Open world | Nine regions with Starfall at the centre, each with a guide, landmarks, discoveries and interact spots (`po()`), which the `Au` switch turns into actions | region centres in `ct` |
| Chases | The lane-runner set piece after each star scene; obstacles change per chapter | the `w === n` blocks in the ride builder |
| Arcade (ids 0–22) | Turn and timing games played on the pad buttons | `vp` state, `bp` input, `Hb` board, `Mp` panel |
| Action missions (ids 23–35) | Real-time two-player games on a canvas: `rtInit`, `rtStep`, `rtAI` (partner or rival in solo), `rtDraw` | the block starting “Real-time missions” |
| Rewards | Mission records, Pip's slate, pets (`RT_PETS`, `RT_UNLOCK`), gold stars and keepsake flags, all written to the save | `ou()` |
| Saves | Three local slots plus a backup; imported backups go through a strict validator | `Xn`, `jl`, `Lu` |
| Endings | The battle page, the Stay / Let go bridge, the endings and the Eternal Garden epilogue | `case "silence"`, `case "decision"`, `kv()` |

Input reaches every system through one table: keyboard bindings, touch pads and up to two gamepads (polled each frame) are merged per player, and in single player the second player is driven by the game.

The redesign that takes this architecture toward a Game of the Year 2027 contender, measured against what recent winners did, is in [docs/REDESIGN.md](docs/REDESIGN.md).

## Tests

Install Python Playwright and Chromium, then run the included replay from the source directory.

```sh
python -m pip install playwright
python -m playwright install chromium
python playtest.py
python voice_test.py
python online_test.py
godot --headless --script camera_check.gd
```

The Playwright replay drives the keyboard and mouse with a controlled animation clock, checks objectives and saves, and captures frames in captures/. Set CHROMIUM to an alternate browser executable. FAST=1 suppresses WebGL draw calls between captures on slow software renderers. The camera check independently compares orbit and movement vectors with a Godot 4 spring arm. Godot is optional for development and does not run in the HTML.

## Components and references

- Three.js and RoundedBoxGeometry (MIT), Rapier 3D compatibility package (Apache 2.0), and Ecctrl (MIT). The game uses Ecctrl's direction interpolation and state resolver, with its movement impulse approach adapted for the flat garden. state.js contains the resolver from Ecctrl 2.0.2. The combined HTML carries licensing notices. Existing assets and game code retain their original notices.
- [Godot Third Person Controller](https://github.com/Jeh3no/Godot-Third-Person-Controller) informed the orbit, input capture and zoom controls.
- [GameDev Agent Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/main/skills/web-engines/web-game-playtest) informed browser replay coverage.

The test covers the opening, the apartment at different camera angles, all four assisted apartment puzzles and the first ride through entry into Chapter 2, with separate checks of local split view, touch layouts, pointer capture and respawning. No full campaign completion, online session, physical phone test or hardware frame rate target is implied.

## Memory and graphics in Skyfall 1.4

The game releases the park, fall, garden and open-world rendering resources as you leave them. It keeps the characters and textures needed for the next scene. The open world uses indexed scenery, compact colors and water tiles that the camera can skip.

Automatic resolution limits the 3D view to about 2.1 million pixels. On browsers reporting 4 GB of device memory or less, the automatic limit is 960,000 pixels and antialiasing is off. Text and menus keep their normal display resolution. On a slower computer, open Settings in the world and choose 55% render resolution and a 30 FPS limit.

To check for retained memory, run the following from the src directory with Playwright and Chromium installed.

```sh
PROFILE_MEMORY=1 FAST=1 python playtest.py
```

This records Chromium's JavaScript heap and backing storage after garbage collection, then repeats Save & exit and Continue five times in Chapter 2. These measurements exclude some browser and GPU allocations. FAST mode renders the checkpoints and skips intermediate draw calls, so it cannot measure real-time frame rates.
