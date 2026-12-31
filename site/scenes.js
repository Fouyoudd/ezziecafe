/* The take-apart viewer and the two opening effects. The walk-in is in walk.js, page movement in motion.js. */
{
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (p, a, b) => { const t = cl((p - a) / (b - a)); return t * t * (3 - 2 * t) }, mix = (a, b, t) => a + (b - a) * t;
const seen = {}; const io = new IntersectionObserver(es => es.forEach(e => seen[e.target.id] = e.isIntersecting), { rootMargin: '120px' }); io.observe($('lab'));

/* ---------- viewer: the finished dish opens into its real ingredients, each one on its own spring */
let B = null;
function lab() {
  const L = $('lab'), cv = $('c3'), g = cv.getContext('2d'), cache = new Map(); let id, t = 0, d, ps = [], tags = [], drag = null, sw = 0, prev = 0, last = '';
  const pic = src => new Promise((ok, no) => { const o = new Image(); o.onload = () => ok(o); o.onerror = no; EZSRC(o, src) });
  function frames(n) { let c = cache.get(n); if (c) { cache.delete(n); cache.set(n, c); return c } c = {}; c.ready = pic(`layers/${n}-dish.webp`).then(o => { c.dish = o }, () => { }); pic(`layers/${n}.webp`).then(o => { c.parts = o }, () => { }); cache.set(n, c); if (cache.size > 6) cache.delete(cache.keys().next().value); return c }
  function set(n, from) {
    id = n; t = from ?? (still ? 1 : 0); d = frames(n); const P = EZPARTS[n], top = Math.min(...P.map(p => p[2])), bot = Math.max(...P.map(p => p[2] + p[4])); d.mid = (top + bot) / 2; d.tall = bot - top; d.wide = Math.max(...P.map(p => p[3])); d.cx = P.reduce((a, p) => a + p[1] + p[3] / 2, 0) / P.length;
    ps = P.map(([name, x, y, w, h, row], i) => ({ name, w, h, row, x: x + w / 2 - d.cx, y: y + h / 2 - d.mid, i, u: from ?? 0, v: 0, a: 0, av: 0 })); const named = ps.filter(p => p.name);
    $('tags').innerHTML = named.map((p, i) => `<span class="tag" style="${i % 2 ? 'right:0;text-align:left' : 'left:0;text-align:right'}">${p.name}</span>`).join(''); tags = named.map((p, i) => ({ p, el: $('tags').children[i], side: i % 2 ? 1 : -1 })); /* a name on two lines leaves empty room beside it: make the box as narrow as its words, so it stays off the food */ const slim = () => tags.forEach(q => { q.el.style.width = q.el.style.maxWidth = ''; const r = document.createRange(); r.selectNodeContents(q.el); const n = r.getBoundingClientRect().width; if (n) { q.el.style.maxWidth = 'none'; q.el.style.width = Math.ceil(n + 1) + 'px' } }); slim(); if (document.fonts?.status === 'loading') document.fonts.ready.then(slim);
    document.querySelectorAll('.pick').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === n)); cv.setAttribute('aria-label', EZMENU.find(x => x.id === n).name + ' and its ingredients');
    if ($('item').open) { const k = EZMENU.findIndex(x => x.id === n), q = EZMENU[(k + 1) % EZMENU.length].id; d.ready.then(() => frames(q)) } // the next one is ready before it is asked for
  }
  $('picks').innerHTML = EZMENU.map(x => `<button class="pick" data-pick="${x.id}"><img src="${EZI(`img/${x.id}.webp`)}" alt="" loading="lazy">${x.name}</button>`).join('');
  $('picks').onclick = e => { const b = e.target.closest('.pick'); if (b && b.dataset.pick !== id) { $('ex').value = 100; set(b.dataset.pick); if (!still) cv.animate([{ transform: 'translateY(26px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.85,.2,1)' }) } };
  L.onpointerdown = e => { drag = e.clientX; L.setPointerCapture(e.pointerId) }; L.onpointermove = e => { if (drag !== null) { sw = cl(sw + (e.clientX - drag) * .0022, -.42, .42); drag = e.clientX } }; L.onpointerup = L.onpointercancel = () => drag = null;
  /* where the finished dish sits, in lab pixels */
  const rect = () => { const w = L.clientWidth, h = L.clientHeight, W = Math.min(w * .96, h * 1.12); return { x: (w - W) / 2, y: (h - W * .846) / 2, w: W, h: W * .846 } };
  set('pizza', still ? 1 : 0);
  function draw(now) {
    const dt = Math.min(.033, (now - prev) / 1000); prev = now; if (!seen.lab && !$('item').open) return; const w = L.clientWidth, h = L.clientHeight; if (!w || !h) return; const go = $('ex').value / 100;
    if (still) t = go; else { t += (go - t) * (1 - Math.exp(-dt * 5)); if (Math.abs(go - t) < .001) t = go; if (drag === null) sw *= Math.exp(-dt * 4) }
    const r = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * r), H = Math.round(h * r); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
    const s = Math.min(h * .95 / d.tall, w * (w < 700 ? .49 : .62) / d.wide), n = ps.length, cy = h / 2, R = rect(), a = d.parts ? sm(t, .05, .24) : 0, f = d.parts ? 1 - sm(t, .08, .3) : 1;
    if (d.dish && f > 0) { const k = 1 + (1 - f) * .07; g.globalAlpha = f; g.drawImage(d.dish, w / 2 - R.w * k / 2, h / 2 - R.h * k / 2, R.w * k, R.h * k) }
    for (let i = n - 1; i >= 0; i--) {
      const p = ps[i], q = cl(t * 1.3 - .3 * i / n), aim = q * q * (3 - 2 * q); if (still) { p.u = aim; p.a = sw } else { p.v += ((aim - p.u) * 150 - p.v * 17) * dt; p.u += p.v * dt; p.av += ((sw - p.a) * (150 - 70 * (1 - i / n)) - p.av * 9) * dt; p.a += p.av * dt }
      const u = p.u, bob = still ? 0 : Math.sin(now / 1100 + i * 1.3) * 3.5 * cl(u), k = s * (.82 + .18 * cl(u)); p.X = w / 2 + p.x * s + p.a * (h * .5 - p.y * s * u) * .55; p.Y = cy + p.y * s * (.17 + .83 * u) + bob; p.k = k;
      if (a > 0 && d.parts) { g.globalAlpha = a; g.save(); g.translate(p.X, p.Y); g.rotate(p.a * .5 + (still ? 0 : Math.sin(now / 1500 + i * 2) * .012 * cl(u))); g.drawImage(d.parts, 0, p.row, p.w, p.h, -p.w * k / 2, -p.h * k / 2, p.w * k, p.h * k); g.restore() }
    }
    g.globalAlpha = 1; const show = d.parts ? sm(t, .72, .97) : 0, gut = Math.max(w / 2 - 430, 0), low = { '-1': -99, 1: -99 }; let out = '';
    tags.forEach(q => { const p = q.p, x = p.X + q.side * p.w * p.k * .44, y0 = p.Y, y = Math.max(y0, low[q.side] + 40); low[q.side] = y; const el = q.el, x1 = q.side < 0 ? gut + el.offsetWidth + 8 : w - gut - el.offsetWidth - 8; el.style.opacity = show; el.style.transform = `translate(${-q.side * gut + q.side * (1 - show) * 24}px,${y - el.offsetHeight / 2}px)`; if ((x - x1) * q.side < 0) out += `<path d="M${x1} ${y}L${x} ${y0}" stroke="#17261f" stroke-width="1.5" opacity="${show}"/><circle cx="${x}" cy="${y0}" r="4" fill="#17261f" opacity="${show}"/>` }); if (out !== last) $('lines').innerHTML = last = out;
  }
  return { set, draw, frames, rect, get id() { return id } };
}
const need = () => B ||= lab();

/* ---------- opening an item: liquid rises, the dish flies in, then comes apart */
const TINT = { latte: '#dcb88c', icedcoffee: '#c39a72', matcha: '#a8c67c', oreo: '#cbbcb1', avocado: '#bdd27a', soda: '#f6a48c', pizza: '#f0b48c', eggdrop: '#f6d583', grilled: '#f3c36f', nachos: '#f2c077', fries: '#f5cf78', pancakes: '#b9b2d6', icewaffle: '#e9cfae', chickwaffle: '#eabd84', friedchicken: '#e8b98a', buffalo: '#f09a84', porkteri: '#d3a68c', chickteri: '#e9b27c', beef: '#cbb294' };
const D = $('item'), EASE = 'cubic-bezier(.2,.85,.2,1)'; let card = null, busy = false, lvl = 0;
function wave(level, amp, ph) { const w = innerWidth, h = innerHeight, y = h * (1 - level) - 0; let d = `M0 ${h + 40}L0 ${y}`; for (let i = 0; i <= 24; i++) { const x = w * i / 24; d += `L${x.toFixed(1)} ${(y + Math.sin(i / 24 * 7 + ph) * amp + Math.sin(i / 24 * 13 - ph * 1.7) * amp * .4).toFixed(1)}` } return d + `L${w} ${h + 40}Z` }
function pour(to, ms) { return new Promise(res => { const a = lvl, t0 = performance.now(); (function f(n) { const u = cl((n - t0) / ms), e = u < .5 ? 4 * u ** 3 : 1 - ((-2 * u + 2) ** 3) / 2; lvl = mix(a, to, e); const amp = Math.sin(Math.PI * cl(lvl)) * 34; $('p1').setAttribute('d', wave(lvl * 1.12 - .04, amp, n / 260)); $('p2').setAttribute('d', wave(lvl * 1.12 + .03 * Math.sin(Math.PI * cl(lvl)), amp * 1.3, n / 210 + 2)); u < 1 ? requestAnimationFrame(f) : res() })(t0) }) }
function fill(id) { dispatchEvent(new CustomEvent('ez-item', { detail: id })); const x = EZMENU.find(q => q.id === id); $('inm').textContent = x.name; $('ipr').textContent = EZprice(id); $('toBag').dataset.id = id; $('toBag').disabled = EZAPP.gone(id); $('iin').innerHTML = x.ing.split(', ').map(i => `<li>${i[0].toUpperCase() + i.slice(1)}</li>`).join(''); $('p1').setAttribute('fill', TINT[id]); $('p2').setAttribute('fill', TINT[id]) }
const rise = () => still || [$('inm'), $('ipr'), ...$('iin').children, D.querySelector('.note'), $('nxt').parentNode].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 380 + i * 55, easing: EASE, fill: 'backwards' }));
function flight(img, from, to, ms) { const f = img.cloneNode(); f.id = 'fly'; f.style.visibility = 'visible'; f.style.width = from.width + 'px'; D.append(f); const k = to.width / from.width, P = (r, s, rot) => `translate(${r.left}px,${r.top}px) scale(${s}) rotate(${rot}deg)`, mid = { left: (from.left + to.left) / 2, top: Math.min(from.top, to.top) - 40 }; const a = f.animate([{ transform: P(from, 1, 0) }, { transform: P(mid, (1 + k) / 2, from.left < innerWidth / 2 ? -5 : 5), offset: .5 }, { transform: P(to, k, 0) }], { duration: ms, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }); return a.finished.then(() => f) }
const spot = () => { const l = $('lab').getBoundingClientRect(), r = B.rect(); return { left: l.left + r.x, top: l.top + r.y, width: r.w } };
const LQ = () => window.EZLIQ?.ok, showIn = () => [$('ctl'), D.querySelector('#about')].forEach((e, i) => e.animate([{ opacity: 0, translate: '0 26px' }, { opacity: 1, translate: '0 0' }], { duration: 560, delay: 220 + i * 60, easing: EASE, fill: 'backwards' })); let cur = '';
/* with the liquid: it opens from the dish you tapped, and drains back into it */
async function lOpen(id, el) { busy = true; card = el; cur = id; $('slot').append($('ctl')); $('ex').value = 0; fill(id); D.classList.add('wet'); D.showModal(); document.documentElement.style.overflow = 'hidden'; if (!still) { showIn(); rise() } await EZLIQ.item(id, el); busy = false; if (D.open) $('ex').value = 100 }
async function lClose() { if (busy) return; busy = true; $('ex').value = 0; const b = D.querySelector('.in'), c = document.querySelector(`#cards [data-see="${cur}"]`), a = b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); $('shutx').style.visibility = 'hidden'; await EZLIQ.leave(c || card); D.close(); D.classList.remove('wet'); a.cancel(); $('shutx').style.visibility = ''; $('labhome').append($('ctl')); $('ex').value = 100; document.documentElement.style.overflow = ''; busy = false }
async function lStep(d) { if (busy) return; busy = true; const i = EZMENU.findIndex(x => x.id === cur); cur = EZMENU[(i + d + EZMENU.length) % EZMENU.length].id; $('ex').value = 0; fill(cur); rise(); await EZLIQ.item(cur, $(d > 0 ? 'nxt' : 'prev')); busy = false; if (D.open) $('ex').value = 100 }
async function open(id, el) {
  if (LQ() && !busy) return lOpen(id, el);
  if (busy) return; busy = true; card = el; need(); $('slot').append($('lab'), $('ctl')); $('ex').value = 0; B.set(id, 0); fill(id); lvl = 0; D.showModal(); document.documentElement.style.overflow = 'hidden'; const im = el?.querySelector('img');
  if (still || !im) { lvl = 1; pour(1, 1); $('ex').value = 100; busy = false; return }
  $('lab').style.opacity = 0; $('ctl').style.opacity = 0; const r = im.getBoundingClientRect(); im.style.visibility = 'hidden'; rise(); pour(1, 1050); const f = await flight(im, r, spot(), 900); await Promise.race([B.frames(id).ready, new Promise(q => setTimeout(q, 2500))]);
  $('lab').style.opacity = 1; $('lab').animate([{ opacity: 0 }, { opacity: 1 }], 260); f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => f.remove()); $('ctl').style.opacity = 1; $('ctl').animate([{ opacity: 0 }, { opacity: 1 }], 500); im.style.visibility = ''; setTimeout(() => { if (D.open) $('ex').value = 100 }, 200); busy = false;
}
async function close() {
  if (D.classList.contains('wet') && D.open) return lClose();
  if (busy || !D.open) return; busy = true; const im = card?.isConnected && card.dataset.see === B.id ? card.querySelector('img') : null, body = D.querySelector('.in');
  if (!still) { $('ex').value = 0; body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards', delay: im ? 160 : 0 }); if (im) { await new Promise(r => setTimeout(r, 200)); im.style.visibility = 'hidden'; const p = flight(im, spot(), im.getBoundingClientRect(), 720); await Promise.all([pour(0, 820), p.then(f => { im.style.visibility = ''; f.remove() })]) } else await pour(0, 700) }
  D.close(); body.getAnimations().forEach(a => a.cancel()); $('labhome').append($('lab'), $('ctl')); $('ex').value = 100; document.documentElement.style.overflow = ''; busy = false;
}
async function step(d) { if (D.classList.contains('wet')) return lStep(d); if (busy) return; busy = true; const i = EZMENU.findIndex(x => x.id === B.id), n = EZMENU[(i + d + EZMENU.length) % EZMENU.length].id; if (!still) { const L = $('lab'); await L.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-d * 90}px) rotate(${-d * 4}deg)`, opacity: 0 }], { duration: 220, easing: 'ease-in' }).finished; $('ex').value = 0; B.set(n, 0); L.animate([{ transform: `translateX(${d * 120}px) rotate(${d * 5}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: EASE }); setTimeout(() => $('ex').value = 100, 260) } else B.set(n, 1); const c0 = TINT[EZMENU[i].id], c1 = TINT[n]; fill(n); for (const p of [$('p1'), $('p2')]) p.animate([{ fill: c0 }, { fill: c1 }], 600); rise(); card = document.querySelector(`[data-see="${n}"]`); busy = false }
addEventListener('ez-open', e => open(e.detail.id, e.detail.el)); $('shutx').onclick = close; D.addEventListener('cancel', e => { e.preventDefault(); close() }); $('nxt').onclick = () => step(1); $('prev').onclick = () => step(-1); D.addEventListener('keydown', e => { if (e.target.id === 'ex') return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) });

/* ---------- opening the menu: the café's wooden slats swing shut, then open on the menu */
const DEAL = { '-1': i => [{ clipPath: 'inset(100% 0 0 0 round 28px)', transform: 'translateY(46px)' }, { clipPath: 'inset(0 0 0 0 round 28px)', transform: 'none' }],
  0: i => [{ transform: 'translateY(140px) rotate(-9deg)', opacity: 0 }, { transform: 'translateY(-16px) rotate(3deg)', opacity: 1, offset: .55 }, { transform: 'translateY(6px) rotate(-1deg)', offset: .78 }, { transform: 'none' }], /* drinks bob up like ice */
  1: i => [{ transform: `translateY(-260px) rotate(${i % 2 ? 16 : -16}deg)`, opacity: 0 }, { transform: 'scale(1.06,.9)', opacity: 1, offset: .5 }, { transform: 'translateY(-26px)', offset: .72 }, { transform: 'none' }], /* snacks drop and bounce */
  2: i => [{ transform: 'scale(.2) rotate(-24deg)', opacity: 0 }, { transform: 'scale(1.09) rotate(3deg)', opacity: 1, offset: .6 }, { transform: 'none' }], /* sweets puff up */
  3: i => [{ transform: `translate(${i % 2 ? 90 : -90}px,130px) rotate(${i % 2 ? 40 : -40}deg)`, opacity: 0 }, { transform: 'translateY(-46px) rotate(-5deg)', opacity: 1, offset: .55 }, { transform: 'none' }] }; /* rice meals are tossed like in a wok */
const deal = e => { if (still) return; const k = DEAL[e?.detail?.cat ?? -1]; [...document.querySelectorAll('#cards .card')].slice(0, 14).forEach((c, i) => c.animate(k(i), { duration: 760, delay: i * 55, easing: EASE, fill: 'backwards' })) };
addEventListener('ez-cards', deal);
let shutting = false; async function shutter() {
  const go = () => { $('menu').scrollIntoView({ behavior: 'instant' }) }; if (still) return go(); if (shutting) return; shutting = true; const S = $('shut'), n = innerWidth < 700 ? 7 : 13, lg = S.querySelector('.logo'); S.querySelectorAll('i').forEach(e => e.remove()); for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.style.backgroundPosition = `${i * 37 % 100}% 50%`; S.insertBefore(e, lg) } const sl = [...S.querySelectorAll('i')]; S.style.visibility = 'visible';
  await Promise.all(sl.map((e, i) => e.animate([{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0)' }], { duration: 430, delay: i * 26, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' }).finished)); go(); history.replaceState(null, '', '#menu');
  await lg.animate([{ opacity: 0, transform: 'translate(-50%,-40%)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: 260, fill: 'forwards' }).finished; await new Promise(r => setTimeout(r, 160)); lg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); const c = (n - 1) / 2; setTimeout(() => deal(), 170);
  await Promise.all(sl.map((e, i) => e.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${i < c ? -90 : 90}deg)` }], { duration: 640, delay: 90 + Math.abs(i - c) * 34, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }).finished)); S.style.visibility = 'hidden'; lg.getAnimations().forEach(a => a.cancel()); shutting = false;
}
document.addEventListener('click', e => { if (e.target.closest('[data-shut]')) { e.preventDefault(); shutter() } });

const loop = n => { if (document.body.dataset.v !== 'home') return; EZWALK(n); if (seen.lab) need(); if (B && !(D.open && D.classList.contains('wet'))) B.draw(n) }; EZLOOP(loop, ['hero', 'menu', 'inside', 'item'], '700px');
}
