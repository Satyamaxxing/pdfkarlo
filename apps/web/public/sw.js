/* PDFKarlo Lightweight PWA Service Worker */
const CACHE_VERSION = "pdfkarlo-pwa-v2";
const PRECACHE_ASSETS = [
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) =>
        Promise.allSettled(PRECACHE_ASSETS.map((url) => cache.add(url)))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("pdfkarlo-") && key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Never intercept blob:, data:, extension URLs, or cross-origin requests.
  if ((url.protocol !== "http:" && url.protocol !== "https:") || url.origin !== self.location.origin) {
    return;
  }

  // Immutable hashed Next.js static bundles (production only — dev chunks are unhashed):
  if (
    self.location.hostname !== "localhost" &&
    self.location.hostname !== "127.0.0.1" &&
    url.pathname.startsWith("/_next/static/")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  // Pages and public assets: Network-First so updates land immediately, with cache fallback offline.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (
          response &&
          response.ok &&
          response.type === "basic" &&
          !url.pathname.endsWith("/pdf.worker.min.mjs")
        ) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === "navigate") {
            return caches.match("/").then((rootCached) => rootCached || Response.error());
          }
          return Response.error();
        })
      )
  );
});
