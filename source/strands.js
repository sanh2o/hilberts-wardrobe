// The thread drawing: every line is a bundle of paths. Lines peel away as choices close.
export class River {
  constructor(cv) { this.cv = cv; this.x = cv.getContext('2d'); this.t = 0; this.N = 150; this.cut = []; this.seed = [...Array(this.N)].map((_, i) => ({ a: ((i * .6180339) % 1) * 2 - 1, p: (i * 1.7) % 6.28, s: .6 + ((i * .37) % 1) * .8, c: i % 9 === 0 ? 1 : i % 5 === 0 ? 2 : 0 })); this.seed.sort((a, b) => Math.abs(a.a) - Math.abs(b.a)); this.lv = null; }
  // stops: x positions of the stations; left: share of threads still alive after each station (1..0)
  draw(dt, stops, left, now, H, W, still) {
    const d = Math.min(2, window.devicePixelRatio || 1), { cv, x } = this; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } if (!still) this.t += dt;
    if (!this.lv || this.lv.length !== left.length) this.lv = [...left]; for (let i = 0; i < left.length; i++) this.lv[i] += (left[i] - this.lv[i]) * Math.min(1, dt * 2.6);
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round'; const mid = H / 2, amp = H * .46, n = stops.length;
    const live = this.lv, cols = ['rgba(222,178,98,', 'rgba(247,248,243,', 'rgba(156,197,176,'];
    for (let i = this.N - 1; i >= 0; i--) {
      const q = this.seed[i], rank = i / this.N; x.beginPath(); let px = stops[0], py = mid; x.moveTo(px, py); let dead = false, al = .5;
      for (let s = 0; s < n - 1 && !dead; s++) {
        const x0 = stops[s], x1 = stops[s + 1], L = x1 - x0, open = live[s]; if (rank > open && i > 0) { if (L < 60) { dead = true; al = .12; break; } // peel away at this station
          const dir = q.a < 0 ? -1 : 1, len = L * (.22 + .3 * q.s * .6); x.bezierCurveTo(px + len * .5, py, px + len * .6, mid + dir * amp * (.5 + .5 * q.s * .7), px + len, mid + dir * amp * 1.25); dead = true; al = .2; break; }
        const spread = amp * Math.pow(Math.max(.015, open), .8) * (s >= now ? .95 : .8), wob = Math.sin(this.t * .7 * q.s + q.p + s * 2.1) * 3 * open; const cy = mid + q.a * spread + wob, xm = (x0 + x1) / 2; x.bezierCurveTo(x0 + L * .2, py, x0 + L * .24, cy, xm, cy); x.bezierCurveTo(x1 - L * .24, cy, x1 - L * .2, mid, x1, mid); px = x1; py = mid; }
      x.lineWidth = i === 0 ? 2.4 : q.c === 0 ? .9 : .7; x.strokeStyle = cols[i === 0 ? 0 : q.c] + (i === 0 ? 1 : al) + ')'; x.stroke();
    }
  }
}
// The fan from the chosen alcove to a few of the dishes it could become.
export function fan(cv, from, tos, W, H, t, grow) {
  const d = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); if (!from || !tos.length || grow <= 0) return;
  x.save(); x.beginPath(); x.rect(0, 0, from.x + (W - from.x) * grow, H); x.clip(); const n = 84;
  for (let i = 0; i < n; i++) { const q = (i * .6180339) % 1, y1 = -H * .1 + q * H * 1.15, sw = Math.sin(t * .5 + i) * 7; x.beginPath(); x.moveTo(from.x, from.y); x.bezierCurveTo(from.x + (W - from.x) * .35, from.y + sw, from.x + (W - from.x) * .5, y1, W + 10, y1 + sw * 2); x.strokeStyle = i % 4 ? 'rgba(236,196,120,.17)' : 'rgba(247,248,243,.22)'; x.lineWidth = .8; x.stroke(); }
  for (const p of tos) { x.beginPath(); x.moveTo(from.x, from.y); x.bezierCurveTo(from.x + (p.x - from.x) * .45, from.y, from.x + (p.x - from.x) * .5, p.y, p.x, p.y); x.strokeStyle = 'rgba(240,200,120,.95)'; x.lineWidth = 2; x.stroke(); } x.restore();
}
