// The previous website registered a service worker at /FitnessJS/sw.js, which
// stays installed in returning visitors' browsers and keeps serving cached
// files. This replacement, published at the same URL, removes it.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    self.registration.unregister()
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((clients) => clients.forEach((client) => client.navigate(client.url)))
  );
});
