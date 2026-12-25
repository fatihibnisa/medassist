// MedAssist service worker: caches the app shell for fast loads / offline start. API calls are never cached.
const CACHE = 'medassist-v89';
// The 3D models and three.js are megabytes and rarely change: kept once, not downloaded on every open.
// RENAME this cache whenever a file in /models/ or /vendor/ changes.
const HEAVY = 'medassist-3d-1';
const SHELL = ['/', '/index.html', '/css/app.css', '/css/app2.css', '/js/app.js', '/js/core.js', '/js/ui.js', '/js/i18n.js', '/js/privacy.js', '/js/i18n-dict.js', '/js/charts.js', '/js/reminders.js', '/js/body-map.js', '/js/body-3d.js', '/js/views/diseases.js', '/js/diseases-data.js', '/js/advice.js', '/js/map.js', '/data/places.json', '/shared/muscles.js', '/js/drug-search.js', '/js/sheets.js', '/js/knowledge.js', '/shared/symptoms.js', '/js/views/welcome.js', '/img/doctor-bot.jpg', '/img/i-doctors.jpg', '/img/i-chat.jpg', '/img/i-meds.jpg', '/img/i-visit.jpg', '/img/i-rx.jpg', '/img/i-heart.jpg', '/img/doctor-hero.jpg', '/js/views/chat.js', '/js/prefs.js', '/js/teeth-3d.js', '/shared/teeth.js', '/shared/disease-places.js', '/shared/photo-guide.js', '/models/teeth.bin', '/models/teeth.json', '/img/c-clinic.jpg', '/img/c-pharmacy.jpg', '/img/c-thermo.jpg', '/img/k-sharp.jpg', '/img/k-dull.jpg', '/img/k-burn.jpg', '/img/k-press.jpg', '/img/k-pulse.jpg', '/img/k-numb.jpg', '/img/k-cut.jpg', '/img/k-abrasion.jpg', '/img/k-thermal.jpg', '/img/k-bruise.jpg', '/img/k-swelling.jpg', '/img/k-rash.jpg', '/img/k-bite.jpg', '/img/k-fracture.jpg', '/img/k-fever.jpg', '/img/k-cough.jpg', '/img/k-runny.jpg', '/img/k-nausea.jpg', '/img/k-weak.jpg', '/img/k-dizzy.jpg', '/img/k-breath.jpg', '/img/k-sweat.jpg', '/img/s-therapy.jpg', '/img/s-brain.jpg', '/img/s-joint.jpg', '/img/s-heart.jpg', '/img/s-stomach.jpg', '/img/s-ent.jpg', '/img/s-skin.jpg', '/img/s-child.jpg', '/img/d-queue.jpg', '/img/d-clock.jpg', '/img/d-chart.jpg', '/img/d-folder.jpg', '/img/d-plan.jpg', '/img/d-badge.jpg', '/vendor/jsQR.js', '/manifest.webmanifest', '/shared/clinical.js', '/shared/questions.js',
  '/js/views/public.js', '/js/views/auth.js', '/js/views/patient.js', '/js/views/doctor.js', '/js/views/admin.js', '/js/views/common.js', '/icons/icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== HEAVY).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (/^\/(models|vendor)\//.test(url.pathname)) {
    e.respondWith(caches.open(HEAVY).then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  // Network first, cache fallback — bypass the browser's HTTP cache too, so a stale disk-cached
  // response (from before a deploy) can never masquerade as "fresh" while online.
  e.respondWith(fetch(e.request, { cache: 'no-store' }).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request).then((m) => m || caches.match('/index.html'))));
});
// Tapping a reminder / notification opens the app on the linked screen.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || '#/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const c = list.find((w) => new URL(w.url).origin === location.origin);
    if (c) { c.focus(); return c.navigate('/' + link.replace(/^\/?/, '')); }
    return self.clients.openWindow('/' + link.replace(/^\/?/, ''));
  }));
});
