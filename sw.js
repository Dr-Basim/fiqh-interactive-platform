const CACHE = "fiqh-taibah-v12.0";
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
  "./courses/islm-124/lessons/lesson-01/lesson.js",
  "./courses/islm-124/lessons/lesson-01/style.css",
  "./courses/islm-124/lessons/lesson-01/app.js",
  "./courses/islm-124/lessons/lesson-01/tracks.js"
];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))));
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
});
self.addEventListener("fetch", (e) => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
