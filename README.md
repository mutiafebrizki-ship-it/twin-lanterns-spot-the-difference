# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mutiafebrizki-ship-it/twin-lanterns-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mutiafebrizki-ship-it/twin-lanterns-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two pictures of a lantern-festival harbor hang side by side — and the twin
has been quietly rearranged. A lantern changed colour, the roof cat slipped
away, a duck paddled off. Find every difference before the lanterns burn down.

**Play:** serve the `game/` folder with any static HTTP server (for example
`python3 -m http.server` from the repo root, then open
`http://localhost:8000/game/`) in a desktop browser. It is plain static
files with no build step and no network requests beyond its own modules;
every pixel is painted procedurally on a canvas and every sound is
synthesized with WebAudio.

## The three nights

| Night | Scene | Differences | Time |
| --- | --- | --- | --- |
| 1 | Lantern Harbor at dusk | 5 | 120s |
| 2 | Night Market Row | 7 | 150s |
| 3 | Moon Pagoda Festival, with fireworks | 9 | 180s |

## How to play

- **Click** a difference on either picture to ring it on both. Correct finds
  score 100 points plus a growing streak bonus, and the counter at the top
  always shows how many differences remain.
- A **wrong guess** costs 30 points and 5 seconds; five mistakes end the night.
- **Hints** (button or `H`) make a lantern glow near a difference you have
  missed, for 50 points. Three per night.
- Clearing a night banks a **time bonus** of 10 points per second left and
  earns one to three stars.
- Keyboard: `H` hint, `P` pause, `M` mute, `R` restart, arrow keys + `Space`
  move a reticle and mark with it, `Tab` switches picture.

## Layout

- `game/` — the static game (`index.html` + ES modules under `game/src/`,
  one job per file: scene painting, levels, rules, HUD, overlays, sound).
- `screenshots/` — real renders of the game; the first is the cover.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory (`MAKEFUN_OUTPUT_DIR` locally) and writes `dossier.json`
  via the vendored make.fun library in `vendor/`.
- `shots.json` — the screenshot scenes used to render `screenshots/`.

Entered in the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).
