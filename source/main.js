// The game: screens, input, camera, and the walk from left to right.
import { THREE, roomEnvironment } from './materials.js';
import { clothMaterial } from './cloth.js';
import { BUILDS } from './tailor.js';
import * as E from './engine.js';
import { Wall3D, CW, CH } from './wall.js';
import { Stage, Mirror, Thumbs } from './stage.js';
import { River, fan } from './strands.js';
import { svg } from './icons.js';
import * as A from './audio.js';
import * as Dv from './device.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const { GARMENTS, ROWS, GROUPS, COLOURS, SCORES, commas, words, cap } = E, rowOf = q => ROWS[GARMENTS[q.b].row];
const GLAZES = ['#5c1430', '#1b2f6b', '#0e5446', '#4c1f62', '#86380f', '#0c5164', '#665510', '#6e1717'], glazeAt = i => GLAZES[i % GLAZES.length];
const still = /[?&]still/.test(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- saved between visits: only numbers, never pictures ----------
const KEY = 'hilberts_wardrobe_v1';
const save = { book: [], worn: [], cols: [], rack: 'all', w: 0, picks: 5, build: 'straight', sound: true, shows: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* private window */ }
if (!BUILDS[save.build]) save.build = 'straight';
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage is off */ } }, learn = (list, v) => { if (!save[list].includes(v)) save[list].push(v); };

// ---------- renderer ----------
const gl = $('#gl'), renderer = Dv.firstLight(() => new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'high-performance' }));
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.04; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let ratio = Math.min(2, devicePixelRatio || 1); if (still) ratio = 1;
const scene = new THREE.Scene(), env = roomEnvironment(renderer); scene.environment = env; scene.environmentIntensity = .6; scene.background = new THREE.Color('#1b0b16');
const cam = new THREE.PerspectiveCamera(36, 1, .1, 80), sun = new THREE.DirectionalLight('#fff0dc', 2.4); sun.castShadow = true; sun.shadow.mapSize.setScalar(Dv.touch ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .022; sun.shadow.radius = 5; scene.add(sun, sun.target, new THREE.HemisphereLight('#fffaf6', '#6c5560', .5));
const cloth = clothMaterial(), wall = new Wall3D(scene, { cloth }); wall.slow = still; const stage = new Stage(scene, cloth), S0 = -1.7, SZ = 5.2; stage.g.position.set(0, S0, SZ);
const mirror = new Mirror(renderer, env, cloth), thumbs = new Thumbs(renderer, env, cloth), river = new River($('#river'));

// ---------- state ----------
const G = { mode: 'title', set: { rack: save.rack, w: save.w }, picks: save.picks, build: save.build, path: [], w: null, guide: null, hist: [], left: [], total: 1n, opt: null, note: null, ticket: null };
const V = { dist: 12.9, distT: 12.9, stage: 0, stageT: 0, reveal: 0, revealT: 0, ox: 0, oy: 0, vx: 6, vy: 3, W: 1, H: 1, cell: 200, par: [0, 0], parT: [0, 0], half: [3.4, 3.4], top: 2.8 };
const M = { vx: 0, vy: 0, drag: null, wheel: 0, anim: null, focus: { r: 0, c: 0 }, moved: 0 };
let leads = [], leadJob = [], leadGrow = 0, dirty = true, tTicket = 0, tLead = 0, clock = 0; const thumbJobs = [];
const picked = () => G.path.length, mod = (a, n) => ((a % n) + n) % n, left = () => G.picks - picked(), waysFrom = p => E.ways(G.set.rack, E.stateOf(G.set, p), G.picks - p.length);
function resize() { V.W = innerWidth; V.H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(V.W, V.H, false); cam.aspect = V.W / V.H; V.shape = Dv.shape(); V.narrow = V.shape === 'tall'; V.side = V.shape === 'side'; wall.cap = Dv.touch || V.shape !== 'wide' ? 110 : 190; dirty = true; layoutRail(); glasses(); }
function camera(dt) {
  const k = Math.min(1, dt * 3.4); V.dist += (V.distT - V.dist) * Math.min(1, dt * 4); V.stage += (V.stageT - V.stage) * Math.min(1, dt * (V.stageT > V.stage ? 1.5 : 2.2)); if (Math.abs(V.stageT - V.stage) < .002) V.stage = V.stageT;
  for (const i of [0, 1]) V.par[i] += (V.parT[i] - V.par[i]) * k; const s = V.stage * V.stage * (3 - 2 * V.stage), mix = (a, b) => a + (b - a) * s, far = (V.narrow ? 11.6 : 6.15) + Math.max(0, (stage.tall || 1.8) - 1.93) * (V.narrow ? 5 : 2.6);
  cam.position.set(mix(V.par[0] * .55, V.par[0] * .35), mix(V.par[1] * .35 + .1, S0 + 1.62 + V.par[1] * .2), mix(V.dist, SZ + far)); cam.lookAt(mix(V.par[0] * .12, 0), mix(0, S0 + 1.24), mix(0, SZ));
  const pick = G.mode === 'pick'; if (!M.anim?.spin) V.distT = pick ? V.base : V.home; const oxW = V.narrow ? 0 : V.side ? (pick ? V.midX : 0) : pick ? 130 : G.mode === 'title' ? -V.W * .1 : 0, oyW = V.room ? (pick ? V.midY : 0) : pick ? (V.H > 840 ? 84 : 34) : 0, oxS = V.narrow ? 0 : V.side ? V.menuX : Math.min(250, V.W * .165), oyS = V.narrow ? V.H * (V.H < 741 ? .275 : .26) : V.side ? 8 : 34;
  V.ox += (mix(oxW, oxS) - V.ox) * k; V.oy += (mix(oyW, oyS) - V.oy) * k; if (still) { V.ox = mix(oxW, oxS); V.oy = mix(oyW, oyS); } cam.setViewOffset(V.W, V.H, V.ox, V.oy, V.W, V.H); cam.updateMatrixWorld();
  const tan = Math.tan(cam.fov * Math.PI / 360), a = tan * V.dist; V.vy = a / CH + .75 + Math.abs(V.oy) / V.H * 2 * a / CH; V.vx = a * cam.aspect / CW * .9 + .6 + Math.abs(V.ox) / V.W * 2 * a * cam.aspect / CW; if (V.stage > .3) { V.vy = V.narrow ? 3 : 2.1; V.vx = V.narrow ? 3.4 : 5; }
  const cd = tan * (far - 1.55); V.half = [cd * cam.aspect * (1 - 2 * V.ox / V.W) + .1, cd * cam.aspect * (1 + 2 * V.ox / V.W) + .1]; V.top = 1.24 + (1.62 - 1.24) * 1.55 / far + cd * (1 - 2 * V.oy / V.H * 1) + .12; if (V.narrow) V.top = 1.24 + cd * (1 + 2 * -V.oy / V.H) + .5;
  const L = V.stage > .5; sun.position.set(L ? -3.6 : -4.2, L ? 4.8 : 7, 13); sun.target.position.set(0, L ? S0 + 1.1 : 0, L ? SZ : 0); const c = sun.shadow.camera, sx = L ? 4 : a * cam.aspect + 2.4, sy = L ? 3.4 : a + 3; if (c.right !== sx) { c.left = -sx; c.right = sx; c.top = sy; c.bottom = -sy; c.near = 1; c.far = 34; c.updateProjectionMatrix(); }
}
const pv = new THREE.Vector3();
function screen(r, c, dy = 1.35, z = 0) { const q = wall.place(r, c, z); pv.set(q.x, q.y + dy, q.z).project(cam); return { x: (pv.x + 1) / 2 * V.W, y: (1 - pv.y) / 2 * V.H, ok: pv.z < 1 }; }

// ---------- moving along the wall ----------
function glide(r, c, ms = 460, done) { M.anim = { r0: wall.py, c0: wall.px, r1: r, c1: c, t: 0, ms: calm ? 1 : ms, f: t => 1 - Math.pow(1 - t, 3), done }; M.vx = M.vy = 0; }
function spin() {
  if (G.mode !== 'pick' || M.anim?.spin) return; A.wake(); A.spin(); const t = E.randomSpot(G.w), c = Math.round(wall.px) + 60 + t.c, r = Math.round(wall.py) + mod(t.r - Math.round(wall.py), G.w.rows.length); for (let a = -1; a <= 1; a++) for (let b = -2; b <= 2; b++) wall.queue.push(G.w.at(r + a, c + b));
  if (calm || still) { wall.px = c; wall.py = r; settle(); return; }
  const c0 = wall.px, r0 = wall.py; M.anim = { spin: 1, t: 0, ms: 2500, run(k) { // rush off, jump far while everything is a blur, coast in
    if (k < .24) { const q = k / .24; wall.px = c0 + 11 * q * q; wall.py = r0 + Math.sin(q * 1.5) * .15; } else { const q = 1 - Math.pow(1 - (k - .24) / .76, 3.6); wall.px = c - 34 * (1 - q); wall.py = r - 2 * (1 - q); } V.distT = V.base * (1 + .43 * Math.sin(Math.PI * Math.min(1, k * 1.12))); wall.fast = k > .1 && k < .72; }, done() { wall.fast = false; wall.px = c; wall.py = r; settle(); } }; $('#ticket').classList.add('busy'); hideLeads();
}
function settle() { wall.px = Math.round(wall.px); wall.py = Math.round(wall.py); M.anim = null; focusOn(wall.py, wall.px, true); }
function focusOn(r, c, force) { if (!force && r === M.focus.r && c === M.focus.c) return; M.focus = { r, c }; if (G.mode !== 'pick') return; if (!wall.fast) A.tick(c + r * 3); tTicket = .06; tLead = .5; hideLeads(); }
function move(dt) {
  if (M.anim) { const a = M.anim; a.t += dt * 1000; const k = Math.min(1, a.t / a.ms); if (a.run) a.run(k); else { const f = a.f(k); wall.px = a.c0 + (a.c1 - a.c0) * f; wall.py = a.r0 + (a.r1 - a.r0) * f; } if (k >= 1) { M.anim = null; if (a.done) a.done(); else settle(); } }
  else if (G.mode === 'title') { wall.px += dt * .26; wall.py += dt * .04; }
  else if (!M.drag) { wall.px += M.vx * dt; wall.py += M.vy * dt; const fr = Math.pow(.04, dt); M.vx *= fr; M.vy *= fr; M.wheel -= dt; if (M.wheel <= 0) { const s = Math.min(1, dt * 9), qx = Math.round(wall.px + M.vx * .12), qy = Math.round(wall.py + M.vy * .12); if (Math.abs(M.vx) < 2.4) { wall.px += (qx - wall.px) * s; if (Math.abs(M.vx) < .5) M.vx = 0; } if (Math.abs(M.vy) < 2.4) { wall.py += (qy - wall.py) * s; if (Math.abs(M.vy) < .5) M.vy = 0; } } }
  if (!M.anim?.spin) wall.fast = Math.abs(M.vx) > 13 || !!M.anim?.travel && M.anim.mid; if (G.mode === 'pick' && !M.anim?.travel) focusOn(Math.round(wall.py), Math.round(wall.px));
}

// ---------- a round of the game ----------
function counts() { const T = E.log10(G.total); G.left = [1]; for (let i = 1; i <= picked(); i++) G.left.push(Math.max(0, E.log10(waysFrom(G.path.slice(0, i)) || 1n) / T)); }
function begin() {
  A.wake(); A.music(save.sound); G.mode = 'pick'; G.path = []; G.guide = null; G.hist = []; G.total = E.totalOutfits(G.set, G.picks); G.w = E.makeWall(G.set, [], G.picks, Math.floor(Math.random() * 1e9)); V.stageT = 0; V.revealT = 0; wall.dim = 0;
  wall.setWing(G.w, glazeAt(0)); tint(glazeAt(0)); const t = E.randomSpot(G.w); wall.px = t.c; wall.py = t.r; show('pick'); counts(); buildRail(); hud(); settle(); Dv.address();
}
const DAY = { w1: ['hot', 'A hot day'], w2: ['cold', 'A cold day'], f1: ['tie', 'Dressed up'], f2: ['tee', 'Dressed down'] };
function hud() {
  const n = picked() + 1, S = G.picks, o = E.optionsAt(G.set, G.path, left()); G.opt = o; countTo(o.ahead); const last = G.path[G.path.length - 1];
  $('#ask').textContent = G.guide ? `Pick ${n} of ${S}: your path is the lit one.` : n === 1 ? `Pick ${n} of ${S}: what goes on first?` : o.rows.length === 1 && ['top', 'bottom', 'feet'].includes(ROWS[o.rows[0].row].id) ? `Pick ${n} of ${S}: it still needs ${{ top: 'a top', bottom: 'bottoms', feet: 'shoes' }[ROWS[o.rows[0].row].id]}.` : n === S ? `Pick ${n} of ${S}: one last thing before the curtain opens.` : `Pick ${n} of ${S}: and with the ${GARMENTS[last.b].name.toLowerCase()}?`;
  $('#words').innerHTML = `<b>${words(o.ahead)}</b> outfits still possible<span class="cmp">, ${E.comparison(o.ahead)}</span>.`; const gs = o.rows.reduce((s, r) => s + r.list.length, 0), nc = E.coloursAt(o.k); $('#mn').innerHTML = `On this wall: <b>${gs}</b> garments in <b>${nc}</b> colours${n > 1 ? ` that go with ${esc(COLOURS[last.c][0])}` : ''}, <b>${commas(o.choices)}</b> choices.`;
  const open = new Set(o.rows.map(r => r.row)), on = new Set(G.path.map(q => GARMENTS[q.b].row)), st = o.st, day = [st.w && DAY['w' + st.w], st.f && DAY['f' + st.f]].filter(Boolean);
  $('#slots').innerHTML = ROWS.map((r, i) => { const s = on.has(i) && !(r.id === 'pin') ? 'on' : open.has(i) ? '' : 'shut'; return `<i class="${s}" title="${r.name}: ${s === 'on' ? 'worn' : s ? 'closed by your picks' : 'open'}">${svg(r.icon, 19)}</i>`; }).join('') + day.map(d => `<span class="day" title="${d[1]}">${svg(d[0], 17)}${d[1]}</span>`).join(''); $('#back').disabled = !G.hist.length; dirty = true; save.now = G.path.length ? { set: { ...G.set }, picks: G.picks, path: [...G.path] } : null; keep(); measure();
}
const fit = (n, px, room) => Math.max(.3, Math.min(1, room / (n * px * .54)));
let cFrom = 0, cTo = 0n, cShow = '', cT = 1; function countTo(n) { cTo = BigInt(n); cFrom = cShow ? cShow.length : 0; cT = 0; }
function countTick(dt) {
  if (cT >= 1) return; cT = Math.min(1, cT + dt / (calm || still ? .001 : 1.1)); const s = cTo.toString(), L0 = Math.max(cFrom, s.length), L = Math.round(s.length + (L0 - s.length) * Math.pow(1 - cT, 2)), fixed = Math.floor(cT * s.length); let t = ''; for (let i = 0; i < L; i++) t += cT >= 1 || (i < fixed && L === s.length) ? s[i] : String(Math.floor(Math.random() * 9) + (i ? 0 : 1)); cShow = t;
  const c = t.replace(/\B(?=(\d{3})+(?!\d))/g, ','), e = $('#count'); e.textContent = c; e.style.setProperty('--fs', fit(c.length, V.side ? 22 : V.narrow ? V.H < 741 ? 24 : 26 : 46, V.room || Math.min(1000, V.W - 300)));
}
const article = b => { const n = GARMENTS[b].name.toLowerCase(); return `The ${n}`; };
function commit() {
  if (G.mode !== 'pick' || M.anim) return; const f = M.focus, d = wall.dataAt(f.r, f.c), was = G.opt; A.wake(); A.choose(picked()); fly(f, d); if (!onGuide(d)) G.guide = null; G.hist.push(here()); G.path = [...G.path, pure(d)]; learn('worn', d.b); learn('cols', d.c); keep(); hideLeads(); if (picked() >= G.picks) return serve(); nextWing();
  const o = G.opt, own = GARMENTS[d.b].row, open = new Set(o.rows.map(r => r.row)), shut = was.rows.map(r => r.row).filter(r => r !== own && !open.has(r)).map(r => ROWS[r].name.toLowerCase()), day = o.st.w !== was.st.w ? (o.st.w === 1 ? 'hot day, so winter things are put away' : 'cold day, so beach things are put away') : o.st.f !== was.st.f ? (o.st.f === 1 ? 'smart evening, so gym things are put away' : 'casual day, so black tie is put away') : '';
  const gone = 100 - Number(o.ahead * 10000000000n / was.ahead) / 1e8, nc = E.coloursAt(o.k), c0 = E.coloursAt(was.k); toast(`${day ? `${article(d.b)} made it a ${day}. ` : ''}${shut.length ? `No room left for: ${shut.join(', ')}. ` : ''}${nc < c0 ? `${nc} colours go with ${esc(COLOURS[d.c][0])}. ` : ''}${gone > 99.9999 ? 'More than 99.9999' : gone.toFixed(gone > 99 ? 4 : 1)}% of the outfits are gone. <b>${words(o.ahead)}</b> remain.`);
}
const pure = d => ({ b: d.b, c: d.c, p: d.p, f: d.f, t: d.t, k: picked() });
function nextWing() {
  const w = E.makeWall(G.set, G.path, left(), Math.floor(Math.random() * 1e9)); G.w = w; const gz = glazeAt(picked()), edge = Math.ceil(wall.px + V.vx) + 1, to = edge + Math.ceil(V.vx) + 3; wall.addWing(w, gz, edge); $('#ticket').classList.add('busy'); counts(); buildRail(); hud(); tint(gz); mirror.set(G.path, G.build);
  const c0 = wall.px, r0 = wall.py; let r1 = Math.round(wall.py); const gd = guided(w, r1); if (gd) { r1 = gd.r; wall.override(r1, to, gd.d); }
  const a = { travel: 1, t: 0, ms: calm || still ? 1 : 1500, run(k) { const q = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; wall.px = c0 + (to - c0) * q; wall.py = r0 + (r1 - r0) * q; a.mid = k > .3 && k < .62; }, done() { wall.fast = false; wall.onlyWing(w); wall.clearEdits(r1 + ',' + to); settle(); } }; M.anim = a;
}
function goBack(n = 1) {
  if (!G.hist.length || (M.anim && !M.anim.spin)) return; A.back(); let h; while (n-- > 0 && G.hist.length) h = G.hist.pop(); const cur = G.w, gz0 = glazeAt(picked()), wasDone = G.mode === 'done'; G.path = h.path; G.w = h.w; G.mode = 'pick'; const gz = glazeAt(picked()); hideLeads(); $('#ticket').classList.add('busy');
  if (wasDone) { V.stageT = 0; V.revealT = 0; wall.setWing(h.w, gz); wall.px = h.c; wall.py = h.r; show('pick'); counts(); buildRail(); hud(); tint(gz); wall.override(h.r, h.c, h.d); settle(); return; }
  const K = Math.ceil(V.vx) * 2 + 4, px = Math.round(wall.px), py = Math.round(wall.py); wall.segs = []; wall.edits?.clear(); wall.addWing(h.w, gz, -1e9); wall.addWing(cur, gz0, h.c + Math.ceil(V.vx) + 2, px - (h.c + K), py - h.r); wall.reset(); wall.override(h.r, h.c, h.d); const from = h.c + K; wall.px = from; wall.py = h.r; counts(); buildRail(); hud(); tint(gz);
  const a = { travel: 1, t: 0, ms: calm || still ? 1 : 1100, run(k) { const q = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; wall.px = from + (h.c - from) * q; a.mid = k > .3 && k < .6; }, done() { wall.fast = false; wall.onlyWing(h.w); settle(); } }; M.anim = a;
}
function carry() { // pick up an unfinished outfit, with every earlier wall ready behind it
  const now = save.now; if (!now) return begin(); try {
    A.wake(); A.music(save.sound); G.set = { ...now.set }; G.picks = now.picks; const hist = []; now.path.forEach((d, i) => { const path = now.path.slice(0, i), w = E.makeWall(G.set, path, G.picks - i, 100 + i), r = w.rows.findIndex(x => x.row === GARMENTS[d.b].row && x.list.includes(d.b)); if (r >= 0) hist.push({ w, r, c: 0, d, path }); });
    G.guide = null; G.path = [...now.path]; G.hist = hist.length === G.path.length ? hist : []; G.total = E.totalOutfits(G.set, G.picks); G.w = E.makeWall(G.set, G.path, left(), Math.floor(Math.random() * 1e9)); G.mode = 'pick'; V.stageT = V.revealT = 0; wall.dim = 0; const gz = glazeAt(picked()), t = E.randomSpot(G.w); wall.setWing(G.w, gz); wall.px = t.c; wall.py = t.r; show('pick'); counts(); buildRail(); hud(); tint(gz); settle();
  } catch { save.now = null; keep(); begin(); }
}
function finishForMe() { if (G.mode !== 'pick' || M.anim) return; A.wake(); jump(E.finishRandomly(G.set, G.path, G.picks)); }
const here = () => { const f = M.focus; return { w: G.w, r: f.r, c: f.c, d: wall.dataAt(f.r, f.c), path: G.path }; };
function jump(p) { const h = G.hist.length === picked() ? [...G.hist, here()] : []; openOutfit(p, h); } // straight to an outfit, with a way back
function openOutfit(p, hist = []) { G.hist = hist; G.guide = null; G.path = p; G.picks = p.length; G.mode = 'pick'; G.total = E.totalOutfits(G.set, G.picks); for (const q of p) { learn('worn', q.b); learn('cols', q.c); } serve(); }

// ---------- the curtain ----------
function serve() {
  G.mode = 'done'; M.anim = null; wall.fast = false; const p = G.path; stage.set(p, G.build); G.note = E.outfitNote(p); G.ticket = E.ticketOf(p); save.shows++; keep(); hideLeads(); counts(); buildRail(); countTo(1n); show('done'); $('#menu').classList.remove('in');
  const gz = glazeAt(picked()); wall.setWing(E.pathWall(p), gz); wall.px = 0; wall.py = 1; M.focus = { r: 1e6, c: 1e6 }; tint(gz); stage.g.visible = true; V.stageT = 1; V.reveal = 0; V.revealT = 0; clearTimeout(serve.t); clearTimeout(serve.u); menu();
  const go = () => { V.revealT = 1; A.curtain(); A.tune(p.map(q => q.b * 3 + q.c).concat([Number(G.ticket % 7n)])); serve.u = setTimeout(() => $('#menu').classList.add('in'), calm || still ? 0 : 900); }; if (still) { V.stage = 1; V.reveal = 1; go(); } else serve.t = setTimeout(go, calm ? 100 : 1500);
  save.now = null; keep(); Dv.address('#ticket-' + G.ticket);
}
const BAR = ['#d2542c', '#5a4a9c', '#3c86a8', '#5c8a4a', '#c4326c', '#c4962c'];
function menu() {
  const p = G.path, n = G.note, more = E.optionsAt(G.set, p, 1).ahead || E.optionsAt(E.ALL, p, 1).ahead, saved = save.book.includes(String(G.ticket));
  $('#menu').innerHTML = `<div class="scroll"><h2>${esc(n.title)}</h2><p class="withs">${esc(n.line)}</p><p class="taste">${esc(n.where)}</p>
    <div class="bars">${SCORES.map((x, i) => `<div><span>${x}</span><i><b style="width:${Math.round(n.s.vals[i] / 5 * 100)}%;background:${BAR[i]}"></b></i></div>`).join('')}</div><p class="tip">${esc(n.tip)}</p>
    <h3>What you are wearing</h3><ol>${p.map((q, i) => `<li><canvas data-i="${i}" width="120" height="120"></canvas><div><small>${esc(rowOf(q).phrase)}</small><b>${esc(cap(E.describe(q).full))}</b><p>${esc(GARMENTS[q.b].note)}</p></div></li>`).join('')}</ol>
    <h3>Cloakroom ticket</h3><p class="room">${commas(G.ticket)}</p><p class="tiny">This number is the whole outfit. Hand it in on any copy of the game and the same clothes come back.</p>
    <div class="next"><button data-a="prev">Ticket before</button><button data-a="nextr">Ticket after</button><button data-a="copy">Copy number</button>${Dv.web ? '<button data-a="share">Send a link</button>' : ''}<button data-a="build">${svg('figure', 17)} Figure: ${BUILDS[G.build].name}</button></div></div>
    <div class="acts"><button class="go" data-a="more">Keep dressing</button><button data-a="save" ${saved ? 'disabled' : ''}>${saved ? 'In your lookbook' : 'Save to lookbook'}</button>${G.hist.length ? `<button data-a="undo">${G.hist.length === picked() ? 'Change the last pick' : 'Back to the wall'}</button>` : ''}<button data-a="new">New outfit</button><p>One outfit is on the plinth, but it is never the end: one more pick opens <b>${words(more)}</b> others.</p></div>`;
  p.forEach((q, i) => thumbJobs.push(() => { const c = $(`#menu canvas[data-i="${i}"]`); if (c) c.getContext('2d').drawImage(thumbs.piece(q), 0, 0, 120, 120); }));
}
function menuAct(a) {
  if (a === 'more') { A.choose(3); const p = G.path; G.picks = p.length + 1; if (G.hist.length !== picked()) G.hist = []; G.guide = null; V.stageT = 0; V.revealT = 0; G.mode = 'pick'; if (E.optionsAt(G.set, p, 1).ahead === 0n) G.set = { ...E.ALL }; G.total = E.totalOutfits(G.set, G.picks); G.w = E.makeWall(G.set, p, 1, Math.floor(Math.random() * 1e9)); const gz = glazeAt(picked()); wall.setWing(G.w, gz); const t = E.randomSpot(G.w); wall.px = t.c; wall.py = t.r; show('pick'); counts(); buildRail(); hud(); tint(gz); settle(); }
  if (a === 'save') { save.book.unshift(String(G.ticket)); keep(); A.choose(5); menu(); $('#menu').classList.add('in'); toast(`Saved. Your lookbook holds ${save.book.length} ${save.book.length === 1 ? 'outfit' : 'outfits'} in ${bytes()}.`); badge(); }
  if (a === 'undo') goBack(); if (a === 'new') begin(); if (a === 'build') { nextBuild(); stage.set(G.path, G.build); const y = $('#menu .scroll').scrollTop; menu(); $('#menu .scroll').scrollTop = y; }
  if (a === 'prev' || a === 'nextr') { const r = G.ticket + (a === 'prev' ? -1n : 1n); if (r > 0n) openOutfit(E.outfitOf(r)); } if (a === 'copy') copy(String(G.ticket), 'Ticket number copied.'); if (a === 'share') Dv.share(G.note.title, '#ticket-' + G.ticket, u => copy(u, 'Link copied.'));
}
const bytes = () => { const n = save.book.reduce((s, r) => s + r.length + 3, 0); return n < 1000 ? n + ' bytes' : (n / 1000).toFixed(1) + ' KB'; };
async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg); } catch { const a = el('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); toast(msg); } }
function nextBuild() { const k = Object.keys(BUILDS); G.build = save.build = k[(k.indexOf(G.build) + 1) % k.length]; keep(); A.tick(3); buildLabel(); reflect(); }
const buildLabel = () => { $('#bBuild').innerHTML = svg('figure', 16) + `<span>${BUILDS[G.build].name}</span>`; $('#bBuild').setAttribute('aria-label', `Figure: ${BUILDS[G.build].name}. Change`); };

// ---------- mirror ----------
const GL = { glass: [0, 0], hero: [0, 0], next: 0, name: '' }; let reflectJob = false;
function glasses() { for (const k of ['glass', 'hero']) { const e = $('#' + k); GL[k] = [e.clientWidth, e.clientHeight]; } }
const litPath = () => [...G.path, pure(wall.dataAt(M.focus.r, M.focus.c))];
function reflect() { reflectJob = true; }
function mirrors(dt) {
  if (G.mode === 'title') { if (!GL.hero[0]) return; if ((GL.next -= dt) <= 0) { GL.next = 3.6; const p = E.randomOutfit(G.set, G.picks); mirror.set(p, G.build, .8); $('#heron').textContent = E.outfitName(p).title; } mirror.draw($('#hero'), dt, ...GL.hero); return true; }
  if (G.mode !== 'pick' || $('#peek').open) return; if (reflectJob && !M.anim?.travel && !M.anim?.spin) { reflectJob = false; mirror.set(litPath(), G.build); } mirror.draw($('#glass'), dt, ...GL.glass); return true;
}

// ---------- ticket: fine control over the pick ----------
function ticket() {
  const f = M.focus, d = wall.dataAt(f.r, f.c), s = E.describe(d), g = s.g, R = ROWS[g.row], gp = GROUPS[g.group], T = $('#ticket'), pal = G.w.pal; T.classList.remove('busy'); T.style.setProperty('--ink', R.ink); $('#what').innerHTML = `<em>${svg(R.icon, 26)}${esc(R.phrase)}</em> <strong>${esc(s.full)}</strong>`; $('#note').textContent = g.note;
  const nice = l => l.map(x => x.replace(/-/g, ' ')); setDial('c', 'Colour', nice(pal.map(c => COLOURS[c][0])), Math.max(0, pal.indexOf(d.c)), COLOURS[d.c][1]); setDial('p', s.labels[0], nice(gp.pat), d.p); setDial('f', s.labels[1], nice(gp.fab), d.f); setDial('t', s.labels[2], gp.fit, d.t); $('#use').innerHTML = picked() + 1 === G.picks ? 'Put it on<span class="lg"> and open the curtain</span>' : 'Put it on'; measure(); reflect();
}
function dial(n, val) { const f = M.focus, d = wall.dataAt(f.r, f.c); wall.override(f.r, f.c, { ...d, [n]: n === 'c' ? G.w.pal[val] : val }); A.tick(val); ticket(); tLead = .55; hideLeads(); }
const D = {}, measure = () => { document.documentElement.style.setProperty('--tk', $('#ticket').offsetHeight + 'px'); Dv.fitBand(V, CH, cam.fov); dirty = true; };
for (const n of ['c', 'p', 'f', 't']) { // four dials: arrow buttons (hold to run), a swipe on the word, or the keyboard
  const e = el('div', 'dial', `<button class="ar" tabindex="-1">${svg('prev', 22)}</button><div class="val" role="spinbutton" tabindex="0" aria-valuemin="1"><small></small><b></b></div><button class="ar" tabindex="-1">${svg('next', 22)}</button>`), [L, V0, R] = e.children; $('#dials').append(e); D[n] = { e, L, V: V0, R, list: [], i: 0 };
  for (const [b, dir] of [[L, -1], [R, 1]]) { let t = 0; const stop = () => { clearTimeout(t); t = 0; }; b.onpointerdown = ev => { if (ev.button) return; ev.preventDefault(); A.wake(); b.setPointerCapture(ev.pointerId); nudge(n, dir); const rep = ms => { t = setTimeout(() => { nudge(n, dir); rep(125); }, ms); }; rep(420); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = ev => { if (ev.detail === 0) nudge(n, dir); }; b.oncontextmenu = ev => ev.preventDefault(); }
  let sx = null; V0.onpointerdown = ev => { sx = ev.clientX; V0.setPointerCapture(ev.pointerId); A.wake(); }; V0.onpointermove = ev => { if (sx === null) return; const dx = ev.clientX - sx; if (Math.abs(dx) > 30) { nudge(n, dx < 0 ? 1 : -1); sx = ev.clientX; } }; V0.onpointerup = V0.onpointercancel = () => { sx = null; };
  V0.onkeydown = ev => { const k = ev.key, all = $$('#dials .val'), at = all.indexOf(V0); if (k === 'ArrowLeft' || k === 'ArrowRight') nudge(n, k === 'ArrowLeft' ? -1 : 1); else if (k === 'ArrowUp' || k === 'ArrowDown') all[mod(at + (k === 'ArrowUp' ? -1 : 1), 4)].focus(); else if (k === 'Escape') V0.blur(); else return; ev.preventDefault(); ev.stopPropagation(); };
}
function setDial(n, label, list, i, sw) { const q = D[n]; q.list = list; q.i = i; const one = list.length < 2; q.e.classList.toggle('one', one); q.L.disabled = q.R.disabled = one; q.L.setAttribute('aria-label', `Previous ${label.toLowerCase()}`); q.R.setAttribute('aria-label', `Next ${label.toLowerCase()}`); const [sm, b] = q.V.children, t = cap(list[i]); sm.innerHTML = `${sw ? `<i class="sw" style="background:${sw}"></i>` : ''}${label}${one ? '' : ` <i>${i + 1} of ${list.length}</i>`}`; b.textContent = t; q.V.classList.toggle('tinted', !!sw); if (sw) q.V.style.setProperty('--sw', sw); b.className = t.length > 14 ? 'long' : ''; Dv.fitWord(b, V.shape !== 'wide'); q.V.setAttribute('aria-label', label); q.V.setAttribute('aria-valuenow', i + 1); q.V.setAttribute('aria-valuemax', list.length); q.V.setAttribute('aria-valuetext', t); }
function nudge(n, dir) { const q = D[n]; if (G.mode !== 'pick' || M.anim?.travel || M.anim?.spin || q.list.length < 2) return; if (M.anim) settle(); dial(n, mod(q.i + dir, q.list.length)); if (!calm && !still) q.V.children[1].animate([{ transform: `translateX(${dir * 16}px)`, opacity: .1 }, { transform: 'none', opacity: 1 }], { duration: 150, easing: 'ease-out' }); }

// ---------- where this can lead ----------
function hideLeads() { leads = []; leadJob = []; leadGrow = 0; $('#leads').classList.remove('on'); $('#leads .sub').innerHTML = '&nbsp;'; }
function makeLeads() {
  if (V.room || V.H <= 700) return; const p = litPath(), n = waysFrom(p), out = [], seen = new Set(), want = n === 1n ? 1 : 3; if (n === 1n) { $('#leadh').textContent = 'This is the last piece'; $('#leads .sub').textContent = 'The mirror shows the finished outfit.'; $('#leadlist').innerHTML = ''; tLead = -10; return; }
  for (let i = 0; i < 12 && out.length < want; i++) { const q = E.finishRandomly(G.set, p, G.picks), k = GARMENTS[q[p.length].b].row; if (seen.has(k) && i < 9) continue; seen.add(k); out.push({ p: q, nm: E.outfitName(q) }); }
  leads = out; $('#leadh').textContent = 'Where this can lead'; $('#leads .sub').innerHTML = `${out.length} of <b>${words(n)}</b>`; const L = $('#leadlist'); L.innerHTML = ''; out.forEach(o => { const b = el('button', 'lead', '<canvas width="148" height="264"></canvas>'); b.title = o.nm.title; b.setAttribute('aria-label', `See ${o.nm.title} now`); b.onclick = () => { A.wake(); A.choose(4); jump(o.p); }; L.append(b); leadJob.push(() => { b.firstChild.getContext('2d').drawImage(thumbs.outfit(o.p, G.build), 0, 0, 148, 264); b.classList.add('in'); }); }); $('#leads').classList.add('on');
}

// ---------- five whole paths, laid out from here to the curtain ----------
const peek = { mode: 'lit', sets: [], i: -1, grow: 0, lines: [], t: 0, first: 0 };
const same = (a, b) => a && b && a.b === b.b && a.c === b.c && a.p === b.p && a.f === b.f && a.t === b.t, onGuide = d => !!G.guide && same(G.guide[picked()], d);
function guided(w, near) { const d = G.guide && G.guide[picked()]; if (!d) return null; const n = w.rows.length, at = w.rows.findIndex(r => r.row === GARMENTS[d.b].row && r.list.includes(d.b)); if (at < 0) return null; let off = mod(at - near, n); if (off > n / 2) off -= n; return { r: near + off, d }; }
function openPeek() {
  if (G.mode !== 'pick' || M.anim?.travel || M.anim?.spin || $('#peek').open) return; A.wake(); A.choose(2); if (M.anim) { const a = M.anim; wall.px = a.c1; wall.py = a.r1; } settle(); document.activeElement?.blur?.();
  peek.last = left() === 1; if (peek.last) peek.mode = 'any'; else if (peek.wasLast) peek.mode = 'lit'; peek.wasLast = peek.last; peek.sets = []; peek.i = -1; $('#peek').showModal(); page(1);
}
function page(dir) { if (dir < 0 && peek.i <= 0) return; peek.i += dir; if (!peek.sets[peek.i]) peek.sets[peek.i] = makeSet(); A.tick(peek.i * 2); drawSet(true); }
function makeSet() { // five that differ: another kind of piece next, and another place to wear it
  const base = peek.mode === 'lit' ? litPath() : G.path, out = [], next = new Set(), names = new Set(); for (let t = 0; t < 60 && out.length < 5; t++) { const q = E.finishRandomly(G.set, base, G.picks), nm = E.outfitName(q), nx = GARMENTS[q[base.length].b].row, pl = nm.places[0]; if (names.has(nm.title) || t < 40 && next.has(nx) || t < 25 && names.has(pl)) continue; next.add(nx); names.add(pl).add(nm.title); out.push({ q, nm }); } return out;
}
function drawSet(fresh) {
  const set = peek.sets[peek.i], lit = peek.mode === 'lit', base = lit ? litPath() : G.path, had = base.length, n = waysFrom(base), d = wall.dataAt(M.focus.r, M.focus.c);
  $('#pksub').innerHTML = `${set.length} of <b>${words(n)}</b> that ${lit ? `include the <b>${esc(E.describe(d).name)}</b>` : had ? 'are still open' : 'start anywhere in the cloakroom'}`; $$('#pktabs button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.m === peek.mode); b.disabled = peek.last && b.dataset.m === 'lit'; }); $('#pkn').textContent = `Set ${peek.i + 1}`; $('#pkprev').disabled = peek.i === 0;
  const P = $('#peek'), cols = G.picks - had; P.style.setProperty('--cols', cols); P.classList.toggle('many', cols > 5); const T = $('#trunk'); T.innerHTML = '';
  if (!had) T.append(el('div', 'tk', `<span class="door">${svg('rail', 30)}</span><p><b>The whole cloakroom</b>Pick 1 is open</p>`)); base.forEach((s, i) => { const e = el('div', 'tk' + (lit && i === had - 1 ? ' lit' : ''), `<canvas width="120" height="120"></canvas><p><b>${esc(rowOf(s).phrase)}</b>${esc(cap(E.describe(s).name))}</p>`); T.append(e); thumbJobs.push(() => e.querySelector('canvas').getContext('2d').drawImage(thumbs.piece(s), 0, 0, 120, 120)); });
  const L = $('#pks'); L.innerHTML = ''; set.forEach(({ q, nm }, i) => { const row = el('li', 'pr'), all = q.slice(had); row.style.setProperty('--i', i); row.innerHTML = `<div class="strip">${all.map((s, k) => `<div class="ps" style="--k:${k};--el:${rowOf(s).ink}"><span class="pic"><canvas width="132" height="132"></canvas><em>${svg(rowOf(s).icon, 17)}</em></span><p><b>${esc(rowOf(s).phrase)}</b>${esc(cap(E.describe(s).name))}</p></div>`).join('')}<div class="ps end" style="--k:${all.length}"><span class="pic"><canvas width="164" height="284"></canvas></span></div></div><div class="who"><h3>${esc(nm.title)}</h3><p class="via">${all.map((s, k) => { const x = GARMENTS[s.b].name.toLowerCase(); return esc(k ? x : cap(x)); }).join(', ')}</p><div class="btns"><button class="go" data-walk="${i}">Walk it</button><button data-serve="${i}">Wear it now</button></div></div>`;
    L.append(row); const cv = [...row.querySelectorAll('canvas')]; all.forEach((s, k) => thumbJobs.push(() => cv[k].getContext('2d').drawImage(thumbs.piece(s), 0, 0, 132, 132))); thumbJobs.push(() => cv[all.length].getContext('2d').drawImage(thumbs.outfit(q, G.build, 164, 284), 0, 0, 164, 284)); });
  if (fresh) { peek.grow = calm || still ? 1 : 0; $('#pkbody').scrollTop = 0; } peek.first = 2; wire();
}
function wire() { // thread each path through the middle of its pictures
  const box = $('#pkin').getBoundingClientRect(), at = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top, r.width / 2]; }, tk = $$('#trunk canvas, #trunk .door'), root = at(tk[tk.length - 1]), rows = $$('#pks .pr'), H = $('#pkin').scrollHeight, W = box.width, slim = V.W < 860; peek.W = W; peek.H = H;
  const bez = (o, a, b, c, d, n = 26) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } };
  const start = (o, y, x) => { if (slim) { const g = 9; bez(o, root, [g, root[1] + 34], [g, root[1] + 34], [g, Math.max(root[1] + 40, y - 40)]); bez(o, o[o.length - 1], [g, y - 6], [g, y], [x, y]); } else bez(o, root, [root[0] + (x - root[0]) * .5, root[1]], [root[0] + (x - root[0]) * .4, y], [x, y], 40); };
  peek.lines = rows.map(r => { const s = [...r.querySelectorAll('.pic')].map(at), o = [[root[0], root[1]]]; start(o, s[0][1], s[0][0]); for (let i = 1; i < s.length; i++) bez(o, s[i - 1], [(s[i - 1][0] + s[i][0]) / 2, s[i - 1][1] + 9], [(s[i - 1][0] + s[i][0]) / 2, s[i][1] - 9], s[i], 18); return o; });
  peek.haze = slim ? [] : [...Array(64)].map((_, i) => { const y = (((i * .6180339) % 1) * 1.16 - .08) * H, y2 = y + Math.sin(i * 4.1) * 60, o = [[root[0], root[1]]]; bez(o, root, [root[0] + 170, root[1]], [root[0] + 130, y], [W * .42, y], 24); bez(o, o[o.length - 1], [W * .6, y], [W * .72, y2], [W + 20, y2], 18); return o; });
}
function peekFrame(dt) {
  const cv = $('#pkcv'), d = Math.min(2, devicePixelRatio || 1), { W, H } = peek; if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.height = H + 'px'; } if (!calm) peek.t += dt; peek.grow = Math.min(1, peek.grow + dt / 1.5); const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
  const line = (o, k) => { const n = Math.max(1, Math.floor((o.length - 1) * k)); x.beginPath(); x.moveTo(o[0][0], o[0][1]); for (let i = 1; i <= n; i++) x.lineTo(o[i][0], o[i][1]); x.stroke(); }, g = 1 - Math.pow(1 - peek.grow, 2); x.lineWidth = .8; peek.haze.forEach((o, i) => { x.strokeStyle = i % 3 ? 'rgba(236,196,120,.13)' : 'rgba(251,246,247,.13)'; line(o, g); });
  peek.lines.forEach((o, i) => { const k = Math.max(0, Math.min(1, peek.grow * 1.5 - i * .11)); if (k <= 0) return; x.strokeStyle = 'rgba(217,171,82,.28)'; x.lineWidth = 7; line(o, k); x.strokeStyle = '#e9c069'; x.lineWidth = 2.2; line(o, k); if (k === 1 && !calm) { const t = (peek.t * .2 + i * .37) % 1, p = o[Math.floor(t * (o.length - 1))]; x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(p[0], p[1], 3.4, 0, 7); x.fill(); } });
}
function walk(q) { const lit = peek.mode === 'lit'; $('#peek').close(); G.guide = q; A.choose(picked()); if (lit) return commit(); hud(); const g = guided(G.w, Math.round(wall.py)); if (!g) return; const c = Math.round(wall.px) + 7; wall.override(g.r, c, g.d); glide(g.r, c, 1100); } // light this path, wall after wall
$('#pktabs').onclick = e => { const m = e.target.closest('button:not(:disabled)')?.dataset.m; if (m && m !== peek.mode) { peek.mode = m; peek.sets = []; peek.i = -1; page(1); } };
$('#pks').onclick = e => { const w = e.target.closest('[data-walk]'), s = e.target.closest('[data-serve]'), end = e.target.closest('.end'), row = e.target.closest('.pr'); if (!row) return; const q = peek.sets[peek.i][[...row.parentNode.children].indexOf(row)].q; if (w) walk(q); else if (s || end) { $('#peek').close(); A.choose(4); jump(q); } };
addEventListener('keydown', e => { // caught at the window, so it works wherever the focus is
  if (!$('#peek').open || e.metaKey || e.ctrlKey || e.altKey) return; const b = $$('#pks .go'), at = b.indexOf(document.activeElement); if (e.key === 'ArrowRight') page(1); else if (e.key === 'ArrowLeft') page(-1); else if (e.key === 'ArrowDown') b[(at + 1) % b.length]?.focus(); else if (e.key === 'ArrowUp') b[(at + b.length - (at < 0 ? 0 : 1)) % b.length]?.focus(); else if (e.key === 'p' || e.key === 'P') $('#peek').close(); else return; e.preventDefault(); e.stopPropagation(); }, true);
$('#pktabs').innerHTML = '<button data-m="lit">Through the lit alcove</button><button data-m="any">Through any alcove</button>'; $('#pkprev').innerHTML = svg('prev', 24); $('#pknext').innerHTML = svg('next', 24); $('#pkx').innerHTML = svg('x', 22) + '<span>Close</span>'; $('#bPeek').innerHTML = svg('paths', 20) + '<span><i>See </i>5 paths</span>'; $('#pkprev').onclick = () => page(-1); $('#pknext').onclick = () => page(1); $('#pkx').onclick = () => $('#peek').close(); $('#bPeek').onclick = openPeek; $('#bBuild').onclick = nextBuild; buildLabel();

// ---------- rail ----------
let stops = [];
function buildRail() {
  const R = $('#stations'), n = G.picks; R.innerHTML = ''; const sz = Math.min(118, (V.room ? $('#rail').clientWidth - 12 : V.W - 52) / (n + 1)); R.className = sz < (V.room ? 46 : 88) ? 'tight' : ''; R.style.setProperty('--w', sz + 'px'); R.style.setProperty('--d', Math.max(10, Math.min(V.side ? 32 : V.narrow ? V.H < 741 ? 38 : 42 : 58, sz - 5)) + 'px');
  for (let i = 0; i <= n; i++) { const done = i < picked(), now = i === picked() && G.mode === 'pick', last = i === n, s = el(done && G.hist.length > i ? 'button' : 'div', 'st' + (done ? ' done' : '') + (now ? ' now' : '') + (last ? ' plate' : '')); let lab = '', sub = '';
    if (done) { const q = G.path[i]; s.append(el('canvas')); const c = s.firstChild; c.width = c.height = 120; thumbJobs.push(() => c.getContext('2d').drawImage(thumbs.piece(q), 0, 0, 120, 120)); lab = rowOf(q).name; sub = E.describe(q).name; if (s.tagName === 'BUTTON') { s.title = 'Go back to this pick'; s.onclick = () => goBack(G.hist.length - i); } }
    else if (last) { s.append(el('span', 'dot', svg('figure', 26))); lab = G.mode === 'done' ? 'Dressed' : 'Curtain'; } else { s.append(el('span', 'dot', String(i + 1))); lab = now ? 'Choosing now' : ''; }
    s.append(el('span', 'lb', `<b>${esc(lab)}</b>${sub ? esc(cap(sub)) : ''}`)); if (last && G.mode === 'done') s.classList.add('done'); R.append(s); } layoutRail();
}
function layoutRail() { const R = $('#rail').getBoundingClientRect(); stops = $$('#stations .st').map(s => { const b = s.firstChild.getBoundingClientRect(); return b.left + b.width / 2 - R.left; }); V.rail = R; }
function fly(f, d) { if (calm || still) return; const p = screen(f.r, f.c), c = thumbs.piece(d), st = $$('#stations .st')[picked()]; if (!st) return; const b = st.firstChild.getBoundingClientRect(), e = el('canvas', 'fly'); e.width = e.height = c.width; e.getContext('2d').drawImage(c, 0, 0); document.body.append(e); const s0 = V.cell * .85, s1 = 58; e.animate([{ transform: `translate(${p.x - s0 / 2}px,${p.y - s0 / 2}px)`, width: s0 + 'px', height: s0 + 'px' }, { transform: `translate(${(p.x + b.left) / 2 - s0 / 2}px,${p.y - 90}px) scale(1.05)`, width: s0 + 'px', height: s0 + 'px', offset: .35 }, { transform: `translate(${b.left + b.width / 2 - s1 / 2}px,${b.top + b.height / 2 - s1 / 2}px)`, width: s1 + 'px', height: s1 + 'px' }], { duration: 900, easing: 'cubic-bezier(.5,.1,.3,1)' }).onfinish = () => e.remove(); }

// ---------- row signs ----------
const signs = [];
function rowSigns() {
  const box = $('#rows'); if (G.mode !== 'pick' || V.stage > .3) { box.style.opacity = 0; return; } box.style.opacity = M.anim?.spin || M.anim?.travel ? 0 : 1; const r0 = Math.round(wall.py) - 2;
  for (let i = 0; i < 5; i++) { let s = signs[i]; if (!s) { s = signs[i] = el('div', 'sign'); box.append(s); } const r = r0 + i, R = ROWS[G.w.row(r).row], y = screen(r, wall.px, 1.4).y; s.style.transform = `translateY(${y.toFixed(1)}px) translateY(-50%)`; s.style.opacity = y > V.top0 && y < V.H - V.bot0 ? (r === M.focus.r ? 1 : .82) : 0; s.classList.toggle('on', r === M.focus.r); if (s.k !== R.id) { s.k = R.id; s.innerHTML = `${svg(R.icon, 22)}<span>${esc(R.name)}</span>`; } }
}

// ---------- panels ----------
const show = m => { document.activeElement?.blur?.(); document.body.dataset.mode = m; dirty = true; measure(); setTimeout(() => { layoutRail(); glasses(); measure(); }, 30); glasses(); if (m !== 'title') Dv.entered(); }, tint = c => document.documentElement.style.setProperty('--glaze', c);
let toastT; function toast(h) { const t = $('#toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 6000); }
const badge = () => { $('#nbook').textContent = save.book.length || ''; }, head = t => `<header><h2>${t}</h2><button class="x" aria-label="Close">${svg('back', 20)}Close</button></header>`, opened = d => { if (!d.open) d.showModal(); d.querySelector('.x').onclick = () => d.close(); };
function openBook() {
  const d = $('#dlg'); d.className = 'wide'; d.innerHTML = `${head('Lookbook')}<p class="lead">${save.book.length ? `${save.book.length} saved ${save.book.length === 1 ? 'outfit' : 'outfits'}, stored as ticket numbers in ${bytes()}. The pictures are sewn again each time you look.` : 'Nothing saved yet. When the curtain opens, choose “Save to lookbook”.'}</p><div class="grid"></div>
    <h3>What you have worn so far</h3><table><tr><th>Curtains opened</th><td>${commas(save.shows)}</td></tr><tr><th>Garments worn</th><td>${save.worn.length} of ${GARMENTS.length}</td></tr><tr><th>Colours worn</th><td>${save.cols.length} of ${COLOURS.length}</td></tr></table>`;
  const g = d.querySelector('.grid'), jobs = []; save.book.forEach(r => { const p = E.outfitOf(r); if (!p) return; const n = E.outfitName(p), c = el('div', 'card', `<button class="see"><canvas width="150" height="230"></canvas><b>${esc(n.title)}</b><small>${p.length} pieces, for ${esc(n.places[0])}</small></button><button class="rm">Remove</button>`); c.querySelector('.see').onclick = () => { d.close(); A.wake(); openOutfit(p); }; c.querySelector('.rm').onclick = () => { save.book = save.book.filter(x => x !== r); keep(); badge(); openBook(); }; g.append(c); jobs.push(() => c.querySelector('canvas').getContext('2d').drawImage(thumbs.outfit(p, G.build, 149, 229), 0, 0, 150, 230)); }); thumbJobs.unshift(...jobs); opened(d);
}
function openVisit() {
  const d = $('#dlg'); d.className = ''; d.innerHTML = `${head('Hand in a ticket')}<p class="lead">Every counting number is an outfit, and every outfit has exactly one number. Type any number up to 300 digits.</p><form><label for="rn">Ticket number</label><textarea id="rn" rows="4" inputmode="numeric" spellcheck="false" placeholder="For example 1729"></textarea><p class="err" role="alert"></p><div class="btns"><button class="go">Fetch my clothes</button><button type="button" class="rnd">Make up a number for me</button></div></form>`; opened(d); const ta = d.querySelector('textarea'), er = d.querySelector('.err'); ta.focus();
  d.querySelector('.rnd').onclick = () => { const n = 6 + Math.floor(Math.random() * 40); let s = String(1 + Math.floor(Math.random() * 9)); while (s.length < n) s += Math.floor(Math.random() * 10); ta.value = commas(s); er.textContent = ''; };
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const s = ta.value.replace(/[\s,._]/g, ''); if (!/^\d+$/.test(s) || BigInt(s) < 1n) { er.textContent = 'Use digits only, starting from 1.'; return; } if (s.length > 300) { er.textContent = `That has ${s.length} digits. The cloakroom stops at 300.`; return; } let p = null; try { p = E.outfitOf(BigInt(s)); } catch { /* handled below */ } if (!p) { er.textContent = 'That ticket is past the last rail this copy can reach. Try a shorter number.'; return; } d.close(); A.wake(); A.music(save.sound); openOutfit(p); };
}
function openHelp() {
  const d = $('#dlg'); d.className = 'wide'; let n = 0; const tree = ['Shirt', 'Jumper'].map(a => ['Jeans', 'Skirt'].map(b => ['Trainers', 'Boots', 'Sandals'].map(c => `<tr><td>${++n}</td><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('')).join('')).join(''), T = E.totalOutfits(E.ALL, 5);
  d.innerHTML = `${head('How it works')}
  <h3>Play</h3><table class="keys"><tr><th><span class="kb">Drag, scroll or arrow keys</span><span class="tp">Drag</span></th><td>Move along the wall. Each row is a part of the outfit.</td></tr><tr><th><span class="kb">Space</span><span class="tp">Spin</span></th><td>Spin to a random alcove</td></tr><tr><th><span class="kb">Enter, or click</span><span class="tp">Tap</span> the lit alcove</th><td>Put it on and walk right to the next wall</td></tr><tr><th><span class="kb">Backspace, or a past pick below</span><span class="tp">Back, or tap a past pick below</span></th><td>Go back</td></tr><tr><th>Arrows on the ticket</th><td>Change the colour, pattern, cloth or cut. Hold an arrow to run through, or swipe the word.<span class="kb"> On a keyboard, press 1 to 4, then the left and right keys</span></td></tr><tr><th>The mirror</th><td>Shows the figure in everything so far, plus the lit piece. The button in its corner changes the figure</td></tr><tr><th><span class="kb">P, or </span>See 5 paths</th><td>Lay out five whole pathways, from here to the curtain. Walk one, or wear it at once</td></tr><tr class="kb"><th>Slash key</th><td>Search for a garment</td></tr></table>
  <h3>A wardrobe with 12 outfits</h3><p>Start small. Two tops, two bottoms, three pairs of shoes. That is 2 × 2 × 3 = 12 outfits, and you can number them.</p><div class="scrollx"><table class="mini"><tr><th>Ticket</th><th>Top</th><th>Bottoms</th><th>Shoes</th></tr>${tree}</table></div>
  <p>Seven garments on the rail, twelve outfits. Nobody has to store the twelve. Say “ticket 8” and you can work it out: tickets 7 to 12 have the jumper, 7 to 9 have the jeans, and the second of those has the boots.</p>
  <h3>The same wardrobe, larger</h3><p>This one has ${GARMENTS.length} garments. Each comes in up to ${COLOURS.length} colours and in several patterns, cloths and cuts, which gives ${commas(E.pantrySize(E.ALL))} pieces to start from. With five pieces there are ${commas(T)} outfits, ${E.comparison(T)}.</p><p>The numbering trick still works. Short outfits come first, then longer ones, without end. So ticket 1, ticket 2, ticket 3 and so on never runs out, and no outfit is missed. David Hilbert’s hotel had infinitely many rooms, and this is its cloakroom.</p>
  <h3>Why choices shrink but never reach zero</h3><p>An outfit has to be whole: a top and bottoms, or a one-piece, and shoes. When few picks are left, the wall only offers what is still missing.</p><p>Three more things close as you dress. A filled place closes its row: one hat is enough. A puffer coat makes it a cold day and puts the beach things away, and a dinner jacket does the same to the gym things. And each new colour has to go with the ones you already wear, so 48 colours become 16, then 10, then fewer.</p><p>What never closes is the last row. There is always room for one more badge, so there is always a way on. When the curtain opens you can keep dressing, and the count opens up again.</p>
  <h3>What is real and what is not</h3><p>The notes about clothes are real. The temperature is an estimate: garments are given a warmth in clo, the unit engineers use for clothing, and the total is turned into a comfortable temperature for a gentle walk in dry, still air. The colour rules follow the colour wheel. Taste is yours, and people break these rules beautifully all the time.</p>`; opened(d); d.scrollTop = 0;
}

// ---------- search ----------
const box = $('#search'), hits = $('#hits');
function search() {
  const q = box.value.trim().toLowerCase(); hits.innerHTML = ''; if (!q || G.mode !== 'pick') { hits.hidden = true; return; } const py = Math.round(wall.py), rowAt = b => { for (let i = 0; i < G.w.rows.length; i++) if (G.w.row(py + i).list.includes(b)) return py + i; return null; }, done = () => { box.value = ''; hits.hidden = true; box.blur(); };
  const list = GARMENTS.filter(g => g.name.toLowerCase().includes(q)).map(g => [g.name.toLowerCase().startsWith(q) ? 0 : 1, g]); ROWS.forEach((r, i) => { if (r.name.toLowerCase().startsWith(q)) { const at = G.w.rows.findIndex(x => x.row === i); if (at >= 0) list.push([.5, r, at]); } }); list.sort((a, b) => a[0] - b[0]);
  for (const [, g, at] of list.slice(0, 7)) { const li = el('button', 'hit'); if (at !== undefined) { li.innerHTML = `${svg(g.icon, 18)}<b>${esc(g.name)}</b><small>row</small>`; li.onclick = () => { done(); glide(py + mod(at - py, G.w.rows.length), Math.round(wall.px), 700); }; } else { const r = rowAt(g.id), R = ROWS[g.row]; li.innerHTML = `${svg(R.icon, 18)}<b>${esc(g.name)}</b><small>${r === null ? 'put away' : R.name}</small>`; li.disabled = r === null; li.onclick = () => { done(); const c = G.w.find(r, g.id, wall.px); if (Math.abs(c - wall.px) > 14) wall.px = c - Math.sign(c - wall.px) * 12; glide(r, c, 900); }; } hits.append(li); }
  if (!list.length) hits.append(el('p', 'none', 'Nothing by that name on these rails.')); hits.hidden = false;
}
box.oninput = search; box.onkeydown = e => { if (e.key === 'Enter') { hits.querySelector('button:not(:disabled)')?.click(); e.preventDefault(); } if (e.key === 'Escape') { box.value = ''; hits.hidden = true; box.blur(); } e.stopPropagation(); };

// ---------- input ----------
gl.onpointerdown = e => { A.wake(); gl.setPointerCapture(e.pointerId); M.moved = 0; hits.hidden = true; if (G.mode === 'pick' && !M.anim?.travel) { if (M.anim) { M.anim = null; wall.fast = false; } M.drag = { x: e.clientX, y: e.clientY, t: performance.now() }; M.vx = M.vy = 0; } else if (G.mode === 'done') M.drag = { x: e.clientX, y: e.clientY, spin: 1 }; gl.classList.add('grab'); };
gl.onpointermove = e => { V.parT = calm ? [0, 0] : [(e.clientX / V.W - .5) * 2, -(e.clientY / V.H - .5) * 2]; const d = M.drag; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; M.moved += Math.hypot(dx, dy); d.x = e.clientX; d.y = e.clientY; if (d.spin) { stage.yaw += dx * .008; stage.drag = dx * .0012; return; } const t = performance.now(), dt = Math.max(8, t - d.t) / 1000; d.t = t; const kx = dx / V.cell, ky = dy / (V.cell * CH / CW); wall.px -= kx; wall.py -= ky; M.vx = M.vx * .6 - kx / dt * .4; M.vy = M.vy * .6 - ky / dt * .4; };
gl.onpointerup = gl.onpointercancel = e => { const d = M.drag; M.drag = null; gl.classList.remove('grab'); if (!d || d.spin) return; if (performance.now() - d.t > 90) M.vx = M.vy = 0; if (M.moved < (e.pointerType === 'touch' ? 14 : 7) && G.mode === 'pick') { M.vx = M.vy = 0; let best = null, bd = 1e9; for (const q of wall.cells.values()) { const s = screen(q.r, q.c), k = Math.hypot(s.x - e.clientX, (s.y - e.clientY) * .75); if (k < bd) { bd = k; best = q; } } if (best) { if (best.r === M.focus.r && best.c === M.focus.c) commit(); else glide(best.r, best.c, 420); } } M.vx = Math.max(-26, Math.min(26, M.vx)); M.vy = Math.max(-12, Math.min(12, M.vy)); };
gl.addEventListener('wheel', e => { e.preventDefault(); if (G.mode !== 'pick' || M.anim?.travel || M.anim?.spin) return; M.anim = null; let dx = e.deltaX, dy = e.deltaY; if (e.shiftKey && !dx) { dx = dy; dy = 0; } const m = e.deltaMode ? 30 : 1; wall.px += Math.max(-1.2, Math.min(1.2, dx * m / V.cell)); wall.py += Math.max(-.6, Math.min(.6, dy * m / (V.cell * 1.7))); M.wheel = .13; M.vx = M.vy = 0; }, { passive: false });
addEventListener('keydown', e => {
  if ($('#dlg').open || $('#peek').open || e.metaKey || e.ctrlKey || e.altKey || /SELECT|INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; const btn = document.activeElement?.tagName === 'BUTTON', k = e.key; if (G.mode === 'title') { if (k === 'Enter' && !btn) begin(); return; } if (G.mode !== 'pick') return;
  const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k]; if (mv) { e.preventDefault(); if (M.anim?.travel || M.anim?.spin) return; const a = M.anim; glide(Math.round(a ? a.r1 : wall.py) + mv[0], Math.round(a ? a.c1 : wall.px) + mv[1], 260); } else if (k === 'Enter' && !btn) { e.preventDefault(); commit(); } else if (k === ' ' && !btn) { e.preventDefault(); spin(); } else if (k === 'Backspace') { e.preventDefault(); goBack(); } else if (k === '/') { e.preventDefault(); box.focus(); } else if (k === 'p' || k === 'P') { e.preventDefault(); openPeek(); } else if (/^[1-4]$/.test(k)) { e.preventDefault(); $$('#dials .val')[k - 1].focus(); } });
$('#use').onclick = commit; $('#spin').onclick = spin; $('#back').onclick = () => goBack(); $('#auto').onclick = finishForMe; $('#menu').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) menuAct(a); };
$('#bBook').onclick = openBook; $('#bHelp').onclick = $('#tHelp').onclick = openHelp; $('#bRoom').onclick = $('#tRoom').onclick = openVisit; $('#enter').onclick = begin; $('#dlg').onclick = e => { if (e.target === $('#dlg')) $('#dlg').close(); };
const lobby = () => { wall.setWing(E.makeWall(G.set, [], G.picks, 11), glazeAt(0)); tint(glazeAt(0)); M.focus = { r: 1e6, c: 1e6 }; GL.next = 0; };
$('#carry').onclick = carry; const home = () => { if (G.mode === 'title') return; clearTimeout(serve.t); clearTimeout(serve.u); $('#menu').classList.remove('in'); G.mode = 'title'; V.stageT = 0; V.revealT = 0; hideLeads(); M.anim = null; wall.fast = false; G.picks = save.picks; G.set = { rack: save.rack, w: save.w }; lobby(); show('title'); titleText(); A.music(false); }; $('#brand').onclick = () => { home(); Dv.left(); }; Dv.backButton(home, () => G.mode === 'title');
const sound = () => { $('#bSound').innerHTML = svg(save.sound ? 'sound' : 'mute', 20) + `<span>${save.sound ? 'Sound on' : 'Sound off'}</span>`; A.setSound(save.sound); A.music(save.sound && G.mode !== 'title'); }; $('#bSound').onclick = () => { save.sound = !save.sound; A.wake(); keep(); sound(); };
function titleText() { const c = $('#carry'), now = save.now; c.hidden = !now; if (now) c.textContent = `Carry on, pick ${now.path.length + 1} of ${now.picks}`; $('#enter').textContent = now ? 'Start a new outfit' : 'Enter the wardrobe'; $('#enter').classList.toggle('go', !now); const n = E.totalOutfits(G.set, G.picks), t = commas(n); $('#tcount').textContent = t; $('#tcount').style.setProperty('--fs', fit(t.length, V.side ? 20 : V.narrow ? 23 : 39, V.side ? ($('.front').clientWidth - 30) / 2 : Math.min(600, V.narrow ? V.W - 44 : $('.front').clientWidth || 600))); $('#tcmp').innerHTML = `different outfits, ${E.comparison(n)}.<span class="more"> Not one of them is stored. Each is sewn when you ask for it.</span>`; for (const [a, v] of [['len', G.picks], ['w', G.set.w], ['rack', G.set.rack]]) $$(`[data-${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[a] === String(v))); }
$$('[data-len]').forEach(b => b.onclick = () => { G.picks = save.picks = +b.dataset.len; GL.next = 0; keep(); titleText(); }); $$('[data-w]').forEach(b => b.onclick = () => { G.set.w = save.w = +b.dataset.w; keep(); lobby(); titleText(); }); $$('[data-rack]').forEach(b => b.onclick = () => { G.set.rack = save.rack = b.dataset.rack; keep(); lobby(); titleText(); });

// ---------- frame ----------
let slowN = 0, frames = 0;
function step(dt) {
  clock += dt; move(dt); camera(dt); V.reveal += Math.sign(V.revealT - V.reveal) * Math.min(Math.abs(V.revealT - V.reveal), dt * .62); wall.dim += ((G.mode === 'title' ? .25 : V.stageT * .42) - wall.dim) * Math.min(1, dt * 3);
  const foc = G.mode === 'pick' && !M.anim?.travel && !M.anim?.spin ? M.focus : null; wall.update(dt, V.vx, V.vy, foc); stage.g.visible = V.stage > .02; if (stage.g.visible) { stage.g.position.y = S0 - (1 - V.stage) * 5; stage.update(dt, V.reveal, V.half, V.top, V.stage * .46); }
  const a = screen(wall.py, wall.px), b = screen(wall.py, wall.px + 1); V.cell = Math.max(40, b.x - a.x); if (!V.top0 || dirty) { V.top0 = V.room ? V.band[0] + 12 : 196; V.bot0 = V.room ? V.H - V.band[1] + 8 : 128; }
  if (G.mode === 'pick' && !M.anim?.travel && !M.anim?.spin) { if (tTicket > 0 && (tTicket -= dt) <= 0) ticket(); if (tLead > 0 && !M.drag && (tLead -= dt) <= 0 && !wall.pending) makeLeads(); else if (tLead <= 0 && tLead > -9 && !leads.length && wall.pending) tLead = .1; }
  const t0 = performance.now(), worked = leadJob.length + thumbJobs.length; if (leadJob.length) { leadJob.shift()(); dirty = true; } else if (thumbJobs.length) { do thumbJobs.shift()(); while (thumbJobs.length && (still || performance.now() - t0 < 8)); } const drew = mirrors(dt);
  if (leads.length) leadGrow = Math.min(1, leadGrow + dt * 2.2); const fanCv = $('#fan'); if (leads.length || fanCv.dataset.on) { const f = screen(M.focus.r, M.focus.c, 1.5), tos = $$('.lead canvas').map(c => { const q = c.getBoundingClientRect(); return { x: q.left + 3, y: q.top + q.height * .4 }; }); fan(fanCv, leads.length ? f : null, tos, V.W, V.H, calm ? 0 : clock, 1 - Math.pow(1 - leadGrow, 2)); fanCv.dataset.on = leads.length ? 1 : ''; }
  rowSigns(); countTick(dt); if (V.rail && stops.length && G.mode !== 'title') { const L = G.left.slice(1), S = stops.length, live = []; for (let i = 0; i < S - 1; i++) live.push(i < picked() ? L[i] : Math.max(.02, (L.length ? L[L.length - 1] : 1) * (1 - (i - picked() + (picked() ? 1 : .35)) / (S - picked()) * .92))); river.draw(dt, stops, live, picked(), 64, V.rail.width, calm); }
  if ($('#peek').open) peekFrame(dt); if (!$('#peek').open || worked || drew || peek.first-- > 0) renderer.render(scene, cam); dirty = false; frames++;
}
resize(); addEventListener('resize', () => { resize(); measure(); Object.values(D).forEach(q => q.V && Dv.fitWord(q.V.children[1], V.shape !== 'wide')); if (peek.i >= 0 && $('#peek').open) drawSet(); if (G.mode === 'title') titleText(); else { cT = Math.min(cT, .98); buildRail(); } }); lobby(); show('title'); badge(); sound(); titleText();
const link = location.hash.match(/ticket[-=](\d{1,300})$/); const follow = l => { try { const p = E.outfitOf(BigInt(l[1])); if (p) openOutfit(p); } catch { /* not a ticket */ } }, back = Dv.resuming(); if (link) { Dv.address(); follow(link); } else if (back && save.now) carry(); document.body.classList.remove('loading');
addEventListener('hashchange', () => { const l = location.hash.match(/ticket[-=](\d{1,300})$/); if (l && !(G.mode === 'done' && String(G.ticket) === l[1])) follow(l); });
Dv.guard(gl, keep); document.addEventListener('visibilitychange', () => A.sleep(document.hidden)); addEventListener('orientationchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 260));
let last = performance.now();
function loop(t) { const raw = t - last, dt = Math.min(.05, raw / 1000); last = t; step(dt); if (frames > 60 && document.visibilityState === 'visible') { slowN = raw > 42 ? slowN + 1 : Math.max(0, slowN - .5); if (slowN > 45) { slowN = 0; if (ratio > 1.25) ratio = 1.25; else if (ratio > 1) ratio = 1; else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } resize(); } } requestAnimationFrame(loop); }
document.fonts?.ready.then(() => { for (const q of wall.cells.values()) q.lab = null; for (const q of wall.cells.values()) if (q.food) wall.label(q); titleText(); });
if (!still) requestAnimationFrame(loop);
window.HK = { step, G, V, M, E, wall, stage, mirror, thumbs, begin, commit, spin, goBack, finishForMe, openOutfit, openBook, openHelp, openVisit, openPeek, peek, walk, nudge, glide, dial, menuAct, settle, renderer, save, nextBuild, leads: () => leads, ready: true };
