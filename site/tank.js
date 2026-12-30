/* Water tank buttons. Dark glass that fills on hover, focus or touch. The surface is a row of springs, so it ripples
   where the pointer moves and a press splashes. The label turns dark under water: a second copy is cut to the water's shape.
   Colour, speed and size are CSS variables: --tank-color, --tank-speed, --tank-size. Nothing is drawn while a button rests. */
{
const SEL = '.btn,.chip,.bill,.qt,.st,.rnd,#shutx', calm = matchMedia('(prefers-reduced-motion:reduce)'), live = new Map(), cl = (x, a, b) => Math.min(b, Math.max(a, x)); let raf = 0, prev = 0;
const seen = new IntersectionObserver(l => l.forEach(x => { const t = live.get(x.target); if (t) { t.vis = x.isIntersecting; if (!t.vis && !t.want) end(t) } wake() }));
const rest = b => b.getAttribute('aria-pressed') === 'true' ? 1.12 : b.matches('.hot,#charge') ? .26 : 0;
function start(b) {
  let t = live.get(b); if (t) return t; const s = getComputedStyle(b), c = document.createElement('canvas'), l = document.createElement('span'); c.className = 'tk'; l.className = 'tl'; l.setAttribute('aria-hidden', 'true');
  t = { b, c, l, lv: rest(b), lvv: 0, y: [], v: [], p: [], want: false, press: 0, x: .5, vis: true, w: 0, h: 0, born: 0, col: s.getPropertyValue('--tank-color').trim() || '#ff8a66', sp: parseFloat(s.getPropertyValue('--tank-speed')) || 1 }; live.set(b, t); seen.observe(b); return t;
}
/* put the layers in, or back in when the page has rewritten the label */
function dress(t) { if (t.c.parentNode === t.b && t.l.parentNode === t.b) return; t.c.remove(); t.l.remove(); t.l.innerHTML = ''; for (const n of t.b.childNodes) if (!(n.classList?.contains('spl'))) t.l.append(n.cloneNode(true)); t.l.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); t.b.append(t.c, t.l) }
function end(t) { t.c.remove(); t.l.remove(); seen.unobserve(t.b); live.delete(t.b); t.b.style.background = '' }
function kick(t, x, v, wide = 2) { const n = t.y.length, i = Math.round(cl(x, 0, 1) * (n - 1)); for (let k = -wide; k <= wide; k++) if (i + k >= 0 && i + k < n) t.v[i + k] += v * (1 - Math.abs(k) / (wide + 1)) }
function step(t, dt) {
  const b = t.b; if (!b.isConnected) return end(t); if (!t.vis) return; dress(t); const w = b.clientWidth, h = b.clientHeight; if (!w || !h) return end(t);
  if (w !== t.w || h !== t.h) { const n = Math.round(cl(w / 6, 9, 46)); t.y = Array(n).fill(0); t.v = Array(n).fill(0); t.w = w; t.h = h; const r = Math.min(devicePixelRatio || 1, 2); t.c.width = Math.round(w * r); t.c.height = Math.round(h * r); t.r = r }
  const slow = calm.matches, base = rest(b), goal = t.press > 0 ? (base > 1 ? .7 : 1.02) : t.want ? (base > 1 ? .74 : .76) : base; t.press -= dt; dt *= t.sp; t.born += dt;
  t.lvv += ((goal - t.lv) * (slow ? 60 : 46) - t.lvv * (slow ? 16 : 8.5)) * dt; t.lv += t.lvv * dt; const n = t.y.length; let en = 0;
  if (!slow) for (let q = 0; q < 2; q++) { const d = dt / 2; for (let i = 0; i < n; i++) { const y = t.y[i], a = t.y[i ? i - 1 : 0], c = t.y[i < n - 1 ? i + 1 : i]; t.v[i] += ((a + c - 2 * y) * 640 - y * 34 - t.v[i] * (t.want ? 2.6 : 6)) * d } for (let i = 0; i < n; i++) { t.y[i] = cl(t.y[i] + t.v[i] * d, -h * .45, h * .45); en = Math.max(en, Math.abs(t.y[i]), Math.abs(t.v[i]) * .05) } }
  const top = i => h * (1 - t.lv) + t.y[i] + (slow || t.lv < .03 ? 0 : Math.sin(i * .55 + t.born * 3.2) * Math.min(1.4, h * .02)), g = t.c.getContext('2d'); g.setTransform(t.r, 0, 0, t.r, 0, 0); g.clearRect(0, 0, w, h); b.style.background = base ? 'linear-gradient(#ffffff38,#ffffff0d 34%,#fff0 60%),var(--tank-glass)' : ''; if (base) b.style.color = 'var(--cream)';
  const line = o => { g.beginPath(); for (let i = 0; i < n; i++) { const x = i / (n - 1) * w, y = top(i) + o; if (i) { const x0 = (i - .5) / (n - 1) * w; g.quadraticCurveTo((i - 1) / (n - 1) * w, top(i - 1) + o, x0, (top(i - 1) + top(i)) / 2 + o); if (i === n - 1) g.lineTo(x, y) } else g.moveTo(x, y) } };
  if (t.lv > .005 || en > .4) {
    g.fillStyle = t.col; g.globalAlpha = .4; line(-h * .07 + Math.sin(t.born * 2) * 1.5); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.globalAlpha = 1; line(0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); const s = g.createLinearGradient(0, h * (1 - t.lv), 0, h); s.addColorStop(0, '#ffffff4d'); s.addColorStop(.35, '#ffffff00'); s.addColorStop(1, '#5a14003d'); g.fillStyle = s; g.fill(); g.strokeStyle = '#fff2ea'; g.globalAlpha = .9; g.lineWidth = 1.5; line(.6); g.stroke(); g.globalAlpha = 1;
    if (!slow && t.want && Math.random() < dt * 7 && t.p.length < 14) t.p.push({ x: Math.random() * w, y: h + 3, r: 1 + Math.random() * 2, u: 1 });
  }
  t.p = t.p.filter(p => { if (p.u) { p.y -= (20 + p.r * 9) * dt; const i = Math.round(cl(p.x / w, 0, 1) * (n - 1)); if (p.y < top(i) + 2) { t.v[i] -= 26; return false } g.strokeStyle = '#fff2ea'; g.globalAlpha = .7; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.stroke() } else { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const i = Math.round(cl(p.x / w, 0, 1) * (n - 1)); if (p.vy > 0 && p.y > top(i)) { t.v[i] += 60; return false } g.globalAlpha = 1; g.fillStyle = t.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill() } return p.y < h + 9 }); g.globalAlpha = 1;
  let d = `M0 ${h + 2}`; for (let i = 0; i < n; i++) d += `L${(i / (n - 1) * w).toFixed(1)} ${cl(top(i), -2, h + 2).toFixed(1)}`; t.l.style.clipPath = `path("${d}L${w} ${h + 2}Z")`;
  if (!t.want && t.press <= 0 && Math.abs(goal - t.lv) < .006 && Math.abs(t.lvv) < .03 && en < .7) { b.style.color = ''; end(t) }
}
function loop(n) { const dt = Math.min(.033, (n - prev) / 1000 || .016); prev = n; for (const t of [...live.values()]) step(t, dt); raf = !document.hidden && [...live.values()].some(t => t.vis) ? requestAnimationFrame(loop) : 0 }
function wake() { if (!raf && live.size) { prev = performance.now(); raf = requestAnimationFrame(loop) } }
document.addEventListener('visibilitychange', wake);
const hit = e => { const b = e.target.closest?.(SEL); return b && !b.disabled ? b : null };
function splash(b, u, v) { const t = start(b); t.press = .34; if (!calm.matches) { const h = b.clientHeight; if (t.y.length) kick(t, u, h * 9, 3); else setTimeout(() => t.y.length && kick(t, u, h * 9, 3), 30); for (let i = 0; i < 7; i++) t.p.push({ x: u * b.clientWidth, y: b.clientHeight * .5, vx: (Math.random() - .5) * 260, vy: -90 - Math.random() * 170, r: 1.5 + Math.random() * 2.5 }); const r = b.getBoundingClientRect(), big = r.width > 90; window.EZFX?.burst(r.left + u * r.width, r.top + r.height * v, { drops: big ? 20 : 9, colors: [t.col, t.col, '#ffc2ad'], w: r.width * .35, h: 8, force: big ? .9 : .6, size: big ? 1 : .75 }) } wake() }
const spot = (b, e) => { const r = b.getBoundingClientRect(); return [cl((e.clientX - r.left) / r.width, 0, 1), cl((e.clientY - r.top) / r.height, 0, 1)] };
document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const b = hit(e); if (b && !b.contains(e.relatedTarget)) { const t = start(b); t.want = true; t.x = spot(b, e)[0]; wake() } });
document.addEventListener('pointerout', e => { const b = hit(e), t = b && live.get(b); if (t && !b.contains(e.relatedTarget)) { t.want = b.matches(':focus-visible'); wake() } });
document.addEventListener('pointermove', e => { const b = hit(e), t = b && live.get(b); if (!t || !t.y.length) return; const [u] = spot(b, e), d = u - t.x; t.x = u; kick(t, u, -cl(Math.abs(d) * t.w * 9, 0, t.h * 3.2), 1) }, { passive: true });
document.addEventListener('pointerdown', e => { const b = hit(e); if (!b) return; const [u, v] = spot(b, e), t = start(b); if (e.pointerType === 'touch') { t.want = true; const off = () => { removeEventListener('pointerup', off); removeEventListener('pointercancel', off); setTimeout(() => { t.want = false; wake() }, 420) }; addEventListener('pointerup', off); addEventListener('pointercancel', off) } splash(b, u, v) });
document.addEventListener('focusin', e => { const b = hit(e); if (b?.matches(':focus-visible')) { start(b).want = true; wake() } });
document.addEventListener('focusout', e => { const b = hit(e), t = b && live.get(b); if (t) { t.want = false; wake() } });
document.addEventListener('keydown', e => { if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return; const b = hit(e); if (b) splash(b, .5, .5) });
}
