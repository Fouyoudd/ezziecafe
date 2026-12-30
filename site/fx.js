/* Effects: one world per menu category, bursts of real ingredients, wet springy buttons, air over the walk-in.
   Pictures come from img/bits.webp (tools/cut_bits.py). Everything here is decoration: the site works without it. */
{
const $ = i => document.getElementById(i), all = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 700;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), R = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)], OUT = 'cubic-bezier(.16,1,.3,1)', JUMP = 'cubic-bezier(.3,1.7,.5,1)';
const KIND = ['drinks', 'snacks', 'sweets', 'rice'], BITS = { all: ['ice', 'lemon', 'berry', 'chip', 'basil', 'blue', 'banana', 'cuke', 'avo', 'pep'], drinks: ['ice', 'ice', 'ice', 'lemon', 'berry', 'avo'], snacks: ['chip', 'chip', 'fry', 'fry', 'pep', 'tomato', 'basil', 'bacon'], sweets: ['blue', 'blue', 'banana', 'berry', 'cookie'], rice: ['cuke', 'cuke', 'shroom', 'garlic', 'garlic'] };
const OWN = { latte: ['ice'], icedcoffee: ['ice'], matcha: ['ice', 'berry'], oreo: ['cookie'], avocado: ['avo', 'ice'], soda: ['berry', 'lemon', 'ice'], pizza: ['pep', 'basil'], eggdrop: ['basil'], grilled: ['basil'], nachos: ['chip', 'tomato'], fries: ['fry', 'bacon'], pancakes: ['blue'], icewaffle: ['banana', 'cookie'], chickwaffle: ['garlic'], friedchicken: ['cuke', 'garlic'], buffalo: ['cuke'], porkteri: ['garlic'], chickteri: ['garlic'], beef: ['shroom', 'garlic'] };
const LIQ = { latte: '#8a4b1f', icedcoffee: '#5b2c12', matcha: '#5f8a2c', oreo: '#5a3a2a', avocado: '#6c8c22', soda: '#e23b46' };
const sheet = new Image(); sheet.src = 'img/bits.webp'; const bit = n => one(EZBITS[n]);
function put(g, r, x, y, s, a) { if (!sheet.complete || !sheet.naturalWidth) return; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(sheet, ...r, -r[2] * s / 2, -r[3] * s / 2, r[2] * s, r[3] * s); g.restore() }
function fit(cv, cap = 1.5) { const r = Math.min(devicePixelRatio || 1, cap), w = cv.clientWidth, h = cv.clientHeight, W = Math.round(w * r), H = Math.round(h * r); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H } const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h] }

/* ---------- bursts: droplets and ingredients thrown from any point on the screen */
const over = document.createElement('canvas'); over.id = 'fx'; over.setAttribute('aria-hidden', 'true'); document.body.append(over); let ps = [], running = false, bt = 0;
function burst(x, y, o = {}) {
  if (still) return; const host = document.querySelector('dialog[open]') || document.body; if (over.parentNode !== host) host.append(over); const f = o.force || 1;
  for (let i = 0; i < (o.drops ?? 10); i++) { const a = R(-Math.PI, 0) + (o.round ? R(0, Math.PI) : 0), v = R(140, 480) * f; ps.push({ x: x + R(-.5, .5) * (o.w || 20), y: y + R(-.5, .5) * (o.h || 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * f, r: R(2.5, 8) * (o.size || 1), c: one(o.colors || ['#e9802a']), l: R(.5, .95), t: 0 }) }
  for (let i = 0; i < (o.bits ?? 0); i++) { const a = R(-Math.PI * .92, -Math.PI * .08), v = R(300, 720) * f; ps.push({ x: x + R(-.4, .4) * (o.w || 20), y: y + R(-.3, .3) * (o.h || 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, s: R(.28, .55) * (small ? .8 : 1), b: bit(one(o.names || BITS.all)), a: R(0, 6), w: R(-7, 7), l: R(1.1, 1.7), t: 0 }) }
  if (!running) { running = true; bt = performance.now(); requestAnimationFrame(fly) }
}
function fly(n) {
  const dt = Math.min(.033, (n - bt) / 1000); bt = n; const [g, w, h] = fit(over); ps = ps.filter(p => (p.t += dt) < p.l && p.y < h + 90);
  for (const p of ps) { p.vy += (p.b ? 1500 : 1300) * dt; p.vx *= 1 - dt * .8; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.t / p.l; if (p.b) { p.a += p.w * dt; g.globalAlpha = cl((1 - k) * 4); put(g, p.b, p.x, p.y, p.s * cl(p.t * 9), p.a) } else { g.globalAlpha = 1; g.fillStyle = p.c; const q = p.r * (1 - k * k), st = cl(Math.hypot(p.vx, p.vy) / 900, 0, .7); g.beginPath(); g.ellipse(p.x, p.y, q * (1 + st), q * (1 - st * .5), Math.atan2(p.vy, p.vx), 0, 7); g.fill() } }
  g.globalAlpha = 1; if (ps.length) requestAnimationFrame(fly); else { running = false; g.clearRect(0, 0, w, h) }
}
window.EZFX = { burst, OWN };

/* ---------- worlds */
class World {
  constructor(cv, amb) { this.cv = cv; this.amb = amb; this.m = { x: -999, y: -999, vx: 0, vy: 0 }; this.on = false; this.kind = '' }
  size() { this.w = this.cv.clientWidth; this.h = this.cv.clientHeight }
  set(kind, liquid) {
    this.kind = kind; this.size(); const { w, h, amb } = this, few = small || amb; this.t = 0; this.liquid = liquid || '#b9743a'; this.b = []; this.dust = []; const n = few ? 9 : 17, names = BITS[kind];
    if (kind === 'drinks') { const N = 90; this.c = Array.from({ length: N }, () => ({ y: 0, v: 0 })); this.lv = 0; this.b = amb ? [] : Array.from({ length: few ? 8 : 14 }, (_, i) => ({ r: bit(names[i % names.length]), s: R(.55, .85) * (small ? .72 : 1), x: R(.06, .94) * w, y: -R(60, 900), vx: 0, vy: 0, a: R(0, 6), va: R(-2, 2), wet: false })); this.dust = Array.from({ length: few ? 22 : 44 }, () => ({ x: R(0, w), y: R(h * .5, h), r: R(1.5, 6), v: R(22, 70), p: R(0, 6) })) }
    if (kind === 'snacks') this.b = Array.from({ length: amb ? 7 : few ? 13 : 24 }, (_, i) => { const r = bit(names[i % names.length]), s = R(.55, .85) * (small ? .72 : 1); return { r, s, q: Math.min((r[2] + r[3]) * s * .23, 46), x: R(.04, .96) * w, y: -R(40, 1100), vx: R(-60, 60), vy: 0, a: R(0, 6), va: R(-4, 4) } });
    if (kind === 'sweets') { this.b = Array.from({ length: amb ? 0 : few ? 7 : 12 }, (_, i) => ({ r: bit(names[i % names.length]), s: R(.5, .85) * (small ? .72 : 1), x: R(.03, .97) * w, y: R(.2, .95) * h, ox: 0, oy: 0, a: R(0, 6), va: R(-.5, .5), p: R(0, 6), z: R(.5, 1) })); this.dust = Array.from({ length: few ? 46 : 100 }, () => ({ x: R(0, w), y: R(-h, h), r: R(.8, 2.6), v: R(26, 80), p: R(0, 6) })); const D = Math.max(6, Math.round(w / 74)); this.dr = Array.from({ length: D }, (_, i) => ({ x: (i + .5) / D, l: R(.06, .3), w: R(.32, .5), d: R(0, .9), p: R(0, 6) })) }
    if (kind === 'rice') { this.dust = Array.from({ length: few ? 12 : 22 }, () => ({ x: R(.1, .9) * w, y: R(.2, 1.1) * h, r: R(40, 110) * (small ? .7 : 1), v: R(26, 60), p: R(0, 6) })); this.b = Array.from({ length: amb ? 0 : n }, (_, i) => ({ r: bit(names[i % names.length]), s: R(.5, .82) * (small ? .72 : 1), t0: (i % 3) * .95 + R(0, .35), x0: R(.12, .88), dx: R(-.16, .16), hi: R(.55, .98), a: R(0, 6), va: R(-5, 5) })) }
    if (kind === 'all') this.b = Array.from({ length: amb ? 0 : few ? 12 : 22 }, (_, i) => { const z = R(.45, 1); return { r: bit(names[i % names.length]), s: z * (small ? .62 : .85), z, x: R(0, w), y: R(0, h), ox: 0, oy: 0, a: R(0, 6), va: R(-.5, .5), p: R(0, 6) } });
  }
  splash(x, v) { const c = this.c, i = Math.round(cl(x / this.w) * (c.length - 1)); for (let k = -3; k <= 3; k++) if (c[i + k]) c[i + k].v += v * (1 - Math.abs(k) / 4) }
  top(x) { const f = cl(x / this.w) * (this.c.length - 1), i = Math.min(this.c.length - 2, Math.floor(f)), u = f - i; return this.lv + this.c[i].y * (1 - u) + this.c[i + 1].y * u }
  draw(dt) {
    if (!this.kind) return; const [g, w, h] = fit(this.cv), m = this.m; if (Math.abs(w - this.w) > 40) this.set(this.kind, this.liquid); this.w = w; this.h = h; this.t += dt; const t = this.t; m.vx *= .9; m.vy *= .9; const near = (b, d) => { const x = b.x + (b.ox || 0) - m.x, y = b.y + (b.oy || 0) - m.y, l = Math.hypot(x, y); return l < d ? [x / l || 0, y / l || 0, 1 - l / d] : null };
    if (this.kind === 'drinks') {
      const c = this.c, N = c.length, goal = h * (this.amb ? .985 : small ? .7 : .66); this.lv = this.lv || h; this.lv += (goal - this.lv) * (1 - Math.exp(-dt * 1.9)); for (let i = 0; i < N; i++) { const a = c[i], l = c[Math.max(0, i - 1)].y, r = c[Math.min(N - 1, i + 1)].y; a.v += ((l + r - 2 * a.y) * 520 - a.y * 26 - a.v * 2.1) * dt } for (const a of c) a.y = cl(a.y + a.v * dt, -70, 70);
      if (!this.amb && Math.abs(m.y - this.top(m.x)) < 60 && m.x > 0) this.splash(m.x, m.vy * 9);
      const path = (o, k) => { g.beginPath(); g.moveTo(0, h); for (let i = 0; i < N; i++) g.lineTo(i / (N - 1) * w, this.lv + o + c[i].y * k + Math.sin(i * .16 + t * 1.5 + o) * 4); g.lineTo(w, h); g.fill() };
      g.fillStyle = this.liquid; if (!this.amb) { g.globalAlpha = .38; path(-15, .7) } g.globalAlpha = 1;
      for (const b of this.b) { const y = this.top(b.x), hh = b.r[3] * b.s * .5; if (b.y + hh * .3 > y) { if (!b.wet) { b.wet = true; this.splash(b.x, Math.min(420, b.vy * .55)) } const d = cl((b.y + hh * .3 - y) / hh, 0, 1.6); b.vy += (900 - 2100 * d) * dt; b.vy *= 1 - 2.4 * dt; b.vx += (Math.sin(t * .5 + b.s * 30) * 24 - b.vx) * dt; b.va += (Math.sin(t + b.s * 40) * .4 - b.va) * dt * 1.5 } else b.vy += 1300 * dt; const q = near(b, 120); if (q) { b.vx += q[0] * q[2] * 900 * dt; b.vy += q[1] * q[2] * 900 * dt } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.x < 20 || b.x > w - 20) { b.vx *= -.8; b.x = cl(b.x, 20, w - 20) } put(g, b.r, b.x, b.y, b.s, b.a) }
      if (!this.amb) { g.fillStyle = this.liquid; g.globalAlpha = .7; path(4, 1); g.globalAlpha = .5; g.strokeStyle = '#fffaf0'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(i / (N - 1) * w, this.lv + 4 + c[i].y + Math.sin(i * .16 + t * 1.5 + 4) * 4); g.stroke() }
      g.strokeStyle = '#fffaf0'; g.lineWidth = 1.4; g.globalAlpha = .55; for (const d of this.dust) { d.y -= d.v * dt; const roof = this.amb ? -10 : this.top(d.x) + 8; if (d.y < roof) { d.y = h + 8; d.x = R(0, w) } g.beginPath(); g.arc(d.x + Math.sin(t * 2 + d.p) * 4, d.y, d.r, 0, 7); g.stroke() }
    }
    if (this.kind === 'snacks') {
      const fl = h - 10; for (const b of this.b) { b.vy += 1700 * dt; const q = near(b, 130); if (q) { b.vx += q[0] * q[2] * 5200 * dt + m.vx * q[2] * .5; b.vy += (q[1] - .5) * q[2] * 5200 * dt; b.va += q[0] * 20 * dt } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (this.amb) { b.vy = Math.min(b.vy, 90); if (b.y > h + 80) { b.y = -80; b.x = R(0, w) } continue } if (b.y + b.q > fl) { b.y = fl - b.q; if (b.vy > 60) { b.va = b.vx * .02 + R(-1, 1) } b.vy *= -.42; b.vx *= .82; b.va *= .8 } if (b.x < b.q || b.x > w - b.q) { b.x = cl(b.x, b.q, w - b.q); b.vx *= -.6 } }
      if (!this.amb) for (let k = 0; k < 2; k++) for (let i = 0; i < this.b.length; i++) for (let j = i + 1; j < this.b.length; j++) { const a = this.b[i], b = this.b[j], x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1, o = (a.q + b.q) * .8 - d; if (o > 0) { const nx = x / d, ny = y / d; a.x -= nx * o / 2; a.y -= ny * o / 2; b.x += nx * o / 2; b.y += ny * o / 2; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * .7; a.vy += v * ny * .7; b.vx -= v * nx * .7; b.vy -= v * ny * .7 } } }
      g.globalAlpha = this.amb ? .5 : 1; for (const b of this.b) put(g, b.r, b.x, b.y, b.s, b.a);
    }
    if (this.kind === 'sweets') {
      g.fillStyle = '#fffaf0'; for (const d of this.dust) { d.y += d.v * dt; if (d.y > h + 5) { d.y = -5; d.x = R(0, w) } g.globalAlpha = .85; g.beginPath(); g.arc(d.x + Math.sin(t + d.p) * 12, d.y, d.r, 0, 7); g.fill() } g.globalAlpha = 1; this.float(g, t, dt, near);
      if (!this.amb) { const k = u => 1 - (1 - cl(u)) ** 3, base = 26 * k(t * 1.4); g.fillStyle = '#4a2616'; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, base); const step = w / this.dr.length; this.dr.forEach((d, i) => { const x0 = i * step, x = d.x * w, q = d.w * step * .5, l = base + d.l * h * k((t - d.d) / 1.5) + Math.sin(t * .9 + d.p) * 5 * k(t - d.d); g.bezierCurveTo(x0 + step * .12, base + 9, x - q, base, x - q, Math.max(base + 2, l - q)); g.arc(x, Math.max(base + 2, l - q), q, Math.PI, 0, true); g.bezierCurveTo(x + q, base, x0 + step * .88, base + 9, x0 + step, base) }); g.lineTo(w, -2); g.fill(); g.strokeStyle = '#ffffff4d'; g.lineWidth = 3; g.lineCap = 'round'; this.dr.forEach(d => { const q = d.w * step * .5, l = base + d.l * h * k((t - d.d) / 1.5); if (l > base + 34) { g.beginPath(); g.moveTo(d.x * w - q * .45, base + 16); g.lineTo(d.x * w - q * .45, l - q * 1.3); g.stroke() } }) }
    }
    if (this.kind === 'rice') {
      for (const d of this.dust) { d.y -= d.v * dt; if (d.y < -d.r) { d.y = h + d.r; d.x = R(.1, .9) * w } const x = d.x + Math.sin(t * .8 + d.p) * 34 + (m.x > 0 ? cl((m.x - w / 2) / w, -.5, .5) * (h - d.y) * .3 : 0), a = cl(d.y / h * 1.2) * cl((h + d.r - d.y) / 160) * .2, r = d.r * (1.7 - d.y / h * .7), q = g.createRadialGradient(x, d.y, 0, x, d.y, r); q.addColorStop(0, `rgba(255,250,240,${a})`); q.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = q; g.fillRect(x - r, d.y - r, r * 2, r * 2) }
      for (const b of this.b) { const T = 2.85, u = ((t - b.t0) % T) / 1.75; if (t < b.t0 || u > 1) continue; const y = h * 1.12 - 4 * b.hi * h * u * (1 - u), x = (b.x0 + b.dx * (u - .5)) * w; put(g, b.r, x, y, b.s, b.a + b.va * u) }
    }
    if (this.kind === 'all') this.float(g, t, dt, near);
    g.globalAlpha = 1;
  }
  float(g, t, dt, near) { for (const b of this.b) { const q = near(b, 170); if (q) { b.ox += q[0] * q[2] * 620 * dt; b.oy += q[1] * q[2] * 620 * dt; b.va += q[0] * 3 * dt } b.ox *= 1 - dt * 1.1; b.oy *= 1 - dt * 1.1; b.y -= 13 * b.z * dt; if (b.y < -90) { b.y = this.h + 90; b.x = R(0, this.w) } b.a += b.va * dt; const e = cl(t * 1.6 - b.p * .12); put(g, b.r, b.x + b.ox + Math.sin(t * .5 + b.p) * 18, b.y + b.oy, b.s * (e < 1 ? 1 - (1 - e) ** 3 : 1), b.a) } }
}

/* ---------- the menu stage: a dish parade inside the world of its category */
const show = $('show'), ring = $('ring'), world = new World($('showfx')), LOOK = { all: ['#12382b', '#f6efdd', 'Everything', 'fresh from the counter'], drinks: ['#ecd9b6', '#17261f', 'Drinks', 'cold, layered, poured over ice'], snacks: ['#f3cb74', '#17261f', 'Snacks', 'crunchy, cheesy, made to share'], sweets: ['#efd9cf', '#3a1c10', 'Sweets', 'something soft and sugary'], rice: ['#6e3f24', '#f6efdd', 'Rice meals', 'hot, saucy and filling'] };
let list = [], pos = 0, aim = 0, spd = 0, grab = null, idle = 0, kind = '', shownId = '';
function stage(cat, from) {
  if (window.EZLIQ?.ok) return EZLIQ.category(cat, from);
  const k = cat < 0 ? 'all' : KIND[cat], [bg, ink, name, sub] = LOOK[k]; if (k === kind) return; const first = !kind; kind = k; list = cat < 0 ? ['latte', 'pizza', 'pancakes', 'soda', 'friedchicken', 'nachos', 'matcha', 'icewaffle', 'beef'].map(i => EZMENU.find(m => m.id === i)) : EZMENU.filter(m => m.cat === cat);
  ring.innerHTML = list.map((m, i) => `<button data-i="${i}" aria-label="${m.name}"><img src="layers/${m.id}-dish.webp" alt="" draggable="false"></button>`).join(''); aim = 0; pos = still || first ? 0 : -1.6; spd = 0; idle = 0; shownId = '';
  const f = $('flood'); if (!first && !still) { const r = show.getBoundingClientRect(), x = from ? from.x - r.left : r.width / 2, y = from ? from.y - r.top : 0; f.style.background = bg; f.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(r.width, r.height) * 1.15}px at ${x}px ${y}px)` }], { duration: 850, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished.then(a => { show.style.background = bg; a.cancel() }) } else show.style.background = bg;
  show.style.color = ink; show.dataset.k = k; const dn = $('dname'); dn.style.display = 'none'; dn.offsetWidth; dn.style.display = ''; /* some browsers keep the old text colour otherwise */ $('showt').innerHTML = [...name].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join(''); $('showt').setAttribute('aria-label', name); $('shows').textContent = sub;
  if (!still) { const K = { drinks: [{ transform: 'translateY(-160%) rotate(-14deg)' }, { transform: 'translateY(12%) rotate(4deg)', offset: .6 }, { transform: 'none' }], snacks: [{ transform: 'translateY(-220%) rotate(40deg)' }, { transform: 'translateY(0) scale(1.15,.75)', offset: .55 }, { transform: 'translateY(-18%)', offset: .75 }, { transform: 'none' }], sweets: [{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'scale(1.25) rotate(8deg)', offset: .6 }, { transform: 'none' }], rice: [{ transform: 'translateY(120%) scaleY(1.8)', opacity: 0 }, { transform: 'translateY(-8%)', opacity: 1, offset: .7 }, { transform: 'none' }], all: [{ transform: 'translateY(110%)' }, { transform: 'none' }] }[k]; all('span', $('showt')).forEach((s, i) => s.animate(K, { duration: 850, delay: 160 + i * 45, easing: OUT, fill: 'backwards' })) }
  world.set(k)
}
const mod = i => ((Math.round(i) % list.length) + list.length) % list.length, turn = d => { const n = list.length; return d - Math.round(d / n) * n };
function ringDraw(dt) {
  if (grab === null) { if (still) pos = aim; else { spd += ((aim - pos) * 90 - spd * 13) * dt; pos += spd * dt } if (!still && (idle += dt) > 4.5) { idle = 0; aim = Math.round(aim) + 1 } }
  const W = show.clientWidth, H = show.clientHeight, w = Math.min(W * (small ? .74 : .43), H * .74), gap = w * (small ? .68 : .8), t = performance.now() / 1000;
  all('button', ring).forEach((b, i) => { const d = turn(i - pos), a = Math.abs(d); b.style.width = w + 'px'; b.style.transform = `translate(-50%,-50%) translate(${d * gap}px,${a * a * 16 + (still ? 0 : Math.sin(t * 1.4 + i) * 6 * cl(1 - a))}px) rotate(${cl(d * 9 + (still ? 0 : spd * 2.2), -28, 28)}deg) scale(${cl(1.06 - a * .3, .3, 1.06)})`; b.style.opacity = cl(2.5 - a); b.style.zIndex = 20 - Math.round(a * 4); b.style.visibility = a > 2.5 ? 'hidden' : 'visible'; b.tabIndex = a < .5 ? 0 : -1 });
  const m = list[mod(pos)]; if (m && m.id !== shownId) { shownId = m.id; $('dn1').textContent = m.name; $('dn2').textContent = EZprice(m.id); if (!still) all('#dname>*').forEach((e, i) => e.animate([{ transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 50, easing: OUT })); if (kind === 'drinks' && LIQ[m.id]) world.next = LIQ[m.id] }
  if (world.next) { world.liquid = mixc(world.liquid, world.next, 1 - Math.exp(-dt * 4)) }
}
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, t) => '#' + hex(a).map((v, i) => { const q = hex(b)[i], d = (q - v) * t; return Math.round(Math.abs(q - v) < 3 ? q : v + (Math.abs(d) < 1 ? Math.sign(d) : d)).toString(16).padStart(2, '0') }).join('');
const go = d => { idle = -4; aim = Math.round(aim) + d };
$('dprev').onclick = () => { if (window.EZLIQ?.ok) return; idle = -4; aim = Math.round(aim) - 1 }; $('dnext').onclick = () => { if (window.EZLIQ?.ok) return; idle = -4; aim = Math.round(aim) + 1 };
const openDish = () => { if (window.EZLIQ?.ok) return; const b = ring.children[mod(pos)], id = list[+b.dataset.i].id; idle = -8; splashFrom(b, id); dispatchEvent(new CustomEvent('ez-open', { detail: { id, el: b } })) }; $('dopen').onclick = openDish;
let px = 0, moved = 0; show.addEventListener('pointerdown', e => { if (window.EZLIQ?.ok || e.target.closest('#dname .btn,.rnd')) return; grab = e.clientX; px = pos; moved = 0; idle = -4 }); addEventListener('pointermove', e => { const r = show.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y > -40 && y < r.height + 40) { world.m.vx = cl(x - world.m.x, -60, 60); world.m.vy = cl(y - world.m.y, -60, 60); world.m.x = x; world.m.y = y } if (grab !== null) { const d = e.clientX - grab; moved = Math.max(moved, Math.abs(d)); const p = pos; pos = px - d / (show.clientWidth * (small ? .5 : .34)); spd = spd * .7 + (pos - p) * 18 } });
const letgo = e => { if (grab === null) return; grab = null; if (e.type === 'pointerup' && moved < 6) { const b = e.target.closest?.('#ring button'); if (b) { if (+b.dataset.i === mod(pos)) openDish(); else aim = Math.round(pos + turn(+b.dataset.i - pos)) } } else aim = Math.round(pos + cl(spd * .12, -1.4, 1.4)); if (e.pointerType !== 'mouse') { world.m.x = world.m.y = -999 } }; addEventListener('pointerup', letgo); addEventListener('pointercancel', letgo); show.addEventListener('pointerleave', () => { world.m.x = world.m.y = -999 });
ring.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDish() } if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) });
let tap = null; $('cats').addEventListener('pointerdown', e => tap = { x: e.clientX, y: e.clientY }, true); addEventListener('ez-cards', e => { stage(e.detail?.cat ?? -1, tap); tap = null }); $('q').addEventListener('input', () => show.hidden = !!$('q').value.trim()); stage(-1);

/* ---------- a dish throws its own ingredients when it is touched */
function splashFrom(el, id) { if (window.EZLIQ?.ok && el.closest('#show')) return; const r = (el.querySelector('img') || el).getBoundingClientRect(), k = EZMENU.find(m => m.id === id); burst(r.left + r.width / 2, r.top + r.height * .5, { bits: small ? 8 : 13, names: OWN[id], drops: k.cat === 0 ? 22 : 8, colors: k.cat === 0 ? [LIQ[id], '#fffaf0'] : ['#e9802a', '#fffaf0'], w: r.width * .5, h: r.height * .3 }) }
document.addEventListener('click', e => { const c = e.target.closest('[data-see]'); if (c) splashFrom(c, c.dataset.see); const p = e.target.closest('[data-pick]'); if (p) splashFrom(p, p.dataset.pick) }, true);
if (matchMedia('(hover:hover)').matches) { let lastc = null; $('cards').addEventListener('pointerover', e => { const c = e.target.closest('.card'); if (!c || c === lastc) return; lastc = c; const r = c.firstElementChild.getBoundingClientRect(), id = c.dataset.see; burst(r.left + r.width / 2, r.top + r.height * .55, { bits: 5, names: OWN[id], drops: 5, colors: [LIQ[id] || '#e9802a'], w: r.width * .4, force: .72 }) }); $('cards').addEventListener('pointerleave', () => lastc = null) }

/* ---------- the open item keeps its category's weather behind it */
const air2 = new World($('itemfx'), true); addEventListener('ez-item', e => { const m = EZMENU.find(x => x.id === e.detail); air2.m.x = -999; air2.set(KIND[m.cat], LIQ[m.id]) });

/* the cashier: the food jumps into the order, the total pops */
document.addEventListener('click', e => { const k = e.target.closest('[data-add]'); if (!k || still) return; const im = k.querySelector('img'), a = im.getBoundingClientRect(), to = ($('go').offsetParent ? $('go') : $('tick')).getBoundingClientRect(), f = im.cloneNode(); f.removeAttribute('loading'); f.className = 'hop'; f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.append(f); const x = to.left + Math.min(to.width / 2, 120) - a.left - a.width / 2, y = to.top + 40 - a.top - a.height / 2; f.animate([{ transform: 'none' }, { transform: `translate(${x * .5}px,${Math.min(0, y) - 70}px) scale(.9) rotate(${x > 0 ? 25 : -25}deg)`, offset: .5, easing: 'ease-in' }, { transform: `translate(${x}px,${y}px) scale(.3)`, opacity: .2 }], { duration: 430, easing: 'ease-out' }).finished.then(() => f.remove()) });
let was = ''; new MutationObserver(() => { const t = $('tot'); if (!t || t.textContent === was) return; was = t.textContent; if (!still) t.animate({ scale: ['1', '1.16', '1'], color: ['#e9802a', '#e9802a', '#12382b'] }, { duration: 380 }) }).observe($('tick'), { childList: true, subtree: true });

/* the rest of what you can tap, each in its own way */
document.addEventListener('click', e => {
  if (still) return; const p = e.target.closest('.pick'), c = e.target.closest('.cup'), l = e.target.closest('#links a,#demo a'), t = e.target.closest('#tabs a');
  if (p) p.querySelector('img').animate([{ rotate: '0deg' }, { rotate: '380deg', offset: .75 }, { rotate: '360deg' }], { duration: 900, easing: OUT }); /* the plate spins like a lazy Susan */
  if (c) c.querySelector('.cupf').animate({ rotate: ['0deg', '-28deg', '20deg', '-9deg', '0deg'] }, { duration: 800, easing: 'ease-out' }); /* the cup sloshes */
  if (t) t.querySelector('svg').animate({ translate: ['0 0', '0 -16px', '0 3px', '0 0'], rotate: ['0deg', '-14deg', '6deg', '0deg'] }, { duration: 560, easing: 'ease-out' }); /* the icon hops */
  if (l) hop(l);
}, true);
/* menu words: the letters do a small wave */
function hop(a) { if (a._h || still) return; a._h = 1; const w = a.textContent; a.setAttribute('aria-label', w); a.innerHTML = [...w].map(c => `<span class="hl">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); Promise.all(all('.hl', a).map((s, i) => s.animate({ translate: ['0 0', '0 -9px', '0 2px', '0 0'] }, { duration: 460, delay: i * 26, easing: 'ease-out' }).finished)).then(() => { a.textContent = w; a.removeAttribute('aria-label'); a._h = 0 }) }
if (matchMedia('(hover:hover)').matches) document.addEventListener('pointerover', e => { const a = e.target.closest?.('#links a,#demo a'); if (a && !a.contains(e.relatedTarget)) hop(a) });

/* stamps and alerts celebrate */
let had = all('#dots .y').length; new MutationObserver(() => { const n = all('#dots .y').length; if (n > had && document.body.dataset.v === 'home') setTimeout(() => { const d = $('dots').children[n - 1].getBoundingClientRect(); burst(d.left + d.width / 2, d.top + d.height / 2, { drops: 26, bits: n === 8 ? 22 : 0, round: true, colors: ['#12382b', '#e9802a', '#8fa690'], force: n === 8 ? 1.4 : .8 }) }, 260); had = n }).observe($('dots'), { childList: true });
new MutationObserver(() => { if (still) return; all('#pushes .push').forEach((p, i) => p.animate([{ transform: 'translateY(-70px) scale(.7)', opacity: 0 }, { transform: 'translateY(8px) scale(1.03)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 650, delay: i * 130, easing: OUT, fill: 'backwards' })) }).observe($('pushes'), { childList: true });

/* ---------- air over the walk-in: leaves by day, fireflies in the evening. They stream past as you walk */
const air = $('air'), motes = still ? [] : Array.from({ length: small ? 26 : 54 }, () => ({ x: R(-1, 1), y: R(-1, 1), z: R(.12, 1), p: R(0, 6), a: R(0, 6), w: R(-1.6, 1.6), leaf: Math.random() < .5, c: one(['#6f9a3c', '#9ab04a', '#c79a3e', '#4d7f36']) })); let lastAt = 0;
function breeze(dt, n) {
  const c = EZWALK.at, d = c - lastAt; lastAt = c; const [g, w, h] = fit(air, 1.25), M = Math.max(w, h) * .5, day = cl(1.25 - c * 2), eve = cl(c * 2.2 - .7), s = n / 1000;
  for (const m of motes) { m.z -= d * 2.6; m.x += dt * (m.leaf ? .05 : .012) * Math.sin(s * .7 + m.p); m.y += dt * (m.leaf ? .11 : -.02); if (m.z < .08) { m.z += .92; m.x = R(-1, 1); m.y = R(-1, 1) } if (m.z > 1) m.z -= .92; if (m.y > 1.1) m.y = -1.1; if (m.y < -1.1) m.y = 1.1; const k = .55 / m.z, x = w / 2 + m.x * M * k * 1.3, y = h / 2 + m.y * M * k; if (x < -60 || x > w + 60 || y < -60 || y > h + 60) continue;
    if (m.leaf) { if (day <= 0) continue; m.a += m.w * dt; const q = 5.5 * k; g.globalAlpha = day * cl(m.z * 5) * .95; g.save(); g.translate(x, y); g.rotate(m.a); g.scale(1, .35 + .65 * Math.abs(Math.cos(s * 1.6 + m.p))); g.fillStyle = m.c; g.beginPath(); g.moveTo(-q * 1.5, 0); g.quadraticCurveTo(0, -q, q * 1.5, 0); g.quadraticCurveTo(0, q, -q * 1.5, 0); g.fill(); g.restore() } else if (eve > 0) { const q = (4 + 8 * k) * (.75 + .25 * Math.sin(s * 3 + m.p)), r = g.createRadialGradient(x, y, 0, x, y, q); r.addColorStop(0, '#fff3c4'); r.addColorStop(.25, '#ffc65cb8'); r.addColorStop(1, '#ffa02a00'); g.globalAlpha = eve * (.55 + .45 * Math.sin(s * 1.3 + m.p * 3)); g.fillStyle = r; g.fillRect(x - q, y - q, q * 2, q * 2) } }
  g.globalAlpha = 1;
}

/* ---------- run only what is on screen */
const on = {}, io = new IntersectionObserver(l => l.forEach(x => on[x.target.id] = x.isIntersecting)); [show, air].forEach(e => io.observe(e)); let prev = 0;
requestAnimationFrame(function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.033, (n - prev) / 1000); prev = n; if (document.body.dataset.v !== 'home') return; if ($('item').open) { if (!still && !window.EZLIQ?.ok) air2.draw(dt); return } if (on.show && !show.hidden && !window.EZLIQ?.ok) { ringDraw(dt); if (!still || !world.once) { world.draw(still ? 2 : dt); world.once = sheet.complete } } if (on.air && !still) breeze(dt, n) });
}
