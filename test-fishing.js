// Headless smoke test for Reel Rush (index.html).
// Runs the game's own script inside a Node vm with stubbed browser APIs
// and drives the full play loop: start -> cast -> sink -> bite -> reel ->
// catch -> hook reset -> timer end -> score -> best -> play again.
// Usage: node test-fishing.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const DIR = __dirname;
const html = fs.readFileSync(path.join(DIR, 'game', 'index.html'), 'utf8');
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error('FAIL: no <script> block found'); process.exit(1); }
const src = m[1];

// ---- browser stubs ----
function makeCtx() {
  const grad = { addColorStop() {} };
  const handler = {
    get(_t, p) {
      if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => grad;
      if (p === 'measureText') return () => ({ width: 10 });
      if (typeof p === 'symbol') return undefined;
      return (..._a) => proxy;
    },
    set() { return true; },
  };
  const proxy = new Proxy({}, handler);
  return proxy;
}
function makeElement() {
  return {
    style: {},
    textContent: '',
    classList: { add() {}, remove() {}, contains() { return false; } },
    addEventListener() {},
    width: 480,
    height: 640,
    getContext() { return makeCtx(); },
    getBoundingClientRect() { return { left: 0, top: 0, width: 480, height: 640 }; },
  };
}
const elements = {};
function getElementById(id) {
  if (!elements[id]) elements[id] = makeElement();
  return elements[id];
}
const store = new Map();
const localStorageStub = {
  getItem(k) { return store.has(k) ? store.get(k) : null; },
  setItem(k, v) { store.set(k, String(v)); },
  removeItem(k) { store.delete(k); },
};
function audioNode() {
  return {
    connect: () => audioNode(),
    start() {}, stop() {},
    type: '',
    frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
  };
}
class AudioContextStub {
  constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
  createOscillator() { return audioNode(); }
  createGain() { return audioNode(); }
  resume() { return Promise.resolve(); }
}

const sandbox = {
  console,
  setTimeout, clearTimeout, setInterval, clearInterval,
  Date, Math, JSON, Promise,
  localStorage: localStorageStub,
  AudioContext: AudioContextStub,
  requestAnimationFrame: () => 0,
  addEventListener() {},
  document: { getElementById },
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox, { filename: 'index.html<script>' });

const G = sandbox.__game;
if (!G) { console.error('FAIL: window.__game not exposed'); process.exit(1); }

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
function loopUntil(fn, max, dt) {
  for (let i = 0; i < max; i++) { G.tick(dt); G.draw(); if (fn()) return true; }
  return fn();
}

// 1. start
check('1 start: title -> ready', G.state === 'title' && (G.press(), G.state === 'ready') && G.score === 0);
// 2. cast
G.press();
check('2 cast: ready -> sinking', G.state === 'sinking');
// 3. hook sinks
const sank = loopUntil(() => G.state === 'waiting', 60, 0.1);
check('3 hook sinks to waiting', sank && G.hook.y > 100, 'state=' + G.state);
// 4. bite
G.forceBite();
check('4 bite: waiting -> bite', G.state === 'bite');
// 5. reel in and catch, score rises
const fishPts = G.fishes.length ? G.fishes[0].type.pts : 0;
const scoreBefore = G.score;
G.press(); // start reeling, holding
const caughtNow = loopUntil(() => G.state === 'caught', 200, 0.05);
check('5 reel to catch, score +' + fishPts, caughtNow && G.score === scoreBefore + fishPts,
  'state=' + G.state + ' score=' + G.score + ' expected=' + (scoreBefore + fishPts));
G.release();
// 17. catch log records the catch and the day's total
const fishName = G.fishes.length ? G.fishes[0].type.name : '';
check('17 catch log records name, points and total',
  G.log.length === 1 && G.log[0].name === fishName && G.log[0].pts === fishPts &&
  elements.logTotal && elements.logTotal.textContent === "Day's total: " + G.score + ' pts',
  'log=' + JSON.stringify(G.log));
// 6. hook resets
const reset = loopUntil(() => G.state === 'ready', 30, 0.1);
check('6 hook resets to ready', reset && G.hook.y === 30, 'state=' + G.state + ' hookY=' + G.hook.y);
// 7. timer ends
G.tick(61); G.draw();
check('7 timer end -> game over', G.state === 'over', 'state=' + G.state);
// 8. final score shown
check('8 final score shown', elements.finalScore && elements.finalScore.textContent === String(G.score),
  'shown=' + (elements.finalScore && elements.finalScore.textContent));
// 9. best saved
check('9 best score saved', localStorageStub.getItem('reelrush-best') === String(G.best) && G.best === G.score,
  'stored=' + localStorageStub.getItem('reelrush-best') + ' best=' + G.best);
// 10. play again resets
G.startGame();
check('10 play again resets', G.state === 'ready' && G.score === 0 && Math.ceil(G.timeLeft) === 60,
  'state=' + G.state + ' score=' + G.score);
// 11. mute toggle
G.toggleMute();
const muteOff = G.muted === true && elements.muteBtn.textContent === 'Sound: Off';
G.toggleMute();
check('11 mute toggle', muteOff && G.muted === false && elements.muteBtn.textContent === 'Sound: On');
// 12. zero external references
check('12 zero external http(s) refs', !html.includes('http://') && !html.includes('https://'));
// 13. six fish types with spec points
const spec = [['Minnow', 10], ['Blue Tang', 20], ['Carp', 30], ['Octopus', 40], ['Goldfish', 50], ['Shark', 100]];
const fishOk = G.TYPES.length === 6 && spec.every(([n, p], i) => G.TYPES[i].name === n && G.TYPES[i].pts === p);
check('13 six fish types with spec points', fishOk);
// 14. touch handling
check('14 touch handling', html.includes('touchstart') && html.includes('passive:false') && html.includes('touch-action:none'));
// 15. viewport locks zoom
check('15 viewport no-zoom', html.includes('maximum-scale=1.0') && html.includes('user-scalable=no'));
// 16. escape: let go while reeling and the fish gets away
G.press(); // cast again
loopUntil(() => G.state === 'waiting', 60, 0.1);
const scoreBeforeEscape = G.score;
G.forceBite();
G.press(); // reeling, holding
G.release(); // let go: escape bar fills
const escaped = loopUntil(() => G.state === 'ready', 120, 0.2);
check('16 escape: fish gets away when not reeling', escaped && G.score === scoreBeforeEscape,
  'state=' + G.state + ' score=' + G.score);

console.log('---');
console.log(pass + '/' + (pass + fail) + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
