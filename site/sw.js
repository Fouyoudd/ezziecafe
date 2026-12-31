/* Shows an alert about the order when the page is closed. The push itself is empty, so this asks the server what happened. */
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const ask = async (p, b) => (await fetch('/api/' + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-ezzie': '1' }, body: JSON.stringify(b) })).json();
self.addEventListener('push', e => e.waitUntil((async () => {
  let t = 'Your order is ready', b = 'Please pick it up at the counter.'; try {
    const c = await caches.open('ezzie-order'), get = async k => { const r = await c.match(k); return r ? r.text() : '' }, dev = await get('/dev'), code = (dev && (await ask('mine', { dev })).code) || await get('/order-code'), o = await ask('track', { code, dev });
    if (o.ask) { t = o.st === 2 ? 'Sorry, we cannot deliver this order' : 'Your order was sent'; b = o.why || 'Open to see it.' }
    else if (o.type === 'Delivery') { t = !o.done ? 'The café accepted your order' : o.out ? `Order ${o.n} is on the way` : `Order ${o.n} is packed`; b = !o.done ? `Order ${o.n} is being made now.` : o.out ? 'Please prepare your payment. The rider is coming.' : 'It leaves with the rider soon.' }
    else if (o.n) t = `Order ${o.n} is ready` } catch { }
  await self.registration.showNotification(t, { body: b, tag: 'order', renotify: true, requireInteraction: true, vibrate: [200, 90, 200, 90, 320], icon: '/img/icon-192.png' })
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => { const w = l.find(c => new URL(c.url).origin === location.origin); return w ? w.focus() : self.clients.openWindow('/#order') })) });
