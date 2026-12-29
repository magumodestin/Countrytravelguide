// World Travel Guide service worker (relative paths: works at / or in a sub-folder)
const VERSION = "travel-guide-v36";
const IMG_CACHE = "travel-guide-images-v1";
const VIDEO_CACHE = "travel-guide-video-v2";
const MAX_IMAGES = 400; // newest 400 photos are kept (older ones are removed so storage stays small)
const SHELL = [
  "./",
  "./index.html",
  "./home.html",
  "./home.css",
  "./theme.css",
  "./home.js",
  "./guide.js",
  "./data/core.js",
  "./data/summaries.js",
  "./data/regions.js",
  "./data/africa.js",
  "./data/asia.js",
  "./data/europe.js",
  "./data/namerica.js",
  "./data/samerica.js",
  "./data/oceania.js",
  "./data/languages.js",
  "./data/holidays.js",
  "./data/borders.js",
  "./data/cities.js",
  "./data/sleep.js",
  "./data/nearby.js",
  "./data/religion.js",
  "./data/photos.js",
  "./savedata.js",
  "./pwa.js",
  "./install.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon.png",
  "./imgs/cover.jpg",
  "./offline-photos.js",
  "./imgs/1.jpg",
  "./imgs/2.jpg",
  "./imgs/3.jpg",
  "./imgs/4.jpg",
  "./imgs/7.jpg",
  "./imgs/Berlin CBD.jpg",
  "./imgs/Brasilia.jpg",
  "./imgs/Brisbane CBD  from Southbank.jpg",
  "./imgs/CBD in Melbourne.jpg",
  "./imgs/Canberra.jpg",
  "./imgs/Kelingking Beach.jpg",
  "./imgs/London.jpg",
  "./imgs/Melbourne city.jpg",
  "./imgs/NYC.jpg",
  "./imgs/New York City.jpeg",
  "./imgs/Ponte_Estaiada_e_CENU.jpg",
  "./imgs/San Francisco.jpg",
  "./imgs/Santiago.jpg",
  "./imgs/Sydney.jpg",
  "./imgs/São Paulo, Brazil.jpg",
  "./imgs/Toronto Panorama.JPG",
  "./imgs/Wheel of Brisbane Southbank.jpg",
  "./imgs/beach.jpg",
  "./imgs/diamond beach.jpg",
  "./imgs/perth city.jpg",
  "./imgs/toronto.jpg",
  "./imgs/yakaterinburg.jpg",
  "./src/logo.png",
];

// Files the app cannot open offline without. If one of these cannot be saved, the install fails
// and the previous working version (and its saved copy) stays in place instead of being deleted.
const ESSENTIAL = ["./index.html", "./home.html", "./guide.js", "./home.js", "./data/core.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all([
        cache.addAll(ESSENTIAL),
        // the rest one by one: a missing file never breaks the install
        ...SHELL.filter((u) => !ESSENTIAL.includes(u)).map((u) => cache.add(u).catch(() => null)),
      ]),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== VERSION && k !== IMG_CACHE && k !== VIDEO_CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimImages() {
  const cache = await caches.open(IMG_CACHE);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_IMAGES; i++) await cache.delete(keys[i]);
}

// Gives up after `ms` so an offline phone opens the saved copy quickly instead of waiting.
function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(req).then(
      (r) => { clearTimeout(t); resolve(r); },
      (e) => { clearTimeout(t); reject(e); },
    );
  });
}

// ---------- offline photos ----------
// offline-photos.js sends the address of every photo the page shows (thumbnail and full-screen version).
// They are saved here one by one so they open without internet, in the website and in the APK.
let saving = Promise.resolve();
async function saveImages(urls) {
  const cache = await caches.open(IMG_CACHE);
  for (const u of urls) {
    try {
      if (await cache.match(u, { ignoreVary: true })) continue;
      let res;
      try {
        res = await fetch(u, { mode: "cors", credentials: "omit" }); // readable copy: small to store
      } catch (e) {
        res = await fetch(u, { mode: "no-cors", credentials: "omit" });
      }
      if (res && (res.ok || res.type === "opaque")) await cache.put(u, res);
    } catch (e) {
      /* one failed picture never stops the others */
    }
  }
  await trimImages();
}
self.addEventListener("message", (event) => {
  const d = event.data;
  if (d && d.type === "CACHE_IMAGES" && Array.isArray(d.urls)) {
    const urls = d.urls.filter((u) => typeof u === "string" && /^https?:/i.test(u)).slice(0, 200);
    saving = saving.then(() => saveImages(urls)).catch(() => null);
    event.waitUntil(saving);
  }
});

// ---------- background video ----------
// The video is saved the first time it plays, then served from the saved copy (also while offline).
// A saved file must answer "Range" requests itself, because video players ask for it in pieces.
let savingVideo = null;
function saveVideo(url) {
  if (!savingVideo) {
    savingVideo = (async () => {
      try {
        const res = await fetch(url, { credentials: "omit" }); // whole file, no Range header
        if (res && res.ok && res.status === 200) {
          const cache = await caches.open(VIDEO_CACHE);
          await cache.put(url, res);
        }
      } catch (e) {
        /* try again next time */
      }
      savingVideo = null;
    })();
  }
  return savingVideo;
}
async function rangeFromSaved(req, res) {
  const range = req.headers.get("range");
  if (!range) return res;
  const blob = await res.blob();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const size = blob.size;
  let start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(end - start + 1),
      "Content-Range": "bytes " + start + "-" + end + "/" + size,
      "Accept-Ranges": "bytes",
    },
  });
}
async function serveVideo(event, req) {
  const cache = await caches.open(VIDEO_CACHE);
  const saved = await cache.match(req.url, { ignoreSearch: true, ignoreVary: true });
  if (saved) return rangeFromSaved(req, saved);
  event.waitUntil(saveVideo(req.url.split("#")[0]));
  return fetch(req); // first play: stream from the network as usual
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && (req.destination === "video" || /\.mp4$/i.test(url.pathname))) {
    event.respondWith(serveVideo(event, req));
    return;
  }
  if (req.headers.has("range")) return; // other ranged downloads: let the browser stream them

  if (url.pathname.endsWith(".apk")) return; // let downloads go straight to the network
  if (url.pathname.indexOf("/.well-known/") === 0) return; // assetlinks.json must always come from the server

  // Pictures (own imgs/, Unsplash, flags, Wikipedia): cache first, so they work offline once seen.
  if (req.destination === "image") {
    event.respondWith(
      caches.match(req, { ignoreVary: true }).then(
        (hit) =>
          hit ||
          // ask for a readable (CORS) copy first: it is much smaller to store than an "opaque" one
          (req.mode === "no-cors" && new URL(req.url).origin !== self.location.origin
            ? fetch(req.url, { mode: "cors", credentials: "omit" }).catch(() => fetch(req))
            : fetch(req))
            .then((res) => {
              if (res && (res.ok || res.type === "opaque")) {
                const copy = res.clone();
                caches.open(IMG_CACHE).then((c) => c.put(req, copy)).then(trimImages);
              }
              return res;
            })
            .catch(() => Response.error()),
      ),
    );
    return;
  }

  if (url.origin !== self.location.origin) return; // APIs etc. go straight to the network

  // Pages (index.html splash, home.html): network first, saved copy when offline.
  // Each page is saved under its own address, and the app falls back to home.html if needed.
  if (req.mode === "navigate") {
    event.respondWith(
      fetchWithTimeout(req, 4000)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(req, { ignoreSearch: true })
            .then((r) => r || caches.match("./home.html"))
            .then((r) => r || caches.match("./index.html"))
            .then((r) => r || caches.match("./")),
        ),
    );
    return;
  }

  // Own css/js: cache first, refreshed in the background.
  event.respondWith(
    caches.match(req).then((cached) => {
      const refresh = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || refresh;
    }),
  );
});
