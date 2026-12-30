/* The scroll film, the take-apart viewer, and the two opening effects. */
{
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches, DN = 27;
const SHEET = { d: [10, 3, 1088, 612], p: [8, 4, 450, 800] }; /* sheets, columns, frame size */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (p, a, b) => { const t = cl((p - a) / (b - a)); return t * t * (3 - 2 * t) }, mix = (a, b, t) => a + (b - a) * t;
const seen = {}; const io = new IntersectionObserver(es => es.forEach(e => seen[e.target.id] = e.isIntersecting), { rootMargin: '120px' }); io.observe($('stage')); io.observe($('lab'));

/* ---------- film: rendered frames, scrubbed by the scroll */
const prog = () => { const h = $('hero'), r = h.getBoundingClientRect(); return cl((60 - r.top) / (r.height - $('stage').offsetHeight)) };
const says = document.querySelectorAll('.say'), skies = document.querySelectorAll('.sky'), SAY = [[-1, .16], [.34, .66], [.86, 2]];
const film = (() => {
  const cv = $('film'), g = cv.getContext('2d'); let set = '', im = [], got = 0, last = '', cur = 0, prev = 0;
  function load(k) {
    set = k; const n = EZFILM[k].length, mine = im = Array(n).fill(null); got = 0; last = ''; const [N, C, fw, fh] = SHEET[k], order = [0, N >> 1, ...Array(N).keys()].filter((x, i, a) => a.indexOf(x) === i); $('load').textContent = 'Loading the café';
    let q = 0; const next = () => { if (im !== mine || q >= N) return; const s = order[q++], o = new Image(); o.onload = async () => { for (let z = 0; s + z * N < n; z++) { mine[s + z * N] = await createImageBitmap(o, z % C * fw, Math.floor(z / C) * fh, fw, fh).catch(() => null); if (im !== mine) return; last = '' } if (++got) $('load').textContent = ''; next() }; o.onerror = next; o.src = `reel/${k}${s}.webp` }; next(); next();
  }
  const near = (i, d) => { for (let k = 0; k < im.length; k++) { const j = i + k * d; if (j < 0 || j >= im.length) return null; if (im[j]) return [j, im[j]] } return null };
  const put = (o, a) => { const w = cv.width, h = cv.height, s = Math.max(w / o.width, h / o.height), W = o.width * s, H = o.height * s; g.globalAlpha = a; g.drawImage(o, (w - W) / 2, (h - H) * .62, W, H) };
  return now => {
    const st = $('stage'), k = st.clientWidth / st.clientHeight < .9 ? 'p' : 'd'; if (k !== set) load(k); const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    const t = prog(); cur += (t - cur) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(t - cur) < .0004) cur = t; if (!seen.stage) return;
    const r = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(st.clientWidth * r), h = Math.round(st.clientHeight * r), key = cur + ':' + w + ':' + h; if (key === last) return; last = key; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    const Q = EZFILM[set]; let z = 0; while (z < Q.length - 2 && Q[z + 1] <= cur) z++; const f = z + cl((cur - Q[z]) / (Q[z + 1] - Q[z])), a = near(Math.floor(f), -1) || near(Math.ceil(f), 1), b = near(Math.ceil(f), 1); if (a) { g.globalAlpha = 1; g.clearRect(0, 0, w, h); put(a[1], 1); if (b && b[0] > a[0]) { const m = (f - a[0]) / (b[0] - a[0]); if (m > .02) put(b[1], m) } }
    skies[1].style.opacity = sm(cur, .3, .75); skies[0].style.transform = skies[1].style.transform = `scale(${1 + cur * .25})`;
    const hl = $('hl'); hl.style.opacity = 1 - sm(cur, .12, .27); hl.style.transform = `translateY(${-cur * 90}px) scale(${1 + cur * .9})`; hl.style.transformOrigin = '50% 100%';
    says.forEach((e, i) => { const o = (i ? sm(cur, SAY[i][0], SAY[i][0] + .07) : 1) * (1 - sm(cur, SAY[i][1] - .06, SAY[i][1])); e.style.opacity = o; e.style.visibility = o < .03 ? 'hidden' : 'visible'; e.style.transform = `translateY(${(1 - o) * 26}px)` });
  };
})();

/* ---------- viewer: live 3D food, rendered drinks */
let B = null;
function lab() {
  const st = EZ.studio($('c2')), T = THREE; st.scene.add(st.floor); let m, id, t = 0, ang = .5, vel = 0, drag = null, prev = 0, tags = [], dr = null; const c3 = $('c3'), g3 = c3.getContext('2d'), L = $('lab'), cache = {};
  const kill = g => g.traverse(o => { if (o.geometry) o.geometry.dispose() });
  function frames(n) { if (cache[n]) return cache[n]; const c = cache[n] = { im: Array(DN).fill(null), at: EZDRINKS[n].at }, o = new Image(); c.ready = new Promise(res => { o.onerror = res; o.onload = async () => { for (let i = 0; i < DN; i++) { c.im[i] = await createImageBitmap(o, i % 6 * 480, Math.floor(i / 6) * 640, 480, 640).catch(() => null); if (!i) res() } } }); o.src = `layers/${n}.webp`; return c }
  function set(n, from) {
    if (m) { st.scene.remove(m.group); kill(m.group); m = null } id = n; t = from ?? (still ? 1 : 0); dr = EZ.drinks.includes(n) ? frames(n) : null; c3.hidden = !dr; $('c2').hidden = !!dr; let named;
    if (dr) named = dr.at.map(([name, y]) => ({ name, y })).reverse(); else { m = EZ.build(n); st.scene.add(m.group); named = m.parts.filter(p => p.name).reverse() }
    $('tags').innerHTML = named.map((p, i) => `<span class="tag" style="${i % 2 ? 'right:0;text-align:left' : 'left:0;text-align:right'}">${p.name}</span>`).join(''); tags = named.map((p, i) => ({ p, el: $('tags').children[i], side: i % 2 ? 1 : -1 }));
    document.querySelectorAll('.pick').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === n)); L.style.cursor = dr ? '' : 'grab';
    if (dr && $('item').open) { const k = EZ.drinks, i = k.indexOf(n); if (k[i + 1]) dr.ready.then(() => frames(k[i + 1])) } // next drink is ready before it is asked for
  }
  $('picks').innerHTML = EZMENU.map(x => `<button class="pick" data-pick="${x.id}"><img src="img/${x.id}.webp" alt="" loading="lazy">${x.name}</button>`).join('');
  $('picks').onclick = e => { const b = e.target.closest('.pick'); if (b) { $('ex').value = 100; set(b.dataset.pick) } };
  L.onpointerdown = e => { drag = e.clientX; L.setPointerCapture(e.pointerId) }; L.onpointermove = e => { if (drag !== null && !dr) { vel = (e.clientX - drag) * .008; ang += vel; drag = e.clientX } }; L.onpointerup = L.onpointercancel = () => drag = null;
  set('pizza'); const v = new T.Vector3();
  function draw(now) {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (!seen.lab && !$('item').open) return; const w = L.clientWidth, h = L.clientHeight; if (!w || !h) return;
    t += ($('ex').value / 100 - t) * (still ? 1 : 1 - Math.exp(-dt * (dr ? 3.2 : 4))); if (Math.abs($('ex').value / 100 - t) < .002) t = $('ex').value / 100;
    const show = sm(t, .7, .97), gut = Math.max(w / 2 - 430, 0); let pts = [];
    if (dr) {
      const r = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * r), H = Math.round(h * r); if (c3.width !== W || c3.height !== H) { c3.width = W; c3.height = H } let q = Math.round(t * (DN - 1)); while (q > 0 && !dr.im[q]) q--; const o = dr.im[q]; g3.clearRect(0, 0, W, H);
      const s = Math.min(H / 720, W / 400), x0 = (W - 540 * s) / 2, y0 = (H - 720 * s) / 2; if (o) { g3.imageSmoothingQuality = 'high'; g3.drawImage(o, x0, y0, 540 * s, 720 * s) } pts = tags.map(q => [(W / 2 + q.side * 58 * s) / r, (y0 + q.p.y * 720 * s) / r]);
    } else {
      st.size(); if (drag === null) { vel *= .94; ang += vel + (still ? 0 : dt * .22) } EZ.explode(m, t); m.group.rotation.y = ang;
      const lo = mix(m.lo, m.lo1, t), hi = mix(m.hi, m.hi1, t), tan = Math.tan(13 * Math.PI / 180), use = w < 700 ? .46 : .62, D = Math.max((hi - lo + 2) / 2 / tan, 2.5 / tan / (w / h) / (t * use + (1 - t) * .9)) + 1.5, mid = (lo + hi) / 2;
      st.cam.position.set(0, mid + Math.sin(.38) * D, Math.cos(.38) * D); st.cam.lookAt(0, mid, 0); st.floor.position.y = lo - .02; st.sun.position.set(-4, hi + 6, 5); st.sun.target.position.set(0, mid, 0); st.r.render(st.scene, st.cam);
      pts = tags.map(({ p, side }) => { v.set(p.c.x, p.c.y + p.off * t, p.c.z).applyAxisAngle(st.cam.up, ang); v.x += side * Math.min(p.hw, 2.1) * .92 * (Math.abs(p.c.x) > .2 ? .7 : 1); v.project(st.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h] });
    }
    let out = ''; const last = { '-1': -99, 1: -99 };
    tags.forEach((q, i) => { const [x, y0] = pts[i], y = Math.max(y0, last[q.side] + 44); last[q.side] = y; const el = q.el, x1 = q.side < 0 ? gut + el.offsetWidth + 8 : w - gut - el.offsetWidth - 8; el.style.opacity = show; el.style.transform = `translate(${-q.side * gut}px,${y - el.offsetHeight / 2}px)`; if ((x - x1) * q.side < 0) out += `<path d="M${x1} ${y}L${x} ${y0}" stroke="#17261f" stroke-width="1.5" opacity="${show}"/><circle cx="${x}" cy="${y0}" r="4" fill="#17261f" opacity="${show}"/>` }); $('lines').innerHTML = out;
  }
  return { set, draw, frames, get id() { return id } };
}
const need = () => { if (!B) try { B = lab() } catch (e) { console.error(e); B = { set() { }, draw() { }, frames() { } }; $('lab').innerHTML = '<p style="padding:40px 0">This phone can\'t show 3D. The ingredients are listed on each menu card.</p>' } return B };

/* ---------- opening an item: liquid rises, the dish flies in, then comes apart */
const TINT = { latte: '#dcb88c', icedcoffee: '#c39a72', matcha: '#a8c67c', oreo: '#cbbcb1', avocado: '#bdd27a', soda: '#f6a48c', pizza: '#f0b48c', eggdrop: '#f6d583', grilled: '#f3c36f', nachos: '#f2c077', fries: '#f5cf78', pancakes: '#b9b2d6', icewaffle: '#e9cfae', chickwaffle: '#eabd84', friedchicken: '#e8b98a', buffalo: '#f09a84', porkteri: '#d3a68c', chickteri: '#e9b27c', beef: '#cbb294' };
const D = $('item'), EASE = 'cubic-bezier(.2,.85,.2,1)'; let card = null, busy = false, lvl = 0;
function wave(level, amp, ph) { const w = innerWidth, h = innerHeight, y = h * (1 - level) - 0; let d = `M0 ${h + 40}L0 ${y}`; for (let i = 0; i <= 24; i++) { const x = w * i / 24; d += `L${x.toFixed(1)} ${(y + Math.sin(i / 24 * 7 + ph) * amp + Math.sin(i / 24 * 13 - ph * 1.7) * amp * .4).toFixed(1)}` } return d + `L${w} ${h + 40}Z` }
function pour(to, ms) { return new Promise(res => { const a = lvl, t0 = performance.now(); (function f(n) { const u = cl((n - t0) / ms), e = u < .5 ? 4 * u ** 3 : 1 - ((-2 * u + 2) ** 3) / 2; lvl = mix(a, to, e); const amp = Math.sin(Math.PI * cl(lvl)) * 34; $('p1').setAttribute('d', wave(lvl * 1.12 - .04, amp, n / 260)); $('p2').setAttribute('d', wave(lvl * 1.12 + .03 * Math.sin(Math.PI * cl(lvl)), amp * 1.3, n / 210 + 2)); u < 1 ? requestAnimationFrame(f) : res() })(t0) }) }
function fill(id) { const x = EZMENU.find(q => q.id === id); $('inm').textContent = x.name; $('ipr').textContent = EZprice(id); $('iin').innerHTML = x.ing.split(', ').map(i => `<li>${i[0].toUpperCase() + i.slice(1)}</li>`).join(''); $('p1').setAttribute('fill', TINT[id]); $('p2').setAttribute('fill', TINT[id]) }
const rise = () => still || [$('inm'), $('ipr'), ...$('iin').children, D.querySelector('.note'), $('nxt').parentNode].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 380 + i * 55, easing: EASE, fill: 'backwards' }));
function flight(img, from, to, ms) { const f = img.cloneNode(); f.id = 'fly'; f.style.visibility = 'visible'; f.style.width = from.width + 'px'; D.append(f); const k = to.width / from.width, P = (r, s, rot) => `translate(${r.left}px,${r.top}px) scale(${s}) rotate(${rot}deg)`, mid = { left: (from.left + to.left) / 2, top: Math.min(from.top, to.top) - 40 }; const a = f.animate([{ transform: P(from, 1, 0) }, { transform: P(mid, (1 + k) / 2, from.left < innerWidth / 2 ? -5 : 5), offset: .5 }, { transform: P(to, k, 0) }], { duration: ms, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }); return a.finished.then(() => f) }
const spot = () => { const r = $('slot').getBoundingClientRect(), dk = EZ.drinks.includes(B.id); if (dk) { const l = $('lab').getBoundingClientRect(), { f, t } = EZDRINKS[B.id], s = Math.min(l.height / 720, l.width / 400), W = f[3] * 720 * s / t[3] / .84615; return { left: l.left + l.width / 2 + ((f[0] + f[2] / 2) - .5) * 540 * s - W * (t[0] + t[2] / 2), top: l.top + (l.height - 720 * s) / 2 + f[1] * 720 * s - W * .84615 * t[1], width: W } } const w = Math.min(r.width * (dk ? 1 : .98), r.height * (dk ? .78 : 1.05)); return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - 60 - w * .846) / 2 + (dk ? r.height * .1 : 0), width: w } };
async function open(id, el) {
  if (busy) return; busy = true; card = el; need(); $('slot').append($('lab'), $('ctl')); $('ex').value = 0; B.set(id, 0); fill(id); lvl = 0; D.showModal(); document.documentElement.style.overflow = 'hidden'; const im = el?.querySelector('img');
  if (still || !im) { lvl = 1; pour(1, 1); $('ex').value = 100; busy = false; return }
  $('lab').style.opacity = 0; $('ctl').style.opacity = 0; const r = im.getBoundingClientRect(); im.style.visibility = 'hidden'; rise(); pour(1, 1050); const f = await flight(im, r, spot(), 900); if (EZ.drinks.includes(id)) await Promise.race([B.frames(id).ready, new Promise(q => setTimeout(q, 2500))]);
  $('lab').style.opacity = 1; $('lab').animate([{ opacity: 0 }, { opacity: 1 }], 260); f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => f.remove()); $('ctl').style.opacity = 1; $('ctl').animate([{ opacity: 0 }, { opacity: 1 }], 500); im.style.visibility = ''; setTimeout(() => { if (D.open) $('ex').value = 100 }, 200); busy = false;
}
async function close() {
  if (busy || !D.open) return; busy = true; const im = card?.isConnected && card.dataset.see === B.id ? card.querySelector('img') : null, body = D.querySelector('.in');
  if (!still) { $('ex').value = 0; body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards', delay: im ? 160 : 0 }); if (im) { await new Promise(r => setTimeout(r, 200)); im.style.visibility = 'hidden'; const p = flight(im, spot(), im.getBoundingClientRect(), 720); await Promise.all([pour(0, 820), p.then(f => { im.style.visibility = ''; f.remove() })]) } else await pour(0, 700) }
  D.close(); body.getAnimations().forEach(a => a.cancel()); $('labhome').append($('lab'), $('ctl')); $('ex').value = 100; document.documentElement.style.overflow = ''; busy = false;
}
async function step(d) { if (busy) return; busy = true; const i = EZMENU.findIndex(x => x.id === B.id), n = EZMENU[(i + d + EZMENU.length) % EZMENU.length].id; if (!still) { const L = $('lab'); await L.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-d * 90}px) rotate(${-d * 4}deg)`, opacity: 0 }], { duration: 220, easing: 'ease-in' }).finished; $('ex').value = 0; B.set(n, 0); L.animate([{ transform: `translateX(${d * 120}px) rotate(${d * 5}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: EASE }); setTimeout(() => $('ex').value = 100, 260) } else B.set(n, 1); const c0 = TINT[EZMENU[i].id], c1 = TINT[n]; fill(n); for (const p of [$('p1'), $('p2')]) p.animate([{ fill: c0 }, { fill: c1 }], 600); rise(); card = document.querySelector(`[data-see="${n}"]`); busy = false }
addEventListener('ez-open', e => open(e.detail.id, e.detail.el)); $('shutx').onclick = close; D.addEventListener('cancel', e => { e.preventDefault(); close() }); $('nxt').onclick = () => step(1); $('prev').onclick = () => step(-1); D.addEventListener('keydown', e => { if (e.target.id === 'ex') return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) });

/* ---------- opening the menu: the café's wooden slats swing shut, then open on the menu */
const deal = () => { if (still) return; [...document.querySelectorAll('#cards .card')].slice(0, 14).forEach((c, i) => c.animate([{ clipPath: 'inset(100% 0 0 0 round 22px)', transform: 'translateY(46px)' }, { clipPath: 'inset(0 0 0 0 round 22px)', transform: 'none' }], { duration: 620, delay: i * 45, easing: EASE, fill: 'backwards' })) };
addEventListener('ez-cards', deal);
let shutting = false; async function shutter() {
  const go = () => { $('menu').scrollIntoView({ behavior: 'instant' }) }; if (still) return go(); if (shutting) return; shutting = true; const S = $('shut'), n = innerWidth < 700 ? 7 : 13, lg = S.querySelector('.logo'); S.querySelectorAll('i').forEach(e => e.remove()); for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.style.backgroundPosition = `${i * 37 % 100}% 50%`; S.insertBefore(e, lg) } const sl = [...S.querySelectorAll('i')]; S.style.visibility = 'visible';
  await Promise.all(sl.map((e, i) => e.animate([{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0)' }], { duration: 430, delay: i * 26, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' }).finished)); go(); history.replaceState(null, '', '#menu');
  await lg.animate([{ opacity: 0, transform: 'translate(-50%,-40%)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: 260, fill: 'forwards' }).finished; await new Promise(r => setTimeout(r, 160)); lg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); const c = (n - 1) / 2; setTimeout(deal, 170);
  await Promise.all(sl.map((e, i) => e.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${i < c ? -90 : 90}deg)` }], { duration: 640, delay: 90 + Math.abs(i - c) * 34, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }).finished)); S.style.visibility = 'hidden'; lg.getAnimations().forEach(a => a.cancel()); shutting = false;
}
document.addEventListener('click', e => { if (e.target.closest('[data-shut]')) { e.preventDefault(); shutter() } });

const loop = n => { requestAnimationFrame(loop); if (document.body.dataset.v !== 'home') return; film(n); if (seen.lab) need(); if (B) B.draw(n) }; requestAnimationFrame(loop);
}
