const CACHE = "fiqh-taibah-v1";
const ASSETS = ["./", "./student.html", "./config.js", "./core/css/tokens-taibah.css", "./core/js/fiqh-core.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))));
self.addEventListener("fetch", e => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
