const CACHE = "trip-planner-v26-compact";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "watermark.png", "pdf.min.mjs", "pdf.worker.min.mjs"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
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
