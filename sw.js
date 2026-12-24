// Offline support. Everything the games need is listed below and saved on the device the first time the site opens.
const CACHE = "puzzles-202612240228";
const ASSETS = [
  "./",
  "./index.html",
  "./icons/home-180.png",
  "./icons/home-192.png",
  "./icons/home-512.png",
  "./five-letters/",
  "./five-letters/index.html",
  "./five-letters/manifest.webmanifest",
  "./icons/five-letters-180.png",
  "./icons/five-letters-192.png",
  "./icons/five-letters-512.png",
  "./word-groups/",
  "./word-groups/index.html",
  "./word-groups/manifest.webmanifest",
  "./icons/word-groups-180.png",
  "./icons/word-groups-192.png",
  "./icons/word-groups-512.png",
  "./mini-crossword/",
  "./mini-crossword/index.html",
  "./mini-crossword/manifest.webmanifest",
  "./icons/mini-crossword-180.png",
  "./icons/mini-crossword-192.png",
  "./icons/mini-crossword-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Open instantly from the saved copy; when online, quietly refresh the saved copy for next time.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const refresh = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => null);
      if (hit) { event.waitUntil(refresh); return hit; }
      return refresh.then((res) => res || caches.match("./index.html"));
    })
  );
});
