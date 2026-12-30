// The size limit: what a phone downloads before the city appears, compressed the way it is sent. It fails if a change makes the opening heavy.
// Over the limit? Load the new thing when someone needs it, the way src/rooms.js and src/sound.js do. Raise the number only if it can't wait.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
const OPENING = 824, ROOM = 60, PEOPLE = 1200, MOVES = 160, kb = n => Math.round(n / 1024);
const packed = f => /\.(html|js|svg|json)$/.test(f) ? gzipSync(fs.readFileSync('public' + f)).length : fs.statSync('public' + f).size;
const html = fs.readFileSync('public/city/index.html', 'utf8'), files = JSON.parse(html.match(/window\.FILES=(\{.*?\})/)[1]), { map, tex, texj, people, moves, redo, ...rooms } = files;
const first = new Set(['/city/index.html', ...[...html.matchAll(/(?:src|href)="(\/f\/[^"]+)"/g)].map(m => m[1])]);
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? 'PASS' : 'FAIL', n, x); bad += !c; };
const list = [...first].map(f => [kb(packed(f)), f]).sort((a, b) => b[0] - a[0]), total = kb([...first].reduce((s, f) => s + packed(f), 0));
ok(`the city opens with ${total} KB, limit ${OPENING} KB`, total <= OPENING, list.map(q => q.join(' KB ')).join(', '));
ok('no room is part of the opening', Object.values(rooms).every(f => !first.has(f)));
for (const [n, f] of Object.entries(rooms)) ok(`room ${n}: ${kb(packed(f))} KB, limit ${ROOM} KB`, packed(f) <= ROOM * 1024);
ok(`the people on the street: ${kb(packed(people))} KB, limit ${PEOPLE} KB, and not part of the opening`, packed(people) <= PEOPLE * 1024 && !first.has(people));
ok(`how the crowds move: ${kb(packed(moves))} KB, limit ${MOVES} KB, and not part of the opening`, packed(moves) <= MOVES * 1024 && !first.has(moves));
ok('every file the page names is there', [...first, ...Object.values(files)].every(f => fs.existsSync('public' + f)));
process.exit(bad ? 1 : 0);
