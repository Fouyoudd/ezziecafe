/* Data, stamps, cashier, kitchen and owner screens. State lives in this browser only. */
{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), peso = n => '₱' + (Math.round(n * 100) / 100).toLocaleString('en-PH');
const CATS = ['Drinks', 'Snacks', 'Sweets', 'Rice meals'];
/* id, name, category, price, ingredients. Prices are samples, except avocado. */
const MENU = [
  ['latte', 'Spanish Latte', 0, 120, 'espresso, fresh or almond milk, condensed milk'], ['icedcoffee', 'Iced Coffee', 0, 95, 'brewed coffee, milk, ice'], ['matcha', 'Matcha Series', 0, 135, 'matcha, fresh milk, strawberry'], ['oreo', 'Iced Oreo Nutella', 0, 145, 'nutella, cookies and cream, whipped cream'], ['avocado', 'Avocado Shake', 0, 115, 'fresh avocado, milk, crushed ice'], ['soda', 'Strawberry Soda', 0, 85, 'strawberry syrup, fresh strawberries, soda water, lemon'],
  ['pizza', 'Fresh Pizza', 1, 249, 'dough, tomato sauce, mozzarella, pepperoni, basil'], ['eggdrop', 'Eggdrop Sandwich', 1, 119, 'brioche, scrambled egg, ham, cheese'], ['grilled', 'Grilled Cheese', 1, 99, 'buttered bread, cheddar, mozzarella'], ['nachos', 'Overload Nachos', 1, 159, 'corn chips, beef, tomato, onion, cheese sauce'], ['fries', 'Cheesy Overload Fries', 1, 129, 'potato fries, cheese sauce, bacon bits'],
  ['pancakes', 'Pancakes', 2, 109, 'pancakes, blueberry sauce, blueberries'], ['icewaffle', 'Ice Cream Waffle', 2, 129, 'waffle, vanilla ice cream, banana, chocolate'], ['chickwaffle', 'Chicken Waffle', 2, 159, 'waffle, fried chicken, maple syrup'],
  ['friedchicken', 'Fried Chicken', 3, 149, 'fried chicken, steamed rice, cucumber'], ['buffalo', 'Buffalo Chicken', 3, 159, 'buffalo chicken, steamed rice, cucumber'], ['porkteri', 'Pork Teriyaki', 3, 159, 'pork, teriyaki sauce, rice, cabbage'], ['chickteri', 'Chicken Teriyaki', 3, 155, 'chicken, teriyaki sauce, rice, cabbage'], ['beef', 'Garlic Pepper Beef', 3, 179, 'beef, garlic, black pepper, mushrooms, rice'],
].map(([id, name, cat, price, ing]) => ({ id, name, cat, price, ing }));
const by = Object.fromEntries(MENU.map(m => [m.id, m]));
const SEED = [[10, 'latte', 3], [10, 'pancakes', 2], [11, 'eggdrop', 3], [11, 'icedcoffee', 2], [12, 'friedchicken', 4], [12, 'beef', 2], [12, 'soda', 3], [13, 'porkteri', 3], [13, 'latte', 2], [14, 'matcha', 3], [15, 'fries', 2], [15, 'latte', 3], [15, 'oreo', 2], [16, 'pizza', 2], [16, 'avocado', 3]], SEEDN = 17;
/* sample stock: servings left. full is the last amount set by the owner, so the bars have something to compare with */
const STOCK = { latte: 24, icedcoffee: 30, matcha: 18, oreo: 12, avocado: 9, soda: 20, pizza: 8, eggdrop: 14, grilled: 16, nachos: 10, fries: 22, pancakes: 12, icewaffle: 9, chickwaffle: 7, friedchicken: 20, buffalo: 14, porkteri: 12, chickteri: 13, beef: 4 }, LOW = 5;
const fresh = () => ({ stock: { ...STOCK }, full: { ...STOCK, beef: 15 },  v: 1, price: {}, off: {}, cart: [], type: 'Dine-in', disc: '', rcode: '', pay: 'Cash', cash: '', orders: [], n: 18, codes: {}, stamps: 5, reward: '', alerts: false, promos: [{ t: 'Avocado shake is back', b: 'Fresh avocados today, ₱115 while they last.' }], pt: 'Rainy day matcha', pb: 'Any matcha drink with free oat cookies until 6 PM.', kit: 0 });
let S = fresh(), cat = -1, pcat = -1;
const KEY = 'ezzie-preview-1', save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { } };
const price = id => S.price[id] ?? by[id].price, left = id => S.stock[id] ?? 0, gone = id => !!S.off[id] || left(id) < 1, inCart = id => S.cart.reduce((n, l) => n + (l.id === id ? l.q : 0), 0), img = (id, a = '') => `<img src="img/${id}.webp" alt="${a}" loading="lazy">`;
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ACDEFGHJKMNPQRTUVWXY34679'[b % 25]).join('');

/* customer */
function cards() {
  const q = $('q').value.trim().toLowerCase(), l = MENU.filter(m => (cat < 0 || m.cat === cat) && (m.name + m.ing + CATS[m.cat]).toLowerCase().includes(q));
  $('cards').innerHTML = l.map(m => `<button class="card ${gone(m.id) ? 'off' : ''}" data-see="${m.id}"><div>${img(m.id)}</div><span><b>${m.name}</b><i>${gone(m.id) ? 'Sold out' : peso(price(m.id))}</i><small>${m.ing[0].toUpperCase() + m.ing.slice(1)}</small></span></button>`).join('') || '<p>Nothing matches that. Try "chicken" or "milk".</p>';
}
const chips = (el, cur, k) => $(el).innerHTML = ['All', ...CATS].map((c, i) => `<button class="chip" data-${k}="${i - 1}" aria-pressed="${cur === i - 1}">${c}</button>`).join('');
const cup = '<svg viewBox="0 0 24 24" fill="none" stroke="#f6efdd" stroke-width="2" stroke-linecap="round"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 5V3M13 5V3"/></svg>';
function pass() {
  $('cnt').textContent = `${S.stamps} of 8 stamps`;
  $('dots').innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="${i < S.stamps ? 'y' : ''}">${i < S.stamps ? cup : i === 7 ? 'Free' : i + 1}</i>`).join('');
  $('rew').innerHTML = S.reward ? `<b>Your free drink is ready.</b> Show this code to the cashier: <b style="font-size:22px;display:block">${S.reward}</b>` : `${8 - S.stamps} more ${S.stamps === 7 ? 'stamp' : 'stamps'} until your free drink. <span class="note">Sample card.</span>`;
}
function stamp(c) {
  c = c.trim().toUpperCase(); let m;
  if (S.codes[c] === undefined) m = "That code isn't right. Check it on the cashier's screen.";
  else if (S.codes[c]) m = 'That code was already used. Each order gives one stamp.';
  else if (S.stamps >= 8) m = 'Your card is full. Use your free drink first.';
  else { S.codes[c] = 1; S.stamps++; m = 'Stamp added. Thank you!'; if (S.stamps === 8) { S.reward = 'FREE-' + rnd(4); m = 'Card full! Your next drink is free.' } $('code').value = '' }
  $('smsg').textContent = m; save(); pass();
}
function alerts() {
  $('bell').textContent = S.alerts ? 'Alerts are on' : 'Turn on alerts'; $('bell').className = 'btn' + (S.alerts ? ' alt' : '');
  $('pushes').innerHTML = S.alerts ? S.promos.slice(0, 3).map(p => `<div class="push"><b>${esc(p.t)}</b>${esc(p.b)}</div>`).join('') : '<div class="push">Turn on alerts to see what a promo looks like here.</div>';
}
function how(i) {
  $('ph-i').setAttribute('aria-pressed', i); $('ph-a').setAttribute('aria-pressed', !i);
  $('how').innerHTML = i ? '<ol><li>Open this site in Safari and tap Share.</li><li>Choose Add to Home Screen, then Add.</li><li>Open Ezzie from your Home Screen and turn on alerts.</li></ol><p class="note">Needs iOS 16.4 or newer.</p>' : '<ol><li>Open this site in Chrome.</li><li>Tap Turn on alerts.</li><li>Tap Allow when your phone asks.</li></ol><p class="note">You can also install it from the Chrome menu.</p>';
}
function clock() {
  const o = { timeZone: 'Asia/Manila' }, d = new Date(), f = x => d.toLocaleString('en-US', { ...o, ...x }), h = +f({ hour: 'numeric', hourCycle: 'h23' }), w = f({ weekday: 'long' });
  $('clk').textContent = f({ hour: 'numeric', minute: '2-digit' }).replace(/ .M/, ''); $('dat').textContent = f({ weekday: 'long', month: 'long', day: 'numeric' });
  $('open').textContent = w === 'Tuesday' ? 'Closed today. Back tomorrow at 10:00 AM.' : h >= 10 && h < 20 ? 'Open now until 8:00 PM.' : h < 10 ? 'Opens today at 10:00 AM.' : w === 'Monday' ? 'Closed now. Open again Wednesday at 10:00 AM.' : 'Closed now. Opens tomorrow at 10:00 AM.';
}

/* cashier */
const lineP = l => price(l.id) + (l.lg ? 20 : 0) + (l.al ? 25 : 0);
function totals() {
  const sub = S.cart.reduce((a, l) => a + lineP(l) * l.q, 0), dr = S.cart.filter(l => by[l.id].cat === 0).map(lineP);
  const ok = S.reward && S.rcode.trim().toUpperCase() === S.reward, off = S.disc === 'sc' ? sub * .2 : S.disc === 'rw' && ok && dr.length ? Math.max(...dr) : 0;
  return { sub, off, tot: sub - off, bad: S.disc === 'rw' && !off, why: !ok ? "Enter the customer's reward code" : 'Add a drink to use the reward' };
}
function keys() { chips('pcats', pcat, 'pcat'); $('keys').innerHTML = MENU.filter(m => pcat < 0 || m.cat === pcat).map(m => `<button class="key" data-add="${m.id}" ${gone(m.id) ? 'disabled' : ''}>${img(m.id)}${m.name}<small>${gone(m.id) ? 'Sold out' : peso(price(m.id))}</small>${!gone(m.id) && left(m.id) <= LOW ? `<small class="lowk">${left(m.id)} left</small>` : ''}</button>`).join('') }
function ticket() {
  const t = totals(), opt = (v, l, c) => `<option value="${v}" ${c === v ? 'selected' : ''}>${l}</option>`;
  $('tick').innerHTML = `<div class="sum"><h3>Order ${S.n}</h3>${S.cart.length ? '<button class="chip" data-clear="1">Clear</button>' : ''}</div>` +
    (S.cart.length ? S.cart.map((l, i) => `<div class="ln"><b>${by[l.id].name}</b><div class="row"><button class="qt" data-q="${i},-1" aria-label="One less ${by[l.id].name}">−</button><b style="width:30px;text-align:center">${l.q}</b><button class="qt" data-q="${i},1" aria-label="One more ${by[l.id].name}">+</button></div><b>${peso(lineP(l) * l.q)}</b>${by[l.id].cat === 0 ? `<div class="row o"><button class="chip" data-o="${i},lg" aria-pressed="${!!l.lg}">Large +₱20</button><button class="chip" data-o="${i},al" aria-pressed="${!!l.al}">Almond milk +₱25</button></div>` : ''}</div>`).join('') : '<p style="padding:26px 0">Tap an item to start the order.</p>') +
    `<div class="two"><select id="ty" aria-label="Order type">${['Dine-in', 'Takeout', 'Delivery'].map(x => opt(x, x, S.type)).join('')}</select><select id="di" aria-label="Discount">${opt('', 'No discount', S.disc)}${opt('sc', 'Senior or PWD 20%', S.disc)}${opt('rw', 'Free drink reward', S.disc)}</select></div>` +
    (S.disc === 'rw' ? `<input id="rc" placeholder="Reward code" aria-label="Reward code" value="${esc(S.rcode)}">` : '') +
    `<div class="sum"><span>Subtotal</span><span>${peso(t.sub)}</span></div><div class="sum" id="offl"></div><div class="sum t"><span>Total</span><span id="tot"></span></div>
    <div class="two"><button class="chip" data-pay="Cash" aria-pressed="${S.pay === 'Cash'}">Cash</button><button class="chip" data-pay="GCash" aria-pressed="${S.pay === 'GCash'}">GCash</button></div>` +
    (S.pay === 'Cash' ? `<input id="ca" inputmode="decimal" placeholder="Cash received" aria-label="Cash received" value="${esc(S.cash)}"><div class="row" style="gap:6px;margin-top:8px"><button class="bill" data-bill="x">Exact</button>${[200, 500, 1000].map(b => `<button class="bill" data-bill="${b}">₱${b}</button>`).join('')}</div>` : '') +
    `<div class="sum" id="chg" style="font-weight:700;font-size:20px;margin-top:8px"></div><button class="btn hold" id="charge" data-holding="Keep holding" data-success="Order placed!">Hold to place order</button>`;
  calc();
}
function calc() {
  const t = totals(), c = parseFloat(S.cash) || 0, short = S.pay === 'Cash' && c < t.tot;
  $('offl').innerHTML = S.disc ? `<span>${t.bad ? t.why : 'Discount'}</span><span>${t.bad ? '' : '−' + peso(t.off)}</span>` : ''; $('tot').textContent = peso(t.tot);
  $('chg').innerHTML = S.pay === 'Cash' && S.cart.length ? (c ? short ? `<span>Still needed</span><span>${peso(t.tot - c)}</span>` : `<span>Change</span><span>${peso(c - t.tot)}</span>` : '') : '';
  $('go').hidden = !S.cart.length; $('go').innerHTML = `<span>View order (${S.cart.reduce((a, l) => a + l.q, 0)})</span><span>${peso(t.tot)}</span>`; $('charge').disabled = !S.cart.length || short || t.bad;
}
let last = '';
function charge() {
  const t = totals(), c = parseFloat(S.cash) || 0, code = 'EZ-' + rnd(5);
  S.orders.push({ n: S.n, h: new Date().getHours(), at: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), type: S.type, items: S.cart, tot: t.tot, done: 0 });
  if (S.disc === 'rw') { S.reward = ''; S.stamps = 0 }
  S.cart.forEach(l => S.stock[l.id] = Math.max(0, left(l.id) - l.q));
  S.codes[code] = 0; last = code;
  $('dt').textContent = S.pay === 'Cash' ? 'Change: ' + peso(c - t.tot) : 'Paid with GCash'; $('dp').textContent = `Order ${S.n} is in the kitchen. Ask the customer to scan for a stamp.`;
  try { const q = qrcode(0, 'M'); q.addData(code); q.make(); $('qr').innerHTML = q.createSvgTag({ scalable: true, margin: 0 }) } catch { $('qr').textContent = code }
  $('dc').textContent = code; Object.assign(S, { n: S.n + 1, cart: [], disc: '', rcode: '', cash: '', pay: 'Cash', type: 'Dine-in' }); save(); ticket(); keys(); $('dlg').showModal();
}
/* the order never goes over what is left */
function nope(id) { ticket(); const p = document.createElement('p'); p.id = 'stk'; p.setAttribute('role', 'status'); p.textContent = `Only ${left(id)} ${by[id].name} left in stock.`; $('tick').querySelector('.sum').after(p) }
function kitchen() {
  const l = S.orders.filter(o => !o.done); $('t-kit').textContent = l.length ? `Kitchen (${l.length})` : 'Kitchen';
  $('kit').innerHTML = l.map(o => `<article class="ko"><header><span>Order ${o.n}</span><span>${o.at}</span></header><ul>${o.items.map(i => `<li>${i.q} × ${by[i.id].name}<small>${[i.lg && 'Large', i.al && 'Almond milk'].filter(Boolean).join(', ')}</small></li>`).join('')}</ul><p class="note" style="padding:0 16px 10px">${o.type}</p><button class="btn" data-done="${o.n}">Mark as ready</button></article>`).join('') || '<p>No orders waiting. Completed orders from the cashier show up here.</p>';
  $('t-pos').setAttribute('aria-pressed', !S.kit); $('t-kit').setAttribute('aria-pressed', !!S.kit); $('pos').hidden = !!S.kit; $('kit').hidden = !S.kit;
}

/* owner */
function owner() {
  const rows = [...SEED.map(([h, id, q]) => ({ h, id, q, a: by[id].price * q })), ...S.orders.flatMap(o => o.items.map(i => ({ h: o.h, id: i.id, q: i.q })))], hrs = {}, cnt = {};
  rows.forEach(r => { cnt[r.id] = (cnt[r.id] || 0) + r.q; if (r.a) hrs[r.h] = (hrs[r.h] || 0) + r.a }); S.orders.forEach(o => hrs[o.h] = (hrs[o.h] || 0) + o.tot);
  const tot = Object.values(hrs).reduce((a, b) => a + b, 0), n = SEEDN + S.orders.length, used = Object.values(S.codes).filter(Boolean).length;
  $('kp').innerHTML = [['Sales today', peso(tot)], ['Orders', n], ['Average order', peso(Math.round(tot / n))], ['Stamps given', 11 + used]].map(([a, b]) => `<div>${a}<b>${b}</b></div>`).join('');
  const ks = Object.keys(hrs).map(Number), lo = Math.min(10, ...ks), hi = Math.max(19, ...ks), mx = Math.max(...Object.values(hrs)); let H = '';
  for (let h = lo; h <= hi; h++) { const v = hrs[h] || 0; H += `<div class="${v === mx ? 'm' : ''}" title="${peso(v)}">${v === mx ? peso(v) : ''}<i style="height:${v / mx * 74}%"></i>${h % 12 || 12}${h < 12 ? 'a' : 'p'}</div>` } $('hrs').innerHTML = H;
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6); $('best').innerHTML = top.map(([id, q]) => `<div class="bar"><span>${by[id].name}</span><i style="width:${q / top[0][1] * 100}%"></i><b>${q}</b></div>`).join('');
  $('hist').innerHTML = '<b>Sent</b>' + S.promos.slice(0, 4).map(p => `<div class="push" style="background:var(--mist)"><b>${esc(p.t)}</b>${esc(p.b)}</div>`).join('');
}
const edit = () => $('eds').innerHTML = MENU.map(m => `<div class="ed">${img(m.id)}<span>${m.name}</span><input class="inp" id="p-${m.id}" data-price="${m.id}" inputmode="decimal" value="${price(m.id)}" aria-label="Price of ${m.name}"><button class="chip" data-off="${m.id}" aria-pressed="${!gone(m.id)}">${S.off[m.id] ? 'Sold out' : left(m.id) < 1 ? 'No stock' : 'Available'}</button></div>`).join('');

/* stock */
function stock() {
  const sum = f => MENU.filter(f).reduce((n, m) => n + left(m.id), 0), low = MENU.filter(m => left(m.id) <= LOW).length;
  $('stsum').innerHTML = `<div><b>${sum(m => m.cat === 0)}</b>drinks left</div><div><b>${sum(m => m.cat > 0)}</b>food servings left</div><div class="${low ? 'low' : ''}"><b>${low}</b>${low === 1 ? 'item' : 'items'} running low</div>`;
  $('stock').innerHTML = CATS.map((c, i) => `<div><h3>${c}</h3>${MENU.filter(m => m.cat === i).map(m => { const n = left(m.id), f = Math.max(S.full[m.id] || 0, n, 1); return `<div class="sr ${n <= LOW ? 'lo' : ''}">${img(m.id)}<span>${m.name}${n < 1 ? '<em>Sold out</em>' : n <= LOW ? '<em>Low</em>' : ''}</span><div class="lv"><i style="width:${n / f * 100}%"></i></div><div class="ct"><button class="st" data-st="${m.id},-1" aria-label="One less ${m.name} in stock">−</button><input data-stock="${m.id}" inputmode="numeric" value="${n}" aria-label="${m.name} in stock"><button class="st" data-st="${m.id},1" aria-label="One more ${m.name} in stock">+</button></div></div>` }).join('')}</div>`).join('');
}
function setStock(id, n) { S.stock[id] = Math.min(9999, Math.max(0, n)); if (S.stock[id] > (S.full[id] || 0)) S.full[id] = S.stock[id]; if (inCart(id) > S.stock[id]) S.cart = S.cart.filter(l => l.id !== id) }

/* screens */
function route() {
  const h = location.hash.slice(1), v = h === 'cashier' || h === 'owner' ? h : 'home', was = document.body.dataset.v; document.body.dataset.v = v;
  ['home', 'cashier', 'owner'].forEach(x => $('v-' + x).hidden = x !== v); document.querySelectorAll('#demo a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'cashier') { keys(); ticket(); kitchen() } if (v === 'owner') { owner(); edit(); stock() } if (v === 'home') { cards(); pass(); alerts() }
  if (was && was !== v || h === 'home') { const t = v === 'home' && h !== 'home' && $(h); t ? t.scrollIntoView() : scrollTo(0, 0) } dispatchEvent(new Event('ez-view'));
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.cat) { cat = +d.cat; chips('cats', cat, 'cat'); cards(); dispatchEvent(new CustomEvent('ez-cards', { detail: { cat } })) }
  if (d.see) dispatchEvent(new CustomEvent('ez-open', { detail: { id: d.see, el: b } }));
  if (d.pcat) { pcat = +d.pcat; keys() }
  if (d.add && inCart(d.add) >= left(d.add)) nope(d.add); else if (d.add) { const l = S.cart.find(l => l.id === d.add && !l.lg && !l.al); l ? l.q++ : S.cart.push({ id: d.add, q: 1 }); ticket() }
  if (d.q) { const [i, n] = d.q.split(',').map(Number); if (n > 0 && inCart(S.cart[i].id) >= left(S.cart[i].id)) nope(S.cart[i].id); else if ((S.cart[i].q += n) < 1) S.cart.splice(i, 1); if (!$('stk')) ticket() }
  if (d.o) { const [i, k] = d.o.split(','); S.cart[i][k] = !S.cart[i][k]; ticket() }
  if (d.clear) { S.cart = []; S.cash = ''; ticket() }
  if (d.pay) { S.pay = d.pay; ticket() }
  if (d.bill) { S.cash = String(d.bill === 'x' ? totals().tot : d.bill); ticket() }
  if (b.id === 'go') $('tick').scrollIntoView({ block: 'end' });
  if (d.done) { S.orders.find(o => o.n === +d.done).done = 1; kitchen() }
  if (b.id === 't-pos' || b.id === 't-kit') { S.kit = b.id === 't-kit' ? 1 : 0; kitchen() }
  if (b.id === 'next') $('dlg').close();
  if (b.id === 'sim') { $('dlg').close(); location.hash = 'stamps'; stamp(last) }
  if (b.id === 'bell') { S.alerts = !S.alerts; alerts() }
  if (b.id === 'ph-i' || b.id === 'ph-a') how(b.id === 'ph-i');
  if (d.off) { S.off[d.off] = !S.off[d.off]; if (S.off[d.off]) S.cart = S.cart.filter(l => l.id !== d.off); edit() }
  if (d.st) { const [id, n] = d.st.split(','); setStock(id, left(id) + +n); stock(); edit(); $('stock').querySelector(`[data-st="${d.st}"]`)?.focus({ preventScroll: true }) }
  if (b.id === 'refill') { MENU.forEach(m => setStock(m.id, Math.max(S.full[m.id] || 0, left(m.id)))); stock(); edit() }
  if (b.id === 'send') { const t = $('pt').value.trim(), m = $('pb').value.trim(); if (!t || !m) $('pmsg').textContent = 'Add a title and a message first.'; else { S.promos.unshift({ t, b: m }); S.pt = S.pb = $('pt').value = $('pb').value = ''; $('pmsg').textContent = S.alerts ? "Sent in the preview. It's on the customer's phone screen." : 'Saved, but this sample customer has alerts off. Turn them on in the customer view.'; owner() } }
  if (b.id === 'reset') { S = fresh(); $('pt').value = S.pt; $('pb').value = S.pb; $('pmsg').textContent = 'Demo reset.'; owner(); edit(); stock() }
  save();
});
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'q') return cards(); if (t.id === 'ca') { S.cash = t.value; calc() } if (t.id === 'rc') { S.rcode = t.value; calc() } if (t.id === 'pt' || t.id === 'pb') S[t.id] = t.value;
  if (t.dataset.price) { const n = parseFloat(t.value); if (n >= 0) S.price[t.dataset.price] = n; else delete S.price[t.dataset.price] } save();
});
document.addEventListener('change', e => { const k = e.target.dataset?.stock; if (k) { const n = parseInt(e.target.value.replace(/[^0-9]/g, ''), 10); if (n >= 0) { S.full[k] = n; setStock(k, n) } stock(); edit() } if (e.target.id === 'ty') S.type = e.target.value; if (e.target.id === 'di') { S.disc = e.target.value; ticket() } save() });
/* the final order: held until the line closes, see launch.js */
document.addEventListener('ez-launch', e => { if (e.target.id !== 'charge' || !S.cart.length) return; const t = totals(); if (t.bad || S.pay === 'Cash' && (parseFloat(S.cash) || 0) < t.tot) return; charge(); kitchen(); save() });
$('cf').onsubmit = e => { e.preventDefault(); stamp($('code').value) };
addEventListener('hashchange', route);
/* another window of this browser saved something: take it over, so cashier and owner stay in step */
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { S = { ...fresh(), ...JSON.parse(e.newValue) } } catch { return } const v = document.body.dataset.v; if (v === 'owner') { owner(); stock(); edit() } if (v === 'cashier') { keys(); ticket(); kitchen() } if (v === 'home') { cards(); pass(); alerts() } });
const start = d => { let o; try { o = JSON.parse(localStorage.getItem(KEY)) } catch { } S = { ...fresh(), ...(o || {}), ...(d?.v ? d : {}) }; $('pt').value = S.pt; $('pb').value = S.pb; chips('cats', cat, 'cat'); how(true); clock(); route(); setInterval(clock, 20000) };
window.EZMENU = MENU; window.EZprice = id => gone(id) ? 'Sold out' : peso(price(id)); const hot = window.claude?.hot; hot?.snapshot?.(() => S); hot?.ready ? hot.ready(start) : start(hot?.data);
}
