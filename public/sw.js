const CACHE_NAME = "naga-pwa-cache-v1";
const urlsToCache = [
  "/",
  "/dashboard",
  "/manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener("fetch", (event) => {
  // Safari workaround: Do not intercept navigation requests to avoid "Response served by service worker has redirections" error
  if (event.request.mode === 'navigate') {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      // Fall back to network
      return response || fetch(event.request);
    })
  );
});
