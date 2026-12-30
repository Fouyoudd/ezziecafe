/* Every dish on the menu as a 3D model, made of named parts that can separate.
   EZ.build(id) -> {group, parts:[{name,obj,home,off}], h0, h1}   EZ.explode(model,t) */
window.EZ = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  let s = 7; const seed = n => s = n, R = (a = 1, b) => { s = (s * 16807) % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a) };
  const cache = {};
  const M = (c, o = {}) => cache[c + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const gloss = c => M(c, { roughness: .22 }), steel = M('#c9ccc8', { metalness: .9, roughness: .28 });
  const glassM = new T.MeshPhysicalMaterial({ color: '#eef7f1', transparent: true, opacity: .2, roughness: .04, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
  const iceM = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .42, roughness: .1, clearcoat: 1, depthWrite: false });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !m.transparent; o.receiveShadow = !m.transparent; return o };
  const G = (...k) => { const g = new T.Group(); k.flat(9).forEach(o => o && g.add(o)); return g };
  const cyl = (a, b, h, m, x, y, z, n = 48) => mesh(new T.CylinderGeometry(a, b, h, n), m, x, y, z);
  const lathe = (p, m, y = 0) => mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 64), m, 0, y, 0);
  const rot = (o, x = 0, y = 0, z = 0) => (o.rotation.set(x, y, z), o);
  function rbox(w, h, d, r, m, x = 0, y = 0, z = 0) {
    const a = w / 2 - r, b = d / 2 - r, c = Math.min(r, h * .32), S = new T.Shape();
    S.moveTo(-a, -b - r); S.lineTo(a, -b - r); S.quadraticCurveTo(a + r, -b - r, a + r, -b); S.lineTo(a + r, b); S.quadraticCurveTo(a + r, b + r, a, b + r);
    S.lineTo(-a, b + r); S.quadraticCurveTo(-a - r, b + r, -a - r, b); S.lineTo(-a - r, -b); S.quadraticCurveTo(-a - r, -b - r, -a, -b - r);
    const g = new T.ExtrudeGeometry(S, { depth: Math.max(.001, h - 2 * c), bevelEnabled: true, bevelSize: c, bevelThickness: c, bevelOffset: -c, bevelSegments: 4, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.center(); return mesh(g, m, x, y, z);
  }
  function blob(r, m, amp = .15, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, f = 3) {
    const g = new T.SphereGeometry(r, 40, 28), p = g.attributes.position, k = R(50);
    for (let i = 0; i < p.count; i++) {
      const v = V(0, 0, 0).fromBufferAttribute(p, i), u = v.clone().divideScalar(r);
      const n = Math.sin(u.x * f + k) * Math.cos(u.y * f * 1.3 + k * 2) + .5 * Math.sin(u.z * f * 2.1 + k) * Math.cos(u.x * f * 1.9);
      v.multiplyScalar(1 + n * amp); p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
    }
    g.computeVertexNormals(); return mesh(g, m, x, y, z);
  }
  function many(g, m, n, place) {
    const o = new T.InstancedMesh(g, m, n), d = new T.Object3D(); o.castShadow = o.receiveShadow = !m.transparent;
    for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); place(d, i); d.updateMatrix(); o.setMatrixAt(i, d.matrix) } return o;
  }
  const disc = r => { const a = R(6.283), q = Math.sqrt(R()) * r; return [Math.cos(a) * q, Math.sin(a) * q] };
  const drizzle = (m, w, y, r = .05, turns = 7) => { const p = []; for (let i = 0; i <= turns * 4; i++) { const t = i / (turns * 4) * 2 - 1, lim = Math.sqrt(Math.max(.05, 1 - t * t)) * w; const z = Math.sin(i * Math.PI / 2) * lim; p.push(V(t * w, typeof y === 'function' ? y(t * w, z) : y, z)) } return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 180, r, 8), m) };
  const plate = (c = '#8fa690', r = 2.3) => lathe([[0, 0], [r * .55, 0], [r * .6, .05], [r * .93, .24], [r, .34], [r * .97, .38], [r * .9, .3], [r * .6, .13], [0, .1]], M(c, { roughness: .35 }));

  /* drinks */
  const GR = y => .8 + .1 * y;
  const tumbler = () => lathe([[0, 0], [.84, 0], [.9, .06], [1.24, 3.4], [1.2, 3.43], [1.16, 3.4], [.83, .16], [0, .14]], glassM);
  function layer(y0, y1, c0, c1) {
    const g = new T.CylinderGeometry(GR(y1), GR(y0), y1 - y0, 56, 10), p = g.attributes.position, a = new T.Color(c0), b = new T.Color(c1), col = [];
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / (y1 - y0) + .5, c = a.clone().lerp(b, t * t); col.push(c.r, c.g, c.b) }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .25 }), 0, (y0 + y1) / 2);
  }
  const ice = (y, n = 5) => G(Array.from({ length: n }, (_, i) => rot(rbox(.62, .56, .62, .12, iceM, Math.cos(i * 2.4) * .48, y + (i % 3) * .16, Math.sin(i * 2.4) * .48), R(.7), R(3), R(.7))));
  const straw = c => rot(cyl(.075, .075, 3.9, M(c, { roughness: .4 }), .3, 2.4, -.1), 0, 0, -.16);
  function drink(ls, extra) {
    let y = .16; const parts = [['Glass', G(tumbler()), -.2]];
    ls.forEach(([n, h, a, b]) => { parts.push([n, G(layer(y, y + h, a, b || a)), 0]); y += h });
    return [...parts, ...extra(y)];
  }
  const iced = (n = 'Ice', st = '#1d2a22') => y => [[n, G(ice(y - .06)), 0], ['', G(straw(st)), .3]];

  /* food pieces */
  const rice = () => G(blob(.86, M('#f6f1e4'), .03, 0, .1, 0, 1, .78, 1), many(new T.CapsuleGeometry(.03, .09, 3, 6), M('#fffaf0', { roughness: .5 }), 620, d => { const a = R(6.283), q = Math.acos(R(.02, 1)); d.position.set(Math.sin(q) * Math.cos(a) * .88, .1 + Math.cos(q) * .69, Math.sin(q) * Math.sin(a) * .88); d.rotation.set(R(6), R(6), R(6)) }), many(new T.BoxGeometry(.09, .03, .05), M('#b5652a'), 26, d => { const [x, z] = disc(.3); d.position.set(x, .8 - (x * x + z * z) * .4, z); d.rotation.set(R(1), R(6), R(1)) }));
  const cabbage = () => G([['#cfe0a0', 60], ['#eaf0cc', 60]].map(([c, n]) => many(new T.TorusGeometry(.24, .017, 5, 14, 2.2), M(c), n, d => { const [x, z] = disc(.52); d.position.set(x, .12 + (.52 - Math.hypot(x, z)) * .8 * R(.4, 1), z); d.rotation.set(R(6), R(6), R(6)) })));
  const cuke = () => G([0, 1, 2, 3].map(i => rot(G(cyl(.36, .36, .08, M('#3f7a3c')), cyl(.325, .325, .084, M('#d9e8b4'))), .5, .4, .12 * i)).map((g, i) => (g.position.set(i * .22 - .3, .22 + i * .03, i * .1), g)));
  const sesame = (n, r, y) => many(new T.SphereGeometry(.026, 6, 5), M('#f7e8c0'), n, d => { const [x, z] = disc(r); d.position.set(x, y, z); d.scale.set(1, .6, 1.6); d.rotation.y = R(6) });
  const drum = (c, x, z, a) => { const g = G(blob(.52, M(c, { roughness: .5 }), .07, 0, 0, 0, 1.25, .85, .9, 7), rot(cyl(.09, .1, .8, M('#f3e6cf'), .85, 0, 0), 0, 0, 1.57), mesh(new T.SphereGeometry(.13, 12, 10), M('#f3e6cf'), 1.25, .04, 0)); g.position.set(x, .45, z); g.rotation.y = a; return g };
  const nug = (c, n, r, y0, o = {}) => G(Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = r * Math.sqrt(i / n); return blob(o.s || .34, M(c, { roughness: o.g || .55 }), .11, Math.cos(a) * q, y0 + (1 - q / (r || 1)) * .35, Math.sin(a) * q, 1.15, .85, 1, 6) }));
  const strips = (c, n) => G(Array.from({ length: n }, (_, i) => rot(rbox(.3, .26, 1.05, .09, M(c, { roughness: .25 }), i * .3 - (n - 1) * .15, .34 + (i % 2) * .05, (i % 2) * .08), .1, .12 * (i % 3), .16)));
  const at = (g, x, z, y = 0) => (g.position.set(x, y, z), g);
  const meal = (pn, p, sn, sd) => [['Plate', G(plate()), -.5], [sn, at(sd, -1.1, .55, .1), .7], ['Steamed rice', at(rice(), .45, -.65, .12), 1.5], [pn, at(p, .35, .75, .04), 2.7]];
  const slice = (c, e, w = 2.5, h = .42) => G(rbox(w, h, w, .32, M(e, { roughness: .8 })), rbox(w - .16, h + .012, w - .16, .26, M(c, { roughness: .9 })));
  function waffle(r = 1.55) {
    const m = M('#c98a3c'), g = [cyl(r, r, .16, M('#b87a30'), 0, .1, 0)];
    for (let i = -4; i <= 4; i++) { const w = 2 * Math.sqrt(r * r - (i * .36) ** 2 || 0) - .06; if (w > .3) g.push(rbox(w, .2, .11, .05, m, 0, .22, i * .36), rbox(.11, .2, w, .05, m, i * .36, .22, 0)) }
    g.push(rot(mesh(new T.TorusGeometry(r, .12, 10, 60), m, 0, .16, 0), 1.571)); return G(g);
  }
  const cubes = (c, n, r, y, k = .15) => many(new T.BoxGeometry(k, k, k), gloss(c), n, d => { const [x, z] = disc(r); d.position.set(x, typeof y === 'function' ? y(x, z) : y, z); d.rotation.set(R(3), R(3), R(3)) });
  const bowl = () => lathe([[0, 0], [1.1, 0], [1.2, .06], [2, .8], [2.05, .95], [1.97, .95], [1.1, .16], [0, .14]], M('#f4eee0', { roughness: .3 }));
  const heap = (x, z) => 1.25 - (x * x + z * z) * .28;

  const D = {
    latte: () => drink([['Condensed milk', .4, '#fff1cf', '#f6dfb4'], ['Fresh milk', 1.15, '#f8ecd6', '#e8cfa6'], ['Espresso', 1, '#c08a55', '#4a2410']], iced()),
    icedcoffee: () => drink([['Brewed coffee', 2, '#5a2d14', '#371909'], ['Milk', .5, '#8a5630', '#c79b6c']], iced()),
    matcha: () => drink([['Strawberry', .75, '#e8708a', '#f3a9b5'], ['Fresh milk', .8, '#fff3ec', '#f2f0da'], ['Matcha', 1, '#a9c474', '#4f7f2c']], iced('Ice', '#f4eee0')),
    oreo: () => drink([['Nutella', .5, '#3a1c0e', '#5b3420'], ['Cookies and cream', 2.05, '#b9a496', '#d8cabd']], y => [['Whipped cream', G(blob(.86, M('#fffaf0'), .07, 0, y + .32, 0, 1.12, .62, 1.12, 5), blob(.46, M('#fffaf0'), .07, 0, y + .82, 0, 1.1, .75, 1.1, 5)), 0], ['Crushed cookies', G(cubes('#241712', 46, .72, (x, z) => y + 1.08 - (x * x + z * z) * .75, .13)), 0]]),
    avocado: () => drink([['Fresh avocado', 1.2, '#7ba03e', '#a4c25c'], ['Milk', .7, '#a4c25c', '#c3d88a'], ['Crushed ice', .85, '#c3d88a', '#b3cd72']], y => [['Avocado slices', G([0, 1, 2].map(i => rot(G(rot(mesh(new T.TorusGeometry(.42, .13, 12, 30, 2.5), gloss('#c9d97a')), 0, 0, .3), rot(mesh(new T.TorusGeometry(.53, .045, 8, 30, 2.5), M('#355a24'), 0, 0, 0), 0, 0, .3)), -.9, i * .5, 0)).map((g, i) => (g.position.set(-.25 + i * .12, y + .12 + i * .06, .1 + i * .14), g))), 0], ['', G(straw('#1d2a22')), .3]]),
    soda: () => drink([['Strawberry syrup', .8, '#c9203a', '#e4484a'], ['Soda water', 1.7, '#ee6b56', '#f9b48c']], y => [['Ice', G(ice(y - .1)), 0], ['Fresh lemon', at(rot(G(cyl(.52, .52, .1, gloss('#f2c230')), cyl(.45, .45, .108, gloss('#fbe891')), [0, 1, 2, 3].map(i => rot(mesh(new T.BoxGeometry(.9, .114, .03), M('#fffbe0')), 0, i * .785, 0))), 1.35, 0, .5), -.75, .45, y + .55), 0], ['', G(straw('#1d2a22')), .3]]),
    pizza: () => [
      ['Fresh dough', G(lathe([[0, 0], [2, 0], [2.28, .06], [2.4, .22], [2.3, .42], [2.12, .42], [1.98, .2], [0, .16]], M('#d9a155', { roughness: .8 })), many(new T.SphereGeometry(.1, 8, 6), M('#a8682a'), 34, d => { const a = R(6.283); d.position.set(Math.cos(a) * 2.24, .37, Math.sin(a) * 2.24); d.scale.set(R(.5, 1.5), .4, R(.5, 1.5)) })), 0],
      ['Tomato sauce', G(blob(1.98, gloss('#b32a17'), .012, 0, .2, 0, 1, .035, 1, 9)), .8],
      ['Mozzarella', G(blob(1.9, M('#f6d37c', { roughness: .38 }), .022, 0, .26, 0, 1, .05, 1, 9), many(new T.SphereGeometry(.2, 12, 8), M('#fbe7ad', { roughness: .35 }), 30, d => { const [x, z] = disc(1.7); d.position.set(x, .335, z); d.scale.set(R(.7, 1.6), .22, R(.7, 1.6)) })), 1.6],
      ['Pepperoni', G(Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, q = 1.66 * Math.sqrt((i + .3) / 13); return rot(G(cyl(.31, .3, .07, gloss('#a62a1a')), rot(mesh(new T.TorusGeometry(.29, .035, 8, 30), gloss('#7e1a10'), 0, .035, 0), 1.571)), R(-.06, .06), 0, R(-.06, .06)) }).map((g, i) => { const a = i * 2.4, q = 1.66 * Math.sqrt((i + .3) / 13); return at(g, Math.cos(a) * q, Math.sin(a) * q, .41) })), 2.4],
      ['Basil', G(Array.from({ length: 8 }, (_, i) => rot(blob(.17, M('#3e7a34'), .06, Math.cos(i * 2.1) * (.5 + i * .14), .5, Math.sin(i * 2.1) * (.5 + i * .14), 1.5, .16, .8), 0, i, .1))), 3.1]],
    eggdrop: () => [['Toasted brioche', at(slice('#f3d79c', '#b9742c'), 0, 0, .25), 0], ['Ham', at(G([0, 1, 2].map(i => rot(rbox(2.5, .07, 2.4, .5, gloss(i % 2 ? '#e79a94' : '#d97f7c'), i * .06, i * .07, 0), .03, i * .12, .03 * (i - 1)))), 0, 0, .52), .55], ['Cheese', at(rot(rbox(2.62, .07, 2.62, .06, gloss('#f5a81c')), 0, .2, 0), 0, 0, .75), 1.15], ['Soft scrambled egg', G([[-.6, -.5], [.6, -.45], [-.55, .6], [.62, .62], [0, .1], [0, .95], [.95, .1], [-.95, .1]].map(([x, z]) => blob(.6, M('#f8cf45', { roughness: .32 }), .13, x, 1.08, z, 1.1, .52, 1.1, 5))), 1.8], ['Sweet mayo', G(drizzle(M('#fff3cf', { roughness: .25 }), 1.1, 1.42, .055, 6)), 2.5], ['Toasted brioche', at(slice('#f3d79c', '#b9742c'), 0, 0, 1.64), 3.1]],
    grilled: () => [['Buttered bread', at(slice('#d08c3a', '#9c5a20', 2.6, .4), 0, 0, .25), 0], ['Cheddar', at(rot(rbox(2.7, .1, 2.7, .1, gloss('#f39a14')), 0, .15, 0), 0, 0, .52), .8], ['Mozzarella', G(blob(1.36, M('#fce7a8', { roughness: .3 }), .035, 0, .66, 0, 1, .11, 1, 7), [0, 1, 2, 3, 4].map(i => cyl(.09, .03, .5, gloss('#fbd98c'), -1 + i * .48, .42, 1.3))), 1.6], ['Buttered bread', at(G(slice('#d08c3a', '#9c5a20', 2.6, .4), [-2, -1, 0, 1, 2].map(i => rot(rbox(.11, .02, 2.3 - Math.abs(i) * .1, .05, M('#7a4216'), i * .44, .2, 0), 0, .0, 0))), 0, 0, .94), 2.4]],
    nachos: () => [['Bowl', G(bowl()), -.3], ['Corn chips', G(many(new T.CylinderGeometry(.55, .55, .045, 3), M('#eab04a', { roughness: .7 }), 62, d => { const [x, z] = disc(1.5), q = Math.hypot(x, z); d.position.set(x, R(.45 + q * .42, Math.max(.95, heap(x, z))), z); d.rotation.set(R(-.5, .5), R(6), R(-.5, .5)) })), .6], ['Seasoned beef', G(cubes('#6b3a1e', 70, 1.1, (x, z) => heap(x, z) + .02, .17)), 1.5], ['Tomato and onion', G(cubes('#d5301f', 34, 1.3, (x, z) => heap(x, z) + .1, .16), cubes('#fbf4ea', 26, 1.3, (x, z) => heap(x, z) + .1, .1), cubes('#4c8a3a', 22, 1.3, (x, z) => heap(x, z) + .12, .09)), 2.2], ['Cheese sauce', G(drizzle(gloss('#f8b02c'), 1.4, (x, z) => heap(x, z) + .16, .085, 7)), 2.9]],
    fries: () => [['Bowl', G(bowl()), -.3], ['Potato fries', G(many(new T.BoxGeometry(.17, .17, 1.35), M('#edbb52', { roughness: .65 }), 90, d => { const [x, z] = disc(1.02), q = Math.hypot(x, z); d.position.set(x, R(.55 + q * .4, Math.max(.95, heap(x, z))), z); d.rotation.set(R(-.25, .25), R(6), 0) })), .7], ['Cheese sauce', G(drizzle(gloss('#f59f1e'), 1.4, (x, z) => heap(x, z) + .16, .1, 7)), 1.7], ['Bacon bits', G(cubes('#8e2f1c', 46, 1.2, (x, z) => heap(x, z) + .2, .13)), 2.4], ['Spring onion', G(many(new T.TorusGeometry(.06, .024, 6, 12), M('#4f9440'), 34, d => { const [x, z] = disc(1.2); d.position.set(x, heap(x, z) + .27, z); d.rotation.set(R(3), R(3), 0) })), 3]],
    pancakes: () => [['Plate', G(plate('#a9c4b8', 2.2)), -.4], ...[0, 1, 2].map(i => [i == 1 ? 'Fluffy pancakes' : '', at(G(cyl(1.4, 1.38, .22, M('#ecc583')), cyl(1.36, 1.4, .06, M('#b9722c'), 0, .13, 0), cyl(1.38, 1.3, .05, M('#b9722c'), 0, -.12, 0)), .05 * (i - 1), .04 * i, .3 + i * .33), .3 + i * .45]), ['Blueberry sauce', G(blob(1.32, gloss('#3a1236'), .05, .05, 1.17, .06, 1, .07, 1, 6), [0, 1, 2, 3].map(i => blob(.15, gloss('#3a1236'), .05, .04 + Math.cos(i * 1.6 + .5) * 1.37, .98 - i % 2 * .1, .05 + Math.sin(i * 1.6 + .5) * 1.37, 1, 2, 1))), 1.9], ['Blueberries', G(Array.from({ length: 10 }, (_, i) => mesh(new T.SphereGeometry(.17, 16, 12), M('#2f3a6b', { roughness: .45 }), Math.cos(i * 2.4) * .17 * Math.sqrt(i) * 1.1, 1.36 + (i < 3 ? .17 : 0), Math.sin(i * 2.4) * .17 * Math.sqrt(i) * 1.1))), 2.6]],
    icewaffle: () => [['Plate', G(plate('#b7cfd2', 2.25)), -.4], ['Crisp waffle', at(waffle(), 0, 0, .14), .5], ['Banana', G(Array.from({ length: 7 }, (_, i) => G(cyl(.27, .27, .13, M('#f5e3a4'), Math.cos(i * .9) * 1.08, .55, Math.sin(i * .9) * 1.08), cyl(.1, .1, .136, M('#dcc27a'), Math.cos(i * .9) * 1.08, .55, Math.sin(i * .9) * 1.08)))), 1.3], ['Vanilla ice cream', G(blob(.74, M('#fff3d6', { roughness: .5 }), .035, 0, 1.05, 0, 1, .92, 1, 8), rot(mesh(new T.TorusGeometry(.66, .13, 10, 40), M('#fff3d6'), 0, .66, 0), 1.571)), 2], ['Chocolate', G(drizzle(gloss('#3b1a0b'), .66, (x, z) => 1.08 + Math.sqrt(Math.max(0, .5 - x * x - z * z)) * .94, .05, 6)), 2.7]],
    chickwaffle: () => [['Plate', G(plate('#f1eadb', 2.25)), -.4], ['Crisp waffle', at(waffle(), 0, 0, .14), .6], ['Fried chicken', nug('#a9581e', 9, 1.1, .82, { s: .42 }), 1.7], ['Maple syrup', G(drizzle(gloss('#8a4310'), 1.1, (x, z) => 1.5 - (x * x + z * z) * .33, .05, 7)), 2.5]],
    friedchicken: () => meal('Fried chicken', G(drum('#b0601f', -.5, .1, 2.6), drum('#a4551a', .5, .15, .3)), 'Cucumber', cuke()),
    buffalo: () => meal('Buffalo chicken', nug('#96200c', 7, .85, .4, { g: .16, s: .38 }), 'Cucumber', cuke()),
    porkteri: () => meal('Pork teriyaki', G(strips('#4a1f0e', 6), sesame(40, .8, .56)), 'Cabbage', cabbage()),
    chickteri: () => meal('Chicken teriyaki', G(strips('#9a4c16', 6), sesame(40, .8, .56)), 'Cabbage', cabbage()),
    beef: () => meal('Garlic pepper beef', G(nug('#51301e', 9, .85, .36, { g: .28, s: .3 }), cubes('#e9c987', 24, .8, (x, z) => .82 - (x * x + z * z) * .4, .08), cubes('#161210', 40, .85, (x, z) => .82 - (x * x + z * z) * .4, .045)), 'Mushrooms', G([0, 1, 2, 3, 4].map(i => { const g = G(blob(.3, M('#a07a52'), .03, 0, .24, 0, 1, .55, 1), cyl(.1, .12, .3, M('#eadcc0'), 0, .1, 0)); return at(rot(g, .3, 0, i % 2 ? .4 : -.3), Math.cos(i * 1.3) * .4, Math.sin(i * 1.3) * .4, .12) }))),
  };
  const drinks = ['latte', 'icedcoffee', 'matcha', 'oreo', 'avocado', 'soda'];
  function build(id) {
    seed(id.length * 991 + id.charCodeAt(0) * 37);
    const isD = drinks.includes(id); let n = 0; const group = new T.Group();
    const parts = D[id]().map(([name, obj, off], i, all) => {
      if (isD && i) off = name ? 3 + n++ * .55 : 3 + (n - 1) * .55 + .4;
      if (isD && !i) off = 0;
      const box = new T.Box3().setFromObject(obj), c = box.getCenter(V(0, 0, 0));
      group.add(obj); return { name, obj, home: obj.position.clone(), off, c, hw: (box.max.x - box.min.x) / 2 };
    });
    let lo = 1e9, hi = -1e9, lo1 = 1e9, hi1 = -1e9;
    parts.forEach(p => { const b = new T.Box3().setFromObject(p.obj); lo = Math.min(lo, b.min.y); hi = Math.max(hi, b.max.y); lo1 = Math.min(lo1, b.min.y + p.off); hi1 = Math.max(hi1, b.max.y + p.off) });
    return { id, group, parts, drink: isD, lo, hi, lo1, hi1 };
  }
  function explode(m, t) { m.parts.forEach(p => p.obj.position.y = p.home.y + p.off * t); return m }

  /* studio: lights, reflections, renderer */
  function studio(canvas, o = {}) {
    const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: !!o.keep });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), env = new T.Scene(); env.background = new T.Color('#8f9a8c');
    const pan = (c, k, w, h, x, y, z) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); env.add(p) };
    pan('#fff6e2', 7, 6, 6, -6, 7, 4); pan('#ffe1b0', 4, 2, 8, 8, 2, 2); pan('#ffffff', 3, 8, 2, 0, 3, -8); pan('#23392d', 1, 20, 20, 0, -8, 0);
    const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
    const sun = new T.DirectionalLight('#fff0d4', 2.3); sun.position.set(-4, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 9, bottom: -5, near: .5, far: 26 }); scene.add(sun, sun.target);
    const cam = new T.PerspectiveCamera(26, 1, .1, 80);
    const size = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; if (r._w !== w || r._h !== h) { r._w = w; r._h = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() } };
    const floor = new T.Mesh(new T.CircleGeometry(7, 40), new T.ShadowMaterial({ opacity: .24, color: '#0d2219' })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    return { r, scene, cam, sun, size, floor };
  }
  return { build, explode, studio, drinks, ids: Object.keys(D), k: { T, V, R, seed, M, gloss, steel, glassM, iceM, mesh, G, cyl, lathe, rot, rbox, blob, many, tumbler, layer, ice, straw, at, GR } };
})();
