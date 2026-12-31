/* Shows "your order is ready" when the page is closed. The push itself is empty, so this asks the server which order it is. */
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let t = 'Your order is ready', b = 'Please pick it up at the counter.'; try { const r = await (await caches.open('ezzie-order')).match('/order-code'), code = r && await r.text(), o = await (await fetch('/api/track', { method: 'POST', headers: { 'content-type': 'application/json', 'x-ezzie': '1' }, body: JSON.stringify({ code }) })).json(); if (o.n) t = `Order ${o.n} is ready`; if (o.type === 'Delivery') { t = o.out ? `Order ${o.n} is on the way` : `Order ${o.n} is packed`; b = o.out ? 'Please prepare your payment. The rider is coming.' : 'It leaves with the rider soon.' } } catch { }
  await self.registration.showNotification(t, { body: b, tag: 'order', renotify: true, requireInteraction: true, vibrate: [200, 90, 200, 90, 320], icon: 'img/latte.webp' })
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => { const w = l.find(c => new URL(c.url).origin === location.origin); return w ? w.focus() : self.clients.openWindow('/#order') })) });
