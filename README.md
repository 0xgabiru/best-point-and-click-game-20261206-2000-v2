# The Keeper's Last Light II

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/0xgabiru/best-point-and-click-game-20261206-2000-v2/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/0xgabiru/best-point-and-click-game-20261206-2000-v2/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete point and click game in one lighthouse room at dusk. Bram the
keeper has three dark nights behind him and one last ship to guide home.
Light the lamp, read the wall code, turn the wick true, and open the iron
door to the stairs.

## How to play

- Click the **Oil Can** on the workbench to take it, then click the
  **Oil Lamp** to pour the oil in and light it.
- The lit lamp reveals a code on the wall. Click the lamp again to open the
  **wick dial** and turn it to the wall's number.
- Bram hands you the **Brass Key**. Select it in your pack and click the
  **Iron Door** to open the stairs, then click the door once more to climb.
- Hotspots always show a glowing ring and a label. Click Bram to talk to
  him — he remembers what you have done. `M` mutes the sound, `R` restarts.

## Run it

Serve `game/` with any static server and open `game/index.html`, or run
`node game/serve.ts` and open http://localhost:8080. No network requests,
no build step. Screenshots in `screenshots/` are real renders of this
game's own code, taken with `node shots-driver.mjs` (headless Chrome).

## Files

- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.
- `game/src/world.js` — game state, hotspots and the puzzle rules.
- `game/src/render.js` — the painted room: wall, window, lamp, door, Bram.
- `game/src/light.js` — lamp glow, hotspot rings and the ending beam.
- `game/src/dial.js` — the wick dial puzzle.
- `game/src/dialogue.js` — Bram's lines, chosen from the progress.
- `game/src/inventory.js` — the pack strip with its two objects.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — WebAudio synth sounds, no audio files.
- `game/src/shots.js` — deterministic staging for the four screenshots.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.

Built for the [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000)
bounty on [make.fun](https://make.fun/).
