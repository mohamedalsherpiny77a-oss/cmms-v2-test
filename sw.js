const CACHE_NAME = "alwateen-cmms-v2";
const ASSETS = [
  "index.html",
  "admin.html",
  "css/theme.css",
  "css/print.css",
  "js/catalog-21.js",
  "js/firebase-config.js",
  "js/qr-guard.js",
  "js/workflows.js",
  "js/app.js",
  "manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
