const CACHE = "fiqh-taibah-v21.1";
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

// Strip the Response.redirected flag so Cloudflare Pages pretty-URL 308 redirects
// never fail offline navigation requests in Chromium ("redirected response").
async function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  const body = await res.arrayBuffer();
  return new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers: new Headers(res.headers)
  });
}

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.allSettled(
        ASSETS.map(async (relUrl) => {
          const absReq = new Request(new URL(relUrl, self.location.href).href, { redirect: "follow" });
          const res = await fetch(absReq);
          if (!res || !res.ok) return;
          const clean = await cleanResponse(res.clone());
          await c.put(absReq, clean.clone());
          if (res.url && res.url !== absReq.url) {
            await c.put(res.url, clean);
          }
        })
      )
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

  // Network-first with clean offline cache fallback (supports both .html and Cloudflare pretty URLs)
  e.respondWith(
    fetch(req)
      .then(async (res) => {
        if (res && res.ok && url.origin === self.location.origin) {
          const clean = await cleanResponse(res.clone());
          caches.open(CACHE).then((c) => c.put(req, clean)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const direct = await caches.match(req, { ignoreSearch: true });
        if (direct) return direct;
        if (!url.pathname.endsWith(".html") && !url.pathname.endsWith("/")) {
          const htmlFallback = await caches.match(url.origin + url.pathname + ".html", { ignoreSearch: true });
          if (htmlFallback) return htmlFallback;
        }
        return caches.match(new URL("./", self.location.href).href);
      })
  );
});
