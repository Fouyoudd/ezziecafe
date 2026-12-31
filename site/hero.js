/* The opening: the real 3D café unfolds piece by piece like a pop-up book in about a second, then a coffee lands in front.
   The pieces (img/pop) come from blender/pop.py. They sit at different depths, so the view shifts in 3D when you move.
   Tapping the coffee opens the menu. */
window.EZWALK = Object.assign(() => { }, { at: 0, dive: 0, spot: [.5, .5] }); /* the old scroll walk-in is gone; other effects still ask for these */
{
const $ = i => document.getElementById(i), stage = $('stage'), scene = $('scene'), pop = $('pop'), cup = $('cup'), cv = $('cupv'), P = 1400, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), OUT = 'cubic-bezier(.16,1,.3,1)';
const bar = () => document.documentElement.style.setProperty('--bar', $('demo').offsetHeight + 'px'); bar();
const Z = { back: -160, walls: -60, roof: -30, palm: 40, umb: 50, yard: 80 }; let kind = '', imgs = {}, flat = false, last = '';
/* sharp screens get the big pictures (hd, avif), other phones the light ones (webp) */
let HD = !((navigator.deviceMemory || 8) <= 4 || navigator.connection?.saveData);
function build() { const k = stage.clientWidth / stage.clientHeight < .9 ? 'p' : 'd'; if (k === kind) return; kind = k; pop.className = k; const big = HD && pop.offsetWidth * (devicePixelRatio || 1) > (k === 'p' ? 1000 : 2100); pop.innerHTML = ''; imgs = {}; for (const n in Z) { const [x, y, w, h] = EZPOP[k][n], d = document.createElement('div'), i = new Image(); d.dataset.n = n; i.decoding = 'async'; i.alt = ''; const lite = `img/pop/${k}-${n}.webp`; if (big) i.onerror = () => { i.onerror = null; HD = false; i.src = lite }; i.src = big ? `hd/${k}-${n}.avif` : lite; i.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; if (!flat) d.style.transform = `translateZ(${Z[n]}px) scale(${(P - Z[n]) / P})`; d.append(i); pop.append(d); imgs[n] = i } }
build(); addEventListener('resize', () => { bar(); build() });

/* the coffee: 24 pictures of one full turn */
const C = EZPOP.cup, g = cv.getContext('2d'), sheet = new Image(), still0 = new Image(); const W = cv.width = C.w * 2, H = cv.height = C.h * 2; let ang = 0, goal = 0, seen = -1, ready = false, crisp = 0; /* the turn is small pictures; when it stops, one very sharp picture fades in */ still0.onload = () => { if (goal === ang) { g.clearRect(0, 0, W, H); g.drawImage(still0, 0, 0, W, H); crisp = 1 } }; still0.src = 'img/pop/cup.webp?v=2';
const turn = dt => { const f = Math.round(ang) % C.n, rest = goal === ang && still0.naturalWidth; if (rest && crisp >= 1 || !rest && !ready) return; if (!rest && f === seen) return; crisp = rest ? Math.min(1, crisp + dt * 5) : 0; seen = rest ? -1 : f; g.clearRect(0, 0, W, H); if (ready && crisp < 1) g.drawImage(sheet, f % C.col * C.w, Math.floor(f / C.col) * C.h, C.w, C.h, 0, 0, W, H); if (crisp) { g.globalAlpha = crisp; g.drawImage(still0, 0, 0, W, H); g.globalAlpha = 1 } };
sheet.src = 'img/pop/turn.webp'; (sheet.decode ? sheet.decode() : new Promise(r => sheet.onload = r)).then(() => { ready = true }, () => { });
const whirl = n => { if (ready && goal - ang < C.n * .4) goal = Math.ceil(goal / C.n) * C.n + C.n * n }; cup.addEventListener('pointerenter', () => whirl(1)); cup.addEventListener('pointerdown', () => whirl(1));

/* ---------- the opening */
const fresh = scrollY < 40 && !location.search && !/^#(cashier|owner|order|board|menu|inside|delivery|visit|alerts)/.test(location.hash), A = (e, k, duration, delay, easing = OUT) => e.animate(k, { duration, delay, easing, fill: 'backwards' });
const up = (e, d, ms = 620) => { e.style.transformOrigin = '50% 100%'; A(e, [{ transform: `perspective(900px) rotateX(-92deg)`, filter: 'brightness(1.5)', opacity: 0 }, { opacity: 1, offset: .08 }, { transform: 'perspective(900px) rotateX(9deg)', offset: .62, filter: 'brightness(1.06)' }, { transform: 'perspective(900px) rotateX(-3deg)', offset: .82 }, { transform: 'perspective(900px) rotateX(0deg)', filter: 'brightness(1)', opacity: 1 }], ms, d, 'cubic-bezier(.3,.6,.3,1)') };
let camera = 0, t0 = 0; const LONG = 1500;
/* browsers draw tilted 3D layers at low sharpness. So once everything has landed the layers go flat (they already line up), and depth is only a small sideways shift */
const flatten = () => { flat = true; scene.style.perspective = 'none'; pop.style.transform = 'none'; pop.style.transformStyle = 'flat'; pop.style.willChange = 'auto'; last = ''; };
function unfold() {
  stage.classList.add('ready'); if (!fresh) return flatten(); t0 = performance.now(); camera = 1;
  A(imgs.back, [{ transform: 'translateY(38%) scale(1.12)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 620, 0); up(imgs.walls, 130);
  A(imgs.roof, [{ transform: 'translateY(-150%) rotate(-5deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translateY(7%) rotate(.8deg)', offset: .6 }, { transform: 'translateY(-3%)', offset: .8 }, { transform: 'none', opacity: 1 }], 620, 400, 'cubic-bezier(.4,0,.4,1)');
  up(imgs.palm, 300, 760); imgs.umb.style.transformOrigin = '50% 100%'; A(imgs.umb, [{ transform: 'scale(.12,.5)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'scale(1.1,.96)', offset: .6 }, { transform: 'scale(.97,1.02)', offset: .8 }, { transform: 'none', opacity: 1 }], 560, 560, 'ease-out'); up(imgs.yard, 640, 560);
  A(cup, [{ transform: 'translateY(-120vh) rotate(-14deg)' }, { transform: 'translateY(0) rotate(0) scale(1.09,.88)', offset: .52, easing: 'ease-out' }, { transform: 'translateY(-5%) scale(.97,1.05)', offset: .72 }, { transform: 'none' }], 820, 760, 'cubic-bezier(.5,0,.8,.6)'); setTimeout(() => whirl(2), 700);
  setTimeout(() => { const b = stage.getBoundingClientRect(), r = { left: b.left + cup.offsetLeft, top: b.top + cup.offsetTop, width: cup.offsetWidth, height: cup.offsetHeight }; window.EZFX?.burst(r.left + r.width * .5, r.top + r.height * .34, { drops: 16, bits: 0, colors: ['#7a3d16', '#c98a4e', '#fbf1dc'], round: true, force: .8, w: r.width * .3 }) }, 1200);
  A($('cuptip'), [{ transform: 'translateY(16px) scale(.5)', opacity: 0 }, { transform: 'translateY(-4px) scale(1.06)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 480, 1560, 'ease-out');
}
stage.classList.toggle('wait', fresh); Promise.race([Promise.all(Object.values(imgs).map(i => i.decode ? i.decode().catch(() => { }) : 0)), new Promise(r => setTimeout(r, 2500))]).then(() => { stage.classList.remove('wait'); unfold() });

/* ---------- the view: swings in, then follows the pointer a little; the picture lags behind the scroll */
let mx = 0, my = 0, x = 0, y = 0, prev = 0; if (matchMedia('(hover:hover)').matches) stage.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 });
requestAnimationFrame(function f(n) {
  requestAnimationFrame(f); const dt = Math.min(.05, (n - prev) / 1000); prev = n; if (document.body.dataset.v !== 'home' || scrollY > innerHeight * 1.2) return;
  if (camera) { camera = (1 - cl((n - t0) / LONG)) ** 2.4; if (!camera) flatten() } x += (mx - x) * .07; y += (my - y) * .07; const idle = Math.sin(n / 2600) * .5, ry = x * 5 - camera * 13, rx = -y * 2.2 + camera * 7, s = scrollY, k = [ry.toFixed(2), rx.toFixed(2), s, flat].join();
  if (k !== last) {
    last = k; scene.style.transform = s ? `translateY(${Math.round(s * .2)}px)` : 'none';
    if (flat) { const q = devicePixelRatio || 1, sn = v => Math.round(v * q) / q; for (const d of pop.children) { const z = Z[d.dataset.n] * 1.6, a = sn(z * Math.sin(ry * .0175)), b = sn(-z * Math.sin(rx * .0175)); d.style.transform = a || b ? `translate(${a}px,${b}px)` : 'none' } }
    else pop.style.transform = `translateZ(${(-camera * 240).toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  }
  cv.style.transform = `translate(${(-x * 26 - idle * 5).toFixed(1)}px,${(-y * 10).toFixed(1)}px)`;
  if (goal !== ang) { ang += (goal - ang) * (1 - Math.exp(-dt * 2.4)); if (goal - ang < .5) ang = goal = 0 } turn(dt);
});
}
