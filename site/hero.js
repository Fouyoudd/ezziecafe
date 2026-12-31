/* The opening: the real 3D café unfolds piece by piece like a pop-up book in about a second, then a coffee lands in front.
   The pieces (img/pop) come from blender/pop.py. They sit at different depths, so the view shifts in 3D when you move.
   Tapping the coffee opens the menu. */
window.EZWALK = Object.assign(() => { }, { at: 0, dive: 0, spot: [.5, .5] }); /* the old scroll walk-in is gone; other effects still ask for these */
{
const $ = i => document.getElementById(i), stage = $('stage'), scene = $('scene'), pop = $('pop'), cup = $('cup'), cv = $('cupv'), P = 1400, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), OUT = 'cubic-bezier(.16,1,.3,1)';
const bar = () => document.documentElement.style.setProperty('--bar', $('demo').offsetHeight + 'px'); bar();
const Z = { back: -160, walls: -60, roof: -30, palm: 40, umb: 50, yard: 80 }; let kind = '', imgs = {};
function build() { const k = stage.clientWidth / stage.clientHeight < .9 ? 'p' : 'd'; if (k === kind) return; kind = k; pop.className = k; pop.innerHTML = ''; imgs = {}; for (const n in Z) { const [x, y, w, h] = EZPOP[k][n], d = document.createElement('div'), i = new Image(); i.decoding = 'async'; i.alt = ''; i.src = `img/pop/${k}-${n}.webp`; i.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; d.style.transform = `translateZ(${Z[n]}px) scale(${(P - Z[n]) / P})`; d.append(i); pop.append(d); imgs[n] = i } }
build(); addEventListener('resize', () => { bar(); build() });

/* the coffee: 24 pictures of one full turn */
const C = EZPOP.cup, g = cv.getContext('2d'), sheet = new Image(), still0 = new Image(); let ang = 0, spin = 0, seen = -1, ready = false; cv.width = C.w; cv.height = C.h; still0.onload = () => { if (seen < 0) g.drawImage(still0, 0, 0, C.w, C.h) }; still0.src = 'img/pop/cup.webp';
const turn = () => { if (!ready) return; const f = ((Math.round(ang) % C.n) + C.n) % C.n; if (f === seen) return; seen = f; g.clearRect(0, 0, C.w, C.h); g.drawImage(sheet, f % C.col * C.w, Math.floor(f / C.col) * C.h, C.w, C.h, 0, 0, C.w, C.h) };
sheet.src = 'img/pop/turn.webp'; (sheet.decode ? sheet.decode() : new Promise(r => sheet.onload = r)).then(() => { ready = true; turn() }, () => { });
const whirl = n => { if (Math.abs(spin) < 2) spin = n }; cup.addEventListener('pointerenter', () => whirl(34)); cup.addEventListener('pointerdown', () => { spin = 60 });

/* ---------- the opening */
const fresh = scrollY < 40 && !location.search && !/^#(cashier|owner|order|board|menu|inside|visit|alerts)/.test(location.hash), A = (e, k, duration, delay, easing = OUT) => e.animate(k, { duration, delay, easing, fill: 'backwards' });
const up = (e, d, ms = 620) => { e.style.transformOrigin = '50% 100%'; A(e, [{ transform: `perspective(900px) rotateX(-92deg)`, filter: 'brightness(1.5)', opacity: 0 }, { opacity: 1, offset: .08 }, { transform: 'perspective(900px) rotateX(9deg)', offset: .62, filter: 'brightness(1.06)' }, { transform: 'perspective(900px) rotateX(-3deg)', offset: .82 }, { transform: 'perspective(900px) rotateX(0deg)', filter: 'brightness(1)', opacity: 1 }], ms, d, 'cubic-bezier(.3,.6,.3,1)') };
let camera = 0, t0 = 0; const LONG = 1500;
function open() {
  stage.classList.add('ready'); if (!fresh) return; t0 = performance.now(); camera = 1;
  A(imgs.back, [{ transform: 'translateY(38%) scale(1.12)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 620, 0); up(imgs.walls, 130);
  A(imgs.roof, [{ transform: 'translateY(-150%) rotate(-5deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translateY(7%) rotate(.8deg)', offset: .6 }, { transform: 'translateY(-3%)', offset: .8 }, { transform: 'none', opacity: 1 }], 620, 400, 'cubic-bezier(.4,0,.4,1)');
  up(imgs.palm, 300, 760); imgs.umb.style.transformOrigin = '50% 100%'; A(imgs.umb, [{ transform: 'scale(.12,.5)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'scale(1.1,.96)', offset: .6 }, { transform: 'scale(.97,1.02)', offset: .8 }, { transform: 'none', opacity: 1 }], 560, 560, 'ease-out'); up(imgs.yard, 640, 560);
  A(cup, [{ transform: 'translateY(-120vh) rotate(-14deg)' }, { transform: 'translateY(0) rotate(0) scale(1.09,.88)', offset: .52, easing: 'ease-out' }, { transform: 'translateY(-5%) scale(.97,1.05)', offset: .72 }, { transform: 'none' }], 820, 760, 'cubic-bezier(.5,0,.8,.6)'); setTimeout(() => spin = 74, 760);
  setTimeout(() => { const b = stage.getBoundingClientRect(), r = { left: b.left + cup.offsetLeft, top: b.top + cup.offsetTop, width: cup.offsetWidth, height: cup.offsetHeight }; window.EZFX?.burst(r.left + r.width * .5, r.top + r.height * .34, { drops: 16, bits: 0, colors: ['#7a3d16', '#c98a4e', '#fbf1dc'], round: true, force: .8, w: r.width * .3 }) }, 1200);
  A($('cuptip'), [{ transform: 'translateY(16px) scale(.5)', opacity: 0 }, { transform: 'translateY(-4px) scale(1.06)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 480, 1560, 'ease-out');
}
stage.classList.toggle('wait', fresh); Promise.race([Promise.all(Object.values(imgs).map(i => i.decode ? i.decode().catch(() => { }) : 0)), new Promise(r => setTimeout(r, 2500))]).then(() => { stage.classList.remove('wait'); open() });

/* ---------- the view: swings in, then follows the pointer a little; the picture lags behind the scroll */
let mx = 0, my = 0, x = 0, y = 0, last = '', prev = 0; if (matchMedia('(hover:hover)').matches) stage.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 });
requestAnimationFrame(function f(n) {
  requestAnimationFrame(f); const dt = Math.min(.05, (n - prev) / 1000); prev = n; if (document.body.dataset.v !== 'home' || scrollY > innerHeight * 1.2) return;
  if (camera) { camera = 1 - cl((n - t0) / LONG); camera = camera ** 2.4 } x += (mx - x) * .07; y += (my - y) * .07; const idle = Math.sin(n / 2600) * .5, ry = x * 5 + idle - camera * 13, rx = -y * 2.2 + camera * 7, s = scrollY, k = [ry.toFixed(2), rx.toFixed(2), s].join();
  if (k !== last) { last = k; pop.style.transform = `translateZ(${(-camera * 240).toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`; scene.style.transform = `translateY(${(s * .2).toFixed(1)}px)`; cv.style.transform = `translate(${(-x * 26 - idle * 5).toFixed(1)}px,${(-y * 10).toFixed(1)}px)` }
  if (Math.abs(spin) > .4) { ang += spin * dt; spin *= Math.exp(-dt * 2.1) } else if (spin) { spin = 0; ang = Math.round(ang) } turn();
});
}
