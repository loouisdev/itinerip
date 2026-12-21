const CACHE = "itinerip-v46";
const ASSETS = ["/", "/index.html", "/styles.css", "/script.js", "/mentions-legales.html", "/confidentialite.html"];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  const files = ASSETS.map((url) => new Request(url, { cache: "reload" }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(files)));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
