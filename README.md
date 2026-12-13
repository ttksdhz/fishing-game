# Reel Rush — 60 Second Fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ttksdhz/fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ttksdhz/fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Built for make.fun's [“Make the best fishing game” bounty](https://make.fun/bounty/best-fishing-game-20261213-1200) ($100 in USDC).

A single-file HTML5 canvas fishing game. No build step, no network calls:
open `game/index.html` in any browser and play.

## How to play

- **Tap / click / Space** to cast your line.
- Wait for a fish to bite — a red bobber marks your hook.
- When it bites, **hold** to reel it in. The escape bar fills while the fish
  fights: let go too long and it gets away.
- You have **60 seconds**. Catch as many fish as you can.

## Fish

| Fish | Points |
| --- | --- |
| Minnow | 10 |
| Blue Tang | 20 |
| Carp | 30 |
| Octopus | 40 |
| Goldfish | 50 |
| Shark | 100 |

The Shark is rare, fast and fights hardest — the screen edge flashes red
while it is on the line.

## Features

- 60-second timer with end-of-game score and best-score saving
  (localStorage, `reelrush-best`)
- Catch log: every catch is listed live with its points, plus the day's
  running total; the final screen shows the full log
- Escape mechanic with a per-species escape rate and an on-screen
  species + points hint while reeling
- Particles and floating score popups on every catch
- WebAudio sound effects with a mute toggle (button or `M`)
- Depth gauge on the right edge shows how deep your hook is
- Mobile friendly: touch controls with `passive:false`, `touch-action: none`,
  no-pinch-zoom viewport, scrollable overlays and a small-screen layout

## Layout

- `game/index.html` — the whole game (HTML, CSS, JavaScript)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` (run with
  `MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged
- `screenshots/` — 3 real renders of the game in a browser
- `test-fishing.js` — headless smoke test, run with `node test-fishing.js`

## License

MIT — see `LICENSE`.
