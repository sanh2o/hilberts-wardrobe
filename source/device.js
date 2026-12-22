// Phones, tablets and web servers: screen shape, calm behaviour in the background, and picking up where you left off.
// The same file is used by Hilbert's Kitchen and Hilbert's Wardrobe. The matching layout rules are in mobile.css.
const SIDE = '(max-height: 500px) and (orientation: landscape)', TALL = '(max-width: 860px)', $ = s => document.querySelector(s);
export const web = !!$('meta[name=hilbert-web]'); // true only in the copy made for a server
export const touch = matchMedia('(pointer: coarse)').matches;
export const shape = () => matchMedia(SIDE).matches ? 'side' : matchMedia(TALL).matches ? 'tall' : 'wide';

// Work out which band of the screen is free, so the lit alcove always sits in the middle of it.
// V.base: how far back the camera stands. V.midX, V.midY: how far to slide the picture. V.band: top and bottom of the free part.
export function fitBand(V, cellH, fov, mode) {
  if (V.shape === 'wide') { V.base = V.home = 12.9; V.room = 0; return; }
  const box = e => { const q = $(e); return { x: q.offsetLeft, y: q.offsetTop, w: q.offsetWidth, h: q.offsetHeight }; }, side = V.shape === 'side', T = box('#tally'), K = box('#ticket'), R = box('#rail'), N = box('#menu');
  const top = T.y + T.h + 3, bottom = side ? R.y - 2 : K.y - 3, free = Math.max(110, bottom - top), cell = Math.min(free * (side ? 1.06 : 1.02), side ? 330 : V.H * .332);
  V.band = [top, bottom]; V.base = cellH * V.H / (2 * Math.tan(fov * Math.PI / 360) * cell); V.home = side ? 8.4 : 12.9; V.midY = V.H / 2 - (top + bottom) / 2; V.midX = side ? V.W / 2 - (R.x + K.x) / 2 : 0; V.menuX = side ? V.W / 2 - (R.x + N.x) / 2 : 0; V.room = side ? K.x - T.x - 16 : V.W - 24;
}

// A clear message when the browser cannot draw 3D at all.
export function stop(title, text) { document.body.insertAdjacentHTML('beforeend', `<div class="stop" role="alert"><h2>${title}</h2><p>${text}</p><button>Try again</button></div>`); $('.stop button').onclick = () => location.reload(); }
export function firstLight(make) { try { return make(); } catch (e) { document.body.classList.remove('loading'); stop('3D drawing is switched off here', 'This game needs WebGL 2. Try the newest Safari, Chrome, Edge or Firefox. On an iPhone or iPad it needs iOS 15 or later.'); throw e; } }

// Phones take the graphics chip away from pages in the background. Come back to the same place when that happens.
const tab = { get: k => { try { return sessionStorage.getItem('hilbert_' + k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem('hilbert_' + k, v); } catch { /* private window */ } } };
export function guard(canvas, before) {
  setTimeout(() => tab.set('lost', 0), 60000);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); before(); const n = +tab.get('lost') || 0, again = () => { if (document.hidden) return document.addEventListener('visibilitychange', again, { once: true }); if (n >= 3) return stop('The drawing stopped', 'The graphics chip was taken away several times. Closing other tabs usually helps. Your game is saved.'); tab.set('lost', n + 1); tab.set('resume', 1); location.reload(); }; setTimeout(again, 300); });
}
export const resuming = () => { const r = tab.get('resume') === '1'; tab.set('resume', 0); return r; };

// The phone's back button or back swipe closes a panel first, then returns to the front door, and only then leaves the page.
let inside = false; const push = () => { try { history.pushState({ hilbert: 1 }, ''); inside = true; } catch { /* some frames refuse */ } };
export const entered = () => { if (!inside) push(); };
export const left = () => { if (inside) { inside = false; try { history.back(); } catch { /* some frames refuse */ } } };
export function backButton(home, atHome) { addEventListener('popstate', () => { if (!inside) return; inside = false; const d = $('dialog[open]'); if (d) { d.close(); if (!atHome()) push(); } else if (!atHome()) home(); }); }
export const address = hash => { try { history.replaceState(history.state, '', hash || location.pathname + location.search); } catch { /* files and frames may refuse */ } };

// Send a link when the game runs from a server.
export async function share(title, hash, copied) { const url = location.href.split('#')[0] + hash; if (touch && navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copied(url); }

// Older browsers: rounded rectangles on a canvas.
const C2 = CanvasRenderingContext2D.prototype; if (!C2.roundRect) C2.roundRect = function (x, y, w, h, r) { this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };

if (web && 'serviceWorker' in navigator && isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* plays online only */ }));

/* On a phone, make a dial's word smaller until it fits its box, on one line or two. */
export function fitWord(b, on) { b.style.fontSize = ''; if (!on) return; const box = b.parentElement, high = () => [...box.children].reduce((s, e) => s + e.offsetHeight, 0); let s = parseFloat(getComputedStyle(b).fontSize); while (s > 10.5 && box.clientHeight && (b.scrollWidth > b.clientWidth + 1 || high() > box.clientHeight)) b.style.fontSize = (s -= .5) + 'px'; }
