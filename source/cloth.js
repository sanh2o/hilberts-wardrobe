// Cloth: a mesh builder that carries fabric data, and the shader that weaves it.
import { THREE, T, hex, mix, tune, noise, fbm } from './mesh_kit.js';
export { THREE, T, hex, mix, tune, noise, fbm };

export const PAT = Object.fromEntries(['plain', 'pinstripe', 'breton-stripe', 'wide-stripe', 'gingham', 'tartan', 'windowpane', 'houndstooth', 'herringbone', 'polka-dot', 'floral', 'paisley', 'ikat', 'bandhani', 'block-print', 'camo', 'leopard', 'argyle', 'tie-dye', 'colour-block', 'chevron', 'star', 'fair-isle', 'marled', 'leheriya', 'brocade', 'temple', 'stonewashed', 'bleached', 'acid-washed', 'patchwork', 'painted', 'croc-embossed', 'woven', 'stitched', 'hammered', 'quilt', 'rib', 'wood', 'number'].map((n, i) => [n, i]));
Object.assign(PAT, { raw: 0, smooth: 0, polished: 0, brushed: 0, enamelled: 0, antique: 0, metallic: 0, 'two-tone': 0, embroidered: PAT.floral, 'gold-bordered': 0, 'temple-bordered': 0 });
export const FAB = Object.fromEntries(['cotton', 'linen', 'satin', 'velvet', 'denim', 'corduroy', 'knit', 'tweed', 'leather', 'patent', 'nylon', 'fleece', 'sheer', 'wool', 'straw', 'metal', 'glass', 'sequin', 'rubber', 'towel', 'wood', 'suede', 'fur'].map((n, i) => [n, i]));
const ALIAS = { silk: 'satin', flannel: 'fleece', khadi: 'linen', seersucker: 'linen', chambray: 'cotton', chiffon: 'sheer', georgette: 'sheer', organza: 'satin', lambswool: 'knit', merino: 'knit', cashmere: 'knit', mohair: 'fur', 'cotton-knit': 'knit', alpaca: 'knit', acrylic: 'knit', 'cotton-jersey': 'cotton', polyester: 'nylon', 'bamboo-jersey': 'cotton', mesh: 'nylon', towelling: 'towel', 'stretch-denim': 'denim', 'selvedge-denim': 'denim', canvas: 'linen', 'worsted-wool': 'wool', 'wool-flannel': 'wool', 'cotton-drill': 'cotton', 'camel-hair': 'wool', 'waxed-cotton': 'leather', 'rubberised-cotton': 'rubber', 'recycled-polyester': 'nylon', ripstop: 'nylon', 'vegan-leather': 'leather', 'patent-leather': 'patent', felt: 'wool', raffia: 'straw', gold: 'metal', silver: 'metal', brass: 'metal', copper: 'metal', steel: 'metal', resin: 'glass' };
export const fabId = n => FAB[n] ?? FAB[ALIAS[n]] ?? 0;

// Vertex data: position, normal, uv in metres, three colours, and [pattern, fabric, shade, glow].
export class Cloth {
  constructor() { this.p = []; this.n = []; this.uv = []; this.a = []; this.b = []; this.c = []; this.f = []; this.i = []; this.auto = 'radial'; this.q = 1; }
  get count() { return this.p.length / 3; }
  surface(nu, nv, fn, { wrap = false, k, uv = null, shade = null, m = null, flip = false, gore = 0 } = {}) {
    if (this.q !== 1) { nu = Math.max(Math.min(nu, 5), Math.round(nu * this.q)); nv = Math.max(Math.min(nv, 4), Math.round(nv * this.q)); }
    const base = this.count, W = nu + 1, H = nv + 1, pos = new Float64Array(W * H * 3), at = (i, j, q) => pos[(j * W + i) * 3 + q];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = fn(wrap && i === nu ? 0 : i / nu, j / nv), o = (j * W + i) * 3; pos[o] = q[0]; pos[o + 1] = q[1]; pos[o + 2] = q[2]; }
    let U = null, Vv = null; if (!uv || gore) { const mj = H >> 1, mi = W >> 1; U = [0]; Vv = [0]; let bestJ = mj, L = 0; for (const jj of [0, mj, H - 1]) { let s = 0; for (let i = 1; i < W; i++) s += Math.hypot(at(i, jj, 0) - at(i - 1, jj, 0), at(i, jj, 1) - at(i - 1, jj, 1), at(i, jj, 2) - at(i - 1, jj, 2)); if (s > L) { L = s; bestJ = jj; } } for (let i = 1; i < W; i++) U.push(U[i - 1] + Math.hypot(at(i, bestJ, 0) - at(i - 1, bestJ, 0), at(i, bestJ, 1) - at(i - 1, bestJ, 1), at(i, bestJ, 2) - at(i - 1, bestJ, 2))); for (let j = 1; j < H; j++) Vv.push(Vv[j - 1] + Math.hypot(at(mi, j, 0) - at(mi, j - 1, 0), at(mi, j, 1) - at(mi, j - 1, 1), at(mi, j, 2) - at(mi, j - 1, 2))); }
    if (gore) { const C = []; for (let j = 0; j < H; j++) { let s = 0; for (let i = 1; i < W; i++) s += Math.hypot(at(i, j, 0) - at(i - 1, j, 0), at(i, j, 1) - at(i - 1, j, 1), at(i, j, 2) - at(i - 1, j, 2)); C.push(s); } const y0 = at(W >> 2, 0, 1), L = Vv; uv = (u, v, x, y, z, c) => [c * .96 + (u - c) * C[Math.round(v * nv)], y0 - L[Math.round(v * nv)]]; }
    const nor = new Float64Array(W * H * 3);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      let a = i - 1, b = i + 1; if (wrap) { if (a < 0) a = nu - 1; if (b > nu) b = 1; } else { a = Math.max(0, a); b = Math.min(nu, b); } const c = Math.max(0, j - 1), d = Math.min(nv, j + 1);
      const ux = at(b, j, 0) - at(a, j, 0), uy = at(b, j, 1) - at(a, j, 1), uz = at(b, j, 2) - at(a, j, 2), vx = at(i, d, 0) - at(i, c, 0), vy = at(i, d, 1) - at(i, c, 1), vz = at(i, d, 2) - at(i, c, 2); let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z), o = (j * W + i) * 3; if (l > 1e-10) { const s = flip ? -1 / l : 1 / l; nor[o] = x * s; nor[o + 1] = y * s; nor[o + 2] = z * s; } }
    for (const [j, q] of [[0, 1], [nv, nv - 1]]) { const o0 = j * W * 3; let z = 0; for (let i = 0; i < W; i++) if (Math.hypot(nor[o0 + i * 3], nor[o0 + i * 3 + 1], nor[o0 + i * 3 + 2]) < .5) z++; if (z > W * .6) { let x = 0, y = 0, w = 0; for (let i = 0; i < W; i++) { const o = (q * W + i) * 3; x += nor[o]; y += nor[o + 1]; w += nor[o + 2]; } const l = Math.hypot(x, y, w) || 1; for (let i = 0; i < W; i++) { nor[o0 + i * 3] = x / l; nor[o0 + i * 3 + 1] = y / l; nor[o0 + i * 3 + 2] = w / l; } } }
    if (this.auto) { let d = 0, n = 0; const zed = this.auto === 'z'; for (let o = 0; o < nor.length; o += 3) { const l = Math.hypot(pos[o], pos[o + 2]) || 1; d += zed ? nor[o + 2] : (nor[o] * pos[o] + nor[o + 2] * pos[o + 2]) / l; n++; } if (d < -.2 * n) { flip = !flip; for (let o = 0; o < nor.length; o++) nor[o] = -nor[o]; } }
    const { A, B = A, C = B, pat = 0, fab = 0, glow = 0 } = k;
    const cols = []; if (gore) for (let q = 0; q < gore; q++) { const a = Math.round(q * nu / gore), b = Math.round((q + 1) * nu / gore); for (let i = a; i <= b; i++) cols.push([i, (a + b) / 2 / nu, i < b]); } else for (let i = 0; i < W; i++) cols.push([i, 0, i < nu]);
    for (let j = 0; j < H; j++) for (const [i, gc] of cols) { const o = (j * W + i) * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2], t = uv ? uv(i / nu, j / nv, x, y, z, gc) : [U[i], Vv[j]]; this.p.push(x, y, z); this.n.push(nor[o], nor[o + 1], nor[o + 2]); this.uv.push(t[0], t[1]); this.a.push(...A); this.b.push(...B); this.c.push(...C); this.f.push(pat, fab, shade ? shade(i / nu, j / nv, x, y, z) : 1, glow); }
    const Q = cols.length; for (let j = 0; j < nv; j++) for (let i = 0; i < Q; i++) { if (!cols[i][2]) continue; const a = base + j * Q + i, b = a + 1, c = a + Q, d = c + 1; if (flip) this.i.push(a, c, b, b, c, d); else this.i.push(a, b, c, b, d, c); }
    if (m) this.transform(m, base); return this;
  }
  transform(m, from = 0) { const e = m.elements, nm = new THREE.Matrix3().getNormalMatrix(m).elements; for (let k = from; k < this.count; k++) { const o = k * 3, x = this.p[o], y = this.p[o + 1], z = this.p[o + 2], a = this.n[o], b = this.n[o + 1], c = this.n[o + 2]; this.p[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.p[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; this.p[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const nx = nm[0] * a + nm[3] * b + nm[6] * c, ny = nm[1] * a + nm[4] * b + nm[7] * c, nz = nm[2] * a + nm[5] * b + nm[8] * c, l = Math.hypot(nx, ny, nz) || 1; this.n[o] = nx / l; this.n[o + 1] = ny / l; this.n[o + 2] = nz / l; } return this; }
  bounds() { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let o = 0; o < this.p.length; o++) { const k = o % 3, x = this.p[o]; if (x < a[k]) a[k] = x; if (x > b[k]) b[k] = x; } return { min: a, max: b }; }
  // Packed for the graphics card: 44 bytes a point, and the copy in main memory is let go after upload.
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.count, free = function () { this.array = null; }, put = (name, arr, size, norm) => { const a = new THREE.BufferAttribute(arr, size, norm); a.onUpload(free); g.setAttribute(name, a); }, col = src => { const o = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o[i * 4 + k] = Math.round(Math.sqrt(Math.min(1, Math.max(0, src[i * 3 + k]))) * 255); return o; };
    put('position', new Float32Array(this.p), 3); const N = new Int16Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(this.n[i * 3 + k] * 32767); put('normal', N, 4, true); put('cuv', new Float32Array(this.uv), 2); put('ca', col(this.a), 4, true); put('cb', col(this.b), 4, true); put('cc', col(this.c), 4, true);
    const F = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { F[i * 4] = this.f[i * 4]; F[i * 4 + 1] = this.f[i * 4 + 1]; F[i * 4 + 2] = Math.round(Math.min(1, this.f[i * 4 + 2]) * 255); F[i * 4 + 3] = Math.round(this.f[i * 4 + 3] * 255); } put('cf', F, 4, true); const I = n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), ix = new THREE.BufferAttribute(I, 1); ix.onUpload(free); g.setIndex(ix); g.computeBoundingSphere(); return g;
  }
  // ---------- parts ----------
  ball(r, { k, m, nu = 20, nv = 14, sx = 1, sy = 1, sz = 1, lump = 0, ls = 3, shade } = {}) { return this.surface(nu, nv, (u, v) => { const t = u * 6.28318, f = v * Math.PI, s = Math.sin(f), x = Math.cos(t) * s, y = Math.cos(f), z = Math.sin(t) * s, q = lump ? r * (1 + lump * (fbm(x * ls, y * ls, z * ls) - .5) * 2) : r; return [x * q * sx, y * q * sy, z * q * sz]; }, { wrap: true, k, m, shade }); }
  box(w, h, d, { k, m, round = .3, nu = 28, nv = 14, lump = 0, uv, shade } = {}) { const pw = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e); return this.surface(nu, nv, (u, v) => { const t = u * 6.28318 + .7854, f = v * Math.PI, s = pw(Math.sin(f), round), x = pw(Math.cos(t), round) * s, y = pw(Math.cos(f), round), z = pw(Math.sin(t), round) * s, q = lump ? 1 + lump * (fbm(x * 3, y * 3, z * 3) - .5) * 2 : 1; return [x * w / 2 * q, y * h / 2 * q, z * d / 2 * q]; }, { wrap: true, k, m, shade, uv: uv || ((u, v, x, y, z) => [Math.abs(x) > w * .47 ? z + x : x, y + z * .35]) }); }
  tube(path, rad, { k, m, nu = 10, nv = 24, capped = true, shade } = {}) {
    const at = capped && nv > 2 ? j => j === 0 ? 0 : j === nv ? 1 : .012 + .976 * (j - 1) / (nv - 2) : j => j / nv, fr = []; let up = new THREE.Vector3(0, 0, 1), first = true;
    for (let j = 0; j <= nv; j++) { const t = at(j), a = path(Math.max(0, t - .01)), b = path(Math.min(1, t + .01)), d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (first && Math.abs(d.dot(up)) > .9) up.set(1, 0, 0); first = false; const s = new THREE.Vector3().crossVectors(d, up).normalize(); up = new THREE.Vector3().crossVectors(s, d).normalize(); fr.push([path(t), s, up.clone()]); }
    return this.surface(nu, nv, (u, v) => { const j = Math.round(v * nv), [o, s, w] = fr[j]; let r = typeof rad === 'function' ? rad(at(j), u) : rad; if (capped && (j === 0 || j === nv)) r = 0; const a = u * 6.28318, c = Math.cos(a) * r, d = Math.sin(a) * r; return [o[0] + s.x * c + w.x * d, o[1] + s.y * c + w.y * d, o[2] + s.z * c + w.z * d]; }, { wrap: true, k, m, flip: true, shade });
  }
  lathe(pts, { k, m, nu = 40, sub = 3, sx = 1, sz = 1, wob = null, flip = false, shade } = {}) { const n = (pts.length - 1) * sub, pt = v => { const f = v * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i, a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; return this.surface(nu, n, (u, v) => { const [r, y] = pt(v), t = u * 6.28318, w = wob ? wob(t, v, r) : [0, 0]; return [Math.cos(t) * (r + w[0]) * sx, y + w[1], Math.sin(t) * (r + w[0]) * sz]; }, { wrap: true, k, m, flip, shade }); }
}

const GLSL = `
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.31)); }
float vn(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 x){ return vn(x)*.5+vn(x*2.07+3.1)*.3+vn(x*4.3+7.7)*.2; }
float st(float x,float w,float p,float a){ float f=abs(fract(x/p)-.5)*p; return (1.-smoothstep(w*.5-a,w*.5+a,f)); }
float ed(float d,float a){ return 1.-smoothstep(-a,a,d); }
mat2 rt(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 weave(vec2 uv, float id, vec3 A, vec3 B, vec3 C, float px){
  float a=px*.75; vec3 c=A; float u=uv.x, v=uv.y;
  if(id<.5) return A;
  if(id<1.5) return mix(A,B,st(u,.0019,.0165,a)*.85);
  if(id<2.5) return mix(A,B,st(v,.013,.03,a));
  if(id<3.5){ c=mix(A,B,st(u,.023,.056,a)); return mix(c,C,st(u+.028,.003,.056,a)); }
  if(id<4.5) return mix(A,B,.5*(st(u,.0125,.025,a)+st(v,.0125,.025,a)));
  if(id<5.5){ float s=.092; float bx=st(u,.036,s,a),by=st(v,.036,s,a); c=mix(A,B,.5*(bx+by)); float dx=st(u+.046,.012,s,a),dy=st(v+.046,.012,s,a); c=mix(c,B*.45,.45*(dx+dy)); float lx=st(u+.046,.0028,s,a),ly=st(v+.046,.0028,s,a); c=mix(c,C,.8*max(lx,ly)); float wx=st(u,.0024,s,a),wy=st(v,.0024,s,a); return mix(c,vec3(.92),.45*max(wx,wy)); }
  if(id<6.5) return mix(A,B,.8*max(st(u,.0024,.058,a),st(v,.0024,.07,a)));
  if(id<7.5){ float t=.0034; vec2 g=floor(uv/t); float w=step(mod(g.x,8.),3.5), f=step(mod(g.y,8.),3.5), tw=step(mod(g.x-g.y,4.),1.5); float k=mix(f,w,tw); float blur=smoothstep(.35,1.1,px/t); return mix(mix(A,B,k),mix(A,B,.5),blur); }
  if(id<8.5){ float cw=.024; float ci=floor(u/cw); float d=mod(ci,2.)*2.-1.; float k=st(v+d*u,.0034,.0072,a); float seam=st(u,.0012,cw,a); return mix(mix(A,B,k*.75),A*.72,seam*.6); }
  if(id<9.5){ vec2 q=uv/.036; q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; return mix(A,B,ed(length(f)*.036-.0092,a)); }
  if(id<10.5){ c=A; for(int l=0;l<3;l++){ float s=l==0?.075:l==1?.052:.03; vec2 q=uv/s+float(l)*7.3; vec2 g=floor(q); vec2 r=h2(g+float(l)*31.); vec2 f=fract(q)-.5-(r-.5)*.42; f*=rt(r.x*6.28); float R=l==2?.13:.29+.09*r.y, an=atan(f.y,f.x), L=length(f);
      if(l<2){ vec2 lf=f*rt(1.1+r.y); float leaf=length(vec2(lf.x*1.0-.34,lf.y*2.6))-.17; c=mix(c,mix(vec3(.13,.32,.15),A,.22),ed(leaf*s,a)); }
      float pet=L-R*(.62+.38*abs(cos(an*2.5))); vec3 fc=r.y>.5?B:C; fc=mix(fc*.72,fc,smoothstep(0.,R,L)); c=mix(c,fc,ed(pet*s,a)); c=mix(c,mix(vec3(.95,.75,.2),A,.2),ed((L-R*.24)*s,a)); } return c; }
  if(id<11.5){ float s=.082; vec2 q=uv/s; q.x+=.5*mod(floor(q.y),2.); vec2 g=floor(q); float fl=mod(g.x+g.y,2.)*2.-1.; vec2 f=(fract(q)-.5)*vec2(fl,1.); f.y+=.06; float bend=smoothstep(-.1,.42,f.y); f.x-=.22*bend*bend; float w=mix(.27,.02,smoothstep(-.08,.42,f.y)); float d=length(vec2(f.x,min(f.y+.08,0.)+max(f.y-.4,0.)))-w; c=mix(A,B,ed(d*s,a)); c=mix(c,A,ed((d+.055)*s,a)); c=mix(c,C,ed((d+.095)*s,a)); c=mix(c,B,ed((length(f+vec2(0.,.08))-.06)*s,a)); vec2 e=fract(uv/s*3.)-.5; return mix(c,C,ed((length(e)-.09)*s/3.,a)*step(.03,d)); }
  if(id<12.5){ float n=(vn(uv*vec2(420.,46.))-.5)*.011; float z=abs(fract(u/.078)-.5)*.078*1.7; float y=v+z+n; float k1=st(y,.03,.092,a+.0016), k2=st(y+.046,.017,.092,a+.0016), k3=st(y,.009,.092,a+.0016); c=mix(A,B,k1); c=mix(c,C,k2); return mix(c,A,k3); }
  if(id<13.5){ float s=.0115; vec2 q=uv/s; vec2 f=fract(q)-.5; vec2 ce=(floor(q)+.5)*s; vec2 m=mod(ce,.092)-.046; float L=length(m); float on=max(step(abs(L-.034),.0062),max(step(L,.008),step(abs(L-.0195),.0056))); vec2 m2=mod(ce+.046,.092)-.046; on=max(on,step(length(m2),.009)); float d=length(f)-.33; vec3 dot_=mix(B,vec3(.97,.93,.84),.35); c=mix(A,dot_,ed(d*s,a)*on); return mix(c,A*.6,ed((length(f)-.09)*s,a)*on*.6); }
  if(id<14.5){ float s=.062; vec2 q=uv/s; q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; f.y+=.03; float fx=abs(f.x); float petal=1e3; for(int i=0;i<3;i++){ float an=float(i)*.72; vec2 p=vec2(fx,f.y)*rt(an); petal=min(petal,length(vec2(p.x*2.7,p.y-.19))-.165); } float stem=max(fx-.016,abs(f.y+.16)-.17); float d=min(petal,stem); c=mix(A,B,ed(d*s,a)*(.86+.14*vn(uv*900.))); c=mix(c,C,ed((length(f+vec2(0.,.02))-.052)*s,a)); vec2 e=fract(uv/s*2.+.5)-.5; return mix(c,C,ed((length(e)-.06)*s*.5,a)*step(.09,d)); }
  if(id<15.5){ float n1=fb(uv*19.), n2=fb(uv*22.+9.), n3=fb(uv*26.+21.); c=A; c=mix(c,B,smoothstep(-a*20.,a*20.,n1-.53)); c=mix(c,C,smoothstep(-a*20.,a*20.,n2-.58)); return mix(c,vec3(.05,.05,.04),smoothstep(-a*20.,a*20.,n3-.64)); }
  if(id<16.5){ float s=.027; vec2 q=uv/s; q+=.35*vec2(vn(q*1.3),vn(q*1.3+5.)); vec2 g=floor(q); float d=9.,k=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y); vec2 r=o+h2(g+o)*.62-fract(q)+.19; float L=length(r*vec2(1.,.82+.3*h1(g+o))); if(L<d){d=L;k=atan(r.y,r.x)+h1(g+o)*6.;} } float ring=abs(d-.27)-.085*(.75+.5*vn(vec2(k*1.6,g.x))); float gap=step(.32,fract(k*.5)); c=mix(A,mix(A,B,.5),ed((d-.24)*s,a)); return mix(c,vec3(.06,.045,.035),ed(ring*s,a)*max(gap,.0)); }
  if(id<17.5){ vec2 q=vec2(u/.075,v/.115); vec2 r=vec2(q.x+q.y,q.x-q.y); vec2 g=floor(r); float k=mod(g.x+g.y,2.); float hh=mod(g.x,2.); c=mix(A,mix(B,C,hh),k); vec2 l=abs(fract(r+.5)-.5); float ln=min(l.x,l.y)*.04; float dash=step(.4,fract((q.x+q.y+q.y)*9.)); return mix(c,vec3(.94),ed(ln-.0011,a)*dash*.8); }
  if(id<18.5){ vec2 q=uv-vec2(.0,1.2); q+=.035*(vec2(vn(uv*13.),vn(uv*13.+4.))-.5); float L=length(q),an=atan(q.y,q.x); float w=sin(L*62.-an*2.+3.*vn(uv*9.)); float w2=sin(L*31.+an*3.); c=mix(A,B,smoothstep(-.25,.35,w)); c=mix(c,C,smoothstep(.2,.7,w2)); return mix(c,vec3(.97),smoothstep(.45,1.,fb(uv*21.))*.6+.12*smoothstep(.8,1.,abs(w))); }
  if(id<19.5){ float y=v; float k=step(1.245,y)+step(1.225,y); c=y>1.245?B:y>1.225?C:A; if(y<.3) c=mix(A,B,step(.12,mod(y+u*.3,.24))); return c; }
  if(id<20.5){ float z=abs(fract(u/.052)-.5)*.052*1.5; c=mix(A,B,st(v+z,.015,.04,a)); return mix(c,C,st(v+z+.02,.0036,.04,a)); }
  if(id<21.5){ float s=.052; vec2 q=uv/s; q.x+=.5*mod(floor(q.y),2.); vec2 g=floor(q),f=(fract(q)-.5)*rt(h1(g)*.9-.45); float an=atan(f.x,f.y), L=length(f); float t=abs(fract(an/1.256637+.5)-.5)*2.; float R=.31*mix(1.,.4,smoothstep(0.,1.,t)); return mix(A,h1(g+3.)>.72?C:B,ed((L-R)*s,a)); }
  if(id<22.5){ float s=.0058; vec2 g=floor(uv/s); float row=mod(g.y,34.); float x=g.x; float k=0.; vec3 k1=B; if(row<7.){ float m=mod(x,12.); k=step(abs(abs(m-6.)-row),.6)+step(abs(m-6.)+abs(row-3.),1.6); } else if(row<9.){ k=step(1.5,mod(x+row,3.)); k1=C; } else if(row<11.){ k=0.; } else if(row<22.){ float m=abs(mod(x,16.)-8.),r=abs(row-16.); k=step(m+r,5.6)*(1.-step(m+r,3.6))+step(m+r,1.6); k+=step(abs(m-8.)+r,2.2); k1=C; } else if(row<24.){ k=0.; } else if(row<26.){ k=1.; } else if(row<31.){ k=step(mod(x+row,4.),1.5); } vec3 r=mix(A,k1,clamp(k,0.,1.)); return mix(r,mix(A,k1,.3),smoothstep(.95,2.3,px/s)); }
  if(id<23.5) return mix(A,B,.62*smoothstep(.42,.7,vn(uv*vec2(620.,130.)))+.2*vn(uv*60.));
  if(id<24.5){ float y=(u*.62+v)+.0052*sin((u-v*.4)*150.); c=mix(A,B,st(y,.009,.034,a)); c=mix(c,C,st(y+.012,.005,.034,a)); return mix(c,vec3(.96),st(y+.022,.003,.034,a)*.85); }
  if(id<25.5){ vec3 G=vec3(.86,.63,.2); float s=.05; vec2 q=uv/s; q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; float an=atan(f.y,f.x),L=length(f); float d=L-.23*(.66+.34*abs(cos(an*3.))); c=mix(A,G,ed(d*s,a)*.92); c=mix(c,A,ed((L-.075)*s,a)); float l=min(abs(fract(q.x+q.y)-.5),abs(fract(q.x-q.y)-.5)); return mix(c,G,ed((l-.018)*s,a)*.5); }
  if(id<26.5){ float s=.034; float x=abs(fract(u/s)-.5)*s; float y=fract(v/.075)*.075; float tri=step(y,.03)*ed(x-(.03-y)*.5,a); c=mix(A,vec3(.86,.63,.2),max(tri,step(.034,y)*step(y,.04))); return mix(c,B,step(.044,y)*step(y,.062)); }
  if(id<27.5) return mix(A,mix(A,vec3(.82,.87,.93),.62),smoothstep(.38,.78,fb(uv*vec2(8.,5.)))*.85);
  if(id<28.5) return mix(A,vec3(.9,.92,.94),.55+.25*fb(uv*9.));
  if(id<29.5) return mix(A*.8,vec3(.93,.95,.97),smoothstep(.42,.6,fb(uv*26.)));
  if(id<30.5){ float s=.075; vec2 q=uv/s+.12*vec2(vn(uv*8.),vn(uv*8.+3.)); vec2 g=floor(q),f=abs(fract(q)-.5); float r=h1(g); c=r<.3?A:r<.55?mix(A,vec3(.85,.88,.92),.5):r<.75?B:C; c*=.86+.28*h1(g+9.); float e=(.5-max(f.x,f.y))*s; c=mix(c,vec3(.95,.8,.45),ed(abs(e-.0038)-.0007,a)*step(.4,fract((q.x+q.y)*12.))); return mix(c*.55,c,smoothstep(0.,.0022,e)); }
  if(id<31.5){ c=A; for(int l=0;l<3;l++){ float s=l==0?.055:l==1?.028:.013; vec2 q=uv/s+float(l)*3.7,g=floor(q),r=h2(g+float(l)*11.); vec2 f=fract(q)-r; float R=(.05+.2*r.x*r.y)*(.8+.5*vn(vec2(atan(f.y,f.x)*2.,g.x))); if(h1(g+5.)>.45) c=mix(c,r.x>.6?B:r.y>.5?C:vec3(.95),ed((length(f)-R)*s,a)); } return c; }
  if(id<32.5){ vec2 q=uv/vec2(.021,.014); q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5); float e=max(f.x,f.y); return A*mix(1.12,.5,smoothstep(.36,.5,e))*(.9+.2*h1(floor(q))); }
  if(id<33.5){ vec2 q=uv/.0115; vec2 g=floor(q),f=fract(q)-.5; float k=mod(g.x+g.y,2.); float e=k>.5?abs(f.x):abs(f.y); return mix(A,B,k*.35)*mix(1.08,.5,smoothstep(.3,.5,e)); }
  if(id<34.5){ vec2 q=vec2(u+v,u-v)/.036; vec2 f=abs(fract(q)-.5); float e=min(f.x,f.y)*.036; float ds=step(.38,fract((f.x>f.y?q.x:q.y)*6.)); return mix(A,B,ed(e-.0009,a)*ds*.9); }
  if(id<35.5) return A;
  if(id<36.5) return A;
  if(id<37.5) return A;
  if(id<38.5){ float g=vn(vec2(u*260.,v*9.))*.5+vn(vec2(u*70.+3.*vn(uv*6.),v*3.))*.5; return A*(.72+.5*g); }
  return A;
}`;

export function clothMaterial(debug = 0) {
  const m = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, envMapIntensity: .8, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cuv; attribute vec3 ca, cb, cc; attribute vec4 cf; varying vec2 vC; varying vec3 vA, vB, vK; varying vec4 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = cuv; vA = ca * ca; vB = cb * cb; vK = cc * cc; vF = vec4(cf.xy * 255., cf.zw);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vC; varying vec3 vA, vB, vK; varying vec4 vF; uniform mat3 normalMatrix;' + GLSL)
      .replace('#include <color_fragment>', `
        float px = max(length(dFdx(vC)), length(dFdy(vC))) + 1e-6; float pid = floor(vF.x + .5), fid = floor(vF.y + .5); bool inner = !gl_FrontFacing;
        vec3 cl = weave(vC, inner ? 0. : pid, vA, vB, vK, px); if (inner) cl = mix(vA, vB, .35) * .62;
        float near = 1. - smoothstep(.0009, .0036, px); // fine weave only when close enough to see
        if (fid < .5) cl *= 1. + near * .08 * (vn(vC * 1500.) - .5);
        else if (fid < 1.5) cl *= 1. + near * .3 * (vn(vC * vec2(900., 60.)) * .5 + vn(vC * vec2(60., 900.)) * .5 - .5);
        else if (fid > 3.5 && fid < 4.5) { float tw = st(vC.x + vC.y, .0009, .0021, px); cl = mix(cl, mix(cl, vec3(.82, .87, .93), .4), near * tw * .55); cl *= .92 + .16 * vn(vC * vec2(300., 20.)); }
        else if (fid > 6.5 && fid < 7.5) { float r = h1(floor(vC * 620.)); cl = mix(cl, r > .5 ? vK : vec3(.9), near * step(.86, r) * .5); cl *= .84 + .32 * vn(vC * 420.); }
        else if (fid > 5.5 && fid < 6.5) { vec2 q = vC / vec2(.0052, .0042); float cx = fract(q.x) - .5; float k = fract(q.y + abs(cx) * 1.1); cl *= mix(1., .62 + .5 * smoothstep(0., .3, k) * smoothstep(1., .7, k) + .1 * (1. - abs(cx) * 2.), near); }
        else if (fid > 19.5 && fid < 20.5) { float g = vn(vec2(vC.x * 210. + 4. * vn(vC * 7.), vC.y * 7.)); cl *= .78 + .42 * g; }
        else if (fid > 13.5 && fid < 14.5) { vec2 q = vC / .0075; vec2 g = floor(q), f = abs(fract(q) - .5); float k = mod(g.x + g.y, 2.); cl *= mix(1.1, .55, smoothstep(.25, .5, k > .5 ? f.x : f.y)) * (.9 + .2 * h1(g)); }
        diffuseColor.rgb = cl * vF.z;` + (debug ? 'if (inner) diffuseColor.rgb = vec3(1., 0., 1.);' : ''))
      .replace('#include <roughnessmap_fragment>', `float R0 = .88; if (fid > 1.5 && fid < 2.5) R0 = .3; else if (fid < 3.5 && fid > 2.5) R0 = .95; else if (fid > 7.5 && fid < 8.5) R0 = .42; else if (fid > 8.5 && fid < 9.5) R0 = .1; else if (fid > 9.5 && fid < 10.5) R0 = .4; else if (fid > 11.5 && fid < 12.5) R0 = .55; else if (fid > 14.5 && fid < 15.5) R0 = .22; else if (fid > 15.5 && fid < 16.5) R0 = .08; else if (fid > 16.5 && fid < 17.5) R0 = .2; else if (fid > 17.5 && fid < 18.5) R0 = .3; else if (fid > 19.5 && fid < 20.5) R0 = .38; if (pid > 34.5 && pid < 35.5) R0 += .06; if (inner) R0 = .8; float roughnessFactor = R0;`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = (fid > 14.5 && fid < 15.5 && !inner) ? 1. : (fid > 16.5 && fid < 17.5) ? .75 : 0.;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); vec2 dux = dFdx(vC), duy = dFdy(vC); float h = 0., am = 0.; vec2 e = vec2(.0006, 0.);
          #define HB(q) (hb(q))
          float s0 = 0., sx = 0., sy = 0.; 
          ${['vC', 'vC+e.xy', 'vC+e.yx'].map((q, i) => `{ vec2 q = ${q}; float z = 0.;
            if (fid > 4.5 && fid < 5.5) z = .0016 * abs(sin(q.x * 560.)); else if (fid > 5.5 && fid < 6.5) { vec2 g = q / vec2(.0052, .0042); float cx = fract(g.x) - .5; float k = fract(g.y + abs(cx) * 1.1); z = .0011 * sin(k * 3.14159) * (1. - abs(cx)); }
            else if (fid > 7.5 && fid < 8.5) z = .00042 * vn(q * 640.); else if (fid > 10.5 && fid < 11.5) z = .0011 * vn(q * 520.); else if (fid > 18.5 && fid < 19.5) z = .0024 * vn(q * 420.); else if (fid > 6.5 && fid < 7.5) z = .0008 * vn(q * 500.); else if (fid > 12.5 && fid < 13.5) z = .0003 * vn(q * 700.);
            else if (fid > 1.5 && fid < 2.5) z = .0007 * vn(q * 42.); else if (fid > 9.5 && fid < 10.5) z = .0013 * vn(q * 60.) + .0005 * vn(q * 190.); else if (fid > 20.5 && fid < 21.5) z = .0004 * vn(q * 800.); else if (fid > 13.5 && fid < 14.5) z = .0008 * abs(sin(q.x * 420.) * sin(q.y * 420.)); else if (fid < 1.5) z = .0014 * vn(q * 30.);
            if (pid > 34.5 && pid < 35.5) z += .0022 * vn(q * 150.); if (pid > 36.5 && pid < 37.5) z += .0026 * abs(sin(q.x * 520.)); if (pid > 31.5 && pid < 32.5) { vec2 g = q / vec2(.021, .014); g.x += .5 * mod(floor(g.y), 2.); vec2 f = abs(fract(g) - .5); z += .0022 * (1. - smoothstep(.3, .5, max(f.x, f.y))); }
            ${['s0', 'sx', 'sy'][i]} = z; }`).join('\n')}
          float du = (sx - s0) / e.x, dv = (sy - s0) / e.x; vec3 N = normal; vec3 Tt = normalize(dpx * duy.y - dpy * dux.y + 1e-9), Bt = normalize(dpy * dux.x - dpx * duy.x + 1e-9); float fade = 1. - smoothstep(.0012, .006, px); if (fid < 2.5 || (fid > 9.5 && fid < 10.5)) fade = max(fade, .75);
          normal = normalize(N - fade * (du * Tt + dv * Bt) * (dot(cross(dpx, dpy), N) > 0. ? 1. : 1.));
          if (fid > 16.5 && fid < 17.5) { vec2 g = floor(vC / .0062), r = h2(g) - .5; normal = normalize(normal + vec3(r * 1.1, 0.)); } }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float nv = saturate(dot(normal, normalize(vViewPosition))), fr = pow(1. - nv, 3.); float sh = .12; if (fid > 2.5 && fid < 3.5) sh = 1.25; else if (fid > 5.5 && fid < 7.5) sh = .3; else if (fid > 10.5 && fid < 11.5) sh = .5; else if (fid > 12.5 && fid < 13.5) sh = .3; else if (fid > 21.5) sh = .9; else if (fid > 1.5 && fid < 2.5) sh = .3; else if (fid > 7.5 && fid < 10.5) sh = .04; else if (fid > 14.5 && fid < 18.5) sh = 0.;
          if (fid > 2.5 && fid < 3.5) { reflectedLight.directDiffuse *= .62 + .5 * fr; reflectedLight.indirectDiffuse *= .7; }
          reflectedLight.indirectDiffuse += (diffuseColor.rgb * .8 + .06) * sh * fr * .8; totalEmissiveRadiance += diffuseColor.rgb * vF.w; }`);
  };
  if (debug) m.customProgramCacheKey = () => 'dbg';
  return m;
}
