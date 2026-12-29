/* Herakles offline: zuerst Netz (damit Updates ankommen), sonst die gespeicherte Kopie */
const PRAEFIX = 'herakles:' + self.registration.scope + ':', CACHE = PRAEFIX + 'v1';
const DATEIEN = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRAEFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const schluessel = r.mode === 'navigate' ? './' : r;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const a = await fetch(r, {signal: AbortSignal.timeout(5000)});
      if (a.ok) await c.put(schluessel, a.clone());
      else { const alt = await c.match(schluessel); if (alt) return alt; }
      return a;
    } catch (x) { return (await c.match(schluessel)) || Response.error(); }
  })());
});
