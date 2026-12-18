// Service worker de StockLab (iPhone). Aucune donnée personnelle ne passe ici : les données restent
// dans le stockage privé de l'app ; les requêtes vers le serveur de synchronisation ne sont jamais mises en cache.
// Mises à jour : la nouvelle version attend ; elle n'est activée qu'après l'accord de l'utilisateur.
const PREFIX = "stocklab-mobile-";
const CACHE = PREFIX + "0ad08ea33c4f";
const ASSETS = ["./","./assets/dist-js-CYbDk9oO.js","./assets/dist-js-DSPYEQGY.js","./assets/dist-js-DdggTfr9.js","./assets/index-Bn_4-erG.css","./assets/index-CWTgdLd0.js","./assets/instrument-sans-BbzFLZTg.woff2","./assets/instrument-sans-italic-BlcgWI5J.woff2","./assets/newsreader-italic-Bxi8ein9.woff2","./assets/newsreader-opsz-s-izfB6B.woff2","./assets/rolldown-runtime-BCiCTKAo.js","./assets/sql-wasm-Bu87Kycj.wasm","./assets/src-BmUdCsRu.js","./favicon-64.png","./icon-180.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./manifest.webmanifest"];
// Fichiers de la lecture locale des captures : téléchargés au premier usage, gardés à part (ils ne
// changent qu'avec la version de Tesseract.js) ; les anciennes versions sont retirées à l'activation.
const OCR_PREFIX = "stocklab-ocr-";
const OCR_CACHE = OCR_PREFIX + "7.0.0-7.0.0-1.0.0";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "ACTIVER") self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith(PREFIX) && k !== CACHE) || (k.startsWith(OCR_PREFIX) && k !== OCR_CACHE)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  if (url.pathname.startsWith(new URL("ocr/", self.registration.scope).pathname)) {
    e.respondWith(caches.open(OCR_CACHE).then((c) => c.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  if (req.mode === "navigate") {
    e.respondWith(caches.open(CACHE).then((c) => c.match("./index.html")).then((hit) => hit || fetch(req)));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req)));
});
