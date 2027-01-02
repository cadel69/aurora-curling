# Bend the Ice: Last Stone Curling

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
![rank](https://make.fun/badge/best-curling-game-20261228-2125/cadel69/aurora-curling/rank.svg)
![reward](https://make.fun/badge/best-curling-game-20261228-2125/cadel69/aurora-curling/reward.svg)

Three all, last end, last stone, and you have the hammer. Left alone, your stone curls into the guard. Sweep, and the line bends past it onto the button.

A curling game for desktop browsers, made for [make.fun](https://make.fun). It is plain HTML, CSS and JavaScript with no build step, no libraries and no network access.

## How to play

Open `game/index.html` in Edge or Chrome.

1. **Aim.** Drag on the ice to set the target. Pick the curl and the weight in the side panel.
2. **Read the two lines.** Pale dots are the throw with no sweep. Solid mint is the same throw swept all the way. Both come from the game's own physics, and a faded stone marks where each one stops.
3. **Throw and sweep.** Press Throw, or Space, and keep it held to sweep. Swept ice has 36% less curl and 17% less friction, so the stone runs straighter and further. Brush for only part of the run to stop somewhere between the two lines.
4. **Score.** The team closest to the pin scores one point for each stone closer than the nearest rival. Every delivery is graded S, A, B or C with a one-line reason.

There are three Last Stone challenges, a three-end match against the AI, and a local match for two.

## Controls

| Input | Action |
| --- | --- |
| Drag, or arrow keys | Move the target. Arrows move it 1 cm, Shift and arrows 10 cm |
| Q / W / E | Curl left, straight or right |
| + / − or the slider | More or less weight |
| Space, or press Throw | Deliver. Keep holding to sweep |
| Enter | Deliver without sweeping, or continue |
| C | Ice camera |
| M | Measure from the pin |
| R | Replay the last delivery at half speed |
| Esc | Pause and choose a game |
| ? | Help |

[PLAY.md](PLAY.md) has the full rules, the keyboard details and the screenshot scenes.

## Source

Each file in `game/` does one job.

| File | Job |
| --- | --- |
| `physics.js` | Stone travel, contact and the forecast |
| `bend.js` | What the brush did to the line and the reach |
| `scoring.js` | Who counts, and the end of an end |
| `grade.js` | The S, A, B or C and its reason |
| `skip.js` | The AI's shot choice |
| `match.js` | Turns, ends, challenges and replay frames |
| `sheet.js` | The ice, the stones and the measure |
| `lines.js` | The no-sweep and swept lines |
| `sweep.js` | The brush trail and the sweepers |
| `iceCam.js` | The low camera and the aurora |
| `sparks.js` | Impact ring, slow motion and sparkles |
| `chip.js` | The forecast chip |
| `recap.js` | The grade banner and the recap |
| `play.js` | Input, panels and the main loop |
| `stage.js` | The four screenshot scenes |

`node main.ts` checks the package and writes it, with its dossier, to `/output` or to `MAKEFUN_OUTPUT_DIR`.
