const CACHE = "trip-planner-v32-redo18-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "watermark.png", "pdf.min.mjs", "pdf.worker.min.mjs"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("trip-planner-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // API traffic must remain a real network response/failure, never the HTML fallback.
  if (url.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
    return response;
  }).catch(async () => {
    const cached = await caches.match(e.request);
    if (cached) return cached;
    // The generic app shell fallback is only valid for same-origin navigation.
    if (e.request.mode === "navigate") return (await caches.match("index.html")) || Response.error();
    return Response.error();
  }));
});

// v29: activation is requested explicitly by the saved-page refresh action.
self.addEventListener("message", e => { if(e.data?.type === "SKIP_WAITING") e.waitUntil(self.skipWaiting()); });

// v31 morandi: font files intentionally excluded from FILES; same-origin successful GETs
// are cached on demand by the existing network-first fetch handler.
