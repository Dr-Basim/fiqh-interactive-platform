const CACHE = "fiqh-taibah-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./presenter.html",
  "./student.html",
  "./dashboard.html",
  "./config.js",
  "./core/css/tokens-taibah.css",
  "./core/js/fiqh-core.js",
  "./core/js/blackboard-bridge.js",
  "./core/assets/taibah-emblem.svg",
  "./courses/islm-124/lessons/lesson-01/lesson.js"
];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))));
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
});
self.addEventListener("fetch", (e) => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
