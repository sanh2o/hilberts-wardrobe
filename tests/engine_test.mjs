// Checks the maths. Run: node tests/engine_test.mjs
import * as E from '../source/engine.js'; import assert from 'node:assert';
const log = (...a) => console.log(...a), t0 = Date.now(), R = E.rng(42), sets = [E.ALL, { rack: 'm', w: 0 }, { rack: 'w', w: 0 }, { rack: 'all', w: 1 }, { rack: 'all', w: 2 }, { rack: 'm', w: 1 }, { rack: 'w', w: 2 }];
log('garments', E.GARMENTS.length, '| by row', E.ROWS.map((r, i) => r.id + ':' + E.GARMENTS.filter(g => g.row === i).length).join(' '));
for (const s of sets) log(JSON.stringify(s).padEnd(24), 'pieces', E.commas(BigInt(E.pantrySize(s))), '| outfits', [2, 3, 5, 8].map(n => n + ':' + E.words(E.totalOutfits(s, n))).join('  '));

// 1. exact count: walk every (garment, garment, garment) and compare with the formula
for (const s of sets.slice(0, 5)) for (const n of [1, 2, 3]) { const go = (st, r) => { if (!r) return E.ways(s.rack, st, 0); let t = 0n; const seen = {}; for (const g of E.GARMENTS) { if (!(s.rack === 'all' || g.rack === 'u' || g.rack === s.rack) || !E.fits(st, g)) continue; const k = g.row * 9 + g.w * 3 + g.f; t += BigInt(E.formsAt(g, st.n)) * (seen[k] ??= go(E.wear(st, g), r - 1)); } return t; }; assert.equal(go(E.startState(s), n), E.totalOutfits(s, n)); }
log('exact count: 15 brute-force checks match');

// 2. never zero, and what is left always shrinks
let up = 0, steps = 0; const med = {};
for (let g = 0; g < 700; g++) { const s = sets[g % sets.length], N = [3, 5, 8][g % 3]; let p = [], last = E.totalOutfits(s, N), lc = E.pantrySize(s); for (let i = 0; i < N; i++) { const o = E.optionsAt(s, p, N - i); assert(o.ahead > 0n && o.rows.length); if (i) { assert(o.ahead < last); steps++; if (o.choices > lc) up++; } else assert.equal(o.ahead, last); last = o.ahead; lc = o.choices; if (N === 5) (med[i + 1] ||= []).push(o.choices); const row = o.rows[Math.floor(R() * o.rows.length)], b = row.list[Math.floor(R() * row.list.length)], ga = E.GARMENTS[b]; p = [...p, { b, ...E.unpackForm(ga, E.palette(E.worn(p)), Math.floor(R() * E.formsAt(ga, o.k))), k: o.k }]; } assert.equal(E.ways(s.rack, E.stateOf(s, p), 0), 1n); for (const x of [1, 2, 5]) assert(E.ways(s.rack, E.stateOf(s, p), x) > 0n); }
log('700 games: outfits left shrank at every pick, and every finished outfit can go on. Choices on the wall rose in', up, 'of', steps, 'steps');
log('median choices per pick:', Object.entries(med).map(([k, v]) => k + ':' + E.commas(BigInt(v.sort((a, b) => a - b)[v.length >> 1]))).join('  '));

// 3. ticket -> outfit -> ticket
let n = 0; const rnd = lim => { let x = 0n; for (let i = 0; i < lim.toString(2).length / 30 + 1; i++) x = x * 1073741824n + BigInt(Math.floor(R() * 1073741824)); return x % lim + 1n; };
for (let i = 1n; i <= 200n; i++, n++) assert.equal(E.ticketOf(E.outfitOf(i)), i);
for (const e of [6, 9, 12, 20, 30, 40, 60, 90, 180, 300]) for (let i = 0; i < 40; i++, n++) { const x = rnd(10n ** BigInt(e)); assert.equal(E.ticketOf(E.outfitOf(x)), x); }
let edge = 0n; for (let s = 1; s <= 12; s++) { edge += E.totalOutfits(E.ALL, s); if (edge > 0n) for (const x of [edge, edge + 1n]) { assert.equal(E.ticketOf(E.outfitOf(x)), x); n++; } }
log('ticket -> outfit -> ticket:', n, 'tickets, all match');
for (let i = 0; i < 500; i++) { const p = E.randomOutfit(sets[i % sets.length], 2 + i % 9, R); assert.deepEqual(E.outfitOf(E.ticketOf(p)), p); } log('outfit -> ticket -> outfit: 500 random outfits, all match');

// 4. colours narrow, each list inside the last, always with a neutral
for (let i = 0; i < 500; i++) { const w = []; let last = E.palette([]); for (let k = 1; k <= 8; k++) { w.push(last[Math.floor(R() * last.length)]); const p = E.palette(w); assert.equal(p.length, E.coloursAt(k)); assert(p.every(c => last.includes(c)) && p.some(c => c < 12)); last = p; } } log('colours: 500 walks, every list sits inside the one before');
for (let i = 0; i < 12; i++) { const p = E.randomOutfit(sets[i % sets.length], 5, R), o = E.outfitNote(p); log('·', o.title, '|', p.map(q => E.describe(q).full).join(' + '), '|', o.line, o.where); }
log('done in', Date.now() - t0, 'ms');
