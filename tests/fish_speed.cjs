// Runs the real fish code from script.js against a pretend page and screen, and prints how fast the
// drawn fish move (px per second) at several refresh rates. Used by test_fish_speed.py.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8');
const start = src.indexOf('// Fish shared by'), side = src.indexOf('// Side-space fish'), end = src.indexOf('// KDS mark');
if (start < 0 || side < start || end < side) throw new Error('fish code not found in script.js');
const shared = src.slice(start, src.indexOf('// Home intro swim'));
const parts = { intro: src.slice(start, side), side: shared + src.slice(side, end) };

function run(code, hz, seconds, gap) {
  let seed = 7; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // same fish every run
  let now = 0, queue = [], drawn = [];
  const noop = () => {};
  const ctx = new Proxy({}, { get: (_, k) => k === 'translate' ? (x, y) => drawn.push([x, y]) : noop, set: () => true });
  const rect = (l, t, w, h) => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h });
  const el = (r, find) => ({ style: {}, classList: { toggle: noop }, setAttribute: noop, addEventListener: noop, remove: noop,
    appendChild: noop, getContext: () => ctx, querySelector: find || (() => null), getBoundingClientRect: () => r });
  const canvas = el(); canvas.parentElement = el(rect(0, 0, 1440, 800));
  const main = el(rect(300, -900, 840, 4000)), intro = el(rect(0, -900, 1440, 800));
  const document = { hidden: false, body: el(), documentElement: el(), createElement: () => el(), addEventListener: noop,
    getElementById: id => id === 'main' ? main : null,
    querySelector: s => ({ '.swim__canvas': canvas, '.swim': intro })[s] || null };
  const window = { matchMedia: () => ({ matches: false }), devicePixelRatio: 1, innerWidth: 1440, innerHeight: 800, scrollY: 0, addEventListener: noop };
  class Observer { observe() {} }
  new Function('document', 'window', 'getComputedStyle', 'MutationObserver', 'IntersectionObserver', 'ResizeObserver',
    'requestAnimationFrame', 'cancelAnimationFrame', 'performance', code)(
    document, window, () => ({ color: '' }), Observer, Observer, Observer, f => queue.push(f), noop, { now: () => now });
  const frame = ms => { now += ms; drawn = []; const q = queue; queue = []; q.forEach(f => f(now)); return drawn; };
  const moved = (a, b) => a.reduce((s, p, i) => s + Math.hypot(b[i][0] - p[0], b[i][1] - p[1]), 0) / a.length;
  let last = frame(1000 / hz), total = 0;
  for (let i = 0; i < hz * seconds; i++) { const next = frame(1000 / hz); total += moved(last, next); last = next; }
  return gap ? moved(last, frame(gap)) : total / seconds;
}

const out = {};
for (const [name, code] of Object.entries(parts)) {
  out[name] = { speed: {}, jump: run(code, 60, 1, 5000) };
  for (const hz of [30, 60, 90, 120, 144]) out[name].speed[hz] = run(code, hz, 10);
}
console.log(JSON.stringify(out));
