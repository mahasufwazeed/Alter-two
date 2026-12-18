# LoveVerse: eight chapters, one hour each

This is the plan for growing LoveVerse from about three hours to **eight hours or more**: eight chapters, each at
least one hour for a first-time pair. It builds on the story in design doc v2 and on
[REDESIGN.md](REDESIGN.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

Contents:

- **Rules for every chapter:** pacing, the play-once rule, the AAA quality bar, and what makes it addictive.
- **Chapters 1 to 8:** each has a minute-by-minute beat sheet, its mechanic arc, its mini-games and its replay hooks.
- **Production:** what it takes to build, how the hour is measured, and the order to build it in.

---

## 1. Rules for every chapter

### 1.1 The hour, and how it's measured

- **The target:** at least 60 minutes for a first-time pair on Hard, counted from the chapter title card to
  the fragment scene. Skipped scenes and menus don't count.
- **No padding:** no backtracking for its own sake, no slower walking, and no longer timers just to add
  minutes. Every minute has to be play, story or discovery.
- **How it's checked:**
  - Every chapter already logs its own active play time in the save (`stats.chapters[c]`, in seconds). The pause menu shows it as "Chapter N · X of 60 min", and Pause → Playtime downloads the timing log.
  - A playtest report averages it across real pairs.
  - A chapter under 55 minutes for the average pair goes back for more content.
  - A chapter over 80 minutes for the average pair gets trimmed.
- **The fast path:** a speedrun or replay of a chapter may take 25 to 35 minutes. That's fine. The hour is
  for a first play.

### 1.2 The shape of an hour

Every chapter uses the same five-act rhythm, so the pacing feels like a crafted level rather than a menu
of games:

| Act | Minutes | What happens |
|---|---|---|
| **Arrive** | 0 – 8 | A cinematic arrival, a new place, and a reason to be here. The chapter's signature mechanic appears once, safely. |
| **Learn** | 8 – 22 | Three short traversal rooms teach the mechanic: teach it, test it, then twist it. There's one mini-game here and the first collectibles. |
| **Wander** | 22 – 38 | An open area with three to five side moments: a character quest, a hidden memory, a pet, and one or two mini-games chosen by the players. |
| **Escalate** | 38 – 52 | The set piece: a chase, a boss or a storm. The mechanic is now used under pressure, in a way the players haven't seen. |
| **Resolve** | 52 – 65 | A quiet scene. The players trigger the line that grows the fragment. There's a short epilogue walk with one last surprise. |

### 1.3 Play once, never repeat

- **One mechanic, one game:** every mini-game has a mechanic no other mini-game uses. A registry in code
  (`MECHANIC[id]`) names each game's mechanic, and a test fails if two games share one.
- **One play per journey:**
  - A versus game locks once it's finished.
  - A together game locks once it's won.
  - The menu shows locked games as "✓ Played".
  - A new journey resets the locks.
- **The signature mechanic never repeats either:** Chapter 5's rewind is never reused as a puzzle in a
  later chapter. It comes back once, in the Chapter 8 finale, as a callback.
- **Replay value comes from new journeys,** with different choices, routes, collectibles and endings,
  not from replaying a menu.

### 1.3.1 Story puzzles: no repeats either

The 39 story puzzles were built from six puzzle types, re-skinned per chapter: sequence 13, dials 9, path
tiles 5, timing band 4, mirror 3 and water jugs 2. Each type keeps its first appearance. Every repeat
becomes a real-time co-op game with its own mechanic (`STORY_RT` in world.html maps a step's title to its
game). Online play keeps the original puzzle until real-time missions work online. In solo play, pressing X in a story mission turns on Assist: the companion plays both sides, so nobody is stuck behind a game they can't beat. The playtest uses Assist to clear The Impossible Reflection.

| Status | Story steps |
|---|---|
| Rebuilt (30) | The Impossible Reflection (strike the mirrored pose on each difference), The Windmill (wind and sail pitch), The Stone Tortoise (bind legs, mend plates, dodge stomps), The Stolen Song (catch note lanterns in order), The Paper Bridge (lay planks, harden without burning), The Lantern Stalls (fold, light with a dwindling flame, shoo moths), The Lantern-Boat Race (steer by your partner's beam), The Paper Dragon (rooftop chase with cranes), The Whispering Trees (thread the whisper between you through word-leaves), The Shadow Theatre (lantern and puppet cast a matching shadow), The Sleeping Giant (tiptoe, cup fireflies, freeze when its eye opens), The Hollow Stag (switch the light's path up the antlers, squash beetles), The Broken Highway (mend, brace and freeze time ahead of the taxi), The Time Elevator (drive a gliding lift, open the doors level), The Forgotten Café (carry one tray between you, tilt slides the cups), The Clock Tower (two heavy hands meet on the lit hour), The Timekeeper (hop its sweeping hand, ring two bells in sync), The Broken Sailboat (patch leaks and bail on a rocking hull), The Storm Navigator (turn into each wave, reef for the giants), Underwater Temple (dive on an air hose your partner pumps), The Two Lighthouses (two beams guide boats home through fog), The Deep Guardian (nudge rising bubbles past urchins to the locks), The Two Versions (each of you steers the other), The Unsent Letters (one of you moves the pen across, the other up and down), The Rotating Apartment (turn the flat, gravity follows, grip to hold), The Broken Promise (follow your keepsake through the shuffle), The Silence (pulse to see in the dark; the Silence hunts the pulse), The Constellation (launch comets, bend them with a gravity well), The Last Bridge (lay fading light tiles under your partner's feet), The Final Melody (a two-lane rhythm duet with shared notes) |

### 1.4 The AAA quality bar

"AAA" here means the *quality of the experience*: polish, feel, pacing, story and surprise. LoveVerse is a
single HTML file in a browser, so it doesn't mean a 300-person studio's art budget. The bar:

- **Feel:**
  - Every action has a sound, a visual reaction and, with a controller, rumble.
  - Missions have a countdown, a hit-stop and streak pitch. This is done (Phase 1).
- **Presentation:**
  - Each chapter has its own colour script and music theme.
  - Its own ambient sound.
  - At least two camera-directed cutscenes.
- **Voice:**
  - Today there are no spoken voices; scenes are subtitles (system voices were removed).
  - For a release, real voice actors record the key lines (ARCHITECTURE.md, voices step 3).
- **Surprise:** every chapter has at least one moment that breaks its own rules, such as a mechanic that
  turns upside down, a fake ending or a fourth wall.
- **No dead time:** loading is under one second, retries are instant, and every scene can be skipped.
- **Accessibility:** difficulty levels, reduced motion, high contrast, subtitles, remappable controls,
  and play with one controller or one keyboard.

Things a small team can't make alone, which need outside people for a release:

- an original orchestral score
- professional voice acting
- hand-painted key art
- a localisation pass

### 1.5 What makes it addictive, without tricks

- **Short loops inside long ones:** a mini-game is 1 to 3 minutes, an area is 15, a chapter is 60 and the
  journey is 8 hours. There's always a goal a minute away.
- **Mastery:** three difficulty levels, a gold star for a Very hard clear, and per-game best scores.
- **Collection:**
  - 12 hidden memories per chapter (96 in all)
  - one pet per chapter
  - Pip's journal pages
  - each completed memory shelf unlocks a cosmetic for the couple
- **Rivalry with love:** a running "who's winning the relationship" tally across every versus game.
  Pip announces it in the epilogue.
- **Story pull:** every chapter ends on a question that the next one answers.
- **What it never does:** no timers that punish players for leaving, no loot boxes, no daily-login pressure,
  and nothing to buy.

### 1.6 Hours per chapter at a glance

| # | Chapter | Emotion | Signature mechanic | Today | Target |
|---|---|---|---|---|---|
| 1 | The Forgotten Promise | Distance | Heart Tether | ~15 min | 60 min |
| 2 | The Sky Garden | Wonder | Gliding, gravity islands | ~20 min | 60 min |
| 3 | The Lantern Festival | Joy | Paper and light | ~25 min | 65 min |
| 4 | Forest of Whispers | Trust | Split paths, shared clues | ~25 min | 65 min |
| 5 | City of Lost Time | Regret | Rewind and accelerate | ~25 min | 65 min |
| 6 | Ocean Between Us | Sacrifice | The two-person ship | ~25 min | 65 min |
| 7 | Palace of Broken Memories | Loss | Mirror perspectives | ~25 min | 65 min |
| 8 | The Heart Constellation | Honesty | Everything, final boss | ~20 min | 60 min |
| | **Total** | | | **~3 h** | **~8.5 h** |

---

## 2. The chapters

Each chapter lists:

- its beats, with minutes
- its mechanic arc (teach → test → twist → master)
- its mini-games, each with a unique mechanic and played once
- its collectibles and the cliffhanger that ends it

"Existing" means the game is built today. "New" means it still has to be built.

### Chapter 1 · The Forgotten Promise: Distance (60 min)

*Two islands, one thread. The players learn that the tether is the whole game.*

| Min | Beat |
|---|---|
| 0 – 6 | Wake on separate islands. The camera pulls back to show the gap between them. The first tether flicker. |
| 6 – 14 | **Teach:** Alex stomps a platform up, then Emma grows a vine across it. **Test:** the vine needs the platform at the right height. **Twist:** a platform that sinks unless Alex stays on it. |
| 14 – 20 | The flat, rebuilt from memory. Mira's games and the cushion catch. |
| 20 – 34 | **Wander:** three islands that can be visited in any order. One holds Pip's first appearance, one holds a hidden memory shelf, and one holds the first pet. |
| 34 – 46 | **Set piece, the drift:** the islands drift apart mid-crossing. One partner swings on the stretched tether while the other anchors. The colour drains as the tether frays. |
| 46 – 54 | The floating promise stones: half-erased words that can't be read yet. **Built** as Bram's first-meeting scene (14 lines) the first time a journey visits Mira. |
| 54 – 60 | Pip: "Congratulations! You're both alive." **Cliffhanger:** a voice in the static says Emma's name in Alex's voice. |

**Mini-games:**
- **Cushion catch:** colour-matched catching. Existing.
- **Breakfast rush:** route racing between stations. Remade.
- **Cushion fort:** stacking with overhang trimming. Remade.
- **Tether swing:** built. One player slides the tether along a rail, the other pumps the swing and lets go to land on
  a drifting island; then they swap. In Mira's games.

**Collectibles:** 12 memories, the first pet, and Pip's journal page 1.

### Chapter 2 · The Sky Garden: Wonder (60 min)

*The hub opens up. Gravity stops being a rule.*

| Min | Beat |
|---|---|
| 0 – 8 | The first glide, a long, unbroken flight down into the garden. Meeting the Gardener. |
| 8 – 22 | **Teach:** gliding on petal wings. **Test:** thermals. **Twist:** a gravity island where "down" is sideways, so each player sees the other upside down. |
| 22 – 40 | **Wander:** Ivo's meadow. Ivo's ride, the kite tightrope and the petal race. Flower trampolines, a memory hidden on the underside of an island. |
| 40 – 52 | **Boss, the Garden Guardian:** a stone whale. One player glides to its weak points while the other holds it with vines. In phase two, gravity flips mid-fight. |
| 52 – 60 | **Fragment of Wonder:** the pair stop and watch the freed whale swim through the clouds. The game waits; nothing happens until both players put the controller down for ten seconds. |

**Mini-games:**
- **Ivo's ride:** agreement steering. Existing.
- **Kite tightrope:** balance against gusts. Remade.
- **Petal race:** two-lane slalom. Remade.
- **Pip's brass wing:** repair. Existing.
- **Petal tag:** keep-away. Existing.
- **Gravity golf:** new. Each player putts a seed across islands whose gravity points different ways.
  Fewest strokes wins.

**Cliffhanger:** the Gardener says there are seven fragments, but the constellation map shows eight empty stars.

### Chapter 3 · The Lantern Festival: Joy (65 min)

*Their first date, rebuilt out of paper. The happiest chapter, and the one with the most play.*

| Min | Beat |
|---|---|
| 0 – 8 | Night falls on a paper town. Lanterns rise. The music is the song from their first date. |
| 8 – 24 | **Teach:** Emma folds paper into a bridge. **Test:** Alex's lantern hardens it into solid ground. **Twist:** a lantern too close burns the paper away, so a path is built and destroyed in rhythm. |
| 24 – 42 | **Wander, the festival stalls:** six stalls, three of them mini-games. Dot's lantern lift. A paper-crane delivery quest across the rooftops. |
| 42 – 54 | **Set piece:** the Silence steals the music. The paper dragon chases them across the rooftops, and each roof they cross is folded live by Emma. |
| 54 – 65 | **Fragment of Joy:** they watch their younger selves make the promise and laugh at how nervous they looked. The promise stones from Chapter 1 can finally be read. |

**Mini-games:**
- **Lantern lift:** heat and steer. Existing.
- **The golden claw:** a two-axis claw that drops on a joint press. Remade.
- **Balloon pop:** colour call-out. Existing.
- **Shadow puppets:** new. One player makes hand shapes, the other guesses the animal from its shadow.
  The trick is that only the guesser sees the shadow.
- **Lantern-boat race:** new. Racing down the river. Each boat is steered by blowing (holding) on its sail,
  and too much blowing tips it over.

**Cliffhanger:** the last lantern goes out on its own. "No silences," younger Emma says, and the Silence laughs.

### Chapter 4 · Forest of Whispers: Trust (65 min)

*Cut apart. Each of you can see only what the other needs.*

| Min | Beat |
|---|---|
| 0 – 6 | The tether is cut. The screen splits and the music splits into two halves of one song. |
| 6 – 24 | **Teach:** Alex sees symbols that only Emma's doors need. **Test:** they describe them out loud. **Twist:** a symbol that means the opposite on the other side. |
| 24 – 40 | **Wander:** Rowan's grove. The firefly jar, the echo duel and the wait. Trees replay old conversations, and each player hears the other side. |
| 40 – 52 | **Set piece:** stealth past shadow creatures, then a chase. The paths change whenever no one is looking at them. It ends when they find each other and retie the tether by hand. |
| 52 – 65 | **Fragment of Trust:** Emma lets Alex read the residency letter. Six weeks of silence, said in one scene. |

**Mini-games:**
- **The firefly jar:** herding with a push field. Remade.
- **The echo duel:** ricochet aiming. Remade.
- **The wait:** stillness. Existing.
- **Shadow siege:** defence. Existing.
- **Whisper relay:** new. One player hears a sequence of whispered directions, the other walks it blind.
  Halfway through they swap.

**Cliffhanger:** every clock in the forest stops at 7:42.

### Chapter 5 · City of Lost Time: Regret (65 min)

*A city frozen at the minute Alex should have arrived.*

| Min | Beat |
|---|---|
| 0 – 8 | The city at 7:42 pm. A train is stopped mid-air. |
| 8 – 24 | **Teach:** Alex rewinds a broken bridge. **Test:** Emma accelerates a slow lift. **Twist:** one object needs both at once, rewound in one part and aged in another. |
| 24 – 40 | **Wander:** Orin's clockworks. The clock-hand trams and the gear whack. A time-loop street that changes on each pass, with a hidden memory in each loop. |
| 40 – 54 | **Boss, the Clock Guardian:** it traps them in a loop of the gallery night. Replaying it never works; they win by changing what happens. |
| 54 – 65 | **Fragment of Second Chances:** Alex stops trying to rewind the gallery clock. "You need to do things differently now." |

**Mini-games:**
- **Clock-hand trams:** speed sync. Existing.
- **Gear whack:** grid whack. Existing.
- **Musical chairs:** music-stop scramble. Remade.
- **Echo trails:** new. Each player's last 5 seconds replay as a ghost that the other must use as a
  platform.

**Cliffhanger:** the sea is rising beyond the city walls.

### Chapter 6 · Ocean Between Us: Sacrifice (65 min)

*One ship, two jobs, and a choice the Silence built.*

| Min | Beat |
|---|---|
| 0 – 8 | Setting sail at dusk. Glowing sea creatures. Nila the dolphin guide. |
| 8 – 24 | **Teach:** one player steers while the other works the sails. **Test:** the lantern shows the way through dark water. **Twist:** a reef that can only be passed with sails down and the lantern dark, steering by sound. |
| 24 – 42 | **Wander:** islands and the bay. The paper boat, shell skimming, fishing and the dolphin leap. A temple dive with a shared air bubble that only holds if they stay close. |
| 42 – 54 | **Set piece, the storm:** a crystal like a Heart Fragment drifts away on one side as Emma goes overboard on the other. The player, as Alex, chooses. |
| 54 – 65 | **Fragment of Commitment:** it forms in Alex's hand as he pulls her onto the deck. "I wasn't going to lose you." |

**Mini-games:**
- **The paper boat:** bubble float. Existing.
- **Shell skimming:** power and timing. Existing.
- **Fishing:** line tension. Remade.
- **Dolphin leap:** dive and buoyancy. Remade.
- **Reef race:** fin alternation. Existing.
- **Shell pairs:** memory. Existing.

**Cliffhanger:** the storm clears, and a palace of mirrors rises out of the water.

### Chapter 7 · Palace of Broken Memories: Loss (65 min)

*Every mirror shows the other side. And Pip pays for the way out.*

| Min | Beat |
|---|---|
| 0 – 8 | The palace and Vale's empty armour. The Silence speaks in both their voices. |
| 8 – 24 | **Teach:** turning a mirror shows the other person's memory. **Test:** that memory's path becomes real. **Twist:** two mirrors face each other, so both memories have to be true at once. |
| 24 – 40 | **Wander:** Vale's court. The swap walk, the portrait duel and the wraith duet. A photograph gallery from their whole relationship (12 memories). |
| 40 – 54 | **Set piece:** the palace collapses. Pip spends all his light to hold up the ceiling. The escape is played in silence. |
| 54 – 65 | **Fragment of Forgiveness:** each of them apologises for their own part, without being asked. The world goes completely silent for the first time. |

**Mini-games:**
- **The swap walk:** swapped controls. Existing.
- **The portrait duel:** pixel copying. Existing.
- **Wraith duet:** two-step breaking. Existing.
- **Mirror billiards:** new. Bounce a beam of light off mirrors that each player rotates. It scores only when it passes through both players' targets.

**Cliffhanger:** Pip's light is gone. The last star is overhead.

### Chapter 8 · The Heart Constellation: Honesty (60 min)

*Everything you learned, and then nothing works except talking.*

| Min | Beat |
|---|---|
| 0 – 10 | The climb into the sky through fragments of every earlier world. Each one brings back its mechanic for one final callback room. |
| 10 – 22 | **Fear:** collapsing platforms. The tether is the only safe ground. |
| 22 – 36 | **Anger:** combine vines, lantern, rewind, accelerate and mirrors to destroy corrupted memories. |
| 36 – 46 | **Silence:** attacks pass straight through. The only thing left to do is walk to each other and speak: the residency, and "I'm not enough". |
| 46 – 54 | **Fragment of Honesty.** The constellation lights up. |
| 54 – 60 | Epilogue: the first laugh (Pip is reborn and doesn't remember them), the relationship tally, and the endings. |

**Mini-games:**
- **The Heart Constellation:** a three-phase boss. Existing.
- **First laugh:** alternating volleys. Existing.

**Replay:** a new journey keeps the memories and cosmetics but resets every play-once lock, with
different choices and a different ending.

---

## 3. Production

### 3.1 What it takes

| Work | Amount |
|---|---|
| New traversal rooms | about 8 per chapter, about 64 in all |
| New mini-games | 7, of which 1 is built (tether swing; still to build: gravity golf, shadow puppets, lantern-boat race, whisper relay, echo trails, mirror billiards) |
| Bosses and set pieces | 8, of which 3 exist |
| Cutscenes | 16, camera-directed |
| Hidden memories | 96 |
| Pets | 8, all built |
| Music | 8 chapter themes plus stems |
| Voice lines | about 1,200 |

Building this in a single 17,000-line HTML file isn't sustainable. ARCHITECTURE.md's Phase 5 (modules,
one folder per chapter) should come **before** Chapter 3's rebuild.

### 3.2 Build order

1. **Measure:** the per-chapter timer already exists. Still to add: the `MECHANIC` registry test, which stops any
   two games sharing a mechanic.
2. **Chapter 1 to an hour,** to prove the five-act template on the shortest chapter.
3. **Split the code into modules** (ARCHITECTURE.md Phase 5).
4. **Chapters 2 to 8,** one at a time, each followed by a timed two-player playtest before moving on.
5. **Production polish:** real voices, the score and key art.

### 3.3 Honest limits

- **A one-hour chapter is a target, not a promise.** Only a stopwatch and real players can confirm it.
- **Awards come from players, not plans.** This architecture aims for that quality bar; it can't guarantee
  the outcome.
