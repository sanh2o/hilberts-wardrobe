// Small modelling kit shared with Hilbert's Kitchen: colour mixing, noise and basic surfaces.
import * as THREE from 'three';

// ---------- colour ----------
const s2l = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
const hexCache = new Map();
export function hex(h) {
  let c = hexCache.get(h);
  if (!c) { const n = parseInt(h.slice(1), 16); c = [s2l((n >> 16 & 255) / 255), s2l((n >> 8 & 255) / 255), s2l((n & 255) / 255)]; hexCache.set(h, c); }
  return c;
}
export const mix = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export function toLab([r, g, b]) {
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
export function fromLab([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(x => Math.max(0, Math.min(1, x)));
}
export function labMix(list) { // [[rgb, weight], ...]
  let L = 0, a = 0, b = 0, w = 0;
  for (const [c, k] of list) { const q = toLab(c); L += q[0] * k; a += q[1] * k; b += q[2] * k; w += k; }
  return fromLab([L / w, a / w, b / w]);
}
export function tune(c, dL = 0, chroma = 1) { const q = toLab(c); return fromLab([Math.max(0, Math.min(1, q[0] + dL)), q[1] * chroma, q[2] * chroma]); }
export const css = c => '#' + c.map(x => { const v = x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055; return Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0'); }).join('');

// ---------- noise ----------
const P = new Uint8Array(512);
{ let a = 1234567; const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; const j = a % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const sm = t => t * t * (3 - 2 * t);
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = sm(x), v = sm(y), w = sm(z), a = X & 255, b = Y & 255, c = Z & 255;
  const h = (i, j, k) => P[P[P[(a + i) & 255] + ((b + j) & 255)] + ((c + k) & 255)] / 255;
  const l = (p, q, t) => p + (q - p) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
export const fbm = (x, y, z) => noise(x, y, z) * .5 + noise(x * 2.1, y * 2.1, z * 2.1) * .3 + noise(x * 4.3, y * 4.3, z * 4.3) * .2;

// ---------- transforms ----------
const E = new THREE.Euler(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
export function T(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(V1.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), V2.set(sx, sy, sz));
}

// ---------- mesh builder ----------
// Vertex data: position, normal, colour, and "surf" = [roughness, glow-through, bump].
export class Mesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.i = []; }
  get count() { return this.p.length / 3; }

  // A grid surface from fn(u, v) -> [x, y, z].
  surface(nu, nv, fn, { wrap = false, col, surf = [.5, .2, .3], m = null, flip = false, both = false } = {}) {
    const base = this.count, W = nu + 1, H = nv + 1, pos = new Float64Array(W * H * 3);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = fn(wrap && i === nu ? 0 : i / nu, j / nv), o = (j * W + i) * 3;
      pos[o] = q[0]; pos[o + 1] = q[1]; pos[o + 2] = q[2];
    }
    const nor = new Float64Array(W * H * 3);
    const at = (i, j, k) => pos[(j * W + i) * 3 + k];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      let a = i - 1, b = i + 1;
      if (wrap) { if (a < 0) a = nu - 1; if (b > nu) b = 1; } else { a = Math.max(0, a); b = Math.min(nu, b); }
      const c = Math.max(0, j - 1), d = Math.min(nv, j + 1);
      const ux = at(b, j, 0) - at(a, j, 0), uy = at(b, j, 1) - at(a, j, 1), uz = at(b, j, 2) - at(a, j, 2);
      const vx = at(i, d, 0) - at(i, c, 0), vy = at(i, d, 1) - at(i, c, 1), vz = at(i, d, 2) - at(i, c, 2);
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z);
      const o = (j * W + i) * 3;
      if (l > 1e-9) { const s = flip ? -1 / l : 1 / l; nor[o] = x * s; nor[o + 1] = y * s; nor[o + 2] = z * s; }
    }
    // poles: borrow the average normal of the neighbouring ring
    for (const [j, k] of [[0, 1], [nv, nv - 1]]) {
      const o0 = j * W * 3; let z = 0; for (let i = 0; i < W; i++) if (Math.hypot(nor[o0 + i * 3], nor[o0 + i * 3 + 1], nor[o0 + i * 3 + 2]) < .5) z++;
      if (z > W * .6) { let x = 0, y = 0, w = 0; for (let i = 0; i < W; i++) { const o = (k * W + i) * 3; x += nor[o]; y += nor[o + 1]; w += nor[o + 2]; } const l = Math.hypot(x, y, w) || 1; for (let i = 0; i < W; i++) { nor[o0 + i * 3] = x / l; nor[o0 + i * 3 + 1] = y / l; nor[o0 + i * 3 + 2] = w / l; } }
    }
    const fcol = typeof col === 'function' ? col : null, fsurf = typeof surf === 'function' ? surf : null;
    for (const side of both ? [1, -1] : [1]) {
      const bs = this.count;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const o = (j * W + i) * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2];
        const c = fcol ? fcol(i / nu, j / nv, x, y, z, side) : col, s = fsurf ? fsurf(i / nu, j / nv, x, y, z) : surf;
        this.p.push(x, y, z); this.n.push(nor[o] * side, nor[o + 1] * side, nor[o + 2] * side); this.c.push(c[0], c[1], c[2]); this.s.push(s[0], s[1], s[2]);
      }
      const fl = (side < 0) !== flip;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = bs + j * W + i, b = a + 1, c = a + W, d = c + 1;
        if (fl) this.i.push(a, c, b, b, c, d); else this.i.push(a, b, c, b, d, c);
      }
    }
    if (m) this.transform(m, base);
    return this;
  }
  transform(m, from = 0) {
    const e = m.elements, nm = new THREE.Matrix3().getNormalMatrix(m).elements;
    for (let k = from; k < this.count; k++) {
      const o = k * 3, x = this.p[o], y = this.p[o + 1], z = this.p[o + 2], a = this.n[o], b = this.n[o + 1], c = this.n[o + 2];
      this.p[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.p[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; this.p[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = nm[0] * a + nm[3] * b + nm[6] * c, ny = nm[1] * a + nm[4] * b + nm[7] * c, nz = nm[2] * a + nm[5] * b + nm[8] * c, l = Math.hypot(nx, ny, nz) || 1;
      this.n[o] = nx / l; this.n[o + 1] = ny / l; this.n[o + 2] = nz / l;
    }
    return this;
  }
  // Copy another mesh in, moved and optionally tinted.
  stamp(src, m, tint) {
    const base = this.count, e = m.elements, nm = new THREE.Matrix3().getNormalMatrix(m).elements, { p, n, c, s, i } = src;
    for (let o = 0; o < p.length; o += 3) {
      const x = p[o], y = p[o + 1], z = p[o + 2], a = n[o], b = n[o + 1], d = n[o + 2];
      this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      const nx = nm[0] * a + nm[3] * b + nm[6] * d, ny = nm[1] * a + nm[4] * b + nm[7] * d, nz = nm[2] * a + nm[5] * b + nm[8] * d, l = Math.hypot(nx, ny, nz) || 1;
      this.n.push(nx / l, ny / l, nz / l);
      if (tint) this.c.push(c[o] * tint, c[o + 1] * tint, c[o + 2] * tint); else this.c.push(c[o], c[o + 1], c[o + 2]);
      this.s.push(s[o], s[o + 1], s[o + 2]);
    }
    for (const k of i) this.i.push(k + base);
    return this;
  }
  bounds() {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (let o = 0; o < this.p.length; o++) { const k = o % 3, x = this.p[o]; if (x < a[k]) a[k] = x; if (x > b[k]) b[k] = x; }
    return { min: a, max: b };
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('surf', new THREE.Float32BufferAttribute(this.s, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    return g;
  }

  // ---------- parts ----------
  ball(r, { nu = 20, nv = 14, sx = 1, sy = 1, sz = 1, col, surf, m, lump = 0, ls = 3, seed = 0 } = {}) {
    return this.surface(nu, nv, (u, v) => {
      const t = u * 6.28318, f = v * Math.PI, s = Math.sin(f); let x = Math.cos(t) * s, y = Math.cos(f), z = Math.sin(t) * s;
      const k = lump ? r * (1 + lump * (fbm(x * ls + seed, y * ls, z * ls) - .5) * 2) : r;
      return [x * k * sx, y * k * sy, z * k * sz];
    }, { wrap: true, col, surf, m });
  }
  // a rounded box (superellipsoid)
  box(w, h, d, { round = .35, nu = 16, nv = 10, col, surf, m, lump = 0, ls = 4, seed = 0 } = {}) {
    const pw = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);
    return this.surface(nu, nv, (u, v) => {
      const t = u * 6.28318 + .7854, f = v * Math.PI; const s = pw(Math.sin(f), round); let x = pw(Math.cos(t), round) * s, y = pw(Math.cos(f), round), z = pw(Math.sin(t), round) * s;
      const k = lump ? 1 + lump * (fbm(x * ls + seed, y * ls, z * ls) - .5) * 2 : 1;
      return [x * w / 2 * k, y * h / 2 * k, z * d / 2 * k];
    }, { wrap: true, col, surf, m });
  }
  // a tube along path(t) with radius rad(t)
  tube(path, rad, { nu = 12, nv = 24, col, surf, m, capped = true } = {}) {
    const e = .012, at = capped && nv > 2 ? j => j === 0 ? 0 : j === nv ? 1 : e + (1 - 2 * e) * (j - 1) / (nv - 2) : j => j / nv; const fr = []; let up = new THREE.Vector3(0, 0, 1), prev = null;
    for (let j = 0; j <= nv; j++) {
      const t = at(j), a = path(Math.max(0, t - .01)), b = path(Math.min(1, t + .01)), d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (!prev) { if (Math.abs(d.dot(up)) > .9) up.set(1, 0, 0); } const s = new THREE.Vector3().crossVectors(d, up).normalize(); up = new THREE.Vector3().crossVectors(s, d).normalize(); prev = d;
      fr.push([path(t), s, up.clone()]);
    }
    return this.surface(nu, nv, (u, v) => {
      const j = Math.round(v * nv), [o, s, w] = fr[j]; let r = rad(at(j), u); if (capped && (j === 0 || j === nv)) r = 0;
      const a = u * 6.28318, c = Math.cos(a) * r, d = Math.sin(a) * r;
      return [o[0] + s.x * c + w.x * d, o[1] + s.y * c + w.y * d, o[2] + s.z * c + w.z * d];
    }, { wrap: true, col, surf, m, flip: true });
  }
  // a solid of revolution from [[r, y], ...] listed top to bottom
  lathe(pts, { nu = 36, col, surf, m, lobes = 0, dep = 0, sub = 1, flip = false, both = false, arc = 1 } = {}) {
    const n = (pts.length - 1) * sub;
    const pt = v => { const f = v * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i; const a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    return this.surface(nu, n, (u, v) => { const [r, y] = pt(v), t = u * 6.28318 * arc, k = lobes ? 1 - dep * (.5 + .5 * Math.cos(t * lobes)) : 1; return [Math.cos(t) * r * k, y, Math.sin(t) * r * k]; }, { wrap: arc === 1, col, surf, m, flip, both });
  }
  // a flat disc facing up, coloured by (rho, angle)
  disc(r, { nu = 40, nv = 10, y = 0, col, surf, m, h = null } = {}) {
    const f = typeof col === 'function' ? (u, v) => col(v, u * 6.28318) : col;
    return this.surface(nu, nv, (u, v) => { const t = u * 6.28318, q = typeof r === 'function' ? r(t) * v : r * v; return [Math.cos(t) * q, y + (h ? h(v, t) : 0), Math.sin(t) * q]; }, { wrap: true, col: f, surf, m });
  }
  // a blade: length along +y, width along x, bending towards +z
  leaf(l, w, { bend = .6, fold = .2, ruf = 0, rufN = 5, tipP = 1, lobe = 0, col, col2, surf = [.55, .5, .35], m, nu = 6, nv = 10, twist = 0, vein = .25 } = {}) {
    const prof = v => { let k = Math.pow(Math.sin(Math.PI * Math.pow(v, .72 * tipP)), .85); if (lobe) k *= 1 - lobe * .5 * (1 + Math.cos(v * 6.28 * 4)) * (v < .92 ? 1 : 0); return Math.max(.02, k); };
    const vc = col2 || tune(col, .14, .9);
    return this.surface(nu, nv, (u, v) => {
      const s = (u - .5) * 2, a = v * bend, r = bend > .01 ? l / bend : l; let y = bend > .01 ? Math.sin(a) * r : v * l, z = bend > .01 ? (1 - Math.cos(a)) * r : 0; let x = s * w * prof(v);
      let lift = Math.abs(s) * fold * w * prof(v) + (ruf ? Math.sin(v * rufN * 6.28 + s * 2) * ruf * w * .3 * Math.abs(s) : 0);
      const tw = twist * v, cx = Math.cos(tw), sx = Math.sin(tw); const lx = x * cx - lift * sx, lz = x * sx + lift * cx;
      return [lx, y - Math.sin(a) * lz * 0, z - lz];
    }, { col: (u, v) => { const s = Math.abs(u - .5) * 2; return mix(vc, col, s < vein ? s / vein * .8 : .8 + .2 * noise(u * 9, v * 9, 3)); }, surf, m, both: true });
  }
}

// Scatter n things in a mound. Returns [x, y, z] spots with y following a heap.
export function mound(n, R, H, rand, { flat = 1, ring = 0 } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    let r = Math.sqrt((i + .5) / n), a = i * 2.39996 + rand() * .5;
    if (ring) r = ring + (1 - ring) * r;
    const y = ring ? H * Math.max(0, 1 - Math.pow(Math.abs(r - (ring + 1) / 2) / ((1 - ring) / 2), 2)) : H * Math.pow(Math.max(0, 1 - r * r), flat);
    out.push([Math.cos(a) * r * R, y * (.75 + .25 * rand()), Math.sin(a) * r * R, r]);
  }
  return out;
}
export { THREE };
