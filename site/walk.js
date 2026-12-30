/* The walk-in. A few sharp renders, each with a depth map, joined into one smooth camera move.
   Every pixel is placed back in 3D and seen from the current camera, so motion never steps between pictures.
   window.EZWALK(now) draws one frame. EZWALK.at is the current position, 0 street .. 1 counter. */
window.EZWALK = (() => {
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (p, a, b) => { const t = cl((p - a) / (b - a)); return t * t * (3 - 2 * t) };
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l) };

/* the same camera path as path() in blender/cafe.py: time, position, target, lens */
const PATH = { d: [[0, [0, -14.6, 1.7], [0, 0, 2.55], 35], [.3, [.3, -10, 1.62], [.15, 0, 2.15], 35], [.62, [.75, -4.5, 1.48], [.5, -.3, 1.52], 36], [.86, [.8, -1.75, 1.31], [.5, -.6, 1.18], 42], [1, [.75, -1.3, 1.24], [.49, -.64, 1.125], 50]],
  p: [[0, [.2, -15.2, 1.7], [.35, 0, 2.75], 36], [.3, [.45, -10.5, 1.62], [.45, 0, 2.2], 36], [.62, [.72, -4.6, 1.48], [.52, -.3, 1.5], 36], [.86, [.78, -1.75, 1.32], [.58, -.6, 1.17], 42], [1, [.74, -1.36, 1.265], [.58, -.64, 1.115], 50]] };
function curve(K, get, t) {
  const x = K.map(k => k[0]), y = K.map(get), n = x.length, h = [], d = [], m = Array(n).fill(0); for (let i = 0; i < n - 1; i++) { h[i] = x[i + 1] - x[i]; d[i] = (y[i + 1] - y[i]) / h[i] }
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); m[0] = d[0] * .4;
  let i = 0; while (i < n - 2 && x[i + 1] <= t) i++; const u = (t - x[i]) / h[i]; return (2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h[i] * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h[i] * m[i + 1];
}
function cam(set, t, dx = 0, dy = 0) {
  const K = PATH[set], p = [0, 1, 2].map(a => curve(K, k => k[1][a], t)), q = [0, 1, 2].map(a => curve(K, k => k[2][a], t)), l = curve(K, k => k[3], t);
  const D = Math.hypot(...sub(q, p)); p[0] += dx * D; p[2] += dy * D; const f = unit(sub(q, p)), r = unit(cross(f, [0, 0, 1])), u = cross(r, f), w = set === 'd' ? 18 / l : 18 / l * 9 / 16; return { p, f, r, u, w, h: set === 'd' ? w * 9 / 16 : 18 / l };
}

const VS = `#version 300 es
precision highp float;precision highp int;uniform sampler2D dep;uniform ivec2 N;uniform vec3 P,F,R,U,p,f,r,u;uniform vec2 T,W,S;uniform float off;uniform vec2 L;out vec2 uv;
void main(){ivec2 g=ivec2(gl_VertexID%N.x,gl_VertexID/N.x);vec2 e=texelFetch(dep,g,0).rg*255.;float d=exp(mix(L.x,L.y,(e.x*256.+e.y)/65535.));
uv=(vec2(g)+.5)/vec2(N);if(g.x==0)uv.x=0.;if(g.y==0)uv.y=0.;if(g.x==N.x-1)uv.x=1.;if(g.y==N.y-1)uv.y=1.;
vec3 q=P+d*(F+R*(uv.x*2.-1.)*T.x+U*(1.-uv.y*2.)*T.y)-p;float z=dot(q,f);gl_Position=vec4(dot(q,r)/W.x*S.x,dot(q,u)/W.y*S.y+off*z,z*1.0002-.1,z);}`;
const FS = `#version 300 es
precision highp float;precision highp int;uniform sampler2D img,dep;uniform ivec2 N;uniform vec2 L;in vec2 uv;layout(location=0)out vec4 c;layout(location=1)out vec4 k;
float D(ivec2 g){vec2 e=texelFetch(dep,clamp(g,ivec2(0),N-1),0).rg*255.;return mix(L.x,L.y,(e.x*256.+e.y)/65535.);}
void main(){ivec2 g=ivec2(uv*vec2(N)-.5);float a=D(g),b=D(g+ivec2(1,0)),d=D(g+ivec2(0,1)),e=D(g+1);float j=max(max(a,b),max(d,e))-min(min(a,b),min(d,e));c=texture(img,uv);k=vec4(mix(1.,.04,smoothstep(.12,.3,j)));}`;
const VQ = `#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`;
const FQ = `#version 300 es
precision highp float;uniform sampler2D a,ak,b,bk;uniform float t;in vec2 v;out vec4 o;void main(){float x=texture(ak,v).r*(1.-t),y=texture(bk,v).r*t;o=(texture(a,v)*x+texture(b,v)*y)/max(x+y,1e-4);}`;

const cv = $('film'), hero = $('hero'), stage = $('stage'), says = [...document.querySelectorAll('.say')], skies = [...document.querySelectorAll('.sky')], SAY = [[-1, .17], [.36, .66], [.87, 2]];
const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); let prog, quad, U, V, idx = {}, fb = [], size = '', set = '', keys = [], cur = 0, prev = 0, last = '', mx = 0, my = 0, sx = 0, sy = 0, clock = 0, shown = 0;
function program(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o) } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n) } return [p, u] }
function tex(src, lin) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); if (lin) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, lin ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, lin ? gl.LINEAR : gl.NEAREST); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); return t }
function targets(w, h) {
  fb.forEach(f => { gl.deleteTexture(f.c); gl.deleteTexture(f.k); gl.deleteRenderbuffer(f.d); gl.deleteFramebuffer(f.f) });
  fb = [0, 1].map(() => { const o = { f: gl.createFramebuffer(), c: gl.createTexture(), k: gl.createTexture(), d: gl.createRenderbuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); [[o.c, 0], [o.k, 1]].forEach(([t, i]) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0) }); gl.bindRenderbuffer(gl.RENDERBUFFER, o.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.d); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return o });
}
function grid(k) { /* phones use every second point: a quarter of the triangles */
  const [w, h] = EZWALKDATA[k].grid, st = k === 'p' ? 2 : 1, xs = [], ys = []; for (let x = 0; x < w - 1; x += st) xs.push(x); xs.push(w - 1); for (let y = 0; y < h - 1; y += st) ys.push(y); ys.push(h - 1); const a = new Uint32Array((xs.length - 1) * (ys.length - 1) * 6); let i = 0;
  for (let y = 0; y < ys.length - 1; y++) for (let x = 0; x < xs.length - 1; x++) { const p = ys[y] * w + xs[x], q = ys[y] * w + xs[x + 1], r = ys[y + 1] * w + xs[x], t = ys[y + 1] * w + xs[x + 1]; a[i++] = p; a[i++] = r; a[i++] = q; a[i++] = q; a[i++] = r; a[i++] = t } const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW); return { b, n: i } }
function drop(k) { if (k.tex) { gl.deleteTexture(k.tex); gl.deleteTexture(k.dt); k.tex = null } }
/* files download once and stay small in memory; only the pictures near the camera are unpacked */
function load(k) {
  keys.forEach(drop); set = k; last = ''; const mine = keys = EZWALKDATA[k].t.map(t => ({ t, c: cam(k, t) })); let q = 0; const get = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.blob() });
  const next = async () => { if (keys !== mine || q >= mine.length) return; const i = q++, e = mine[i]; try { [e.img, e.dep] = await Promise.all([get(`walk/${k}${i}.webp`), get(`walk/${k}${i}.png`)]) } catch { e.bad = true } next() }; next(); setTimeout(next, 400);
}
async function unpack(e) { if (e.busy || e.tex || !e.dep) return; e.busy = true; const mine = keys; try { const [a, b] = await Promise.all([createImageBitmap(e.img, { premultiplyAlpha: 'premultiply' }), createImageBitmap(e.dep, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })]); if (keys === mine) { e.dt = tex(b); e.tex = tex(a, true); last = '' } a.close(); b.close() } catch { e.bad = true } e.busy = false }
function layer(e, c, S, off, o, w, h) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!e) return; gl.enable(gl.DEPTH_TEST); gl.useProgram(prog); const D = EZWALKDATA[set], a = e.c;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.dt); gl.uniform1i(U.img, 0); gl.uniform1i(U.dep, 1); gl.uniform2i(U.N, ...D.grid); gl.uniform2f(U.L, ...D.range);
  gl.uniform3fv(U.P, a.p); gl.uniform3fv(U.F, a.f); gl.uniform3fv(U.R, a.r); gl.uniform3fv(U.U, a.u); gl.uniform2f(U.T, a.w, a.h); gl.uniform3fv(U.p, c.p); gl.uniform3fv(U.f, c.f); gl.uniform3fv(U.r, c.r); gl.uniform3fv(U.u, c.u); gl.uniform2f(U.W, c.w, c.h); gl.uniform2f(U.S, ...S); gl.uniform1f(U.off, off);
  const g = idx[set] ||= grid(set); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.b); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0);
}
function setup() { idx = {}; fb = []; size = ''; [prog, U] = program(VS, FS); [quad, V] = program(VQ, FQ); gl.bindVertexArray(gl.createVertexArray()) }
let ok = false; if (gl) try { setup(); ok = true } catch (e) { console.error(e) }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false }); cv.addEventListener('webglcontextrestored', () => { try { setup(); keys.forEach(k => { k.tex = null }); ok = true; last = '' } catch { } });
/* no WebGL2: a plain picture of the street, and the words still play */
if (!ok) { cv.style.background = 'url(walk/d0.webp) center/cover'; stage.classList.add('ready') }
if (matchMedia('(pointer:fine)').matches && !still) stage.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 });

let low = 0; /* the stage starts under the preview bar: lift the first words by that much */
function words(c) {
  skies[1].style.opacity = sm(c, .3, .75); skies[0].style.transform = skies[1].style.transform = `translate(${-sx * 10}px,0) scale(${1.03 + c * .25})`;
  says.forEach((e, i) => { const a = i ? sm(c, SAY[i][0], SAY[i][0] + .07) : 1, b = sm(c, SAY[i][1] - .06, SAY[i][1]) ; let o = a * (1 - b); if (i === 2) o *= cl(1 - api.dive * 3); e.style.opacity = o; e.style.visibility = o < .03 ? 'hidden' : 'visible'; e.style.transform = `translateY(${(1 - a) * 40 - b * 40 - (i ? 0 : low)}px)` }); $('sip').style.translate = innerWidth > 760 ? `0 ${-low}px` : '';
  $('sip').style.setProperty('--f', c.toFixed(4));
}
function frame(now) {
  const W = stage.clientWidth, H = stage.clientHeight, k = W / H < .9 && EZWALKDATA.p ? 'p' : 'd'; if (ok && k !== set) load(k); const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  const r = hero.getBoundingClientRect(), whole = cl(((parseFloat(getComputedStyle(stage).top) || 0) - r.top) / (r.height - H) || 0), t = still ? whole : cl(whole / .82), deep = still ? 0 : cl((whole - .84) / .13);
  cur += (t - cur) * (still ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(t - cur) < .0002) cur = t; api.at = cur; if (r.bottom < -40) return;
  if (!still) { clock += dt; const e = 1 - Math.exp(-dt * 3); sx += (mx + Math.sin(clock * .5) * .16 - sx) * e; sy += (my * .6 + Math.cos(clock * .37) * .08 - sy) * e }
  api.dive += (deep - api.dive) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(deep - api.dive) < .001) api.dive = deep; { const c = cam(set || 'd', 1), q = sub([.58, -.64, 1.11], c.p), z = dot(q, c.f), a = W / H, I = c.w / c.h, S = a > I ? [1.045, 1.045 * a / I] : [1.045 * I / a, 1.045]; api.spot = [.5 + dot(q, c.r) / z / c.w * S[0] / 2, .5 + (dot(q, c.u) / z / c.h * S[1] + .24 * (S[1] - 1.045)) / 2]; cv.style.transformOrigin = `${api.spot[0] * 100}% ${100 - api.spot[1] * 100}%`; cv.style.transform = api.dive ? `scale(${1 + api.dive ** 2 * 1.5})` : ''; $('air').style.opacity = 1 - api.dive } low = Math.max(0, r.top); words(cur); if (!ok || !keys.length) return;
  const live = keys.filter(e => !e.bad); let i = 0; while (i < live.length - 2 && live[i + 1].t <= cur) i++;
  live.forEach((e, j) => { if (j < i - 2 || j > i + 3) drop(e) }); const want = [live[i], live[i + 1], live[i + 2], live[i - 1]].filter(Boolean); const w0 = want.find(e => e.dep && !e.tex && !e.busy); if (w0 && !want.some(e => e.busy)) unpack(w0);
  let A = i, B = i + 1; while (A >= 0 && !live[A].tex) A--; if (!live[B]?.tex) B = -1; if (A < 0) { if (B < 0) return; A = B; B = -1 }
  const q = Math.min(devicePixelRatio || 1, W < 700 ? (navigator.hardwareConcurrency || 8) <= 6 ? 1.2 : 1.5 : 1.5, 1920 / Math.max(W, 1) * 1.1), w = Math.round(W * q), h = Math.round(H * q); if (size !== w + 'x' + h) { size = w + 'x' + h; cv.width = w; cv.height = h; targets(w, h); last = '' }
  const key = [cur, sx.toFixed(4), sy.toFixed(4), A, B, size].join(); if (key === last) return; last = key;
  const c = cam(set, cur, sx * .02, -sy * .012), a = W / H, I = c.w / c.h, z = 1.045, S = a > I ? [z, z * a / I] : [z * I / a, z], off = .24 * (S[1] - z), ta = live[A].t, tb = B < 0 ? 1 : live[B].t, m = B < 0 ? 0 : sm(cl((cur - ta) / (tb - ta)), .3, .7);
  layer(live[A], c, S, off, fb[0], w, h); layer(B < 0 || m <= 0 ? null : live[B], c, S, off, fb[1], w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.useProgram(quad); [fb[0].c, fb[0].k, fb[1].c, fb[1].k].forEach((t, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t) }); gl.uniform1i(V.a, 0); gl.uniform1i(V.ak, 1); gl.uniform1i(V.b, 2); gl.uniform1i(V.bk, 3); gl.uniform1f(V.t, m); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (!shown) { shown = 1; stage.classList.add('ready') }
}
const api = frame; api.at = 0; api.dive = 0; api.spot = [.5, .5]; return api;
})();
