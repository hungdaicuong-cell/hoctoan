/* Cho phép mở app khi mất mạng: luôn lấy bản mới nhất, mất mạng thì dùng bản đã lưu */
const KHO = "hoctoan-v26";
const TEP = ["./", "index.html", "chinh-sach.html", "style.css", "fonts.css", "katex.min.js", "config.js", "noidung.js", "onthi.js", "hocki.js", "cauthi.js", "hinh.js", "loi.js", "kho.js", "app.js", "firebase.js", "manifest.webmanifest", "icon-192.png", "logo.png", "logo-nho.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(KHO).then(c => c.addAll(TEP.map(t => new Request(t, { cache: "no-cache" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("hoctoan-") && x !== KHO).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(KHO), cu = await c.match(e.request, { ignoreSearch: true });
    /* no-cache: luôn hỏi máy chủ xem có bản mới, nếu không GitHub cho trình duyệt dùng bản cũ tới 10 phút */
    const mang = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!cu) return mang;
    mang.catch(() => { });
    return Promise.race([mang.catch(() => cu), new Promise(r => setTimeout(() => r(cu), 4000))]);
  })());
});
