// The counting engine. No outfit is stored. An outfit is a list of picks, the list
// is a whole number (its cloakroom ticket), and either one rebuilds the other.

import { GARMENTS, ROWS, GROUPS, COLOURS, COLOURS_OPEN, LEN } from './data_wardrobe.js';
export { GARMENTS, ROWS, GROUPS, COLOURS, COLOURS_OPEN, LEN };

export const ROW = Object.fromEntries(ROWS.map((r, i) => [r.id, i]));
const NR = ROWS.length, PIN = ROW.pin, bit = i => 1 << i, CORE = bit(ROW.one) | bit(ROW.top) | bit(ROW.bottom);
const OPTIONAL = ROWS.map((r, i) => i).filter(i => ![ROW.one, ROW.top, ROW.bottom, ROW.feet, PIN].includes(i));

// A setting is { rack: 'all' | 'm' | 'w', w: 0 any, 1 hot, 2 cold }.
export const ALL = { rack: 'all', w: 0 };
const rackOK = (rack, g) => rack === 'all' || g.rack === 'u' || g.rack === rack;

// What is still open: rows already filled, and whether the weather or dress code is settled.
export const startState = set => ({ used: 0, w: set.w, f: 0, n: 0 });
export function fits(st, g) {
  if (g.w && st.w && g.w !== st.w) return false;
  if (g.f && st.f && g.f !== st.f) return false;
  if (g.row === PIN) return true;
  if (g.row === ROW.one) return !(st.used & CORE);
  return !(st.used & bit(g.row));
}
export function wear(st, g) {
  let used = st.used; if (g.row === ROW.one) used |= CORE; else if (g.row !== PIN) used |= bit(g.row);
  if (g.row === ROW.top || g.row === ROW.bottom) used |= bit(ROW.one);
  return { used, w: st.w || g.w, f: st.f || g.f, n: st.n + 1 };
}
export const stateOf = (set, path) => path.reduce((s, p) => wear(s, GARMENTS[p.b]), startState(set));
const dressed = u => !!(u & bit(ROW.top)) && !!(u & bit(ROW.bottom)) && !!(u & bit(ROW.feet));

// ---------- counting ----------
// Every row is filled at most once and badges never run out, so the count has a closed
// form: multiply (1 + choices x) over the open rows, and use inclusion-exclusion for the
// two either-or rules (hot or cold, dressy or casual).
export const coloursAt = k => COLOURS_OPEN[Math.min(k, COLOURS_OPEN.length - 1)];
export const formsAt = (g, k) => g.forms * coloursAt(k);
const sumCache = {};
function sums(rack) { // sums[row][w][f] = forms on that rack, without colour
  return sumCache[rack] ||= (() => { const S = ROWS.map(() => [0, 1, 2].map(() => [0n, 0n, 0n])); for (const g of GARMENTS) if (rackOK(rack, g)) S[g.row][g.w][g.f] += BigInt(g.forms); return S; })();
}
const SIDES = s => s === 0 ? [[1n, [0, 1]], [1n, [0, 2]], [-1n, [0]]] : [[1n, [0, s]]];
const FACT = [1n]; for (let i = 1; i <= 14; i++) FACT.push(FACT[i - 1] * BigInt(i));
const seqMemo = new Map();
// seq[m] = ordered ways to add exactly m more garments (no badges) and end fully dressed
function seq(rack, used, w, f) {
  const key = rack + used + '|' + w + f; let out = seqMemo.get(key); if (out) return out;
  const S = sums(rack); out = new Array(14).fill(0n);
  const T = !(used & bit(ROW.top)), B = !(used & bit(ROW.bottom)), F = !(used & bit(ROW.feet)), O = !(used & bit(ROW.one)), open = OPTIONAL.filter(i => !(used & bit(i)));
  for (const [sw, ws] of SIDES(w)) for (const [sf, fs] of SIDES(f)) {
    const A = i => { let t = 0n; for (const a of ws) for (const b of fs) t += S[i][a][b]; return t; };
    let poly = T && B ? [0n, O ? A(ROW.one) : 0n, A(ROW.top) * A(ROW.bottom)] : T ? [0n, A(ROW.top)] : B ? [0n, A(ROW.bottom)] : [1n];
    if (F) { const a = A(ROW.feet); poly = [0n, ...poly.map(x => x * a)]; }
    for (const i of open) { const a = A(i); poly.push(0n); for (let d = poly.length - 1; d > 0; d--) poly[d] += poly[d - 1] * a; }
    poly.forEach((x, d) => { out[d] += sw * sf * x * FACT[d]; });
  }
  seqMemo.set(key, out); return out;
}
const pinCache = {}; const pins = rack => pinCache[rack] ??= sums(rack)[PIN].flat().reduce((a, b) => a + b, 0n);
const powMemo = new Map(); function pow(b, e) { const k = b + '^' + e; let v = powMemo.get(k); if (v === undefined) { v = b ** BigInt(e); powMemo.set(k, v); } return v; }
const colMemo = new Map(); function colourWays(k, r) { const key = k * 1000 + r; let v = colMemo.get(key); if (v === undefined) { v = 1n; for (let i = 0; i < r; i++) v *= BigInt(coloursAt(k + i)); colMemo.set(key, v); } return v; }
const binom = (n, k) => { let v = 1n; for (let i = 0; i < k; i++) v = v * BigInt(n - i) / BigInt(i + 1); return v; };
// How many ways to finish with exactly r more picks.
export function ways(rack, st, r) {
  if (r < 0) return 0n; if (r === 0) return dressed(st.used) ? 1n : 0n;
  const q = seq(rack, st.used, st.w, st.f), P = pins(rack); let t = 0n;
  for (let m = 0; m <= Math.min(r, 13); m++) if (q[m]) t += binom(r, m) * q[m] * pow(P, r - m);
  return t * colourWays(st.n, r);
}
export const totalOutfits = (set, s) => ways(set.rack, startState(set), s);
export function pantrySize(set) { const st = startState(set); let n = 0; for (const g of GARMENTS) if (rackOK(set.rack, g) && fits(st, g)) n += formsAt(g, 0); return n; }

// ---------- colour: which ones still go together ----------
const okl = COLOURS.map(([, h]) => { const n = parseInt(h.slice(1), 16), l = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, r = l(n >> 16), g = l(n >> 8 & 255), b = l(n & 255), L = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), M = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), S = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * L - 2.428592205 * M + .4505937099 * S, B = .0259040371 * L + .7827717662 * M - .808675766 * S; return { L: .2104542553 * L + .793617785 * M - .0040720468 * S, C: Math.hypot(A, B), h: Math.atan2(B, A) * 180 / Math.PI }; });
const NEUTRAL = 12;
export function pairScore(a, b) { // 0 clash .. 1 lovely
  if (a === b) return .82; const x = okl[a], y = okl[b], dl = Math.abs(x.L - y.L); if (a < NEUTRAL && b < NEUTRAL) return .7 + dl * .4; if (a < NEUTRAL || b < NEUTRAL) return .78 + dl * .3;
  let d = Math.abs(x.h - y.h); if (d > 180) d = 360 - d; const base = d < 28 ? .84 : d < 52 ? .58 : d < 105 ? .32 : d < 140 ? .6 : d < 156 ? .74 : .9; return Math.min(1, base + dl * .28);
}
const palMemo = new Map();
// The colours still offered at pick k, given the colours already worn. Each list sits inside the one before.
export function palette(worn) {
  const key = worn.join(','); let p = palMemo.get(key); if (p) return p;
  if (!worn.length) p = COLOURS.map((_, i) => i);
  else {
    const prev = palette(worn.slice(0, -1)), n = coloursAt(worn.length); if (prev.length === n) p = prev; else {
      const sc = c => worn.reduce((s, w) => s + pairScore(c, w), 0) / worn.length + ((c * 7919 + worn[0] * 31) % 97) / 97 * .09, rank = l => l.map(c => [sc(c), c]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
      const N = rank(prev.filter(c => c < NEUTRAL)), H = rank(prev.filter(c => c >= NEUTRAL)), want = Math.max(1, Math.round(n * .34)), nn = Math.max(Math.min(want, N.length), n - H.length); p = [...N.slice(0, nn), ...H.slice(0, n - nn)].sort((a, b) => a - b); }
  }
  if (palMemo.size > 4000) palMemo.clear(); palMemo.set(key, p); return p;
}
export const worn = path => path.map(p => p.c);

// ---------- one garment's settings <-> a number ----------
// A pick is { b garment, c colour, p pattern, f cloth, t cut, k }.
export function packForm(g, pal, q) { const G = GROUPS[g.group]; return ((pal.indexOf(q.c) * G.pat.length + q.p) * G.fab.length + q.f) * G.fit.length + q.t; }
export function unpackForm(g, pal, e) { const G = GROUPS[g.group], t = e % G.fit.length; e = Math.floor(e / G.fit.length); const f = e % G.fab.length; e = Math.floor(e / G.fab.length); const p = e % G.pat.length; return { c: pal[Math.floor(e / G.pat.length)], p, f, t }; }

// The options at a pick: every row still open, with the garments that lead somewhere.
export function optionsAt(set, path, r) {
  const st = stateOf(set, path), rows = [], memo = {}; let choices = 0, ahead = 0n;
  ROWS.forEach((_, i) => { const list = []; let n = 0; for (const g of GARMENTS) { if (g.row !== i || !rackOK(set.rack, g) || !fits(st, g)) continue; const k = i * 9 + g.w * 3 + g.f, w = memo[k] ??= ways(set.rack, wear(st, g), r - 1); if (w === 0n) continue; list.push(g.id); n += formsAt(g, st.n); ahead += BigInt(formsAt(g, st.n)) * w; } if (list.length) { rows.push({ row: i, list, n }); choices += n; } });
  return { rows, choices, ahead, st, k: st.n };
}

// ---------- ticket <-> outfit (always over the whole wardrobe) ----------
const ORDER = GARMENTS.map(g => g.id).sort((a, b) => GARMENTS[a].row - GARMENTS[b].row || a - b);
export const MAX_PICKS = 110;
export function ticketOf(path) {
  let off = 0n, idx = 0n, st = startState(ALL), r = path.length; for (let i = 1; i < r; i++) off += totalOutfits(ALL, i);
  path.forEach((q, i) => { const memo = {}, pal = palette(worn(path.slice(0, i))); r--;
    for (const id of ORDER) { const g = GARMENTS[id]; if (!fits(st, g)) continue; const w = memo[g.row * 9 + g.w * 3 + g.f] ??= ways('all', wear(st, g), r); if (id === q.b) { idx += BigInt(packForm(g, pal, q)) * w; break; } idx += BigInt(formsAt(g, st.n)) * w; }
    st = wear(st, GARMENTS[q.b]); });
  return off + idx + 1n;
}
export function outfitOf(ticket) {
  let n = BigInt(ticket) - 1n, s = 1; if (n < 0n) return null; for (;;) { const t = totalOutfits(ALL, s); if (n < t) break; n -= t; if (++s > MAX_PICKS) return null; }
  const path = []; let st = startState(ALL);
  for (let r = s - 1; r >= 0; r--) { const memo = {}, pal = palette(worn(path)); let hit = false;
    for (const id of ORDER) { const g = GARMENTS[id]; if (!fits(st, g)) continue; const w = memo[g.row * 9 + g.w * 3 + g.f] ??= ways('all', wear(st, g), r); if (!w) continue; const block = BigInt(formsAt(g, st.n)) * w; if (n < block) { path.push({ b: id, ...unpackForm(g, pal, Number(n / w)), k: st.n }); n %= w; st = wear(st, g); hit = true; break; } n -= block; }
    if (!hit) throw new Error('Ticket lookup failed'); }
  return path;
}

// ---------- small tools ----------
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(...xs) {
  let h = 2166136261;
  for (const x of xs) { h ^= (x | 0) + 0x9e3779b9; h = Math.imul(h, 16777619); h ^= h >>> 13; }
  return h >>> 0;
}
export const hashPath = p => p.reduce((h, q) => hash(h, q.b, q.c, q.p, q.f, q.t), 17);

const gcd = (a, b) => b ? gcd(b, a % b) : a;
// Walks a shelf of n forms in a scrambled order that visits every one exactly once.
export function scramble(n, seed) {
  if (n <= 2) return i => ((i % n) + n) % n;
  let a = (hash(seed, 1) % (n - 1)) + 1; while (gcd(a, n) !== 1) a = (a % (n - 1)) + 1;
  const c = hash(seed, 2) % n;
  return i => { i = ((i % n) + n) % n; return Number((BigInt(a) * BigInt(i) + BigInt(c)) % BigInt(n)); };
}
export function shuffled(list, seed) {
  const a = [...list], R = rng(seed);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---------- the wall: rows x columns -> a garment in some cloth ----------
export function makeWall(set, path, r, seed) {
  const o = optionsAt(set, path, r), M = (a, n) => ((a % n) + n) % n, pal = palette(worn(path)), k = o.k, scr = new Map(), rows = shuffled(o.rows, seed).map(x => ({ ...x, list: shuffled(x.list, hash(seed, x.row)) }));
  // the first wall opens on something you would wear by itself
  const R = rows.length;
  return { ...o, rows, seed, pal, row: i => rows[M(i, R)],
    at(i, c) { const ri = M(i, R), row = rows[ri], L = row.list.length, cc = c + ri * 3 + Math.floor(i / R) * 5, b = row.list[M(cc, L)], g = GARMENTS[b], turn = Math.floor(cc / L), key = b * 32 + ri; if (!scr.has(key)) scr.set(key, scramble(formsAt(g, k), hash(seed, b, ri))); return { b, ...unpackForm(g, pal, scr.get(key)(turn)), k }; },
    find(i, b, near = 0) { const ri = M(i, R), row = rows[ri], at = row.list.indexOf(b); if (at < 0) return null; const L = row.list.length, base = at - ri * 3 - Math.floor(i / R) * 5; return base + Math.round((near - base) / L) * L; } };
}
// A wall that only shows the pieces of one finished outfit.
export const pathWall = path => ({ rows: [], k: 0, at: (r, c) => path[(((c + r * 2) % path.length) + path.length) % path.length] });
export const randomSpot = (wall, R = Math.random) => { const r = Math.floor(R() * wall.rows.length); return { r, c: Math.floor(R() * wall.rows[r].list.length * 97) }; };
export function finishRandomly(set, path, total, R = Math.random) {
  const p = [...path];
  while (p.length < total) { const o = optionsAt(set, p, total - p.length), big = o.rows.filter(x => x.row !== PIN || o.rows.length < 3), rows = big.length ? big : o.rows, row = rows[Math.floor(R() * rows.length)], b = row.list[Math.floor(R() * row.list.length)], g = GARMENTS[b]; p.push({ b, ...unpackForm(g, palette(worn(p)), Math.floor(R() * formsAt(g, o.k))), k: o.k }); }
  return p;
}
export const randomOutfit = (set, total, R = Math.random) => finishRandomly(set, [], total, R);

// ---------- words ----------
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const quiet = new Set(['plain', 'smooth', 'polished', 'raw', 'regular', 'classic', 'medium']);
export function describe(q) {
  const g = GARMENTS[q.b], G = GROUPS[g.group], colour = COLOURS[q.c][0], pat = G.pat[q.p], fab = G.fab[q.f], fit = G.fit[q.t], n = g.name.toLowerCase();
  return { g, colour, pat, fab, fit, labels: G.labels, name: `${colour} ${n}`, full: `${quiet.has(fit) ? '' : fit + ' '}${colour}${quiet.has(pat) ? '' : ' ' + pat} ${fab.replace(/-/g, ' ')} ${n}`, detail: `${pat}, ${fab.replace(/-/g, ' ')}, ${fit}` };
}
const HEAT = { flannel: .06, velvet: .05, lambswool: .05, merino: .03, cashmere: .08, mohair: .09, alpaca: .09, fleece: .1, tweed: .08, 'wool-flannel': .06, 'camel-hair': .08, wool: .02, linen: -.05, chiffon: -.05, organza: -.04, seersucker: -.04, mesh: -.04, khadi: -.03, georgette: -.03, silk: -.02 };
export function scores(path) {
  let clo = .04, dressy = 0, rain = 0, comfort = 0, bold = 0, w = 0; const cols = worn(path);
  for (const q of path) { const d = describe(q), g = d.g, big = g.clo > .1 ? 1.6 : g.row === ROW.feet ? 1.1 : .55; clo += Math.max(0, g.clo + (g.clo > .08 ? (HEAT[d.fab] || 0) : 0) + (d.fit === 'oversized' ? .03 : 0)); dressy += g.dressy * big; comfort += g.comfort * big; bold += (g.bold + (quiet.has(d.pat) ? 0 : .9) + (['sequin', 'velvet', 'metallic'].includes(d.fab) ? .8 : 0) + (q.c >= NEUTRAL ? .4 : -.3)) * big; w += big; }
  const sh = i => { const q = path.find(x => GARMENTS[x.b].row === i); return q ? GARMENTS[q.b].rain : 0; }; rain = sh(ROW.outer) * .5 + sh(ROW.feet) * .28 + sh(ROW.head) * .12 + (path.some(q => GARMENTS[q.b].name === 'Umbrella') ? 2 : 0) + .1;
  let h = 0, n = 0; for (let i = 0; i < cols.length; i++) for (let j = 0; j < i; j++) { h += pairScore(cols[i], cols[j]); n++; } const temp = Math.round(26 - 13 * clo);
  return { clo, temp, vals: [Math.min(5, clo * 2.6), dressy / w, Math.min(5, rain), comfort / w, Math.min(5, bold / w), n ? Math.min(5, h / n * 5) : 4] };
}
export const SCORES = ['Warmth', 'Dressiness', 'Rainproof', 'Comfort', 'Boldness', 'Colour match'];
// Where it would fit in. Each place: name, comfortable temperature, dressiness, boldness, wet?, persona names.
const PLACES = [
  ['a job interview', 18, 3.9, 1.6, 0, ['Candidate', 'New Director', 'Safe Pair of Hands']], ['a monsoon wedding', 25, 4.4, 4, .4, ['Groom\'s Cousin', 'Third Aunt', 'Family Photographer']], ['a winter wedding', 5, 4.3, 3, 0, ['Best Man', 'Runaway Guest', 'Church Organist']],
  ['a beach at noon', 30, .8, 3.4, 0, ['Lifeguard on Leave', 'Ice Cream Seller', 'Shipwrecked Accountant']], ['the opera', 16, 4.8, 3.6, 0, ['Phantom', 'Season Ticket Holder', 'Understudy']], ['a bus stop in January', -8, 1.2, 1.8, .4, ['Commuter', 'Night Nurse', 'Snow Inspector']],
  ['a long hike', 12, .5, 1.8, 1, ['Trail Guide', 'Amateur Geologist', 'Lost Botanist']], ['a village fair', 22, 2, 3.4, 0, ['Judge of Jams', 'Balloon Seller', 'Champion Dancer']], ['a gallery opening', 18, 3.4, 4.3, 0, ['Curator', 'Mysterious Collector', 'Art Critic']],
  ['the supermarket', 18, .9, 1.4, 0, ['Off-Duty Teacher', 'List Forgetter', 'Trolley Racer']], ['a rainy Monday', 11, 1.7, 1.9, 3, ['Lighthouse Keeper', 'Umbrella Borrower', 'Puddle Expert']], ['a video call', 21, 2.6, 1.3, 0, ['Head of Synergy', 'Muted Colleague', 'Remote Manager']],
  ['a garden party', 23, 3.4, 3.2, 0, ['Vicar', 'Hostess', 'Croquet Cheat']], ['a rock concert', 17, .9, 4.4, .3, ['Drummer', 'Roadie', 'Biggest Fan']], ['a ski lift', -4, .9, 3.8, 1.5, ['Instructor', 'First-Timer', 'Hot Chocolate Specialist']],
  ['a train across Europe', 14, 2.8, 2.6, .4, ['Spy', 'Travelling Novelist', 'Missing Heiress']], ['Diwali dinner', 20, 4, 4.3, 0, ['Favourite Nephew', 'Card Sharp', 'Keeper of the Sweets']], ['a library', 19, 2.5, 2, 0, ['Librarian', 'Professor', 'Quiet Rebel']],
  ['a farmers\' market', 17, 1.3, 2.4, .3, ['Beekeeper', 'Cheese Philosopher', 'Early Riser']], ['the gym', 23, .3, 2.2, 0, ['Personal Trainer', 'January Member', 'Marathon Hopeful']], ['a lab', 20, 2.3, 1.8, .2, ['Chemist', 'Mad Scientist', 'Patent Clerk']],
  ['a costume party', 18, 2.6, 4.8, 0, ['Time Traveller', 'Magician', 'Retired Pirate']], ['the airport', 18, 1.5, 2, .2, ['Red-Eye Passenger', 'Pilot', 'Duty-Free Expert']], ['Sunday lunch at home', 20, 1.2, 1.7, 0, ['Favourite Child', 'Head Cook', 'Nap Champion']],
];
const LOOK = { plain: ['Quiet', 'Simple', 'Sensible'], pinstripe: ['Pinstriped'], tartan: ['Tartan'], leopard: ['Leopard-Print'], sequin: ['Glittering'], velvet: ['Velvet'], denim: ['Denim'], tweed: ['Tweedy'], floral: ['Flowered'], 'polka-dot': ['Spotted'], camo: ['Camouflaged'], 'tie-dye': ['Tie-Dyed'], silk: ['Silken'], satin: ['Satin'], linen: ['Crumpled'], houndstooth: ['Houndstooth'], paisley: ['Paisley'], nylon: ['Rustling'], leather: ['Leathery'], star: ['Starry'], 'gold-bordered': ['Gilded'], brocade: ['Gilded'], argyle: ['Argyle'], 'fair-isle': ['Fair Isle'], cashmere: ['Cashmere'], 'breton-stripe': ['Striped'], 'wide-stripe': ['Striped'], gingham: ['Gingham'], ikat: ['Ikat'], bandhani: ['Bandhani'], patchwork: ['Patchwork'], metallic: ['Metallic'] };
export function outfitName(path) {
  const h = hashPath(path), s = scores(path), v = s.vals, rank = PLACES.map((p, i) => [Math.abs(p[1] - s.temp) / 9 + Math.abs(p[2] - v[1]) * .8 + Math.abs(p[3] - v[4]) * .55 + Math.max(0, p[4] - v[2]) * .7, i]).sort((a, b) => a[0] - b[0]), best = PLACES[rank[0][1]];
  const main = [...path].sort((a, b) => GARMENTS[b.b].clo - GARMENTS[a.b].clo).slice(0, 3), adj = []; for (const q of main) { const d = describe(q); for (const x of [d.pat, d.fab]) if (LOOK[x] && !quiet.has(x)) adj.push(...LOOK[x]); } const col = describe(main[0]).colour.split('-').map(cap).join(' '); adj.push(col, col); if (adj.length < 3) adj.push(...LOOK.plain);
  return { title: `The ${adj[h % adj.length]} ${best[5][(h >>> 5) % best[5].length]}`, places: rank.slice(0, 3).map(x => PLACES[x[1]][0]), s };
}
export function outfitNote(path) {
  const n = outfitName(path), [warm, dress, rain, comf, bold, match] = n.s.vals, t = n.s.temp, st = stateOf(ALL, path), has = i => !!(st.used & bit(ROW[i])); let tip;
  if (t > 14 && rain < 1 && dress < 3.2 && !has('outer')) tip = 'If it turns cool, you have nothing to throw on. A coat would add ten degrees of range.';
  else if (match < 3) tip = 'Two of these colours argue. Swap one for a neutral and the rest will calm down.';
  else if (bold > 3.9) tip = 'Every piece is shouting. Quieten one and the others will be heard.';
  else if (bold < 1.6) tip = 'Everything is quiet. One loud piece would give people somewhere to look.';
  else if (rain < .8 && t < 14) tip = 'Warm enough, but it would not enjoy rain.';
  else if (comf < 2.4) tip = 'It looks better than it feels. Plan to sit down.';
  else if (!has('head') && t < 2) tip = 'Below freezing, a hat matters more than a thicker coat.';
  else tip = 'It holds together: the colours agree and nothing fights for attention.';
  const lo = t - 4, hi = t + 4, feel = t >= 27 ? 'Only for real heat' : `Comfortable for a stroll at about ${lo} to ${hi} °C`.replace(/-(?=\d)/g, '−');
  return { ...n, line: `${feel}.`, where: `Would fit in at ${n.places[0]}, ${n.places[1]} or ${n.places[2]}.`, tip };
}

// ---------- big numbers in plain words ----------
const ILL = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion', 'vigintillion'];
export const commas = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export function words(n) {
  n = BigInt(n);
  const s = n.toString();
  if (s.length <= 6) return commas(n);
  const g = Math.floor((s.length - 1) / 3);
  if (g >= ILL.length) { const e = s.length - 1; return `${s[0]}.${s.slice(1, 3)} × 10^${e}`; }
  const lead = s.slice(0, s.length - g * 3), dec = s.slice(lead.length, lead.length + (3 - lead.length) + (lead.length === 3 ? 1 : 0));
  return `${lead}${dec ? '.' + dec : ''} ${ILL[g]}`;
}
export const log10 = n => { const s = BigInt(n).toString(); return s.length - 1 + Math.log10(parseFloat(s[0] + '.' + (s.slice(1, 16) || '0'))); };

const SCALE = [
  [0, 'one plate'], [2, 'about as many as the seats in a restaurant'], [3.3, 'more than the recipes in a thick cookbook'],
  [4.5, 'more than the dinners in a long life'], [6, 'more than the seconds in eleven days'], [7.5, 'more than the seconds in a year'],
  [9.4, 'more than the seconds in a lifetime'], [9.92, 'more than all the people alive'], [11.6, 'more than the stars in our galaxy'],
  [13.6, 'more than the cells in your body'], [17.64, 'more than the seconds since the Big Bang'], [19, 'more than the grains of sand on Earth, by common estimates'],
  [24.3, 'more than the stars in the visible universe, by most estimates'], [25, 'more than the water molecules in a glass'], [28, 'more than the atoms in your body'],
  [31, 'more than all the bacteria on Earth'], [46.7, 'more than the water molecules in the oceans'], [50.2, 'more than the atoms in the whole Earth'],
  [57.1, 'more than the atoms in the Sun'], [80, 'more than the atoms in the visible universe'], [120, 'more than the possible games of chess'],
];
export function comparison(n) {
  const l = log10(n); let out = SCALE[0][1];
  for (const [e, s] of SCALE) if (l >= e) out = s;
  return out;
}
