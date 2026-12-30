// Ezzie & Co. server: login, orders, supplies and stamp cards. Runs on Cloudflare Pages with a D1 database (binding DB).
// Secrets: PEPPER (mixes into every password hash) and SETUP (SHA-256 of the owner's recovery code).
// Passwords are stretched in the browser (PBKDF2), then hashed again here with PEPPER, so neither the page nor the database holds them.
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const mac = async (key, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0 };
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n * 2))).filter(b => b < 250).slice(0, n).map(b => 'ACDEFGHJKMNPQRTUVWXY34679'[b % 25]).join('').padEnd(n, 'K');
class Bad extends Error { constructor(msg, status = 400) { super(msg); this.status = status } }
const json = (o, status = 200, head = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...head } });
const manila = (o, d = new Date()) => d.toLocaleString('en-US', { timeZone: 'Asia/Manila', ...o }), today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
const text = (v, max, what) => { v = typeof v === 'string' ? v.trim() : ''; if (!v || v.length > max) throw new Bad('Check the ' + what + '.'); return v };
const num = (v, what, max = 1e7) => { if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > max) throw new Bad('Check the ' + what + '.'); return Math.round(v * 100) / 100 };
const two = n => Math.round(n * 100) / 100, isHex = (v, n) => typeof v === 'string' && v.length === n && /^[0-9a-f]+$/.test(v);

export default {
  async fetch(req, env) {
    const url = new URL(req.url); if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      if (req.method !== 'POST') throw new Bad('Not found.', 404);
      // only our own page can call this: the browser will not send this header from another site
      if (req.headers.get('x-ezzie') !== '1' || (req.headers.get('origin') && new URL(req.headers.get('origin')).host !== url.host)) throw new Bad('Not allowed.', 403);
      const raw = await req.text(); if (raw.length > 60000) throw new Bad('Too much data.', 413); let b; try { b = JSON.parse(raw || '{}') } catch { throw new Bad('Bad request.') } if (!b || typeof b !== 'object') throw new Bad('Bad request.');
      const f = API[url.pathname.slice(5)]; if (!Object.hasOwn(API, url.pathname.slice(5))) throw new Bad('Not found.', 404); const x = { env, db: env.DB, req, ip: req.headers.get('cf-connecting-ip') || 'local' }; x.user = await who(x); const r = await f(b, x); return r instanceof Response ? r : json(r);
    } catch (e) { if (e instanceof Bad) return json({ error: e.message }, e.status); console.error(e.stack || e); return json({ error: 'Something went wrong. Try again.' }, 500) }
  }
};

// ---------- login
async function who({ req, db }) { const m = /(?:^|; )__Host-ez=([0-9a-f]{64})/.exec(req.headers.get('cookie') || ''); if (!m) return null; const h = await sha(m[1]), u = await db.prepare('SELECT u.id, u.name, u.role, s.hash AS sid FROM sessions s JOIN users u ON u.id = s.user WHERE s.hash = ? AND s.expires > ? AND u.active = 1').bind(h, Date.now()).first(); return u || null }
const need = (x, role) => { if (!x.user) throw new Bad('Please log in.', 401); if (role === 'owner' && x.user.role !== 'owner') throw new Bad('Only the owner can do that.', 403) };
async function slow(db, k, max) { const t = await db.prepare('SELECT n, until FROM tries WHERE k = ?').bind(k).first(); if (t && t.until > Date.now() && t.n >= max) throw new Bad('Too many tries. Wait 15 minutes.', 429) }
const miss = (db, k) => db.prepare('INSERT INTO tries (k, n, until) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = ?2').bind(k, Date.now() + 9e5, Date.now()).run();
async function enter(x, u) { const t = hex(crypto.getRandomValues(new Uint8Array(32))), life = u.role === 'owner' ? 14 * 864e5 : 16 * 36e5; await x.db.batch([x.db.prepare('DELETE FROM sessions WHERE expires < ?').bind(Date.now()), x.db.prepare('INSERT INTO sessions (hash, user, expires) VALUES (?, ?, ?)').bind(await sha(t), u.id, Date.now() + life)]); return json({ user: { id: u.id, name: u.name, role: u.role } }, 200, { 'set-cookie': '__Host-ez=' + t + '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=' + life / 1000 }) }
const hashOf = (x, key) => mac(x.env.PEPPER, 'pw:' + key), creds = b => { if (!isHex(b.salt, 32) || !isHex(b.key, 64)) throw new Bad('Check the password.'); return b };

// ---------- shop rules (the same as need() and total() in site/shop.js)
function uses(lines, menu, sup) { const o = {}; for (const l of lines) for (const [k, n] of Object.entries(menu[l.id].rec)) { const a = l.lg && !sup[k]?.pcs ? n * 1.3 : n, kk = l.al && k === 'milk' ? 'almond' : k; if (sup[kk]) o[kk] = two((o[kk] || 0) + a * l.q) } return o }
const load = async db => { const [m, s] = await db.batch([db.prepare('SELECT * FROM menu'), db.prepare('SELECT * FROM supplies')]); const menu = {}, sup = {}; for (const r of m.results) menu[r.id] = { ...r, rec: JSON.parse(r.rec) }; for (const r of s.results) sup[r.id] = r; return { menu, sup } };
const bump = db => db.prepare("UPDATE meta SET v = CAST(v AS INTEGER) + 1 WHERE k = 'rev'"), REV = "(SELECT CAST(v AS INTEGER) FROM meta WHERE k = 'rev')";
const setMeta = (db, k, v) => db.prepare('INSERT INTO meta (k, v) VALUES (?1, ?2) ON CONFLICT (k) DO UPDATE SET v = ?2').bind(k, typeof v === 'string' ? v : JSON.stringify(v));
const meta = async db => { const o = {}; for (const r of (await db.prepare('SELECT k, v FROM meta').all()).results) o[r.k] = r.v; return o }, parse = (s, d) => { try { return s ? JSON.parse(s) : d } catch { return d } };

async function state(x, since, epoch) {
  const { db, user } = x, m = await meta(db), rev = +m.rev || 0, all = m.epoch !== epoch || !since; if (!all && rev === since) return { rev, epoch: m.epoch, same: 1 };
  const own = user.role === 'owner', { menu, sup } = await load(db), from = new Date(Date.now() - 31 * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
  const cols = 'n, day, h, at, type, pay, items, tot, off, done, void' + (own ? ', cost, cash, who' : ''), q = own ? db.prepare('SELECT ' + cols + ' FROM orders WHERE rev > ? AND day >= ? ORDER BY n').bind(all ? 0 : since, from) : db.prepare('SELECT ' + cols + ' FROM orders WHERE rev > ? AND day >= ? AND (done = 0 OR ? = 0) ORDER BY n').bind(all ? 0 : since, from, all ? 1 : 0);
  const out = { rev, epoch: m.epoch, all, demo: m.demo === '1', next: 1 + ((await db.prepare("SELECT seq FROM sqlite_sequence WHERE name = 'orders'").first())?.seq || 0), price: {}, off: {}, rec: {}, sup: {}, promos: parse(m.promos, []), orders: (await q.all()).results.map(o => ({ ...o, items: JSON.parse(o.items) })) };
  for (const r of Object.values(menu)) { out.price[r.id] = r.price; if (r.off) out.off[r.id] = true; out.rec[r.id] = r.rec } for (const r of Object.values(sup)) out.sup[r.id] = own ? { have: r.have, low: r.low, cost: r.cost, full: r.full } : { have: r.have, low: r.low, cost: 0, full: r.full };
  const on = await db.prepare('SELECT 1 AS y FROM shifts WHERE user = ? AND b IS NULL').bind(user.id).first(); out.onShift = !!on;
  if (own) { const [log, spend, team, shifts] = await db.batch([db.prepare('SELECT * FROM supply_log ORDER BY t DESC LIMIT 30'), db.prepare('SELECT * FROM spend WHERE day >= ? ORDER BY t DESC').bind(from), db.prepare('SELECT id, name, role FROM users WHERE active = 1 ORDER BY role DESC, name'), db.prepare('SELECT user, day, a, b FROM shifts WHERE day >= ?').bind(from)]); Object.assign(out, { log: log.results, spend: spend.results.map(s => ({ ...s, cash: !!s.cash })), team: team.results, shifts: shifts.results.map(s => ({ who: s.user, day: s.day, in: s.a, out: s.b })), drawer: parse(m.drawer, {}), done: parse(m.done, {}) }) }
  return out;
}

const API = {
  async hello(b, x) { const o = await x.db.prepare("SELECT 1 AS y FROM users WHERE role = 'owner' LIMIT 1").first(); return { ok: 1, setup: !o, user: x.user && { id: x.user.id, name: x.user.name, role: x.user.role } } },
  // what customers may see: prices, what is sold out, promos. Never counts, costs or sales
  async menu(b, x) { const { menu, sup } = await load(x.db), m = await meta(x.db), price = {}, gone = []; for (const r of Object.values(menu)) { price[r.id] = r.price; const u = uses([{ id: r.id, q: 1 }], menu, sup); if (r.off || Object.keys(u).some(k => sup[k].have + 1e-6 < u[k])) gone.push(r.id) } return { price, gone, promos: parse(m.promos, null) } },
  async salt(b, x) { const n = text(b.name, 40, 'name'), u = await x.db.prepare('SELECT salt FROM users WHERE name = ? AND active = 1').bind(n).first(); return { salt: u ? u.salt : (await mac(x.env.PEPPER, 'salt:' + n.toLowerCase())).slice(0, 32) } },
  async login(b, x) {
    const n = text(b.name, 40, 'name'), a = 'in:' + n.toLowerCase() + ':' + x.ip, c = 'in:' + n.toLowerCase(); if (!isHex(b.key, 64)) throw new Bad('Check the password.'); await slow(x.db, a, 6); await slow(x.db, c, 40);
    const u = await x.db.prepare('SELECT * FROM users WHERE name = ? AND active = 1').bind(n).first(), h = await hashOf(x, b.key); if (!u || !same(u.hash, h)) { await miss(x.db, a); await miss(x.db, c); throw new Bad('That name or password is not right.', 401) } await x.db.prepare('DELETE FROM tries WHERE k IN (?, ?)').bind(a, c).run(); return enter(x, u) },
  async logout(b, x) { if (x.user) await x.db.prepare('DELETE FROM sessions WHERE hash = ?').bind(x.user.sid).run(); return json({ ok: 1 }, 200, { 'set-cookie': '__Host-ez=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0' }) },
  // the recovery code makes the first owner account, and later resets a forgotten owner password
  async setup(b, x) {
    const k = 'setup:' + x.ip; await slow(x.db, k, 6); await slow(x.db, 'setup', 60); if (typeof b.code !== 'string' || !same(await sha(b.code.toUpperCase().replace(/[^A-Z0-9]/g, '')), x.env.SETUP)) { await miss(x.db, k); await miss(x.db, 'setup'); throw new Bad('That recovery code is not right.', 401) }
    creds(b); const n = text(b.name, 40, 'name'), db = x.db, h = await hashOf(x, b.key), o = await db.prepare("SELECT id FROM users WHERE role = 'owner' LIMIT 1").first(), taken = await db.prepare('SELECT id FROM users WHERE name = ?').bind(n).first(); if (taken && taken.id !== o?.id) throw new Bad('That name is already used.');
    if (o) { await db.batch([db.prepare('UPDATE users SET name = ?, salt = ?, hash = ?, active = 1 WHERE id = ?').bind(n, b.salt, h, o.id), db.prepare('DELETE FROM sessions WHERE user = ?').bind(o.id)]); return enter(x, { id: o.id, name: n, role: 'owner' }) }
    const s = b.seed || {}, q = [setMeta(db, 'rev', '1'), setMeta(db, 'epoch', rnd(8)), setMeta(db, 'demo', '1'), setMeta(db, 'promos', [])]; if (!Array.isArray(s.menu) || !s.menu.length || s.menu.length > 100 || typeof s.sup !== 'object') throw new Bad('Reload the page and try again.');
    for (const m of s.menu) { const rec = {}; for (const [i, v] of Object.entries(m.rec || {})) if (s.sup[i]) rec[i] = num(v, 'recipe'); q.push(db.prepare('INSERT OR REPLACE INTO menu (id, cat, price, rec) VALUES (?, ?, ?, ?)').bind(text(m.id, 30, 'menu'), num(m.cat, 'menu', 9), num(m.price, 'price'), JSON.stringify(rec))) }
    for (const [i, v] of Object.entries(s.sup).slice(0, 200)) q.push(db.prepare('INSERT OR REPLACE INTO supplies (id, pcs, have, low, cost, full) VALUES (?, ?, ?, ?, ?, ?)').bind(text(i, 30, 'supplies'), v.pcs ? 1 : 0, num(v.have, 'supplies'), num(v.low, 'supplies'), num(v.cost, 'supplies'), num(v.full, 'supplies')));
    q.push(db.prepare("INSERT INTO users (id, name, role, salt, hash) VALUES (1, ?, 'owner', ?, ?)").bind(n, b.salt, h)); await db.batch(q); return enter(x, { id: 1, name: n, role: 'owner' }) },
  async sync(b, x) { need(x); return state(x, +b.rev || 0, b.epoch) },

  // ---------- customers' stamp cards. The card id is a long random number kept on the customer's phone
  async card(b, x) { if (!isHex(b.card, 32)) throw new Bad('Bad card.'); const c = await x.db.prepare('SELECT stamps, reward FROM cards WHERE id = ?').bind(b.card).first(); return c || { stamps: 0, reward: '' } },
  async stamp(b, x) {
    if (!isHex(b.card, 32)) throw new Bad('Bad card.'); const db = x.db, k = 'st:' + x.ip, code = text(b.code, 12, 'code').toUpperCase(); await slow(db, k, 12);
    const o = await db.prepare('SELECT o.n, c.code AS used FROM orders o LEFT JOIN claimed c ON c.code = o.code WHERE o.code = ? AND o.void = 0').bind(code).first(); if (!o) { await miss(db, k); throw new Bad("That code isn't right. Check it on the cashier's screen.") } if (o.used) throw new Bad('That code was already used. Each order gives one stamp.');
    const c = await db.prepare('SELECT stamps FROM cards WHERE id = ?').bind(b.card).first(); if (c && c.stamps >= 8) throw new Bad('Your card is full. Use your free drink first.');
    try { await db.batch([db.prepare('INSERT INTO claimed (code, card, t) VALUES (?, ?, ?)').bind(code, b.card, Date.now()), db.prepare('INSERT INTO cards (id, stamps, t) VALUES (?1, 1, ?2) ON CONFLICT (id) DO UPDATE SET stamps = stamps + 1, t = ?2').bind(b.card, Date.now()), db.prepare("UPDATE cards SET reward = ? WHERE id = ? AND stamps = 8 AND reward = ''").bind('FREE-' + rnd(6), b.card)]) } catch { throw new Bad('That code was already used. Each order gives one stamp.') }
    return db.prepare('SELECT stamps, reward FROM cards WHERE id = ?').bind(b.card).first() },

  // ---------- cashier
  async order(b, x) {
    need(x); const db = x.db, uid = text(b.uid, 40, 'order'), old = await db.prepare('SELECT n, code, tot FROM orders WHERE uid = ?').bind(uid).first(); if (old) return { ...old, change: 0, state: await state(x, +b.rev || 0, b.epoch) }; // sent twice after a bad connection: same order
    const { menu, sup } = await load(db); if (!Array.isArray(b.items) || !b.items.length || b.items.length > 60) throw new Bad('Add an item first.');
    const items = b.items.map(l => { const m = l && Object.hasOwn(menu, l.id) ? menu[l.id] : null; if (!m || !Number.isInteger(l.q) || l.q < 1 || l.q > 200) throw new Bad('Check the order.'); if (m.off) throw new Bad('SOLD:' + m.id); return { id: m.id, q: l.q, ...(l.lg && m.cat === 0 ? { lg: true } : {}), ...(l.al && m.cat === 0 ? { al: true } : {}) } });
    const one = l => menu[l.id].price + (l.lg ? 20 : 0) + (l.al ? 25 : 0), sub = items.reduce((a, l) => a + one(l) * l.q, 0), used = uses(items, menu, sup), q = []; let off = 0;
    if (b.disc === 'sc') off = sub * .2; if (b.disc === 'rw') { const code = text(b.reward, 14, 'reward code').toUpperCase(), c = await db.prepare('SELECT id FROM cards WHERE reward = ?').bind(code).first(), dr = items.filter(l => menu[l.id].cat === 0).map(one); if (!c) throw new Bad('That reward code is not right or was already used.'); if (!dr.length) throw new Bad('Add a drink to use the reward.'); off = Math.max(...dr); q.push(db.prepare('INSERT INTO redeemed (code, t) VALUES (?, ?)').bind(code, Date.now()), db.prepare("UPDATE cards SET stamps = 0, reward = '' WHERE id = ? AND reward = ?").bind(c.id, code)) }
    off = two(off); const tot = two(sub - off), pay = b.pay === 'GCash' ? 'GCash' : 'Cash', cash = pay === 'Cash' ? num(b.cash || 0, 'cash') : null; if (pay === 'Cash' && cash + .001 < tot) throw new Bad('The cash is not enough.');
    const short = Object.keys(used).find(k => sup[k].have + .001 < used[k]); if (short) throw new Bad('SHORT:' + short); const cost = two(Object.entries(used).reduce((a, [k, n]) => a + n * sup[k].cost, 0)), code = 'EZ-' + rnd(6), type = ['Dine-in', 'Takeout', 'Delivery'].includes(b.type) ? b.type : 'Dine-in';
    q.unshift(bump(db)); for (const [k, n] of Object.entries(used)) q.push(db.prepare('UPDATE supplies SET have = ROUND(have - ?, 2) WHERE id = ?').bind(n, k));
    q.push(db.prepare('INSERT INTO orders (uid, rev, t, day, h, at, type, pay, items, off, tot, cash, cost, used, code, who) VALUES (?, ' + REV + ', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(uid, Date.now(), today(), +manila({ hour: 'numeric', hourCycle: 'h23' }), manila({ hour: 'numeric', minute: '2-digit' }), type, pay, JSON.stringify(items), off, tot, cash, cost, JSON.stringify(used), code, x.user.name));
    try { await db.batch(q) } catch (e) { const m = String(e); if (/orders\.uid/.test(m)) return API.order(b, x); if (/redeemed/.test(m)) throw new Bad('That reward code was already used.'); if (/CHECK/.test(m)) throw new Bad('Someone just used the last of a supply. Check the order.', 409); throw e }
    const o = await db.prepare('SELECT n FROM orders WHERE uid = ?').bind(uid).first(); return { n: o.n, code, tot, change: pay === 'Cash' ? two(cash - tot) : 0, state: await state(x, +b.rev || 0, b.epoch) } },
  async do(b, x) {
    need(x); const f = Object.hasOwn(OPS, b.op) ? OPS[b.op] : null; if (!f) throw new Bad('Not found.', 404); if (!f.staff) need(x, 'owner'); const q = await f.run(b, x, x.db); if (q && q.length) await x.db.batch([bump(x.db), ...q]); return state(x, +b.rev || 0, b.epoch) }
};
const has = async (db, table, id) => { const r = await db.prepare('SELECT * FROM ' + table + ' WHERE id = ?').bind(String(id)).first(); if (!r) throw new Bad('That does not exist.'); return r };
const OPS = {
  ready: { staff: 1, run: async (b, x, db) => [db.prepare('UPDATE orders SET done = 1, rev = ' + REV + ' WHERE n = ?').bind(num(b.n, 'order'))] },
  clock: { staff: 1, run: async (b, x, db) => { const id = x.user.role === 'owner' && b.id ? num(b.id, 'person') : x.user.id; await has(db, 'users', id); const s = await db.prepare('SELECT id FROM shifts WHERE user = ? AND b IS NULL').bind(id).first(); return [s ? db.prepare('UPDATE shifts SET b = ? WHERE id = ?').bind(Date.now(), s.id) : db.prepare('INSERT INTO shifts (user, day, a) VALUES (?, ?, ?)').bind(id, today(), Date.now())] } },
  price: { run: async (b, x, db) => { await has(db, 'menu', b.id); return [db.prepare('UPDATE menu SET price = ? WHERE id = ?').bind(num(b.n, 'price'), b.id)] } },
  off: { run: async (b, x, db) => { await has(db, 'menu', b.id); return [db.prepare('UPDATE menu SET off = ? WHERE id = ?').bind(b.on ? 1 : 0, b.id)] } },
  recipe: { run: async (b, x, db) => { const m = await has(db, 'menu', b.id), r = JSON.parse(m.rec); await has(db, 'supplies', b.sup); if (b.n === null) delete r[b.sup]; else r[b.sup] = num(b.n, 'recipe'); return [db.prepare('UPDATE menu SET rec = ? WHERE id = ?').bind(JSON.stringify(r), b.id)] } },
  supply: { run: async (b, x, db) => { const s = await has(db, 'supplies', b.id), n = num(b.n, 'amount'), k = b.kind; if (!['add', 'waste', 'count'].includes(k)) throw new Bad('Check the change.'); const sql = k === 'add' ? 'UPDATE supplies SET have = ROUND(have + ?1, 2), full = MAX(have + ?1, low * 3) WHERE id = ?2' : k === 'waste' ? 'UPDATE supplies SET have = MAX(0, ROUND(have - ?1, 2)) WHERE id = ?2' : 'UPDATE supplies SET have = ?1 WHERE id = ?2'; return [db.prepare(sql).bind(n, b.id), db.prepare('INSERT INTO supply_log (t, day, id, kind, n, who) VALUES (?, ?, ?, ?, ?, ?)').bind(Date.now(), today(), b.id, k, k === 'waste' ? Math.min(n, s.have) : n, x.user.name)] } },
  low: { run: async (b, x, db) => { await has(db, 'supplies', b.id); return [db.prepare('UPDATE supplies SET low = ? WHERE id = ?').bind(num(b.n, 'amount'), b.id)] } },
  cost: { run: async (b, x, db) => { await has(db, 'supplies', b.id); return [db.prepare('UPDATE supplies SET cost = ? WHERE id = ?').bind(num(b.n, 'cost'), b.id)] } },
  spend: { run: async (b, x, db) => [db.prepare('INSERT INTO spend (t, day, what, n, cash) VALUES (?, ?, ?, ?, ?)').bind(Date.now(), today(), text(b.what, 40, 'reason'), num(b.n, 'amount'), b.cash ? 1 : 0)] },
  unspend: { run: async (b, x, db) => [db.prepare('DELETE FROM spend WHERE t = ?').bind(num(b.t, 'expense', 1e15))] },
  drawer: { run: async (b, x, db) => { const d = parse((await meta(db)).drawer, {}), t = d[today()] ||= {}; if (!['open', 'count'].includes(b.k)) throw new Bad('Check the drawer.'); if (b.n === null) delete t[b.k]; else t[b.k] = num(b.n, 'cash'); return [setMeta(db, 'drawer', Object.fromEntries(Object.entries(d).sort().slice(-60)))] } },
  check: { run: async (b, x, db) => { const l = new Set(parse((await meta(db)).done, {})[today()] || []); b.on ? l.add(num(b.i, 'list', 50)) : l.delete(b.i); return [setMeta(db, 'done', { [today()]: [...l] })] } },
  promo: { run: async (b, x, db) => [setMeta(db, 'promos', [{ t: text(b.t, 40, 'title'), b: text(b.b, 120, 'message') }, ...parse((await meta(db)).promos, [])].slice(0, 20))] },
  void: { run: async (b, x, db) => { const n = num(b.n, 'order'), o = await db.prepare('SELECT used, void FROM orders WHERE n = ?').bind(n).first(); if (!o || o.void) throw new Bad('That order is already cancelled.'); return [db.prepare('INSERT INTO voids (n) VALUES (?)').bind(n), db.prepare('UPDATE orders SET void = 1, done = 1, rev = ' + REV + ' WHERE n = ?').bind(n), ...Object.entries(JSON.parse(o.used)).map(([k, v]) => db.prepare('UPDATE supplies SET have = ROUND(have + ?, 2) WHERE id = ?').bind(v, k))] } },
  hire: { run: async (b, x, db) => { creds(b); const n = text(b.name, 30, 'name'), h = await hashOf(x, b.key), u = await db.prepare('SELECT id, role, active FROM users WHERE name = ?').bind(n).first(); if (u && (u.active || u.role === 'owner')) throw new Bad('That name is already used.'); return [u ? db.prepare('UPDATE users SET salt = ?, hash = ?, active = 1 WHERE id = ?').bind(b.salt, h, u.id) : db.prepare("INSERT INTO users (name, role, salt, hash) VALUES (?, 'cashier', ?, ?)").bind(n, b.salt, h)] } },
  pass: { run: async (b, x, db) => { creds(b); const u = await has(db, 'users', b.id), h = await hashOf(x, b.key); return [db.prepare('UPDATE users SET salt = ?, hash = ? WHERE id = ?').bind(b.salt, h, u.id), db.prepare('DELETE FROM sessions WHERE user = ? AND hash != ?').bind(u.id, x.user.sid)] } },
  fire: { run: async (b, x, db) => { const u = await has(db, 'users', b.id); if (u.role === 'owner') throw new Bad('The owner account stays.'); return [db.prepare('UPDATE users SET active = 0 WHERE id = ?').bind(u.id), db.prepare('DELETE FROM sessions WHERE user = ?').bind(u.id), db.prepare('UPDATE shifts SET b = ? WHERE user = ? AND b IS NULL').bind(Date.now(), u.id)] } },
  wipe: { run: async (b, x, db) => { if ((await meta(db)).demo !== '1') throw new Bad('The samples are already cleared.'); return [...['orders', 'voids', 'claimed', 'redeemed', 'cards', 'supply_log', 'spend', 'shifts'].map(t => db.prepare('DELETE FROM ' + t)), db.prepare("DELETE FROM sqlite_sequence WHERE name = 'orders'"), db.prepare('UPDATE supplies SET have = 0'), setMeta(db, 'demo', '0'), setMeta(db, 'epoch', rnd(8)), setMeta(db, 'drawer', {}), setMeta(db, 'done', {}), setMeta(db, 'promos', [])] } }
};
