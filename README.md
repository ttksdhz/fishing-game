# Cast Away! — Fishing Game

A single-file HTML5 canvas fishing game. No build step, no external assets:
open `index.html` in any modern browser and play.

## How to play

- You have **60 seconds**. Cast your line, wait for a bite, then reel like mad
  before the fish escapes.
- **CAST**: tap the CAST button, tap the water, or press Space. The hook sinks.
- **Bite**: when a fish touches the hook it latches on — the banner tells you
  which species bit.
- **REEL**: tap REEL (or the water, or Space) again and again while a fish is
  hooked. Each tap pulls the hook up and buys escape time. Get the fish to the
  surface to catch it. Reel too slowly and it gets away.
- Tap REEL while the hook is sinking with no bite to pull the empty hook back.

## Scoring

| Fish | Points |
| --- | --- |
| Minnow | 10 |
| Blue Tang | 20 |
| Carp | 30 |
| Octopus | 40 |
| Goldfish | 50 |
| Shark | 100 (rare, fast, escapes quickly) |

Best score is saved on the device (localStorage).

## Mobile

Touch-first: real `touchstart` handlers, `touch-action: none`, no-zoom viewport,
large buttons, scrollable overlays, small-screen layout.

## Sound

WebAudio bleeps for cast / bite / catch / escape, with a Sound ON/OFF toggle.
No audio files.

## Self-test

`node test-fishing.js` runs a 16-point headless smoke test (start, cast, bite,
reel, catch, timer expiry, game over, play again, mute, no external references,
6 species, touch handling, viewport) against the game through its `window.__fish`
test hook.
