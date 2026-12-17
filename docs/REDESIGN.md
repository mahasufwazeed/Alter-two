# LoveVerse redesign: aiming at Game of the Year 2027

No one can promise an award. This plan instead measures LoveVerse against what
the closest winner did. *It Takes Two* (Game of the Year 2021) is a co-op game
about a couple, the same genre and theme as LoveVerse. It won on four things:

1. **Constant mechanical surprise.** Every chapter hands both players new
   abilities, and the toys change before they get old.
2. **Feel.** Every jump, hit and catch answers with sound, rumble, camera and
   animation.
3. **Co-op that needs both people.** The puzzles can't be solved by one player
   dragging the other along.
4. **An emotional arc the mechanics carry.** The play itself tells the story
   of the relationship.

## Where LoveVerse stands (December 2026)

| Pillar | Now | Gap to the bar |
| --- | --- | --- |
| Surprise | 8 chapters, each with its own powers, puzzles, chase and 1–3 action missions (35 games in all) | The missions are 2D games inside a panel; the 3D world rarely changes how you move |
| Feel | Chases and the open world have animation and music | **Missions are silent, nothing rumbles, hits have no impact, rounds start cold** |
| Co-op | Asymmetric missions (boat and bubbles, restore and reflect, the tether battle) | Board puzzles are turn-based menus, not shared physical play |
| Story | v2 script in all eight chapters, two endings plus the Eternal Garden, choices that carry forward | Scenes are subtitles over a still camera |
| Reach | Runs in any browser, solo or local co-op, keyboard, touch or two gamepads, three difficulties | One 1.1 MB minified file; hard to grow safely |

## Architecture

`src/world.html` holds everything in one semi-minified script. That was right
for shipping one file, and it is now the main brake on quality: names collide,
and every change needs a careful text edit. The redesign keeps the single-file
build (players love opening one file) but changes how the source is organised.

1. **Split the source into modules** under `src/game/`: `engine` (render loop,
   input, audio), `world` (terrain, regions, open world), `story` (chapter data:
   scenes, keepsakes, puzzles, endings as plain data files), `missions` (one
   file per action mission, sharing the `rt` engine) and `ui`. esbuild already
   bundles; it would bundle these into the same single HTML.
2. **Data-driven chapters.** Each chapter is one data file: guide, powers,
   puzzles, chase obstacles, missions, pet, star. Adding or tuning a chapter
   stops touching engine code.
3. **One feedback bus.** Games and the world raise named events (`hit`, `score`,
   `combo`, `win`, `fail`); one place turns each event into sound, rumble,
   camera shake, hit-stop and particles. Feel becomes consistent and tunable in
   one table. **Phase 1 builds this for the missions.**
4. **In-world missions.** Move the best action missions from the 2D panel into
   the 3D world, played by the real characters with the real camera (the
   paper boat on the actual bay, the tether battle on Starfall's platforms).
5. **Automated play.** Keep the AI-pair simulations for every mission and the
   end-to-end playtest; add a smoke test per chapter so redesign work can't
   silently break the story.

## Roadmap

**Phase 1: Feel (built now).** For all 13 action missions:
- a sound for every event: scoring rises in pitch with a streak, damage thuds,
  misses buzz softly, wins and losses get a short sting
- controller rumble on hits, scores and finishes, separately for each player's
  pad
- hit-stop: the action freezes for a beat when someone is hurt
- a 3-2-1 countdown before every round, so both players start ready

**Phase 2: Shared puzzles.** Rebuild the turn-based board puzzles as physical
co-op rooms in the world: both players stand on plates, carry pieces and use
their powers together, keeping each puzzle's solution logic.

**Phase 3: In-world missions.** Move one flagship mission per chapter into 3D
(see Architecture 4). Keep the 2D versions in Pip's arcade.

**Phase 4: Cinematic scenes.** Camera moves, character poses and music cues
for each chapter's star scene and the endings; optional voice lines.

**Phase 5: Production polish.** Module split (Architecture 1–2), performance
budget on low-end laptops, full accessibility pass (remapping, colour-blind
palettes, hold-to-press options, subtitles everywhere), a localisation table,
and a real two-player test with controllers for every difficulty.

**Phase 6: Launch.** Trailer captures from the playtest camera, a press kit,
itch.io and Steam (via a desktop wrapper) pages, and a demo of Chapters 1–3.

## What only people can do

Award juries weigh how a game feels to play, and only players can judge that.
Before each phase ships: two people, two controllers, every difficulty, notes
on where it dragged and where it delighted.
