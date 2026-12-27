// Skin Lab offline cache. Pages and the app bundle always come from the network first (so a new
// deploy shows up on the next open with no hard refresh); the cache is only the offline fallback.
const V = 'sl-c3e38417-lg82', SHELL = ["/", "/shop/", "/testimony/", "/data.ddcc7775.js", "/favicon.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith('sl-')).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => { try { c.navigate(c.url); } catch (x) {} })))); });
const KEEP = /^\/(atlas|sheets|sheets-sm|sheets-xs|inspo|skins|laptops|laptops-real|hd|fonts)\/|\.(png|jpg|webp)$/;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // navigations + JS: network first, cache only when the phone is offline
  if (r.mode === 'navigate' || /\.js$/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(async c => {
      try { const net = await fetch(r, { cache: 'no-store' }); if (net.ok) c.put(r, net.clone()); return net; }
      catch (x) { return (await c.match(r)) || Response.error(); }
    }));
    return;
  }
  if (KEEP.test(u.pathname)) {
    e.respondWith(caches.open(V).then(async c => {
      try { const net = await fetch(r); if (net.ok) c.put(r, net.clone()); return net; }
      catch (x) { return (await c.match(r)) || Response.error(); }
    }));
  }
});
