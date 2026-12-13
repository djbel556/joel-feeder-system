const CACHE_NAME = "joel-feeder-v14";
const APP_FILES = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/storage.js",
  "./js/inventory.js",
  "./js/sales.js",
  "./js/debtors.js",
  "./js/reports.js",
  "./js/app.js",
  "./manifest.json",
  "./icons/icon-jf.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (!response || !response.ok || new URL(event.request.url).origin !== self.location.origin) return response;
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      return response;
    }))
  );
});
