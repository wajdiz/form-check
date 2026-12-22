/* Form check offline support.
   App code (html, css, js): network first, so people always get the latest version when online, with the saved copy when offline.
   Libraries, models, photos, fonts and icons: saved on first use and served from the phone after that.
   Other websites (Anthropic, the AI relay, the account server) are never cached. */
const VERSION = "fc-2026-12-22j";
const SHELL = ["./", "./index.html", "./css/app.css", "./js/app.js", "./js/data.js", "./js/pose.js",
  "./server/ai-relay/prompt.js", "./manifest.webmanifest", "./vendor/qrcode.js", "./icons/icon-192.png",
  "./vendor/fonts/barlow-latin-400-normal.woff2", "./vendor/fonts/barlow-latin-600-normal.woff2",
  "./vendor/fonts/barlow-condensed-latin-600-normal.woff2", "./vendor/fonts/barlow-condensed-latin-700-normal.woff2"];
const STATIC = /\/(vendor|img|icons)\//;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (STATIC.test(url.pathname)) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req, {ignoreSearch: true});
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.status === 200) c.put(req, res.clone());
      return res;
    }));
    return;
  }
  e.respondWith(fetch(req).then(res => {
    if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(async () => (await caches.match(req, {ignoreSearch: true}))
    || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())));
});
