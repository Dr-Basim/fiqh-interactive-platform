const CACHE = "fiqh-taibah-v21.0";
const ASSETS = [
  "./",
  "./index.html",
  "./dashboard.html",
  "./manifest.webmanifest",
  "./config.js",
  "./presenter.html",
  "./student.html",
  "./study.html",
  "./app/presenter.html",
  "./app/student.html",
  "./app/study.html",
  "./app/remote.html",
  "./core/css/tokens-taibah.css",
  "./core/js/course-loader.js",
  "./core/js/fiqh-core.js",
  "./core/js/blackboard-bridge.js",
  "./core/js/pwa-install.js",
  "./core/assets/taibah-emblem.svg",
  "./core/assets/icon-192.png",
  "./core/assets/icon-512.png",
  "./core/assets/icon-maskable-512.png",
  "./courses/catalog.json",
  "./courses/islm-124/course.json",
  "./courses/islm-124/lessons/lesson-01/lesson.js",
  "./courses/islm-124/lessons/lesson-01/style.css",
  "./courses/islm-124/lessons/lesson-01/app.js",
  "./courses/islm-124/lessons/lesson-01/tracks.js",
  "./courses/islm-124/lessons/lesson-01/v1-study-visuals.js",
  "./courses/islm-124/lessons/lesson-01/study.js",
  "./courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript.css",
  "./courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript-visuals.js",
  "./courses/islm-124/lessons/lesson-01/styles/style-manuscript/manuscript.js",
  "./courses/islm-124/lessons/lesson-01/styles/style-manuscript/presenter.html",
  "./courses/islm-124/lessons/lesson-01/styles/style-manuscript/student.html",
  "./courses/islm-124/lessons/lesson-01/styles/style-manuscript/study.html",
  "./courses/islm-124/lessons/lesson-01/styles/style-studio/studio-visuals.js"
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.allSettled(ASSETS.map((url) => c.add(url)))
    )
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never cache live sync / Supabase API / local SSE endpoints
  if (
    url.hostname.endsWith("supabase.co") ||
    url.pathname.includes("/api/local-sync/")
  ) {
    return;
  }

  // Network-first with clean offline cache fallback for full offline study support
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && url.origin === self.location.origin) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
