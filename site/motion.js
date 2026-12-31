/* Movement for the customer page: menu bar, liquid buttons, glide scrolling, wave edges, reveals, sliders. */
{
const $ = i => document.getElementById(i), all = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(pointer:fine)').matches;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), OUT = 'cubic-bezier(.16,1,.3,1)', home = () => document.body.dataset.v === 'home', locked = () => document.querySelector('dialog[open]');

/* ---------- glide scrolling: mouse wheel only, phones keep their own smooth touch scroll */
let goal = null, from = 0, t0 = 0, ms = 0, soft = false;
const top = () => document.documentElement.scrollHeight - innerHeight, stop = () => { goal = null };
function glide(y) { y = cl(y, 0, top()); if (still) return scrollTo({ top: y, behavior: 'instant' }); soft = false; from = scrollY; goal = y; t0 = performance.now(); ms = cl(500 + Math.abs(y - from) * .22, 500, 1500) }
if (fine && !still) addEventListener('wheel', e => { if (!home() || locked() || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1); goal = cl((soft && goal !== null ? goal : scrollY) + d, 0, top()); soft = true }, { passive: false });
addEventListener('touchstart', stop, { passive: true }); addEventListener('mousedown', stop); addEventListener('keydown', stop); addEventListener('hashchange', stop);
let y = 0; function scroller(dt) { if (goal === null || locked()) return; if (Math.abs(scrollY - y) > 4) y = scrollY; if (soft) { y += (goal - y) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - y) < .5) { y = goal; goal = null } } else { const u = cl((performance.now() - t0) / ms), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; y = from + (goal - from) * e; if (u >= 1) goal = null } scrollTo({ top: y, behavior: 'instant' }) }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.hasAttribute('data-shut') || !home() || a.closest('#demo')) return; const id = a.hash.slice(1), s = id === 'hero' ? $('hero') : $(id); if (!s || !$('v-home').contains(s)) return; e.preventDefault(); glide(id === 'hero' ? 0 : s.getBoundingClientRect().top + scrollY - (innerWidth > 760 ? 30 : 0)); history.replaceState(null, '', id === 'hero' ? '#home' : a.hash) });

/* ---------- menu bar: hides going down, returns going up, one drop follows the current section */
const SEC = ['hero', 'menu', 'inside', 'stamps', 'delivery', 'visit'].filter(i => i !== 'stamps' || EZSHOP.OFFER), bars = [[$('links'), null], [$('tabs'), null]]; let now = '', lastY = 0, far = 0;
function place(bar, a, quick) { const d = bar.querySelector('.drop'); if (!a || !a.offsetWidth) { d.style.opacity = 0; return } const x0 = d._x ?? a.offsetLeft, w0 = d._w ?? a.offsetWidth, x = a.offsetLeft, w = a.offsetWidth; d.style.opacity = 1; d.style.transform = `translateX(${x}px)`; d.style.width = w + 'px'; d._x = x; d._w = w; if (still || quick || x0 === x) return; const l = Math.min(x0, x), W = Math.max(x0 + w0, x + w) - l; d.animate([{ transform: `translateX(${x0}px)`, width: w0 + 'px', borderRadius: '99px' }, { transform: `translateX(${l + W * .1}px) scaleY(.78)`, width: W * .8 + 'px', offset: .4 }, { transform: `translateX(${x}px) scaleY(1.06)`, width: w + 'px', offset: .8 }, { transform: `translateX(${x}px)`, width: w + 'px' }], { duration: 460, easing: 'ease-out' }) }
function mark(quick) { bars.forEach(([b]) => { const a = b.querySelector(`[data-s="${now}"]`); all('a', b).forEach(e => e === a ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current')); place(b, a, quick) }) }
function nav() { const s = scrollY; let c = 'hero'; for (const i of SEC) if ($(i).getBoundingClientRect().top < innerHeight * .45) c = i; if (c !== now) { now = c; mark() } far = Math.sign(s - lastY) === Math.sign(far) ? far + s - lastY : s - lastY; lastY = s; const t = $('top'); if (s < 120 || far < -30) t.classList.remove('up'); else if (far > 60 && !t.contains(document.activeElement)) t.classList.add('up') }
if (fine) { const L = $('links'); all('a', L).forEach(a => a.onpointerenter = () => place(L, a)); L.onpointerleave = () => place(L, L.querySelector('[aria-current]')) }
addEventListener('resize', () => mark(true)); document.fonts?.ready.then(() => mark(true)); addEventListener('ez-view', () => { stop(); y = scrollY; requestAnimationFrame(() => mark(true)) });

/* ---------- wave edges between sections: they slosh with the speed of the scroll */
const waves = all('.wv').map(e => ({ e, p: e.firstElementChild, on: false })), wio = new IntersectionObserver(l => l.forEach(x => waves.find(w => w.e === x.target).on = x.isIntersecting), { rootMargin: '60px' }); waves.forEach(w => wio.observe(w.e)); let vel = 0, amp = 7, ph = 0, vy = 0;
function wave(w) { const W = w.e.clientWidth || innerWidth, k = Math.max(1, W / 720); let d = 'M0 60'; for (let i = 0; i <= 32; i++) { const x = i / 32, v = 30 - Math.sin(x * 6.3 * k + ph) * amp - Math.sin(x * 11 * k - ph * 1.4) * amp * .45; d += `L${(x * W).toFixed(1)} ${v.toFixed(1)}` } w.p.setAttribute('d', d + `L${W} 60Z`) }

/* ---------- things rise into place the first time they are seen */
if (!still) {
  const show = new IntersectionObserver(l => { let n = 0; l.forEach(x => { if (!x.isIntersecting) return; show.unobserve(x.target); const e = x.target, h = e.tagName === 'H2'; e.style.opacity = ''; e.animate(h ? [{ transform: 'translateY(60%) rotate(2.5deg)', clipPath: 'inset(0 -5% 110% -5%)' }, { transform: 'none', clipPath: 'inset(-10% -5% -20% -5%)' }] : [{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: h ? 1000 : 850, delay: n++ * 80, easing: OUT, fill: 'backwards' }) }) }, { rootMargin: '0px 0px -9% 0px' });
  all('#treat>*,#menu h2,#menu .note,#q,#inside h2,#inside .head p,#picks,#stamps h2,#stamps ol li,#cf,#pass,#alerts h2,#alerts>div>p,#bell,#how,#phone,#delivery .dh>*,#visit h2,#visit .in>div+div,#daynight').forEach(e => { e.style.opacity = 0; show.observe(e) });
  /* the headline rises on load */
  all('#hl span').forEach((e, i) => e.animate([{ transform: 'translateY(90%) rotate(4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 780 + i * 110, easing: OUT, fill: 'backwards' }));
  all('.s0>:not(h1)').forEach((e, i) => e.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 850, delay: 960 + i * 90, easing: OUT, fill: 'backwards' }));
}

/* ---------- stamps land one by one, and a new stamp thumps the card */
let had = 0, seen = still; const dots = $('dots'), press = (e, d = 0) => e.animate([{ transform: 'scale(2.1) rotate(-16deg)', opacity: 0 }, { transform: 'scale(.9) rotate(-9deg)', opacity: 1, offset: .55 }, { transform: 'scale(1) rotate(-9deg)', opacity: 1 }], { duration: 430, delay: d, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' });
if (!still) new IntersectionObserver((l, o) => { if (!l[0].isIntersecting) return; o.disconnect(); seen = true; all('.y', dots).forEach((e, i) => press(e, 300 + i * 110)) }, { threshold: .4 }).observe($('pass'));
function cups() { const n = all('.y', dots).length; all('.cupn').forEach(e => e.textContent = `${n}/8`); all('.cupf').forEach(e => e.style.setProperty('--f', n / 8)); if (n > had && seen && !still && had) { press(dots.children[n - 1], 60); $('pass').animate([{ transform: 'none' }, { transform: 'translateY(9px) rotate(.8deg)', offset: .4 }, { transform: 'none' }], { duration: 380, delay: 260, easing: 'ease-out' }) } had = n }
new MutationObserver(cups).observe(dots, { childList: true }); cups();

/* ---------- pointer: cards tilt, rows can be dragged */
if (fine && !still) {
  document.addEventListener('pointermove', e => { const c = e.target.closest?.('.card,#pass'); all('.lean').forEach(x => { if (x !== c) { x.classList.remove('lean'); x.style.setProperty('--rx', '0deg'); x.style.setProperty('--ry', '0deg') } }); if (c) { const r = c.getBoundingClientRect(), a = (e.clientX - r.left) / r.width - .5, b = (e.clientY - r.top) / r.height - .5, k = c.id ? 5 : 10; c.classList.add('lean'); c.style.setProperty('--ry', a * k + 'deg'); c.style.setProperty('--rx', -b * k + 'deg'); c.style.setProperty('--gx', (a + .5) * 100 + '%'); c.style.setProperty('--gy', (b + .5) * 100 + '%') } });
}
all('#picks,#cats').forEach(row => {
  let d = null, v = 0, moved = false; row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; d = e.clientX; v = 0; moved = false }); addEventListener('pointermove', e => { if (d === null) return; const k = e.clientX - d; if (Math.abs(k) > 3) moved = true; if (moved) { row.scrollLeft -= k; v = k; d = e.clientX; row.classList.add('drag') } });
  addEventListener('pointerup', () => { if (d === null) return; d = null; row.classList.remove('drag'); (function go() { if (Math.abs(v) < .5 || d !== null) return; row.scrollLeft -= v; v *= .94; requestAnimationFrame(go) })() }); row.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false } }, true); row.addEventListener('dragstart', e => e.preventDefault());
});
$('picks').addEventListener('click', e => { const b = e.target.closest('.pick'); if (b) $('picks').scrollTo({ left: b.offsetLeft - $('picks').offsetLeft - ($('picks').clientWidth - b.offsetWidth) / 2, behavior: still ? 'instant' : 'smooth' }) });
/* the filled category chip slides to its new place */
let chipX = null; addEventListener('ez-cards', () => { const a = $('cats').querySelector('[aria-pressed=true]'); if (!a) return; const x = a.offsetLeft, w = a.offsetWidth; if (chipX && !still) { const i = document.createElement('i'); a.append(i); i.animate([{ transform: `translateX(${chipX[0] - x}px)`, width: chipX[1] + 'px' }, { transform: 'none', width: w + 'px' }], { duration: 480, easing: OUT }).finished.then(() => i.remove()); a.animate([{ backgroundColor: 'transparent' }, { backgroundColor: 'transparent' }], 460) } chipX = [x, w] }); requestAnimationFrame(() => { const a = $('cats').querySelector('[aria-pressed=true]'); if (a) chipX = [a.offsetLeft, a.offsetWidth] });

/* ---------- glass-tube sliders: the liquid follows the hand and settles */
const tubes = all('.tube').map(e => ({ e, i: e.querySelector('input'), v: 0, s: 0, w: '' })); const hour = +new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', hourCycle: 'h23' }); $('dn').value = hour >= 17 || hour < 6 ? 100 : 0;
function tube(t, dt) { const g = t.i.value / 100, o = t.v; if (still) t.v = g; else { t.s += ((g - t.v) * 190 - t.s * 24) * dt; t.v += t.s * dt } if (Math.abs(g - t.v) < .0005 && Math.abs(t.s) < .002) { t.v = g; t.s = 0 } if (t.v === o && t.w) return; t.w = '1'; const v = cl(t.v); t.e.style.setProperty('--v', v.toFixed(4)); t.e.style.setProperty('--k', cl(t.s * 6, -14, 14).toFixed(2) + 'deg'); if (t.i.id === 'ex') window.EZLIQ?.part?.(v); if (t.i.id === 'dn') $('eve').style.setProperty('--v', v.toFixed(4)) }

/* it sleeps when nothing scrolls, no wave edge is on the screen and every slider rests */
let prev = 0, till = 0, raf = 0; const near = new Set(), wake = () => { till = performance.now() + 1500; if (!raf) raf = requestAnimationFrame(loop) }; ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown', 'input', 'click', 'resize', 'ez-view', 'ez-item', 'hashchange'].forEach(t => addEventListener(t, wake, { passive: true, capture: true })); { const io = new IntersectionObserver(l => { l.forEach(x => x.isIntersecting ? near.add(x.target) : near.delete(x.target)); wake() }, { rootMargin: '60px' }); waves.forEach(w => io.observe(w.e)); tubes.forEach(t => { if (t.i.id === 'ex') io.observe(t.e) }) /* the other effects move this one by themselves */ }
function loop(n) {
  raf = 0; if (near.size || goal !== null || performance.now() < till) raf = requestAnimationFrame(loop); const dt = Math.min(.033, (n - prev) / 1000); prev = n; if (!home()) return; scroller(dt); if (!locked() && scrollY !== lastY) nav();
  const v = Math.abs(scrollY - vy); vy = scrollY; vel += (v - vel) * .12; if (!still) { amp += (cl(6 + vel * .55, 6, 24) - amp) * .08; ph += dt * (1.1 + vel * .05); waves.forEach(w => w.on && wave(w)) } tubes.forEach(t => tube(t, dt));
}
waves.forEach(wave); nav(); mark(true); wake();
}
