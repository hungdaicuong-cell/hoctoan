/* Mở app ngay từ bản đã lưu trên máy, tải bản mới ở phía sau. Mỗi lần ra bản mới phải đổi số ở KHO */
const KHO = "hoctoan-v56";
const TEP = ["./", "index.html", "chinh-sach.html", "style.css", "fonts.css", "katex.min.js", "config.js", "noidung.js", "onthi.js", "hocki.js", "cauthi.js", "congthuc.js", "hinh.js", "loi.js", "kho.js", "hsg/muc.js", "hsg.js", "dexuat.js", "dongbo.js", "chuyennha.js", "qr.js", "goi.js", "app.js", "firebase.js", "manifest.webmanifest", "icon-192.png", "logo.png", "logo-nho.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(KHO).then(c => c.addAll(TEP.map(t => new Request(t, { cache: "no-cache" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("hoctoan-") && x !== KHO).map(x => caches.delete(x)))).then(() => clients.claim())));
const lay = (c, r) => fetch(r, { cache: "no-cache" }).then(t => { if (t.ok) c.put(r, t.clone()); return t; });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const tra = caches.open(KHO).then(async c => [c, await c.match(e.request, { ignoreSearch: true })]);
  e.respondWith(tra.then(([c, cu]) => cu || lay(c, e.request)));
  /* Có sẵn thì trả ngay. Vài giây sau mới hỏi máy chủ để lần mở sau luôn có file mới nhất, không giành mạng lúc đang mở app */
  e.waitUntil(tra.then(([c, cu]) => cu && new Promise(r => setTimeout(r, 6000)).then(() => lay(c, e.request))).catch(() => { }));
});
