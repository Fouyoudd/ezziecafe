/* Magnetic ring. A dot sits on the pointer; a ring follows on springs, stretches along its path, and snaps to the shape of
   links and buttons, pulling them a little. Works on the customer screen and the open item, with mouse and touch.
   Colour, speed and size are CSS variables: --ring-color, --ring-speed, --ring-size. */
{
const AREA = '#v-home,#item', HIT = 'a[href],button:not(:disabled),.tube', root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)'), cl = (x, a, b) => Math.min(b, Math.max(a, x));
const dot = document.createElement('i'), ring = document.createElement('i'); dot.id = 'mdot'; ring.id = 'mring'; const word = document.createElement('b'); ring.append(word); for (const e of [dot, ring]) { e.setAttribute('aria-hidden', 'true'); document.body.append(e) }
const val = n => getComputedStyle(root).getPropertyValue(n); let SP = 1, SZ = 1; const read = () => { SP = parseFloat(val('--ring-speed')) || 1; SZ = (parseFloat(val('--ring-size')) || 100) / 100 }; read(); addEventListener('resize', () => { read(); wake() });
const S = {}; for (const k of ['x', 'y', 'w', 'h', 'r']) S[k] = { p: 0, v: 0 }; let px = 0, py = 0, on = false, down = 0, hold = null, raf = 0, prev = 0, quiet = 0, free = 1; const pulled = new Map();
const spring = (s, to, k, c, dt) => { s.v += ((to - s.p) * k - s.v * c) * dt; s.p += s.v * dt };
/* the thing under the pointer, or just beside it */
function find() { const at = (x, y) => { const e = document.elementFromPoint(x, y), h = e?.closest?.(HIT); return h && h.closest(AREA) && !h.closest('#ring') ? h : null }; let h = at(px, py); if (h) return h; for (let i = 0; i < 8 && !h; i++) h = at(px + Math.cos(i * .785) * 15 * SZ, py + Math.sin(i * .785) * 15 * SZ); return h && h.offsetWidth < 280 ? h : null }
const $m = () => document.getElementById('item').open ? '' : 'Next';
/* over things you play with, the ring opens into a round label */
function say() { const e = document.elementFromPoint(px, py); return !e || !e.closest ? '' : e.id === 'liq' ? $m()  : e.closest('.card') ? 'Open' : e.closest('#lab') ? 'Swing' : '' }
function loop(n) {
  const real = Math.min(.033, (n - prev) / 1000 || .016), dt = real * SP; prev = n; const slow = calm.matches; hold = on ? find() : null; const tell = on ? say() : ''; if (tell) hold = null; if (tell && word.textContent !== tell) word.textContent = tell; ring.classList.toggle('tell', !!tell); let tx = px, ty = py, base = (tell ? 74 : 38) * SZ * (down ? .74 : 1), tw = base, th = base, tr = base / 2, lx = 0, ly = 0;
  if (hold) {
    const e = hold.matches('.tube') ? hold.querySelector('b') : hold, r = e.getBoundingClientRect(), o = pulled.get(e) || { x: { p: 0, v: 0 }, y: { p: 0, v: 0 } }, cx = r.left + r.width / 2 - o.x.p, cy = r.top + r.height / 2 - o.y.p, f = e !== hold || r.width > 280 || slow ? 0 : .2, pad = down ? 1 : 5, R = getComputedStyle(e).borderTopLeftRadius, rad = R.endsWith('%') ? r.height / 2 : parseFloat(R) || 8;
    if (f) { lx = cl((px - cx) * f, -11, 11); ly = cl((py - cy) * f * 1.3, -8, 8); pulled.set(e, o); o.tx = lx; o.ty = ly; o.live = n } tx = cx + lx; ty = cy + ly; tw = r.width + pad * 2; th = r.height + pad * 2; tr = Math.min(rad + pad, th / 2)
  }
  let busy = false; for (const [e, o] of pulled) { const a = o.live === n; spring(o.x, a ? o.tx : 0, 210, a ? 20 : 9, dt); spring(o.y, a ? o.ty : 0, 210, a ? 20 : 9, dt); if (!e.isConnected || (!a && Math.hypot(o.x.p, o.y.p) < .15 && Math.hypot(o.x.v, o.y.v) < 3)) { e.style.translate = ''; pulled.delete(e) } else { e.style.translate = `${o.x.p.toFixed(2)}px ${o.y.p.toFixed(2)}px`; busy = true } }
  if (slow) for (const [k, v] of [['x', tx], ['y', ty], ['w', tw], ['h', th], ['r', tr]]) { S[k].p = v; S[k].v = 0 }
  else for (let q = 0; q < 2; q++) { const d = dt / 2, k = hold ? 420 : 300, c = hold ? 30 : 27; spring(S.x, tx, k, c, d); spring(S.y, ty, k, c, d); spring(S.w, tw, 340, 25, d); spring(S.h, th, 340, 25, d); spring(S.r, tr, 300, 30, d) }
  free += ((hold ? 0 : 1) - free) * (1 - Math.exp(-dt * 12)); const sp = Math.hypot(S.x.v, S.y.v), s = slow ? 0 : Math.min(.42, sp / 3200) * free * (tell ? .4 : 1), a = Math.atan2(S.y.v, S.x.v);
  dot.style.transform = `translate(${px}px,${py}px) scale(${tell ? 0 : hold ? .7 : down ? 1.4 : 1})`; ring.style.width = Math.max(4, S.w.p) + 'px'; ring.style.height = Math.max(4, S.h.p) + 'px'; ring.style.borderRadius = Math.max(0, S.r.p) + 'px'; ring.style.transform = `translate(${S.x.p}px,${S.y.p}px) translate(-50%,-50%) rotate(${a}rad) scale(${1 + s},${1 - s * .55}) rotate(${-a}rad)`;
  if (busy || sp > 4 || Math.abs(S.w.v) + Math.abs(S.h.v) > 4 || Math.hypot(tx - S.x.p, ty - S.y.p) > .5) quiet = 0; else quiet += real; raf = quiet < .3 && !document.hidden ? requestAnimationFrame(loop) : 0;
}
function wake() { quiet = 0; if (!raf && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(loop) } }
function come(e) { const host = document.querySelector('dialog[open]') || document.body; if (ring.parentNode !== host) host.append(dot, ring); px = e.clientX; py = e.clientY; if (!on) { on = true; if (!root.classList.contains('ringon')) { S.x.p = px; S.y.p = py; S.w.p = S.h.p = 6; S.r.p = 3; for (const k in S) S[k].v = 0 } root.classList.add('ringon') } root.classList.toggle('ringtouch', e.pointerType === 'touch'); wake() }
function rest() { if (!on) return; on = false; down = 0; root.classList.remove('ringon'); wake() }
const inside = e => e.target.closest?.(AREA) && !e.target.closest('input:not([type=range]),#code');
document.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && !down) return; inside(e) ? come(e) : rest() }, { passive: true });
document.addEventListener('pointerdown', e => { if (!inside(e)) return; down = 1; come(e) }, { passive: true });
const up = e => { down = 0; if (e.pointerType === 'touch') setTimeout(() => !down && rest(), 380); wake() }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
root.addEventListener('pointerleave', rest); addEventListener('blur', rest); addEventListener('scroll', () => on && wake(), { passive: true }); document.addEventListener('visibilitychange', () => document.hidden ? rest() : wake()); addEventListener('ez-view', () => document.body.dataset.v !== 'home' && rest());
}
