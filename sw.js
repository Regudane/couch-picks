/*
  Keeps Couch Picks opening with weak signal: the app's own files are kept on the phone when it is first opened.
  Anything from Microsoft (sign-in, OneDrive), Anthropic (new picks) or Google Fonts always goes to the network
  and is never stored here. Change VERSION with every release so phones pick up the new files.
*/
const VERSION = "couch-picks-1.0.0";
const SHELL = ["./", "index.html", "manifest.webmanifest", "config.js", "css/app.css", "js/auth.js", "js/graph.js", "js/store.js", "js/claude.js", "js/app.js",
  "fonts/big-shoulders-display-latin-600-normal.woff2", "fonts/big-shoulders-display-latin-700-normal.woff2", "fonts/big-shoulders-display-latin-800-normal.woff2", "fonts/big-shoulders-display-latin-900-normal.woff2",
  "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2", "fonts/figtree-latin-800-normal.woff2",
  "fonts/instrument-serif-latin-400-normal.woff2", "fonts/instrument-serif-latin-400-italic.woff2",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Microsoft, OneDrive, Anthropic and Google Fonts: straight to the network
  if (req.mode === "navigate") {
    // Pages (including the return from Microsoft's sign-in) get the app's index.html.
    e.respondWith(fetch(req).catch(() => caches.match("index.html")));
    return;
  }
  // The app's own files: the network when there is one (so a new release shows at once), the phone's copy when there isn't.
  e.respondWith(fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return r; }).catch(() => caches.match(req, { ignoreSearch: true })));
});
