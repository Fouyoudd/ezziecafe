/* Data, stamps, cashier, kitchen and owner screens. State lives in this browser only. */
{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), peso = n => { const v = Math.round(n * 100) / 100; return (v < 0 ? '−₱' : '₱') + Math.abs(v).toLocaleString('en-PH') };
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
const LOW = 5, K = EZSHOP, N = EZNET;
const fresh = () => ({ ...K.fresh(),  v: 1, price: {}, off: {}, cart: [], type: 'Dine-in', disc: '', rcode: '', pay: 'Cash', cash: '', orders: [], n: 18, codes: {}, stamps: 5, reward: '', alerts: false, promos: [{ t: 'Avocado shake is back', b: 'Fresh avocados today, ₱115 while they last.' }], pt: 'Rainy day matcha', pb: 'Any matcha drink with free oat cookies until 6 PM.', kit: 0 });
let S = fresh(), cat = -1, pcat = -1;
const KEY = 'ezzie-preview-1', save = () => { try { N.live ? localStorage.setItem('ezzie-live', JSON.stringify({ alerts: S.alerts })) : localStorage.setItem(KEY, JSON.stringify(S)) } catch { } };
const price = id => S.price[id] ?? by[id].price, left = id => K.can(S, id).n, gone = id => N.live && !N.user ? !!S.sold?.includes(id) : !!S.off[id] || left(id) < 1, inCart = id => S.cart.reduce((n, l) => n + (l.id === id ? l.q : 0), 0), img = (id, a = '') => `<img src="${EZI(`img/${id}.webp`)}" alt="${a}" loading="lazy">`;
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ACDEFGHJKMNPQRTUVWXY34679'[b % 25]).join('');

/* customer */
function cards() {
  const q = $('q').value.trim().toLowerCase(), l = MENU.filter(m => (cat < 0 || m.cat === cat) && (m.name + m.ing + CATS[m.cat]).toLowerCase().includes(q));
  $('cards').innerHTML = l.map(m => `<div class="cw"><button class="card ${gone(m.id) ? 'off' : ''}" data-see="${m.id}"><div>${img(m.id)}</div><span><b>${m.name}</b><i>${gone(m.id) ? 'Sold out' : peso(price(m.id))}</i><small>${m.ing[0].toUpperCase() + m.ing.slice(1)}</small></span></button>${gone(m.id) ? '' : `<button class="plus" data-dadd="${m.id}" aria-label="Add ${m.name} to a delivery"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>`}</div>`).join('') || '<p>Nothing matches that. Try "chicken" or "milk".</p>';
}
const chips = (el, cur, k) => $(el).innerHTML = ['All', ...CATS].map((c, i) => `<button class="chip" data-${k}="${i - 1}" aria-pressed="${cur === i - 1}">${c}</button>`).join('');
const cup = '<svg viewBox="0 0 24 24" fill="none" stroke="#f6efdd" stroke-width="2" stroke-linecap="round"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 5V3M13 5V3"/></svg>';
function pass() {
  $('cnt').textContent = `${S.stamps} of 8 stamps`;
  $('dots').innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="${i < S.stamps ? 'y' : ''}">${i < S.stamps ? cup : i === 7 ? 'Free' : i + 1}</i>`).join('');
  $('rew').innerHTML = S.reward ? `<b>Your free drink is ready.</b> Show this code to the cashier: <b style="font-size:22px;display:block">${S.reward}</b>` : `${8 - S.stamps} more ${S.stamps === 7 ? 'stamp' : 'stamps'} until your free drink. ${N.live ? '' : '<span class="note">Sample card.</span>'}`;
}
async function stamp(c) {
  if (N.live) { c = c.trim().toUpperCase(); if (!c) return; $('smsg').textContent = 'Checking…'; try { const r = await N.claim(c), full = r.stamps === 8; Object.assign(S, { stamps: r.stamps, reward: r.reward }); $('code').value = ''; $('smsg').textContent = full ? 'Card full! Your next drink is free.' : 'Stamp added. Thank you!' } catch (e) { $('smsg').textContent = e.message } return pass() }
  c = c.trim().toUpperCase(); let m;
  if (S.codes[c] === undefined) m = "That code isn't right. Check it on the cashier's screen.";
  else if (S.codes[c]) m = 'That code was already used. Each order gives one stamp.';
  else if (S.stamps >= 8) m = 'Your card is full. Use your free drink first.';
  else { S.codes[c] = 1; S.stamps++; m = 'Stamp added. Thank you!'; if (S.stamps === 8) { S.reward = 'FREE-' + rnd(4); m = 'Card full! Your next drink is free.' } $('code').value = '' }
  $('smsg').textContent = m; save(); pass();
}
function alerts() { $('alerts').hidden = !S.promos.length; $('pushes').innerHTML = S.promos.slice(0, 3).map(p => `<div class="push"><b>${esc(p.t)}</b>${esc(p.b)}</div>`).join('') }
function clock() {
  const o = { timeZone: 'Asia/Manila' }, d = new Date(), f = x => d.toLocaleString('en-US', { ...o, ...x }), h = +f({ hour: 'numeric', hourCycle: 'h23' }), w = f({ weekday: 'long' });
  $('clk').textContent = f({ hour: 'numeric', minute: '2-digit' }).replace(/ .M/, ''); $('dat').textContent = f({ weekday: 'long', month: 'long', day: 'numeric' });
  $('open').textContent = w === 'Tuesday' ? 'Closed today. Back tomorrow at 10:00 AM.' : h >= 10 && h < 20 ? 'Open now until 8:00 PM.' : h < 10 ? 'Opens today at 10:00 AM.' : w === 'Monday' ? 'Closed now. Open again Wednesday at 10:00 AM.' : 'Closed now. Opens tomorrow at 10:00 AM.';
}

/* cashier */
const lineP = l => price(l.id) + (l.lg ? 20 : 0) + (l.al ? 25 : 0);
function totals() {
  const sub = S.cart.reduce((a, l) => a + lineP(l) * l.q, 0), dr = S.cart.filter(l => by[l.id].cat === 0).map(lineP);
  const typed = S.rcode.trim().toUpperCase(), ok = N.live ? /^FREE-[A-Z0-9]{6}$/.test(typed) : S.reward && typed === S.reward, cents = n => Math.round(n * 100) / 100, n = +S.ppl, m = +S.snr, share = Number.isInteger(n) && Number.isInteger(m) && m > 0 && n >= m && n < 100, off = S.disc === 'sc' ? cents(S.cart.reduce((a, l) => a + lineP(l) * (l.sc || 0), 0) * K.cut20(S)) : S.disc === 'ss' ? share ? cents(sub * m / n * K.cut20(S)) : 0 : S.disc === 'rw' && ok && dr.length ? Math.max(...dr) : 0;
  return { sub, off, tot: cents(sub - off), bad: !!S.disc && !off, why: S.disc === 'sc' ? 'Tap what the senior or PWD ordered' : S.disc === 'ss' ? 'Type how many people share it' : !ok ? "Enter the customer's reward code" : 'Add a drink to use the reward' };
}
function keys() { chips('pcats', pcat, 'pcat'); $('keys').innerHTML = MENU.filter(m => pcat < 0 || m.cat === pcat).map(m => `<button class="key" data-add="${m.id}" ${gone(m.id) ? 'disabled' : ''}>${img(m.id)}${m.name}<small>${gone(m.id) ? 'Sold out' : peso(price(m.id))}</small>${!gone(m.id) && left(m.id) <= LOW ? `<small class="lowk">${left(m.id)} left</small>` : ''}</button>`).join('') }
function ticket() {
  const t = totals(), opt = (v, l, c) => `<option value="${v}" ${c === v ? 'selected' : ''}>${l}</option>`;
  $('tick').innerHTML = `<div class="sum"><h3>Order ${S.n}</h3>${S.cart.length ? '<button class="chip" data-clear="1">Clear</button>' : ''}</div>` +
    (S.cart.length ? S.cart.map((l, i) => `<div class="ln"><b>${by[l.id].name}</b><div class="row"><button class="qt" data-q="${i},-1" aria-label="One less ${by[l.id].name}">−</button><b style="width:30px;text-align:center">${l.q}</b><button class="qt" data-q="${i},1" aria-label="One more ${by[l.id].name}">+</button></div><b>${peso(lineP(l) * l.q)}</b>${by[l.id].cat === 0 ? `<div class="row o"><button class="chip" data-o="${i},lg" aria-pressed="${!!l.lg}">Large +₱20</button><button class="chip" data-o="${i},al" aria-pressed="${!!l.al}">Almond milk +₱25</button></div>` : ''}${S.disc === 'sc' ? `<div class="row o"><button class="chip" data-sc="${i}" aria-pressed="${!!l.sc}">${l.q === 1 ? l.sc ? 'Senior or PWD ordered this' : 'Did the senior or PWD order this?' : `Senior or PWD: ${l.sc || 0} of ${l.q}`}</button></div>` : ''}</div>`).join('') : '<p style="padding:26px 0">Tap an item to start the order.</p>') +
    `<div class="two"><select id="ty" aria-label="Order type">${['Dine-in', 'Takeout', 'Delivery'].map(x => opt(x, x, S.type)).join('')}</select><select id="di" aria-label="Discount">${opt('', 'No discount', S.disc)}${opt('sc', 'Senior/PWD', S.disc)}${opt('ss', 'Shared with senior/PWD', S.disc)}${K.OFFER ? opt('rw', 'Free drink reward', S.disc) : ''}</select></div>` +
    (S.disc === 'rw' ? `<input id="rc" placeholder="Reward code" aria-label="Reward code" value="${esc(S.rcode)}">` : '') +
    (S.disc === 'ss' ? `<div class="two"><label class="twol">People eating<input id="pp" inputmode="numeric" value="${esc(S.ppl || '')}"></label><label class="twol">Seniors or PWDs<input id="sp" inputmode="numeric" value="${esc(S.snr || '')}"></label></div>` : '') + (S.disc === 'sc' || S.disc === 'ss' ? '<p class="note tid">Check the ID, and write it in your discount logbook.</p>' : '') +
    `<div class="sum"><span>Subtotal</span><span>${peso(t.sub)}</span></div><div class="sum" id="offl"></div><div class="sum t"><span>Total</span><span id="tot"></span></div>
    <div class="two"><button class="chip" data-pay="Cash" aria-pressed="${S.pay === 'Cash'}">Cash</button><button class="chip" data-pay="GCash" aria-pressed="${S.pay === 'GCash'}">GCash</button></div>` +
    (S.pay === 'Cash' ? `<input id="ca" inputmode="decimal" placeholder="Cash received" aria-label="Cash received" value="${esc(S.cash)}"><div class="row" style="gap:6px;margin-top:8px"><button class="bill" data-bill="x">Exact</button>${[200, 500, 1000].map(b => `<button class="bill" data-bill="${b}">${peso(b)}</button>`).join('')}</div>` : '') +
    `<div class="sum" id="chg" style="font-weight:700;font-size:20px;margin-top:8px"></div><button class="btn hold" id="charge" data-holding="Keep holding" data-success="Order placed!">Hold to place order</button>`;
  calc();
}
function calc() {
  const t = totals(), c = K.num(S.cash) || 0, short = S.pay === 'Cash' && c < t.tot;
  $('offl').innerHTML = S.disc ? `<span>${t.bad ? t.why : 'Discount'}</span><span>${t.bad ? '' : '−' + peso(t.off)}</span>` : ''; $('tot').textContent = peso(t.tot);
  $('chg').innerHTML = S.pay === 'Cash' && S.cart.length ? (c ? short ? `<span>Still needed</span><span>${peso(t.tot - c)}</span>` : `<span>Change</span><span>${peso(c - t.tot)}</span>` : '') : '';
  $('go').hidden = !S.cart.length; $('go').innerHTML = `<span>View order (${S.cart.reduce((a, l) => a + l.q, 0)})</span><span>${peso(t.tot)}</span>`; $('charge').disabled = !S.cart.length || short || t.bad;
}
let last = '';
/* the finished order: change, stamp QR code, and an empty ticket for the next customer */
function showQR(code) {
  last = code; const link = N.live ? EZRECEIPT.link(code) : code; $('dlgr').dataset.receipt = code; $('sim').hidden = N.live && !S.demo;
  try { const q = qrcode(0, 'M'); q.addData(link); q.make(); $('qr').innerHTML = q.createSvgTag({ scalable: true, margin: 0 }) } catch { $('qr').textContent = code } $('dc').textContent = code; if (!$('dlg').open) $('dlg').showModal();
}
function again(o) { $('dt').textContent = `Order ${o.n}`; $('dp').textContent = `${peso(o.tot)}, ${o.pay}. The customer can scan this to follow the order.`; showQR(o.code) }
function receipt(n, code, change) {
  $('dt').textContent = S.pay === 'Cash' ? 'Change: ' + peso(change) : 'Paid with GCash'; $('dp').textContent = `Order ${n} is in the kitchen. Ask the customer to scan this, so their phone tells them when it is ready.`; Object.assign(S, { cart: [], disc: '', rcode: '', ppl: '', snr: '', cash: '', pay: 'Cash', type: 'Dine-in' }); uid = ''; save(); ticket(); keys(); kitchen(); showQR(code);
}
let uid = ''; /* one id per order, so a retry after a bad connection never makes two */
async function charge() {
  if (S.disc !== 'sc') S.cart.forEach(l => delete l.sc);
  const t = totals(), c = K.num(S.cash) || 0;
  if (N.live) { uid ||= rnd(24); const r = await N.order({ uid, items: S.cart.map(l => ({ id: l.id, q: l.q, lg: !!l.lg, al: !!l.al, sc: l.sc || 0 })), type: S.type, disc: S.disc, ppl: +S.ppl, snr: +S.snr, reward: S.rcode, pay: S.pay, cash: c }); return () => { take(r.state); receipt(r.n, r.code, r.change) } }
  const code = 'EZ-' + rnd(5), n = S.n; S.orders.push({ n, code, t: Date.now(), cash: S.pay === 'Cash' ? c : null, h: new Date().getHours(), at: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), type: S.type, items: S.cart.map(l => ({ ...l, p: lineP(l) })), tot: t.tot, off: t.off, pay: S.pay, day: K.day(), cost: Math.round(K.cost(S, S.cart) * 100) / 100, used: K.total(S, S.cart), done: 0 }); K.take(S, K.total(S, S.cart));
  if (S.disc === 'rw') { S.reward = ''; S.stamps = 0 } S.codes[code] = 0; S.n++; save(); return () => receipt(n, code, c - t.tot);
}
/* the order never goes over what is left */
function nope(id, l = { id }) { ticket(); const k = K.short(S, [...S.cart, { ...l, q: 1 }]); const p = document.createElement('p'); p.id = 'stk'; p.setAttribute('role', 'status'); p.textContent = k ? `Not enough ${K.SUPPLY[k].name.toLowerCase()} left for another ${by[id].name}.` : `${by[id].name} is out of stock.`; $('tick').querySelector('.sum').after(p) }
/* a message to the customer, already written: staff only press send. It goes out from the café's own WhatsApp or phone */
const has = o => /^09\d{9}$/.test(o.phone || ''), letter = o => { const hi = `Hi ${o.name || ''}! Your Ezzie & Co. order ${o.n}`; return o.type === 'Delivery' ? o.out ? `${hi} is on the way. Please prepare ${peso(o.tot)} (${o.pay === 'GCash' ? 'GCash' : 'cash'}).` : `${hi} is being prepared.` : `${hi} is ready. Please pick it up at the counter.` }, page = o => `\n\nYour order and receipt:\n${EZRECEIPT.link(o.code)}`, wa = o => `https://wa.me/63${o.phone.slice(1)}?text=${encodeURIComponent(letter(o) + page(o))}`, sms = o => `sms:+63${o.phone.slice(1)}?&body=${encodeURIComponent(letter(o) + page(o))}`;
/* email: by itself when the café's Gmail is connected, else a Gmail window with the letter already written */
const mails = o => o.via === 'e' && !!o.email, gmail = o => { const t = `Your order ${o.n} is ready | Ezzie & Co.`, b = letter(o) + page(o); return matchMedia('(pointer:coarse)').matches ? `mailto:${o.email}?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(b)}` : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(o.email)}&su=${encodeURIComponent(t)}&body=${encodeURIComponent(b)}` };
const talk = o => { if (mails(o)) return `<p class="dcol">${o.mailed > 0 ? `Email sent to ${esc(o.name || 'the customer')} at ${new Date(o.mailed).toLocaleTimeString('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' })}` : o.mailed < 0 ? 'The email did not go out. Send it yourself.' : `${esc(o.name || 'The customer')} wants an email`}</p><div class="row talk">${S.mailOn ? `<button class="btn ${o.mailed > 0 ? 'alt' : 'hot'}" data-mail="${o.n}">${o.mailed > 0 ? 'Send again' : 'Send email'}</button>` : ''}<a class="btn ${S.mailOn ? 'alt' : 'hot'}" href="${esc(gmail(o))}" target="_blank" rel="noopener">Open in Gmail</a></div>`; if (!has(o)) return ''; const w = `<a class="btn ${o.via === 's' ? 'alt' : 'hot'}" href="${wa(o)}" target="_blank" rel="noopener">WhatsApp</a>`, t = `<a class="btn ${o.via === 's' ? 'hot' : 'alt'}" href="${sms(o)}">SMS</a>`; return `<p class="dcol">${esc(o.name || 'The customer')} wants ${o.via === 's' ? 'an SMS' : 'a WhatsApp message'}</p><div class="row talk">${o.via === 's' ? t + w : w + (S.sms === false ? '' : t)}<a class="btn alt" href="tel:+63${o.phone.slice(1)}">Call</a></div>` };
function kitchen() {
  const q = (S.asks || []).length, l = S.orders.filter(o => !o.done && !o.void), r = S.orders.filter(o => o.done === 1 && !o.void), items = o => `<ul>${o.items.map(i => `<li>${i.q} × ${by[i.id].name}<small>${[i.lg && 'Large', i.al && 'Almond milk'].filter(Boolean).join(', ')}</small></li>`).join('')}</ul>`, ago = o => Math.max(0, Math.floor((Date.now() - (o.ra || Date.now())) / 6e4)); $('t-kit').textContent = q + l.length + r.length ? `Kitchen (${q + l.length + r.length})` : 'Kitchen'; $('t-kit').classList.toggle('ring', !!q); const dv = o => o.type === 'Delivery' && o.addr ? EZDLV.whereBox(o) : ''; window.EZDLV?.watch();
  $('kit').innerHTML = (window.EZDLV?.requests() || '') + `<div class="kh"><h2>Preparing</h2><a class="btn" href="#board">Now ready screen</a></div>` + (l.map(o => `<article class="ko"><header><span>Order ${o.n}${o.name ? `, ${esc(o.name)}` : ''}</span><span>${o.at}</span></header>${items(o)}<p class="note" style="padding:0 16px 10px">${o.type}${o.seen ? '. Customer is following this order.' : ''}</p>${dv(o)}${(has(o) || mails(o)) && o.type !== 'Delivery' ? `<button class="btn hot" data-done="${o.n}" data-tell="1">Ready + ${{ s: 'SMS', e: 'Email' }[o.via] || 'WhatsApp'}</button><button class="btn alt" data-done="${o.n}">Ready, no message</button>` : `<button class="btn hot" data-done="${o.n}">Mark as ready</button>`}</article>`).join('') || '<p>No orders waiting. New orders from the cashier show up here.</p>') +
    (r.length ? `<div class="kh"><h2>Ready</h2></div>` + r.map(o => { if (o.type === 'Delivery') return `<article class="ko rdy"><header><span>Order ${o.n}${o.name ? `, ${esc(o.name)}` : ''}</span><span>${o.out ? 'On the way' : 'Packed'}</span></header>${items(o)}${dv(o)}<p class="dcol">Collect ${peso(o.tot)} (${o.pay === 'GCash' ? 'GCash' : o.cash > o.tot ? `cash, bring ${peso(o.cash - o.tot)} change` : 'cash'})</p>${o.out ? `<button class="btn hot" data-got="${o.n}">Delivered and paid</button>` : `<button class="btn hot" data-out="${o.n}">Rider left</button>`}</article>`; const m = ago(o); return `<article class="ko rdy ${m >= 10 ? 'late' : ''}"><header><span>Order ${o.n}${o.name ? `, ${esc(o.name)}` : ''}</span><span>${m < 1 ? 'Just now' : `Waiting ${m} min`}</span></header>${items(o)}<div class="row" style="padding:0 16px 16px"><button class="btn hot" data-got="${o.n}">Picked up</button><button class="btn" data-call="${o.n}">${o.called ? `Notified again (${o.called})` : 'Notify again'}</button></div>${talk(o)}</article>` }).join('') : '');
  $('t-pos').setAttribute('aria-pressed', !S.kit); $('t-kit').setAttribute('aria-pressed', !!S.kit); $('pos').hidden = !!S.kit; $('kit').hidden = !S.kit;
}

/* owner: the tabs are in owner.js */
function hist() { $('hist').innerHTML = '<b>Sent</b>' + (S.promos.length ? '' : '<p class="note">Nothing sent yet.</p>') + S.promos.slice(0, 4).map(p => `<div class="push" style="background:var(--mist)"><b>${esc(p.t)}</b>${esc(p.b)}</div>`).join('') }
const edit = () => $('eds').innerHTML = MENU.map(m => `<div class="ed">${img(m.id)}<span>${m.name}</span><input class="inp" id="p-${m.id}" data-price="${m.id}" inputmode="decimal" value="${price(m.id)}" aria-label="Price of ${m.name}"><button class="chip" data-off="${m.id}" aria-pressed="${!gone(m.id)}">${S.off[m.id] ? 'Sold out' : left(m.id) < 1 ? 'No stock' : 'Available'}</button></div>`).join('');

/* screens */
function route() {
  const [h, ref] = location.hash.slice(1).split('/'), v = ['cashier', 'owner', 'order', 'board'].includes(h) ? h : 'home', was = document.body.dataset.v; document.body.dataset.v = v;
  if (was && was !== v) document.querySelectorAll('dialog[open]').forEach(d => d.close()); /* the phone's Back button must not leave a pop-up over the next screen */
  const lock = v !== 'home' && v !== 'order' && (!N.known || N.live && (!N.user || v === 'owner' && N.user.role !== 'owner')); ['home', 'cashier', 'owner', 'order', 'board'].forEach(x => $('v-' + x).hidden = x !== v || lock); $('v-gate').hidden = !lock; if (lock) N.gate(v); document.querySelectorAll('.me').forEach(e => { e.hidden = !N.user; e.querySelector('b').textContent = N.user?.name || '' }); document.querySelectorAll('#demo a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'cashier' && !lock) { keys(); ticket(); kitchen() } if (v === 'owner' && !lock) window.EZOWNER?.draw(); if (v === 'home') { cards(); pass(); alerts() }
  if (was && was !== v || h === 'home') { const t = v === 'home' && h !== 'home' && $(h); t ? t.scrollIntoView() : scrollTo(0, 0) } if (v === 'order' && /^(EZ-)?[A-Z0-9]{5,8}$/i.test(ref || '') && N.known) window.EZORDER?.show(ref); dispatchEvent(new Event('ez-view'));
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.cat) { cat = +d.cat; chips('cats', cat, 'cat'); cards(); dispatchEvent(new CustomEvent('ez-cards', { detail: { cat } })) }
  if (d.see) dispatchEvent(new CustomEvent('ez-open', { detail: { id: d.see, el: b } }));
  if (d.pcat) { pcat = +d.pcat; keys() }
  if (d.add && K.short(S, [...S.cart, { id: d.add, q: 1 }])) nope(d.add); else if (d.add) { const l = S.cart.find(l => l.id === d.add && !l.lg && !l.al); l ? l.q++ : S.cart.push({ id: d.add, q: 1 }); ticket() }
  if (d.q) { const [i, n] = d.q.split(',').map(Number); if (n > 0 && K.short(S, [...S.cart, { ...S.cart[i], q: 1 }])) nope(S.cart[i].id, S.cart[i]); else if ((S.cart[i].q += n) < 1) S.cart.splice(i, 1); else if (S.cart[i].sc > S.cart[i].q) S.cart[i].sc = S.cart[i].q; if (!$('stk')) ticket() }
  if (d.sc) { const l = S.cart[+d.sc]; l.sc = ((l.sc || 0) + 1) % (l.q + 1); ticket() }
  if (d.o) { const [i, k] = d.o.split(','); S.cart[i][k] = !S.cart[i][k]; if (S.cart[i][k] && K.short(S, S.cart)) { const l = { ...S.cart[i] }; S.cart[i][k] = false; nope(l.id, { ...l, q: 1 }) } else ticket() }
  if (d.clear) { S.cart = []; S.cash = ''; S.disc = ''; S.ppl = S.snr = ''; ticket() }
  if (d.pay) { S.pay = d.pay; ticket() }
  if (d.bill) { S.cash = String(d.bill === 'x' ? totals().tot : d.bill); ticket() }
  if (b.id === 'go') $('tick').scrollIntoView({ block: 'end' });
  /* opened inside the tap, or the browser blocks it. The text says ready, and the order is marked in the same moment */
  if (d.done && d.tell) { const o = S.orders.find(o => o.n === +d.done); if (o && mails(o)) { if (!S.mailOn) window.open(gmail(o), '_blank', 'noopener') } else if (o && has(o)) o.via === 's' ? location.href = sms(o) : window.open(wa(o), '_blank', 'noopener') }
  if (d.done) act('ready', { n: +d.done, ...(d.tell ? { tell: 1 } : {}) }, () => Object.assign(S.orders.find(o => o.n === +d.done), { done: 1, ra: Date.now() })).then(kitchen);
  if (d.mail) { b.disabled = true; b.textContent = 'Sending…'; act('mailnow', { n: +d.mail }, () => { }).then(ok => { if (ok) toast('Email sent.'); kitchen() }) }
  if (d.got) act('picked', { n: +d.got }, () => Object.assign(S.orders.find(o => o.n === +d.got), { done: 2, ga: Date.now(), phone: '', email: '', addr: '', note: '', lat: null, lng: null })).then(kitchen);
  if (d.call) act('call', { n: +d.call }, () => { const o = S.orders.find(o => o.n === +d.call); o.called = (o.called || 0) + 1 }).then(ok => { kitchen(); if (ok) toast('The customer was told again.') });
  if (d.qr) { const o = S.orders.find(o => o.n === +d.qr); if (o) again(o) }
  if (b.id === 't-pos' || b.id === 't-kit') { S.kit = b.id === 't-kit' ? 1 : 0; kitchen() }
  if (b.id === 'next') $('dlg').close();
  if (b.id === 'sim') { $('dlg').close(); if (K.OFFER) stamp(last); EZORDER.open(last) }
  if (d.off) { const on = !S.off[d.off]; act('off', { id: d.off, on }, () => { S.off[d.off] = on; if (on) S.cart = S.cart.filter(l => l.id !== d.off) }).then(edit) }
  if (b.id === 'send') { const t = $('pt').value.trim(), m = $('pb').value.trim(); if (!t || !m) $('pmsg').textContent = 'Add a title and a message first.'; else act('promo', { t, b: m }, () => S.promos.unshift({ t, b: m })).then(ok => { if (!ok) return; S.pt = S.pb = $('pt').value = $('pb').value = ''; $('pmsg').textContent = 'Done. It now shows on the customer page.'; hist() })  }
  if (b.id === 'reset') { S = fresh(); $('pt').value = S.pt; $('pb').value = S.pb; $('pmsg').textContent = ''; EZOWNER.draw() }
  save();
});
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'q') return cards(); if (t.id === 'ca') { S.cash = t.value; calc() } if (t.id === 'rc') { S.rcode = t.value; calc() } if (t.id === 'pp') { S.ppl = t.value.trim(); calc() } if (t.id === 'sp') { S.snr = t.value.trim(); calc() } if (t.id === 'pt' || t.id === 'pb') S[t.id] = t.value;
  save();
});
/* a price far from the old one is often a slip (8 for 85), so it asks first */
function setPrice(t, id, sure) {
  const n = K.num(t.value), old = price(id), row = t.closest('.ed'); row.querySelector('.askp')?.remove(); if (!(n > 0)) { t.value = old; return toast('Type a price above zero.') } if (n === old) { t.value = old; return }
  if (!sure && (n < old * .5 || n > old * 2)) { const d = document.createElement('div'); d.className = 'askp'; d.setAttribute('role', 'alert'); d.innerHTML = `<span>${peso(n)} is very different from ${peso(old)}. Is it right?</span><button class="btn hot" data-pyes="${id}">Yes, save ${peso(n)}</button><button class="btn alt" data-pno="${id}">Keep ${peso(old)}</button>`; return row.append(d) }
  act('price', { id, n }, () => S.price[id] = n).then(ok => { if (!t.isConnected) return; t.value = t.defaultValue = price(id); if (ok) toast(`${by[id].name} is now ${peso(price(id))}.`) });
}
document.addEventListener('click', e => { const d = e.target.closest('[data-pyes],[data-pno]')?.dataset; if (!d) return; const id = d.pyes || d.pno, t = $('p-' + id); if (d.pyes) return setPrice(t, id, true); t.value = t.defaultValue = price(id); t.closest('.ed').querySelector('.askp').remove() });
document.addEventListener('change', e => { const pr = e.target.dataset.price; if (pr) setPrice(e.target, pr); if (e.target.id === 'ty') S.type = e.target.value; if (e.target.id === 'di') { S.disc = e.target.value; ticket() } save() });
/* the final order: held until the line closes, see launch.js */
document.addEventListener('ez-launch', e => { if (e.target.id !== 'charge' || !S.cart.length) return; const t = totals(); if (t.bad || S.pay === 'Cash' && (K.num(S.cash) || 0) < t.tot) return; e.detail.job = charge().catch(x => { ticket(); const p = document.createElement('p'); p.id = 'stk'; p.setAttribute('role', 'alert'); p.textContent = x.message; $('tick').querySelector('.sum').after(p); if (N.live) N.sync().then(take).then(keys, () => { }); throw x }) });
$('cf').onsubmit = e => { e.preventDefault(); stamp($('code').value) };
addEventListener('hashchange', route);
/* another window of this browser saved something: take it over, so cashier and owner stay in step */
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { S = { ...fresh(), ...JSON.parse(e.newValue) } } catch { return } const v = document.body.dataset.v; if (v === 'owner') window.EZOWNER?.draw(); if (v === 'cashier') { keys(); ticket(); kitchen() } if (v === 'home') { cards(); pass(); alerts(); window.EZDLV?.draw() } });
/* ---------- one way to change shared things: on the server when there is one, in this browser when it is a demo */
function toast(m) { let t = $('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'alert') } (document.querySelector('dialog[open]') || document.body).append(t); t.textContent = m; t.getAnimations().forEach(a => a.cancel()); t.animate([{ transform: 'translate(-50%,60px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1, offset: .08 }, { transform: 'translate(-50%,0)', opacity: 1, offset: .92 }, { transform: 'translate(-50%,30px)', opacity: 0 }], { duration: 4200, easing: 'ease-out', fill: 'both' }) }
async function act(op, args, local) { if (!N.live) { local(); save(); return true } try { take(await N.do(op, args)); return true } catch (e) { toast(e.message); return false } }
function take(s) { if (!s || s.same) return false; if (s.all) S.orders = []; for (const k of ['price', 'off', 'rec', 'sup', 'promos', 'demo', 'log', 'spend', 'team', 'shifts', 'drawer', 'done', 'onShift', 'links', 'dlv', 'asks', 'vat', 'sms', 'shop', 'mail', 'mailOn']) if (s[k] !== undefined) S[k] = s[k]; S.n = s.next; const m = new Map(S.orders.map(o => [o.n, o])); for (const o of s.orders) m.set(o.n, o); S.orders = [...m.values()].sort((a, b) => a.n - b.n); return true }
const forget = () => { const a = S.alerts, st = [S.stamps, S.reward], sold = S.sold, p = S.price, pr = S.promos, dl = S.dlv, sa = S.sample; S = fresh(); Object.assign(S, { dlv: dl, sample: sa, alerts: a, stamps: st[0], reward: st[1], sold, price: p, promos: pr, orders: [], demo: false }) };
/* a box on the owner page with something typed in it that is not saved yet */
const busyField = () => document.body.dataset.v === 'owner' && [...document.querySelectorAll('#obox input:not([type=checkbox]):not([type=search])')].some(i => i.value !== i.defaultValue);
/* fresh numbers from the server: staff every 4 seconds, customers every minute, never while the page is hidden */
async function pull(first) {
  if (!N.live || document.hidden && !first) return; const v = document.body.dataset.v, typing = () => busyField() || document.activeElement?.matches?.('#obox input:not([type=checkbox]),#obox select,#promo input,#promo textarea,#tick input,#tick select');
  try { if (N.user && v !== 'home') { if (!take(await N.sync()) || !N.user) return; if (v === 'board') EZORDER.board(); if (v !== 'cashier') EZDLV.watch(); if (v === 'cashier') { keys(); kitchen(); if (!typing()) ticket(); shift() } if (v === 'owner' && !typing()) EZOWNER.draw() } else { const m = await N.menu(); if (Object.keys(m.price).length) { S.price = m.price; S.sold = m.gone; S.dlv = m.dlv || S.dlv; S.sample = !!m.demo; if (m.promos) S.promos = m.promos; if (v === 'home') { cards(); alerts(); if (!document.activeElement?.closest?.('#dform')) EZDLV.draw() } } } } catch { }
}
const shift = () => { const b = $('myclock'); b.hidden = !N.live || !N.user; b.textContent = S.onShift ? 'Clock out' : 'Clock in' };
document.addEventListener('click', e => { if (e.target.closest('#myclock')) act('clock', {}, () => { }).then(shift); if (e.target.closest('.out')) N.logout() });
N.ready.then(async () => {
  if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r, { once: true }));
  if (!N.live) { route(); return EZORDER.start() } document.documentElement.classList.add('live'); let a = false; try { a = JSON.parse(localStorage.getItem('ezzie-live'))?.alerts } catch { } S = fresh(); Object.assign(S, { alerts: !!a, orders: [], stamps: 0, codes: {}, demo: false }); $('pt').value = $('pb').value = ''; if (N.user) try { take(await N.sync()) } catch { }
  try { Object.assign(S, await N.stamps()) } catch { } await pull(true); route(); if (N.user) shift(); const c = new URLSearchParams(location.search).get('s'); if (c) { history.replaceState(null, '', '/#order/' + c.replace(/^EZ-/i, '')); route(); if (K.OFFER) stamp(c); EZORDER.open(c) } else EZORDER.start();
  let n = 0; setInterval(() => { n++; if (N.user && document.body.dataset.v !== 'home' || n % 15 === 0) pull() }, 4000); document.addEventListener('visibilitychange', () => pull()); addEventListener('ez-view', () => { pull(); if (N.user) shift() });
});
setInterval(() => { if (document.body.dataset.v === 'cashier' && S.kit && !document.hidden) kitchen() }, 30000);
window.EZAPP = { get S() { return S }, wa, sms, has, kitchen: () => kitchen(), again, act, take, forget, toast, route: () => route(), save, busyField, MENU, by, CATS, SEED, SEEDN, peso, esc, img, price, left, gone, edit, hist };
const start = d => { let o; try { o = JSON.parse(localStorage.getItem(KEY)) } catch { } S = { ...fresh(), ...(o || {}), ...(d?.v ? d : {}) }; S.orders.forEach(o => { o.day ||= K.day(); o.pay ||= 'Cash' }); S.team = S.team.map((p, i) => typeof p === 'string' ? { id: i + 1, name: p, role: 'cashier' } : p); { const f = K.fresh(); S.sup = { ...f.sup, ...S.sup }; S.rec = { ...f.rec, ...S.rec }; if (S.sup.strawberry.low === 400) { S.sup.strawberry = f.sup.strawberry; for (const i of ['soda', 'matcha']) if (S.rec[i].strawberry > 9) S.rec[i] = { ...S.rec[i], strawberry: f.rec[i].strawberry } } } $('pt').value = S.pt; $('pb').value = S.pb; chips('cats', cat, 'cat'); clock(); route(); setInterval(clock, 20000) };
window.EZMENU = MENU; window.EZprice = id => gone(id) ? 'Sold out' : peso(price(id)); const hot = window.claude?.hot; hot?.snapshot?.(() => S); hot?.ready ? hot.ready(start) : start(hot?.data);
}
