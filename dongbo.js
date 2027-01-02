/* Ghép kết quả học của một em khi học trên nhiều máy, để máy này không ghi đè mất phần làm trên máy kia.
   Mỗi lần lưu: đọc bản trên máy chủ, ghép phần mới làm ở máy này vào, rồi mới ghi lên.
   Máy nhớ "bản gốc" (tdg.<uid>) là bản máy chủ đã ghép lần trước, nhờ vậy biết phần nào là mới. */
"use strict";
const laO = x => !!x && typeof x === "object" && !Array.isArray(x);
const sapXep = x => Array.isArray(x) ? x.map(sapXep) : laO(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sapXep(x[k])])) : x;
const giong = (a, b) => JSON.stringify(sapXep(a)) === JSON.stringify(sapXep(b));
const banSao = x => JSON.parse(JSON.stringify(x));
const SO_DEM = ["lam", "dung", "lan", "n"];
/* g: số ở bản gốc. Không có bản gốc (null) thì lấy số lớn hơn, để không cộng trùng */
const tronSo = (k, a, b, g) => a === b ? a : k === "l" ? Math.min(a, b) : SO_DEM.includes(k) && g !== null ? Math.max(a, b, b + Math.max(0, a - g)) : Math.max(a, b);
/* Một ngày thi đua {c: số câu, p: điểm từ câu 16, t: tổng giá trị mọi câu}. Hai máy cùng làm thì cộng số câu, rồi tính lại điểm */
const giaTri = o => o.t ?? Math.min(o.c, 15) + o.p;
function tronNgay(a, b, g) {
  const c0 = g ? g.c : 0, nhieu = a.c > b.c || a.c === b.c && a.p >= b.p ? a : b, it = nhieu === a ? b : a, them = it.c - c0;
  if (g === null || them <= 0 || nhieu.c <= c0) return { ...nhieu };
  const v = Math.max(them, giaTri(it) - (g ? giaTri(g) : 0)), bu = Math.max(0, 15 - nhieu.c), du = Math.max(0, them - bu);
  return { c: Math.min(300, nhieu.c + them), p: Math.min(40, nhieu.p + Math.ceil(v * du / them * 2) / 2), t: giaTri(nhieu) + v };
}
/* Ghép b (máy chủ) vào a (máy này), sửa ngay trong a. moi: bản máy chủ mới hơn. giu: không mục nào bị coi là đã xóa */
function tronO(a, b, g, moi, giu) {
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k], z = g ? g[k] : undefined;
    if (y === undefined) { if (!giu && z !== undefined && giong(x, z)) delete a[k]; continue; }
    if (x === undefined) { if (giu || z === undefined || !giong(y, z)) a[k] = y; continue; }
    if (k === "ng" && laO(x) && laO(y)) { for (const h of Object.keys(y)) x[h] = x[h] ? tronNgay(x[h], y[h], g ? (z || {})[h] || undefined : null) : y[h]; a[k] = Object.fromEntries(Object.entries(x).sort().slice(-70)); }
    else if (laO(x) && laO(y)) {
      const zz = laO(z) ? z : g ? {} : null;
      if (typeof x.t === "number" && typeof y.t === "number" && x.t !== y.t) { /* hai lần làm khác nhau: giữ lần sau, điểm cao nhất và số lần thì ghép */
        const m = y.t > x.t ? y : x, s = {}; for (const i of ["tot", "lan"]) if (typeof x[i] === "number" && typeof y[i] === "number") s[i] = tronSo(i, x[i], y[i], zz ? zz[i] || 0 : null);
        a[k] = Object.assign(m, s);
      } else tronO(x, y, zz, moi);
    }
    else if (typeof x === "number" && typeof y === "number") a[k] = tronSo(k, x, y, g ? +z || 0 : null);
    else if (Array.isArray(x) && Array.isArray(y) && x.length === y.length && [...x, ...y].every(n => typeof n === "number")) a[k] = x.map((n, i) => Math.max(n, y[i]));
    else if (!giong(y, z) && (moi || giong(x, z))) a[k] = y;
  }
}
/* Danh sách câu sai tối đa 200 câu (theo quy tắc máy chủ). Quá thì bỏ câu cũ nhất, nhưng câu bài học và câu đề thi mỗi bên luôn giữ được ít nhất 100 */
function gonSai(ds, n = 200) {
  if (ds.length <= n) return ds;
  const de = ds.filter(x => x.includes("#")), bai = ds.filter(x => !x.includes("#"));
  const giu = new Set([...bai.slice(0, Math.max(n / 2, n - de.length)), ...de.slice(0, Math.max(n / 2, n - bai.length))]);
  return ds.filter(x => giu.has(x));
}
function tronTD(a, b, g) {
  const moi = (b.cap || 0) > (a.cap || 0), sa = a.sai || [], sb = b.sai || [];
  for (const k of ["bai", "de"]) { a[k] = a[k] || {}; tronO(a[k], b[k] || {}, g ? g[k] || {} : null, moi, true); }
  if (g) { const sg = new Set(g.sai || []), ca = new Set(sa), cb = new Set(sb); a.sai = gonSai([...sa.filter(x => cb.has(x) || !sg.has(x)), ...sb.filter(x => !ca.has(x) && !sg.has(x))]); }
  else a.sai = moi ? [...sb] : sa;
  a.ngay = [...new Set([...(a.ngay || []), ...(b.ngay || [])])].sort().slice(-120); a.cap = Math.max(a.cap || 0, b.cap || 0);
  return a;
}
/* {g: bản gốc, x: bản vừa gửi mà chưa chắc đã tới} */
const khoaGoc = () => "tdg." + S.nguoi.uid;
function ghepTD(xa) {
  const k = nho.doc(khoaGoc(), null), g = k && (k.x && k.x.cap === xa.cap ? k.x : k.g) || null, goc = banSao(xa);
  tronTD(S.td, xa, g); nho.ghi(khoaGoc(), { g: goc }); nho.ghi("td." + S.nguoi.uid, S.td);
}
const noiDungTD = ({ cap, lop, ...x }) => x;
const matMang = e => /unavailable|offline|network|Failed to fetch/i.test(String(e && (e.code || "") + e.message));
let hangDB = Promise.resolve(), choMang = false;
/* Trả về true khi máy chủ đã có đủ. Mất mạng thì trả về false, máy giữ kết quả và gửi lại khi có mạng */
function dongBo() { const u = S.nguoi, p = hangDB.then(() => motLanDB(u)); hangDB = p.catch(() => { }); return p; }
async function motLanDB(u) {
  const con = () => S.nguoi === u && u && !u.gv && S.hoSo && !S.khoaTK && !S.dangXoa; if (!con()) return false;
  let r; try { r = await Kho.tienDoXa(); } catch (e) { if (!matMang(e)) throw e; r = { tam: true }; }
  if (!con()) return false; if (r.tam) { choMang = true; return false; }
  if (r.v) ghepTD(r.v); S.td.lop = S.hoSo.lop;
  if (r.v && r.v.lop === S.td.lop && giong(noiDungTD(S.td), noiDungTD(r.v))) { choMang = false; return true; }
  const x = banSao(S.td), khoa = khoaGoc(); nho.ghi(khoa, { g: r.v ? (nho.doc(khoa, null) || {}).g : null, x });
  const xong = Kho.luuTienDo(x).then(() => true), kip = await Promise.race([xong, new Promise(k => setTimeout(() => k(false), 15000))]);
  if (kip && S.nguoi === u) nho.ghi(khoa, { g: x }); else xong.catch(() => { }); choMang = !kip; return kip;
}
addEventListener("online", () => { if (choMang && S.nguoi) luuXa().catch(() => { }); });
/* Quay lại app sau khi để đó một lúc: lấy phần vừa làm trên máy khác về */
let luucAn = 0;
addEventListener("visibilitychange", () => {
  if (document.hidden) { luucAn = Date.now(); return; }
  if (!S.nguoi || S.nguoi.gv || !S.hoSo || S.khoaTK || Date.now() - luucAn < 6e4) return;
  const u = S.nguoi, cu = JSON.stringify(S.td);
  luuXa().then(() => { if (S.nguoi === u && JSON.stringify(S.td) !== cu && ["hoc", "on", "tiendo", "thidua", "de"].includes(S.man.ten) && !$("#phu").innerHTML && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) { const y = scrollY; ve(); scrollTo(0, y); } }).catch(() => { });
});

/* ---------- Bài làm đề thi đi theo tài khoản, xem lại được trên mọi máy ---------- */
/* de[mã đề].bl = {t: lúc nộp, tl: các câu trả lời cách nhau bằng xuống dòng, dg: "101..." câu đúng sai, d: điểm, s: số giây, b: bản đề, tg: thời gian từng câu} */
const BL_TOI_DA = 60;
const goiBL = (k, t) => ({ t, tl: k.tl.map(x => String(x || "").replace(/\n/g, " ")).join("\n"), dg: k.dung.map(x => x ? 1 : 0).join(""), d: k.diem, s: k.giay || 0, ...(k.b ? { b: k.b } : {}), ...(k.tg ? { tg: k.tg.map(x => x || 0).join(",") } : {}) });
const moBL = m => ({ t: m.t, tl: m.tl.split("\n"), dung: [...m.dg].map(x => x === "1"), diem: m.d, giay: m.s, b: m.b, ...(m.tg ? { tg: m.tg.split(",").map(Number) } : {}) });
const bBL = id => { const m = (S.td.de[id] || {}).bl; return m && typeof m.tl === "string" && typeof m.dg === "string" ? m : null; };
function gonBL() { const ds = Object.values(S.td.de).filter(k => k.bl); if (ds.length > BL_TOI_DA) ds.sort((a, b) => b.bl.t - a.bl.t).slice(BL_TOI_DA).forEach(k => { delete k.bl; }); }
/* Bài đã làm trước khi có chức năng này chỉ nằm trên máy đã làm: mở app trên máy đó một lần là được đưa lên */
function gomBL() {
  let ds = []; try { ds = Object.keys(localStorage); } catch (e) { }
  for (const x of ds) {
    const m = x.match(/^hthung\.(kt|kl)\.(.+)$/), dau = S.nguoi.uid + "."; if (!m || !m[2].startsWith(dau)) continue;
    const id = m[2].slice(dau.length) + (m[1] === "kl" ? "f" : ""), k = nho.doc(x.slice(7), null), cu = S.td.de[id]; if (!k) continue;
    if (m[1] === "kl") { if (cu && !cu.kl && Array.isArray(k.kq)) cu.kl = { t: k.t, kq: k.kq }; continue; }
    if (!Array.isArray(k.tl) || !Array.isArray(k.dung) || vanCu(id, k) || !metaDe(id) || cu && cu.bl) continue;
    (cu || (S.td.de[id] = { tot: k.diem, lan: 1, cuoi: 0 })).bl = goiBL(k, k.t || (cu && cu.cuoi) || 0);
  }
  gonBL();
}
const NHAC_BL = "Bài này em làm trên máy khác. Em mở app một lần trên máy đó, rồi mở lại ở đây là xem được câu đúng, câu sai.";
/* Ô ở mục Tiến độ: các đề làm gần đây, bấm vào là xem câu đúng, câu sai */
function veDeDaLam() {
  const ds = Object.entries(S.td.de).filter(([id, k]) => k.lan && !id.endsWith("f") && metaDe(id)).sort((a, b) => (b[1].cuoi || 0) - (a[1].cuoi || 0)).slice(0, 12); if (!ds.length) return "";
  return `<h2 class="muc" style="margin-top:26px">Đề đã làm</h2><p class="mo">Bấm vào một đề để xem câu đúng, câu sai và lời giải.</p>` + ds.map(([id, k]) => {
    const m = metaDe(id), b = bBL(id), ten = m.ot ? `Đề ${KY[m.ot].ten} số ${soDe(id)}${coDu(id) ? ", " + tenPhan(id) : ""}` : `${m.ten}, ${m.khoi} ${m.ky}`;
    return `<button class="bai" data-a="xemPhan" data-v="${thoat(id)}"><span class="giua"><b>${thoat(ten)}</b><span class="mo">${k.cuoi ? ngayVN(k.cuoi) + ". " : ""}${b ? `Đúng ${[...b.dg].filter(x => x === "1").length}/${b.dg.length} câu` : `Đã làm ${k.lan} lần`}</span></span>›</button>`;
  }).join("");
}
