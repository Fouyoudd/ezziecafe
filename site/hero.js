/* The opening: the café is drawn line by line in about one second, then the colour washes in. After that the page just scrolls.
   The strokes come from lines.js and lie exactly on img/hero-d.webp (wide) or img/hero-p.webp (tall). */
window.EZWALK = Object.assign(() => { }, { at: 0, dive: 0, spot: [.5, .5] }); /* the old scroll walk-in is gone; other effects still ask for these */
{
const $ = i => document.getElementById(i), stage = $('stage'), scene = $('scene'), pic = $('heropic'), cv = $('draw'), g = cv.getContext('2d'), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => 1 - (1 - t) ** 3;
const bar = () => document.documentElement.style.setProperty('--bar', $('demo').offsetHeight + 'px'); bar(); addEventListener('resize', bar); let done = false;
function finish() { if (done) return; done = true; scene.style.removeProperty('--r'); scene.classList.remove('wash'); cv.remove(); stage.classList.add('ready') }
const play = scrollY < 40 && !['#cashier', '#owner', '#order', '#board'].includes(location.hash) && !location.search && !/^#(menu|inside|visit|alerts)/.test(location.hash);
if (!play) finish(); else {
  const w = stage.clientWidth, h = stage.clientHeight, D = EZLINES[w / h < .9 ? 'p' : 'd'], r = Math.min(devicePixelRatio || 1, 2), s = Math.max(w / D.w, h / D.h), ox = (w - D.w * s) * .5, oy = (h - D.h * s) * .62; cv.width = Math.round(w * r); cv.height = Math.round(h * r); scene.classList.add('wash');
  const L = D.l.map(a => { let x = a[0], y = a[1]; const p = [[x * s + ox, y * s + oy]]; for (let i = 2; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; p.push([x * s + ox, y * s + oy]) } let n = 0; const d = p.map((q, i) => i ? n += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0); return { p, d, n } }), N = L.length;
  let ready = false, t0 = 0, hold = 0; (pic.decode ? pic.decode() : Promise.resolve()).catch(() => { }).then(() => ready = true);
  requestAnimationFrame(function f(now) {
    if (done) return; t0 ||= now; const t = (now - t0) / 1000; if (scrollY > h * .5) return finish(); const k = cl(t / .85); if (k >= 1 && !ready && t < 3.5) { hold = now - t0 - 850; return requestAnimationFrame(f) } const c = cl((t - hold / 1000 - .62) / .55);
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#12382b'; g.lineWidth = w < 700 ? 1.6 : 2; g.globalAlpha = 1 - ease(cl((c - .45) / .55)); g.beginPath();
    L.forEach((l, i) => { const u = ease(cl((k - i / N * .6) / .4)) * l.n; if (u <= 0) return; g.moveTo(...l.p[0]); for (let j = 1; j < l.p.length; j++) { if (l.d[j] <= u) { const a = l.p[j], b = l.p[j + 1]; b && l.d[j + 1] <= u ? g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) : g.lineTo(...a) } else { const a = l.p[j - 1], b = l.p[j], v = (u - l.d[j - 1]) / (l.d[j] - l.d[j - 1]); g.lineTo(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v); break } } }); g.stroke();
    scene.style.setProperty('--r', (ease(c) * 135).toFixed(1) + '%'); if (c >= 1) return finish(); requestAnimationFrame(f);
  });
}
/* the picture moves a little slower than the page */
let y = -1; requestAnimationFrame(function f() { requestAnimationFrame(f); if (document.body.dataset.v !== 'home' || scrollY === y) return; y = scrollY; if (y < innerHeight * 1.2) scene.style.transform = `translateY(${(y * .22).toFixed(1)}px) scale(${1 + Math.min(1, y / innerHeight) * .04})` });
}
