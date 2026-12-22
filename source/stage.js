// The mirror, the velvet curtain and turning plinth, and the small pictures.
import { THREE } from './materials.js';
import { buildOutfit } from './tailor.js';
import { hashPath } from './engine.js';
import { piece } from './wall.js';

const VELVET = { v: `uniform float uOpen, uSide, uT, uW; varying float vF; varying vec2 vUv2;`, body: (n) => `
  float u = uv.x, w = mix(1., .27, uOpen); float ph = u * 46. + uSide * 2.; float amp = mix(.075, .13, uOpen);
  float sway = sin(uT * .9 + uv.y * 3. + uSide) * .012 * (1. - uv.y) + uOpen * (1. - uOpen) * .6 * sin(uv.y * 3.14159) * .5;
  float f = sin(ph) + .28 * sin(ph * .37 + 1.7); float fd = cos(ph) * 46. + .28 * .37 * 46. * cos(ph * .37 + 1.7);
  ${n}` };
function curtain(side) {
  const g = new THREE.PlaneGeometry(1, 1, 230, 12), m = new THREE.MeshStandardMaterial({ color: '#7d1030', roughness: .95, side: THREE.DoubleSide, envMapIntensity: .3 }); m.userData.u = { uOpen: { value: 0 }, uSide: { value: side }, uT: { value: 0 }, uW: { value: 3.4 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VELVET.v).replace('#include <beginnormal_vertex>', VELVET.body('vec3 objectNormal = normalize(vec3(-fd * amp / (W * w) , 0., 1.));').replace(/W/g, 'uW')).replace('#include <begin_vertex>', 'vec3 transformed = vec3(uSide * (uW * 1.12 - uW * 1.13 * w * (1. - u)) - uSide * sway * 1.4, (uv.y - .5) * 4.6, f * amp); vF = f; vUv2 = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vF; varying vec2 vUv2;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .42 + .58 * smoothstep(-1.2, 1., vF); if (vUv2.y < .035) diffuseColor.rgb = vec3(.78, .52, .16) * (.7 + .5 * fract(vUv2.x * 420.));')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ float fr = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); reflectedLight.indirectDiffuse += diffuseColor.rgb * fr * 1.6; }'); };
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; return q;
}
export class Stage {
  constructor(scene, cloth) {
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g); this.cloth = cloth; const brass = new THREE.MeshStandardMaterial({ color: '#d8a94e', metalness: 1, roughness: .2, envMapIntensity: 1.5 }), black = new THREE.MeshStandardMaterial({ color: '#1d1119', roughness: .12, envMapIntensity: 1 });
    this.floor = new THREE.Mesh(new THREE.BoxGeometry(26, .3, 12.4), new THREE.MeshStandardMaterial({ color: '#2b1622', roughness: .16, envMapIntensity: .9 })); this.floor.position.set(0, -.36, .9); this.floor.receiveShadow = true; this.g.add(this.floor);
    const cyl = (r0, r1, h, y, m) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 72), m); q.position.y = y; q.castShadow = q.receiveShadow = true; this.g.add(q); return q; }; cyl(1.02, 1.05, .09, -.165, black); cyl(1.03, 1.03, .018, -.115, brass); cyl(.8, .83, .1, -.06, black); cyl(.81, .81, .02, -.01, brass); cyl(.775, .775, .012, .0002, new THREE.MeshStandardMaterial({ color: '#efe3e6', roughness: .42, envMapIntensity: .7 })); this.fig0 = .0062;
    this.gauze = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#1b0b16', transparent: true, opacity: 0, depthWrite: false })); this.gauze.position.set(0, 2, -3.2); this.gauze.renderOrder = -1; this.g.add(this.gauze);
    this.fig = new THREE.Group(); this.fig.scale.setScalar(1.36); this.fig.position.y = this.fig0; this.g.add(this.fig); this.L = curtain(-1); this.R = curtain(1); for (const c of [this.L, this.R]) { c.position.set(0, 1.62, 1.55); c.castShadow = false; this.g.add(c); }
    const sw = new THREE.PlaneGeometry(1, 1, 200, 16), sp = sw.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i) * 7.4, v = .5 - sp.getY(i), q = Math.abs(((x / 1.48 + 40.5) % 1) * 2 - 1), drop = .24 + .24 * (1 - q * q); sp.setXYZ(i, x, -v * drop, .07 * Math.sin(v * 13) * (1 - q * .7) + .05 * v); } sw.computeVertexNormals();
    this.swag = new THREE.Mesh(sw, new THREE.MeshStandardMaterial({ color: '#8c1436', roughness: .9, side: THREE.DoubleSide, envMapIntensity: .35 })); this.swag.position.set(0, 3.0, 1.8); this.g.add(this.swag); this.t = 0; this.yaw = 0; this.drag = 0;
  }
  clear() { for (const m of [...this.fig.children]) { this.fig.remove(m); m.geometry.dispose(); } }
  set(path, build) { this.clear(); const F = buildOutfit(path, build), a = new THREE.Mesh(F.mesh.geometry(), this.cloth), b = F.mesh.bounds(); a.castShadow = a.receiveShadow = true; this.fig.add(a); this.tall = b.max[1]; this.wide = Math.max(b.max[0], -b.min[0]); this.yaw = -.5; }
  update(dt, reveal, halves, top, dim) { // how far left and right the camera sees at the curtain, and how high
    this.t += dt; this.gauze.material.opacity = dim; const e = reveal * reveal * (3 - 2 * reveal); for (const c of [this.L, this.R]) { const u = c.material.userData.u; u.uOpen.value = e; u.uT.value = this.t; u.uW.value = halves[c === this.L ? 0 : 1]; c.position.y = top - 2.2; } this.swag.position.y = top + .02 + e * .1; this.yaw += dt * .32 * Math.min(1, reveal * 1.5) + this.drag; this.drag *= Math.pow(.02, dt); this.fig.rotation.y = this.yaw;
  }
}
// A live glass: whatever is on the figure right now, turning slowly.
export class Mirror {
  constructor(renderer, env, cloth) {
    this.r = renderer; this.cloth = cloth; this.s = new THREE.Scene(); this.s.environment = env; this.s.environmentIntensity = .6; const L = new THREE.DirectionalLight('#fff3e2', 2.4), L2 = new THREE.DirectionalLight('#cfe0ff', .8); L.position.set(-2.4, 4, 3.6); L2.position.set(3, 2, -2); this.s.add(L, L2, new THREE.HemisphereLight('#fffaf4', '#8a7a80', .55)); this.cam = new THREE.PerspectiveCamera(20, 1, .5, 30);
    this.back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { asp: { value: 1 }, px: { value: .01 } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy * 2., .999, 1.); }', fragmentShader: `varying vec2 q; uniform float asp, px; void main(){ vec2 p = vec2(q.x - .5, q.y * asp); float d = p.y > asp - .5 ? length(p - vec2(0., asp - .5)) - .5 : -1.; float a = 1. - smoothstep(-px, px, d);
      vec3 c = mix(vec3(.40, .36, .42), vec3(.80, .80, .84), smoothstep(-.1, .95, q.y)); c += .10 * smoothstep(.10, .0, abs(q.x + q.y * .5 - .62)) + .06 * smoothstep(.04, .0, abs(q.x + q.y * .5 - .86)); float fl = smoothstep(.16, .13, q.y); c = mix(c, vec3(.27, .19, .25), fl * .85); float v = length((q - vec2(.5, .55)) * vec2(1.1, .9)); c *= 1. - .42 * v * v; gl_FragColor = vec4(c, a); }` })); this.back.frustumCulled = false; this.back.renderOrder = -1; this.s.add(this.back);
    this.fig = new THREE.Group(); this.s.add(this.fig); this.yaw = -.35; this.key = ''; this.pop = 1; this.top = 1.8; this.topT = 1.8; this.w = .5; this.wT = .5;
  }
  set(path, build, detail = .75) { const key = build + path.map(q => [q.b, q.c, q.p, q.f, q.t].join('.')).join(); if (key === this.key) return; this.key = key; const F = buildOutfit(path, build, detail), m = new THREE.Mesh(F.mesh.geometry(), this.cloth), b = F.mesh.bounds(); for (const o of [...this.fig.children]) { this.fig.remove(o); o.geometry.dispose(); } this.fig.add(m); this.topT = Math.max(1.8, b.max[1]); this.wT = Math.max(.34, b.max[0], -b.min[0], b.max[2] * .9); this.pop = .965; }
  draw(cv, dt, W, H, px) { // drawn in a corner of the main canvas, then copied into the page; W, H in page pixels
    if (!W || !this.fig.children.length) return; const r = this.r, pr = r.getPixelRatio(), sz = r.getSize(this._v ||= new THREE.Vector2()), q = Math.min(1, (sz.x - 1) / W, (sz.y - 1) / H), w = Math.round(W * q * pr), h = Math.round(H * q * pr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const asp = H / W, k = Math.min(1, dt * 7); this.yaw += dt * .42; this.fig.rotation.y = this.yaw; this.pop += (1 - this.pop) * k; this.top += (this.topT - this.top) * k; this.w += (this.wT - this.w) * k; this.fig.scale.setScalar(this.pop);
    const t = Math.tan(10 * Math.PI / 180), need = Math.max((this.top + .30) / 2, (this.w + .06) * asp), d = need / t; this.cam.aspect = 1 / asp; this.cam.position.set(0, this.top / 2 + .10, d); this.cam.lookAt(0, this.top / 2 - .02, 0); this.cam.updateProjectionMatrix(); this.back.material.uniforms.asp.value = asp; this.back.material.uniforms.px.value = 1 / w;
    r.setRenderTarget(null); r.setViewport(0, 0, w / pr, h / pr); r.setScissor(0, 0, w / pr, h / pr); r.setScissorTest(true); r.setClearColor(0, 0); r.clear(); r.render(this.s, this.cam); const x = cv.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, w, h); r.setScissorTest(false); r.setViewport(0, 0, sz.x, sz.y);
  }
}
// Small pictures of pieces and whole outfits, drawn in a corner of the main canvas and copied out.
export class Thumbs {
  constructor(renderer, env, cloth) { this.r = renderer; this.cloth = cloth; this.s = new THREE.Scene(); this.s.environment = env; this.s.environmentIntensity = .62; const L = new THREE.DirectionalLight('#fff3e2', 2.4); L.position.set(-2.4, 4, 3.6); this.s.add(L, new THREE.HemisphereLight('#fffaf4', '#9a8a90', .6)); this.cam = new THREE.PerspectiveCamera(20, 1, .1, 60); this.cache = new Map(); }
  shot(key, make, W, H, frame) {
    const hit = this.cache.get(key); if (hit) { this.cache.delete(key); this.cache.set(key, hit); return hit; } const geo = make(), m = new THREE.Mesh(geo.geo, this.cloth), r = this.r, pr = r.getPixelRatio(), sz = r.getSize(new THREE.Vector2()), k = Math.min(1, sz.x * pr / W, sz.y * pr / H), w = Math.floor(W * k), h = Math.floor(H * k); this.s.add(m); this.cam.aspect = w / h; frame(m, geo); this.cam.updateProjectionMatrix();
    r.setRenderTarget(null); r.setViewport(0, 0, w / pr, h / pr); r.setScissor(0, 0, w / pr, h / pr); r.setScissorTest(true); r.setClearColor(0, 0); r.clear(); r.render(this.s, this.cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, w, h); r.setScissorTest(false); r.setViewport(0, 0, sz.x, sz.y); this.s.remove(m); geo.geo.dispose(); this.cache.set(key, c); if (this.cache.size > 260) this.cache.delete(this.cache.keys().next().value); return c;
  }
  piece(d, px = 176) { return this.shot(`p${d.b}|${d.c}|${d.p}|${d.f}|${d.t}`, () => piece(d, .62), px, px, (m, g) => { const h = g.h, w = g.w, s = Math.max(h, w) / 2 * 1.2, D = s / Math.tan(10 * Math.PI / 180), y = g.hang ? -h / 2 : h / 2; m.rotation.y = .12; this.cam.near = D * .05; this.cam.far = D * 4; this.cam.position.set(0, y + D * .1, D); this.cam.lookAt(0, y, 0); }); }
  outfit(path, build, w = 150, h = 270) { return this.shot('o' + build + hashPath(path) + '.' + path.length, () => { const F = buildOutfit(path, build, .62), b = F.mesh.bounds(); return { geo: F.mesh.geometry(), b }; }, w, h, (m, { b }) => { const top = Math.max(1.8, b.max[1]), wide = Math.max(b.max[0], -b.min[0]) + .04, need = Math.max((top + .12) / 2, wide * h / w), D = need / Math.tan(10 * Math.PI / 180); m.rotation.y = .3; this.cam.near = .5; this.cam.far = D * 3; this.cam.position.set(0, top / 2 + .2, D); this.cam.lookAt(0, top / 2 - .005, 0); }); }
}
