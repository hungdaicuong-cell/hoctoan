/* Ôn thi học sinh giỏi: chuyên đề, đề tự luyện có bấm giờ, chụp ảnh bài tự luận để AI chấm.
   Nội dung nằm trong thư mục hsg/, mỗi chuyên đề và mỗi đề một tệp, chỉ tải khi mở. */
"use strict";
const HSG = window.HSG_MUC || { cd: [], de: [] };
const cdHSG = id => HSG.cd.find(c => c.id === id), deHSG = id => HSG.de.find(d => d.id === id);
/* Hết giờ thì thêm 10 phút để chụp bài, chỉ khi AI chấm ảnh đã bật */
const themChup = () => chamBat() ? 10 * 60000 : 0, HSG_MAX_ANH = 5;

/* ---------- Đáp số ngắn ---------- */
/* Đọc số học sinh gõ: 3,5  -2  1/4  2√3  √3/2  3π  120°  m = 1/2. Không hiểu thì trả về null */
function tinhSo(s) {
  let i = 0; const c = () => s[i], lay = x => s[i] === x && ++i;
  const tong = () => { let v = tich(); while (c() === "+" || c() === "-") { const d = s[i++], u = tich(); v = d === "+" ? v + u : v - u; } return v; };
  const tich = () => { let v = dau(); for (;;) { if (lay("*")) v *= dau(); else if (lay("/")) v /= dau(); else if (c() && /[\d(√π]/.test(c())) v *= mu(); else return v; } };
  const dau = () => lay("-") ? -dau() : lay("+") ? dau() : mu();
  const mu = () => { const v = goc(); return lay("^") ? Math.pow(v, dau()) : v; };
  const goc = () => {
    if (lay("√")) return Math.sqrt(goc()); if (lay("π")) return Math.PI;
    if (lay("(")) { const v = tong(); if (!lay(")")) throw 0; return v; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) throw 0; i += m[0].length; return +m[0];
  };
  try { const v = tong(); return i === s.length && isFinite(v) ? v : null; } catch (e) { return null; }
}
const gonSo = t => String(t ?? "").normalize("NFC").toLowerCase().replace(/^[^=]*=/, "").replace(/căn( bậc hai)?|sqrt/g, "√").replace(/pi/g, "π").replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/[:÷]/g, "/").replace(/²/g, "^2").replace(/°|độ|%|\s/g, "");
const texSo = t => { let s = String(t).replace(/\$/g, "").replace(/\{,\}/g, ",").replace(/\{?\^\{?\\circ\}?\}?/g, "").replace(/\\pi/g, "π").replace(/\\(left|right|,|;)/g, ""), c; do { c = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))").replace(/\\sqrt\{([^{}]*)\}/g, "√($1)"); } while (s !== c); return s; };
/* Dấu chấm có thể là dấu thập phân hoặc dấu ngăn hàng nghìn: 18.700 */
const cacSo = t => { const s = gonSo(t), o = [s.replace(/,/g, ".")]; if (/\d\.\d{3}(?!\d)/.test(s)) o.push(s.replace(/\.(?=\d{3}(?!\d))/g, "").replace(/,/g, ".")); return o.map(tinhSo).filter(v => v !== null); };
const daSo = da => cacSo(texSo(da))[0];
function dungSo(da, tl) {
  const d = daSo(da), le = (gonSo(tl).match(/^-?\d+[.,](\d{2,})$/) || [])[1]; if (d === undefined) return false;
  return cacSo(tl).some(v => Math.abs(v - d) <= 1e-9 * Math.max(1, Math.abs(d)) || le && Math.abs(d * 1e4 - Math.round(d * 1e4)) > 1e-6 && Math.abs(v - +d.toFixed(Math.min(le.length, 12))) < 1e-12 * Math.max(1, Math.abs(d)) + 1e-13);
}

/* ---------- Kết quả: nằm chung một mục "hsg" trong tiến độ, không lẫn với bài học và đề khác ---------- */
const doiTuong = o => o && typeof o === "object" && !Array.isArray(o) ? o : {};
const kqHSG = bai => { const h = doiTuong((bai || S.td.bai || {}).hsg); return { de: doiTuong(h.de), bt: doiTuong(h.bt) }; };
const suaKQ = () => { const h = kb("hsg"); h.de = doiTuong(h.de); h.bt = doiTuong(h.bt); return h; };
const tongHSG = r => Math.round((soHS(r.n) + (r.l || []).reduce((s, x) => s + soHS(x && x.d), 0)) * 100) / 100;
const conCho = r => (r.l || []).filter(x => x && x.cho).length;
const cauNgan = s => String(s || "").trim().slice(0, 500);

/* ---------- Ảnh bài làm: chỉ giữ trên máy của học sinh ---------- */
const AnhHSG = {
  tam: new Map(),
  mo() { return this.p || (this.p = new Promise(r => { try { const q = indexedDB.open("hthung-hsg", 1); q.onupgradeneeded = () => q.result.createObjectStore("anh"); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); } catch (e) { r(null); } })); },
  async lam(kieu, f) { const db = await this.mo(); return db ? new Promise(r => { try { const t = db.transaction("anh", kieu), q = f(t.objectStore("anh")); t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => r(); } catch (e) { r(); } }) : undefined; },
  k: ma => S.nguoi.uid + "|" + ma,
  co(ma) { return this.tam.get(this.k(ma)); },
  async doc(ma) { const k = this.k(ma); if (!this.tam.has(k)) { const v = await this.lam("readonly", s => s.get(k)); if (!this.tam.has(k)) this.tam.set(k, Array.isArray(v) ? v : []); } return this.tam.get(k); },
  async ghi(ma, ds) { const k = this.k(ma); this.tam.set(k, ds); await this.lam("readwrite", s => ds.length ? s.put(ds, k) : s.delete(k)); },
  async xoaHet() { this.tam.clear(); await this.lam("readwrite", s => s.clear()); }
};

/* ---------- Tải nội dung ---------- */
/* Đề đã rút còn 90 phút có thêm D.r = [[câu giữ lại, điểm, điểm từng bước]]. Bài làm x có x.v là làm theo bản rút, bài cũ không có v thì vẫn mở đủ câu như lúc làm */
const ndRut = {}, ndHSG = (id, x) => { const D = (window.HSG_ND || {})[id]; return D && D.r && x && x.v ? ndRut[id] || (ndRut[id] = { ...D, tl: D.r.map(([i, d, b]) => ({ ...D.tl[i], d, b: D.tl[i].b.map((y, j) => [b[j], ...y.slice(1)]) })) }) : D; }, loiHSG = {}, dangHSG = {};
function choHSG(id, tieu) {
  if (ndHSG(id)) return "";
  if (!dangHSG[id] && !loiHSG[id]) dangHSG[id] = napFile(`hsg/${id}.js`).catch(() => { loiHSG[id] = 1; }).then(() => { delete dangHSG[id]; if (S.nguoi && String(S.man.ten).startsWith("hsg") && [S.man.id, S.man.cd].includes(id)) { ve(); if (S.hsgY) { const y = S.hsgY; S.hsgY = 0; requestAnimationFrame(() => scrollTo(0, y)); } } });
  return khung(`${lui("Quay lại")}<h1>${thoat(tieu)}</h1>`, loiHSG[id] ? `<div class="trong"><h2>Chưa tải được</h2><p>Em kiểm tra mạng rồi thử lại.</p><button class="nut" data-a="hsgTai" data-v="${thoat(id)}">Thử lại</button></div>` : '<p class="mo">Đang tải…</p>');
}

/* ---------- AI chấm bài ---------- */
/* Mã gia sư bản 4 mới biết chấm bài. Biết rồi thì nhớ lại, không hỏi nữa */
let choCham = null;
/* Đã bật hay chưa. Chưa hỏi được máy chủ thì coi như chưa bật, để không hứa với học sinh. THU_TAT_CHAM chỉ dùng khi chạy thử */
const chamBat = () => DUNG_THU ? !window.THU_TAT_CHAM : !!(S.gsCham || nho.doc("gscham", 0));
const hoiCham = () => { if (!chamBat() && !S.hsgHoi) { S.hsgHoi = 1; coCham().then(k => { if (k && /^hsg(cd|de)$/.test(S.man.ten)) { const y = scrollY; ve(); scrollTo(0, y); } }).catch(() => { }); } };
const coCham = () => DUNG_THU ? Promise.resolve(chamBat()) : S.gsCham || nho.doc("gscham", 0) ? Promise.resolve(true) : !CO_GIA_SU ? Promise.resolve(false) : choCham || (choCham = Kho.banGS().then(t => { choCham = null; const k = /chấm bài/.test(t); if (k) { S.gsCham = true; nho.ghi("gscham", 1); } return k; }));
async function goiCham(ma, q, k) {
  const anh = await AnhHSG.doc(ma), h = [...q.de.matchAll(/\[\[anh \| (hsg\/[\w-]+\.png)/g)].slice(0, 2).map(m => m[1]), hinh = [];
  if (!anh.length) throw Error("Chưa có ảnh bài làm.");
  for (const f of h) try { hinh.push((await nhoAnh(await (await fetch(f)).blob())).split(",")[1]); } catch (e) { }
  const p = { ma, khoi: k, de: q.de.replace(/\[\[anh[^\]]*\]\]/g, "(xem hình vẽ của đề)"), buoc: q.b.map(([d, t]) => ({ d, t: t.replace(/\[\[anh[^\]]*\]\]/g, "(hình vẽ)") })), anh: anh.map(a => a.split(",")[1]), hinh };
  const r = await (DUNG_THU ? window.CHAM_THU ? CHAM_THU(p) : chamMau(p) : Kho.hoi({ cham: p }));
  if (!r || !Array.isArray(r.buoc)) throw Error("AI chưa chấm được bài này, em bấm chấm lại nhé.");
  if (r.trangThai !== "cham") throw Error(cauNgan(r.nhanXet) || "AI không đọc được ảnh. Em chụp lại cho rõ rồi gửi lại nhé.");
  const c = q.b.map(([d], i) => Math.min(d, Math.max(0, Math.round(soHS((r.buoc[i] || {}).d) * 20) / 20)));
  return { d: Math.round(c.reduce((a, b) => a + b, 0) * 100) / 100, c, cn: q.b.map((x, i) => cauNgan((r.buoc[i] || {}).n).slice(0, 300)), nx: cauNgan(r.nhanXet), doc: cauNgan(r.docDuoc).slice(0, 900), t: Date.now() };
}
async function chamMau(p) { await new Promise(r => setTimeout(r, 700)); return { trangThai: "cham", docDuoc: "Đây là kết quả mẫu của bản dùng thử, chưa phải AI đọc ảnh thật.", nhanXet: "Kết quả mẫu: em trình bày rõ, cần nêu điều kiện trước khi kết luận.", buoc: p.buoc.map((b, i) => ({ d: i ? b.d / 2 : b.d, n: i ? "Thiếu lập luận ở bước này." : "Đúng." })) }; }

/* Chấm lần lượt từng câu tự luận còn chờ. Mất mạng giữa chừng thì bài vẫn còn, bấm chấm tiếp */
async function chamDe(id) {
  if (S.hsgCham) return; const nd = S.nguoi, r = suaKQ().de[id], D = ndHSG(id, r); if (!D || !r) return;
  const o = S.hsgCham = { id, i: -1 }, lai = () => { if (S.nguoi === nd && S.man.ten === "hsgkq" && S.man.id === id) { const y = scrollY; ve(); scrollTo(0, y); } }; S.hsgLoi = "";
  if (!await coCham()) { S.hsgCham = null; S.hsgKhong = true; return lai(); } S.hsgKhong = false;
  for (let i = 0; i < D.tl.length; i++) {
    if (!r.l[i] || !r.l[i].cho) continue; o.i = i; lai();
    try { const kq = await goiCham(`${id}#${i}`, D.tl[i], deHSG(id).k); if (S.nguoi !== nd || suaKQ().de[id] !== r) break; r.l[i] = kq; r.tot = Math.max(soHS(r.tot), tongHSG(r)); luuTD(true); }
    catch (e) { S.hsgLoi = `Câu ${i + 1}: ${loiMang(e)}`; break; }
  }
  S.hsgCham = null; lai();
}

/* ---------- Đề đang làm ---------- */
const khoaHT = () => "hsgthi." + S.nguoi.uid;
const thiHSG = () => { if (S.htCua !== S.nguoi.uid) { S.htCua = S.nguoi.uid; const t = nho.doc(khoaHT(), null); S.ht = t && deHSG(t.id) ? t : null; } return S.ht; };
const luuHT = () => S.ht ? nho.ghi(khoaHT(), S.ht) : nho.xoa(khoaHT());
const hetHT = t => Date.now() >= t.het, conHT = t => Math.max(0, Math.ceil(((hetHT(t) ? t.het + themChup() : t.het) - Date.now()) / 1000));
async function nopHSG() {
  const t = thiHSG(), D = t && ndHSG(t.id, t); if (!D || S.hsgNop) return; S.hsgNop = true;
  try {
    const anh = await Promise.all(D.tl.map((q, i) => AnhHSG.doc(`${t.id}#${i}`))), h = suaKQ(), cu = h.de[t.id] || {};
    const n = Math.round(D.tn.reduce((s, q, i) => s + (dungSo(q.da, t.tl[i]) ? D.dn : 0), 0) * 100) / 100;
    const r = h.de[t.id] = { ...(t.v ? { v: t.v } : {}), t: Date.now(), p: Math.max(1, Math.round((Math.min(Date.now(), t.het) - t.bd) / 6e4)), a: D.tn.map((q, i) => String(t.tl[i] || "").slice(0, 40)), n, l: D.tl.map((q, i) => anh[i].length ? { cho: 1 } : { trong: 1, d: 0 }), lan: soHS(cu.lan) + 1, tot: Math.max(soHS(cu.tot), n) };
    S.ht = null; luuHT(); dongPhu(); luuTD(true); di("hsgkq", { id: t.id }, true); if (conCho(r)) chamDe(t.id);
  } finally { S.hsgNop = false; }
}
setInterval(() => {
  if (!S.nguoi || S.man.ten !== "hsgthi") return; const t = thiHSG(), o = $("#hsg-gio"); if (!t || !o || !ndHSG(t.id)) return;
  if (Date.now() >= t.het + themChup()) return nopHSG();
  if (hetHT(t) && !o.dataset.het) { const y = scrollY; ve(); scrollTo(0, y); return bao("Hết giờ làm bài. Em còn 10 phút để chụp bài tự luận."); }
  o.textContent = phut(conHT(t));
}, 1000);

/* ---------- Khung ảnh ---------- */
const khungAnh = (ma, khoa) => { if (!AnhHSG.co(ma)) setTimeout(() => napKhungAnh(ma)); return `<div class="hsg-anh" data-ma="${thoat(ma)}"${khoa ? ' data-khoa="1"' : ""}>${trongKhung(ma, AnhHSG.co(ma), khoa)}</div>`; };
function trongKhung(ma, ds, khoa) {
  if (!ds) return '<p class="mo">Đang tải ảnh…</p>'; if (khoa && !ds.length) return "";
  return (ds.length ? `<div class="hsg-ds">${ds.map((a, i) => `<div><button data-a="hsgXem" data-v="${thoat(ma)}|${i}" aria-label="Xem ảnh ${i + 1}"><img src="${thoat(a)}" alt="Trang ${i + 1} bài làm"></button>${khoa ? "" : `<button class="bo" data-a="hsgBo" data-v="${thoat(ma)}|${i}" aria-label="Bỏ ảnh ${i + 1}">✕</button>`}<small>Trang ${i + 1}</small></div>`).join("")}</div>` : "") +
    (khoa || ds.length >= HSG_MAX_ANH ? "" : `<div class="gschup"><label class="nut phu">Chụp bài<input type="file" accept="image/*" capture="environment" data-hanh="${thoat(ma)}"></label><label class="nut phu">Chọn ảnh<input type="file" accept="image/*" multiple data-hanh="${thoat(ma)}"></label></div>`);
}
async function napKhungAnh(ma) { const ds = await AnhHSG.doc(ma); document.querySelectorAll(".hsg-anh").forEach(o => { if (o.dataset.ma === ma) o.innerHTML = trongKhung(ma, ds, !!o.dataset.khoa); }); const n = $("#hsg-nop"); if (n && n.dataset.ma === ma) n.disabled = !ds.length || !!S.hsgBT; }
async function nhanAnhHSG(e) {
  const ma = e.target.dataset && e.target.dataset.hanh; if (!ma) return;
  const tep = [...e.target.files]; e.target.value = ""; let ds = [...await AnhHSG.doc(ma)];
  if (ds.length + tep.length > HSG_MAX_ANH) bao(`Mỗi câu tối đa ${HSG_MAX_ANH} ảnh.`);
  for (const f of tep.slice(0, HSG_MAX_ANH - ds.length)) try { ds.push(await nhoAnh(f, 1800, 1800000)); } catch (x) { bao("Không mở được ảnh này. Em chụp lại hoặc chọn ảnh khác nhé."); }
  await AnhHSG.ghi(ma, ds); if (S.nguoi) napKhungAnh(ma);
}
document.addEventListener("change", nhanAnhHSG);
/* Đang chụp mà màn hình vẽ lại (hết giờ làm bài) thì ô chọn ảnh cũ đã bị gỡ, vẫn phải nhận ảnh */
document.addEventListener("click", e => { if (e.target.dataset && e.target.dataset.hanh) e.target.onchange = x => { if (!x.target.isConnected) nhanAnhHSG(x); }; });
document.addEventListener("input", e => { const m = /^hsg-o-(\d+)$/.exec(e.target.id || ""), t = m && thiHSG(); if (t && !hetHT(t)) { t.tl[+m[1]] = e.target.value.slice(0, 40); luuHT(); chipHSG(); } });
document.addEventListener("keydown", e => { const m = e.key === "Enter" && /^hsg-o-(\d+)$/.exec(e.target.id || ""); if (m) { const o = $("#hsg-o-" + (+m[1] + 1)); o ? o.focus() : e.target.blur(); } });
document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest(".hsg-phim")) e.preventDefault(); });
const chipHSG = () => { const t = thiHSG(); document.querySelectorAll("[data-chip]").forEach(o => o.classList.toggle("lam", !!String(t.tl[+o.dataset.chip] || "").trim())); };

/* ---------- Màn hình ---------- */
const veHSGDo = () => { const t = thiHSG(), d = t && deHSG(t.id); return d ? `<div class="luuy"><b>Em đang làm dở đề học sinh giỏi</b><p style="margin:4px 0 12px">Toán ${d.k}, ${thoat(d.ten)}. ${hetHT(t) ? "Đã hết giờ làm bài." : `Đồng hồ vẫn chạy, còn ${Math.ceil(conHT(t) / 60)} phút.`}</p><button class="nut rong" data-a="hsgTiep">${hetHT(t) ? "Mở để nộp bài" : "Làm tiếp"}</button></div>` : ""; };
const tabHSG = (ds, t) => `<div class="tab" role="tablist">${ds.map(([k, n]) => `<button role="tab" data-a="hsgTab" data-v="${k}" aria-selected="${k === t}">${n}</button>`).join("")}</div>`;
const dongDeHSG = (d, tu) => { const r = kqHSG().de[d.id]; return `<button class="bai" data-a="hsgDe" data-v="${d.id}|${tu}"><span class="giua"><b>${thoat(d.ten.replace(/^Đề kiểm tra: /, ""))}</b><span class="mo">${d.phut} phút, ${d.tn} câu trả lời ngắn, ${d.tl} câu tự luận${r && conCho(r) ? ". Còn câu chờ chấm" : ""}</span></span>${r ? `<b class="dung">${vn(soHS(r.tot))}/20</b>` : "<span>›</span>"}</button>`; };
/* Thẻ "Ôn HSG" trong Toán 10, Toán 11, Toán 12 ở trang đầu */
function veHSG(khoi) {
  const k = +khoi.slice(-2), t = S.hsgT === "de" ? "de" : "cd", bt = kqHSG().bt;
  return `<div class="kieuxem hsg-kieu" role="group" aria-label="Cách ôn">${[["cd", "Ôn chuyên đề"], ["de", "Đề tự luyện"]].map(([v, n]) => `<button data-a="hsgKieu" data-v="${v}" aria-pressed="${v === t}">${n}</button>`).join("")}</div>` + (t === "cd"
    ? HSG.cd.filter(c => c.k === k).map((c, i) => { const n = Object.keys(bt).filter(x => x.startsWith(c.id + ".")).length, p = pt(n, c.bt); return `<button class="bai" data-a="hsgCD" data-v="${c.id}"><span class="giua"><b>${i + 1}. ${thoat(c.ten)}</b><span class="mo">${c.dang} dạng có ví dụ, ${c.bt} bài tự luyện</span></span><span class="vong" style="--p:${p}" aria-label="Đã nộp ${n} trên ${c.bt} bài">${p}%</span></button>`; }).join("")
    : `<h2 class="muc">Đề thi thử cả chương trình</h2>${HSG.de.filter(d => d.k === k && !d.cd).map(d => dongDeHSG(d, "de")).join("")}`);
}
function moHSG(k, t) { S.khoi = "Toán " + k; nho.ghi("khoi", S.khoi); S.hk = "hsg"; S.hsgT = t; di("hoc"); const o = $(".hsg-kieu"); if (o) scrollTo(0, o.getBoundingClientRect().top + scrollY - 70); }
/* pdf/<mã>.pdf cho học sinh, pdf/gv-<mã>.pdf chỉ thầy thấy nút */
const voGhiHSG = c => { const t = tenTep("HSG Toán " + c.k + " " + c.ten); return `<div class="the vo-ghi"><h3>Vở ghi chuyên đề</h3><p class="mo">Có sẵn lý thuyết, đề ví dụ và bài tự luyện, chừa dòng kẻ để em ghi lời giải. In trên giấy A4.</p><a class="nut phu" href="pdf/${c.id}.pdf" download="Vo ghi ${t}.pdf">Tải vở ghi (PDF)</a>${S.nguoi.gv ? `<h3 style="margin-top:18px">Bản viết của thầy</h3><p class="mo">Khổ ngang, có dấu chìm, chừa chỗ để thầy viết khi quay video. Chỉ thầy thấy nút này.</p><a class="nut phu" href="pdf/gv-${c.id}.pdf" download="Ban viet cua thay ${t}.pdf">Tải bản viết của thầy (PDF)</a>` : ""}</div>`; };
const MAN_HSG = {
  hsgcd() {
    const c = cdHSG(S.man.id); if (!c) return MAN.hoc(); const cho = choHSG(c.id, c.ten); if (cho) return cho;
    const D = ndHSG(c.id), t = S.man.tab || "lt", bt = kqHSG().bt; let nh = null;
    const than = {
      lt: () => D.lt.split(/^(?=## )/m).map(p => { const m = p.match(/^## (.+)\n([\s\S]*)$/); return m ? `<h2 class="phan-lt">${thoat(m[1])}</h2>${md(m[2])}` : md(p); }).join("") + `<button class="nut rong" style="margin-top:14px" data-a="hsgTab" data-v="vd">Xem các dạng bài</button>` + voGhiHSG(c),
      vd: () => D.dang.map((g, i) => `<details class="hsg-dang"${i ? "" : " open"}><summary>${thoat(g.ten)}</summary>${g.pp ? `<div class="the"><h3>Cách làm</h3>${md(g.pp)}</div>` : ""}${g.vd.map((v, j) => `<div class="the oly vd"><h3>Ví dụ ${j + 1}</h3>${md(v[0])}<details><summary>Xem lời giải</summary>${md(v[1])}</details></div>`).join("")}</details>`).join(""),
      bt: () => (hoiCham(), chamBat() ? `<p class="mo">Em làm ra giấy trước, chụp nộp để AI chấm, rồi mới xem lời giải.</p>` : `<div class="kq"><strong>${CHUA_BAT}</strong>Các em làm ra giấy trước, rồi tự so với lời giải.</div>`) + D.bt.map(b => { const r = bt[c.id + "." + b.so], dau = b.nh !== nh ? (nh = b.nh) ? `<h2 class="phan-lt">${thoat(nh)}</h2>` : "" : ""; return `${dau}<div class="the" id="bt-${thoat(b.so.replace(/\W/g, "-"))}"><h3>Bài ${thoat(b.so)}${r ? ` <span class="dung">${vn(soHS(r.d))}/10</span>` : ""}</h3>${md(b.de)}${r || chamBat() ? `<button class="nut phu" data-a="hsgBai" data-v="${thoat(b.so)}">${r ? "Xem bài đã chấm" : "Nộp ảnh bài làm"}</button>` : ""}<details><summary>Xem lời giải</summary>${md(b.giai)}</details></div>`; }).join(""),
      kt: () => HSG.de.filter(d => d.cd === c.id).map(d => dongDeHSG(d, "cd")).join("")
    };
    return khung(`${lui("Toán " + c.k + ", ôn HSG")}<h1>${thoat(c.ten)}</h1>`, tabHSG([["lt", "Lý thuyết"], ["vd", "Dạng bài"], ["bt", "Tự luyện"], ["kt", "Kiểm tra"]], t) + than[t]());
  },
  hsgbt() {
    const c = cdHSG(S.man.cd); if (!c) return MAN.hoc(); const cho = choHSG(c.id, c.ten); if (cho) return cho;
    const b = ndHSG(c.id).bt.find(x => x.so === S.man.so); if (!b) return MAN.hoc();
    const ma = c.id + "." + b.so, r = kqHSG().bt[ma], d = S.hsgBT === ma;
    return khung(`${lui("Bài tự luyện")}<p>${thoat(c.ten)}</p><h1>Bài ${thoat(b.so)}</h1>`, `<div class="cauhoi">${md(b.de)}</div>
<section class="the"><h3>Bài làm của em</h3><p class="mo">${NHAC_CHUP}</p>${khungAnh(ma, d)}${S.hsgLoiBT ? `<p class="sai">${thoat(S.hsgLoiBT)}</p>` : ""}${S.hsgKhong ? `<p>${KHONG_CHAM}</p>` : `<button class="nut rong" id="hsg-nop" data-ma="${thoat(ma)}" data-a="hsgNopBai" ${d || !(AnhHSG.co(ma) || []).length ? "disabled" : ""}>${d ? "AI đang chấm, chờ khoảng một phút…" : r ? "Chấm lại" : "Nộp cho AI chấm"}</button>`}</section>
${r ? `<div class="kq"><strong>${vn(soHS(r.d))}/10 điểm</strong>${md(r.nx || "")}${r.cn && r.cn[0] ? md(r.cn[0]) : ""}</div>${docLai(r)}<p class="mo">${AI_SAI}</p>` : ""}<details class="hsg-dang"${r ? " open" : ""}><summary>Xem lời giải</summary>${md(b.giai)}</details>`);
  },
  hsgde() {
    const d = deHSG(S.man.id); if (!d) return MAN.hoc(); const cho = choHSG(d.id, d.ten); if (cho) return cho;
    hoiCham(); const D = ndHSG(d.id, { v: 2 }), r = kqHSG().de[d.id], t = thiHSG(), nay = t && t.id === d.id;
    return khung(`${lui("Quay lại")}<p>Ôn thi học sinh giỏi Toán ${d.k}</p><h1>${thoat(d.ten)}</h1>`,
      `<div class="cot"><div><b>${d.phut}</b><span>phút</span></div><div><b>${d.tn}</b><span>câu trả lời ngắn</span></div><div><b>${d.tl}</b><span>câu tự luận</span></div></div>
<div class="the"><h3>Cách làm bài</h3><ul style="margin:8px 0 0"><li>Trả lời ngắn: ${d.tn} câu, mỗi câu ${vn(D.dn)} điểm. Em gõ đáp số vào ô.</li><li>Tự luận: ${d.tl} câu, tổng ${vn(D.tl.reduce((s, q) => s + q.d, 0))} điểm. Em làm ra giấy${chamBat() ? " rồi chụp ảnh theo từng câu" : ""}.</li><li>${chamBat() ? "Hết giờ, em có thêm 10 phút chỉ để chụp bài." : "Hết giờ thì app tự nộp bài."}</li>${chamBat() ? "<li>Nộp xong, AI đọc ảnh, chấm từng bước và nhận xét.</li>" : ""}</ul></div>${chamBat() ? "" : `<div class="kq"><strong>${CHUA_BAT}</strong>Máy vẫn chấm phần trả lời ngắn. Phần tự luận, nộp bài xong các em tự so với lời giải và tự chấm từng bước. Không cần chụp ảnh.</div>`}` +
      (nay ? `<button class="nut rong" data-a="hsgTiep">Làm tiếp, còn ${Math.ceil(conHT(t) / 60)} phút</button>` : `<button class="nut rong" data-a="hsgBatDau">${r ? "Làm lại từ đầu" : "Bắt đầu làm bài"}</button>`) + (r ? `<button class="nut phu rong" style="margin-top:10px" data-a="hsgKQ" data-v="${d.id}">Xem bài đã làm (${vn(tongHSG(r))}/20)</button><p class="mo" style="margin-top:10px">Đã làm ${soHS(r.lan)} lần, điểm cao nhất ${vn(soHS(r.tot))}/20.</p>` : ""));
  },
  hsgthi() {
    const t = thiHSG(); if (!t) return MAN.hoc(); const d = deHSG(t.id), cho = choHSG(d.id, d.ten); if (cho) return cho; const D = ndHSG(d.id, t), het = hetHT(t);
    return `<div class="thi hsg-thi"><header><button class="lui" data-a="lui">‹ Thoát</button><div style="text-align:center"><b id="hsg-gio"${het ? ' data-het="1"' : ""} style="font-size:20px">${phut(conHT(t))}</b><small>${het ? "chụp bài" : "còn lại"}</small></div><button class="nut" data-a="hsgNop">Nộp bài</button></header><main class="khung">
<p class="mo">Toán ${d.k}. ${thoat(d.ten)}</p>${het ? `<div class="luuy">Hết giờ làm bài, đáp số đã khóa. Em chụp nốt bài tự luận rồi bấm Nộp bài.</div>` : ""}
<div class="luoi hsg-chip">${D.tn.map((q, i) => `<button data-a="hsgToi" data-v="n${i}" data-chip="${i}" class="${String(t.tl[i] || "").trim() ? "lam" : ""}">${i + 1}</button>`).join("")}${D.tl.map((q, i) => `<button data-a="hsgToi" data-v="l${i}" aria-label="Tự luận câu ${i + 1}">TL${i + 1}</button>`).join("")}</div>
<h2 class="phan-lt">Phần I. Trả lời ngắn</h2><p class="mo">Mỗi câu ${vn(D.dn)} điểm. Ví dụ cách gõ: 3,5 hoặc -2 hoặc 1/4 hoặc 2√3.</p>
${D.tn.map((q, i) => `<section class="the" id="n${i}"><h3>Câu ${i + 1}</h3>${md(q.de)}<div class="hsg-tl"><input type="text" id="hsg-o-${i}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" aria-label="Đáp số câu ${i + 1}" placeholder="Đáp số" value="${thoat(t.tl[i] || "")}" ${het ? "disabled" : ""}><div class="hsg-phim">${["√", "π", "/", "-", ",", "(", ")"].map(x => `<button type="button" tabindex="-1" data-a="hsgPhim" data-v="${i}|${x}">${x}</button>`).join("")}</div></div></section>`).join("")}
<h2 class="phan-lt">Phần II. Tự luận</h2><p class="mo">${chamBat() ? NHAC_CHUP : CHUA_BAT + ". Em làm ra giấy, nộp bài xong tự so với lời giải. Chụp ảnh để lưu lại hay không tùy em."}</p>
${D.tl.map((q, i) => `<section class="the" id="l${i}"><h3>Câu ${i + 1} (${vn(q.d)} điểm)</h3>${md(q.de)}${khungAnh(`${d.id}#${i}`)}</section>`).join("")}
<button class="nut rong" data-a="hsgNop">Nộp bài</button></main></div>`;
  },
  hsgkq() {
    const d = deHSG(S.man.id), r = d && kqHSG().de[d.id]; if (!r) return MAN.hoc(); const cho = choHSG(d.id, d.ten); if (cho) return cho;
    const D = ndHSG(d.id, r), c = S.hsgCham && S.hsgCham.id === d.id ? S.hsgCham : null, n = conCho(r), dg = D.tn.filter((q, i) => dungSo(q.da, r.a[i])).length;
    if (!c && S.hsgKhong === undefined) coCham().then(k => { S.hsgKhong = !k; if (S.man.ten === "hsgkq") ve(); });
    return khung(`${lui("Về đề")}<h1>Kết quả</h1><p>Toán ${d.k}. ${thoat(d.ten)}</p>`,
      `<div class="diem"><b>${vn(tongHSG(r))}</b>trên 20 điểm${n ? `, còn ${n} câu tự luận chưa chấm` : ""}</div>
<div class="cot"><div><b>${vn(soHS(r.n))}</b><span>điểm trả lời ngắn, đúng ${dg}/${d.tn} câu</span></div><div><b>${vn(tongHSG(r) - soHS(r.n))}</b><span>điểm tự luận</span></div><div><b>${soHS(r.p)}</b><span>phút làm bài</span></div></div>
${c ? `<div class="kq" role="status"><strong>AI đang chấm${c.i >= 0 ? ` câu tự luận ${c.i + 1}` : ""}…</strong>Mỗi câu khoảng một phút. Em cứ để app mở.</div>` : S.hsgKhong && r.l.some(x => x && !x.c) ? `<div class="kq"><strong>${CHUA_BAT}</strong>Các em tự so với lời giải, rồi bấm vào từng bước đã làm đúng để tự chấm.</div>` : n ? `<div class="kq s"><strong>Còn ${n} câu chưa chấm</strong>${S.hsgLoi ? thoat(S.hsgLoi) : "Ảnh bài làm vẫn còn trên máy em."}<button class="nut rong" style="margin-top:10px" data-a="hsgChamTiep">Chấm tiếp</button></div>` : ""}
<h2 class="phan-lt">Tự luận</h2>${D.tl.map((q, i) => veTLHSG(d, q, r.l[i] || {}, i, c)).join("")}${r.l.some(x => x && x.c && !x.tu) ? `<p class="mo">${AI_SAI}</p>` : ""}
<h2 class="phan-lt">Trả lời ngắn</h2>${D.tn.map((q, i) => { const ok = dungSo(q.da, r.a[i]); return `<details class="hsg-cau"><summary><span>Câu ${i + 1}</span><span class="${ok ? "dung" : "sai"}">${ok ? "Đúng" : String(r.a[i] || "").trim() ? "Sai" : "Bỏ trống"}</span></summary>${md(q.de)}<p>Em trả lời: <b>${thoat(r.a[i] || "bỏ trống")}</b></p>${md("Đáp số: " + q.da)}<div class="the oly vd"><h3>Lời giải</h3>${md(q.giai)}</div></details>`; }).join("")}
<div class="hang" style="margin-top:20px"><button class="nut" data-a="hsgDe" data-v="${d.id}|${S.man.tu || "de"}">Về đề</button></div>`);
  }
};
const NHAC_CHUP = "Chụp đủ sáng, thẳng trang, mỗi ảnh một trang, đúng thứ tự. Chỉ chụp bài làm, không chụp mặt người hay giấy tờ.";
const AI_SAI = "AI có thể chấm nhầm. Em so lại với đáp án, thấy chưa đúng thì hỏi thầy.";
const CHUA_BAT = "Chức năng AI chấm ảnh chưa bật", KHONG_CHAM = CHUA_BAT + ". Các em tự so với lời giải bên dưới.";
const docLai = r => r.doc ? `<details class="hsg-cau"><summary><span>AI đọc bài em như sau</span></summary>${md(r.doc)}</details>` : "";
function veTLHSG(d, q, x, i, c) {
  const cham = Array.isArray(x.c), tu = (x.cho || x.trong) && S.hsgKhong || x.tu;
  return `<section class="the"><h3>Câu ${i + 1} <span class="${cham ? "dung" : "mo"}">${cham ? `${vn(soHS(x.d))}/${vn(q.d)} điểm${x.tu ? ", em tự chấm" : ""}` : S.hsgKhong ? "Em tự chấm" : x.trong ? `Không nộp bài, 0/${vn(q.d)} điểm` : c && c.i === i ? "Đang chấm…" : "Chờ chấm"}</span></h3>${md(q.de)}${khungAnh(`${d.id}#${i}`, true)}
${x.nx ? `<div class="kq"><strong>Nhận xét</strong>${md(x.nx)}</div>` : ""}${docLai(x)}
<details class="hsg-cau"${cham || tu ? " open" : ""}><summary><span>Đáp án và điểm từng bước</span></summary>${q.b.map(([m, t], j) => `<div class="hsg-buoc"><div class="dau">${tu ? `<button class="nut phu" data-a="hsgTu" data-v="${i}|${j}" aria-pressed="${!!(cham && x.c[j])}">${cham && x.c[j] ? "✓ Đã đúng" : "Em làm đúng"}, ${vn(m)} điểm</button>` : cham ? `<b class="${x.c[j] >= m ? "dung" : "sai"}">${vn(soHS(x.c[j]))}/${vn(m)}</b>` : `<b>${vn(m)} điểm</b>`}</div>${cham && x.cn && x.cn[j] ? `<div class="loi-ai">${md(x.cn[j])}</div>` : ""}${md(t)}</div>`).join("")}</details>
${cham && !x.tu && !c ? `<button class="nut phu" data-a="hsgLai" data-v="${i}">Chấm lại câu này</button>` : ""}</section>`;
}
/* Đề kiểm tra chuyên đề chỉ nằm trong chuyên đề đó, đề thi thử nằm ở Đề tự luyện */
const veDS = d => d.cd ? di("hsgcd", { id: d.cd, tab: "kt" }) : moHSG(d.k, "de");
const LUI_HSG = {
  hsgcd: () => moHSG(cdHSG(S.man.id).k, "cd"),
  hsgbt() { const { cd, so } = S.man; di("hsgcd", { id: cd, tab: "bt" }); const o = $("#bt-" + so.replace(/\W/g, "-")); if (o) o.scrollIntoView({ block: "center" }); },
  hsgde: () => veDS(deHSG(S.man.id)),
  hsgthi() { const t = thiHSG(); t ? veDS(deHSG(t.id)) : di("hoc"); if (t && !hetHT(t)) bao("Đồng hồ vẫn chạy. Em mở lại để làm tiếp."); },
  hsgkq: () => di("hsgde", { id: S.man.id, tu: S.man.tu })
};
const LAM_HSG = {
  hsgKieu(v) { S.hsgT = v; const y = scrollY; ve(); scrollTo(0, y); },
  hsgTab(v) { S.man.tab = v; try { history.replaceState({ man: S.man }, ""); } catch (e) { } ve(); if (S.man.ten === "hsgcd") scrollTo(0, 0); },
  hsgTai(v) { delete loiHSG[v]; ve(); }, hsgCD: v => di("hsgcd", { id: v, tab: "lt" }),
  hsgBai(v) { S.hsgLoiBT = ""; di("hsgbt", { cd: S.man.id, so: v }); coCham().then(k => { S.hsgKhong = !k; if (!k && S.man.ten === "hsgbt") ve(); }); },
  hsgDe(v) { const [id, tu] = v.split("|"); di("hsgde", { id, tu }); }, hsgKQ: v => di("hsgkq", { id: v, tu: S.man.tu }), hsgTiep: () => di("hsgthi", { id: thiHSG().id }),
  hsgBatDau() {
    const d = deHSG(S.man.id), t = thiHSG(), r = kqHSG().de[d.id];
    const lam = async () => { for (let i = 0; i < 5; i++) await AnhHSG.ghi(`${d.id}#${i}`, []); if (t && t.id !== d.id) for (let i = 0; i < 5; i++) await AnhHSG.ghi(`${t.id}#${i}`, []); const n = Date.now(); S.ht = { id: d.id, ...(ndHSG(d.id).r ? { v: 2 } : {}), bd: n, het: n + d.phut * 6e4, tl: Array(d.tn).fill("") }; S.htCua = S.nguoi.uid; luuHT(); di("hsgthi", { id: d.id }); };
    t ? xacNhan(`Em đang làm dở đề khác (Toán ${deHSG(t.id).k}, ${deHSG(t.id).ten}). Bỏ đề đó để làm đề này?`, "Bỏ và làm đề này", lam) : r ? xacNhan("Làm lại thì bài và nhận xét lần trước được thay bằng lần này. Điểm cao nhất vẫn giữ.", "Làm lại", lam) : lam();
  },
  hsgToi(v) { const o = $("#" + v); if (o) { scrollTo({ top: o.getBoundingClientRect().top + scrollY - 76, behavior: "smooth" }); } },
  hsgPhim(v) { const i = v.indexOf("|"), o = $("#hsg-o-" + v.slice(0, i)); if (!o || o.disabled) return; o.focus(); o.setRangeText(v.slice(i + 1), o.selectionStart, o.selectionEnd, "end"); o.dispatchEvent(new Event("input", { bubbles: true })); },
  async hsgNop() {
    const t = thiHSG(), D = ndHSG(t.id, t), a = await Promise.all(D.tl.map((q, i) => AnhHSG.doc(`${t.id}#${i}`)));
    const tr = D.tn.filter((q, i) => !String(t.tl[i] || "").trim()).length, sai = D.tn.map((q, i) => String(t.tl[i] || "").trim() && !cacSo(t.tl[i]).length ? i + 1 : 0).filter(Boolean), th = a.map((x, i) => x.length ? 0 : i + 1).filter(Boolean);
    xacNhan([tr ? `Còn ${tr} câu trả lời ngắn bỏ trống.` : "", sai.length ? `Câu ${sai.join(", ")} chưa phải là một số, em xem lại.` : "", th.length && chamBat() ? `Tự luận câu ${th.join(", ")} chưa có ảnh.` : "", "Nộp rồi thì không sửa được nữa. Em nộp bài chứ?"].filter(Boolean).join(" "), "Nộp bài", nopHSG);
  },
  hsgChamTiep: () => chamDe(S.man.id),
  hsgLai(v) { const id = S.man.id; if (S.hsgCham) return bao("AI đang chấm, em chờ một chút."); AnhHSG.doc(`${id}#${v}`).then(a => { if (!a.length) return bao("Ảnh bài làm không có trên máy này."); xacNhan("Chấm lại câu này? Mỗi lần chấm tính một lượt trong ngày.", "Chấm lại", () => { suaKQ().de[id].l[+v] = { cho: 1 }; chamDe(id); }); }); },
  hsgTu(v) { const [i, j] = v.split("|").map(Number), r = suaKQ().de[S.man.id], D = ndHSG(S.man.id, r), q = D.tl[i], x = r.l[i], c = x.tu ? x.c : q.b.map(() => 0); c[j] = c[j] ? 0 : q.b[j][0]; r.l[i] = { tu: 1, c, d: Math.round(c.reduce((a, b) => a + b, 0) * 100) / 100, t: Date.now() }; r.tot = Math.max(soHS(r.tot), tongHSG(r)); luuTD(); const y = scrollY; ve(); scrollTo(0, y); },
  async hsgNopBai() {
    const { cd, so } = S.man, ma = cd + "." + so, b = ndHSG(cd).bt.find(x => x.so === so), nd = S.nguoi; if (S.hsgBT) return bao("AI đang chấm một bài khác, em chờ một chút.");
    S.hsgBT = ma; S.hsgLoiBT = ""; const lai = () => { if (S.nguoi === nd && S.man.ten === "hsgbt" && S.man.so === so) { const y = scrollY; ve(); scrollTo(0, y); } }; lai();
    try { if (!await coCham()) S.hsgKhong = true; else { const r = await goiCham(ma, { de: b.de, b: [[10, b.giai]] }, cdHSG(cd).k); if (S.nguoi === nd) { delete r.doc; const h = suaKQ().bt; h[ma] = r; Object.entries(h).sort((x, y) => y[1].t - x[1].t).slice(60).forEach(([k, x]) => { h[k] = { d: x.d, t: x.t }; }); luuTD(true); } } }
    catch (e) { S.hsgLoiBT = loiMang(e); }
    S.hsgBT = null; lai();
  },
  async hsgXem(v) { const k = v.lastIndexOf("|"), a = (await AnhHSG.doc(v.slice(0, k)))[+v.slice(k + 1)]; if (a) $("#phu").innerHTML = `<div class="nenmo"><div class="tam" role="dialog" aria-modal="true" aria-label="Ảnh bài làm"><div class="dau"><h3>Trang ${+v.slice(k + 1) + 1}</h3><button data-a="dong">Đóng</button></div><div class="hsg-to"><img src="${thoat(a)}" alt="Ảnh bài làm"></div></div></div>`; },
  async hsgBo(v) { const k = v.lastIndexOf("|"), ma = v.slice(0, k); await AnhHSG.ghi(ma, (await AnhHSG.doc(ma)).filter((x, i) => i !== +v.slice(k + 1))); napKhungAnh(ma); }
};
/* ---------- Trang của thầy ---------- */
const viecHSG = bai => { const { de, bt } = kqHSG(bai); return [
  ...Object.entries(de).filter(([id]) => deHSG(id)).map(([id, r]) => { const d = deHSG(id), n = conCho(r); return { k: "h:" + id, ten: d.ten, loai: "HSG Toán " + d.k, chu: `làm ${soHS(r.lan) || 1} lần${n ? `, còn ${n} câu chờ chấm` : ""}`, p: soHS(r.tot) * 5, kq: `${vn(soHS(r.tot))}/20`, t: soHS(r.t) }; }),
  ...Object.entries(bt).filter(([id]) => cdHSG(id.split(".")[0])).map(([id, r]) => { const c = cdHSG(id.split(".")[0]); return { k: "h:" + id, ten: `Bài ${id.slice(c.id.length + 1)}, ${c.ten}`, loai: "HSG Toán " + c.k, chu: "nộp ảnh, AI chấm", p: soHS(r.d) * 10, kq: `${vn(soHS(r.d))}/10`, t: soHS(r.t) }; })]; };
const nhanXetHSG = bai => { const { de, bt } = kqHSG(bai), o = [];
  for (const [id, r] of Object.entries(de)) if (deHSG(id)) (r.l || []).forEach((x, i) => { if (x && x.nx) o.push([`${deHSG(id).ten}, tự luận câu ${i + 1}`, soHS(x.d), x.nx, soHS(x.t)]); });
  for (const [id, r] of Object.entries(bt)) { const c = cdHSG(id.split(".")[0]); if (c && r.nx) o.push([`Bài ${id.slice(c.id.length + 1)}, ${c.ten}`, soHS(r.d), r.nx, soHS(r.t)]); }
  return o.length ? `<h2 class="muc">AI nhận xét bài học sinh giỏi (${o.length})</h2>${o.sort((a, b) => b[3] - a[3]).slice(0, 20).map(([t, d, n]) => `<details class="ks-em"><summary><span><b>${thoat(t)}</b><small>${vn(d)} điểm</small></span><span>›</span></summary>${md(n)}</details>`).join("")}` : ""; };
