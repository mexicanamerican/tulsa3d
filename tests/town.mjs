// The town on its own: a few made-up blocks, no browser, no graphics, seconds instead of minutes. It checks what a visitor would notice.
//   node tests/town.mjs
import fs from 'node:fs'; import vm from 'node:vm';
const bad = [], ok = (n, c, x = '') => { console.log(c ? 'PASS' : 'FAIL', n, JSON.stringify(x)); c || bad.push(n); };
let seed = 7; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// town.js gets nothing but arithmetic and dice. If it ever reaches for the screen or the graphics, it stops working right here
const makeTown = vm.runInNewContext('const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));' + fs.readFileSync(new URL('../src/town.js', import.meta.url), 'utf8') + ';makeTown', { luck: dice });
// nineteen streets each way, a hundred meters apart, with a building on every block and a light on every corner. Nobody lives beyond 640 meters from the middle,
// so out at EDGE everyone you see had to be brought to you, and the streets end where you can watch
const N = 9, EDGE = 808, B = 100, S = N * B, line = (x0, y0, x1, y1) => { const p = []; for (let k = 0; k <= 2 * N; k++) p.push([x0 + (x1 - x0) * k / (2 * N), y0 + (y1 - y0) * k / (2 * N)]); return p; };
const streets = []; for (let k = -N; k <= N; k++) streets.push(line(k * B, -S, k * B, S), line(-S, k * B, S, k * B));
const build = (time = { t: 0 }) => {
  const roads = streets.map(p => ({ p, w: 11, c: 2, z: null, o: 0 })), routes = streets.map(p => ({ p, w: 11, c: 2, z: null, o: 0, L: p.map((q, i) => i * B), len: 2 * S, })), lights = [];
  for (let x = -N; x <= N; x++) for (let y = -N; y <= N; y++) lights.push([x * B, y * B, 7]);
  const off = v => Math.abs(v - Math.round(v / B) * B), ground = (x, y) => Math.abs(x) < S && Math.abs(y) < S && off(x) > 11 && off(y) > 11 ? 20 : 0;
  const town = makeTown({ ground, lobbyFloor: () => false, roads, routes, lights, time: () => time.t, phone: true, standing: [], gathered: () => [] }); town.addCars(260); return { town, ground, time };
};
const stand = (x, y, a, more = {}) => Object.freeze({ x, y, up: 1.7, at: [x, y], h: 1.7, look: [Math.sin(a), Math.cos(a)], cone: .93, street: true, inside: false, flying: false, arriving: false, feet: { x, y, z: 0 }, night: 0, near: true, walkers: true, cars: true, ...more });
const run = (T, sec, V, each) => { for (let i = 0; i < sec * 25; i++) { T.time.t += .04; const v = typeof V === 'function' ? V(i * .04) : V; T.town.step(.04, v); each?.(v, i); } };
const sees = (T, v, x, y, far) => { const a = x - v.x, b = y - v.y, l = Math.hypot(a, b); if (l > far || (a * v.look[0] + b * v.look[1]) / (l || 1) < .94) return false; for (let s = 3; s < l; s += 3) if (T.ground(v.x + a * s / l, v.y + b * s / l) > 2) return false; return true; };
const near = (list, x, y, r) => list.filter(w => Math.hypot(w.px - x, w.py - y) < r);
const start = Date.now();

{ const T = build(), V = stand(EDGE, 40, 0); run(T, 6, V);
  const w = near(T.town.walkers, V.x, V.y, 120).length, c = near(T.town.cars, V.x, V.y, 200).length; ok('the street you arrive on has people and cars', w >= 12 && w <= 60 && c >= 12 && c <= 45, { walkers: w, cars: c }); }

{ const T = build(), V = stand(EDGE, 40, 0); let all = 0, on = 0, knot = 0, wall = 0; run(T, 10, V);
  run(T, 120, V, (v, i) => { if (i % 25) return; const W = near(T.town.walkers, V.x, V.y, 80); all += W.length; for (const a of W) { if (T.ground(a.px, a.py) > 2) wall++; let c = 0, o = 0; for (const b of W) if (b !== a) { const d = Math.hypot(a.px - b.px, a.py - b.py); if (d < .5) o = 1; if (d < 2) c++; } on += o; if (c >= 4) knot++; } });
  ok('people do not bunch up', on / all < .03 && knot / all < .02, { insideEachOther: +(on / all * 100).toFixed(1) + '%', inKnots: +(knot / all * 100).toFixed(1) + '%', looks: all }); ok('nobody is inside a building', wall === 0, wall); }

{ const T = build(), W = T.town.walkers, C = T.town.cars; let pop = [0, 0]; const V = t => stand(EDGE, 40 + 60 * Math.sin(t / 23), t * .35); run(T, 3, V(0));
  const was = [W, C].map(L => L.map(w => [w.px, w.py])); run(T, 180, V, v => [W, C].forEach((L, k) => L.forEach((w, i) => { const q = was[k][i]; if (Math.hypot(w.px - q[0], w.py - q[1]) > 3 && (sees(T, v, w.px, w.py, k ? 220 : 130) || sees(T, v, ...q, k ? 220 : 130))) pop[k]++; q[0] = w.px; q[1] = w.py; })));
  ok('nobody and no car appears or vanishes in front of you, looking all around for three minutes', pop[0] === 0 && pop[1] === 0, { walkers: pop[0], cars: pop[1] }); }

{ const T = build(), V = stand(EDGE + 20, 6, Math.PI / 2), C = T.town.cars; let gone = 0, turned = new Set(); run(T, 5, V); const was = C.map(c => [c.px, c.py]);
  run(T, 150, V, () => C.forEach((c, i) => { const q = was[i]; if (Math.hypot(c.px - q[0], c.py - q[1]) > 3 && (sees(T, V, c.px, c.py, 220) || sees(T, V, ...q, 220))) gone++; if (c.turn && sees(T, V, c.px, c.py, 220)) turned.add(c); q[0] = c.px; q[1] = c.py; }));
  ok('at the end of a street cars turn, they do not vanish', gone === 0 && turned.size > 0, { vanished: gone, turned: turned.size }); }

{ const T = build(), V = stand(EDGE, 40, 0), late = new Set(); let wait = 0, go = 0, still = 0; run(T, 10, V);
  run(T, 200, V, () => { for (const c of near(T.town.cars, V.x, V.y, 200)) { c.v < .3 ? still++ : go++; wait = Math.max(wait, c.wt); const s = c.dy ? c.py : c.px, d = c.dy || c.dx; if (c.turn || c.v < 3) continue; const cross = Math.round(s / B) * B, left = (cross - s) * Math.sign(d); if (left < 13.4 && left > 11.4 && T.town.lightFor(c.dx, c.dy) > .55) late.add(c); } });
  ok('cars stop for red and move again', late.size <= 2 && wait > 3 && wait < 75 && go > still, { ranRed: late.size, longestWait: Math.round(wait), moving: Math.round(go / (go + still) * 100) + '%' }); }

{ const T = build(); run(T, 5, stand(EDGE, 40, 0)); let tried = 0, hit = 99, stopped = 0; for (let k = 0; k < 400 && tried < 5; k++) { run(T, .4, stand(EDGE, 40, 0)); const c = T.town.cars.find(c => c.v > 7 && !c.turn && Math.hypot(c.px - EDGE, c.py - 40) < 250 && Math.max(Math.abs(c.px), Math.abs(c.py)) < 840 && [c.px, c.py].every(v => { const o = Math.abs(v - Math.round(v / B) * B); return o < 6 || o > 25 && o < 50; })); if (!c) continue;
    const x = c.px + c.dx * 24, y = c.py + c.dy * 24; let v = 0; tried++; run(T, 5, stand(x, y, 0), () => { hit = Math.min(hit, Math.hypot(c.px - x, c.py - y)); v = c.v; }); if (v < .5) stopped++; }
  ok('a car stops for you when you stand in the road', tried === 5 && stopped === 5 && hit > 2.4, { tried, stopped, closest: +hit.toFixed(1) }); }

{ const T = build(), F = T.town.flagGuy, V = stand(EDGE, 40, 0); let jump = 0, x = F.x, y = F.y, far = 0; run(T, 240, V, () => { jump = Math.max(jump, Math.hypot(F.x - x, F.y - y)); far += Math.hypot(F.x - x, F.y - y); x = F.x; y = F.y; });
  ok('the Flag Guy is always the same man: he walks everywhere he goes', jump < .5 && far > 60 && T.town.walkers.filter(w => w.flag).length === 1, { biggestStep: +jump.toFixed(2), walked: Math.round(far) }); }

console.log(bad.length ? bad.length + ' FAILED' : 'the town is fine', (Date.now() - start) / 1000 + ' s'); process.exit(bad.length ? 1 : 0);
