// The endless cloakroom: a pool of lit, lacquered alcoves that is re-hung as you scroll.
import { THREE } from './materials.js';
import { GARMENTS, ROWS, ROW, describe, hash, cap } from './engine.js';
import { buildPiece } from './tailor.js';
import { ICONS } from './icons.js';

export const CW = 1.96, CH = 2.78;
const AR = .74, Y0 = .45, STR = 1.42, DEEP = .74, MAX = 160, RC = 17, RAIL = Y0 + 1.60, TOP = Y0 + STR + .44;
// a stepped deco arch, from bottom left over the top to bottom right
const OUTLINE = (() => { const p = [[-AR, Y0], [-AR, Y0 + STR], [-AR + .11, Y0 + STR], [-AR + .11, Y0 + STR + .11], [-AR + .22, Y0 + STR + .11], [-AR + .22, Y0 + STR + .2]], r = AR - .22, n = 14; for (let i = 1; i < n; i++) { const a = Math.PI - i / n * Math.PI; p.push([Math.cos(a) * r, Y0 + STR + .2 + Math.sin(a) * .24]); } return [...p, ...p.slice(0, 6).reverse().map(([x, y]) => [-x, y])]; })();

export function lacquerMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: .2, metalness: 0, envMapIntensity: 1.1 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP; varying float vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xy; vFace = normal.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vP; varying float vFace; float gBr; float gFl; float gDx;
      float ln(float d, float w){ float a = fwidth(d) * .8 + 1e-5; return 1. - smoothstep(w - a, w + a, abs(d)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = vP; float ax = abs(p.x); gBr = 0.; gFl = 0.; gDx = 0.;
          float pil = step(${(AR + .075).toFixed(3)}, ax); float pit = .0365; // fluted pilasters between the alcoves
          if (pil > .5) { float q = (ax - ${(AR + .075).toFixed(3)}) / pit; gFl = 1.; gDx = (fract(q) - .5) * 2. * sign(p.x); diffuseColor.rgb *= .72 + .42 * (1. - gDx * gDx); }
          vec2 o = p - vec2(0., ${(TOP - .02).toFixed(3)}); float L = length(o), an = atan(o.x, o.y); float up = step(${(Y0 + STR + .24).toFixed(3)}, p.y) * (1. - pil); // sunburst over the arch
          float k = 3.14159 / 14.; float ra = (fract(an / k + .5) - .5) * k * L; float lng = mod(floor(an / k + .5), 2.) < .5 ? .62 : .4; gBr = up * ln(ra, .0045) * step(.2, L) * step(L, lng);
          gBr = max(gBr, (1. - pil) * ln(p.y - ${(Y0 - .2).toFixed(3)}, .005)); gBr = max(gBr, ln(ax - ${(AR + .062).toFixed(3)}, .006)); gBr = max(gBr, ln(p.y - .012, .012) + ln(p.y - ${(CH - .012).toFixed(3)}, .012)); gBr = clamp(gBr, 0., 1.);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .47, .16), gBr); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.17, .26, gBr);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gBr;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (vFace > .5) normal = normalize(normal + vec3(-gDx * .85 * gFl, 0., 0.));');
  };
  return m;
}
function nicheGeometry() { // side walls and ceiling follow the arch, plus a back panel
  const p = [], n = [], ix = [], q = (a, b, nx, ny) => { const o = p.length / 3; p.push(a[0], a[1], 0, b[0], b[1], 0, a[0], a[1], -DEEP, b[0], b[1], -DEEP); for (let i = 0; i < 4; i++) n.push(nx, ny, 0); ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); };
  const O = [...OUTLINE, OUTLINE[0]]; for (let i = 0; i < O.length - 1; i++) { const a = O[i], b = O[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; q(a, b, dy / l, -dx / l); }
  const sh = new THREE.Shape(OUTLINE.map(o => new THREE.Vector2(...o))), g2 = new THREE.ShapeGeometry(sh), o = p.length / 3, a = g2.attributes.position; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), -DEEP); n.push(0, 0, 1); } for (const i of g2.index.array) ix.push(o + i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
function trimGeometry() { // a flat brass band around the opening
  const p = [], n = [], ix = [], w = .036, N = OUTLINE.length; const nor = i => { const a = OUTLINE[Math.max(0, i - 1)], b = OUTLINE[i], c = OUTLINE[Math.min(N - 1, i + 1)], f = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y); return l ? [-y / l, x / l] : null; }, s = f(a, b), t = f(b, c), A = s || t, B = t || s, x = A[0] + B[0], y = A[1] + B[1], l = Math.hypot(x, y) || 1, k = 1 / Math.max(.5, (x * A[0] + y * A[1]) / l); return [x / l * k, y / l * k]; };
  for (let i = 0; i < N; i++) { const [x, y] = OUTLINE[i], [a, b] = nor(i); for (const [d, z, nz] of [[0, -.02, 0], [0, .035, .6], [w, .035, .6], [w, 0, 0]]) { p.push(x + a * d, y + b * d, z); const s = d ? 1 : -1, l = Math.hypot(1, nz); n.push(a * s / l * (nz ? .5 : 1), b * s / l * (nz ? .5 : 1), nz ? .86 : 0); } }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 1, c = a + 4, d = c + 1; ix.push(a, b, c, b, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
const HANG = new Set([ROW.one, ROW.top, ROW.mid, ROW.outer, ROW.bottom]), SIT = new Set([ROW.feet, ROW.carry]), lum = c => new THREE.Color(c);
// Size a piece for the alcove: hung clothes by the hook, shoes and bags on the shelf, small things on a stand.
export function piece(d, detail) {
  const P = buildPiece(d, detail), b = P.mesh.bounds(), w = b.max[0] - b.min[0], h = b.max[1] - b.min[1], dp = b.max[2] - b.min[2], cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2, hang = P.hook !== null && HANG.has(P.row), g = P.mesh.geometry();
  g.translate(hang ? 0 : -cx, hang ? -P.hook : -b.min[1], hang ? 0 : -cz); g.computeBoundingSphere(); const wide = Math.max(w, dp * .8), s = hang ? Math.min(1.24 / w, 1.44 / h, 1.62) : SIT.has(P.row) ? Math.min(1.16 / wide, 1.18 / h) : P.row === ROW.pin ? Math.min(.72 / w, .78 / h) : P.row === ROW.legs ? Math.min(.86 / w, 1.25 / h) : Math.min(1.08 / wide, 1.0 / h);
  const y = hang ? RAIL + .012 : SIT.has(P.row) ? Y0 + .012 : Math.max(Y0 + .16, Y0 + .80 - h * s / 2); return { geo: g, s, y, hang, h, w, stand: hang || SIT.has(P.row) ? 0 : y - Y0 };
}

export class Wall3D {
  constructor(scene, { cloth }) {
    this.scene = scene; this.cloth = cloth; this.group = new THREE.Group(); scene.add(this.group); this.detail = .7;
    const face = new THREE.Shape(); face.moveTo(-CW / 2, 0); face.lineTo(CW / 2, 0); face.lineTo(CW / 2, CH); face.lineTo(-CW / 2, CH); face.closePath(); face.holes.push(new THREE.Path([...OUTLINE].reverse().map(o => new THREE.Vector2(...o)))); const fg = new THREE.ExtrudeGeometry(face, { depth: .08, bevelEnabled: false }); fg.translate(0, 0, -.08);
    this.tile = lacquerMaterial();
    this.niche = new THREE.MeshStandardMaterial({ roughness: .9, envMapIntensity: .3, side: THREE.DoubleSide });
    this.niche.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow; varying vec3 vN; varying float vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow; vN = position; vB = normal.z;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; varying vec3 vN; varying float vB;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          { vec2 q = vec2(vN.x + vN.y, vN.x - vN.y) / .145; vec2 f = abs(fract(q) - .5); float e = .5 - max(f.x, f.y); if (vB > .5) diffuseColor.rgb *= mix(.74, 1.04, smoothstep(0., .22, e)); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float up = smoothstep(${Y0.toFixed(2)}, ${TOP.toFixed(2)}, vN.y); float cone = exp(-abs(vN.x) * 1.3) * (.35 + .65 * up); totalEmissiveRadiance += diffuse * vColor * vGlow * (.14 + .2 * up + .4 * cone); }`);
    };
    this.brass = new THREE.MeshStandardMaterial({ color: '#d8a94e', metalness: 1, roughness: .24, envMapIntensity: 1.5, side: THREE.DoubleSide });
    this.brass.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .68, .26) * max(0., vGlow - .72) * 1.5;'); };
    const gold = new THREE.MeshStandardMaterial({ color: '#d8a94e', metalness: 1, roughness: .22, envMapIntensity: 1.4 }), black = new THREE.MeshStandardMaterial({ color: '#23161f', roughness: .22, envMapIntensity: .9 });
    const inst = (g, m, sh) => { const q = new THREE.InstancedMesh(g, m, MAX); q.frustumCulled = false; q.castShadow = sh; q.receiveShadow = true; this.group.add(q); return q; };
    this.aGlow = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1); const ng = nicheGeometry(), tg = trimGeometry(); ng.setAttribute('aGlow', this.aGlow); tg.setAttribute('aGlow', this.aGlow);
    const rail = new THREE.CylinderGeometry(.014, .014, AR * 2 - .24, 10); rail.rotateZ(Math.PI / 2); rail.translate(0, RAIL, -.2); const shelf = new THREE.BoxGeometry(AR * 2 + .16, .06, .2); shelf.translate(0, Y0 - .026, .035);
    this.iFace = inst(fg, this.tile, true); this.iNiche = inst(ng, this.niche, false); this.iTrim = inst(tg, this.brass, false); this.iRail = inst(rail, gold, false); this.iShelf = inst(shelf, black, true);
    const col = new THREE.CylinderGeometry(.1, .12, 1, 20); col.translate(0, .5, 0); const capG = new THREE.CylinderGeometry(.19, .15, .035, 28); capG.translate(0, -.0175, 0); this.iCol = inst(col, black, true); this.iCap = inst(capG, gold, true); this.all = [this.iFace, this.iNiche, this.iTrim, this.iRail, this.iShelf, this.iCol, this.iCap];
    for (const q of [this.iFace, this.iNiche]) q.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3).fill(1), 3);
    this.plaqueGeo = new THREE.PlaneGeometry(1.6, .29); this.badgeGeo = new THREE.CircleGeometry(.17, 28);
    this.cells = new Map(); this.free = []; this.cache = new Map(); this.iconTex = new Map(); this.queue = []; this.segs = []; this.px = 0; this.py = 0; this.fast = false; this.dim = 0; this.time = 0; this.built = 0;
  }
  segAt(c) { let s = this.segs[0]; for (const q of this.segs) if (c >= q.from) s = q; return s; }
  setWing(wall, glaze) { this.segs = [{ wall, glaze: lum(glaze), from: -1e9, off: 0, roff: 0 }]; this.edits?.clear(); for (const k of [...this.cells.keys()]) this.drop(k); }
  addWing(wall, glaze, from, off = 0, roff = 0) { this.segs.push({ wall, glaze: lum(glaze), from, off, roff }); this.segs.sort((a, b) => a.from - b.from); }
  onlyWing(wall) { const s = this.segs.find(q => q.wall === wall); if (s) { s.from = -1e9; this.segs = [s]; } }
  clearEdits(keep) { if (!this.edits) return; for (const k of [...this.edits.keys()]) if (k !== keep) this.edits.delete(k); }
  reset() { for (const k of [...this.cells.keys()]) this.drop(k); }
  item(r, c) { const s = this.segAt(c); return s.wall.at(r + s.roff, c + s.off); }
  override(r, c, data) { (this.edits ||= new Map()).set(r + ',' + c, data); const q = this.cells.get(r + ',' + c); if (q) { q.data = data; q.need = true; q.pop = .7; this.dress(q, true); } }
  dataAt(r, c) { return this.edits?.get(r + ',' + c) || this.item(r, c); }
  key(d) { return `${d.b}|${d.c}|${d.p}|${d.f}|${d.t}`; }
  has(d) { return this.cache.has(this.key(d)); }
  piece(d) {
    const key = this.key(d); let q = this.cache.get(key);
    if (!q) { q = { key, ...piece(d, this.detail), use: 0 }; this.built++; if (this.cache.size > (this.cap || 190)) for (const [k, e] of this.cache) { if (e.use <= 0) { e.geo.dispose(); this.cache.delete(k); if (this.cache.size <= (this.cap || 190) - 25) break; } } } else this.cache.delete(key);
    this.cache.set(key, q); return q;
  }
  drop(k) { const q = this.cells.get(k); if (!q) return; this.cells.delete(k); q.g.visible = false; if (q.food) { q.food.use--; q.food = null; } this.free.push(q); }
  make() {
    const g = new THREE.Group(), solid = new THREE.Mesh(undefined, this.cloth), holder = new THREE.Group(); solid.castShadow = solid.receiveShadow = true; const cv = document.createElement('canvas'); cv.width = 432; cv.height = 78; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const plaque = new THREE.Mesh(this.plaqueGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: .35, envMapIntensity: .6, transparent: true })); plaque.position.set(0, .2, .012); const badge = new THREE.Mesh(this.badgeGeo, new THREE.MeshStandardMaterial({ roughness: .25, envMapIntensity: .8 })); badge.position.set(0, TOP - .02, .05); holder.add(solid); g.add(holder, plaque, badge); this.group.add(g); return { g, holder, solid, plaque, badge, cv, tex, pop: 0, spin: 0, f: 0 };
  }
  icon(name) { if (!this.iconTex.has(name)) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#c79a45'; x.fillRect(0, 0, 128, 128); x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fillStyle = '#fbf6f7'; x.fill(); x.strokeStyle = '#2a1220'; x.translate(25, 25); x.scale(3.25, 3.25); x.lineWidth = 1.7; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(ICONS[name])); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.iconTex.set(name, t); } return this.iconTex.get(name); }
  dress(q, now) {
    const d = q.data; let f = null; if (now || this.has(d)) { f = this.piece(d); q.need = false; q.fake = false; } else if (this.fast && this.cache.size > 20) { const a = [...this.cache.values()]; f = a[hash(q.r, q.c) % a.length]; q.fake = true; q.need = true; } else q.need = true;
    if (f !== q.food) { if (q.food) q.food.use--; q.food = f; if (f) f.use++; } q.holder.visible = !!f; if (f) q.solid.geometry = f.geo; if (!this.fast || now) this.label(q);
  }
  label(q) {
    const d = q.data, s = describe(d), key = s.name; if (q.lab === key) return; q.lab = key; const x = q.cv.getContext('2d'), W = 432, H = 78; x.clearRect(0, 0, W, H); x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 6); x.fillStyle = '#fbf6f7'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#b98a35'; x.stroke();
    const name = cap(s.name); let size = 38; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2a1220'; x.font = `500 ${size}px Jost, sans-serif`; let w = x.measureText(name).width; if (w > W - 36) { size = Math.max(25, size * (W - 36) / w); x.font = `500 ${size}px Jost, sans-serif`; } x.fillText(name, W / 2, H / 2 + 2, W - 28); q.tex.needsUpdate = true; q.badge.material.map = this.icon(ROWS[s.g.row].icon); q.badge.material.needsUpdate = !q.bm; q.bm = 1;
  }
  place(r, c, z = 0) { const th = (c - this.px) * CW / RC, R = RC - z; return { x: Math.sin(th) * R, y: (this.py - r) * CH - CH * .5, z: RC - Math.cos(th) * R, th }; }
  update(dt, vx, vy, focus) {
    this.time += dt; const need = new Set(), r0 = Math.floor(this.py - vy), r1 = Math.ceil(this.py + vy), c0 = Math.floor(this.px - vx), c1 = Math.ceil(this.px + vx); let i = 0, budget = this.slow ? 80 : this.fast ? 1 : 3; const t0 = performance.now(), M = this._m ||= new THREE.Matrix4(), M2 = this._m2 ||= new THREE.Matrix4(), Q = this._q ||= new THREE.Quaternion(), Yx = this._y ||= new THREE.Vector3(0, 1, 0), P = this._p ||= new THREE.Vector3(), P2 = this._p2 ||= new THREE.Vector3(), One = this._o ||= new THREE.Vector3(1, 1, 1), S = this._s ||= new THREE.Vector3(), C = this._c ||= new THREE.Color();
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) need.add(r + ',' + c); for (const k of [...this.cells.keys()]) if (!need.has(k)) this.drop(k);
    const order = []; for (const k of need) { let q = this.cells.get(k); if (!q) { q = this.free.pop() || this.make(); [q.r, q.c] = k.split(',').map(Number); q.g.visible = true; q.data = this.dataAt(q.r, q.c); q.pop = this.fast ? 1 : 0; q.f = 0; q.lab = null; q.base = (hash(q.r, q.c, 3) % 100) / 100 * .44 - .22; q.spin = q.base; this.cells.set(k, q); this.dress(q, false); } order.push(q); }
    if (this.queue.length && performance.now() - t0 < 5) { const d = this.queue.shift(); if (!this.has(d)) { this.piece(d); budget--; } }
    if (!this.fast || budget > 0) { const w = order.filter(q => q.need && (!this.fast || !q.fake)).sort((a, b) => (a.r - this.py) ** 2 + (a.c - this.px) ** 2 - (b.r - this.py) ** 2 - (b.c - this.px) ** 2); for (const q of w) { if (budget <= 0 || performance.now() - t0 > (this.slow ? 1e9 : 7)) break; if (!this.has(q.data)) budget--; const wasFake = q.fake; this.dress(q, true); q.pop = wasFake ? .8 : 0; } }
    for (const q of order) {
      const sg = this.segAt(q.c), { x, y, z, th } = this.place(q.r, q.c), isF = focus && q.r === focus.r && q.c === focus.c, d = q.data, e = q.food; q.f += ((isF ? 1 : 0) - q.f) * Math.min(1, dt * 8); q.pop += (1 - q.pop) * Math.min(1, dt * 9); if (i >= MAX) break;
      Q.setFromAxisAngle(Yx, -th); P.set(x, y, z); M.compose(P, Q, One); for (const m of [this.iFace, this.iNiche, this.iTrim, this.iRail, this.iShelf]) m.setMatrixAt(i, M); this.aGlow.setX(i, (.66 + .5 * q.f) * (1 - this.dim * .55)); this.iFace.setColorAt(i, sg.glaze); C.set(ROWS[GARMENTS[d.b].row].light); this.iNiche.setColorAt(i, C);
      const st = e ? e.stand * q.pop : 0, zz = -.2 + .44 * q.f, lift = q.f * .03; P2.set(0, Y0, zz).applyQuaternion(Q).add(P); S.set(st ? 1 : 0, st ? st + lift : 0, st ? 1 : 0); M2.compose(P2, Q, S); this.iCol.setMatrixAt(i, M2); P2.set(0, Y0 + st + lift, zz).applyQuaternion(Q).add(P); S.setScalar(st ? 1 : 0); M2.compose(P2, Q, S); this.iCap.setMatrixAt(i, M2); i++;
      q.g.position.copy(P); q.g.quaternion.copy(Q); if (isF) q.spin += dt * .6; else { let a = (q.spin - q.base) % 6.28318; if (a > 3.14159) a -= 6.28318; q.spin = q.base + a * Math.max(0, 1 - dt * 5); } if (e) { const s = e.s * (.3 + .7 * q.pop) * (1 + .1 * q.f); q.holder.scale.setScalar(s); q.holder.position.set(0, e.y + lift, zz); q.holder.rotation.set(0, q.spin, 0); }
    }
    for (const m of this.all) { m.count = i; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } this.aGlow.needsUpdate = true; this.pending = order.filter(q => q.need).length;
  }
}
