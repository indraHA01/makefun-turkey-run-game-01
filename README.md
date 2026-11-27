# Gobble Dash — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/indraHA01/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/indraHA01/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving morning. The farmer is coming with the carving knife, and one
turkey — you — is not planning to be dinner. Outrun him 1500 metres through
three stages — the farmyard, the barn, and the kitchen — and live to gobble
another day. An original game entered in make.fun's
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) bounty.

## How to play

Serve the game with no build step and open it in a desktop browser:

```sh
node serve.ts
# game/ is on http://localhost:8080
```

- **← → / A D** — steer the turkey
- **Space / ↑ / W** — jump (fences, knives, oven jets)
- **↓ / S** — slide under low branches, or duck into a haystack to hide
- **Shift** — dash (costs stamina, buys distance from the farmer)
- **P** — pause · **M** — sound on/off · **click** works too

## The chase

The farmer never stops. Every stumble — a fence, a thrown carving knife, a
roaring oven jet — lets him gain on you; every corn cob, golden feather and
well-timed dash pushes him back. Hide in a haystack and he loses your scent
entirely. If he catches you, you lose a life; three lives and it's dinner time.
Reach 1500 m, past the kitchen door, and you escape.

- **Score** from distance, corn (+10) and rare golden feathers (+50)
- **HUD** shows score, distance, stage, lives, the farmer's closing gap and dash stamina
- **Stages** grow harder: farmyard → barn → kitchen (oven flame jets, faster knives)
- **Sound** is all synthesised in code (WebAudio) — gobbles, dings, thuds, jingles

## Structure

All art is drawn in code on one canvas; no image or audio files, no network
requests. The source is split by job, one file each:

| File | Job |
| --- | --- |
| `game/src/config.js` | Tuning numbers, stages, palette |
| `game/src/random.js` | Seeded random (deterministic runs) |
| `game/src/audio.js` | Synthesised sound effects and music |
| `game/src/input.js` | Keyboard + mouse |
| `game/src/player.js` | The turkey: run, jump, slide, dash, hide |
| `game/src/farmer.js` | The farmer: the chase and the catch |
| `game/src/obstacles.js` | Fences, bales, knives, oven jets, corn, haystacks |
| `game/src/world.js` | Rules: distance, score, lives, stages, endings |
| `game/src/render.js` | All drawing: farm, barn, kitchen, HUD, screens |
| `game/src/shots.js` | Staged screenshot scenes + autopilot |
| `game/src/main.js` | Boot, fixed-step loop, screen flow |

`main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output`
and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`.

<sub>Entered on [make.fun](https://make.fun/?ref=4g7x1phq&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
