/* Giao diện app. Không cần sửa file này. */
"use strict";
const $ = s => document.querySelector(s);
const S = { nguoi: null, hoSo: null, td: null, nd: { bai: {}, video: {}, an: [] }, bai: [], khoi: nho.doc("khoi", null), man: { ten: "hoc" }, lt: null, nhap: {}, mo: {}, thi: null, hsa: "cd", hk: "bai", gsAnh: DUNG_THU || !!nho.doc("gsanh", 0), gsMon: DUNG_THU || !!nho.doc("gsmon", 0), tl: {}, hoi: null, giao: [] };
const APP = CH.tenApp || "Học toán";
const pt = (a, b) => b ? Math.round(a / b * 100) : 0;

function bao(t) { const d = document.createElement("div"); d.textContent = t; $("#bao").append(d); setTimeout(() => d.remove(), 4200); }
function loiMang(e) {
  const c = String(e && (e.code || e.message) || e);
  if (/permission/.test(c)) return "Tài khoản chưa có quyền. Nếu bị khóa, em báo thầy; nếu là thầy, kiểm tra email trong config.js và firestore-rules.txt.";
  if (/unavailable|network|offline|Failed to fetch/i.test(c)) return "Không có mạng. Thử lại khi có kết nối.";
  if (/unauthorized-domain/.test(c)) return "Địa chỉ trang này chưa được thêm vào Firebase (mục Miền được uỷ quyền).";
  if (/popup-blocked/.test(c)) return "Trình duyệt chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên rồi thử lại.";
  if (/popup-closed|cancelled-popup/.test(c)) return "Em chưa chọn tài khoản Gmail.";
  if (/quota|resource-exhausted/.test(c)) return "Hôm nay đã hết lượt miễn phí của máy chủ. Mai thử lại.";
  return e && e.message || "Có lỗi, thử lại sau.";
}
const BT = {
  hoc: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13"/>', on: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4M12 8v4l3 2"/>',
  tiendo: '<path d="M4 20h16M7 16v-4M12 16V6M17 16V9"/>', tk: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',
  lop: '<circle cx="9" cy="8.5" r="3"/><circle cx="17" cy="9.5" r="2.3"/><path d="M3.5 19c.6-3.5 3-5 5.5-5s5 1.5 5.5 5M16 14.5c2.5 0 4 1.5 4.5 4"/>', nd: '<path d="M5 19l1-4L16.5 4.5l3 3L9 18zM14 7l3 3"/>'
};
const bt = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${BT[k]}</svg>`;

/* ---------- Dữ liệu bài học ---------- */
let GOC = [];
function gopBai() {
  const m = new Map(GOC.map(b => [b.id, b]));
  for (const [id, goc] of Object.entries(S.nd.bai)) { const b = docBai(goc).bai[0]; if (b) m.set(id, { ...b, id, rieng: true, coGoc: GOC.some(g => g.id === id) }); }
  S.bai = [...m.values()].map(b => ({ ...b, video: [...new Set([...b.video, ...(S.nd.video[b.id] || [])])], an: S.nd.an.includes(b.id) }));
}
const layBai = id => S.bai.find(b => b.id === id);
const hienBai = () => S.nguoi && S.nguoi.gv ? S.bai : S.bai.filter(b => !b.an);
/* Bài có chương "Đề ôn giữa kì 1", "Đề ôn cuối kì 1"... là đề do thầy thêm, làm trong phòng thi có bấm giờ. Trả về "g1", "g2", "1", "2" hoặc rỗng */
const hkDe = b => { const m = String(b.chuong).normalize("NFC").toLowerCase().match(/^\s*đề.*(giữa|cuối|học)\s*(?:học\s*)?k[ìỳ]\s*([12])\s*$/); return m ? (m[1] === "giữa" || /giữa/.test(m[0]) ? "g" : "") + m[2] : ""; };
const baiHoc = () => hienBai().filter(b => !hkDe(b));
/* Câu dành riêng cho đề thi (cauthi.js) không nằm trong phần luyện của bài học */
const KHO_THI = new Map(docBai(window.CAU_THI || "").bai.flatMap(b => b.cau.map(c => [c.id, c])));
const timCau = id => { if (laCauDe(id)) return cauDe(id); const b = layBai(id.split("~")[0]); return b && (b.cau.find(c => c.id === id) || KHO_THI.get(id) || KHO_CU().get(id)); };
/* Câu trong đề HSA, TSA, THPT có mã "hsa01#7#4": mã đề, vị trí câu, số bản của đề. Đề đã thay câu thì mã cũ hết hiệu lực. Chỉ tìm được câu khi tệp đề đã tải (napSai) */
const laCauDe = id => id.includes("#"), maGoc = id => id.split("#").slice(0, 2).join("#");
const conCauDe = id => { const [d, , b] = id.split("#"); return !!metaDe(d) && !vanCu(d, { b: +b }); };
const cauDe = id => { const [d, i] = id.split("#"), q = conCauDe(id) && ((layDe(d) || { cau: [] }).cau[+i]); return q ? { ...q, id } : undefined; };
const conCau = id => laCauDe(id) ? conCauDe(id) : !!timCau(id);
const thieuSai = (ids = S.td.sai) => [...new Set(ids.filter(x => laCauDe(x) && conCauDe(x)).map(x => x.split("#")[0]))].filter(d => !layDe(d));
async function napSai(ids) { for (const d of thieuSai(ids)) await napDe(d); }
/* Câu luyện đã thay bằng câu khó hơn (từ bản 52): chỉ còn dùng cho đề bản cũ và mục Ôn câu sai */
let khoCu = null;
const KHO_CU = () => khoCu || (khoCu = new Map(docBai(window.CAU_CU || "").bai.flatMap(b => b.cau.map(c => [c.id, c]))));
/* Câu khó để lượt ôn chương nào cũng có */
const KHO_KHO = new Set(Object.entries(window.CAU_KHO || {}).flatMap(([b, s]) => s.split(" ").map(h => b + "~" + h)));

/* ---------- Tiến độ ---------- */
const kb = id => S.td.bai[id] || (S.td.bai[id] = { lam: 0, dung: 0, tot: 0, lan: 0 });
let henLuu = null;
function luuTD(ngay) {
  S.td.cap = Date.now(); const h = homNay();
  if (!S.td.ngay.includes(h)) S.td.ngay = [...S.td.ngay, h].slice(-120);
  nho.ghi("td." + S.nguoi.uid, S.td); clearTimeout(henLuu);
  if (S.nguoi.gv) return;
  const gui = () => { henLuu = null; luuXa().catch(e => bao(loiMang(e))); };
  ngay ? gui() : henLuu = setTimeout(gui, 20000);
}
addEventListener("visibilitychange", () => { if (!document.hidden && S.nguoi && S.hoSo && S.hoSo.cho) vaoApp(S.nguoi); });
addEventListener("visibilitychange", () => { if (document.hidden && henLuu) { clearTimeout(henLuu); henLuu = null; luuXa().catch(() => { }); } });
function chuoiNgay() { let n = 0; const d = new Date(); if (!S.td.ngay.includes(homNay(d))) d.setDate(d.getDate() - 1); while (S.td.ngay.includes(homNay(d))) { n++; d.setDate(d.getDate() - 1); } return n; }

/* ---------- Điều hướng ---------- */
function di(ten, x = {}, thay) {
  S.man = { ten, ...x };
  try { history[thay ? "replaceState" : "pushState"]({ man: S.man }, ""); } catch (e) { }
  ve(); scrollTo(0, 0);
}
addEventListener("popstate", e => {
  if ($("#phu").innerHTML) { dongPhu(); try { history.pushState({ man: S.man }, ""); } catch (_) { } return; }
  if (S.nguoi && e.state && e.state.man) { S.man = e.state.man; if (S.man.ten === "lam" && !S.lt || S.man.ten === "giao" && !S.nhapGiao || S.man.ten === "kslam" && !(S.ks && S.ks.ids) || ["giaoct", "kslop", "hs1", "theobai"].includes(S.man.ten) && !S.hs || ["thi", "kqthi", "xemcau"].includes(S.man.ten) && !layDe(S.man.ten === "thi" ? S.thi && S.thi.de : S.man.id) || S.man.ten === "thi" && !S.thi) S.man = { ten: "hoc" }; ve(); scrollTo(0, 0); }
});
const TAB = () => S.nguoi.gv ? [["hoc", "Bài học"], ["lop", "Lớp"], ["nd", "Nội dung"], ["tk", "Tài khoản"]] : [["hoc", "Học"], ["on", "Ôn câu sai"], ["tiendo", "Tiến độ"], ["tk", "Tài khoản"]];
const khung = (dau, than, day = true) => `<header class="bang"><div>${dau}</div></header><main class="khung">${day && S.moi ? `<button class="luuy tl" data-a="napMoi"><b>App có bản mới</b><br>Bấm vào đây để cập nhật.</button>` : ""}${than}</main>` +
  (day ? `<nav class="day">${TAB().map(([k, t]) => `<button data-a="tab" data-v="${k}" ${S.man.ten === k ? 'aria-current="page"' : ""}>${bt(k)}${t}${k === "lop" && soViec() ? `<i class="so-cho" aria-label="${soViec()} việc cần xem">${soViec()}</i>` : ""}</button>`).join("")}</nav>` : "");
const soViec = () => (S.cho || []).length + (S.hoi ? gomHoi().length : 0) + dxCho().length;
const lui = t => `<button class="lui" data-a="lui">‹ ${t}</button>`;

/* ---------- Các màn hình ---------- */
const trongZalo = () => /Zalo|FBAN|FBAV|FB_IAB|Instagram|Messenger|; wv\)/i.test(navigator.userAgent);
/* Lý thuyết chia theo phần: "## Phần 1. Tên (ví dụ 1, 2)" thì ví dụ hiện ngay dưới phần đó */
/* Ví dụ đã nằm trong lý thuyết thì không lặp lại ở thẻ riêng. Bài nào còn ví dụ chưa gắn vào phần nào thì vẫn có thẻ Ví dụ, chỉ gồm các ví dụ đó */
const vdLe = b => { const co = new Set([...String(b.lythuyet || "").matchAll(/^## .+? \(ví dụ ([\d, ]+)\)$/gm)].flatMap(m => m[1].split(",").map(x => +x - 1))); return b.vidu.map((v, i) => [v, i]).filter(([, i]) => !co.has(i)); };
const theVD = (v, i) => `<div class="the oly vd"><h3>Ví dụ ${i + 1}</h3>${md(v.de)}<details><summary>Xem lời giải</summary>${md(v.giai)}</details></div>`;
const lyThuyet = b => b.lythuyet.split(/^(?=## )/m).map(p => {
  const m = p.match(/^## (.+?)(?: \(ví dụ ([\d, ]+)\))?\n([\s\S]*)$/); if (!m) return md(p);
  return `<h2 class="phan-lt">${thoat(m[1])}</h2>${md(m[3])}${(m[2] || "").split(",").map(x => +x - 1).filter(x => b.vidu[x]).map(x => theVD(b.vidu[x], x)).join("")}`;
}).join("");
const VO_GHI = new Set();
/* chuyên đề có sẵn bản viết khổ ngang pdf/gv-<mã bài>.pdf */
const CO_BAN_VIET = b => VO_GHI.has(b.id) && /^(Ôn thi (HSA|TSA)|Toán 1[0-2])$/.test(b.khoi);
const tenTep = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^\w ]+/g, " ").replace(/ +/g, " ").trim();
const MAN = {
  vao() {
    const nut = DUNG_THU
      ? `<button class="nut rong" data-a="vao" data-v="hs">Xem như học sinh</button><button class="nut rong vien" data-a="vao" data-v="gv">Xem như giáo viên</button><p class="nho" style="margin:6px 0 0">Bản dùng thử: chưa nối Gmail, dữ liệu chỉ lưu trên máy này.</p>`
      : trongZalo()
        ? `<div class="luuy"><b>Mở bằng Chrome hoặc Safari để đăng nhập</b><br>Google không cho đăng nhập Gmail trong Zalo hay Facebook. Bấm dấu ⋯ ở góc màn hình, chọn “Mở bằng trình duyệt”, hoặc chép link dưới đây.</div><button class="nut rong" data-a="chepLink">Chép link app</button>`
        : `<button class="nut rong" data-a="vao"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>Đăng nhập bằng Gmail</button>`;
    return `<div class="cua"><div class="duoi"><img class="logo" src="logo.png" alt="Logo Thầy Hưng CMA" width="230" height="230"><h1>${thoat(APP)}</h1><p>Tự học Toán 10, 11, 12 từ cơ bản và luyện đề HSA, TSA, THPT có bấm giờ.</p>${veCNVao()}${nut}<p class="chan"><a class="lk" href="chinh-sach.html">Chính sách bảo mật</a></p></div></div>`;
  },
  dangky() {
    return `<header class="bang"><div><h1>Chào em!</h1><p>Điền một lần, lần sau mở app là học luôn.</p></div></header><main class="khung">${veCNNham()}<form data-f="dangky">
<label class="o"><span>Họ và tên</span><input type="text" id="dk-ten" required minlength="2" maxlength="60" autocomplete="name" value="${thoat(S.nguoi.ten)}"></label>
<label class="o"><span>Mã lớp thầy gửi</span><input type="text" id="dk-lop" required maxlength="20" autocapitalize="characters" autocomplete="off">${DUNG_THU ? "<small>Bản dùng thử: nhập TOAN11A1</small>" : ""}</label>
<div class="the"><h3>App lưu những gì?</h3><p style="margin-top:6px">Họ tên, địa chỉ Gmail, lớp và kết quả luyện tập, để thầy theo dõi việc học. Bạn cùng lớp chỉ thấy tên và điểm chăm học trên bảng thi đua, em có thể ẩn tên bất cứ lúc nào.${CO_GIA_SU ? " Gia sư trong app là máy (AI), không phải người. Thầy có thể xem lại câu hỏi em gửi gia sư." : ""} Em có thể tự xóa tài khoản và dữ liệu trong mục Tài khoản.</p><p style="margin-top:8px"><a class="lk" href="chinh-sach.html">Đọc chính sách bảo mật</a></p></div>
<label class="dk"><input type="checkbox" id="dk-dy" required><span>Em và bố mẹ (người giám hộ) đã đọc chính sách bảo mật và đồng ý cho app lưu, dùng các thông tin trên để theo dõi việc học.</span></label>
<button class="nut rong">Bắt đầu học</button></form><p style="text-align:center;margin-top:8px"><button class="mo" data-a="ra">Dùng Gmail khác</button></p></main>`;
  },
  cho: () => `<div class="khung trong"><h2>Đang chờ thầy duyệt</h2><p>Em <b>${thoat(S.hoSo.ten)}</b> đã đăng ký lớp ${thoat(S.hoSo.lop)} bằng Gmail ${thoat(S.nguoi.email)}.</p><p>Em nhắn thầy để được duyệt. Duyệt xong, em mở lại app hoặc bấm nút dưới đây là vào học được.</p><button class="nut" data-a="tailai">Kiểm tra lại</button>${DUNG_THU ? `<p style="margin-top:14px"><button class="nut phu" data-a="thuduyet">Bản dùng thử: giả làm thầy duyệt</button></p>` : ""}<p style="margin-top:14px"><button class="mo" data-a="ra">Dùng Gmail khác</button></p><p><button class="mo" data-a="xoatk">Xóa đăng ký của em</button></p></div>`,
  hethan: () => `<div class="khung trong"><h2>Tài khoản đã hết hạn</h2><p>Hạn sử dụng của em đã hết từ ngày ${ngayVN(S.hoSo.han)}. Em nhắn thầy để gia hạn hoặc để xóa tài khoản.</p><p>Kết quả học của em vẫn được giữ nguyên.</p><button class="nut" data-a="tailai">Kiểm tra lại</button><p style="margin-top:14px"><button class="mo" data-a="ra">Đăng xuất</button></p></div>`,
  khoa: () => `<div class="khung trong"><h2>Tài khoản đang bị khóa</h2><p>Em liên hệ thầy để mở lại hoặc để xóa tài khoản.</p><button class="nut phu" data-a="ra">Đăng xuất</button></div>`,
  hoc() {
    const ds = baiHoc().filter(b => b.khoi === S.khoi), ch = [...new Set(ds.map(b => b.chuong))];
    const gan = ds.filter(b => (S.td.bai[b.id] || {}).lam).pop(), chMo = Math.max(0, gan ? ch.indexOf(gan.chuong) : 0);
    const ten = (S.hoSo ? S.hoSo.ten : S.nguoi.ten).trim().split(/\s+/).pop(), n = chuoiNgay();
    const loi = S.nguoi.gv ? "Thầy xem app đúng như học sinh thấy." : n > 1 ? `Em đã học ${n} ngày liên tiếp.` : S.td.ngay.length ? "Hôm nay làm một bài nhé." : "Chọn một bài để bắt đầu.", nhacHan = !S.nguoi.gv && S.hoSo.han && conNgay(S.hoSo.han) <= 15 ? `<div class="luuy">Tài khoản của em còn ${conNgay(S.hoSo.han)} ngày. Em nhắn thầy để gia hạn.</div>` : "";
    return khung(`<div class="chao"><img src="logo-nho.png" alt="" width="56" height="56"><div><h1>${S.nguoi.gv ? thoat(APP) : "Chào " + thoat(ten)}</h1><p>${loi}</p></div></div>${chonKhoi()}`,
      veCNBao() + nhacHan + veDXBao() + veThiDo() + veHSGDo() + veGSDau() + veKS("tren") + veHomNay() + veKS("duoi") + veThiDua() + `<div class="tab" role="tablist">${(laOT(S.khoi) ? [["cd", "Ôn theo chuyên đề"], ["de", "Đề ôn tập"]] : [["bai", "Bài học"], ["1", "Học kì 1"], ["2", "Học kì 2"], ["hsg", "Ôn HSG"]]).map(([k, t]) => `<button role="tab" data-a="${laOT(S.khoi) ? "tabhsa" : "tabhk"}" data-v="${k}" aria-selected="${k === (laOT(S.khoi) ? S.hsa : S.hk)}">${t}</button>`).join("")}</div>` + (laOT(S.khoi) && S.hsa === "de" ? dsDe() : !laOT(S.khoi) && S.hk === "hsg" ? veHSG(S.khoi) : !laOT(S.khoi) && S.hk !== "bai" ? dsHK(S.khoi, S.hk) : ch.map((c, ci) => {
        const trong = ds.filter(b => b.chuong === c), khoa = S.khoi + c, mo = S.mo[khoa] ?? (ci === chMo);
        return `<h2 class="chuong"><button data-a="chuong" data-v="${thoat(khoa)}" aria-expanded="${mo}"><span>${thoat(c)}</span><small>${trong.length} bài</small></button></h2>` + (mo ? `<div class="trong-chuong">` + trong.map(b => {
          const k = S.td.bai[b.id], p = k && b.cau.length ? Math.min(100, pt(k.tot, b.cau.length)) : 0;
          const ph = [b.cau.length && b.cau.length + " câu luyện", b.video.length && b.video.length + " video", b.an && "đang ẩn"].filter(Boolean).join(", ");
          return `<button class="bai" data-a="bai" data-v="${thoat(b.id)}"><span class="giua"><b>${thoat(b.ten)}</b><span class="mo">${ph}</span></span><span class="vong" style="--p:${p}" aria-label="Kết quả tốt nhất ${p}%">${p}%</span></button>`;
        }).join("") + "</div>" : "");
      }).join("") || `<div class="trong"><h2>Chưa có bài</h2><p>Thầy đang soạn phần này.</p></div>`) + veDXMoi());
  },
  bai() {
    const b = layBai(S.man.id); if (!b) return MAN.hoc();
    const t = S.man.tab || "lt", tabs = [["lt", vdLe(b).length < b.vidu.length ? "Lý thuyết và ví dụ" : "Lý thuyết"], ["vd", "Ví dụ"], ["video", "Video"]].filter(([k]) => k === "lt" ? b.lythuyet : k === "vd" ? vdLe(b).length : b.lythuyet || b.video.length);
    const than = {
      lt: () => lyThuyet(b),
      vd: () => vdLe(b).map(([v, i]) => theVD(v, i)).join(""),
      video: () => !b.video.length ? `<div class="trong"><h2>Chưa có video</h2><p>${S.nguoi.gv ? "Quay xong, thầy dán link YouTube là học sinh xem được ngay." : "Thầy đang quay video bài này. Em đọc lý thuyết và làm ví dụ trước nhé."}</p>${S.nguoi.gv ? `<button class="nut" data-a="suand" data-v="${thoat(b.id)}">Gắn video</button>` : ""}</div>` : b.video.map((v, i) => DUNG_THU ? `<p><a class="nut phu rong" href="https://www.youtube.com/watch?v=${maYT(v)}" target="_blank" rel="noopener">Mở video ${i + 1} trên YouTube</a></p>` : `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${maYT(v)}?rel=0" title="Video ${i + 1}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe><p><a class="mo" href="https://www.youtube.com/watch?v=${maYT(v)}" target="_blank" rel="noopener">Không xem được? Mở trên YouTube</a></p>`).join("")
    };
    const tt = tabs.some(x => x[0] === t) ? t : (tabs[0] || [])[0];
    return khung(`${lui("Danh sách bài")}<h1>${thoat(b.ten)}</h1><p class="nho">${thoat(b.khoi)}, ${thoat(b.chuong)}</p>`,
      `<div class="tab" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-a="tabbai" data-v="${k}" aria-selected="${k === tt}">${n}</button>`).join("")}</div>${tt ? than[tt]() : ""}
<div class="hang" style="margin-top:22px">${baiDo(b.id) ? `<button class="nut" data-a="lamTiep" data-v="${thoat(b.id)}">Làm tiếp câu ${Math.min(baiDo(b.id).kq.length + 1, b.cau.length)}/${b.cau.length}</button><button class="nut phu" data-a="lam" data-v="${thoat(b.id)}">Làm lại từ câu 1</button>` : b.cau.length ? `<button class="nut" data-a="lam" data-v="${thoat(b.id)}">Luyện ${b.cau.length} câu</button>` : ""}${CO_GIA_SU ? `<button class="nut phu" data-a="moGS" data-v="${thoat(b.id)}">Hỏi gia sư AI</button>` : ""}</div>${VO_GHI.has(b.id) ? `<div class="the vo-ghi"><h3>Vở ghi bài</h3><p class="mo">Có sẵn lý thuyết và đề ví dụ giống trên video, chừa dòng kẻ để em ghi lời giải. In trên giấy A4.</p><a class="nut phu" href="pdf/${thoat(b.id)}.pdf" download="Vo ghi ${thoat(tenTep(b.khoi + " " + b.ten))}.pdf">Tải vở ghi (PDF)</a>${S.nguoi.gv && CO_BAN_VIET(b) ? `<h3 style="margin-top:18px">Bản viết của thầy</h3><p class="mo">Khổ ngang, có dấu chìm, chừa chỗ để thầy viết khi quay video. Chỉ thầy thấy nút này.</p><a class="nut phu" href="pdf/gv-${thoat(b.id)}.pdf" download="Ban viet cua thay ${thoat(tenTep(b.khoi + " " + b.ten))}.pdf">Tải bản viết của thầy (PDF)</a>` : ""}</div>` : ""}`);
  },
  lam() {
    const L = S.lt; if (L.i >= L.ds.length) return MAN.xong(); if (L.xem !== L.i) { L.xem = L.i; L.bd = Date.now(); L.mb = undefined; }
    const q = L.ds[L.i], r = L.kq[L.i], tl = L.tl;
    const de = laCauDe(q.id) && metaDe(q.id.split("#")[0]);
    let y = "";
    if (q.loai === "TN") y = q.y.map((t, i) => { const c = "ABCD"[i]; return `<button class="chon ${r ? (q.da.split("|").includes(c) ? "d" : c === r.tl ? "s" : "") : ""}" data-a="tn" data-v="${c}" aria-pressed="${tl === c}" ${r ? "disabled" : ""}><i>${c}</i>${md(t)}</button>`; }).join("");
    if (q.loai === "DS") y = q.y.map((t, i) => `<div class="ds">${md((q.y.length > 1 ? "abcde"[i] + ") " : "") + t)}<div class="cap">${["Đ", "S"].map(c => `<button data-a="ds" data-v="${i}${c}" aria-label="Ý ${"abcde"[i]}: ${c === "Đ" ? "đúng" : "sai"}" aria-pressed="${tl[i] === c}" class="${r ? (c === q.da[i] ? "d" : tl[i] === c ? "s" : "") : ""}" ${r ? "disabled" : ""}>${c}</button>`).join("")}</div></div>`).join("");
    if (q.loai === "TLN") y = `<label class="o"><span>Đáp án của em</span><input type="text" id="tln" autocomplete="off" value="${thoat(tl)}" ${r ? "disabled" : ""} placeholder="Ví dụ: 3,5 hoặc -2 hoặc 1/4"></label>`;
    if (q.loai === "DT") y = `<label class="o"><span>Đáp án của em</span><input type="text" id="tln" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" value="${thoat(tl)}" ${r ? "disabled" : ""} placeholder="Gõ đáp án"></label>`;
    if (q.loai === "CN") y = q.y.map((t, i) => { const c = "ABCDE"[i], e = tl.includes(c); return `<button class="chon nhieu ${r ? (q.da.includes(c) ? "d" : e ? "s" : "") : ""}" data-a="nhieu" data-v="${c}" aria-pressed="${e}" ${r ? "disabled" : ""}><i>${e ? "✓" : c}</i>${md(t)}</button>`; }).join("");
    const hai = de && laHai(de), dau = de ? `<p class="mo" style="margin-bottom:10px">${thoat(tenHoi(maGoc(q.id)))}</p>${q.nhom ? `<p class="phan">${thoat(q.nhom)}</p>` : ""}${q.chung ? `<details class="xembai" ${L.mb ?? !hai ? "open" : ""}><summary>${hai && de.phan === "k" ? "Xem tình huống" : "Xem bài đọc, dữ liệu của câu này"}</summary>${md(q.chung)}</details>` : ""}` : "";
    const n = q.loai === "DS" && r ? yDung(q, r.tl) : 0;
    const kq = !r ? L.hd && L.hd[L.i] ? veNhanh(q) : "" : `<div class="kq ${r.dung ? "" : "s"}"><strong>${r.dung ? "Đúng rồi!" : q.loai === "DS" ? `Đúng ${n}/${q.da.length} ý` : "Chưa đúng"}</strong>${q.loai === "DS" ? de && de.ot !== "thpt" ? "" : `Theo cách chấm thi tốt nghiệp: ${String(diemDS(n)).replace(".", ",")} điểm.` : r.dung ? "" : q.loai === "KT" ? `Đáp án: ${md(daChu(q, q.da))}` : `Đáp án: ${thoat(q.loai === "CN" ? daChu(q, q.da) : q.da.split("|")[0])}`}</div><div class="the oly vd"><h3>Lời giải</h3>${md(q.giai || "Bài này chưa có lời giải.")}</div>${nutHoi(maGoc(q.id), !!(de && de.phan))}`;
    const san = q.loai === "TN" || q.loai === "CN" ? tl : q.loai === "DS" ? !tl.includes("_") : q.loai === "KT" ? xongCau(tl) : true;
    return khung(`${lui("Thoát")}<h2>${thoat(L.ten)}</h2><p class="nho">Câu ${L.i + 1} trên ${L.ds.length}, ${{ TN: "chọn một phương án", DS: "chọn đúng hoặc sai cho từng ý", TLN: "điền đáp số", CN: "chọn tất cả các đáp án đúng", KT: "kéo thả vào chỗ trống", DT: "điền từ hoặc cụm từ" }[q.loai]}</p><div class="tien"><i style="width:${(L.i + (r ? 1 : 0)) / L.ds.length * 100}%"></i></div>`,
      `${dau}${q.loai === "KT" ? veKT(q, tl, !!r) : `<div style="margin-bottom:16px;font-size:17px">${md(q.de)}</div>`}${y}${kq}<div class="hang" style="margin-top:18px">${r ? `<button class="nut" data-a="tiep">${L.i + 1 < L.ds.length ? "Câu tiếp theo" : "Xem kết quả"}</button>` : `<button class="nut" data-a="traloi" ${san ? "" : "disabled"}>Trả lời</button>`}${CO_GIA_SU && (!r || S.nguoi.gv) && (!de || !de.phan || S.gsMon) ? `<button class="nut phu" data-a="moGS">${r ? "Hỏi gia sư AI" : "Xin gợi ý"}</button>` : ""}</div>${r || de || L.hd && L.hd[L.i] ? "" : `<button class="nut phu rong kb" data-a="khongBiet">Em không biết</button>`}`, false);
  },
  xong() {
    const L = S.lt, d = L.kq.filter(r => r.dung).length, n = L.ds.length;
    const saiDS = L.ds.filter((q, i) => !L.kq[i].dung);
    return khung(`<h1>Kết quả</h1><p>${thoat(L.ten)}</p>`,
      `<div class="diem"><b>${d}/${n}</b>câu đúng</div><p style="text-align:center">${d === n ? "Em làm đúng hết. Sang bài mới thôi!" : L.on ? "Câu nào còn sai vẫn nằm trong mục Ôn câu sai." : "Câu sai đã được đưa vào mục Ôn câu sai để em làm lại."}${soKB(L) ? ` Có ${soKB(L)} câu em đã xem hướng dẫn, em nên làm lại mà không xem.` : ""}</p>
${saiDS.length ? `<h3 style="margin:20px 0 6px">Câu cần xem lại</h3>${saiDS.map(q => `<div style="padding:10px 0;border-bottom:1px solid var(--ke)">${md(q.de)}</div>`).join("")}` : ""}
<div class="hang" style="margin-top:22px"><button class="nut" data-a="${L.ve ? "lui" : L.on ? "tab" : "lam"}" data-v="${L.on ? "on" : thoat(L.id)}">${L.on ? "Xong" : "Làm lại cả bài"}</button><button class="nut phu" data-a="tab" data-v="hoc">Danh sách bài</button></div>`, false);
  },
  on() {
    const { ids, nhom, loc } = saiLoc(), ds = ids.map(timCau).filter(Boolean), cho = thieuSai(ids).length;
    if (cho && !S.loiSai && !S.choSai) { S.choSai = true; napSai(ids).catch(() => { S.loiSai = true; }).then(() => { S.choSai = false; if (S.man.ten === "on" && S.nguoi) { const y = scrollY; ve(); scrollTo(0, y); } }); }
    const tai = !cho ? "" : S.loiSai ? `<div class="luuy"><p>Chưa tải được ${ids.length - ds.length} câu sai trong đề thi. Em kiểm tra mạng rồi bấm tải lại.</p><button class="nut phu" data-a="taiSai">Tải lại</button></div>` : '<p class="mo">Đang tải câu sai trong đề thi…</p>';
    return khung("<h1>Ôn câu sai</h1><p>Làm đúng lại câu nào thì câu đó rời khỏi danh sách.</p>", (cuaEm().length ? `<button class="luuy tl" data-a="hoiCua"><b>Câu em hỏi thầy (${cuaEm().length})</b><br>${hoiMoi() ? `Thầy vừa trả lời ${hoiMoi()} câu.` : "Xem câu đã gửi và câu thầy đã trả lời."}</button>` : "") + (nhom.length > 1 ? `<div class="loc" role="group" aria-label="Nguồn câu sai">${[["", "Tất cả", S.td.sai.filter(conCau).length], ...nhom.map(([t, n]) => [t, t, n])].map(([v, t, n]) => `<button data-a="locSai" data-v="${v}" aria-pressed="${v === loc}">${t} (${n})</button>`).join("")}</div>` : "") + tai + (cho && !ds.length ? "" : ds.length
      ? `<button class="nut rong" data-a="onsai">Ôn ${Math.min(10, ds.length)} câu${ds.length > 10 ? ` (còn ${ds.length} câu)` : ""}</button><div style="margin-top:18px">${ds.slice(0, 30).map(q => `<div style="padding:12px 0;border-bottom:1px solid var(--ke)"><span class="mo">${thoat(laCauDe(q.id) ? tenHoi(maGoc(q.id)) : layBai(q.id.split("~")[0]).ten)}</span>${md(q.de)}</div>`).join("")}</div>`
      : `<div class="trong"><h2>Không có câu sai nào</h2><p>Khi luyện tập hoặc làm đề, câu em làm sai sẽ nằm ở đây.</p><button class="nut" data-a="tab" data-v="hoc">Đi luyện tập</button></div>`));
  },
  tiendo() {
    const v = Object.values(S.td.bai), lam = v.reduce((s, k) => s + k.lam, 0), dung = v.reduce((s, k) => s + k.dung, 0);
    return khung("<h1>Tiến độ</h1><p>Phần trăm mỗi khối tính theo lần làm tốt nhất của từng bài.</p>",
      `<div class="cot"><div><b>${lam}</b><span>câu đã làm</span></div><div><b>${pt(dung, lam)}%</b><span>làm đúng</span></div><div><b>${chuoiNgay()}</b><span>ngày liên tiếp</span></div></div>` +
      KHOI.map(k => { const ds = baiHoc().filter(b => b.khoi === k && b.cau.length); if (!ds.length) return ""; const p = Math.round(ds.reduce((s, b) => s + Math.min(1, ((S.td.bai[b.id] || {}).tot || 0) / b.cau.length), 0) / ds.length * 100); return `<div style="display:flex;justify-content:space-between"><b>${k}</b><span>${p}%</span></div><div class="bar"><i style="width:${p}%"></i></div>`; }).join("") +
      (layKS() ? `<h2 style="margin:26px 0 8px">Lộ trình</h2>` + veKS("duoi") : S.nguoi.gv ? "" : `<button class="nut phu rong" style="margin-top:12px" data-a="ksMo">Kiểm tra trình độ, nhận lộ trình học</button>`) + veDeDaLam() + veYeu());
  },
  tk() {
    return khung(`<h1>Tài khoản</h1><p>${thoat(S.nguoi.email)}</p>`,
      (S.nguoi.gv ? "" : `<form data-f="ten"><label class="o"><span>Họ và tên</span><input type="text" id="tk-ten" required minlength="2" maxlength="60" value="${thoat(S.hoSo.ten)}"></label><button class="nut phu">Lưu tên</button></form><p style="margin-top:14px" class="mo">Mã lớp: ${thoat(S.hoSo.lop)}. Muốn đổi lớp, em nhắn thầy.</p>${S.hoSo.han ? `<p class="mo">Hạn sử dụng: đến ${ngayVN(S.hoSo.han)}.</p>` : ""}`) +
      `${S.nguoi.gv ? veSaoLuu() : ""}<button class="nut phu rong" style="margin-top:18px" data-a="moDX">${S.nguoi.gv ? "Đề xuất của học sinh" : "Đề xuất tính năng cho app"}</button><button class="nut phu rong" style="margin-top:10px" data-a="huongdan">Hướng dẫn sử dụng</button><div class="the" style="margin-top:18px"><h3>Cài app lên màn hình chính</h3>${S.cai ? `<button class="nut" style="margin-top:10px" data-a="cai">Cài app</button>` : `<ul style="margin:8px 0 0"><li><b>Android:</b> mở link bằng Chrome, bấm ⋮, chọn Thêm vào màn hình chính (hoặc Cài đặt ứng dụng).</li><li><b>iPhone:</b> mở link bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính.</li></ul>`}</div>
<button class="nut do rong" data-a="ra">Đăng xuất</button><p class="chan"><a class="lk" href="chinh-sach.html">Chính sách bảo mật</a>${S.nguoi.gv ? "" : `<button class="lk do" data-a="xoatk">Xóa tài khoản</button>`}</p>`);
  },
  lop() {
    const l = S.lop, h = S.hs;
    const dau = S.man.ma ? `${lui("Các lớp")}<h1>${thoat(S.man.tl)}</h1><p>Mã lớp: ${thoat(S.man.ma)}</p>` : "<h1>Lớp</h1><p>Gửi mã lớp cho học sinh để các em đăng ký.</p>";
    if (S.man.ma) return khung(dau, (h ? veCho() + (h.some(x => !x.cho) ? veGiaoGV() + veThiDuaGV() : "") : "") + (!h ? '<p class="mo">Đang tải…</p>' : !h.length ? '<div class="trong"><h2>Chưa có học sinh</h2><p>Gửi link app và mã lớp cho các em.</p></div>'
      : (DUNG_THU ? '<p class="mo">Dữ liệu mẫu, không phải học sinh thật.</p>' : "") + `<button class="nut phu" data-a="chepBang">Chép bảng để dán vào Excel</button>` + veKSGV() + lopYeu(h) + `<h2 class="muc">Học sinh (${emLop().length})</h2><p class="mo">Bấm vào tên để xem em đó đã học và làm những bài nào.</p><button class="nut phu rong" style="margin:4px 0 10px" data-a="theoBai">Xem theo từng bài: em nào đã làm</button>` + h.filter(x => !x.cho).map(x => `<div class="dong"><button class="em" data-a="xemhs" data-v="${thoat(x.uid)}"><b>${thoat(x.ten)} ›</b><span class="mo">${chuHan(x.han)}${x.lam ? `${x.soBai} bài, ${x.lam} câu, đúng ${pt(x.dung, x.lam)}%. ` : ""}${tkDe(x).chu}${x.cuoi ? `Học gần nhất ${new Date(x.cuoi).toLocaleDateString("vi-VN")}` : "Chưa làm bài nào"}</span></button>${x.khoa ? "" : `<button data-a="giahan" data-v="${thoat(x.uid)}">Gia hạn</button>`}<button data-a="khoa" data-v="${thoat(x.uid)}">${x.khoa ? "Mở khóa" : "Khóa"}</button>${x.khoa ? `<button data-a="xoahs" data-v="${thoat(x.uid)}" style="color:var(--do)">Xóa</button>` : ""}</div>`).join("")));
    return khung(dau, (l ? veHoi() + veDXGV() + veCho() : "") + (!l ? '<p class="mo">Đang tải…</p>' : l.map(x => `<button class="bai" data-a="xemlop" data-v="${thoat(x.ma)}"><span class="giua"><b>${thoat(x.ten)}</b><span class="mo">Mã: ${thoat(x.ma)}</span></span>›</button>`).join("") || '<p class="mo">Chưa có lớp nào.</p>') +
      `<form data-f="lop" class="the" style="margin-top:24px"><h3 style="margin-bottom:10px">Tạo lớp mới</h3><label class="o"><span>Tên lớp</span><input type="text" id="l-ten" required maxlength="40" placeholder="11A1"></label><label class="o"><span>Mã lớp</span><input type="text" id="l-ma" required pattern="[A-Za-z0-9\\-]{4,20}" autocapitalize="characters" placeholder="TOAN11A1-2026"><small>4 đến 20 ký tự: chữ không dấu, số, dấu gạch ngang. Nên đặt khó đoán.</small></label><button class="nut">Tạo lớp</button></form>`);
  },
  nd() {
    const ds = S.bai.filter(b => b.khoi === S.khoi);
    return khung(`<h1>Nội dung</h1><p>Thêm bài, gắn video YouTube, sửa hoặc ẩn bài.</p>${chonKhoi()}`,
      `<div class="hang"><button class="nut" data-a="soan">Thêm bài mới</button><button class="nut phu" data-a="chepNhac">Chép lời nhắc cho Claude</button></div><p class="mo" style="margin-top:8px">Dán lời nhắc vào Claude cùng file Word của thầy, Claude trả về đúng định dạng để dán vào ô Thêm bài mới.</p>` +
      ds.map(b => `<div class="dong"><div><b>${thoat(b.ten)}</b><br><span class="mo">${b.cau.length} câu, ${b.video.length} video${b.an ? ", đang ẩn" : ""}${b.rieng ? ", thầy đã sửa" : ""}</span></div><button data-a="suand" data-v="${thoat(b.id)}">Sửa</button></div>`).join(""));
  },
  suand() {
    const b = layBai(S.man.id); if (!b) return MAN.nd();
    return khung(`${lui("Nội dung")}<h1>${thoat(b.ten)}</h1>`,
      `<form data-f="video"><label class="o"><span>Link video YouTube</span><textarea id="v-link" placeholder="Mỗi link một dòng">${thoat((S.nd.video[b.id] || []).join("\n"))}</textarea><small>Đặt video ở chế độ Công khai hoặc Không công khai (không chọn Riêng tư).</small></label><button class="nut rong">Lưu video</button></form>
<div class="hang" style="margin-top:22px"><button class="nut phu" data-a="soan" data-v="${thoat(b.id)}">Sửa lý thuyết và câu hỏi</button><button class="nut phu" data-a="an" data-v="${thoat(b.id)}">${b.an ? "Hiện bài này" : "Ẩn với học sinh"}</button></div>
${b.rieng ? `<button class="nut do rong" style="margin-top:12px" data-a="xoabai" data-v="${thoat(b.id)}">${b.coGoc ? "Trả về bản gốc" : "Xóa bài này"}</button>` : ""}`);
  },
  soan() {
    const b = S.man.id && layBai(S.man.id);
    return khung(`${lui("Nội dung")}<h1>${b ? "Sửa bài" : "Thêm bài mới"}</h1><p>Viết công thức LaTeX giữa hai dấu $.</p>`,
      `<label class="o"><span>Nội dung bài</span><textarea class="dai" id="soan" spellcheck="false">${thoat(S.nhap.soan ?? (b ? b.goc : MAU))}</textarea><small>Có thể dán nhiều bài một lần, mỗi bài bắt đầu bằng dòng @bai.</small></label><div id="ks"></div><div class="hang"><button class="nut phu" data-a="xemtruoc">Kiểm tra và xem trước</button><button class="nut" data-a="luubai">Lưu cho học sinh</button></div><div id="xt" style="margin-top:22px"></div>`);
  }
};
Object.assign(MAN, MAN_HSG, MAN_DX);
/* Tổng kết đề đã làm của một học sinh, cho trang Lớp */
function tkDe(x) {
  const hsa = x.de.filter(d => /^hsa\d\d$/.test(d.id)), du = x.de.filter(d => /^hsa\d\df$/.test(d.id)), hk = x.de.filter(d => !kyDe(d.id)), nh = {};
  const ot = [[/^tsa\d\d$/, "TSA phần Toán", 40], [/^tsa\d\dd$/, "TSA phần Đọc hiểu", 20], [/^tsa\d\dk$/, "TSA phần Khoa học", 40], [/^tsa\d\df$/, "TSA đủ 3 phần", 100], [/^thpt/, "THPT", 10]].map(([r, t, m]) => [x.de.filter(d => r.test(d.id)), t, m]).filter(([o]) => o.length).map(([o, t, m]) => `${o.length} đề ${t}, cao nhất ${vn(Math.max(...o.map(d => soHS(d.tot))))}/${m}`);
  for (const d of hk) { const m = metaDe(d.id), k = m ? `${m.khoi} ${m.ky}` : "Đề đã xóa"; (nh[k] = nh[k] || []).push(d.tot); }
  const ct = Object.keys(nh).sort().map(k => `${k}: ${nh[k].length} đề, cao nhất ${vn(Math.max(...nh[k]))}`);
  return { chu: (hsa.length ? `${hsa.length} đề HSA, cao nhất ${Math.max(...hsa.map(d => d.tot))}/50. ` : "") + (du.length ? `${du.length} đề HSA đủ 3 phần, cao nhất ${Math.max(...du.map(d => soHS(d.tot)))}/150. ` : "") + ot.map(c => c + ". ").join("") + ct.map(c => c + " điểm. ").join(""),
    cot: [hsa.length, hsa.length ? Math.max(...hsa.map(d => d.tot)) : "", hk.length, hk.length ? vn(Math.max(...hk.map(d => d.tot))) : "", [...ot, ...ct].join("; ")] };
}
const vn = n => String(Math.round(n * 100) / 100).replace(".", ",");
const MAU = `@bai t11-cap-so-nhan | Toán 11 | Chương II. Dãy số. Cấp số cộng và cấp số nhân | Cấp số nhân
@lythuyet
**Số hạng tổng quát** $u_n=u_1\\cdot q^{n-1}$
- $q$ là công bội.
@vidu
Tìm $u_5$ biết $u_1=2$, $q=3$.
@giai
$u_5=2\\cdot3^4=162$.
@cau TN
Cấp số nhân có $u_1=3$, $q=2$. Số hạng $u_4$ bằng
A. $12$
B. $24$
C. $48$
D. $9$
@dapan B
@giai
$u_4=3\\cdot2^3=24$.
@cau DS
Cấp số nhân $(u_n)$ có $u_1=1$, $u_2=-2$.
a) Công bội $q=-2$.
b) $u_3=4$.
c) $u_4=8$.
d) $S_3=3$.
@dapan ĐĐSĐ
@giai
Ta có $q=-2$, $u_3=4$, $u_4=-8$, $S_3=1-2+4=3$.
@cau TLN
Tính $u_3$ biết $u_1=2$, $q=\\dfrac12$.
@dapan 0,5|1/2
@giai
$u_3=2\\cdot\\dfrac14=0{,}5$.`;
const NHAC = () => `Hãy chuyển tài liệu Toán tôi gửi kèm thành bài học cho app, đúng định dạng dưới đây. Chỉ trả về phần văn bản theo định dạng, đặt trong một khung mã để tôi chép.

Quy tắc:
- Mỗi bài bắt đầu bằng: @bai mã-bài | khối | chương | tên bài. Mã bài là chữ thường không dấu, số và gạch ngang. Khối là một trong: ${KHOI.join(", ")}.
- Nếu tài liệu là một ĐỀ giữa kì hoặc cuối kì: gộp cả đề thành một @bai, chương ghi đúng một trong bốn: "Đề ôn giữa kì 1", "Đề ôn cuối kì 1", "Đề ôn giữa kì 2", "Đề ôn cuối kì 2", không cần @lythuyet và @vidu, xếp câu TN trước, rồi DS, rồi TLN.
- Các mục: @lythuyet, @vidu, @giai, @video (link YouTube, nếu có), @cau TN, @cau DS, @cau TLN, @dapan.
- Công thức viết LaTeX giữa hai dấu $, công thức riêng dòng giữa hai cặp $$. Dấu phẩy thập phân viết 0{,}5.
- @cau TN: đúng 4 phương án A. B. C. D., mỗi phương án một dòng; @dapan là một chữ cái.
- Bài học: viết khoảng 4 @vidu, mỗi ví dụ một dạng đặc trưng của phần lý thuyết; dòng đầu mỗi ví dụ là tên dạng in đậm, kèm @giai từng bước. Đề ôn tập thì không cần ví dụ.
- @cau DS: đúng 4 ý a) b) c) d); @dapan là 4 chữ, ví dụ ĐSĐĐ.
- @cau TLN: @dapan là số, dấu phẩy thập phân; nhiều cách viết thì ngăn bằng dấu |, ví dụ 0,5|1/2.
- Sau @dapan luôn có @giai với lời giải ngắn gọn. Tự giải lại từng câu để kiểm tra đáp án; câu nào đáp án trong tài liệu có vẻ sai thì báo riêng cho tôi bên ngoài khung mã.
- App tự vẽ được đồ thị hàm số, bảng biến thiên và hình học đơn giản từ một dòng lệnh đặt riêng một dòng trong đề, lý thuyết hoặc lời giải (với câu TN, DS thì đặt trước phương án A hoặc ý a). Hình nào không vẽ được bằng các lệnh dưới đây thì bỏ qua câu đó và liệt kê cho tôi.
  + Đồ thị: [[dothi | x=-3..5 | y=-2..6 | f=(2x-1)/(x-1) | dung=1 | ngang=2 | diem=(0,1)]]. Biểu thức viết thường: x^3-3x+1, sqrt(x), sin(x), 2^x, ln(x); số thập phân dùng dấu chấm. Có thể bỏ dung, ngang, diem; thêm xien=x+1 cho tiệm cận xiên, g=2 cho đường thứ hai; f=x^3-3x @ 0..2 để chỉ vẽ trên đoạn. Các điểm trong diem phải nằm đúng trên đồ thị.
  + Bảng biến thiên: [[bbt | x=-∞, -1, 1, +∞ | y'=+, 0, -, 0, + | y=-∞, 3, -1, +∞]]. Chỗ hàm số không xác định thì y' ghi || và y ghi -∞||+∞.
  + Hình không gian: [[hinh | khoi=chop | O=tb AC | M=SA:0.5 | net=NP | dut=AC BD MN | vuong=SAB SAD | nhan=BC:4 | goc=SBA:60°]]. khoi là một trong: chop (S.ABCD, SA vuông góc đáy), chopb (S.ABCD bất kì), chopdeu (S.ABCD đều), chop3 (S.ABC, SA vuông góc đáy), chop3b (S.ABC bất kì), tudien (ABCD), hop (ABCD.A'B'C'D'), langtru (ABC.A'B'C'). Trong các khối này đỉnh A bị khuất (riêng chop3, langtru chỉ cạnh AC khuất; tudien chỉ BD khuất), đoạn nào khuất thì cho vào dut, thấy được thì cho vào net. M=SA:0.5 nghĩa là SM = 0,5 SA; O=tb AC là trung điểm.
  + Hình phẳng: tự cho tọa độ các đỉnh, ví dụ [[hinh | A=0,0 | B=4,0 | C=1,3 | net=AB BC CA | nhan=AB:4 | goc=BAC:60° | vec=AB]].

Mẫu:
${MAU}`;

function ve() {
  const f = document.activeElement && document.activeElement.id;
  $("#app").innerHTML = !S.nguoi ? MAN.vao() : S.khoaTK ? (S.hoSo.cho ? S.man.ten === "xoatk" ? MAN.xoatk() : MAN.cho() : S.hoSo.khoa ? MAN.khoa() : MAN.hethan()) : !S.nguoi.gv && !S.hoSo ? MAN.dangky() : (MAN[S.man.ten] || MAN.hoc)();
  if (f === "tln" && $("#tln") && !$("#tln").disabled) $("#tln").focus();
  luuCho();
}
/* ---------- Tải lại app thì mở đúng chỗ đang làm ---------- */
/* Ghi lại màn hình đang mở và lượt luyện đang dở. Đề thi, bài kiểm tra trình độ đã tự lưu riêng nên ở đây chỉ cần nhớ là đang mở màn hình đó */
const CHO_GIU = ["bai", "chuong", "lam", "thi", "chuyenphan", "kslam", "hsgcd", "hsgbt", "hsgde", "hsgthi", "hsgkq"];
function luuCho() {
  if (!S.nguoi || S.khoaTK || !S.nguoi.gv && !S.hoSo) return;
  const k = "man." + S.nguoi.uid, L = S.lt; if (!CHO_GIU.includes(S.man.ten)) return nho.xoa(k);
  nho.ghi(k, { t: Date.now(), man: S.man, hsa: S.hsa, hk: S.hk, y: Math.round(scrollY), ...(S.man.ten === "lam" && L ? { lt: { id: L.id, ten: L.ten, on: L.on, ve: L.ve, i: L.i, kq: L.kq, tl: L.tl, hd: L.hd, ids: L.ds.map(q => q.id) } } : {}) });
}
addEventListener("visibilitychange", () => { if (document.hidden) luuCho(); });
addEventListener("pagehide", () => { luuCho(); if (S.thi && S.nguoi) luuThi(); });
/* Trả về true nếu đã mở lại được chỗ cũ. Lượt luyện để quá một ngày thì về trang đầu, đề thi thì luôn mở lại */
async function moCho(c) {
  if (!c || !c.man || !CHO_GIU.includes(c.man.ten)) return false;
  const m = c.man, ten = m.ten, cu = Date.now() - c.t > 864e5;
  if (ten === "thi" ? !S.thi : ten === "hsgthi" ? !thiHSG() : cu) return false;
  if (ten === "chuyenphan" && !(luotDo() && luotDo().i > 0) || ten === "kslam" && !((dangKS() || {}).ids && S.ks.tl && S.ks.tl.length && S.ks.ids.every(timCau)) || (ten === "bai" && !hienBai().some(b => b.id === m.id))) return false;
  S.hsa = c.hsa || S.hsa; S.hk = c.hk || S.hk;
  if (ten === "lam") {
    const L = c.lt; if (L) await napSai(L.ids); const ds = L && L.ids.map(timCau); if (!ds || !ds.length || !ds.every(Boolean) || L.id && !layBai(L.id)) return false;
    di("hoc", {}, true); S.lt = { id: L.id, ten: L.ten, ds, on: L.on, ve: L.ve, i: L.i, kq: L.kq, tl: L.tl, hd: L.hd }; S.gs = null; di("lam");
    taiCT().then(() => { if (L.hd && S.man.ten === "lam" && document.activeElement.id !== "tln") ve(); }); return true;
  }
  di("hoc", {}, true); if (ten.startsWith("hsg")) S.hsgY = c.y;
  if (ten !== "thi") { di(ten, m); if (ten === "bai") requestAnimationFrame(() => scrollTo(0, c.y || 0)); return true; }
  di("hoc"); $("#app").innerHTML = '<p class="cho">Đang mở lại bài em đang làm…</p>';
  await LAM.thiTiep(); if (S.man.ten === "hoc") ve(); return true;
}
/* Rời đề thi mà đồng hồ còn chạy thì trang đầu luôn nhắc */
const veThiDo = () => { const m = S.thi && metaDe(S.thi.de); return m ? `<div class="luuy"><b>Em đang làm dở một đề thi</b><p style="margin:4px 0 12px">${thoat(m.ot ? `Đề ${KY[m.ot].ten} số ${soDe(m.id)}${coDu(m.id) ? ", " + tenPhan(m.id) : ""}` : m.ten)}. ${conLai() ? `Đồng hồ vẫn chạy, còn ${Math.ceil(conLai() / 60)} phút.` : "Đã hết giờ."}</p><button class="nut rong" data-a="thiTiep">${conLai() ? "Làm tiếp" : "Nộp bài và xem kết quả"}</button></div>` : ""; };

/* ---------- Luyện tập ---------- */
/* Hàng nút chọn khối: Toán 10, 11, 12 và Ôn thi; bấm Ôn thi thì hiện thêm HSA, TSA, THPT */
const laOT = k => String(k || "").startsWith("Ôn thi");
const chonKhoi = () => `<div class="khoi">${KHOI.filter(k => !laOT(k)).map(k => `<button data-a="khoi" data-v="${k}" aria-pressed="${k === S.khoi}">${k}</button>`).join("")}<button data-a="khoi" data-v="${laOT(S.khoi) ? S.khoi : nho.doc("onthi", "Ôn thi HSA")}" aria-pressed="${laOT(S.khoi)}">Ôn thi</button></div>${laOT(S.khoi) ? `<div class="kythi" role="group" aria-label="Kì thi">${KHOI.filter(laOT).map(k => `<button data-a="khoi" data-v="${k}" aria-pressed="${k === S.khoi}"><b>${k.replace("Ôn thi ", "")}</b><small>${KY[kyKhoi(k)].mt}</small></button>`).join("")}</div>` : ""}`;
const tlRong = q => q && q.loai === "DS" ? "_".repeat(q.y.length || 4) : "";
function batDau(id, ten, ds, on) { S.lt = { id, ten, ds, on, i: 0, kq: [], tl: tlRong(ds[0]) }; S.gs = null; taiCT(); di("lam"); }
function traLoi() {
  const L = S.lt, q = L.ds[L.i]; if (L.kq[L.i]) return;
  if (q.loai === "TLN") { L.tl = $("#tln").value; if (!docSo(L.tl).length) return bao("Em điền một số, ví dụ 3,5 hoặc 1/4."); }
  if (q.loai === "DT") { L.tl = $("#tln").value.trim(); if (!L.tl) return bao("Em gõ đáp án vào ô trống."); }
  const dung = cham(q, L.tl); L.kq[L.i] = { dung, tl: L.tl };
  if (!laCauDe(q.id)) { const k = kb(q.id.split("~")[0]); k.lam++; if (dung) k.dung++; ghiGan(q.id.split("~")[0], dung); }
  S.td.sai = S.td.sai.filter(x => x !== q.id); if (!dung) S.td.sai = gonSai([q.id, ...S.td.sai]);
  if (dung || Date.now() - L.bd >= 5000) congTD([[maGoc(q.id), dung]]);
  luuTD(); luuOn(); ve();
  const r = $(".kq"); if (r) r.scrollIntoView({ block: "center", behavior: "smooth" });
}

/* ---------- Em không biết: công thức và cách làm ---------- */
/* Công thức nằm trong congthuc.js, chỉ tải khi học sinh vào luyện tập */
let choCT = null;
const taiCT = () => choCT || (choCT = new Promise(r => { if (window.CONG_THUC) return r(); const t = document.createElement("script"); t.src = "congthuc.js"; t.onload = r; t.onerror = () => { choCT = null; t.remove(); r(); }; document.head.append(t); }));
const phanLT = (lt, k) => { const p = lt.split(/^## /m).slice(1)[k - 1]; return p ? p.split("\n").slice(1).filter(d => !/^\s*\[\[|^\*\*(Trong đề|Phần Tư duy)|^Hình vẽ/.test(d)).join("\n").trim() : ""; };
function congThuc(id) {
  const C = window.CONG_THUC, [b, h] = id.split("~"); if (!C || !C.cau[b]) return "";
  const n = C.cau[b].split("|").map(x => x.split(" ")).find(x => x.indexOf(h, 1) > 0); if (!n) return "";
  const the = n[0][0] === "#" ? b + n[0] : n[0]; if (C.the[the]) return C.the[the];
  const [bai, k] = the.split("#"), g = GOC.find(x => x.id === bai); return g ? phanLT(g.lythuyet, +k) : "";
}
/* Chỉ hiện công thức và cách làm, không hiện lời giải hay đáp án: học sinh vẫn tự làm tiếp câu đó */
const veNhanh = q => `<section class="nhanh" aria-label="Hướng dẫn"><h3>Công thức và cách làm</h3><div class="ct">${md(congThuc(q.id) || "Câu này chưa có hướng dẫn riêng. Em mở lại phần lý thuyết của bài học để xem công thức.")}</div><p>Em thử áp dụng vào câu này rồi trả lời nhé.</p></section>`;
const soKB = L => (L.hd || []).filter(Boolean).length;
async function khongBiet() {
  const L = S.lt, i = L && L.i; if (!L || !L.ds[i] || L.kq[i] || L.choKB) return;
  if (!window.CONG_THUC) { L.choKB = true; await Promise.race([taiCT(), new Promise(r => setTimeout(r, 6000))]); L.choKB = false; if (S.lt !== L || L.i !== i || L.kq[i]) return; }
  if (!window.CONG_THUC) return bao("Chưa tải được hướng dẫn. Em kiểm tra mạng rồi bấm lại.");
  const o = $("#tln"); if (o) L.tl = o.value;
  (L.hd = L.hd || [])[i] = 1; ve();
  const r = $(".nhanh"); if (r) r.scrollIntoView({ block: "center", behavior: "smooth" });
}

/* ---------- Gia sư AI ---------- */
/* Hỏi từ trang đầu: không gắn với bài nào. Bài tập em tự đưa vào coi như em chưa trả lời, để gia sư gợi ý chứ không giải hộ */
/* Hỏi máy chủ gia sư đang ở bản nào: bản 2 nhận ảnh, bản 3 trả lời mọi môn. Biết rồi thì nhớ lại, không hỏi nữa */
let choBan = null;
const xemBanGS = () => !CO_GIA_SU || S.gsMon ? Promise.resolve(false) : choBan || (choBan = Kho.banGS().then(t => {
  choBan = null; const cu = S.gsAnh; if (/nhận ảnh/.test(t)) { S.gsAnh = true; nho.ghi("gsanh", 1); } if (/mọi môn/.test(t)) { S.gsMon = true; nho.ghi("gsmon", 1); } return S.gsMon || S.gsAnh !== cu;
}));
const GS_CHUNG = () => ({ id: "chung", ten: "Hỏi chung", khoi: S.khoi, lythuyet: "Học sinh hỏi từ trang đầu của app, không kèm bài học hay câu hỏi nào. Trạng thái: bài tập nào học sinh tự đưa vào đều là bài học sinh CHƯA trả lời, chỉ gợi ý từng bước." });
const veGSDau = () => CO_GIA_SU ? `<button class="gs-dau" data-a="moGS" data-v="chung"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M8.5 9h7M8.5 12h4.5"/></svg><span><b>Hỏi gia sư AI</b><small>${S.gsAnh ? "Chụp bài hoặc gõ câu hỏi, em hỏi ngay ở đây" : "Vướng công thức hay bài tập nào, em hỏi ngay ở đây"}</small></span><i aria-hidden="true">›</i></button>` : "";
/* Bản 3 nhận bài đọc riêng, vì bài đọc dài nối chung vào đề sẽ bị cắt mất câu hỏi */
const cauGS = q => ({ loai: q.loai, ...(S.gsMon && q.chung ? { ngu: q.chung, de: q.de } : { de: (q.chung ? q.chung + "\n" : "") + q.de }) });
function moGS(idBai) {
  const de = S.man.ten === "xemcau" && layDe(S.man.id), L = de ? { ds: de.cau, i: S.man.i, kq: { [S.man.i]: { dung: ketQua(de.id).dung[S.man.i], tl: ketQua(de.id).tl[S.man.i] || "bỏ trống" } } } : S.man.ten === "lam" && S.lt;
  const q = L && L.ds[L.i], b = de ? { id: de.id, ten: de.ten, khoi: de.khoi, lythuyet: "" } : idBai === "chung" && !q ? GS_CHUNG() : q && laCauDe(q.id) ? { ...metaDe(q.id.split("#")[0]), lythuyet: "" } : layBai(q ? q.id.split("~")[0] : idBai);
  const khoa = de ? de.id + "." + S.man.i : q ? q.id : b.id;
  if (!S.gs || S.gs.khoa !== khoa) S.gs = { khoa, tin: [] };
  const r = L && L.kq[L.i]; S.gs.hoi = r && !S.nguoi.gv ? de && de.ot ? khoa.replace(".", "#") : maGoc(q.id) : ""; S.gs.loi = false;
  S.gs.bai = { ten: b.ten, khoi: b.khoi, lythuyet: q ? "" : b.lythuyet.slice(0, 3000) };
  if ((de || q && laCauDe(q.id)) && S.gsMon) S.gs.bai.phan = tenPhan(b.id);
  S.gs.cau = q ? { ...cauGS(q), y: q.y, dapan: daChu(q, q.da), giai: q.giai, daTraLoi: !!r, traLoi: r ? daChu(q, r.tl) : "" } : null;
  S.gs.goiY = q ? (r ? ["Giải thích lời giải chi tiết hơn", ...(r.dung ? [] : ["Em sai ở đâu?"]), "Cho em một câu tương tự"] : ["Gợi ý bước đầu tiên", "Câu này dùng công thức nào?"]) : b.id === "chung" ? ["Em chưa hiểu một công thức", "Gợi ý giúp em một bài tập", "Học Toán thế nào cho nhớ lâu?"] : ["Tóm tắt bài này thật dễ hiểu", "Cho em một ví dụ khác", "Lỗi nào hay gặp?"];
  veGS();
  xemBanGS().then(k => { if (k && $("#gs-o") && !S.gs.cho) veGS(); });
}
/* Thu nhỏ ảnh ngay trên máy: gửi nhanh, đỡ tốn, và bỏ luôn vị trí chụp ghi kèm trong ảnh */
async function nhoAnh(tep, lon = 1500, nang = 1200000) {
  const url = URL.createObjectURL(tep), a = new Image();
  try { await new Promise((ok, no) => { a.onload = ok; a.onerror = () => no(Error("anh")); a.src = url; }); } finally { URL.revokeObjectURL(url); }
  let canh = lon, ra = "";
  for (const chat of [.82, .7, .6]) {
    const k = Math.min(1, canh / Math.max(a.naturalWidth, a.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(a.naturalWidth * k)); c.height = Math.max(1, Math.round(a.naturalHeight * k));
    const v = c.getContext("2d"); v.fillStyle = "#fff"; v.fillRect(0, 0, c.width, c.height); v.drawImage(a, 0, 0, c.width, c.height);
    ra = c.toDataURL("image/jpeg", chat); if (ra.length < nang) break; canh = Math.round(lon * .8);
  }
  return ra;
}
async function nhanAnh(o) {
  const tep = o.files && o.files[0], g = S.gs; o.value = ""; if (!tep || !g || g.cho) return;
  try { g.anh = await nhoAnh(tep); if (S.gs === g && $("#gs-o")) veGS(); } catch (e) { bao("Không mở được ảnh này. Em chụp lại hoặc chọn ảnh khác nhé."); }
}
function veGS(cho) {
  const g = S.gs, cu = $("#gs-o") ? $("#gs-o").value : "";
  $("#phu").innerHTML = `<div class="nenmo"><div class="tam" role="dialog" aria-modal="true" aria-label="Gia sư AI"><div class="dau"><h2>Gia sư AI</h2><button data-a="dong" style="padding:0 10px;font-weight:600">Đóng</button></div><p class="mo">Đây là máy, không phải người, và có thể sai. Thầy có thể xem lại câu hỏi. Đừng gửi thông tin riêng tư.</p>
<div class="chat">${g.tin.map(t => `<div class="tin ${t.vai === "em" ? "em" : "ai"}">${t.anh ? `<img src="${t.anh}" alt="Ảnh bài em đã gửi">` : ""}${md(t.chu)}</div>`).join("") || '<p class="mo" style="padding:14px 0">Em đang mắc ở đâu? Chọn một câu dưới đây hoặc tự viết.</p>'}${cho ? '<div class="tin ai">Đang suy nghĩ…</div>' : ""}</div>
<div class="goiy">${(g.baiAnh && g.tin.some(t => t.vai === "ai") ? ["Gợi ý bước tiếp theo", "Em đã thử rồi, cho em xem lời giải"] : g.goiY).map(t => `<button data-a="goiy" data-v="${thoat(t)}" ${cho ? "disabled" : ""}>${thoat(t)}</button>`).join("")}</div>
${!cho && g.hoi && !layHoi(g.hoi) && (g.loi || g.tin.some(t => t.vai === "ai")) ? `<div class="hang gsnut"><button class="nut phu" data-a="dong">Em hiểu rồi</button><button class="nut phu" data-a="gsThay">Vẫn chưa hiểu, gửi thầy</button></div>` : ""}
${S.gsAnh ? g.anh ? `<div class="gsanh"><img src="${g.anh}" alt="Ảnh sắp gửi"><span class="mo">Em xem đề đã rõ và đủ chưa rồi bấm Gửi.</span><button data-a="boAnh" ${cho ? "disabled" : ""}>Bỏ ảnh</button></div>` : cho ? "" : `<div class="gschup"><label class="nut phu">Chụp bài<input type="file" accept="image/*" capture="environment" data-anh></label><label class="nut phu">Chọn ảnh<input type="file" accept="image/*" data-anh></label></div><p class="mo gsluuy">Chỉ chụp phần đề bài, không chụp mặt người hay giấy tờ. Mỗi ngày tối đa 5 ảnh.</p>` : ""}<div class="soan"><textarea id="gs-o" maxlength="600" aria-label="Câu hỏi của em" placeholder="${g.khoa === "chung" ? "Câu hỏi của em, ví dụ x^2 = 4" : "Viết câu hỏi…"}">${thoat(cu)}</textarea><button class="nut" data-a="gui" ${cho ? "disabled" : ""}>Gửi</button></div></div></div>`;
  const c = $(".chat"); c.scrollTop = c.scrollHeight;
}
async function guiGS(chu) {
  const g = S.gs; if (g.cho) return; const anh = g.anh; chu = chu.trim() || (anh ? "Gia sư giúp em bài trong ảnh này." : ""); if (!chu) return;
  g.cho = true; g.anh = null; g.tin.push(anh ? { vai: "em", chu, anh } : { vai: "em", chu }); if ($("#gs-o")) $("#gs-o").value = ""; veGS(true);
  try { g.tin.push({ vai: "ai", chu: await Kho.hoi({ bai: g.khoa === "chung" && (anh || g.baiAnh) ? { ...g.bai, lythuyet: "" } : g.bai, cau: g.cau, tin: g.tin.slice(-7).map(t => ({ vai: t.vai, chu: (t.anh && t !== g.tin.at(-1) ? "(em đã gửi ảnh bài) " : "") + t.chu })), ...(anh ? { anh: anh.split(",")[1] } : {}), ...(anh || g.baiAnh ? { baiAnh: true } : {}) }) }); if (anh) g.baiAnh = true; }
  catch (e) { g.tin.pop(); g.anh = anh; g.loi = true; if (S.gs === g && $("#gs-o")) $("#gs-o").value = chu; bao(loiMang(e)); }
  g.cho = false; if (S.gs === g && $("#phu").innerHTML) veGS();
}
const dongPhu = () => { $("#phu").innerHTML = ""; S.xn = null; };
function xacNhan(t, nut, lam) { S.xn = lam; $("#phu").innerHTML = `<div class="nenmo"><div class="tam" role="dialog" aria-modal="true"><p style="font-size:17px;margin:10px 0 18px">${thoat(t)}</p><div class="hang"><button class="nut phu" data-a="dong">Quay lại</button><button class="nut do" data-a="dongy">${thoat(nut)}</button></div></div></div>`; }
async function chep(t, m) { try { await navigator.clipboard.writeText(t); bao(m); } catch (e) { $("#phu").innerHTML = `<div class="nenmo"><div class="tam"><div class="dau"><h3>Bấm giữ để chép</h3><button data-a="dong">Đóng</button></div><textarea class="dai" readonly>${thoat(t)}</textarea></div></div>`; } }

/* ---------- Tải dữ liệu ---------- */
async function taiND() { S.nd = await Kho.noiDung(); gopBai(); }
async function taiLop() { S.lop = null; ve(); taiHoi(); await taiCho(); try { S.lop = (await Kho.lop()).sort((a, b) => a.ten.localeCompare(b.ten, "vi", { numeric: true })); } catch (e) { S.lop = []; bao(loiMang(e)); } if (S.man.ten === "lop" && !S.man.ma) ve(); }
const ngayVN = t => new Date(t).toLocaleDateString("vi-VN"), hetHan = h => !!h && h < Date.now();
const conNgay = h => Math.ceil((h - Date.now()) / 864e5);
const chuHan = h => !h ? "Không giới hạn thời gian. " : hetHan(h) ? `<span class="sai">Hết hạn từ ${ngayVN(h)}.</span> ` : conNgay(h) <= 30 ? `<span class="sai">Còn ${conNgay(h)} ngày, đến ${ngayVN(h)}.</span> ` : `Hạn đến ${ngayVN(h)}. `;
async function taiCho() { try { S.cho = (await Kho.choDuyet()).sort((a, b) => a.tao - b.tao); } catch (e) { S.cho = S.cho || []; } }
const dsCho = () => (S.cho || []).filter(x => !S.man.ma || x.lop === S.man.ma);
const veCho = () => { const ds = dsCho(); return !ds.length ? "" : `<section class="the" style="margin-bottom:18px"><h3>Chờ duyệt (${ds.length})</h3><p class="mo">Các em này chưa vào app được cho đến khi thầy duyệt.</p>${ds.map(x => `<div class="dong"><div><b>${thoat(x.ten)}</b><br><span class="mo">${thoat(x.email)}<br>${S.man.ma ? "" : `Lớp ${thoat(x.lop)}, `}đăng ký ${new Date(x.tao).toLocaleDateString("vi-VN")}</span></div><button data-a="tuchoi" data-v="${thoat(x.uid)}" style="color:var(--do)">Từ chối</button><button class="duyet" data-a="duyet" data-v="${thoat(x.uid)}">Duyệt</button></div>`).join("")}${ds.length > 1 ? `<button class="nut rong" style="margin-top:14px" data-a="duyethet">Duyệt tất cả ${ds.length} em</button>` : ""}</section>`; };
async function taiHS(ma) { S.hs = null; ve(); try { const [h] = await Promise.all([Kho.hocSinh(ma), taiGiao(), taiTD(ma)]); S.hs = h.sort((a, b) => a.ten.trim().split(/\s+/).pop().localeCompare(b.ten.trim().split(/\s+/).pop(), "vi")); } catch (e) { S.hs = []; bao(loiMang(e)); } if (S.man.ma === ma && S.man.ten !== "giao") ve(); }
async function vaoApp(u) {
  nhanCN(u);
  S.nguoi = u; S.hoSo = null; S.khoaTK = false; S.cho = null; S.lt = null; S.nhap = {}; S.thi = u ? nho.doc("thi." + u.uid, null) : null; if (S.thi && vanCu(S.thi.de, S.thi)) { S.thi = null; nho.xoa("thi." + u.uid); } S.ds = null; S.tdl = null; S.ks = null; S.locSai = ""; S.loiSai = false;
  if (u) {
    $("#app").innerHTML = '<p class="cho">Đang mở bài học…</p>';
    try {
      /* Gọi mọi thứ cùng lúc, không chờ lần lượt. Lỗi của từng phần chỉ báo khi thật sự cần đến phần đó */
      const goi = f => { const p = f(); p.catch(() => { }); return p; };
      S.tl = {}; S.hoi = null; S.giao = []; S.dx = null; S.tldx = {}; S.nhapDX = {}; S.suaDX = null;
      const pTD = u.gv ? null : goi(() => Kho.tienDoXa()), pND = goi(() => Kho.noiDung()), pPhu = goi(() => u.gv ? taiCho() : Promise.all([taiTL(), taiGiao()]));
      if (!u.gv) { S.hoSo = await Kho.hoSo(); S.khoaTK = !!(S.hoSo && (S.hoSo.khoa || hetHan(S.hoSo.han))); }
      const may = nho.doc("td." + u.uid, null);
      if (S.hoSo && !S.khoaTK) { const { v: xa, tam } = await pTD; S.td = may || xa || tienDoMoi(S.hoSo.lop); S.td.de = S.td.de || {}; if (xa && !tam) ghepTD(xa); S.td.lop = S.hoSo.lop; gomBL(); }
      else S.td = may || tienDoMoi("");
      S.td.de = S.td.de || {};
      if ((S.hoSo || u.gv) && !S.khoaTK) { await pPhu; await pND.then(n => { S.nd = n; gopBai(); }).catch(e => bao(loiMang(e))); }
    } catch (e) {
      $("#app").innerHTML = `<div class="khung trong"><h2>Chưa mở được</h2><p>${thoat(loiMang(e))}</p><button class="nut" data-a="tailai">Thử lại</button></div>`; return;
    }
    if ((S.hoSo || u.gv) && !KHOI.includes(S.khoi)) S.khoi = KHOI.find(k => k.endsWith(String((S.hoSo && S.hoSo.lop || "").match(/1[0-2]/) || "?"))) || "Toán 10";
  }
  /* Đang làm dở mà app tải lại thì vào đúng chỗ đó */
  const cho = u && (S.hoSo || u.gv) && !S.khoaTK ? nho.doc("man." + u.uid, null) : null; let daMo = false;
  try { daMo = await moCho(cho); } catch (e) { console.warn(e); S.lt = null; }
  if (S.nguoi !== u) return;
  /* Học sinh mới, chưa làm câu nào: mời làm bài kiểm tra trình độ ngay */
  if (!daMo) di(u && S.hoSo && !S.khoaTK && !layKS() && !dangKS() && !nho.doc("kssau." + u.uid, 0) && !Object.values(S.td.bai).some(k => k.lam) ? "ks" : "hoc", {}, true);
  if (u && (S.hoSo || u.gv) && !S.khoaTK) setTimeout(() => xemBanGS().then(k => { if (k && S.nguoi === u && ["hoi", "xemcau"].includes(S.man.ten) && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) && !$("#phu").innerHTML) ve(); }), 3000);
  if (u && u.gv) taiHoi();
  else if (u && S.hoSo && !S.khoaTK) { if (dxEm().length) await taiDX(); await luuXa().catch(() => { }); await taiTD(S.hoSo.lop); if (S.man.ten === "hoc") ve(); }
}

/* ---------- Hướng dẫn trong app ---------- */
const HD_HS = `**1. Học một bài mới**
- Ở mục Học, chọn khối, bấm vào chương rồi chọn bài.
- Đọc Lý thuyết và làm ví dụ ngay dưới mỗi phần (tự làm trước khi bấm Xem lời giải), xem Video nếu có.${CO_GIA_SU ? "\n- Vướng chỗ nào thì bấm Hỏi gia sư AI, có ngay ở trang đầu và trong từng bài. Gia sư gợi ý để em tự làm, mỗi ngày em hỏi được 15 lượt." : ""}
- Bấm Luyện để làm bài tập. Trả lời xong từng câu là thấy ngay đúng sai và lời giải. Thoát giữa chừng thì lần sau bấm Làm tiếp.

**2. Cách trả lời ba dạng câu hỏi**
- Nhiều lựa chọn: chọn một trong bốn phương án.
- Đúng/sai: chọn Đ hoặc S cho đủ bốn ý.
- Trả lời ngắn: chỉ điền số, ví dụ 3,5 hoặc -2 hoặc 1/4. Không ghi đơn vị.

**3. Ôn lại câu sai**
- Câu làm sai, kể cả câu trong đề HSA, TSA, THPT, tự vào mục Ôn câu sai. Làm đúng lại thì câu đó biến mất.
- Mỗi ngày nên ôn câu sai trước khi học bài mới.

**4. Kiểm tra trình độ và lộ trình**
- Trả lời ba câu: em học lớp mấy, em học đến đâu rồi, mục tiêu của em là gì. Sau đó làm bài kiểm tra ngắn. Câu chưa biết thì bấm Em chưa biết làm, đừng đoán.
- App chỉ ra chương nào vững, chương nào cần ôn hoặc học lại, ghi rõ những việc em cần làm, rồi lên lộ trình 4 tuần. Bài mỗi ngày tự hiện trong ô Hôm nay của em.
- Hết 4 tuần, em kiểm tra lại để xem mình tiến bộ đến đâu.

**5. Hôm nay của em và hỏi thầy**
- Mở app, xem ô Hôm nay của em rồi bấm Bắt đầu. Làm xong các việc trong ô là đủ cho một ngày.
- Bài thầy giao nằm đầu ô này, có ghi hạn nộp. Làm xong là app tự ghi nhận, không cần nộp gì thêm. Làm lại thì lấy điểm cao nhất.
- Mục Tiến độ chỉ ra phần em cần củng cố, dựa vào các câu em làm gần đây.
- Bảng Thi đua của lớp tính theo độ chăm: mỗi ngày làm đủ 15 câu được 15 điểm, từ câu 16 đúng được 1,5 điểm, sai được 1 điểm, tối đa 40 điểm một ngày. Có bảng ngày, tuần, tháng và mức điểm cần đạt để vào bảng; bảng tháng chọn 5 bạn chăm nhất. Bạn cùng lớp thấy tên và điểm của 10 bạn đầu bảng. Không muốn hiện tên thì bấm Ẩn tên em khỏi bảng.
- Đọc lời giải vẫn chưa hiểu thì bấm Em chưa hiểu câu này.${CO_GIA_SU ? " Gia sư AI giải thích trước, vẫn chưa hiểu thì bấm Gửi thầy." : ""} Thầy trả lời thì app báo ở trang đầu. Xem lại trong mục Ôn câu sai.
- Muốn app có thêm gì, hay thấy chỗ nào khó dùng thì bấm Em muốn app có thêm gì? ở cuối trang đầu, hoặc vào mục Tài khoản. Chỉ thầy đọc được. Thầy trả lời thì app báo ở trang đầu.

**6. Ôn giữa kì và cuối kì**
- Chọn khối, bấm thẻ Học kì 1 hoặc Học kì 2.
- Ôn từng chương trước: đọc tóm tắt, rồi luyện 22 câu đủ ba dạng. Thoát giữa chừng thì lần sau bấm Làm tiếp.
- Sau đó làm đề thử giữa kì hoặc cuối kì, 90 phút, chấm thang điểm 10. Nộp bài xong, app chỉ ra chương em cần ôn lại.

**7. Ôn thi HSA, TSA, THPT**
- Bấm Ôn thi rồi chọn kì thi. Thẻ Ôn theo chuyên đề có lý thuyết kèm ví dụ, video và câu luyện. Thẻ Đề ôn tập để thi thử có bấm giờ.
- HSA: ba phần, 150 câu, 195 phút. Toán và Văn bắt buộc, phần 3 em chọn Tiếng Anh hoặc 3 trong 5 môn Khoa học. Muốn luyện riêng một phần thì ở danh sách đề bấm Chỉ Toán, Chỉ Văn, Chỉ Tiếng Anh hoặc Chỉ Khoa học tự nhiên. Khoa học chọn sẵn Lí, Hóa, Sinh, em đổi môn được.
- TSA: ba phần như thi thật, 100 câu, 150 phút (Toán 40 câu, Đọc hiểu 20 câu, Khoa học 40 câu). Có thể thi cả bài hoặc làm từng phần. Phần Đọc hiểu và Khoa học để bài đọc và câu hỏi cạnh nhau.
- THPT: 22 câu, 90 phút.
- Đề TSA có câu chọn nhiều đáp án và câu kéo thả: bấm vào thẻ để đưa vào ô trống, bấm vào ô để lấy thẻ ra.
- Đồng hồ chạy cả khi thoát app, nên chỉ bấm Bắt đầu khi có đủ thời gian. Lỡ thoát hay app tải lại thì mở app là vào đúng câu đang làm.
- Câu chưa chắc thì bấm Đánh dấu, làm hết lượt rồi quay lại.
- Nộp bài xong, bấm vào từng ô để xem lời giải.

**Ôn thi học sinh giỏi**
- Ở mục Học, chọn Toán 10, 11 hoặc 12 rồi bấm thẻ Ôn HSG. Phần Ôn chuyên đề có lý thuyết, dạng bài, bài tự luyện và đề kiểm tra của từng chuyên đề; phần Đề tự luyện là các đề thi thử cả chương trình. Đề có bấm giờ, thang điểm 20.
- Câu trả lời ngắn thì gõ đáp số. Câu tự luận thì làm ra giấy, chụp từng trang rồi nộp ngay dưới câu đó.
@CHAM_HS@
- Ảnh bài làm chỉ nằm trên máy của em. Đổi máy thì vẫn thấy điểm và nhận xét, nhưng không thấy ảnh.${CO_GIA_SU ? `

**8. Hỏi gia sư AI**
- Bấm Xin gợi ý khi đang làm, hoặc Em chưa hiểu câu này sau khi làm xong.
- Gia sư là máy, có thể sai. Thấy khác lời giải thì hỏi thầy.
- Bấm Chụp bài hoặc Chọn ảnh để gửi đề bài (nút hiện khi thầy đã bật). Em kiểm tra lại đề gia sư chép ra, làm theo gợi ý, rồi mới xem lời giải.
- Mỗi ngày có số lượt giới hạn, trong đó tối đa 5 ảnh. Không gửi thông tin riêng tư.` : ""}`;
const HD_GV = `**1. Tạo lớp**
- Vào Lớp, điền tên và mã lớp. Gửi link app cùng mã lớp cho học sinh.

**2. Theo dõi**
- Bấm vào lớp để xem số bài, số câu, tỉ lệ đúng, điểm đề HSA, TSA, THPT, điểm đề giữa kì, cuối kì và ngày học gần nhất.
- Chép bảng rồi dán vào Excel nếu cần lưu.
- Ô Kiểm tra trình độ cho biết chương nào nhiều em còn hổng, từng em hổng gì, ai chưa làm. Bài chỉ khoảng 15 câu nên là đánh giá sơ bộ.
- Khóa học sinh đã nghỉ hoặc hết hạn học. Muốn xóa hẳn một em thì khóa trước, nút Xóa sẽ hiện ra. Xóa rồi không lấy lại được.

**3. Duyệt học sinh mới**
- Em nào đăng ký xong cũng phải chờ thầy duyệt mới vào học được. Số em đang chờ hiện ở nút Lớp.
- Vào Lớp, xem tên và Gmail từng em rồi bấm Duyệt hoặc Từ chối. Nhiều em thì bấm Duyệt tất cả. Mỗi em được duyệt có hạn 1 năm.
- Trong lớp, bấm Gia hạn để thêm 1 năm hoặc cho dùng không giới hạn. Hết hạn thì app tự khóa, kết quả học vẫn giữ.
- Bấm nhầm Từ chối thì mở lớp đó ra, bấm Mở khóa.

**4. Trả lời câu học sinh chưa hiểu**
- Số đỏ ở nút Lớp báo có câu hỏi mới. Vào Lớp, bấm ô câu học sinh chưa hiểu.
- Các em cùng hỏi một câu được gộp lại. Trả lời một lần, mọi em gặp câu đó đều thấy. Đã chữa rồi thì bấm Đã chữa trên lớp.
- Mở từng lớp để xem Bài nhiều em còn yếu.${CO_GIA_SU ? "\n- Gia sư AI trả lời các em trước, cả câu Văn, Anh, Khoa học trong đề HSA, TSA. Câu nào em vẫn chưa hiểu mới gửi tới thầy. Ở mục Học sinh hỏi thầy, bấm AI soạn giúp để có sẵn câu trả lời, thầy đọc lại rồi gửi. Mọi câu AI trả lời được ghi trong bảng tính Nhật ký gia sư AI trên Google Drive của thầy." : ""}

**Đề xuất của học sinh**
- Học sinh gửi đề xuất cho app, mỗi em tối đa 3 đề xuất một ngày. Số đỏ ở nút Lớp tính cả đề xuất mới.
- Vào Lớp, bấm ô đề xuất. Chọn Sẽ làm, Đã có, Để sau hoặc Đã đọc; có thể kèm lời nhắn. Chỉ em gửi thấy trả lời trên app.
- Bấm Chép danh sách để gửi Claude khi muốn làm các đề xuất đó. Danh sách không kèm tên học sinh.

**Ôn học sinh giỏi**
- Mỗi khối Toán 10, 11, 12 có thẻ Ôn HSG: chuyên đề, bài tự luyện, đề có bấm giờ.
@CHAM_GV@
- Mở lớp, bấm vào tên học sinh để xem điểm. Thầy không thấy ảnh vì ảnh không được lưu.

**5. Giao bài có hạn nộp**
- Vào Lớp, mở lớp, bấm Giao bài. Chọn khối, loại bài, bài, hạn nộp rồi bấm Giao bài.
- Bấm vào bài đã giao để xem em nào đúng hạn, nộp muộn, chưa làm và kết quả cao nhất.
- Bấm Chép danh sách chưa làm để dán vào nhóm Zalo. App chưa gửi thông báo về điện thoại nên thầy nhắn thêm trên nhóm.

**6. Bảng thi đua**
- Mỗi lớp có bảng thi đua theo tuần, mỗi ngày đủ 15 câu được 15 điểm, từ câu 16 đúng được 1,5 điểm, sai được 1 điểm, tối đa 40 điểm một ngày.
- Vào Lớp, mở lớp, bấm Xem bảng thi đua. Bấm Chép lời khen để gửi nhóm Zalo.
- Có bảng theo ngày, tuần và tháng. Bảng tháng nêu tốp 5 để khen thưởng: đầu tháng, chọn Tháng, Tháng trước rồi bấm Chép tốp 5. App giữ bảng của một tháng liền trước. Em nào đặt tên không phù hợp thì bấm Ẩn.

**7. Gắn video**
- Mỗi bài Toán 10, 11, 12, chuyên đề HSA, TSA và chuyên đề Ôn HSG có Bản viết của thầy (khổ ngang) để viết khi quay. Mở bài, kéo xuống mục Vở ghi. Với Ôn HSG, mục này ở cuối thẻ Lý thuyết.
- Vào Nội dung, bấm Sửa ở bài cần gắn, dán link YouTube, bấm Lưu video.

**8. Thêm hoặc sửa bài**
- Bấm Chép lời nhắc cho Claude, dán vào Claude cùng file Word.
- Chép kết quả vào Thêm bài mới, bấm Kiểm tra và xem trước, đọc lại đáp án rồi Lưu.

**9. Thêm đề giữa kì, cuối kì**
- Làm như thêm bài mới, gửi Claude file Word của đề. Dòng @bai ghi chương là Đề ôn giữa kì 1, Đề ôn cuối kì 1, Đề ôn giữa kì 2 hoặc Đề ôn cuối kì 2.
- Đề hiện trong thẻ Học kì của khối đó, làm bấm giờ 90 phút, chấm thang điểm 10.

**10. Sao lưu dữ liệu**
- Vào Tài khoản, bấm Tải bản sao lưu mỗi tuần một lần, nên làm trên máy tính. File này giữ lớp, học sinh, hạn dùng, kết quả học, bài và video thầy thêm.
- Bấm Tải danh sách học sinh để có bảng mở bằng Excel.
- Hai file có tên và Gmail của học sinh nên chỉ cất ở nơi riêng của thầy, không gửi lên nhóm.

**11. Xem từng em đã học gì**
- Vào Lớp, mở lớp, bấm vào tên một em để xem ngày học, bài đã luyện, đề đã làm, bài giao đã nộp hay chưa và câu còn sai.
- Bấm Xem theo từng bài để biết mỗi bài, mỗi đề đã có những em nào làm và em nào chưa làm gì.

**12. Lưu ý**
- Đọc lại đáp án trước khi giao bài.
- Kết quả trong app để theo dõi việc tự học, không nên lấy làm điểm chính thức.
- App vẽ được đồ thị, bảng biến thiên và hình học đơn giản. Xem kỹ hình ở bước Kiểm tra và xem trước rồi mới lưu.`;
MAN.hd = () => khung(`${lui("Tài khoản")}<h1>Hướng dẫn sử dụng</h1>`, md((S.nguoi.gv ? HD_GV : HD_HS).replace("@CHAM_HS@", chamBat() ? "- AI đọc ảnh, chấm từng bước và nhận xét. AI có thể chấm nhầm, em so lại với đáp án." : `- ${CHUA_BAT}. Nộp bài xong, các em tự so với lời giải và tự chấm từng bước.`).replace("@CHAM_GV@", chamBat() ? "- AI chấm bài tự luận học sinh chụp gửi lên và ghi nhận xét." : `- ${CHUA_BAT}. Các em tự so với lời giải và tự chấm phần tự luận.`)));

/* ---------- Hôm nay học gì, phần cần củng cố, hỏi thầy ---------- */
/* 12 câu gần nhất của mỗi bài, "1" là đúng, "0" là sai */
const ghiGan = (id, dung) => { const k = kb(id); k.gd = ((k.gd || "") + (dung ? 1 : 0)).slice(-12); k.luc = Date.now(); };
const mucNam = k => !k ? null : k.gd && k.gd.length >= 5 ? { n: k.gd.length, d: k.gd.split("1").length - 1 } : k.lam >= 5 ? { n: k.lam, d: k.dung } : null;
const dsYeu = khoi => baiHoc().filter(b => b.cau.length && (!khoi || b.khoi === khoi)).map(b => [b, mucNam(S.td.bai[b.id])]).filter(([, m]) => m && m.d / m.n < .7).sort((a, b) => a[1].d / a[1].n - b[1].d / b[1].n);
const chuNam = m => m.n > 12 ? `đúng ${pt(m.d, m.n)}% số câu` : `đúng ${m.d}/${m.n} câu gần đây`;
const saiKhoi = khoi => S.td.sai.filter(i => conCau(i) && (laCauDe(i) ? metaDe(i.split("#")[0]) : layBai(i.split("~")[0])).khoi === khoi);
/* Câu sai chia theo nơi đã làm: bài học, đề HSA, TSA, THPT. Học sinh chọn ôn riêng từng nhóm */
const nguonSai = id => laCauDe(id) ? "Đề " + KY[kyDe(id)].ten : "Bài học";
function saiLoc() {
  const ids = S.td.sai.filter(conCau), m = new Map(); for (const i of ids) m.set(nguonSai(i), (m.get(nguonSai(i)) || 0) + 1);
  const loc = m.size > 1 && m.has(S.locSai) ? S.locSai : ""; return { ids: loc ? ids.filter(i => nguonSai(i) === loc) : ids, nhom: [...m], loc };
}
const khoaHN = () => "hn." + S.nguoi.uid + "." + S.khoi;
function taoViec() {
  const khoi = S.khoi, ds = baiHoc().filter(b => b.khoi === khoi && b.cau.length), viec = [], sai = saiKhoi(khoi).length;
  if (sai) viec.push({ l: "sai", n: Math.min(5, sai) });
  const lo = layKS(), kt = lo && !hetLT(lo) && khoi === "Toán " + lo.l && tiepLT(lo);
  if (kt) return [...viec, { l: "bai", id: kt, lai: onLai(lo, layBai(kt)), lt: tuanLT(lo) }];
  const ch = [...new Set(ds.map(b => b.chuong))], do_ = !laOT(khoi) && ch.find(c => lopDo(khoi, c));
  if (do_) return [...viec, { l: "on", ch: do_ }];
  const da = ds.filter(b => (S.td.bai[b.id] || {}).lam), gan = da.sort((a, b) => (S.td.bai[a.id].luc || 0) - (S.td.bai[b.id].luc || 0) || ds.indexOf(a) - ds.indexOf(b)).pop(), chua = b => !(S.td.bai[b.id] || {}).lan;
  const b = gan && (chua(gan) || S.td.bai[gan.id].tot / gan.cau.length < .6) ? gan : ds.slice(gan ? ds.indexOf(gan) + 1 : 0).find(chua) || ds.find(chua) || (dsYeu(khoi)[0] || [])[0];
  if (b) viec.push({ l: "bai", id: b.id, lai: b === gan || !chua(b) });
  else if (laOT(khoi)) { const d = maDe(kyKhoi(khoi)); viec.push({ l: "de", id: d.find(i => !S.td.de[i]) || d[0] }); }
  else if (ch.length) viec.push({ l: "on", ch: ch.sort((a, b) => phanTram(ds.filter(x => x.chuong === a)) - phanTram(ds.filter(x => x.chuong === b)))[0] });
  return viec;
}
function viecNay() {
  let v = nho.doc(khoaHN(), null);
  if (!v || v.ngay !== homNay() || v.viec.some(x => x.l === "bai" && !hienBai().some(b => b.id === x.id))) { v = { ngay: homNay(), viec: taoViec() }; nho.ghi(khoaHN(), v); }
  return v.viec;
}
/* Làm xong bất kỳ bài nào trong khối cũng tính là xong việc "học bài" của hôm nay */
function xongViec(l) { const v = nho.doc(khoaHN(), null); if (!v || v.ngay !== homNay()) return; const x = v.viec.find(x => x.l === l && !x.xong); if (x) { x.xong = 1; nho.ghi(khoaHN(), v); } }
const chuViec = x => x.l === "sai" ? ["Ôn " + x.n + " câu em từng làm sai", ""] : x.l === "on" ? ["Ôn chương 22 câu", x.ch] : x.l === "de" ? ["Làm " + metaDe(x.id).ten.toLowerCase(), "75 phút, có bấm giờ"] : (b => [x.lai ? "Học lại rồi luyện " + b.cau.length + " câu" : "Học bài mới, luyện " + b.cau.length + " câu", b.ten + (x.lt ? ` (${b.khoi}), theo lộ trình tuần ${x.lt}` : "")])(layBai(x.id));
function veHomNay() {
  if (S.nguoi.gv) return "";
  const v = viecNay(), giao = giaoEm().filter(g => !gbEm(S.td.bai)[g.id]); if (!v.length && !giaoEm().length) return "";
  const con = v.findIndex(x => !x.xong), y = dsYeu(S.khoi)[0], moi = hoiMoi();
  return (moi ? `<button class="luuy tl" data-a="hoiCua"><b>Thầy đã trả lời ${moi} câu em hỏi</b><br>Bấm để xem.</button>` : "") +
    `<section class="hn"><h2>Hôm nay của em</h2>${veGiaoEm()}<ol>${v.map((x, i) => { const [a, b] = chuViec(x); return `<li class="${x.xong ? "xong" : ""}"><i aria-hidden="true">${x.xong ? "✓" : i + 1}</i><span><b>${thoat(a)}</b>${b ? `<small>${thoat(b)}</small>` : ""}${x.xong ? '<small class="an-doc">Đã xong</small>' : ""}</span></li>`; }).join("")}</ol>` +
    (giao.length ? `<button class="nut rong" data-a="moGiao" data-v="${thoat(giao[0].id)}">Làm bài thầy giao</button>` : con < 0 ? `<p>Em đã xong việc hôm nay. Mai quay lại nhé!</p><button class="nut phu rong" data-a="hnThem">Học thêm</button>` : `<button class="nut rong" data-a="hnLam">${con ? "Làm việc tiếp theo" : "Bắt đầu"}</button>${Object.values(S.td.bai).some(k => k.lam) ? "" : `<p class="mo" style="margin:10px 0 0">Lớp em đang học bài khác? Em chọn bài đó trong danh sách, hôm sau app sẽ đi tiếp từ bài ấy.</p>`}`) +
    (y ? `<button class="hn-yeu" data-a="bai" data-v="${thoat(y[0].id)}"><span><small>Phần em cần củng cố</small><b>${thoat(y[0].ten)}</b></span><span class="sai">${chuNam(y[1])}</span></button>` : "") + "</section>";
}
function veYeu() {
  const y = dsYeu().slice(0, 5);
  return `<h2 style="margin:26px 0 4px">Phần em cần củng cố</h2>` + (y.length ? `<p class="mo">Dựa vào 12 câu gần nhất của mỗi bài. Bấm vào bài để học lại.</p>` + y.map(([b, m]) => `<button class="bai" data-a="bai" data-v="${thoat(b.id)}"><span class="giua"><b>${thoat(b.ten)}</b><span class="mo">${thoat(b.khoi)}</span></span><span class="sai">${chuNam(m)}</span></button>`).join("") + `<button class="nut rong" style="margin-top:16px" data-a="luyenYeu">Luyện 10 câu ở các phần này</button>`
    : `<p class="mo">${Object.values(S.td.bai).some(k => mucNam(k)) ? "Chưa thấy phần nào yếu. Em giữ vậy nhé!" : "Em làm ít nhất 5 câu của một bài thì app mới chỉ ra được phần cần củng cố."}</p>`);
}
/* Hỏi thầy. Mã câu: "bài~mã" hoặc "hsa01#vị trí" với đề HSA */
const noiHoi = (k, tao) => { const de = k.includes("#"), id = k.split(de ? "#" : "~")[0]; return de ? S.td.de[id] : S.td.bai[id] || (tao ? kb(id) : null); };
const layHoi = k => ((noiHoi(k) || {}).hoi || {})[k];
const cuaEm = () => nhatHoi(S.td, S.nguoi.uid, "").sort((a, b) => b.l - a.l);
const hoiMoi = () => { const x = nho.doc("xemtl." + S.nguoi.uid, 0); return cuaEm().filter(h => S.tl[h.k] && S.tl[h.k].l > Math.max(x, h.l)).length; };
const cauHoi = k => { const [d, i] = k.split("#"); return i === undefined ? timCau(k) : ((layDe(d) || { cau: [] }).cau[+i]); };
const tenHoi = k => { const [d, i] = k.split("#"); return i === undefined ? (layBai(k.split("~")[0]) || { ten: "Bài đã xóa" }).ten : `Đề ${KY[kyDe(d)].ten} số ${soDe(d)}${coDu(d) ? ", " + tenPhan(d) : ""}, câu ${+i + 1}`; };
const veTL = k => S.tl[k] ? `<div class="the tl"><h3>Thầy giải thích thêm</h3>${md(S.tl[k].t)}</div>` : "";
const nutHoi = (k, thay) => S.nguoi.gv ? "" : veTL(k) + (layHoi(k) ? `<div class="hoi"><span>${S.tl[k] ? "Em đã hỏi câu này." : "Đã gửi thầy. Thầy trả lời thì app sẽ báo cho em."}</span><button data-a="hieuRoi" data-v="${thoat(k)}">Em hiểu rồi</button></div>` : `<button class="nut phu rong" style="margin-top:12px" data-a="${CO_GIA_SU && (!thay || S.gsMon) ? "hoiAI" : "hoiThay"}" data-v="${thoat(k)}">Em chưa hiểu câu này</button>`);
const dapAn = q => (q.loai === "TLN" ? "" : q.y.map((t, j) => `<div class="pa"><b>${q.loai === "KT" ? "•" : q.loai === "DS" ? "abcd"[j] + ")" : "ABCDE"[j] + "."}</b>${md(t)}</div>`).join("")) + (q.loai === "CN" || q.loai === "KT" ? `<div><b>Đáp án</b>${md(daChu(q, q.da))}</div>${md(q.giai || "")}` : `<p><b>Đáp án: ${thoat(q.loai === "DS" ? [...q.da].map((c, j) => "abcd"[j] + (c === "Đ" ? " đúng" : " sai")).join(", ") : q.da.split("|")[0])}</b></p>${md(q.giai || "")}`);
async function taiTL() { try { S.tl = await Kho.traLoi(); } catch (e) { S.tl = S.tl || {}; } }
/* Gộp các em cùng hỏi một câu; hỏi sau lần thầy trả lời gần nhất thì tính là câu mới */
function gomHoi() { const m = new Map(); for (const h of S.hoi || []) { if (!cauHoi(h.k) && !h.k.includes("#")) continue; if (S.tl[h.k] && S.tl[h.k].l >= h.l) continue; m.set(h.k, [...(m.get(h.k) || []), h]); } return [...m].sort((a, b) => b[1].length - a[1].length || a[1][0].l - b[1][0].l); }
async function taiHoi() { if (!S.nguoi || !S.nguoi.gv) return; try { await Promise.all([taiTL(), taiDX()]); const hoi = await Kho.dsHoi(); S.dx = Kho.dsDX.sort((a, b) => b.l - a.l); S.hoi = hoi.sort((a, b) => a.l - b.l); if (S.man.ten === "hoi" && S.hoi.some(h => h.k.includes("#"))) for (const k of new Set(S.hoi.filter(h => h.k.includes("#")).map(h => h.k.split("#")[0]))) await napDe(k); } catch (e) { S.hoi = S.hoi || []; S.dx = S.dx || []; if (["hoi", "dexuat"].includes(S.man.ten)) bao(loiMang(e)); } if (["hoc", "lop", "hoi", "dexuat", "nd", "tk"].includes(S.man.ten) && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) ve(); }
const veHoi = () => { const g = gomHoi(), n = g.length; return S.hoi && (n || Object.keys(S.tl).length) ? `<button class="luuy tl" data-a="moHoi"><b>${n ? `${n} câu học sinh chưa hiểu` : "Không có câu hỏi mới"}</b><br>${n ? `Nhiều nhất: ${g[0][1].length} em cùng hỏi một câu. Bấm để xem và trả lời.` : "Bấm để xem lại các câu đã trả lời."}</button>` : ""; };
MAN.hoi = () => {
  if (!S.nguoi.gv) {
    const ds = cuaEm();
    return khung(`${lui("Ôn câu sai")}<h1>Câu em hỏi thầy</h1><p>Hiểu rồi thì bấm Em hiểu rồi để dọn danh sách.</p>`, ds.map(h => { const q = cauHoi(h.k); return `<section class="hoic"><span class="mo">${thoat(tenHoi(h.k))}</span>${q ? md(q.de) : ""}${h.t ? `<p class="mo">Em hỏi: ${thoat(h.t)}</p>` : ""}${q ? `<details><summary>Xem đáp án và lời giải</summary>${dapAn(q)}</details>` : ""}${nutHoi(h.k)}</section>`; }).join("") || `<div class="trong"><h2>Em chưa hỏi câu nào</h2><p>Làm xong một câu mà đọc lời giải vẫn chưa hiểu, em bấm Em chưa hiểu câu này.</p></div>`);
  }
  if (!S.hoi) return khung(`${lui("Lớp")}<h1>Học sinh hỏi thầy</h1>`, '<p class="mo">Đang tải…</p>');
  const g = gomHoi(), cu = Object.entries(S.tl).sort((a, b) => b[1].l - a[1].l).slice(0, 30);
  const o = (k, ds) => { const q = cauHoi(k); return `<section class="hoic"><span class="mo">${thoat(tenHoi(k))}</span>${ds ? `<h3>${ds.length} em chưa hiểu</h3>` : ""}${q ? md(q.de) : `<p class="mo">Không tìm thấy nội dung câu này.</p>`}${q ? `<details><summary>Xem đáp án và lời giải</summary>${dapAn(q)}</details>` : ""}${ds ? `<ul>${ds.map(h => `<li><b>${thoat(h.ten)}</b> <span class="mo">(${thoat(h.lop)})</span>${h.t ? ": " + thoat(h.t) : ""}</li>`).join("")}</ul>` : ""}
<form data-f="traloi" data-k="${thoat(k)}"><label class="o"><span>Thầy trả lời</span><textarea data-tl="${thoat(k)}" maxlength="1500" required placeholder="Gõ chữ bình thường là được, ví dụ: đặt t = x^2 rồi giải tiếp">${thoat((S.nhapTL || {})[k] ?? (ds ? "" : (S.tl[k] || {}).t || ""))}</textarea></label><div class="hang"><button class="nut">Gửi trả lời</button>${ds && q && CO_GIA_SU && S.gsMon ? `<button type="button" class="nut phu" data-a="soanAI" data-v="${thoat(k)}" ${S.dangSoan ? "disabled" : ""}>${S.dangSoan === k ? "Đang soạn…" : "AI soạn giúp"}</button>` : ""}${ds ? `<button type="button" class="nut phu" data-a="daChua" data-v="${thoat(k)}">Đã chữa trên lớp</button>` : `<button type="button" class="nut phu" data-a="thoiSua">Thôi</button>`}</div></form></section>`; };
  return khung(`${lui("Lớp")}<h1>Học sinh hỏi thầy</h1><p>Trả lời một lần, mọi em gặp câu này đều thấy.</p>`, (DUNG_THU ? '<p class="mo">Có câu hỏi mẫu để thầy xem thử, không phải học sinh thật.</p>' : "") + (CO_GIA_SU && S.gsMon && (S.dangSoan || canSoan().length > 1) ? `<button class="nut rong" style="margin-bottom:8px" data-a="soanHet" ${S.dangSoan ? "disabled" : ""}>${S.dangSoan ? "AI đang soạn…" : `AI soạn sẵn ${canSoan().length} câu trả lời`}</button><p class="mo" style="margin-bottom:16px">AI chỉ điền sẵn vào ô trả lời. Thầy đọc lại, sửa nếu cần rồi bấm gửi từng câu.</p>` : "") + (g.map(([k, ds]) => o(k, ds)).join("") || `<div class="trong"><h2>Không có câu hỏi mới</h2><p>Học sinh bấm Em chưa hiểu câu này thì câu đó hiện ở đây.</p></div>`) +
    (cu.length ? `<h2 class="muc">Đã trả lời</h2>` + cu.map(([k, t]) => S.suaTL === k ? o(k) : `<div class="dong"><div><b>${thoat(tenHoi(k))}</b><br><span class="mo">${new Date(t.l).toLocaleDateString("vi-VN")}</span>${md(t.t)}</div><button data-a="suaTL" data-v="${thoat(k)}">Sửa</button></div>`).join("") : ""));
};
/* AI soạn sẵn câu trả lời cho các câu học sinh đã gửi thầy. Chỉ điền vào ô, thầy đọc lại rồi mới gửi */
async function soanAI(k) {
  const q = cauHoi(k), ds = (gomHoi().find(x => x[0] === k) || [0, []])[1]; if (!q) return false;
  const de = k.includes("#"), id = k.split(de ? "#" : "~")[0], b = de ? layDe(id) : layBai(id), t = [...new Set(ds.map(h => (h.t || "").trim()).filter(Boolean))].slice(0, 5).join("; ");
  const r = await Kho.hoi({ soan: true, bai: { ten: b.ten, khoi: b.khoi, lythuyet: "", ...(de ? { phan: tenPhan(id) } : {}) }, cau: { ...cauGS(q), y: q.y, dapan: daChu(q, q.da), giai: q.giai, daTraLoi: true, traLoi: "" }, tin: [{ vai: "em", chu: ("Các em đọc lời giải mà vẫn chưa hiểu câu này. " + (t ? "Các em ghi: " + t : "Các em không ghi rõ vướng ở đâu.")).slice(0, 600) }] });
  (S.nhapTL = S.nhapTL || {})[k] = r.slice(0, 1500); return true;
}
async function chaySoan(ks) {
  if (S.dangSoan) return; let n = 0;
  try { for (const k of ks) { S.dangSoan = k; if (S.man.ten === "hoi") ve(); if (await soanAI(k)) n++; } } catch (e) { bao(loiMang(e)); }
  S.dangSoan = null; if (S.man.ten === "hoi") ve(); if (n) bao(n > 1 ? `Đã soạn sẵn ${n} câu. Thầy đọc lại từng câu rồi bấm Gửi trả lời.` : "Đã soạn xong. Thầy đọc lại rồi bấm Gửi trả lời.");
}
const canSoan = () => gomHoi().map(x => x[0]).filter(k => cauHoi(k) && !((S.nhapTL || {})[k] || "").trim()).slice(0, 10);
async function guiTL(k, t) {
  await taiTL(); const q = { ...S.tl, [k]: { t, l: Date.now() } };
  S.tl = Object.fromEntries(Object.entries(q).sort((a, b) => b[1].l - a[1].l).slice(0, 300));
  await Kho.luuTraLoi(S.tl); if (S.nhapTL) delete S.nhapTL[k]; S.suaTL = null; ve(); bao("Đã gửi. Học sinh mở lại app sẽ thấy.");
}
/* Bài nhiều em trong lớp còn yếu */
function lopYeu(hs) {
  const m = {}; for (const h of hs) for (const [id, k] of Object.entries(h.bai || {})) { const x = mucNam(k); if (!x) continue; const o = m[id] = m[id] || [0, 0]; o[1]++; if (x.d / x.n < .7) o[0]++; }
  const ds = Object.entries(m).filter(([id, o]) => o[0] >= 2 && layBai(id)).sort((a, b) => b[1][0] - a[1][0] || b[1][0] / b[1][1] - a[1][0] / a[1][1]).slice(0, 5);
  return ds.length ? `<section class="the" style="margin:16px 0"><h3>Bài nhiều em còn yếu</h3><p class="mo">Đúng dưới 70% các câu gần đây. Thầy có thể chữa lại trên lớp hoặc quay video.</p>${ds.map(([id, o]) => `<div class="dong"><div><b>${thoat(layBai(id).ten)}</b><br><span class="mo">${thoat(layBai(id).khoi)}</span></div><span class="sai">${o[0]}/${o[1]} em</span></div>`).join("")}</section>` : "";
}
const CHUA_HIEU = "Em đọc lời giải rồi mà vẫn chưa hiểu. Giải thích cho em từng bước thật dễ hiểu.";
const LAM_HOTRO = {
  hnLam() {
    const x = viecNay().find(x => !x.xong); if (!x) return ve();
    if (x.l === "sai") {
      const ids = saiKhoi(S.khoi).slice(0, x.n); if (!ids.length) { xongViec("sai"); return ve(); }
      const mo = () => { if (S.man.ten !== "hoc") return; batDau(null, "Ôn câu sai", ids.map(timCau).filter(Boolean), true); S.lt.ve = { ten: "hoc" }; ve(); };
      return thieuSai(ids).length ? napSai(ids).then(mo).catch(e => bao(loiMang(e))) : mo();
    }
    if (x.l === "on") return di("chuong", { khoi: S.khoi, ch: x.ch });
    if (x.l === "de") return LAM.moDe(x.id);
    di("bai", { id: x.id });
  },
  hnThem() { nho.ghi(khoaHN(), { ngay: homNay(), viec: taoViec() }); ve(); },
  luyenYeu() { batDau(null, "Phần em cần củng cố", chonCau(dsYeu().slice(0, 5).map(x => x[0]), 10), true); S.lt.ve = { ten: "tiendo" }; ve(); },
  hoiCua() { di("hoi"); nho.ghi("xemtl." + S.nguoi.uid, Date.now()); },
  hoiThay(k) {
    if (cuaEm().filter(h => !S.tl[h.k]).length >= 20) return bao("Em đang có 20 câu chờ thầy trả lời. Em bấm Em hiểu rồi ở câu cũ trước nhé.");
    $("#phu").innerHTML = `<div class="nenmo"><div class="tam" role="dialog" aria-modal="true" aria-label="Hỏi thầy"><div class="dau"><h3>Hỏi thầy câu này</h3><button data-a="dong">Đóng</button></div><form data-f="hoi" data-k="${thoat(k)}"><label class="o"><span>Em vướng ở chỗ nào? (không bắt buộc)</span><textarea id="hoi-t" maxlength="200" placeholder="Ví dụ: em không hiểu bước 2"></textarea><small>Chỉ thầy đọc được phần này.</small></label><button class="nut rong">Gửi thầy</button></form></div></div>`;
  },
  soanAI: k => chaySoan([k]), soanHet: () => chaySoan(canSoan()),
  hoiAI() { moGS(); if (!S.gs.tin.length) guiGS(CHUA_HIEU); },
  gsThay() { const g = S.gs, t = [...g.tin].reverse().find(t => t.vai === "em" && t.chu !== CHUA_HIEU && !g.goiY.includes(t.chu)); LAM.hoiThay(g.hoi); if (t && $("#hoi-t")) $("#hoi-t").value = t.chu.slice(0, 200); },
  hieuRoi(k) { const n = noiHoi(k); if (n && n.hoi) { delete n.hoi[k]; if (!Object.keys(n.hoi).length) delete n.hoi; } luuTD(true); ve(); },
  moHoi() { di("hoi"); taiHoi(); },
  daChua: async k => { try { await guiTL(k, "Thầy đã chữa câu này trên lớp. Còn vướng thì em hỏi lại nhé."); } catch (e) { bao(loiMang(e)); } },
  suaTL(k) { S.suaTL = k; ve(); }, thoiSua() { if (S.nhapTL) delete S.nhapTL[S.suaTL]; S.suaTL = null; ve(); }
};

/* ---------- Kiểm tra trình độ và lộ trình ---------- */
/* Kết quả nằm ở bai.gb.ks: l lớp, c số chương đã học xong, m mục tiêu, t lúc làm, d/n số câu đúng, kq {"11.8": [đúng, tổng]}, ch câu và lựa chọn, tu ngày bắt đầu lộ trình, lt bốn tuần, x {mã bài: [% tốt nhất, số lần]}, cu các lần trước */
const KS_N = 15, KS_TUAN = 7 * 864e5;
/* Chương nền của lớp dưới cần cho lớp này: [lớp, chương thứ mấy (tính từ 0), số câu] */
const NEN = { 10: [], 11: [[10, 5, 2], [10, 2, 1], [10, 7, 1]], 12: [[11, 8, 2], [11, 4, 1], [10, 3, 1]] };
const MUC_TIEU = { cb: ["Nắm chắc cơ bản", "3 bài một tuần", [2, 1, 0]], kg: ["Khá, giỏi", "4 bài một tuần", [2, 2, 0]], hsa: ["Thi HSA", "4 bài một tuần, có chuyên đề HSA", [2, 1, 1]] };
const MUC_KS = [["Vững", "v"], ["Cần ôn", "o"], ["Cần học lại", "h"]];
const dsChuong = l => [...new Set(GOC.filter(b => b.khoi === "Toán " + l && !hkDe(b)).map(b => b.chuong))];
const baiChuong = (l, i) => baiHoc().filter(b => b.khoi === "Toán " + l && b.chuong === dsChuong(l)[i] && b.cau.length);
const tenKhoa = k => { const [l, i] = String(k).split("."); return dsChuong(+l)[+i] || ""; };
const khoaCau = id => { const b = layBai(id.split("~")[0]); if (!b) return ""; const l = +b.khoi.slice(5), i = dsChuong(l).indexOf(b.chuong); return i < 0 ? "" : l + "." + i; };
const mucKS = ([d, n]) => d / n >= .75 ? 0 : d / n >= .4 || n < 2 ? 1 : 2;
/* Dữ liệu hỏng thì coi như chưa kiểm tra, để không làm lỗi trang lớp của thầy */
const layKS = bai => { const k = (((bai || S.td.bai) || {}).gb || {}).ks; return k && Array.isArray(k.lt) && k.lt.every(w => w && Array.isArray(w.b)) && k.kq && typeof k.kq === "object" ? k : undefined; };
const dangKS = () => S.ks || (S.ks = nho.doc("ks." + S.nguoi.uid, null)), luuKS = () => S.ks ? nho.ghi("ks." + S.nguoi.uid, S.ks) : nho.xoa("ks." + S.nguoi.uid);
const tron = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Chia n câu cho các chương, chương mới học được chia trước */
function chiaCau(ds, n, tran) { const m = ds.map(() => 0); while (n > 0 && m.some(x => x < tran)) for (let i = ds.length - 1; i >= 0 && n > 0; i--) if (m[i] < tran) { m[i]++; n--; } return m; }
function chonKS(l, c) {
  const cu = layKS(), tranh = new Set(((cu || {}).ch || []).map(x => x[0])), hoc = c ? [...Array(c).keys()] : l === 10 ? [0] : [], muc = [];
  if (!hoc.length) { const ds = [...dsChuong(l - 1).keys()]; chiaCau(ds, KS_N, 3).forEach((n, i) => muc.push([l - 1, i, n])); }
  else { muc.push(...NEN[l]); const nen = NEN[l].reduce((s, x) => s + x[2], 0); chiaCau(hoc, KS_N - nen, hoc.length === 1 ? 8 : 6).forEach((n, i) => muc.push([l, hoc[i], n])); }
  return muc.flatMap(([k, i, n]) => {
    const kho = tron(baiChuong(k, i)).map(b => { const q = tron(b.cau.filter(q => q.loai === "TN")); return [...q.filter(q => !tranh.has(q.id)), ...q.filter(q => tranh.has(q.id))]; }), ra = [];
    for (let v = 0; ra.length < n && kho.some(q => q[v]); v++) for (const q of kho) if (q[v] && ra.length < n) ra.push(q[v].id);
    return ra;
  });
}
/* Lộ trình 4 tuần: phần nền và phần hổng trước, mỗi tuần có thêm bài mới để theo kịp lớp */
function lapLT(k) {
  const sai = new Set(k.ch.filter(([id, tl]) => { const q = timCau(id); return !q || !cham(q, tl); }).map(x => x[0].split("~")[0])), on = [], moi = [], hsa = [];
  const them = (ds, b) => { if (!ds.includes(b.id)) ds.push(b.id); };
  const yeu = Object.entries(k.kq).map(([ma, x]) => ({ l: +ma.split(".")[0], i: +ma.split(".")[1], m: mucKS(x) })).filter(x => x.m).sort((a, b) => (a.l === k.l) - (b.l === k.l) || b.m - a.m || a.l - b.l || a.i - b.i);
  for (const y of yeu) { const ds = baiChuong(y.l, y.i), s = ds.filter(b => sai.has(b.id)); s.forEach(b => them(on, b)); if (y.m === 2) (y.l === k.l ? ds : ds.slice(0, 3)).forEach(b => them(on, b)); }
  dsChuong(k.l).forEach((_, i) => { if (i >= k.c) baiChuong(k.l, i).filter(b => !(S.td.bai[b.id] || {}).lan).forEach(b => { if (!on.includes(b.id)) them(moi, b); }); });
  baiHoc().filter(b => b.khoi === "Ôn thi HSA" && b.cau.length && !(S.td.bai[b.id] || {}).lan).forEach(b => them(hsa, b));
  const phan = MUC_TIEU[k.m][2], tong = phan[0] + phan[1] + phan[2], tuan = [];
  const cuoi = [...Array(k.c).keys()].reverse().flatMap(i => baiChuong(k.l, i).map(b => b.id)).filter(id => !on.includes(id)).sort((a, b) => ((S.td.bai[a] || {}).tot || 0) - ((S.td.bai[b] || {}).tot || 0));
  for (let t = 0; t < 4; t++) {
    const w = [...on.splice(0, phan[0]), ...moi.splice(0, phan[1]), ...hsa.splice(0, phan[2])];
    for (const kho of [on, moi, cuoi, hsa]) while (w.length < tong && kho.length) w.push(kho.shift());
    if (w.length) tuan.push(w);
  }
  return tuan;
}
/* Một bài coi là xong khi luyện đúng từ 60%, hoặc đã luyện 3 lần */
const xongLT = (k, id) => { const x = (k.x || {})[id]; return !!x && (x[0] >= 60 || x[1] >= 3); };
const tuanLT = k => Math.min(k.lt.length, Math.floor((Date.now() - k.tu) / KS_TUAN) + 1);
const demLT = k => { const ds = (k.lt || []).flatMap(w => w.b); return [ds.filter(id => xongLT(k, id)).length, ds.length]; };
const conLT = k => k.lt.flatMap(w => w.b).filter(id => !xongLT(k, id) && layBai(id) && !layBai(id).an);
/* Bài em luyện sau khi có lộ trình mà còn sai nhiều thì thêm vào tuần này */
const themLT = k => { const co = new Set(k.lt.flatMap(w => w.b)); return dsYeu().filter(([b]) => !co.has(b.id) && (S.td.bai[b.id].luc || 0) > k.tu).slice(0, 2).map(([b]) => b.id); };
const tiepLT = k => { const t = tuanLT(k), truoc = k.lt.slice(0, t).flatMap(w => w.b), con = conLT(k); return con.find(id => truoc.includes(id)) || themLT(k)[0] || con[0]; };
const hetLT = k => Date.now() - k.tu >= 4 * KS_TUAN || !conLT(k).length;
const onLai = (k, b) => b.khoi !== "Toán " + k.l && !laOT(b.khoi) || b.khoi === "Toán " + k.l && dsChuong(k.l).indexOf(b.chuong) < k.c;
function ghiLT(id, d, n) { const k = layKS(); if (!k || S.nguoi.gv || !k.lt.some(w => w.b.includes(id))) return; const x = (k.x || (k.x = {}))[id] || [0, 0]; k.x[id] = [Math.max(x[0], pt(d, n)), x[1] + 1]; }
const xoaViec = l => nho.xoa("hn." + S.nguoi.uid + ".Toán " + l);
function nopKS() {
  const o = S.ks, cu = layKS(), kq = {}; let d = 0;
  o.ids.forEach((id, i) => { const q = timCau(id), m = khoaCau(id); if (!q || !m) return; const x = kq[m] = kq[m] || [0, 0], ok = cham(q, o.tl[i]); x[1]++; if (ok) { x[0]++; d++; } });
  const k = { l: o.l, c: o.c, m: MUC_TIEU[o.m] ? o.m : "cb", t: Date.now(), d, n: o.ids.length, kq, ch: o.ids.map((id, i) => [id, o.tl[i] || "?"]).map(x => ({ 0: x[0], 1: x[1] })), tu: Date.now(), x: {}, cu: cu ? [...(cu.cu || []), { t: cu.t, d: cu.d, n: cu.n, l: cu.l }].slice(-6) : [] };
  k.lt = lapLT({ ...k, ch: k.ch.map(x => [x[0], x[1]]) }).map(b => ({ b })); kb("gb").ks = k;
  S.ks = null; luuKS(); xoaViec(k.l); S.khoi = "Toán " + k.l; nho.ghi("khoi", S.khoi); luuTD(true); di("lotrinh", { moi: 1 }, true);
}
const nhanMuc = m => `<span class="muc-ks ${MUC_KS[m][1]}">${MUC_KS[m][0]}</span>`;
const chonKSNut = (a, v, t, nho_, chon) => `<button class="chon" data-a="${a}" data-v="${v}" aria-pressed="${!!chon}"><span><b>${thoat(t)}</b>${nho_ ? `<br><span class="mo">${thoat(nho_)}</span>` : ""}</span></button>`;
MAN.ks = () => {
  const o = S.ks || (S.ks = { b: 1 });
  if (o.b === 1) return khung(`<p class="nho">Câu hỏi 1 trên 3</p><h1>Em là học sinh lớp mấy?</h1><p>App hỏi 3 câu, rồi em làm một bài kiểm tra ngắn để app lên lộ trình học riêng cho em.</p>`,
    [10, 11, 12].map(l => chonKSNut("ksLop", l, "Lớp " + l, "", o.l === l)).join("") + `<p style="text-align:center;margin-top:18px"><button class="mo" data-a="ksSau">Để sau, vào học luôn</button></p>`, false);
  if (o.b === 2) return khung(`${lui("Chọn lại lớp")}<p class="nho">Câu hỏi 2 trên 3</p><h1>Em học đến đâu rồi?</h1><p>Em bấm vào chương cuối cùng đã học xong trên lớp.</p>`,
    chonKSNut("ksChuong", 0, `Chưa học xong chương I lớp ${o.l}`, o.l > 10 ? `Bài kiểm tra sẽ hỏi kiến thức lớp ${o.l - 1}` : "", o.c === 0) + dsChuong(o.l).map((c, i) => chonKSNut("ksChuong", i + 1, c, "", o.c === i + 1)).join(""), false);
  if (o.b === 3) return khung(`${lui("Chọn lại chương")}<p class="nho">Câu hỏi 3 trên 3</p><h1>Mục tiêu của em là gì?</h1><p>App dựa vào đây để chọn bài và số bài mỗi tuần. Sau này em đổi lại được.</p>`,
    Object.entries(MUC_TIEU).map(([v, x]) => chonKSNut("ksChonMT", v, x[0], x[1], o.m === v)).join(""), false);
  const n = o.ids.length;
  return khung(`${lui("Chọn lại mục tiêu")}<h1>Bài kiểm tra trình độ</h1><p>Lớp ${o.l}, ${o.c ? "đã học xong " + thoat(dsChuong(o.l)[o.c - 1].split(".")[0].toLowerCase().replace(/ch\S+ng\s+(\S+)/, (m, x) => "Chương " + x.toUpperCase())) : "chưa học xong chương I"}. Mục tiêu: ${MUC_TIEU[o.m][0].toLowerCase().replace("hsa", "HSA")}</p>`,
    `<div class="the"><h3>${n} câu trắc nghiệm, khoảng ${Math.ceil(n * 1.3 / 5) * 5} phút</h3><ul style="margin:10px 0 0"><li>Em tự làm, có giấy nháp và máy tính cầm tay. Không xem sách, không hỏi bạn.</li><li>Câu nào chưa biết thì bấm <b>Em chưa biết làm</b>, đừng đoán. Lộ trình sẽ đúng với em hơn.</li><li>Bài này không tính điểm, không lên bảng thi đua. Chỉ em và thầy xem được kết quả.</li></ul></div><button class="nut rong" data-a="ksBatDau">Bắt đầu làm bài</button>`, false);
};
MAN.kslam = () => {
  const o = S.ks, q = o && o.ids && timCau(o.ids[o.i]); if (!q) return MAN.hoc();
  const tl = o.tl[o.i] || "", n = o.ids.length, cuoi = o.i === n - 1;
  return khung(`${lui("Tạm dừng")}<h2>Kiểm tra trình độ</h2><p class="nho">Câu ${o.i + 1} trên ${n}</p><div class="tien"><i style="width:${(o.i + (tl ? 1 : 0)) / n * 100}%"></i></div>`,
    `<div style="margin-bottom:16px;font-size:17px">${md(q.de)}</div>${q.y.map((t, i) => { const c = "ABCD"[i]; return `<button class="chon" data-a="ksTN" data-v="${c}" aria-pressed="${tl === c}"><i>${c}</i>${md(t)}</button>`; }).join("")}<button class="chon chua-biet" data-a="ksTN" data-v="?" aria-pressed="${tl === "?"}"><i>?</i><span>Em chưa biết làm</span></button>
<div class="hang" style="margin-top:18px"><button class="nut phu" data-a="ksDi" data-v="-1" ${o.i ? "" : "disabled"}>Câu trước</button><button class="nut" data-a="${cuoi ? "ksNop" : "ksDi"}" data-v="1" ${tl ? "" : "disabled"}>${cuoi ? "Nộp bài" : "Câu tiếp theo"}</button></div>`, false);
};
const dongLT = (k, id) => { const b = layBai(id); if (!b) return ""; const x = (k.x || {})[id], ok = xongLT(k, id); return `<button class="bai lt-bai ${ok ? "xong" : ""}" data-a="bai" data-v="${thoat(id)}"><i aria-hidden="true">${ok ? "✓" : ""}</i><span class="giua"><b>${thoat(b.ten)}</b><span class="mo">${laOT(b.khoi) ? "Chuyên đề " + b.khoi.slice(7) : (onLai(k, b) ? "Ôn lại" : "Bài mới") + ", " + thoat(b.khoi)}${x ? `. Đúng ${x[0]}%${ok ? "" : ", cần làm lại"}` : ""}</span></span>›</button>`; };
/* Danh sách việc cần làm, viết theo kết quả và mục tiêu của từng em */
function viecCan(k) {
  const loai = m => Object.entries(k.kq).filter(([, x]) => mucKS(x) === m).map(([ma]) => ma).sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  const ten = ds => ds.slice(0, 3).map(m => `${tenKhoa(m).replace(/^Chương \S+\.? /, "")} (Toán ${m.split(".")[0]})`).join("; ") + (ds.length > 3 ? ` và ${ds.length - 3} chương khác` : ""), hoc = loai(2), on = loai(1), v = [];
  const moi = k.lt.flatMap(w => w.b).map(layBai).filter(b => b && b.khoi === "Toán " + k.l && !onLai(k, b));
  if (hoc.length) v.push(["Học lại từ đầu", ten(hoc) + ". Đọc kỹ lý thuyết, tự làm ví dụ rồi mới luyện."]);
  if (on.length) v.push(["Ôn lại", ten(on) + "."]);
  if (!hoc.length && !on.length) v.push(["Giữ phần đã vững", "Em chưa hổng chương nào trong bài kiểm tra. Mỗi tuần ôn lại một bài cũ để không quên."]);
  if (moi.length) v.push(["Theo kịp bài trên lớp", `Học tiếp ${moi.length} bài mới trong 4 tuần, bắt đầu từ ${moi[0].ten}.`]);
  v.push(["Mỗi ngày một việc", "Mở app, làm việc trong ô Hôm nay của em, khoảng 30 phút. Câu sai thì ôn lại hôm sau."]);
  v.push(k.m === "cb" ? ["Đạt từ 60% mỗi bài", "Chưa đạt thì xem lại ví dụ và làm lại, chưa cần làm câu khó."] : k.m === "kg" ? ["Làm thêm đề thử học kì", "Cuối tuần 2 và tuần 4, mỗi lần làm một đề 90 phút trong thẻ Học kì."] : ["Luyện đề HSA", "Cuối tuần 2 và tuần 4, mỗi lần làm một đề 75 phút có bấm giờ."]);
  v.push(["Kiểm tra lại sau 4 tuần", "So với lần này để biết em tiến bộ đến đâu."]);
  return v;
}
MAN.lotrinh = () => {
  const k = layKS(); if (!k) return MAN.hoc();
  const t = tuanLT(k), [xong, tong] = demLT(k), them = themLT(k), het = hetLT(k), lan = [...(k.cu || []), k], muc = [0, 0, 0]; Object.values(k.kq).forEach(x => muc[mucKS(x)]++);
  return khung(`${lui("Trang chính")}<h1>Lộ trình của em</h1><p>Lớp ${k.l}. ${het ? "Đã đến lúc kiểm tra lại." : `Tuần ${t} trên ${k.lt.length}, xong ${xong}/${tong} bài.`}</p>`,
    (het ? `<div class="luuy"><b>Kiểm tra lại để xem em tiến bộ đến đâu</b><p style="margin:4px 0 12px">Câu hỏi sẽ khác lần trước.</p><button class="nut rong" data-a="ksMo">Kiểm tra lại trình độ</button></div>` : "") +
    `<h2 class="muc">Kết quả kiểm tra: đúng ${k.d}/${k.n} câu</h2><p class="mo">${lan.length > 1 ? "Các lần làm: " + lan.map(x => `${ngayVN(x.t)} đúng ${x.d}/${x.n}`).join("; ") + ". " : ""}Bài ngắn nên đây là đánh giá sơ bộ. Lộ trình sẽ tự chỉnh theo kết quả em luyện hằng ngày.</p>
<div class="ks-ch">${Object.entries(k.kq).sort((a, b) => a[0].localeCompare(b[0], "vi", { numeric: true })).map(([m, x]) => `<div><span><b>${thoat(tenKhoa(m))}</b><small>Toán ${m.split(".")[0]}, đúng ${x[0]}/${x[1]} câu</small></span>${nhanMuc(mucKS(x))}</div>`).join("")}</div>
<h2 class="muc">Những việc em cần làm</h2><ol class="viec-can">${viecCan(k).map(([a, b]) => `<li><b>${thoat(a)}</b><span>${thoat(b)}</span></li>`).join("")}</ol>
<h2 class="muc">Lộ trình ${k.lt.length} tuần</h2><p class="mo">Mỗi bài: đọc lý thuyết, xem ví dụ, luyện tập. Đúng từ 60% là xong.</p><details><summary>Mục tiêu: ${MUC_TIEU[k.m][0]}. Bấm để đổi</summary><div class="ks-mt">${Object.entries(MUC_TIEU).map(([v, x]) => `<button data-a="ksMucTieu" data-v="${v}" aria-pressed="${k.m === v}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join("")}</div></details>` +
    k.lt.map((w, i) => `<section class="the lt ${i + 1 === t && !het ? "nay" : ""}"><h3>Tuần ${i + 1}${i + 1 === t && !het ? " (tuần này)" : ""}</h3>${w.b.map(id => dongLT(k, id)).join("")}${i + 1 === t && !het && them.length ? `<p class="mo" style="margin:12px 0 0">App thêm vào vì gần đây em còn sai nhiều:</p>${them.map(id => dongLT(k, id)).join("")}` : ""}</section>`).join("") +
    `<button class="nut rong" data-a="ksHoc">${S.man.moi ? "Bắt đầu học theo lộ trình" : "Về trang chính"}</button><details style="margin-top:14px"><summary>Xem lại ${k.n} câu vừa kiểm tra</summary>${k.ch.map((x, i) => { const q = timCau(x[0]); if (!q) return ""; const ok = cham(q, x[1]); return `<section class="hoic"><h3>Câu ${i + 1}: <span class="${ok ? "dung" : "sai"}">${ok ? "đúng" : x[1] === "?" ? "chưa biết làm" : "sai, em chọn " + thoat(x[1])}</span></h3>${md(q.de)}<details><summary>Đáp án và lời giải</summary>${dapAn(q)}</details></section>`; }).join("")}</details>${het ? "" : `<p style="text-align:center;margin-top:10px"><button class="mo" data-a="ksMo">Làm lại bài kiểm tra</button></p>`}`);
};
/* Ô trên trang chính */
function veKS(vtri) {
  if (S.nguoi.gv || !S.hoSo) return "";
  const k = layKS(), o = dangKS();
  if (vtri === "tren") {
    if (o && o.ids && o.tl.length) return `<div class="luuy"><b>Bài kiểm tra trình độ đang làm dở</b><p style="margin:4px 0 12px">Em đã làm ${o.tl.filter(Boolean).length}/${o.ids.length} câu.</p><button class="nut rong" data-a="ksTiep">Làm tiếp</button></div>`;
    if (k || nho.doc("kssau." + S.nguoi.uid, 0) > Date.now()) return "";
    return `<div class="luuy"><b>Kiểm tra trình độ để có lộ trình riêng</b><p style="margin:4px 0 12px">Trả lời 3 câu hỏi rồi làm bài ${KS_N} câu. App sẽ chỉ ra phần em cần học trước.</p><div class="hang"><button class="nut" data-a="ksMo">Làm ngay</button><button class="nut phu" data-a="ksSau">Để sau</button></div></div>`;
  }
  if (!k) return ""; const [a, b] = demLT(k), het = hetLT(k);
  return `<button class="the lt-the" data-a="ksXem"><span><b>${het ? "Đến lúc kiểm tra lại trình độ" : `Lộ trình của em: tuần ${tuanLT(k)}/${k.lt.length}`}</b><small>${het ? "Xem em tiến bộ đến đâu sau lộ trình vừa rồi" : `Xong ${a}/${b} bài`}</small><span class="bar"><i style="width:${pt(a, b)}%"></i></span></span>›</button>`;
}
const LAM_KS = {
  ksMo() { S.ks = { b: 1 }; luuKS(); di("ks"); }, ksTiep: () => di("kslam"), ksXem: () => di("lotrinh"),
  ksSau() { nho.ghi("kssau." + S.nguoi.uid, Date.now() + 3 * 864e5); S.ks = null; luuKS(); di("hoc", {}, S.man.ten === "ks"); bao("Khi nào sẵn sàng, em vào Tiến độ để làm bài kiểm tra trình độ."); },
  ksLop(v) { S.ks = { b: 2, l: +v }; ve(); scrollTo(0, 0); },
  ksChuong(v) { const o = S.ks; o.c = +v; o.b = 3; ve(); scrollTo(0, 0); },
  ksChonMT(v) { const o = S.ks; o.m = v; o.ids = chonKS(o.l, o.c); o.tl = []; o.i = 0; o.b = 4; ve(); scrollTo(0, 0); },
  ksBatDau() { S.ks.tl = [""]; luuKS(); di("kslam", {}, true); },
  ksTN(v) { const o = S.ks; o.tl[o.i] = o.tl[o.i] === v ? "" : v; luuKS(); ve(); },
  ksDi(v) { const o = S.ks; o.i = Math.max(0, Math.min(o.ids.length - 1, o.i + +v)); luuKS(); ve(); scrollTo(0, 0); },
  ksNop() { const o = S.ks, t = o.ids.findIndex((_, i) => !o.tl[i]); if (t >= 0) { o.i = t; ve(); return bao(`Câu ${t + 1} em chưa chọn.`); } nopKS(); },
  ksMucTieu(v) { const k = layKS(); if (k.m === v) return; k.m = v; k.lt = lapLT({ ...k, ch: k.ch.map(x => [x[0], x[1]]) }).map(b => ({ b })); xoaViec(k.l); luuTD(true); ve(); },
  ksHoc() { S.khoi = "Toán " + layKS().l; S.hk = "bai"; di("hoc"); },
  ksLopXem: () => di("kslop", { ma: S.man.ma, tl: S.man.tl }),
  ksChep() { chep("Các em chưa làm bài kiểm tra trình độ:\n" + emLop().filter(h => !layKS(h.bai)).map((h, i) => `${i + 1}. ${h.ten}`).join("\n") + "\nCác em mở app, làm bài 15 câu ở trang chính để có lộ trình học riêng nhé.", "Đã chép danh sách. Dán vào nhóm lớp."); }
};
/* Phần của thầy */
const gomKS = hs => { const m = {}; for (const h of hs) for (const [k, x] of Object.entries((layKS(h.bai) || {}).kq || {})) { if (!tenKhoa(k) || !Array.isArray(x)) continue; const o = m[k] = m[k] || [0, 0, 0]; o[mucKS(x)]++; } return Object.entries(m).sort((a, b) => (b[1][1] + b[1][2]) - (a[1][1] + a[1][2]) || b[1][2] - a[1][2]); };
const dongKSGV = ([k, o]) => `<div class="dong"><div><b>${thoat(tenKhoa(k))}</b><br><span class="mo">Toán ${thoat(k.split(".")[0])}. ${o[2]} em cần học lại, ${o[1]} em cần ôn, ${o[0]} em vững</span></div><span class="sai">${o[1] + o[2]}/${o[0] + o[1] + o[2]} em</span></div>`;
function veKSGV() {
  const hs = emLop(), da = hs.filter(h => layKS(h.bai)), g = gomKS(da).filter(([, o]) => o[1] + o[2]).slice(0, 3);
  return !hs.length ? "" : `<section class="the" style="margin:16px 0"><h3>Kiểm tra trình độ</h3><p class="mo">${da.length}/${hs.length} em đã làm.${g.length ? " Các chương nhiều em còn hổng nhất:" : ""}</p>${g.map(dongKSGV).join("")}<button class="nut phu rong" style="margin-top:12px" data-a="ksLopXem">Xem kết quả từng em</button></section>`;
}
MAN.kslop = () => {
  if (!S.hs) return MAN.hoc();
  const hs = emLop(), da = hs.filter(h => layKS(h.bai)).sort((a, b) => layKS(a.bai).d / layKS(a.bai).n - layKS(b.bai).d / layKS(b.bai).n), chua = hs.filter(h => !layKS(h.bai)), g = gomKS(da);
  return khung(`${lui(thoat(S.man.tl))}<h1>Kiểm tra trình độ</h1><p>${da.length}/${hs.length} em đã làm.</p>`, (DUNG_THU ? '<p class="mo">Dữ liệu mẫu, không phải học sinh thật.</p>' : "") +
    (g.length ? `<h2 class="muc">Theo chương</h2><p class="mo">Số bên phải là số em cần ôn hoặc cần học lại. Mỗi em chỉ làm 1 đến vài câu mỗi chương, thầy xem như gợi ý.</p>${g.map(dongKSGV).join("")}` : "") +
    (da.length ? `<h2 class="muc">Từng em</h2><p class="mo">Em làm đúng ít hơn xếp trước.</p>${da.map(h => { const k = layKS(h.bai), y = Object.entries(k.kq || {}).filter(([m, x]) => tenKhoa(m) && mucKS(x)).sort((a, b) => mucKS(b[1]) - mucKS(a[1])), [a, b] = demLT(k); return `<details class="ks-em"><summary><span><b>${thoat(h.ten)}</b><small>Lớp ${+k.l}, mục tiêu: ${(MUC_TIEU[k.m] || MUC_TIEU.cb)[0]}. Làm ngày ${ngayVN(k.t)}. Lộ trình xong ${a}/${b} bài</small></span><span>${+k.d}/${+k.n}</span></summary>${y.map(([m, x]) => `<div class="ks-dong"><span>${thoat(tenKhoa(m))} (Toán ${thoat(m.split(".")[0])})</span>${nhanMuc(mucKS(x))}</div>`).join("") || "<p>Chưa thấy chương nào hổng.</p>"}${(k.cu || []).length ? `<p class="mo">Lần trước: ${k.cu.map(x => `${ngayVN(x.t)} đúng ${+x.d}/${+x.n}`).join("; ")}</p>` : ""}</details>`; }).join("")}` : "") +
    (chua.length ? `<h2 class="muc">Chưa làm (${chua.length} em)</h2><p>${chua.map(h => thoat(h.ten)).join(", ")}</p><button class="nut phu rong" data-a="ksChep">Chép danh sách để nhắc lớp</button>` : ""));
};

/* ---------- Bài thầy giao ---------- */
/* ---------- Thi đua của lớp ---------- */
/* Từng ngày nằm ở bai.gb.td = {ng: {ngày: {c: số câu, p: điểm cộng thêm từ câu 16}}, an: 1 nếu em không muốn hiện tên}, giữ 70 ngày */
const TD = { du: 15, dung: 1.5, sai: 1, toiDa: 40 };
/* Sáu bảng: ngày, tuần, tháng, mỗi loại có kì này và kì trước. Bảng ngày, tuần nêu 10 bạn, bảng tháng nêu 5 bạn để khen thưởng */
const BANG_TD = { hn: ["Hôm nay", 10], hq: ["Hôm qua", 10], tu: ["Tuần này", 10], tt: ["Tuần trước", 10], th: ["Tháng này", 5], tp: ["Tháng trước", 5] };
const LOAI_TD = [["Ngày", "hn", "hq"], ["Tuần", "tu", "tt"], ["Tháng", "th", "tp"]], loaiTD = b => LOAI_TD.find(l => l.includes(b));
const dauThang = lech => { const d = new Date(); return homNay(new Date(d.getFullYear(), d.getMonth() + lech, 1)).slice(0, 7); };
const homQua = () => { const d = new Date(); d.setDate(d.getDate() - 1); return homNay(d); };
const khoaTD = b => ({ hn: homNay, hq: homQua, tu: dauTuan, tt: () => dauTuan(-1), th: () => dauThang(0), tp: () => dauThang(-1) })[b]();
const diemNgay = o => o && o.c >= TD.du ? Math.min(TD.toiDa, TD.du + o.p) : 0;
const chuDiem = d => String(d).replace(".", ",");
function soTD() { const k = kb("gb"); return k.td || (k.td = { ng: {} }); }
function gopTD(b) {
  const k = khoaTD(b), tuan = b === "tu" || b === "tt", cuoi = b === "tt" ? dauTuan() : "9999", o = { k, n: 0, c: 0, d: 0 };
  for (const [h, x] of Object.entries(soTD().ng)) if (tuan ? h >= k && h < cuoi : h.startsWith(k)) { o.c += x.c; o.d += diemNgay(x); if (x.c >= TD.du) o.n++; }
  return o;
}
/* ds: [[mã câu, làm đúng?]]. Mỗi câu chỉ tính một lần trong ngày. Đủ 15 câu được 15 điểm, từ câu 16 đúng 1,5 điểm, sai 1 điểm */
function congTD(ds) {
  if (S.nguoi.gv || !ds.length) return;
  const h = homNay(), kho = "tdc." + S.nguoi.uid, c = nho.doc(kho, null), da = new Set(c && c.h === h ? c.ds : []), moi = ds.filter(([i]) => !da.has(i)); if (!moi.length) return;
  nho.ghi(kho, { h, ds: [...da, ...moi.map(x => x[0])] }); const k = soTD(), o = k.ng[h] || (k.ng[h] = { c: 0, p: 0 });
  k.ng = Object.fromEntries(Object.entries(k.ng).sort().slice(-70));
  for (const [, dung] of moi) if (o.c < 300) { o.t = (o.t ?? Math.min(o.c, TD.du) + o.p) + (dung ? TD.dung : TD.sai); o.c++; if (o.c > TD.du) o.p = Math.min(TD.toiDa, o.p + (dung ? TD.dung : TD.sai)); }
}
const dongTD = () => ({ lop: S.hoSo.lop, ten: S.hoSo.ten, ...Object.fromEntries(Object.keys(BANG_TD).map(b => [b, gopTD(b)])) });
let daGuiTD = "";
async function guiTD() {
  if (S.nguoi.gv || !S.hoSo || S.khoaTK) return;
  const v = dongTD(), an = soTD().an, m = S.nguoi.uid + JSON.stringify(v) + !!an; if (m === daGuiTD || an || !Object.keys(BANG_TD).some(b => v[b].d)) return;
  try { await Kho.luuThiDua(v); daGuiTD = m; } catch (e) { /* thầy chưa dán quy tắc mới thì bảng chưa chạy, việc học không bị ảnh hưởng */ }
}
async function luuXa() { const k = await dongBo(); if (k) await guiTD(); return k; }
/* Học sinh giữ bản đã tải trong 20 phút để tiết kiệm lượt đọc miễn phí */
async function taiTD(lop, moi) {
  const kho = "tdl." + S.nguoi.uid, c = nho.doc(kho, null), u = S.nguoi.uid;
  if (!S.nguoi.gv && !moi && c && c.lop === lop && c.t === dauTuan() && Date.now() - c.l < 12e5) { S.tdl = c; return; }
  try { const ds = await Kho.thiDua(lop); if (!S.nguoi || S.nguoi.uid !== u) return; S.tdl = { lop, t: dauTuan(), l: Date.now(), ds }; if (!S.nguoi.gv) nho.ghi(kho, S.tdl); }
  catch (e) { S.tdl = { lop, ds: [], loi: /permission/.test(String(e && (e.code || e.message))) ? "quyen" : "mang" }; }
}
/* Xếp từ cao xuống, bằng điểm thì cùng hạng. Dòng của em nào lâu chưa mở app vẫn khớp đúng tuần, tháng nhờ khóa k */
function xepTD(b) {
  const k = khoaTD(b), an = S.nd.tdAn || []; let ds = S.tdl.ds;
  if (!S.nguoi.gv) { ds = ds.filter(x => x.uid !== S.nguoi.uid); if (!soTD().an) ds = [...ds, { uid: S.nguoi.uid, ...dongTD() }]; }
  const o = ds.map(x => ({ uid: x.uid, ten: x.ten, ...loaiTD(b).slice(1).map(m => x[m]).find(y => y && y.k === k) })).filter(x => x.d > 0 && !an.includes(x.uid)).sort((a, c) => c.d - a.d || String(a.ten).localeCompare(String(c.ten), "vi"));
  o.forEach((x, i) => { x.h = i && o[i - 1].d === x.d ? o[i - 1].h : i + 1; }); return o;
}
const dauBang = (b, ds) => ds.filter(x => x.h <= BANG_TD[b][1]);
const chuThang = lech => { const [n, t] = dauThang(lech).split("-"); return `tháng ${+t}/${n}`; };
const chuTuan = lech => { const f = d => d.toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" }), a = new Date(dauTuan(lech) + "T00:00:00"), b = new Date(a); b.setDate(b.getDate() + 6); return `${f(a)} đến ${f(b)}`; };
const dongHang = (x, nut = "", motNgay) => `<li class="${x.uid === S.nguoi.uid ? "em" : ""}"><i class="${x.h <= 3 ? "h" + x.h : ""}">${x.h}</i><span><b>${thoat(x.ten)}${x.uid === S.nguoi.uid ? " (em)" : ""}</b><small>${motNgay ? "" : x.n + " ngày đủ bài, "}${x.c} câu</small></span><strong>${chuDiem(x.d)}<small> điểm</small></strong>${nut}</li>`;
/* Lời nhắn riêng cho em, không nói hạng của em khi em ở ngoài bảng */
/* Mức điểm đang cần để có tên trên bảng */
const mucTD = (ds, b) => (ds[BANG_TD[b][1] - 1] || { d: TD.du }).d;
function loiTD(ds, b = "tu") {
  if (soTD().an) return "Em đang ẩn tên khỏi bảng.";
  const { d } = gopTD(b), x = ds.find(y => y.uid === S.nguoi.uid), o = soTD().ng[homNay()] || { c: 0, p: 0 }, tren = BANG_TD[b][1], con = TD.toiDa - diemNgay(o);
  const thieu = o.c < TD.du ? ` Làm ${o.c ? "thêm " : ""}${TD.du - o.c} câu hôm nay để được ${TD.du} điểm.` : con <= 0 ? " Hôm nay em đã đạt điểm tối đa." : "";
  if (!x || x.h > tren) {
    const can = mucTD(ds, b) - d, ngay = Math.ceil((can - con) / TD.toiDa);
    return `Em có ${chuDiem(d)} điểm, cần thêm ${chuDiem(can)} điểm để vào bảng.${can > con ? b === "hn" ? " Hôm nay không kịp nữa, mai em làm sớm hơn nhé." : ` Khoảng ${ngay + (con > 0 ? 1 : 0)} ngày nữa là đạt nếu mỗi ngày được ${TD.toiDa} điểm.` : ""}${thieu}`;
  }
  const tr = ds.filter(y => y.d > d).pop();
  return (tr ? `Em đang hạng ${x.h}, còn ${chuDiem(tr.d - d)} điểm nữa là bằng ${tr.ten}.` : "Em đang dẫn đầu lớp!") + thieu;
}
const veMuc = (ds, b) => `<p class="muc-td">Cần ít nhất <b>${chuDiem(mucTD(ds, b))} điểm</b> để vào bảng ${b === "hn" ? "hôm nay" : b === "tu" ? "tuần này" : "tháng này"}</p>`;
/* Điểm từng ngày trong tuần của em */
function veNgayTD() {
  const a = new Date(dauTuan() + "T00:00:00"), nay = homNay();
  return `<h2 class="muc">Điểm từng ngày của em</h2><div class="ngay-td">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((t, i) => { const d = new Date(a); d.setDate(d.getDate() + i); const h = homNay(d), o = soTD().ng[h]; return `<div class="${h === nay ? "td-nay" : ""} ${diemNgay(o) ? "td-co" : ""}"><span>${t}</span><b>${h > nay ? "" : chuDiem(diemNgay(o))}</b><small>${h > nay ? "" : (o ? o.c : 0) + " câu"}</small></div>`; }).join("")}</div>`;
}
function veThiDua() {
  if (S.nguoi.gv || !S.hoSo || !S.tdl || S.tdl.loi) return "";
  const ds = xepTD("tu");
  return `<section class="the td"><div class="td-dau"><h2>Thi đua của lớp</h2><small class="mo">Tuần ${chuTuan(0)}</small></div>${ds.length ? `<ol class="hang-td">${ds.slice(0, 3).map(x => dongHang(x)).join("")}</ol>` : '<p>Tuần này chưa bạn nào có điểm. Em mở hàng nhé!</p>'}${veMuc(ds, "tu")}<p class="td-em">${thoat(loiTD(ds))}</p><button class="nut phu rong" data-a="xemTD">Xem bảng thi đua</button></section>`;
}
const veThiDuaGV = () => {
  if (!S.tdl || S.tdl.lop !== S.man.ma) return "";
  const ds = S.tdl.loi ? [] : xepTD("tu"), ngay = new Date().getDate();
  return `<section class="the td" style="margin:0 0 18px"><div class="td-dau"><h3>Thi đua tuần này</h3><small class="mo">${chuTuan(0)}</small></div>${S.tdl.loi === "quyen" ? '<p class="mo">Bảng chưa chạy vì Firebase chưa có quy tắc mới. Thầy dán quy tắc một lần là xong.</p>' : S.tdl.loi ? '<p class="mo">Chưa tải được bảng. Thầy mở lại lớp khi có mạng.</p>' : `${ds.length ? `<ol class="hang-td">${ds.slice(0, 3).map(x => dongHang(x)).join("")}</ol>` : '<p class="mo">Tuần này chưa em nào có điểm.</p>'}${ngay <= 10 && xepTD("tp").length ? `<button class="luuy tl" data-a="xemTD" data-v="tp"><b>Đã có tốp 5 ${chuThang(-1)}</b><br>Bấm để xem và chép danh sách khen thưởng.</button>` : ""}<button class="nut phu rong" data-a="xemTD">Xem bảng thi đua</button>`}</section>`;
};
MAN.thidua = () => {
  const gv = S.nguoi.gv, dau = `${lui(gv ? S.man.tl : "Học")}<h1>Thi đua của lớp</h1><p>Tính theo độ chăm, không tính theo điểm thi.</p>`;
  if (!S.tdl) return khung(dau, '<p class="mo">Đang tải…</p>');
  const b = BANG_TD[S.man.b] ? S.man.b : "tu", L = loaiTD(b), thang = L[0] === "Tháng", nay = L[1] === b, ds = S.tdl.loi ? [] : dauBang(b, xepTD(b)), khen = b === "tu" && !S.tdl.loi ? xepTD("tt").filter(x => x.h <= 3).slice(0, 5) : [], an = S.nd.tdAn || [], bi = gv ? S.tdl.ds.filter(x => an.includes(x.uid)) : [];
  return khung(dau, `<div class="tab" role="tablist">${LOAI_TD.map(l => `<button role="tab" data-a="doiTD" data-v="${l[1]}" aria-selected="${l === L}">${l[0]}</button>`).join("")}</div><div class="ky-td">${L.slice(1).map(k => `<button data-a="doiTD" data-v="${k}" aria-pressed="${k === b}">${BANG_TD[k][0]}</button>`).join("")}</div><p class="mo">${thang ? `Tốp 5 chăm học ${chuThang(nay ? 0 : -1)}${nay ? ", tính đến hôm nay" : ""}` : L[0] === "Ngày" ? ngayThu(khoaTD(b) + "T00:00:00") : "Từ " + chuTuan(nay ? 0 : -1)}</p>` +
    (S.tdl.loi ? '<p>Chưa tải được bảng. Thử lại khi có mạng.</p>' : ds.length ? `<ol class="hang-td">${ds.map(x => dongHang(x, gv ? `<button data-a="anTD" data-v="${thoat(x.uid)}" aria-label="Ẩn ${thoat(x.ten)}">Ẩn</button>` : "", L[0] === "Ngày")).join("")}</ol>` : `<div class="trong"><h2>Chưa có ai trên bảng</h2><p>Bạn nào làm đủ ${TD.du} câu trong một ngày là có điểm.</p></div>`) +
    (gv ? (ds.length ? `<button class="nut rong" style="margin-top:16px" data-a="khenTD">${thang ? "Chép tốp 5 để khen thưởng" : "Chép lời khen để gửi nhóm Zalo"}</button>` : "") + (bi.length ? `<h2 class="muc">Đang ẩn khỏi bảng</h2>${bi.map(x => `<div class="dong"><div><b>${thoat(x.ten)}</b></div><button data-a="hienTD" data-v="${thoat(x.uid)}">Hiện lại</button></div>`).join("")}` : "")
      : (nay && !S.tdl.loi ? `${veMuc(xepTD(b), b)}<p class="td-em">${thoat(loiTD(xepTD(b), b))}</p>` : "") + (thang ? "" : veNgayTD())) +
    (khen.length ? `<div class="luuy" style="margin-top:18px"><b>Dẫn đầu tuần trước:</b> ${khen.map(x => thoat(x.ten)).join(", ")}</div>` : "") +
    `<div class="the" style="margin-top:18px"><h3>Cách tính điểm</h3><ul style="margin:8px 0 0"><li>Làm đủ ${TD.du} câu trong ngày: được ${TD.du} điểm.</li><li>Từ câu thứ ${TD.du + 1}: câu đúng ${chuDiem(TD.dung)} điểm, câu sai ${TD.sai} điểm.</li><li>Tối đa ${TD.toiDa} điểm một ngày.</li><li>Làm lại cùng một câu trong ngày chỉ tính một lần. Câu bấm vội dưới 5 giây mà sai thì không tính.</li><li>Học trên điện thoại hay máy tính đều được cộng. Câu trong đề thi chỉ được cộng sau khi nộp bài.</li><li>Bảng tuần tính lại từ thứ Hai. Bảng tháng cộng điểm từ ngày 1 đến hết tháng, chọn 5 bạn chăm nhất.</li></ul></div>` +
    (gv ? "" : `<button class="nut phu rong" data-a="${soTD().an ? "hienEm" : "anEm"}">${soTD().an ? "Hiện tên em trên bảng" : "Ẩn tên em khỏi bảng"}</button>`));
};
async function doiAnTD(ds, chu) { await Kho.luuAnTD(ds); S.nd.tdAn = ds; ve(); bao(chu); }
const LAM_TD = {
  xemTD(v) { di("thidua", { ...(S.nguoi.gv ? { ma: S.man.ma, tl: S.man.tl } : {}), b: v || "tu" }); },
  doiTD(v) { S.man.b = v; ve(); },
  async anTD(v) { try { await doiAnTD([...(S.nd.tdAn || []).filter(x => x !== v), v].slice(-200), "Đã ẩn em này khỏi bảng."); } catch (e) { bao(loiMang(e)); } },
  async hienTD(v) { try { await doiAnTD((S.nd.tdAn || []).filter(x => x !== v), "Đã hiện lại."); } catch (e) { bao(loiMang(e)); } },
  khenTD() {
    const b = S.man.b || "tu", thang = loaiTD(b)[0] === "Tháng", ds = dauBang(b, xepTD(b));
    chep(`${thang ? `TỐP 5 CHĂM HỌC ${chuThang(b === "th" ? 0 : -1).toUpperCase()}` : loaiTD(b)[0] === "Ngày" ? `BẢNG THI ĐUA NGÀY ${ngayVN(khoaTD(b) + "T00:00:00")}` : `BẢNG THI ĐUA TUẦN ${chuTuan(b === "tu" ? 0 : -1).toUpperCase()}`}\nLớp ${S.man.tl}${b === "th" ? `, tính đến ${ngayVN(Date.now())}` : ""}\n${ds.map(x => `${["🥇", "🥈", "🥉"][x.h - 1] || x.h + "."} ${x.ten}: ${chuDiem(x.d)} điểm (${loaiTD(b)[0] === "Ngày" ? "" : x.n + " ngày đủ bài, "}${x.c} câu)`).join("\n")}\nThầy khen các em đã chăm chỉ! Cả lớp cố gắng nhé, mỗi ngày làm đủ ${TD.du} câu trên app Học toán.`, thang ? "Đã chép tốp 5." : "Đã chép. Thầy dán vào nhóm Zalo của lớp.");
  },
  async anEm() { soTD().an = 1; daGuiTD = ""; luuTD(true); ve(); try { await Kho.luuThiDua(null); bao("Đã ẩn tên em khỏi bảng."); } catch (e) { bao(loiMang(e)); } },
  hienEm() { delete soTD().an; luuTD(true); ve(); bao("Đã hiện tên em trên bảng."); }
};

/* g = {id, lop, l: "bai" | "chuong" | "de", v: mã bài | "khối|chương" | mã đề, giao, han, ghi}. Kết quả của em nằm ở bai.gb.gb[g.id] = {l: lúc xong lần đầu, d, m, n} */
const tenGiao = g => g.l === "bai" ? (layBai(g.v) || {}).ten : g.l === "chuong" ? "Ôn " + g.v.split("|")[1] : (m => m && (m.ot ? `Đề ${KY[m.ot].ten} số ${soDe(m.id)}${coDu(m.id) ? ", " + tenPhan(m.id) : ""}` : `${m.bai ? m.ten : "Đ" + m.ten.slice(1)}, ${m.ky}`))(metaDe(g.v));
const khoiGiao = g => g.l === "bai" ? (layBai(g.v) || {}).khoi : g.l === "chuong" ? g.v.split("|")[0] : (metaDe(g.v) || {}).khoi;
const loaiGiao = g => g.l === "bai" ? `Luyện ${(layBai(g.v) || { cau: [] }).cau.length} câu` : g.l === "chuong" ? "Luyện 22 câu" : `Làm đề ${metaDe(g.v).phut} phút`;
const gbEm = bai => ((bai || {}).gb || {}).gb || {};
const ngayThu = t => new Date(t).toLocaleDateString("vi-VN", { weekday: "short", day: "numeric", month: "numeric" });
const cachNgay = t => Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
const chuHanNop = h => { const n = cachNgay(h); return n < 0 ? `<span class="sai">Quá hạn ${-n} ngày</span>` : n === 0 ? '<span class="sai">Hạn hôm nay</span>' : n === 1 ? '<span class="sai">Hạn ngày mai</span>' : `Hạn ${ngayThu(h)}, còn ${n} ngày`; };
/* Em thấy bài đang giao: chưa xong thì hiện đến 14 ngày sau hạn, xong rồi thì hiện đến hết hạn */
const giaoEm = () => S.nguoi.gv || !S.hoSo ? [] : S.giao.filter(g => g.lop === S.hoSo.lop && tenGiao(g) && (g.l !== "bai" || !layBai(g.v).an) && cachNgay(g.han) >= (gbEm(S.td.bai)[g.id] ? 0 : -14)).sort((a, b) => a.han - b.han);
function ghiGiao(l, v, d, m) {
  const ds = giaoEm().filter(g => g.l === l && g.v === v); if (!ds.length) return;
  const k = kb("gb"); k.gb = k.gb || {};
  for (const g of ds) { const c = k.gb[g.id]; k.gb[g.id] = c ? { l: c.l, d: Math.max(c.d, d), m, n: c.n + 1 } : { l: Date.now(), d, m, n: 1 }; }
  k.gb = Object.fromEntries(Object.entries(k.gb).sort((a, b) => b[1].l - a[1].l).slice(0, 80));
}
const diemGB = k => `${vn(k.d)}/${k.m}`;
const veGiaoEm = () => { const ds = giaoEm(), gb = gbEm(S.td.bai); return !ds.length ? "" : `<h3>Bài thầy giao</h3><div class="giao">${ds.map(g => { const k = gb[g.id]; return `<button data-a="moGiao" data-v="${thoat(g.id)}" class="${k ? "xong" : ""}"><i aria-hidden="true">${k ? "✓" : "!"}</i><span><b>${thoat(tenGiao(g))}</b><small>${loaiGiao(g)}. ${k ? `Đã xong${k.l > g.han ? " (nộp muộn)" : ""}, ${diemGB(k)}` : chuHanNop(g.han)}</small>${g.ghi ? `<small>Thầy dặn: ${thoat(g.ghi)}</small>` : ""}</span></button>`; }).join("")}</div><h3>Tự học</h3>`; };
async function taiGiao() { try { S.giao = await Kho.giaoBai(); } catch (e) { S.giao = S.giao || []; } }
/* Phần của thầy */
const emLop = () => (S.hs || []).filter(x => !x.cho);
const chiaGiao = g => { const o = { dung: [], muon: [], chua: [] }; for (const h of emLop()) { const k = gbEm(h.bai)[g.id]; o[!k ? "chua" : k.l > g.han ? "muon" : "dung"].push([h, k]); } return o; };
const veGiaoGV = () => { const ds = S.giao.filter(g => g.lop === S.man.ma).sort((a, b) => b.han - a.han); return `<section class="the" style="margin:0 0 18px"><h3>Bài đã giao</h3>${ds.slice(0, 12).map(g => { const o = chiaGiao(g); return `<button class="bai" data-a="xemGiao" data-v="${thoat(g.id)}"><span class="giua"><b>${thoat(tenGiao(g) || "Bài đã xóa")}</b><span class="mo">Hạn ${ngayThu(g.han)}. Đã làm ${o.dung.length + o.muon.length}/${emLop().length} em${o.muon.length ? `, ${o.muon.length} em nộp muộn` : ""}</span></span>›</button>`; }).join("") || '<p class="mo">Chưa giao bài nào cho lớp này.</p>'}<button class="nut rong" style="margin-top:14px" data-a="giaoMoi">Giao bài</button></section>`; };
const ngayO = d => homNay(new Date(Date.now() + d * 864e5));
MAN.giao = () => {
  const n = S.nhapGiao, hsa = laOT(n.khoi), ds = baiHoc().filter(b => b.khoi === n.khoi && b.cau.length && !b.an), ch = [...new Set(ds.map(b => b.chuong))];
  const loai = hsa ? [["bai", "Chuyên đề"], ["de", "Đề ôn tập"]] : [["bai", "Bài học"], ["chuong", "Ôn chương"], ["de", "Đề giữa kì, cuối kì"]]; if (!loai.some(x => x[0] === n.l)) n.l = "bai";
  const de = hsa ? maDe(kyKhoi(n.khoi)).flatMap(i => coDu(i) ? [i + "f", i, ...(kyDe(i) === "tsa" ? [i + "d", i + "k"] : [i + "v", i + "a"])] : [i]) : [...Object.keys(window.DE_HK || {}).filter(id => /^[hg]k/.test(id) && id.slice(2, 4) === n.khoi.slice(-2) && !(window.DE_CU || []).includes(id)), ...hienBai().filter(b => b.khoi === n.khoi && hkDe(b) && b.cau.length && !b.an).map(b => "hkr-" + b.id)];
  const o = (a, b) => `<option value="${thoat(a)}" ${a === n.v ? "selected" : ""}>${thoat(b)}</option>`;
  const chon = n.l === "bai" ? ch.map(c => `<optgroup label="${thoat(c)}">${ds.filter(b => b.chuong === c).map(b => o(b.id, b.ten)).join("")}</optgroup>`).join("") : n.l === "chuong" ? ch.map(c => o(n.khoi + "|" + c, c)).join("") : de.sort((a, b) => (metaDe(a).hk || "").localeCompare(metaDe(b).hk || "")).map(i => o(i, tenGiao({ l: "de", v: i }))).join("");
  const s = (k, t, d) => `<label class="o"><span>${t}</span><select data-g="${k}">${d}</select></label>`;
  return khung(`${lui(S.man.tl)}<h1>Giao bài</h1>`, `<form data-f="giao">${s("khoi", "Khối", KHOI.map(k => `<option ${k === n.khoi ? "selected" : ""}>${k}</option>`).join(""))}${s("l", "Loại bài", loai.map(([k, t]) => `<option value="${k}" ${k === n.l ? "selected" : ""}>${t}</option>`).join(""))}${s("v", "Chọn bài", `<option value="">Bấm để chọn</option>` + chon)}
<label class="o"><span>Hạn nộp</span><input type="date" data-g="han" required min="${ngayO(0)}" value="${n.han}"><small>Tính đến 23 giờ 59 phút của ngày này. Quá hạn học sinh vẫn làm được, app ghi là nộp muộn.</small></label>
<label class="o"><span>Lời dặn (không bắt buộc)</span><input type="text" data-g="ghi" maxlength="120" value="${thoat(n.ghi)}" placeholder="Ví dụ: làm trước buổi thứ Bảy"></label>
${(S.lop || []).length > 1 ? `<fieldset class="o"><legend>Giao cho lớp</legend>${S.lop.map(l => `<label class="dk"><input type="checkbox" data-gl="${thoat(l.ma)}" ${n.lop.includes(l.ma) ? "checked" : ""}><span>${thoat(l.ten)}</span></label>`).join("")}</fieldset>` : ""}<button class="nut rong">Giao bài</button></form>`);
};
MAN.giaoct = () => {
  const g = S.giao.find(x => x.id === S.man.id); if (!g) return MAN.lop(); const o = chiaGiao(g), diem = [...o.dung, ...o.muon].map(([, k]) => k.d / k.m);
  const nh = (t, ds, chu) => ds.length ? `<h2 class="muc">${t} (${ds.length})</h2>` + ds.map(([h, k]) => `<div class="dong"><div><b>${thoat(h.ten)}</b>${k ? `<br><span class="mo">${k.l > g.han ? "Nộp " + ngayThu(k.l) + ". " : ""}${k.n > 1 ? `Làm ${k.n} lần` : "Làm 1 lần"}</span>` : ""}</div>${k ? `<b class="${k.d / k.m < .5 ? "sai" : "dung"}">${diemGB(k)}</b>` : ""}</div>`).join("") : "";
  return khung(`${lui(S.man.tl)}<h1>${thoat(tenGiao(g) || "Bài đã xóa")}</h1><p>${thoat(khoiGiao(g) || "")}. Giao ${ngayThu(g.giao)}, hạn ${ngayThu(g.han)}</p>`,
    (g.ghi ? `<p>Lời dặn: ${thoat(g.ghi)}</p>` : "") + `<div class="cot"><div><b>${o.dung.length}</b><span>đúng hạn</span></div><div><b>${o.muon.length}</b><span>nộp muộn</span></div><div><b>${o.chua.length}</b><span>chưa làm</span></div></div>${diem.length ? `<p>Kết quả trung bình của các em đã làm: <b>${Math.round(diem.reduce((a, b) => a + b, 0) / diem.length * 100)}%</b>. Điểm lấy lần cao nhất.</p>` : ""}
<div class="hang">${o.chua.length ? `<button class="nut" data-a="chepChua">Chép danh sách chưa làm</button>` : ""}<button class="nut phu" data-a="doiHan">Lùi hạn 2 ngày</button></div>` + nh("Chưa làm", o.chua) + nh("Nộp muộn", o.muon) + nh("Đúng hạn", o.dung) + `<button class="nut do rong" style="margin-top:22px" data-a="xoaGiao">Xóa bài giao này</button>`);
};
const suaGiao = async f => { await taiGiao(); S.giao = f(S.giao).filter(g => g.han > Date.now() - 200 * 864e5).slice(-300); await Kho.luuGiao(S.giao); };
const LAM_GIAO = {
  async napMoi() { if (henLuu) { clearTimeout(henLuu); henLuu = null; await luuXa().catch(() => { }); } location.reload(); },
  moGiao(id) { const g = S.giao.find(x => x.id === id); if (!g) return ve(); if (g.l === "de") return coDu(g.v) && !g.v.endsWith("f") ? LAM.moPhan(g.v) : LAM.moDe(g.v); const [k, c] = g.v.split("|"); if (g.l === "chuong") { S.khoi = k; S.hk = hkChuong(k, c); return di("chuong", { khoi: k, ch: c }); } di("bai", { id: g.v }); },
  giaoMoi() { const k = "Toán " + ((S.man.ma + " " + S.man.tl).match(/1[0-2]/) || [S.khoi.slice(-2)])[0]; S.nhapGiao = { khoi: KHOI.includes(k) ? k : KHOI[0], l: "bai", v: "", han: ngayO(3), ghi: "", lop: [S.man.ma] }; di("giao", { ma: S.man.ma, tl: S.man.tl }); },
  xemGiao(id) { di("giaoct", { id, ma: S.man.ma, tl: S.man.tl }); },
  chepChua() { const g = S.giao.find(x => x.id === S.man.id), o = chiaGiao(g); chep(`Các em chưa làm "${tenGiao(g)}" (hạn ${ngayThu(g.han)}):\n${o.chua.map(([h], i) => `${i + 1}. ${h.ten}`).join("\n")}\nCác em mở app, vào ô Hôm nay của em để làm nhé.`, "Đã chép. Dán vào nhóm Zalo của lớp."); },
  async doiHan() { try { const id = S.man.id; await suaGiao(ds => ds.map(g => g.id === id ? { ...g, han: Math.max(g.han, new Date().setHours(23, 59, 59, 0)) + 2 * 864e5 } : g)); ve(); bao("Hạn mới: " + ngayThu(S.giao.find(g => g.id === id).han)); } catch (e) { bao(loiMang(e)); } },
  xoaGiao() { const { id, ma, tl } = S.man; xacNhan("Xóa bài giao này? Kết quả luyện tập của học sinh vẫn giữ nguyên.", "Xóa", async () => { await suaGiao(ds => ds.filter(g => g.id !== id)); di("lop", { ma, tl }, true); }); }
};

/* ---------- Ôn học kì ---------- */
const HOC_KI = { "Toán 10": 5, "Toán 11": 5, "Toán 12": 3 }; /* số chương thuộc học kì 1, theo Kết nối tri thức */
const LA_MA = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const hkChuong = (khoi, c) => { const n = LA_MA.indexOf((String(c).match(/^Chương ([IVX]+)\b/) || [])[1]) + 1; return n ? n <= HOC_KI[khoi] ? "1" : "2" : ""; };
const phanTram = ds => { const d = ds.filter(b => b.cau.length); return d.length ? Math.round(d.reduce((s, b) => s + Math.min(1, ((S.td.bai[b.id] || {}).tot || 0) / b.cau.length), 0) / d.length * 100) : 0; };
function dsHK(khoi, hk) {
  const ds = baiHoc().filter(b => b.khoi === khoi && hkChuong(khoi, b.chuong) === hk), ch = [...new Set(ds.map(b => b.chuong))];
  const cu = window.DE_CU || []; /* đề bản cũ chỉ hiện với em đã làm hoặc đang làm dở */
  const de = g => [...Object.keys(window.DE_HK || {}).filter(id => id.startsWith(`${g ? "gk" : "hk"}${khoi.slice(-2)}-${hk}-`) && (!cu.includes(id) || S.td.de[id] || S.thi && S.thi.de === id)).sort((a, b) => cu.includes(a) - cu.includes(b)), ...hienBai().filter(b => b.khoi === khoi && hkDe(b) === (g ? "g" : "") + hk && b.cau.length).map(b => "hkr-" + b.id)].map(dongDe).join("");
  const pv = (window.GIUA_KI || {})[khoi.slice(-2) + "-" + hk];
  return `<h2 class="muc">Ôn từng chương</h2>` + ch.map(c => { const b = ds.filter(x => x.chuong === c), p = phanTram(b); return `<button class="bai" data-a="moChuong" data-v="${thoat(c)}"><span class="giua"><b>${thoat(c)}</b><span class="mo">Tóm tắt ${b.length} bài, luyện 22 câu mỗi lượt</span></span><span class="vong" style="--p:${p}" aria-label="Đã nắm ${p}%">${p}%</span></button>`; }).join("") +
    `<h2 class="muc">Đề thử giữa kì ${hk}</h2><p class="mo">${pv ? `Phạm vi Bài ${pv[0]} đến Bài ${pv[1]}, ` : ""}90 phút, thang điểm 10. Mức độ: dành cho học sinh từ 7 đến 9 điểm.</p>${de(true)}<h2 class="muc">Đề thử cuối kì ${hk}</h2><p class="mo">Toàn bộ học kì ${hk}, 90 phút, thang điểm 10. Mức độ: dành cho học sinh từ 7 đến 9 điểm.</p>${de(false)}`;
}
MAN.chuong = () => {
  const { khoi, ch } = S.man, ds = baiHoc().filter(b => b.khoi === khoi && b.chuong === ch), do_ = lopDo(khoi, ch); if (!ds.length) return MAN.hoc();
  return khung(`${lui("Học kì " + hkChuong(khoi, ch))}<h1>${thoat(ch)}</h1><p class="nho">${thoat(khoi)}, tóm tắt để ôn thi</p>`,
    (do_ ? `<button class="nut rong" data-a="onTiep">Làm tiếp lượt đang dở (${do_.kq.length}/${do_.ids.length} câu)</button><button class="nut phu rong" style="margin-top:10px" data-a="onChuong">Bỏ lượt đó, luyện bộ câu mới</button>` : `<button class="nut rong" data-a="onChuong">Luyện 22 câu của chương</button>`) + `<p class="mo" style="margin:8px 0 14px">12 câu nhiều lựa chọn, 4 câu đúng sai, 6 câu trả lời ngắn, có lời giải ngay sau mỗi câu. Mức độ như đề giữa kì, cuối kì (7 đến 9 điểm). Mỗi lượt là một bộ câu khác, ưu tiên câu em từng làm sai.</p>
<div class="tomtat">${ds.map((b, i) => `<details ${i ? "" : "open"}><summary>${thoat(b.ten)}</summary>${md(b.lythuyet)}<p><button class="nut phu" data-a="bai" data-v="${thoat(b.id)}">Mở bài học đầy đủ</button></p></details>`).join("")}</div>`);
};
/* Ôn chương: 22 câu gồm 12 TN (3 câu khó từ bài học), 4 DS, 6 TLN; mỗi dạng chỉ lấy một câu, rải đều các bài, tránh câu vừa gặp */
const NHOM = new Map(Object.entries(window.NHOM_ON || {}).flatMap(([b, s]) => s.split("|").flatMap((g, i) => g.split(" ").map(h => [b + "~" + h, b + "/" + i]))));
const khoaOn = (loai, khoi, ch) => loai + "." + S.nguoi.uid + "." + khoi + "." + ch;
function chonOn(khoi, ch) {
  const ds = baiHoc().filter(b => b.khoi === khoi && b.chuong === ch), bai = new Set(ds.map(b => b.id)), kho = [...KHO_THI.values()].filter(q => bai.has(q.id.split("~")[0]));
  if (!kho.length) return chonCau(ds, 22);
  const kGap = khoaOn("on", khoi, ch), gap = nho.doc(kGap, []), sai = new Set(S.td.sai), nhom = new Set(), dem = {}, lay = [];
  const chon = (tu, n) => {
    const ung = tu.map(q => ({ q, b: q.id.split("~")[0], g: NHOM.get(q.id) || q.id, d: (sai.has(q.id) ? -1 : gap.indexOf(q.id) + 1) , r: Math.random() })), dl = {};
    while (n-- > 0) {
      const con = ung.filter(u => !lay.includes(u.q)); if (!con.length) break;
      const u = con.sort((x, y) => nhom.has(x.g) - nhom.has(y.g) || (y.d < 0) - (x.d < 0) || (dl[x.b] || 0) - (dl[y.b] || 0) || x.d - y.d || (dem[x.b] || 0) - (dem[y.b] || 0) || x.r - y.r)[0];
      nhom.add(u.g); dl[u.b] = (dl[u.b] || 0) + 1; dem[u.b] = (dem[u.b] || 0) + 1; lay.push(u.q);
    }
  };
  const tn = ds.flatMap(b => b.cau.filter(q => q.loai === "TN")), tnKho = tn.filter(q => KHO_KHO.has(q.id)), du = l => lay.filter(q => q.loai === l).length;
  chon(tnKho.length > 2 ? tnKho : tn, 3);
  for (const [l, k, n] of [["TN", 0, 12], ["DS", 1, 4], ["TLN", 2, 6]]) { const c = kho.filter(q => q.loai === l); chon(c.filter(q => KHO_KHO.has(q.id)), k); chon(c, n - du(l)); }
  const LOAI = ["TN", "DS", "TLN"]; lay.sort((a, b) => LOAI.indexOf(a.loai) - LOAI.indexOf(b.loai) || KHO_KHO.has(a.id) - KHO_KHO.has(b.id)); /* trong mỗi phần, câu khó để sau */
  const moi = lay.map(q => q.id); nho.ghi(kGap, [...gap.filter(i => !moi.includes(i)), ...moi].slice(-150));
  return lay;
}
/* Lượt ôn chương đang làm dở được giữ lại trên máy */
const khoaBai = id => "dangbai." + S.nguoi.uid + "." + id;
function baiDo(id) { const d = nho.doc(khoaBai(id), null), b = layBai(id); return d && b && d.kq.length && d.ids.join() === b.cau.map(q => q.id).join() ? d : null; }
function luuOn() { const L = S.lt; if (L && L.id) return nho.ghi(khoaBai(L.id), { ids: L.ds.map(q => q.id), kq: L.kq, hd: L.hd }); if (!L || !L.ve || L.ve.ten !== "chuong") return; const k = khoaOn("dang", L.ve.khoi, L.ve.ch); L.kq.length < L.ds.length ? nho.ghi(k, { ids: L.ds.map(q => q.id), kq: L.kq }) : nho.xoa(k); }
function lopDo(khoi, ch) { const d = nho.doc(khoaOn("dang", khoi, ch), null); return d && d.kq.length < d.ids.length && d.ids.every(timCau) ? d : null; }
function chonCau(ds, n) {
  const sai = new Set(S.td.sai), kho = ds.flatMap(b => b.cau).map(q => [sai.has(q.id) ? Math.random() - 1 : Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const lay = [["TN", 6], ["DS", 2], ["TLN", 2]].flatMap(([l, k]) => kho.filter(q => q.loai === l).slice(0, k));
  return [...lay, ...kho.filter(q => !lay.includes(q))].slice(0, n);
}

/* ---------- Phòng thi: đề HSA và đề học kì ---------- */
/* Ba kì thi trong mục Ôn thi. diem: điểm tối đa của một đề; moi1: mỗi câu đúng 1 điểm */
const KY = {
  hsa: { khoi: "Ôn thi HSA", ten: "HSA", mt: "ĐHQG Hà Nội", so: 15, phut: 75, n: 50, diem: 50, moi1: true, tep: "dehsa.js", bien: "DE_HSA", phan: "Phần 1: Toán học và xử lí số liệu", luat: "35 câu chọn một phương án, 15 câu điền số. Mỗi câu đúng được 1 điểm, câu sai không bị trừ." },
  tsa: { khoi: "Ôn thi TSA", ten: "TSA", mt: "Bách khoa Hà Nội", so: 15, phut: 60, n: 40, diem: 40, moi1: true, tep: "detsa.js", bien: "DE_TSA", phan: "Phần Tư duy Toán học", luat: "Năm dạng câu: chọn một đáp án, chọn nhiều đáp án, đúng sai, kéo thả và điền đáp án. Câu nào đúng hết các ý mới được 1 điểm, câu sai không bị trừ." },
  thpt: { khoi: "Ôn thi THPT", ten: "THPT", mt: "Thi tốt nghiệp", so: 10, phut: 90, n: 22, diem: 10, tep: "dethpt.js", bien: "DE_THPT", phan: "Môn Toán, thi tốt nghiệp THPT", luat: "12 câu nhiều lựa chọn (0,25 điểm một câu), 4 câu đúng sai, 6 câu trả lời ngắn (0,5 điểm một câu). Câu sai không bị trừ điểm.</li><li>Câu đúng sai có 4 ý: đúng 1 ý được 0,1 điểm, 2 ý được 0,25, 3 ý được 0,5, cả 4 ý được 1 điểm." }
};
/* Đề HSA đủ ba phần. Mỗi phần là một đề con: hsa04 (Toán), hsa04v (Văn), hsa04a (Anh), hsa04k + 3 chữ (Khoa học); hsa04f là điểm cả bài */
const HSA_DU = ["hsa01", "hsa02", "hsa03", "hsa04", "hsa05", "hsa06", "hsa07", "hsa08", "hsa09", "hsa10", "hsa11", "hsa12", "hsa13", "hsa14", "hsa15"], TSA_DU = [...Array(15)].map((_, i) => "tsa" + String(i + 1).padStart(2, "0")), coDu = id => HSA_DU.includes(String(id).slice(0, 5)) || TSA_DU.includes(String(id).slice(0, 5));
const MON_KH = { l: "Vật lí", h: "Hóa học", s: "Sinh học", u: "Lịch sử", d: "Địa lí" };
const PHAN_HSA = {
  t: { ten: "Toán học và xử lí số liệu", phut: 75, n: 50 },
  v: { ten: "Văn học - Ngôn ngữ", phut: 60, n: 50, luat: "50 câu chọn một đáp án, gồm 25 câu đơn và 5 bài đọc, mỗi bài 5 câu. Mỗi câu đúng được 1 điểm, câu sai không bị trừ." },
  a: { ten: "Tiếng Anh", phut: 60, n: 50, luat: "50 câu chọn một đáp án, gồm 35 câu đơn và 3 bài đọc, mỗi bài 5 câu. Mỗi câu đúng được 1 điểm, câu sai không bị trừ." },
  k: { ten: "Khoa học", phut: 60, n: 50, luat: "50 câu của ba môn em chọn. Phần lớn là câu chọn một đáp án, Lí, Hóa, Sinh có thêm câu điền số. Mỗi câu đúng được 1 điểm, câu sai không bị trừ." },
  f: { ten: "đủ 3 phần", phut: 195, n: 150 }
};
/* Đề TSA đủ ba phần: tsa01 (Toán), tsa01d (Đọc hiểu), tsa01k (Khoa học), tsa01f là điểm cả bài trên 100 */
const PHAN_3T = {
  t: { ten: "Tư duy Toán học", phut: 60, n: 40, luat: KY.tsa.luat },
  d: { ten: "Tư duy Đọc hiểu", phut: 30, n: 20, luat: "Hai bài đọc, mỗi bài 10 câu. Bài đọc và câu hỏi nằm cạnh nhau trên màn hình. Câu nào đúng hết các ý mới được 1 điểm, câu sai không bị trừ." },
  k: { ten: "Tư duy Khoa học/Giải quyết vấn đề", phut: 60, n: 40, luat: "Sáu tình huống về Vật lí, Sinh học, Hóa học, mỗi tình huống 6 hoặc 7 câu, dựa vào bảng số liệu, biểu đồ và thí nghiệm. Câu nào đúng hết các ý mới được 1 điểm, câu sai không bị trừ." },
  f: { ten: "đủ 3 phần", phut: 150, n: 100 }
};
const phan3 = id => (kyDe(id) === "tsa" ? PHAN_3T : PHAN_HSA)[phanHSA(id).p];
const chuMon = m => [...m].map(c => MON_KH[c]).join(", ");
const phanHSA = id => { const s = String(id).match(/^tsa\d\d([dkf])?$/); if (s) return { p: s[1] || "t" }; const m = String(id).match(/^hsa\d\d(?:([vaf])|k([lhsud]{3}))?$/); return !m ? null : m[2] ? new Set(m[2]).size === 3 ? { p: "k", mon: m[2] } : null : { p: m[1] || "t" }; };
const soDe = id => +(String(id).match(/\d\d/) || [0])[0];
const tenPhan = id => { const x = phanHSA(id); return !x || x.p === "t" ? coDu(id) ? "phần Toán" : "" : x.p === "f" ? "đủ 3 phần" : x.p === "d" ? "phần Đọc hiểu" : x.p === "k" ? x.mon ? `phần Khoa học (${chuMon(x.mon)})` : "phần Khoa học" : `phần ${x.p === "v" ? "Văn học - Ngôn ngữ" : "Tiếng Anh"}`; };
const diemDe = id => { return phanHSA(id) ? phan3(id).n : (KY[kyDe(id)] || { diem: 10 }).diem; };
const kyDe = id => Object.keys(KY).find(k => String(id).startsWith(k)), kyKhoi = khoi => Object.keys(KY).find(k => KY[k].khoi === khoi);
const maDe = k => [...Array(KY[k].so)].map((_, i) => k + String(i + 1).padStart(2, "0"));
const napDe = async (id, chu) => { const ot = kyDe(id), x = phanHSA(id), le = x && x.p !== "t", g = le ? id.slice(0, 5) : ot; if (!ot || (le ? !coDu(id) || (window.DE_DU || {})[g] : window[KY[ot].bien])) return; if (chu) bao("Đang tải đề…"); await napFile(le ? g + ".js" : KY[ot].tep); if (chu) $("#bao").innerHTML = ""; };
const napKy = async k => { if (!window[KY[k].bien]) await napFile(KY[k].tep); };
/* Đáp án của câu chọn nhiều và câu kéo thả, viết thành chữ */
const daChu = (q, tl) => q.loai === "CN" ? [...tl].join(", ") : q.loai === "KT" ? [...tl].map((c, i) => `(${i + 1}) ${q.y[+c] ?? "bỏ trống"}`).join("; ") : tl;
const soO = q => (q.de.match(/\[\d\](?!\])/g) || []).length;
/* Câu kéo thả, làm như phần mềm thi thật: các ô đáp án nằm trên, kéo từng ô thả vào chỗ trống trong câu. tl là chuỗi số thứ tự ô đáp án, "_" là chỗ còn trống */
const veKT = (q, tl, xem) => {
  const v = i => tl[i] === undefined || tl[i] === "_" ? null : +tl[i];
  const than = md(q.de.replace(/\[(\d)\](?!\])/g, "\u27e6$1\u27e7")).replace(/\u27e6(\d)\u27e7/g, (m, k) => { const i = k - 1, t = v(i); return `<button class="o-kt ${t === null ? "trong-kt" : ""} ${xem ? tl[i] === q.da[i] ? "d" : "s" : ""}" ${xem ? "disabled" : `data-a="thiO" data-v="${i}"`} aria-label="Chỗ trống ${k}${t === null ? ", chưa điền" : ": " + thoat(q.y[t])}">${t === null ? xem ? `(${k})` : "" : md(q.y[t])}</button>`; });
  return (xem ? "" : `<p class="mo" style="margin-bottom:8px">Kéo ô thích hợp thả vào vị trí tương ứng. Muốn bỏ, kéo ô đó ra khỏi chỗ trống.</p><div class="the-kt">${q.y.map((t, i) => `<button data-a="thiThe" data-v="${i}" ${tl.includes(String(i)) ? "disabled" : ""}>${md(t)}</button>`).join("")}</div>`) + `<div class="cauhoi kt" style="margin-bottom:16px;font-size:17px">${than}</div>`;
};
const diemHK = (q, tl) => q.loai === "DS" ? diemDS(yDung(q, tl || "")) : tl && cham(q, tl) ? (q.loai === "TN" ? .25 : .5) : 0;
/* Lấy câu theo mã; nếu thầy đã sửa bài thì lấy bản đã sửa ở cùng vị trí */
function cauGoc(id) {
  const c = timCau(id); if (c) return c;
  const g = GOC.find(b => b.id === id.split("~")[0]); if (!g) return null;
  const i = g.cau.findIndex(q => q.id === id), m = layBai(g.id).cau[i];
  return i < 0 ? null : m && m.loai === g.cau[i].loai ? m : g.cau[i];
}
const kyThi = v => ({ hk: v.slice(-1), ky: (v[0] === "g" ? "giữa kì " : "cuối kì ") + v.slice(-1) });
function metaDe(id) {
  const ot = kyDe(id), ph = phanHSA(id);
  if (ph && ph.p !== "t") return coDu(id) ? { id, ot, hsa: true, phan: ph.p, mon: ph.mon, ten: `Đề luyện số ${id.slice(3, 5)}, ${tenPhan(id)}`, khoi: KY[ot].khoi, phut: phan3(id).phut, n: phan3(id).n } : null;
  if (ot) return +id.slice(-2) > KY[ot].so || !/^[a-z]+\d\d$/.test(id) ? null : { id, ot, hsa: !!KY[ot].moi1, ten: "Đề luyện số " + id.slice(-2), khoi: KY[ot].khoi, phut: KY[ot].phut, n: KY[ot].n };
  if (id.startsWith("hkr-")) { const b = layBai(id.slice(4)); return b && hkDe(b) ? { id, ten: b.ten, khoi: b.khoi, ...kyThi(hkDe(b)), phut: 90, n: b.cau.length, bai: b } : null; }
  const m = id.match(/^([hg])k(1[0-2])-([12])-(\d+)$/); return m && (window.DE_HK || {})[id] ? { id, ten: "Đề số " + (m[4] > 10 ? m[4] - 10 : m[4]) + ((window.DE_CU || []).includes(id) ? " (bản cũ, mức cơ bản)" : ""), khoi: "Toán " + m[2], ...kyThi((m[1] === "g" ? "g" : "") + m[3]), phut: 90, n: DE_HK[id].length, hinh: (window.DE_HINH || []).includes(id) } : null;
}
function layDe(id) {
  const m = id && metaDe(id); if (!m) return null;
  if (m.phan) {
    const D = (window.DE_DU || {})[id.slice(0, 5)]; if (!D || m.phan === "f") return null;
    const lay = (k, n) => D[k].slice(0, n).map(q => q.c === undefined ? q : { ...q, chung: D.ng[q.c] });
    return { ...m, cau: m.mon ? [...m.mon].flatMap((c, i) => lay(c, i === 2 ? 16 : 17)) : lay(m.phan, m.n) };
  }
  if (m.ot) { const d = (window[KY[m.ot].bien] || []).find(x => x.id === id); return d ? { ...d, ...m, n: d.cau.length } : null; }
  const cau = m.bai ? ["TN", "DS", "TLN"].flatMap(l => m.bai.cau.filter(q => q.loai === l)) : DE_HK[id].map(cauGoc).filter(Boolean);
  return { ...m, cau, n: cau.length };
}
const xongCau = t => !!t && !t.includes("_");
/* Phần Văn của đề HSA đã soạn lại (bản 3: đọc hiểu và tìm từ khác nhóm khó hơn). Bài làm theo bản cũ không khớp câu hỏi mới nên không mở lại, điểm cao nhất vẫn giữ */
const BAN_VAN = 3;
/* Phần Toán của đề HSA, TSA đã nâng độ khó (bản 4), cũng xử lí như trên */
/* Đề TSA đã thay câu đố mẹo: số bản theo từng đề, thay câu ở đề nào thì tăng số của đề đó. Đề không có ở đây vẫn là BAN_TOAN nên vẫn xem lại được bài cũ */
/* 38 đề giữa kì, cuối kì đang dùng đã thay 6 câu khó hơn mỗi đề (bản 52), xử lí như trên */
const BAN_TOAN = 4, TSA_BAN = { 1: 6, 2: 5, 3: 5, 4: 5, 5: 6, 6: 6, 7: 5, 8: 5, 9: 6, 10: 5, 11: 5, 12: 5, 13: 5, 15: 5 }, HK_THAY = /^[hg]k1[0-2]-[12]-1\d$/, banDe = id => HK_THAY.test(id) ? 5 : /^[ht]sa\d\d$/.test(id) ? id[0] === "t" && TSA_BAN[+id.slice(3)] || BAN_TOAN : BAN_VAN, vanCu = (id, x) => (/^(hsa\d\dv?|tsa\d\d)$/.test(id) || HK_THAY.test(id)) && x.b !== banDe(id);
const ketQua = id => { const o = nho.doc("kt." + S.nguoi.uid + "." + id, null), m = bBL(id), k = m && (!o || m.t >= (o.t || 0)) ? moBL(m) : o; return k && vanCu(id, k) ? null : k; };
const phut = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const conLai = () => Math.max(0, Math.round((S.thi.het - Date.now()) / 1000));
const viTri = m => coDu(m.id) ? `Đề ${KY[m.ot].ten} số ` + soDe(m.id) : m.ot ? "Danh sách đề" : "Học kì " + m.hk;
/* Học sinh chọn làm đủ ba phần (f) hay chỉ một môn: t Toán, v Văn, a Anh, k Khoa học (3 môn em chọn, dùng chung với phần 3 trong trang đề). Máy nhớ lựa chọn này */
const MON1 = { hsa: { t: ["Toán", 75, 50], v: ["Văn", 60, 50], a: ["Tiếng Anh", 60, 50], k: ["Khoa học tự nhiên", 60, 50] }, tsa: { t: ["Toán", 60, 40], d: ["Đọc hiểu", 30, 20], k: ["Khoa học", 60, 40] } };
const kieuHSA = (ky = kyKhoi(S.khoi)) => { const k = nho.doc((ky === "tsa" ? "mon1t." : "mon1.") + S.nguoi.uid, "f"); return MON1[ky] && MON1[ky][k] ? k : "f"; };
const chonP3 = () => S.chonP3 = S.chonP3 || nho.doc("p3." + S.nguoi.uid, { l: "", m: "" });
const oMonKH = m => `<p class="mo" style="margin:14px 0 8px">Đã chọn ${m.length}/3 môn${m.length === 3 ? ". Muốn đổi thì bỏ bớt một môn." : ""}</p><div class="chonmon">${Object.entries(MON_KH).map(([k, t]) => `<button data-a="chonMon" data-v="${k}" aria-pressed="${m.includes(k)}" ${m.length === 3 && !m.includes(k) ? "disabled" : ""}><i aria-hidden="true">${m.includes(k) ? "✓" : ""}</i>${t}</button>`).join("")}</div>`;
const dongDe = id => {
  const ky = kyDe(id);
  if (coDu(id) && kieuHSA(ky) !== "f") {
    const m = kieuHSA(ky), kh = ky === "hsa" && m === "k", dk = kh && S.thi && S.thi.de.startsWith(id + "k") ? S.thi.de : "", mon = dk ? dk.slice(6) : kh ? chonP3().m : "", [mt, mp, mn] = MON1[ky][m], ma = id + (m === "t" ? "" : m) + mon;
    if (kh && mon.length < 3) return `<button class="bai" disabled style="opacity:.5"><span class="giua"><b>Đề luyện số ${id.slice(3)}, Khoa học</b><span class="mo">Chọn thêm ${3 - mon.length} môn ở trên</span></span>›</button>`;
    const k = S.td.de[ma], L = luotDo(), dg = S.thi && S.thi.de === ma, ca = L && L.de === id;
    return `<button class="bai" data-a="${ca ? "moDe" : "moPhan"}" data-v="${ca ? id : ma}"><span class="giua"><b>Đề luyện số ${id.slice(3)}, ${kh ? chuMon(mon) : (ky === "tsa" ? "phần " : "môn ") + mt}</b><span class="mo">${mn} câu, ${mp} phút. ${ca ? "Đang thi dở cả ba phần" : dg ? "Đang làm dở" : k ? `Đã làm ${k.lan} lần` : "Chưa làm"}</span></span>${k ? `<b class="dung">${k.tot}/${mn}</b>` : "›"}</button>`;
  }
  if (coDu(id)) {
    const f = S.td.de[id + "f"], lam = Object.entries(S.td.de).filter(([x]) => x.startsWith(id) && !x.endsWith("f")).length, do_ = luotDo(), dg = do_ && do_.de === id || S.thi && S.thi.de.startsWith(id);
    return `<button class="bai" data-a="moDe" data-v="${id}"><span class="giua"><b>Đề luyện số ${id.slice(3)}</b><span class="mo">${ky === "tsa" ? "Đủ Toán, Đọc hiểu, Khoa học" : "Đủ Toán, Văn, Khoa học hoặc Anh"}. ${dg ? "Đang làm dở" : f ? `Đã làm cả bài ${f.lan} lần` : lam ? "Đã làm một phần" : "Chưa làm"}</span></span>${f ? `<b class="dung">${f.tot}/${diemDe(id + "f")}</b>` : "›"}</button>`;
  }
  const m = metaDe(id), k = S.td.de[id], dang = S.thi && S.thi.de === id;
  return `<button class="bai" data-a="moDe" data-v="${thoat(id)}"><span class="giua"><b>${thoat(m.ten)}</b><span class="mo">${dang ? "Đang làm dở" : k ? `Đã làm ${k.lan} lần` : "Chưa làm"}${m.ot === "hsa" ? ", phần Toán" : m.bai ? ", đề của thầy" : m.hinh ? ", nhiều câu có đồ thị và bảng biến thiên" : ""}</span></span>${k ? `<b class="dung">${m.hsa ? `${k.tot}/${KY[m.ot].diem}` : vn(k.tot) + " điểm"}</b>` : "›"}</button>`;
};
const dsDe = () => {
  const ky = kyKhoi(S.khoi), k = KY[ky]; if (!MON1[ky]) return `<p class="mo">${k.phan}, ${k.phut} phút, ${k.n} câu. Đề nào cũng có lời giải.</p>` + maDe(ky).map(dongDe).join("");
  return `<h3 style="margin-bottom:8px">Em muốn làm</h3><div class="chonp3 mon1 le5" role="radiogroup" aria-label="Em muốn làm">${[["f", "Đủ 3 phần", ky === "tsa" ? "100 câu, 150 phút" : "150 câu, 195 phút"], ...Object.entries(MON1[ky]).map(([m, [n, p, c]]) => [m, "Chỉ " + n, `${c} câu, ${p} phút`])].map(([m, n, x]) => `<button role="radio" aria-checked="${kieuHSA() === m}" data-a="kieuHSA" data-v="${m}"><b>${n}</b><small>${x}</small></button>`).join("")}</div>` + (ky === "hsa" && kieuHSA() === "k" ? `<div style="margin-bottom:16px">${oMonKH(chonP3().m)}</div>` : "") + maDe(ky).map(dongDe).join("");
};
function luuThi() { if (S.thi) S.thi.b = banDe(S.thi.de); S.thi ? nho.ghi("thi." + S.nguoi.uid, S.thi) : nho.xoa("thi." + S.nguoi.uid); }
function ghiTL(v) { S.thi.tl[S.thi.i] = v; luuThi(); document.querySelectorAll(`[data-a=thiCau][data-v="${S.thi.i}"]`).forEach(n => n.classList.toggle("lam", xongCau(v))); const d = $("#da-lam"); if (d) d.textContent = daLam(); const x = $("#tt-ts"); if (x) { x.value = S.thi.tl.filter(xongCau).length; $("#xong-ts").textContent = x.value + "/" + x.max; } }
const daLam = () => `Đã làm ${S.thi.tl.filter(xongCau).length}/${metaDe(S.thi.de).n}`;
const luoi = (n, lop, ht) => `<div class="luoi">${[...Array(n)].map((_, i) => `<button data-a="${ht === null ? "xemCau" : "thiCau"}" data-v="${i}" class="${lop(i)}" ${i === ht ? 'aria-current="true"' : ""} aria-label="Câu ${i + 1}">${i + 1}</button>`).join("")}</div>`;
const bangCau = () => luoi(layDe(S.thi.de).n, i => (xongCau(S.thi.tl[i]) ? "lam " : "") + (S.thi.co[i] ? "cam" : ""), S.thi.i) + '<div class="chuthich"><span><i class="a"></i>Đã làm</span><span><i></i>Chưa làm xong</span><span><i class="b"></i>Đánh dấu xem lại</span></div>';
const deCau = (q, d, i) => {
  let a = i, b = i; if (q.chung) { while (a > 0 && d.cau[a - 1].chung === q.chung) a--; while (b < d.n - 1 && d.cau[b + 1].chung === q.chung) b++; }
  return (q.nhom ? `<p class="phan">${thoat(q.nhom)}</p>` : "") + (q.chung ? `<div class="chung"><b>${a === b ? "Đọc văn bản sau" : `Dùng cho câu ${a + 1} đến ${b + 1}`}</b>${md(q.chung)}</div>` : "") + `<div class="cauhoi" style="margin-bottom:16px;font-size:17px">${md(q.de)}</div>`;
};
const PHAN = { TN: "Phần I. Câu nhiều lựa chọn", DS: "Phần II. Câu đúng sai", TLN: "Phần III. Câu trả lời ngắn" };
/* Phần Đọc hiểu và Khoa học của TSA: màn hình chia đôi như phần mềm thi thật, bài đọc một bên, các câu hỏi của bài đó một bên */
const laHai = d => d.ot === "tsa" && !!d.phan;
const nhomCau = d => { const o = []; d.cau.forEach((q, i) => { const c = o[o.length - 1]; c && d.cau[c[0]].c === q.c ? c.push(i) : o.push([i]); }); return o; };
const PHAN_TSA = { DT: "Điền từ hoặc cụm từ", TN: "Chọn một đáp án đúng", CN: "Chọn tất cả các đáp án đúng", DS: "Mỗi phát biểu đúng hay sai?", KT: "Kéo thả vào chỗ trống", TLN: "Điền số thích hợp" };
MAN.de = () => {
  const m = metaDe(S.man.id); if (!m) return MAN.hoc();
  if (coDu(m.id) && (m.phan === "f" || !m.phan && !S.man.le)) return MAN.dedu(m.id.slice(0, 5));
  const k = S.td.de[m.id], kt = ketQua(m.id), dang = S.thi && S.thi.de === m.id, kh = S.thi && !dang && metaDe(S.thi.de), c = !m.ot && layDe(m.id).cau, dem = l => c.filter(q => q.loai === l).length;
  const luat = m.ot ? `<li>${m.phan ? phan3(m.id).luat : KY[m.ot].luat}</li>`
    : `<li>${[["TN", "câu nhiều lựa chọn"], ["DS", "câu đúng sai"], ["TLN", "câu trả lời ngắn"]].filter(([l]) => dem(l)).map(([l, t]) => `${dem(l)} ${t}`).join(", ")}. Câu sai không bị trừ điểm.</li>` + (dem("DS") ? "<li>Câu đúng sai có 4 ý: đúng 1 ý được 0,1 điểm, 2 ý được 0,25, 3 ý được 0,5, cả 4 ý được 1 điểm.</li>" : "");
  return khung(`${lui(viTri(m))}<h1>${thoat(m.ten)}</h1><p>${m.phan ? "Làm riêng một phần của đề " + KY[m.ot].ten : m.ot ? KY[m.ot].phan : `${m.khoi}, ôn ${m.ky}`}</p>`,
    `<div class="doc3"><div><b>${m.n}</b><span>câu hỏi</span></div><div><b>${m.phut}</b><span>phút</span></div><div><b>${k ? vn(k.tot) : "–"}</b><span>điểm cao nhất</span></div></div>
<ul>${luat}<li>Em được chuyển qua lại giữa các câu, đánh dấu câu cần xem lại và sửa đáp án trước khi nộp.</li><li>Đồng hồ chạy liên tục, kể cả khi thoát app. Hết giờ, bài tự nộp.</li>${m.phan === "d" ? "<li>Câu điền từ phải đúng chính tả, chữ hoa hay chữ thường đều được.</li>" : m.phan === "v" || m.phan === "a" ? "" : "<li>Câu điền số chỉ ghi số, ví dụ 3,5 hoặc -2. Chuẩn bị sẵn giấy nháp và máy tính cầm tay.</li>"}</ul>
${kh ? `<p class="kq s">Em đang làm dở ${thoat(kh.ten)} (${kh.ot ? KY[kh.ot].ten + (coDu(kh.id) ? ", " + tenPhan(kh.id) : "") : `${kh.khoi}, ${kh.ky}`}). Nộp đề đó trước khi làm đề mới.</p><button class="nut rong" data-a="thiTiep">Làm tiếp đề đang dở</button>` : `<button class="nut rong" data-a="${dang ? "thiTiep" : "thiMoi"}">${dang ? "Làm tiếp" : "Bắt đầu tính giờ"}</button>`}
${kt ? `<button class="nut phu rong" style="margin-top:10px" data-a="xemKQ">Xem lại câu đúng, câu sai</button>` : k && !nho.doc("kt." + S.nguoi.uid + "." + m.id, null) && !k.bl ? `<p class="mo" style="margin-top:14px">${NHAC_BL}</p>` : k && HK_THAY.test(m.id) ? `<p class="mo" style="margin-top:14px">Đề này vừa được thay một số câu khó hơn nên không xem lại được bài cũ. Điểm cao nhất của em vẫn giữ.</p>` : ""}`);
};
/* Phần trả lời của một câu. n: đuôi của mã ô nhập khi nhiều câu cùng nằm trên màn hình */
const veTL1 = (q, tl, i, n = "") => q.loai === "TN" ? q.y.map((t, j) => { const c = "ABCD"[j]; return `<button class="chon" data-a="thiChon" data-v="${c}" aria-pressed="${tl === c}"><i>${c}</i>${md(t)}</button>`; }).join("")
  : q.loai === "DS" ? q.y.map((t, j) => `<div class="ds y">${md((q.y.length > 1 ? "abcde"[j] + ") " : "") + t)}<div class="cap">${["Đ", "S"].map(c => `<button data-a="thiDSai" data-v="${j}${c}" aria-label="Ý ${"abcde"[j]}: ${c === "Đ" ? "đúng" : "sai"}" aria-pressed="${tl[j] === c}">${c}</button>`).join("")}</div></div>`).join("")
  : q.loai === "CN" ? q.y.map((t, j) => { const c = "ABCDE"[j]; return `<button class="chon nhieu" data-a="thiNhieu" data-v="${c}" aria-pressed="${tl.includes(c)}"><i>${tl.includes(c) ? "✓" : c}</i>${md(t)}</button>`; }).join("")
  : q.loai === "KT" ? ""
  : q.loai === "DT" ? `<div class="dien chu"><input type="text" id="thi-o${n}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" placeholder="Gõ đáp án" aria-label="Đáp án câu ${i + 1}" value="${thoat(tl)}"></div>`
  : `${n ? "" : '<label class="o"><span>Điền đáp án vào ô trống</span></label>'}<div class="dien"><input type="text" id="thi-o${n}" inputmode="decimal" autocomplete="off" maxlength="16" ${n ? 'placeholder="Điền số"' : ""} aria-label="Đáp án câu ${i + 1}" value="${thoat(tl)}"><button data-a="thiKy" data-v="-" aria-label="Dấu âm">−</button><button data-a="thiKy" data-v="," aria-label="Dấu phẩy">,</button></div>`;
const nutCo = i => `<button class="co" data-a="thiCo" aria-pressed="${!!S.thi.co[i]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4h12l-3 4 3 4H6"/></svg>${S.thi.co[i] ? "Đã đánh dấu" : "Đánh dấu"}</button>`;
const dauThi = d => { const s = conLai(); return `<header><div><b>${thoat(d.ot ? `${coDu(d.id) ? { t: "Toán", v: "Văn", a: "Anh", k: "Khoa học", d: "Đọc hiểu" }[d.phan || "t"] + ", đề\u00a0" : "Đề " + KY[d.ot].ten + " "}${soDe(d.id)}` : d.ten)}${d.ot || d.bai ? "" : " " + d.ky}</b><small id="da-lam">${daLam()}</small></div><div class="gio ${s < 300 ? "gap" : ""}" id="gio" role="timer">${phut(s)}</div><button class="nut" data-a="thiNop">Nộp bài</button></header>`; };
const chuGioCau = () => phut((S.thi.tg || [])[S.thi.i] || 0);
const veCau1 = (d, i) => { const q = d.cau[i], tl = S.thi.tl[i] || ""; return `<section class="cau1 ${i === S.thi.i ? "nay" : ""}" data-cau="${i}"><div class="so"><h2>Câu ${i + 1}</h2>${nutCo(i)}</div><p class="phan">${PHAN_TSA[q.loai]}</p>${q.loai === "KT" ? veKT(q, tl) : `<div class="cauhoi">${md(q.de)}</div>`}${veTL1(q, tl, i, "-" + i)}</section>`; };
const veHai = d => {
  const T = S.thi, ng = nhomCau(d), k = ng.findIndex(a => a.includes(T.i)), a = ng[k], x = S.xemHai || "doi", ten = d.phan === "d" ? "Bài đọc" : "Tình huống";
  return `<div class="thi hai xem-${x}">${dauThi(d)}
<div class="chonbai"><div class="cacbai" role="group" aria-label="${ten}">${ng.map((b, j) => `<button data-a="thiCau" data-v="${b[0]}" aria-pressed="${j === k}"><b>${ten} ${j + 1}</b><small>Câu ${b[0] + 1} đến ${b[b.length - 1] + 1}</small></button>`).join("")}</div><div class="kieuxem" role="group" aria-label="Cách xem">${[["doc", "Xem bài"], ["doi", "Chia đôi"], ["cau", "Câu hỏi"]].map(([v, t]) => `<button data-a="xemHai" data-v="${v}" aria-pressed="${x === v}">${t}</button>`).join("")}</div></div>
<div class="than"><article class="ngulieu" tabindex="0" aria-label="${ten} ${k + 1}">${md(d.cau[a[0]].chung)}</article><div class="cachcau" tabindex="0" aria-label="Câu hỏi">${a.map(i => veCau1(d, i)).join("")}${k < ng.length - 1 ? `<button class="nut phu rong" data-a="thiCau" data-v="${ng[k + 1][0]}">Sang ${ten.toLowerCase()} ${k + 2}</button>` : `<button class="nut phu rong" data-a="thiDS">Kiểm tra lại các câu đã làm</button>`}</div></div>
<footer><button class="nut phu" data-a="thiDi" data-v="-1" ${T.i ? "" : "disabled"}>Câu trước</button><button class="nut phu ds2" data-a="thiDS">Câu ${T.i + 1}/${d.n}<small id="gio-cau">${chuGioCau()}</small></button><button class="nut" data-a="thiDi" data-v="1" ${T.i < d.n - 1 ? "" : "disabled"}>Câu tiếp</button></footer></div>`;
};
/* Vẽ lại sau khi chọn đáp án. Màn hình chia đôi chỉ vẽ lại đúng câu đó, để không mất chỗ đang đọc */
function veThi() {
  const o = document.querySelector(`.thi.hai [data-cau="${S.thi.i}"]`), d = o && layDe(S.thi.de); if (!d) return ve();
  const f = document.activeElement && o.contains(document.activeElement) ? document.activeElement.dataset : null;
  o.outerHTML = veCau1(d, S.thi.i);
  if (f && f.a) { const n = document.querySelector(`[data-cau="${S.thi.i}"] [data-a="${f.a}"][data-v="${f.v ?? ""}"]`); if (n) n.focus({ preventScroll: true }); }
}
/* ---------- Kéo thả đáp án ---------- */
/* Đưa ô đáp án vào chỗ trống "den". the: ô lấy từ hàng đáp án; tu: chỗ trống đang chứa ô đó. Không có "den" là bỏ ô ra. Chỗ đã có ô khác thì đổi chỗ hoặc trả ô cũ về hàng */
function datO(the, tu, den) {
  const L = S.man.ten === "lam" && S.lt; if (L && L.kq[L.i]) return;
  const n = soO(L ? L.ds[L.i] : layDe(S.thi.de).cau[S.thi.i]), a = [...((L ? L.tl : S.thi.tl[S.thi.i]) || "_".repeat(n))];
  if (tu !== null) { const x = a[tu]; a[tu] = den === null ? "_" : a[den]; if (den !== null) a[den] = x; } else if (den !== null) a[den] = the;
  const v = a.every(x => x === "_") ? "" : a.join(""); if (L) { L.tl = v; return ve(); }
  ghiTL(v); veThi();
}
let keo = null, keoXong = 0;
const nhacKeo = () => { if (Date.now() - keoXong > 400 && !$("#bao").innerHTML) bao("Giữ vào ô đáp án rồi kéo, thả vào chỗ trống."); };
/* Chỗ trống đang nằm dưới ngón tay; nếu không thì chỗ bị ô đang kéo che nhiều nhất */
function choTha() {
  const g = keo.bong.getBoundingClientRect(); let tot = null, max = 0;
  for (const o of keo.vung.querySelectorAll(".o-kt")) {
    const r = o.getBoundingClientRect(); if (keo.x >= r.left && keo.x <= r.right && keo.y >= r.top && keo.y <= r.bottom) return o;
    const s = Math.max(0, Math.min(g.right, r.right) - Math.max(g.left, r.left)) * Math.max(0, Math.min(g.bottom, r.bottom) - Math.max(g.top, r.top)); if (s > max) { max = s; tot = o; }
  }
  return tot;
}
function veKeo() {
  keo.bong.style.transform = `translate(${keo.x - keo.dx}px,${keo.y - keo.dy}px)`;
  const o = choTha(); if (o !== keo.den) { if (keo.den) keo.den.classList.remove("sap-tha"); if (o) o.classList.add("sap-tha"); keo.den = o; }
}
/* Kéo tới mép trên, mép dưới thì tự cuộn, để thả được vào chỗ trống đang khuất */
function cuonKeo() {
  if (!keo || !keo.bong) return; if (!keo.n.isConnected) return thoiKeo(true);
  const c = keo.vung.closest(".cachcau"), f = $(".thi>footer"), h = $(".thi>header"), r = c ? c.getBoundingClientRect() : { top: h ? h.getBoundingClientRect().bottom : 0, bottom: f ? f.getBoundingClientRect().top : innerHeight };
  const t = r.top + 44 - keo.y, d = keo.y - (r.bottom - 44), v = t > 0 && keo.y < keo.y0 - 12 ? -Math.min(12, 2 + t / 5) : d > 0 && keo.y > keo.y0 + 12 ? Math.min(12, 2 + d / 5) : 0;
  if (v) { (c || window).scrollBy(0, v); veKeo(); }
  keo.raf = requestAnimationFrame(cuonKeo);
}
function thoiKeo(bo) {
  const k = keo; keo = null; if (!k || !k.bong) return;
  cancelAnimationFrame(k.raf); k.bong.remove(); k.n.classList.remove("dang-keo"); if (k.den) k.den.classList.remove("sap-tha"); document.documentElement.classList.remove("keo"); keoXong = Date.now();
  if (bo || !k.n.isConnected) return;
  const den = k.den ? +k.den.dataset.v : null, tu = k.n.dataset.a === "thiO" ? +k.n.dataset.v : null; if (den === tu) return;
  datO(k.n.dataset.v, tu, den);
}
document.addEventListener("pointerdown", e => {
  if (keo || e.button || !e.isPrimary) return;
  const n = e.target.closest(".the-kt [data-a=thiThe],.o-kt[data-a=thiO]:not(.trong-kt)"); if (!n || n.disabled) return;
  const r = n.getBoundingClientRect(); keo = { n, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, den: null, vung: n.closest("[data-cau]") || n.closest("main") };
});
document.addEventListener("pointermove", e => {
  if (!keo || e.pointerId !== keo.id) return; keo.x = e.clientX; keo.y = e.clientY;
  if (!keo.bong) {
    if (Math.hypot(keo.x - keo.x0, keo.y - keo.y0) < 5) return;
    $("#bao").innerHTML = ""; chamCau(keo.n); const r = keo.n.getBoundingClientRect(), b = document.createElement("div"); b.className = "bong-kt"; b.innerHTML = keo.n.innerHTML; b.style.width = Math.ceil(r.width) + 1 + "px"; b.style.minHeight = r.height + "px"; b.setAttribute("aria-hidden", "true");
    document.body.append(b); keo.bong = b; keo.n.classList.add("dang-keo"); document.documentElement.classList.add("keo"); try { keo.n.setPointerCapture(keo.id); } catch (x) { } keo.raf = requestAnimationFrame(cuonKeo);
  }
  veKeo();
});
document.addEventListener("pointerup", e => { if (keo && e.pointerId === keo.id) thoiKeo(); });
document.addEventListener("pointercancel", e => { if (keo && e.pointerId === keo.id) thoiKeo(true); });
addEventListener("blur", () => thoiKeo(true));
/* Đang giữ ô đáp án thì không cho máy cuộn trang, phóng to hay mở bảng chọn khi nhấn giữ */
document.addEventListener("touchmove", e => { if (keo && e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener("contextmenu", e => { if (keo) e.preventDefault(); });
/* Bấm vào câu nào trong danh sách thì câu đó thành câu đang làm */
function chamCau(n) {
  const o = n && S.thi && S.man.ten === "thi" && n.closest(".thi.hai [data-cau]"); if (!o || +o.dataset.cau === S.thi.i) return;
  document.querySelectorAll(".cau1.nay").forEach(x => x.classList.remove("nay")); o.classList.add("nay"); S.thi.i = +o.dataset.cau; luuThi();
  const c = $(".ds2"); if (c) c.innerHTML = `Câu ${S.thi.i + 1}/${metaDe(S.thi.de).n}<small id="gio-cau">${chuGioCau()}</small>`;
  const n_ = document.querySelectorAll(".thi.hai>footer [data-a=thiDi]"); if (n_[1]) { n_[0].disabled = !S.thi.i; n_[1].disabled = S.thi.i >= metaDe(S.thi.de).n - 1; }
}
const toiCau = () => { const o = document.querySelector(`.thi.hai [data-cau="${S.thi.i}"]`), h = o && o.parentElement; if (h) h.scrollTop += o.getBoundingClientRect().top - h.getBoundingClientRect().top - 6; };
MAN.thi = () => {
  const T = S.thi, d = layDe(T.de); if (laHai(d)) return veHai(d);
  const q = d.cau[T.i], tl = T.tl[T.i] || "", cuoi = d.n - 1, ts = d.ot === "tsa", xong = T.tl.filter(xongCau).length;
  return `<div class="thi">${dauThi(d)}
<div class="than"><main>${d.ot === "hsa" ? "" : `<p class="phan">${(ts ? PHAN_TSA : PHAN)[q.loai]}</p>`}<div class="so"><h2>Câu ${T.i + 1}</h2>${nutCo(T.i)}</div>${q.loai === "KT" ? veKT(q, tl) : deCau(q, d, T.i)}${veTL1(q, tl, T.i)}</main><aside>${ts ? `<p style="margin-bottom:4px">Thí sinh: <b>${thoat((S.hoSo && S.hoSo.ten) || S.nguoi.ten || "")}</b></p><p class="mo" style="margin-bottom:6px">Đã hoàn thành <b id="xong-ts">${xong}/${d.n}</b></p><progress id="tt-ts" max="${d.n}" value="${xong}" aria-label="Số câu đã hoàn thành"></progress>` : ""}<h3 style="margin-bottom:10px">Danh sách câu hỏi</h3>${bangCau()}</aside></div>
<footer><button class="nut phu" data-a="thiDi" data-v="-1" ${T.i ? "" : "disabled"}>Câu trước</button><button class="nut phu ds" data-a="thiDS">Danh sách${ts ? `<small id="gio-cau">${chuGioCau()}</small>` : ""}</button><button class="nut" data-a="thiDi" data-v="1" ${T.i < cuoi ? "" : "disabled"}>${ts ? "Câu tiếp" : "Câu sau"}</button></footer></div>`;
};
/* Chương làm đúng dưới 60% trong đề vừa nộp */
function chuongYeu(d, k) {
  const m = {}; d.cau.forEach((q, i) => { const b = q.id && layBai(q.id.split("~")[0]); if (!b || hkDe(b)) return; const c = m[b.chuong] = m[b.chuong] || [0, 0]; c[0] += q.loai === "DS" ? diemHK(q, k.tl[i]) : k.dung[i] ? 1 : 0; c[1]++; });
  return Object.entries(m).filter(([, c]) => c[0] / c[1] < .6).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
}
/* Đề HSA, TSA, THPT phần Toán: chuyên đề làm đúng dưới 60%, mất nhiều câu nhất đứng trước. Mỗi câu thuộc chuyên đề nào ghi ở chuyende.js */
function chuyenDeYeu(d, k) {
  const C = (window.CHUYEN_DE || {})[d.ot], s = C && !d.phan && C.de[d.id]; if (!s || s.length !== d.n) return [];
  const m = {}; d.cau.forEach((q, i) => { const c = m[s[i]] = m[s[i]] || { d: 0, n: 0, dung: 0 }; c.n++; if (k.dung[i]) c.dung++; c.d += d.ot === "thpt" && q.loai === "DS" ? diemHK(q, k.tl[i]) : k.dung[i] ? 1 : 0; });
  return Object.entries(m).map(([c, x]) => [hienBai().find(b => b.id === C.bai[c.charCodeAt(0) - 97]), x]).filter(([b, x]) => b && x.d / x.n < .6).sort(([, a], [, b]) => b.n - b.d - a.n + a.d || a.d / a.n - b.d / b.n).slice(0, 5);
}
MAN.kqthi = () => {
  const k = ketQua(S.man.id), d = layDe(S.man.id); if (!k || !d) return MAN.hoc();
  const dem = l => d.cau.filter((q, i) => q.loai === l && k.dung[i]).length, tong = l => d.cau.filter(q => q.loai === l).length, bo = d.cau.filter((_, i) => !xongCau(k.tl[i])).length, yeu = d.ot ? [] : chuongYeu(d, k), cdy = d.ot ? chuyenDeYeu(d, k) : [], soSai = d.ot && !S.nguoi.gv ? S.td.sai.filter(x => x.startsWith(d.id + "#") && conCauDe(x)).length : 0;
  const dDS = d.cau.reduce((s, q, i) => s + (q.loai === "DS" ? diemHK(q, k.tl[i]) : 0), 0);
  const o = d.ot === "tsa" ? [[`${dem("TN") + dem("CN")}/${tong("TN") + tong("CN")}`, "chọn đáp án"], [`${dem("DS")}/${tong("DS")}`, "đúng sai"], [`${dem("KT") + dem("TLN") + dem("DT")}/${tong("KT") + tong("TLN") + tong("DT")}`, "kéo thả, điền đáp án"]] : d.phan === "k" ? [...d.mon].map((c, i) => { const n = i === 2 ? 16 : 17, a = i * 17; return [`${k.dung.slice(a, a + n).filter(Boolean).length}/${n}`, MON_KH[c]]; }) : d.phan ? [[`${dem("TN")}/50`, "câu đúng"], [d.n - bo - dem("TN"), "câu sai"], [bo, "câu bỏ trống"]] : d.hsa ? [[`${dem("TN")}/35`, "chọn đáp án"], [`${dem("TLN")}/15`, "điền số"], [bo, "câu bỏ trống"]] : [[`${dem("TN")}/${tong("TN")}`, "nhiều lựa chọn"], [`${vn(dDS)}/${tong("DS")}`, "điểm đúng sai"], [`${dem("TLN")}/${tong("TLN")}`, "trả lời ngắn"]];
  return khung(`${lui(viTri(d))}<h1>Kết quả ${thoat(d.ot ? `đề ${KY[d.ot].ten} số ${soDe(d.id)}${coDu(d.id) ? ", " + tenPhan(d.id) : ""}` : d.bai ? d.ten : d.ten.toLowerCase())}</h1><p>${d.ot ? "" : `${d.khoi}, ${d.ky}. `}Thời gian làm bài ${phut(k.giay)}</p>`,
    `<div class="diem"><b>${d.hsa ? k.diem + "/" + d.n : vn(k.diem)}</b>${d.hsa ? `câu đúng${bo && d.ot !== "hsa" ? `, còn ${bo} câu chưa làm xong` : ""}` : `điểm trên 10${bo ? `, còn ${bo} câu chưa làm xong` : ""}`}</div><div class="doc3">${o.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>
${yeu.length ? `<h3 style="margin-bottom:2px">Chương nên ôn lại</h3><div style="margin-bottom:22px">${yeu.map(([c]) => `<button class="bai" data-a="moChuong" data-v="${thoat(c)}" data-k="${thoat(d.khoi)}"><span class="giua"><b>${thoat(c)}</b></span>›</button>`).join("")}</div>` : ""}
${cdy.length ? `<h3 style="margin-bottom:2px">Chuyên đề nên ôn lại</h3><div style="margin-bottom:22px">${cdy.map(([b, x]) => `<button class="bai" data-a="bai" data-v="${thoat(b.id)}"><span class="giua"><b>${thoat(b.ten)}</b><span class="mo">Em đúng ${x.dung}/${x.n} câu phần này</span></span>›</button>`).join("")}</div>` : ""}
${soSai ? `<div class="the" style="margin-bottom:22px"><p>${soSai} câu em làm sai đã nằm trong mục Ôn câu sai.</p><button class="nut phu rong" style="margin-top:10px" data-a="saiDe" data-v="${d.ot}">Ôn câu sai</button></div>` : ""}
<h3 style="margin-bottom:10px">Bấm vào từng câu để xem lời giải</h3>${luoi(d.n, i => k.dung[i] ? "lam" : (k.tl[i] || "").replace(/_/g, "") ? "sai1" : "", null)}<div class="chuthich"><span><i class="a"></i>Đúng</span><span><i style="background:var(--donhat);border-color:var(--do)"></i>${tong("DS") ? d.ot === "tsa" ? "Sai hoặc chưa đúng hết các ý" : "Sai hoặc chưa đúng đủ 4 ý" : "Sai"}</span><span><i></i>Bỏ trống</span></div>
<div class="hang" style="margin-top:22px"><button class="nut" data-a="${coDu(d.id) ? "moPhan" : "moDe"}" data-v="${thoat(d.id)}">Làm lại ${coDu(d.id) ? "phần" : "đề"} này</button><button class="nut phu" data-a="tab" data-v="hoc">Danh sách đề</button></div>${coDu(d.id) && ketLuot(d.id.slice(0, 5)) ? `<button class="nut phu rong" style="margin-top:10px" data-a="kqLuot" data-v="${d.id.slice(0, 5)}">Điểm cả bài ba phần</button>` : ""}`);
};
/* ---------- Thi HSA đủ ba phần ---------- */
/* luot = { de, mon: "a" hoặc "klhs", i: phần đang tới (0..2), kq: [{id, d}] }. Mỗi phần nộp xong mới sang phần sau, giống thi thật */
const luotDo = () => nho.doc("luot." + S.nguoi.uid, null), ketLuot = de => { const o = nho.doc("kl." + S.nguoi.uid + "." + de, null), m = (S.td.de[de + "f"] || {}).kl; return m && Array.isArray(m.kq) && (!o || m.t >= o.t) ? { de, ...m } : o; };
const idLuot = L => L.de.startsWith("tsa") ? [L.de, L.de + "d", L.de + "k"] : [L.de, L.de + "v", L.de + L.mon];
const TEN3 = ["Phần 1", "Phần 2", "Phần 3"];
MAN.dedutsa = de => {
  const L = luotDo(), do_ = L && L.de === de, kh = S.thi && !(do_ && idLuot(L).includes(S.thi.de)), f = S.td.de[de + "f"], ids = [de, de + "d", de + "k"];
  return khung(`${lui("Danh sách đề")}<h1>Đề luyện TSA số ${de.slice(3)}</h1><p>100 câu, 150 phút, mỗi câu đúng 1 điểm</p>`,
    (do_ || kh ? `<div class="luuy">${kh ? `Em đang làm dở ${thoat((metaDe(S.thi.de) || { ten: "một đề" }).ten.toLowerCase())}. Nộp đề đó trước khi thi.` : `Em đang thi dở đề này, tới ${TEN3[L.i].toLowerCase()}: ${phan3(ids[L.i]).ten}.`}</div><button class="nut rong" data-a="${kh ? "thiTiep" : "luotTiep"}">Làm tiếp</button>${do_ && !kh ? `<button class="nut phu rong" style="margin-top:10px" data-a="luotBo">Bỏ lượt thi này</button>` : ""}` :
    `<h2 class="muc">Thi đủ ba phần</h2>${ids.map((id, i) => `<div class="phanthi"><i aria-hidden="true">${i + 1}</i><span><b>${phan3(id).ten}</b><small>${phan3(id).n} câu, ${phan3(id).phut} phút</small></span></div>`).join("")}
<button class="nut rong" style="margin-top:12px" data-a="luotMoi" data-v="${de}">Bắt đầu thi đủ 3 phần</button>
<ul class="mo" style="margin-top:14px"><li>Làm lần lượt Toán, Đọc hiểu, Khoa học như thi thật. Nộp phần trước rồi mới sang phần sau, không quay lại được.</li><li>Hết giờ phần nào, phần đó tự nộp. Đồng hồ phần tiếp theo chỉ chạy khi em bấm bắt đầu.</li><li>Phần Đọc hiểu và Khoa học chia đôi màn hình như phần mềm thi. Nên làm trên máy tính hoặc máy tính bảng, điện thoại vẫn làm được.</li></ul>`) +
    (do_ ? "" : `<h2 class="muc">Chỉ làm một phần</h2><div class="chonp3 mon1">${ids.map(id => { const k = S.td.de[id], x = phan3(id); return `<button data-a="moPhan" data-v="${id}"><b>${MON1.tsa[phanHSA(id).p][0]}</b><small>${k ? `Cao nhất ${k.tot}/${x.n}` : `${x.n} câu, ${x.phut} phút`}</small></button>`; }).join("")}</div>`) +
    (f ? `<p style="margin-top:16px">Điểm cả bài cao nhất: <b class="dung">${f.tot}/100</b></p>${ketLuot(de) ? `<button class="nut phu rong" data-a="kqLuot" data-v="${de}">Xem lại bài thi gần nhất</button>` : ""}` : ""));
};
MAN.dedu = de => {
  if (de.startsWith("tsa")) return MAN.dedutsa(de);
  const L = luotDo(), do_ = L && (L.de === de), kh = S.thi && !(do_ && idLuot(L).includes(S.thi.de)), c = chonP3(), f = S.td.de[de + "f"], ok = c.l === "a" || c.l === "k" && c.m.length === 3;
  const o = (t, x, cd) => `<div class="phanthi"><i aria-hidden="true">✓</i><span><b>${t}</b><small>${x}</small></span><em>${cd}</em></div>`;
  const le = [[de, "Toán", "50 câu, 75 phút"], [de + "v", "Văn", "50 câu, 60 phút"], [de + "a", "Tiếng Anh", "50 câu, 60 phút"], ...(c.m.length === 3 ? [[de + "k" + c.m, "Khoa học", chuMon(c.m)]] : [])];
  return khung(`${lui("Danh sách đề")}<h1>Đề luyện HSA số ${de.slice(3)}</h1><p>150 câu, 195 phút, mỗi câu đúng 1 điểm</p>`,
    (do_ ? "" : `<h2 class="muc">Chỉ làm một môn</h2><div class="chonp3 mon1">${le.map(([id, t, x]) => { const k = S.td.de[id]; return `<button data-a="moPhan" data-v="${id}"><b>${t}</b><small>${k ? `Cao nhất ${k.tot}/50` : x}</small></button>`; }).join("")}</div>${c.m.length === 3 ? "" : `<p class="mo">Muốn làm riêng Khoa học thì chọn Khoa học và 3 môn ở phần dưới trước.</p>`}<h2 class="muc">Thi đủ ba phần</h2>`) +
    (do_ || kh ? `<div class="luuy">${kh ? `Em đang làm dở ${thoat((metaDe(S.thi.de) || { ten: "một đề" }).ten.toLowerCase())}. Nộp đề đó trước khi thi.` : `Em đang thi dở đề này, tới ${TEN3[L.i].toLowerCase()}: ${thoat(PHAN_HSA[L.i === 0 ? "t" : L.i === 1 ? "v" : L.mon[0]].ten)}.`}</div><button class="nut rong" data-a="${kh ? "thiTiep" : "luotTiep"}">Làm tiếp</button>${do_ && !kh ? `<button class="nut phu rong" style="margin-top:10px" data-a="luotBo">Bỏ lượt thi này</button>` : ""}` :
    `<h3 class="muc3">Phần bắt buộc</h3>${o("Phần 1. Toán học và xử lí số liệu", "50 câu, 75 phút", "Có sẵn")}${o("Phần 2. Văn học - Ngôn ngữ", "50 câu, 60 phút", "Có sẵn")}
<h3 class="muc3">Phần 3, em chọn một</h3><div class="chonp3" role="radiogroup" aria-label="Chọn phần 3">${[["k", "Khoa học", "Chọn 3 trong 5 môn"], ["a", "Tiếng Anh", "50 câu, 60 phút"]].map(([k, t, x]) => `<button role="radio" aria-checked="${c.l === k}" data-a="chonP3" data-v="${k}"><b>${t}</b><small>${x}</small></button>`).join("")}</div>
${c.l === "k" ? oMonKH(c.m) : ""}
<button class="nut rong" style="margin-top:18px" data-a="luotMoi" data-v="${de}" ${ok ? "" : "disabled"}>${ok ? "Bắt đầu thi đủ 3 phần" : c.l === "k" ? `Chọn thêm ${3 - c.m.length} môn` : "Chọn phần 3 để bắt đầu"}</button>
<ul class="mo" style="margin-top:14px"><li>Làm lần lượt từng phần, nộp phần trước rồi mới sang phần sau.</li><li>Giữa hai phần em được nghỉ, đồng hồ chỉ chạy khi em bấm bắt đầu phần tiếp theo.</li><li>Câu sai không bị trừ điểm. Làm xong cả ba phần mới xem điểm.</li></ul>`) +
    (f ? `<p style="margin-top:16px">Điểm cả bài cao nhất: <b class="dung">${f.tot}/150</b></p>${ketLuot(de) ? `<button class="nut phu rong" data-a="kqLuot" data-v="${de}">Xem lại bài thi gần nhất</button>` : ""}` : ""));
};
MAN.chuyenphan = () => {
  const L = luotDo(); if (!L) return MAN.hoc(); const p = phanHSA(idLuot(L)[L.i]).p, x = phan3(idLuot(L)[L.i]), ts = L.de.startsWith("tsa");
  return khung(`<h1>Đã nộp ${TEN3[L.i - 1].toLowerCase()}</h1><p>Đề luyện ${ts ? "TSA" : "HSA"} số ${L.de.slice(3)}</p>`, `<div class="the"><h2>${TEN3[L.i]}. ${x.ten}</h2>${p === "k" && !ts ? `<p>${chuMon(L.mon.slice(1))}</p>` : ""}<p>${x.n} câu, ${x.phut} phút</p></div><p style="margin:16px 0">Em nghỉ một chút rồi bấm nút dưới đây. Đồng hồ bắt đầu chạy ngay khi bấm.</p><button class="nut rong" data-a="luotTiep">Bắt đầu ${TEN3[L.i].toLowerCase()}</button><button class="nut phu rong" style="margin-top:10px" data-a="tab" data-v="hoc">Để làm sau</button>`);
};
MAN.kqluot = () => {
  const K = ketLuot(S.man.de); if (!K) return MAN.hoc(); const t = K.kq.reduce((a, x) => a + x.d, 0), ky = KY[kyDe(K.de)].ten, ts = ky === "TSA";
  return khung(`${lui(`Đề ${ky} số ` + soDe(K.de))}<h1>Kết quả đề ${ky} số ${soDe(K.de)}</h1><p>Đủ ba phần, làm ngày ${ngayVN(K.t)}</p>`,
    `<div class="diem"><b>${t}/${diemDe(K.de + "f")}</b>câu đúng</div><h3 style="margin-bottom:6px">Bấm vào từng phần để xem lời giải</h3>${K.kq.map((x, i) => `<button class="bai" data-a="xemPhan" data-v="${x.id}"><span class="giua"><b>${TEN3[i]}. ${phan3(x.id).ten}</b><span class="mo">${phanHSA(x.id).mon ? chuMon(phanHSA(x.id).mon) : phan3(x.id).n + " câu"}</span></span><b class="dung">${x.d}/${phan3(x.id).n}</b></button>`).join("")}
<p class="mo" style="margin-top:14px">Đây là điểm luyện tập.${ts ? " Điểm thi thật do Đại học Bách khoa Hà Nội tính theo độ khó của từng câu, nên không bằng đúng số câu làm được." : ""} Phần thấp nhất là phần nên ôn trước.</p><button class="nut rong" data-a="moDe" data-v="${K.de}">Về trang đề</button>`);
};
/* Gọi sau khi nộp một phần. Trả về true nếu bài đang thi theo lượt ba phần */
function xongPhan(id, diem) {
  const L = luotDo(); if (!L || idLuot(L)[L.i] !== id) return false;
  L.kq.push({ id, d: diem }); L.i++;
  if (L.i < 3) { nho.ghi("luot." + S.nguoi.uid, L); di("chuyenphan", {}, true); return true; }
  const t = L.kq.reduce((a, x) => a + x.d, 0), f = L.de + "f", k = S.td.de[f] || { tot: 0, lan: 0 };
  S.td.de[f] = { ...k, tot: Math.max(k.tot, t), lan: k.lan + 1, cuoi: Date.now(), kl: { t: Date.now(), kq: L.kq } }; ghiGiao("de", f, t, diemDe(f));
  nho.ghi("kl." + S.nguoi.uid + "." + L.de, { de: L.de, kq: L.kq, t: Date.now() }); nho.xoa("luot." + S.nguoi.uid); luuTD(true); di("kqluot", { de: L.de }, true); return true;
}
const vaoPhan = id => canDe(id, () => { S.thi = { de: id, i: 0, tl: [], co: [], het: Date.now() + metaDe(id).phut * 60000 }; luuThi(); di("thi", {}, true); });
const LAM_DU = {
  kieuHSA(v) { nho.ghi((kyKhoi(S.khoi) === "tsa" ? "mon1t." : "mon1.") + S.nguoi.uid, v); const c = chonP3(); if (v === "k" && kyKhoi(S.khoi) === "hsa" && !c.m) { c.m = "lhs"; nho.ghi("p3." + S.nguoi.uid, c); } ve(); },
  chonP3(v) { S.chonP3.l = v; nho.ghi("p3." + S.nguoi.uid, S.chonP3); ve(); },
  chonMon(v) { const c = S.chonP3, m = new Set(c.m); m.has(v) ? m.delete(v) : m.size < 3 && m.add(v); c.m = Object.keys(MON_KH).filter(k => m.has(k)).join(""); nho.ghi("p3." + S.nguoi.uid, c); ve(); },
  luotMoi(v) { if (v.startsWith("tsa")) return canDe(v + "k", () => canDe(v, () => { nho.ghi("luot." + S.nguoi.uid, { de: v, mon: "k", i: 0, kq: [] }); vaoPhan(v); })); const c = S.chonP3; canDe(v + "v", () => canDe(v, () => { nho.ghi("luot." + S.nguoi.uid, { de: v, mon: c.l === "a" ? "a" : "k" + c.m, i: 0, kq: [] }); vaoPhan(v); })); },
  luotTiep() { const L = luotDo(); if (!L) return ve(); const id = idLuot(L)[L.i]; S.thi && S.thi.de === id ? LAM.thiTiep() : vaoPhan(id); },
  luotBo() { xacNhan("Bỏ lượt thi này thì điểm các phần đã nộp không được cộng vào điểm cả bài.", "Bỏ lượt thi", () => { const L = luotDo(); if (S.thi && L && idLuot(L).includes(S.thi.de)) { S.thi = null; luuThi(); } nho.xoa("luot." + S.nguoi.uid); dongPhu(); ve(); }); },
  moPhan(v) { di("de", { id: v, le: 1 }); },
  xemPhan(v) { canDe(v, () => ketQua(v) ? di("kqthi", { id: v }) : bao(/(v|^[ht]sa\d\d)$/.test(v) && (nho.doc("kt." + S.nguoi.uid + "." + v, null) || bBL(v)) ? `Phần ${/v$/.test(v) ? "Văn" : "Toán"} vừa được soạn lại đề mới nên không xem lại được bài cũ. Điểm của em vẫn giữ.` : NHAC_BL)); },
  kqLuot(v) { di("kqluot", { de: v }); }
};
MAN.xemcau = () => {
  const d = layDe(S.man.id), k = d && ketQua(d.id), i = S.man.i, q = d && d.cau[i]; if (!k || !q) return MAN.hoc();
  const tl = k.tl[i] || "", D = q.da.split("|");
  const y = q.loai === "TN" ? q.y.map((t, j) => { const c = "ABCD"[j]; return `<button class="chon ${D.includes(c) ? "d" : c === tl ? "s" : ""}" disabled aria-pressed="${c === tl}"><i>${c}</i>${md(t)}</button>`; }).join("")
    : q.loai === "DS" ? q.y.map((t, j) => `<div class="ds y">${md((q.y.length > 1 ? "abcde"[j] + ") " : "") + t)}<div class="cap">${["Đ", "S"].map(c => `<button disabled aria-label="Ý ${"abcde"[j]}: ${c === "Đ" ? "đúng" : "sai"}" aria-pressed="${tl[j] === c}" class="${c === q.da[j] ? "d" : tl[j] === c ? "s" : ""}">${c}</button>`).join("")}</div></div>`).join("") + `<p style="margin-top:12px">Em đúng <b>${yDung(q, tl)}/${q.da.length} ý</b>${d.hsa ? "" : `, được ${vn(diemHK(q, tl))} điểm`}.</p>`
    : q.loai === "CN" ? q.y.map((t, j) => { const c = "ABCDE"[j], e = tl.includes(c), p = q.da.includes(c); return `<button class="chon nhieu ${p ? "d" : e ? "s" : ""}" disabled aria-pressed="${e}"><i>${e ? "✓" : c}</i>${md(t)}</button>`; }).join("") + `<p>Đáp án đúng: <b>${daChu(q, q.da)}</b>. Em chọn: <b class="${k.dung[i] ? "dung" : "sai"}">${thoat(daChu(q, tl) || "bỏ trống")}</b></p>`
    : q.loai === "KT" ? `<div><b>Đáp án đúng</b>${md(daChu(q, q.da))}</div>`
    : `${q.loai === "DT" && !k.dung[i] && tl ? '<p class="mo">Bài thi TSA chấm bằng máy, sai chính tả cũng tính là sai.</p>' : ""}<p>Em điền: <b class="${k.dung[i] ? "dung" : "sai"}">${thoat(tl || "bỏ trống")}</b>. Đáp án: <b>${thoat(D[0])}</b></p>`;
  return khung(`${lui("Bảng kết quả")}<h2>Câu ${i + 1}, ${thoat(d.ten.charAt(0).toLowerCase() + d.ten.slice(1))}${d.ot || d.bai ? "" : " " + d.ky}</h2><p class="nho">${k.dung[i] ? "Em làm đúng" : tl.replace(/_/g, "") ? q.loai === "DS" ? "Em chưa đúng hết các ý" : "Em làm sai" : "Em bỏ trống câu này"}${k.tg && k.tg[i] ? `. Thời gian làm câu này: ${phut(k.tg[i])}` : ""}</p>`,
    `${laHai(d) ? `<details class="xembai"><summary>Xem ${d.phan === "d" ? "bài đọc" : "tình huống"}</summary>${md(q.chung)}</details>` : ""}${q.loai === "KT" ? veKT(q, tl, true) : laHai(d) ? `<div class="cauhoi" style="margin-bottom:16px;font-size:17px">${md(q.de)}</div>` : deCau(q, d, i)}${y}<div class="the oly vd" style="margin-top:16px"><h3>Lời giải</h3>${md(q.giai)}</div>${nutHoi(d.ot ? d.id + "#" + i : q.id, !!d.phan)}<div class="hang"><button class="nut phu" data-a="xemCau" data-v="${i - 1}" ${i ? "" : "disabled"}>Câu trước</button><button class="nut" data-a="xemCau" data-v="${i + 1}" ${i < d.n - 1 ? "" : "disabled"}>Câu sau</button></div>${CO_GIA_SU && S.nguoi.gv && (!d.phan || S.gsMon) ? `<button class="nut phu rong" style="margin-top:10px" data-a="moGS">Hỏi gia sư AI</button>` : ""}`);
};
function nopBai() {
  const T = S.thi, d = layDe(T.de), dung = d.cau.map((q, i) => !!T.tl[i] && cham(q, T.tl[i]));
  const toiDa = d.cau.reduce((s, q) => s + diemHK(q, q.da.split("|")[0]), 0);
  const diem = d.hsa ? dung.filter(Boolean).length : Math.round(d.cau.reduce((s, q, i) => s + diemHK(q, T.tl[i]), 0) / toiDa * 1000) / 100;
  const bl = { t: Date.now(), tl: d.cau.map((_, i) => T.tl[i] || ""), dung, diem, giay: d.phut * 60 - conLai(), b: banDe(T.de), ...(d.ot === "tsa" && T.tg ? { tg: T.tg.map(x => x || 0) } : {}) };
  nho.ghi("kt." + S.nguoi.uid + "." + T.de, bl);
  const k = S.td.de[T.de] || { tot: 0, lan: 0 }; S.td.de[T.de] = { ...k, tot: Math.max(k.tot, diem), lan: k.lan + 1, cuoi: Date.now(), bl: goiBL(bl, bl.t) }; gonBL();
  if (!d.ot) d.cau.forEach((q, i) => { const b = q.id.split("~")[0]; if (T.tl[i] && layBai(b) && !hkDe(layBai(b))) ghiGan(b, dung[i]); });
  if (!d.ot) { const sai = d.cau.filter((q, i) => T.tl[i] && !dung[i]).map(q => q.id), xoa = new Set(d.cau.map(q => q.id)); S.td.sai = [...sai, ...S.td.sai.filter(x => !xoa.has(x) || !dung[d.cau.findIndex(q => q.id === x)] && !sai.includes(x))]; }
  else { const b = banDe(T.de), ma = d.cau.map((_, i) => `${T.de}#${i}#${b}`), bo = new Set(ma.filter((_, i) => T.tl[i])); S.td.sai = [...ma.filter((_, i) => T.tl[i] && !dung[i]), ...S.td.sai.filter(x => !bo.has(x) && (!x.startsWith(T.de + "#") || conCauDe(x)))]; }
  S.td.sai = gonSai(S.td.sai);
  { const lam = d.cau.filter((q, i) => T.tl[i] && !/_/.test(T.tl[i])).length, voi = d.phut * 60 - conLai() < lam * 5; congTD(d.cau.map((q, i) => T.tl[i] && !/_/.test(T.tl[i]) && (dung[i] || !voi) ? [d.ot ? T.de + "#" + i : q.id, dung[i]] : null).filter(Boolean)); }
  ghiGiao("de", T.de, diem, diemDe(d.id));
  S.thi = null; luuThi(); luuTD(true); dongPhu(); if (!xongPhan(d.id, diem)) di("kqthi", { id: d.id }, true);
}
setInterval(() => {
  if (!S.thi || !S.nguoi || !layDe(S.thi.de)) return;
  const s = conLai();
  if (!s) { const o = S.man.ten === "thi"; nopBai(); return bao(o ? "Hết giờ, bài đã được nộp." : "Đề làm dở đã hết giờ và được nộp."); }
  const g = $("#gio"); if (g) { g.textContent = phut(s); g.classList.toggle("gap", s < 300); const t = S.thi.tg = S.thi.tg || []; t[S.thi.i] = (t[S.thi.i] || 0) + 1; if (s % 15 === 0) luuThi(); const c = $("#gio-cau"); if (c) c.textContent = chuGioCau(); }
}, 1000);
async function canDe(id, f) {
  try {
    await napDe(id, true);
    if (!layDe(id)) { if (S.thi && S.thi.de === id) { S.thi = null; luuThi(); } di("hoc", {}, true); return bao("Đề này không còn nữa."); }
    f();
  } catch (e) { bao(loiMang(e)); }
}
const LAM_THI = {
  ...LAM_DU,
  tabhsa(v) { S.hsa = v; ve(); },
  tabhk(v) { S.hk = v; ve(); },
  moChuong(v) { const khoi = S.man.ten === "kqthi" ? metaDe(S.man.id).khoi : S.khoi; S.khoi = khoi; S.hk = hkChuong(khoi, v); di("chuong", { khoi, ch: v }); },
  onChuong() { const { khoi, ch } = S.man; nho.xoa(khoaOn("dang", khoi, ch)); batDau(null, ch, chonOn(khoi, ch), true); S.lt.ve = { ten: "chuong", khoi, ch }; },
  onTiep() { const { khoi, ch } = S.man, d = lopDo(khoi, ch); if (!d) return ve(); batDau(null, ch, d.ids.map(timCau), true); Object.assign(S.lt, { ve: { ten: "chuong", khoi, ch }, kq: d.kq, i: d.kq.length, tl: tlRong(S.lt.ds[d.kq.length]) }); ve(); },
  moDe(v) { const m = metaDe(v); S.khoi = m.khoi; m.ot ? S.hsa = "de" : S.hk = m.hk; di("de", { id: v }); },
  thiMoi: () => canDe(S.man.id, () => { S.thi = { de: S.man.id, i: 0, tl: [], co: [], het: Date.now() + metaDe(S.man.id).phut * 60000 }; luuThi(); di("thi", {}, true); }),
  thiTiep: () => canDe(S.thi.de, () => { if (!conLai()) return nopBai(); di("thi", {}, true); toiCau(); }),
  saiDe(v) { S.locSai = "Đề " + KY[v].ten; S.loiSai = false; LAM.tab("on"); },
  xemKQ: () => canDe(S.man.id, () => di("kqthi", { id: S.man.id })),
  thiChon(v) { ghiTL(S.thi.tl[S.thi.i] === v ? "" : v); veThi(); },
  thiDSai(v) { const a = [...(S.thi.tl[S.thi.i] || "_".repeat(layDe(S.thi.de).cau[S.thi.i].y.length))]; a[+v[0]] = a[+v[0]] === v[1] ? "_" : v[1]; ghiTL(/^_+$/.test(a.join("")) ? "" : a.join("")); veThi(); },
  thiNhieu(v) { const a = new Set(S.thi.tl[S.thi.i] || ""); a.has(v) ? a.delete(v) : a.add(v); ghiTL([...a].sort().join("")); veThi(); },
  /* Chạm hay bấm chuột chỉ nhắc cách kéo, giống thi thật. Dùng bàn phím (Enter) thì vẫn điền và bỏ được */
  thiO(v, e) { if (e.detail) return nhacKeo(); if (!e.target.closest(".trong-kt")) datO(null, +v, null); },
  thiThe(v, e) { if (e.detail) return nhacKeo(); const o = [...document.querySelectorAll(`${S.man.ten === "thi" && laHai(layDe(S.thi.de)) ? `[data-cau="${S.thi.i}"] ` : ""}.o-kt`)].findIndex(x => x.classList.contains("trong-kt")); if (o >= 0) datO(v, null, o); },
  thiKy(v) { const o = $("#thi-o") || $("#thi-o-" + S.thi.i); o.value = v === "-" ? (o.value.startsWith("-") ? o.value.slice(1) : "-" + o.value) : o.value.includes(",") ? o.value : o.value + ","; ghiTL(o.value); o.focus(); },
  thiCo() { S.thi.co[S.thi.i] = !S.thi.co[S.thi.i]; luuThi(); veThi(); },
  thiDi(v) { LAM.thiCau(Math.min(layDe(S.thi.de).n - 1, Math.max(0, S.thi.i + +v))); },
  thiCau(v) {
    const hai = $(".thi.hai"), cu = S.thi.i; S.thi.i = +v; luuThi(); dongPhu();
    const c = hai && $(".cachcau").scrollTop, l = hai && $(".ngulieu").scrollTop, d = hai && layDe(S.thi.de), cung = d && d.cau[cu].c === d.cau[+v].c;
    ve(); if (!hai) return scrollTo(0, 0); if (cung) { $(".cachcau").scrollTop = c; $(".ngulieu").scrollTop = l; } toiCau();
  },
  xemHai(v) { const c = $(".cachcau").scrollTop, l = $(".ngulieu").scrollTop; S.xemHai = v; ve(); $(".cachcau").scrollTop = c; $(".ngulieu").scrollTop = l; if (!$(".cachcau").scrollTop) toiCau(); },
  thiDS() { $("#phu").innerHTML = `<div class="nenmo"><div class="tam" role="dialog" aria-modal="true" aria-label="Danh sách câu hỏi"><div class="dau"><h2>Danh sách câu hỏi</h2><button data-a="dong" style="padding:0 10px;font-weight:600">Đóng</button></div><div style="overflow-y:auto;padding:6px 2px 10px">${bangCau()}</div></div></div>`; },
  thiNop() { const n = layDe(S.thi.de).n, b = n - S.thi.tl.filter(xongCau).length, c = S.thi.co.filter(Boolean).length; xacNhan(`${b ? `Em còn ${b} câu chưa làm xong. ` : `Em đã làm đủ ${n} câu. `}${c ? `Có ${c} câu đang đánh dấu xem lại. ` : ""}Nộp bài thì không sửa được nữa.`, "Nộp bài", nopBai); },
  xemCau(v) { di("xemcau", { id: S.man.id, i: +v }, S.man.ten === "xemcau"); }
};

/* ---------- Bấm nút ---------- */
/* ---------- Thầy xem từng em đã học gì ---------- */
const soHS = v => Number.isFinite(+v) ? +v : 0;
/* Mọi việc một em đã làm: bài luyện, đề, kiểm tra trình độ. App chỉ nhớ lần làm gần nhất của mỗi bài */
function viecHS(h) {
  const o = [], ks = layKS(h.bai);
  for (const [id, k] of Object.entries(h.bai || {})) if (id !== "gb" && k && soHS(k.lam) > 0) { const b = layBai(id); o.push({ k: "b:" + id, ten: b ? b.ten : "Bài đã xóa", loai: b ? b.khoi : "", chu: `${soHS(k.lam)} câu${soHS(k.lan) ? `, xong cả bài ${soHS(k.lan)} lần` : ", chưa xong cả bài"}`, p: pt(soHS(k.dung), soHS(k.lam)), kq: `đúng ${pt(soHS(k.dung), soHS(k.lam))}%`, t: soHS(k.luc) }); }
  for (const d of h.de || []) { const m = metaDe(d.id), tong = diemDe(d.id); o.push({ k: "d:" + d.id, ten: tenGiao({ l: "de", v: d.id }) || "Đề đã xóa", loai: m ? m.khoi : "Đề", chu: `làm ${soHS(d.lan) || 1} lần`, p: soHS(d.tot) / tong * 100, kq: `${vn(soHS(d.tot))}/${tong}`, t: soHS(d.cuoi) }); }
  o.push(...viecHSG(h.bai));
  if (ks) o.push({ k: "k", ten: "Kiểm tra trình độ", loai: "Toán " + soHS(ks.l), chu: `${soHS(ks.n)} câu`, p: pt(soHS(ks.d), soHS(ks.n)), kq: `${soHS(ks.d)}/${soHS(ks.n)}`, t: soHS(ks.t) });
  return o.sort((a, b) => b.t - a.t);
}
const dongViec = v => `<div class="dong"><div><b>${thoat(v.ten)}</b><br><span class="mo">${thoat(v.loai)}${v.loai ? ", " : ""}${v.chu}</span></div><b class="${v.p < 50 ? "sai" : "dung"}">${v.kq}</b></div>`;
MAN.hs1 = () => {
  const h = (S.hs || []).find(x => x.uid === S.man.uid); if (!h) return MAN.lop();
  const v = viecHS(h), ng = (((h.bai || {}).gb || {}).td || {}).ng || {}, ngay = Array.isArray(h.ngay) ? h.ngay.filter(x => /^\d{4}-\d\d-\d\d$/.test(x)) : [], nhom = {};
  for (const x of v) { const d = x.t ? homNay(new Date(x.t)) : ""; (nhom[d] = nhom[d] || []).push(x); }
  for (const d of ngay) nhom[d] = nhom[d] || [];
  const giao = (S.giao || []).filter(g => g.lop === S.man.ma && tenGiao(g)).sort((a, b) => b.han - a.han).slice(0, 12), gb = gbEm(h.bai);
  const sai = (Array.isArray(h.sai) ? h.sai : []).map(String).filter(i => !laCauDe(i)).map(timCau).filter(Boolean), chuNgay = d => ngayThu(d + "T00:00:00");
  return khung(`${lui(S.man.tu ? "Theo từng bài" : thoat(S.man.tl))}<h1>${thoat(h.ten)}</h1><p>${thoat(h.email || "")}</p>`, (DUNG_THU ? '<p class="mo">Dữ liệu mẫu, không phải học sinh thật.</p>' : "") +
    `<div class="cot"><div><b>${ngay.length}</b><span>ngày có học</span></div><div><b>${soHS(h.lam)}</b><span>câu luyện tập</span></div><div><b>${(h.de || []).length}</b><span>đề đã làm</span></div></div>` +
    (giao.length ? `<h2 class="muc">Bài thầy giao</h2>${giao.map(g => { const k = gb[g.id]; return `<div class="dong"><div><b>${thoat(tenGiao(g))}</b><br><span class="mo">${k ? `Nộp ${ngayThu(soHS(k.l))}${k.l > g.han ? ", nộp muộn" : ""}` : `Hạn ${ngayThu(g.han)}`}</span></div>${k ? `<b class="${soHS(k.d) / (soHS(k.m) || 1) < .5 ? "sai" : "dung"}">${vn(soHS(k.d))}/${soHS(k.m)}</b>` : `<span class="sai">${g.han < Date.now() ? "Chưa nộp" : "Chưa làm"}</span>`}</div>`; }).join("")}` : "") +
    `<h2 class="muc">Đã học những gì</h2>` + (Object.keys(nhom).length ? `<p class="mo">Mỗi bài ghi ở ngày em làm gần nhất.</p>${Object.keys(nhom).sort().reverse().map(d => `<h3 class="ngay-hs">${d ? chuNgay(d) : "Không rõ ngày"}${d && ng[d] ? `<span>${soHS(ng[d].c)} câu</span>` : ""}</h3>${nhom[d].map(dongViec).join("") || '<p class="mo">Có vào học. Các bài làm hôm đó đã làm lại sau, hoặc em mới làm dở.</p>'}`).join("")}` : '<p>Em này chưa làm bài nào.</p>') +
    nhanXetHSG(h.bai) + (sai.length ? `<h2 class="muc">Câu còn làm sai (${sai.length})</h2><p class="mo">Em làm đúng lại câu nào thì câu đó rời khỏi danh sách.</p>${sai.slice(0, 20).map(q => `<details class="ks-em"><summary><span><b>${thoat((layBai(q.id.split("~")[0]) || {}).ten || "Câu trong đề")}</b><small>Bấm để xem câu hỏi</small></span><span>›</span></summary><div class="cau-hs">${md(q.de)}</div></details>`).join("")}` : ""));
};
MAN.theobai = () => {
  if (!S.hs) return MAN.hoc();
  const hs = emLop(), m = {}, chua = [];
  for (const h of hs) { const v = viecHS(h); if (!v.length) chua.push(h); for (const x of v) { const o = m[x.k] = m[x.k] || { ten: x.ten, loai: x.loai, em: [] }; o.em.push([h, x]); } }
  const ds = Object.entries(m).sort((a, b) => b[1].em.length - a[1].em.length || a[1].ten.localeCompare(b[1].ten, "vi"));
  const ve1 = (t, dau) => { const d = ds.filter(([k]) => dau.includes(k[0])); return d.length ? `<h2 class="muc">${t}</h2>${d.map(([, o]) => `<details class="ks-em"><summary><span><b>${thoat(o.ten)}</b><small>${thoat(o.loai)}</small></span><span>${o.em.length}/${hs.length} em</span></summary>${o.em.sort((a, b) => b[1].p - a[1].p).map(([h, x]) => `<div class="dong"><button class="em" data-a="xemhs" data-v="${thoat(h.uid)}"><b>${thoat(h.ten)} ›</b><span class="mo">${x.chu}${x.t ? `, ${ngayThu(x.t)}` : ""}</span></button><b class="${x.p < 50 ? "sai" : "dung"}">${x.kq}</b></div>`).join("")}</details>`).join("")}` : ""; };
  return khung(`${lui(thoat(S.man.tl))}<h1>Theo từng bài</h1><p>Bấm vào một bài để xem em nào đã làm.</p>`, (DUNG_THU ? '<p class="mo">Dữ liệu mẫu, không phải học sinh thật.</p>' : "") +
    (ve1("Đề và kiểm tra trình độ", "dk") + ve1("Ôn học sinh giỏi", "h") + ve1("Bài luyện tập", "b") || "<p>Lớp này chưa em nào làm bài.</p>") + (chua.length ? `<h2 class="muc">Chưa làm gì (${chua.length} em)</h2><p>${chua.map(h => thoat(h.ten)).join(", ")}</p><button class="nut phu rong" data-a="chepChuaHoc">Chép danh sách để nhắc lớp</button>` : ""));
};
const LAM_HS = {
  xemhs(v) { const tu = S.man.ten === "theobai" ? "theobai" : ""; di("hs1", { ma: S.man.ma, tl: S.man.tl, uid: v, tu }); },
  theoBai() { di("theobai", { ma: S.man.ma, tl: S.man.tl }); },
  chepChuaHoc() { chep("Các em chưa làm bài nào trên app:\n" + emLop().filter(h => !viecHS(h).length).map((h, i) => `${i + 1}. ${h.ten}`).join("\n"), "Đã chép danh sách. Dán vào nhóm lớp."); }
};
/* ---------- Xóa tài khoản ---------- */
MAN.xoatk = () => S.nguoi.gv ? MAN.tk() : khung(`${lui(S.khoaTK ? "Quay lại" : "Tài khoản")}<h1>Xóa tài khoản</h1><p>${thoat(S.nguoi.email)}</p>`,
  `<div class="the"><h3>Những thứ sẽ bị xóa hẳn</h3><ul style="margin:8px 0 0"><li>Họ tên, Gmail và lớp của em trong app.</li><li>Toàn bộ kết quả học, điểm đề, câu sai, lộ trình, câu em đã hỏi thầy.</li><li>Tên em trên bảng thi đua.</li></ul><p style="margin:10px 0 0"><b>Xóa rồi thì không lấy lại được</b>, kể cả khi em đăng ký lại bằng Gmail này. Gmail của em không bị ảnh hưởng.</p></div>
${CO_GIA_SU ? `<div class="the"><h3>Câu em đã hỏi gia sư AI</h3><p style="margin:6px 0 0">Các câu này nằm trong sổ nhật ký riêng của thầy, chỉ ghi mã, không ghi tên. Muốn xóa cả phần này, em chép mã dưới đây gửi thầy <b>trước khi</b> xóa tài khoản.</p><p style="margin:8px 0;overflow-wrap:anywhere"><code>${thoat(S.nguoi.uid)}</code></p><button class="nut phu" data-a="chepMa">Chép mã của em</button></div>` : ""}
<form data-f="xoatk"><label class="dk"><input type="checkbox" id="xt-dy" required><span>Em hiểu là mọi kết quả học sẽ mất và không lấy lại được.</span></label><button class="nut do rong"${S.dangXoa ? " disabled" : ""}>${S.dangXoa ? "Đang xóa…" : "Xóa tài khoản của em"}</button></form>${DUNG_THU ? "" : `<p class="mo" style="margin-top:10px">Google sẽ hỏi em đăng nhập lại một lần để chắc chắn đúng là em.</p>`}`);
const LAM_XOA = {
  xoatk: () => di("xoatk"),
  chepMa: () => chep(S.nguoi.uid, "Đã chép mã."),
  xoahs(v) { const h = S.hs.find(x => x.uid === v); xacNhan(`Xóa hẳn ${h.ten}? Hồ sơ và mọi kết quả học của em này sẽ mất, không lấy lại được. Em này vẫn có thể đăng ký lại từ đầu nếu có mã lớp.`, "Xóa hẳn", async () => { await Kho.xoaHS(v); S.hs = S.hs.filter(x => x !== h); ve(); bao(`Đã xóa ${h.ten}.`); }); }
};
async function xoaTaiKhoan() {
  if (S.dangXoa || S.nguoi.gv) return; S.dangXoa = true; const n = $("form[data-f=xoatk] .nut"); n.disabled = true; n.textContent = "Đang xóa…";
  /* Không để lần lưu đang chờ ghi lại dữ liệu vừa xóa */
  const cho = henLuu; clearTimeout(henLuu); henLuu = null;
  try { await Kho.xoaTK(); await AnhHSG.xoaHet(); S.dangXoa = false; if (S.nguoi) await vaoApp(null); bao("Đã xóa tài khoản và kết quả học của em."); }
  catch (e) {
    S.dangXoa = false; if (cho && S.nguoi) luuXa().catch(() => { });
    const c = String(e && (e.code || e.message)); bao("Chưa xóa được. " + (/user-mismatch/.test(c) ? "Em chọn nhầm Gmail, hãy chọn đúng Gmail đang dùng trong app." : /popup-closed|cancelled-popup/.test(c) ? "Em chưa đăng nhập lại để xác nhận." : /permission/.test(c) ? "Em nhắn thầy để thầy xóa giúp." : loiMang(e)));
    if (S.man.ten === "xoatk") ve();
  }
}
/* ---------- Sao lưu dữ liệu ---------- */
const veSaoLuu = () => { const l = nho.doc("saoluu", 0), n = l ? -cachNgay(l) : 0;
  return `<div class="the" style="margin-top:18px"><h3>Sao lưu dữ liệu</h3><p style="margin:6px 0">Giữ một bản lớp, học sinh, hạn dùng, kết quả học, bài và video thầy thêm. Nên tải mỗi tuần.</p><p class="mo">${!l ? "Máy này chưa tải bản nào." : `Lần gần nhất trên máy này: ${ngayVN(l)}.${n > 7 ? ` <span class="sai">Đã ${n} ngày, thầy nên tải bản mới.</span>` : ""}`}</p><button class="nut rong" style="margin-top:10px" data-a="saoLuu"${S.dangSL ? " disabled" : ""}>${S.dangSL ? "Đang tải…" : "Tải bản sao lưu"}</button><button class="nut phu rong" style="margin-top:10px" data-a="saoLuuDS"${S.dangSL ? " disabled" : ""}>Tải danh sách học sinh (mở bằng Excel)</button><p class="mo" style="margin-top:10px">File có tên và Gmail học sinh. Thầy cất ở nơi riêng, không gửi lên nhóm.</p></div>`; };
async function taiTep(ten, tep) {
  /* Bản chạy thử nằm trong trang Claude phải lưu tệp qua cửa riêng của trang đó */
  if (DUNG_THU && window.claude && claude.use) { const d = await claude.use("downloads"); if (!d) throw Error("Trang này không cho lưu tệp."); return d.save({ filename: ten, data: tep }); }
  const u = URL.createObjectURL(tep), a = document.createElement("a");
  a.href = u; a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
}
/* Chữ dạng UTF-16, cột cách nhau bằng tab: Excel tiếng Việt hay tiếng Anh đều mở đúng dấu, đúng cột */
const tepExcel = s => { const m = new Uint16Array(s.length + 1); m[0] = 0xFEFF; for (let i = 0; i < s.length; i++) m[i + 1] = s.charCodeAt(i); return new Blob([m], { type: "text/csv" }); };
/* Bảng cho Excel: ô bắt đầu bằng = + - @ thêm dấu nháy để Excel không coi là công thức */
function bangHS(c) {
  const o = v => { let t = String(v ?? "").replace(/[\r\n\t]+/g, " "); if (/^\s*[=+\-@]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; }, ng = t => t ? ngayVN(t) : "";
  const h = Object.entries(c.users).map(([id, u]) => { const t = c.tiendo[id] || {}, b = Object.values(t.bai || {}), lam = b.reduce((s, k) => s + (k && k.lam || 0), 0), dung = b.reduce((s, k) => s + (k && k.dung || 0), 0), ks = layKS(t.bai || {});
    return [(c.lop[u.lop] || {}).ten || "", u.lop, u.ten, u.email, u.cho ? "Chờ duyệt" : u.khoa ? "Đã khóa" : hetHan(u.han) ? "Hết hạn" : "Đang học", u.han ? ng(u.han) : "Không giới hạn", ng(u.tao), lam, lam ? pt(dung, lam) : "", Object.keys(t.de || {}).length, ks ? pt(ks.d, ks.n) : "", ng(t.cap)]; })
    .sort((a, b) => String(a[1]).localeCompare(String(b[1])) || String(a[2]).localeCompare(String(b[2]), "vi"));
  return [["Lớp", "Mã lớp", "Họ tên", "Gmail", "Trạng thái", "Hạn sử dụng", "Ngày đăng ký", "Số câu luyện tập", "Luyện tập đúng (%)", "Số đề đã làm", "Kiểm tra trình độ đúng (%)", "Học gần nhất"], ...h].map(d => d.map(o).join("\t")).join("\r\n");
}
const LAM_SL = {
  async saoLuu(v) {
    if (S.dangSL || !S.nguoi.gv) return; S.dangSL = true; ve();
    try {
      const c = await Kho.saoLuu(), sl = Object.fromEntries(Object.entries(c).map(([k, x]) => [k, Object.keys(x).length])), nay = homNay();
      if (v === "ds") { await taiTep(`Danh sach hoc sinh ${nay}.csv`, tepExcel(bangHS(c))); bao(`Đã tạo danh sách ${sl.users} học sinh. Xem trong mục Tải xuống.`); }
      else { await taiTep(`Sao luu hoc toan ${nay}.json`, new Blob([JSON.stringify({ app: "hoctoan", ban: 1, luc: Date.now(), thu: DUNG_THU, soLuong: sl, duLieu: c })], { type: "application/json" })); nho.ghi("saoluu", Date.now()); bao(`Đã tạo bản sao lưu: ${sl.lop} lớp, ${sl.users} học sinh, ${sl.tiendo} kết quả học. Xem trong mục Tải xuống.`); }
    } catch (e) { bao("Chưa tải được tệp. " + (e && e.code === "declined" ? "Thầy đã bấm hủy, bấm lại nếu muốn lưu." : loiMang(e))); }
    S.dangSL = false; if (S.nguoi && S.man.ten === "tk") ve();
  },
  saoLuuDS() { return LAM_SL.saoLuu("ds"); }
};
const LAM = {
  async vao(v) { try { await Kho.vao(v); } catch (e) { bao(loiMang(e)); } },
  ra: () => xacNhan("Đăng xuất khỏi app?", "Đăng xuất", async () => { if (henLuu) { clearTimeout(henLuu); henLuu = null; await luuXa().catch(() => { }); } await Kho.ra(); }),
  async tailai() { await vaoApp(S.nguoi); if (S.hoSo && S.hoSo.cho) bao("Thầy chưa duyệt, em chờ thêm nhé."); },
  async thuduyet() { await Kho.thuDuyet(); await vaoApp(S.nguoi); },
  async duyet(v) { const h = S.cho.find(x => x.uid === v); await Kho.duyet(v, true); S.cho = S.cho.filter(x => x !== h); ve(); bao(`Đã duyệt ${h.ten}, dùng đến ${ngayVN(themNam(0))}.`); if (S.man.ma) taiHS(S.man.ma); },
  giahan(v) { const h = S.hs.find(x => x.uid === v), m = themNam(h.han); $("#phu").innerHTML = `<div class="nenmo"><div class="tam" role="dialog" aria-modal="true"><div class="dau"><h3>${thoat(h.ten)}</h3><button data-a="dong">Đóng</button></div><p style="margin:4px 0 16px">${chuHan(h.han)}</p><button class="nut rong" data-a="dathan" data-v="${thoat(v)}|${m}">Thêm 1 năm, đến ${ngayVN(m)}</button>${h.han ? `<button class="nut phu rong" style="margin-top:10px" data-a="dathan" data-v="${thoat(v)}|0">Không giới hạn thời gian</button>` : ""}</div></div>`; },
  async dathan(v) { const [u, t] = v.split("|"), h = S.hs.find(x => x.uid === u); await Kho.datHan(u, +t); h.han = +t; $("#phu").innerHTML = ""; ve(); bao(+t ? `${h.ten} dùng đến ${ngayVN(+t)}.` : `${h.ten} dùng không giới hạn.`); },
  tuchoi(v) { const h = S.cho.find(x => x.uid === v); xacNhan(`Từ chối ${h.ten}? Em này sẽ không vào app được. Thầy vẫn có thể mở lại trong danh sách lớp.`, "Từ chối", async () => { await Kho.duyet(v, false); S.cho = S.cho.filter(x => x !== h); ve(); if (S.man.ma) taiHS(S.man.ma); }); },
  duyethet() { const ds = dsCho(); xacNhan(`Duyệt tất cả ${ds.length} học sinh đang chờ?`, "Duyệt tất cả", async () => { try { for (const h of ds) { await Kho.duyet(h.uid, true); S.cho = S.cho.filter(x => x !== h); } bao(`Đã duyệt ${ds.length} học sinh.`); } finally { ve(); if (S.man.ma) taiHS(S.man.ma); } }); },
  huongdan: () => di("hd"),
  chepLink: () => chep(location.href.split("#")[0], "Đã chép link. Dán vào Chrome hoặc Safari."),
  tab(v) { S.man.ma = null; di(v); if (v === "lop") taiLop(); },
  chuong(v) { const n = document.querySelector(`[data-a=chuong][data-v="${CSS.escape(v)}"]`); S.mo[v] = n.getAttribute("aria-expanded") !== "true"; ve(); },
  khoi(v) { S.khoi = v; nho.ghi("khoi", v); if (laOT(v)) nho.ghi("onthi", v); ve(); },
  bai: v => di("bai", { id: v }),
  tabbai(v) { S.man.tab = v; ve(); },
  lui() {
    const m = S.man.ten;
    if (LUI_HSG[m]) LUI_HSG[m]();
    else if (m === "lam") { const L = S.lt; luuTD(true); L.ve ? di(L.ve.ten, { ...L.ve }) : L.on ? di("on") : di("bai", { id: L.id }); }
    else if (m === "hoi") { S.suaTL = null; S.nguoi.gv ? LAM.tab("lop") : di("on"); }
    else if (m === "dexuat") { S.suaDX = null; S.man.tu === "lop" ? LAM.tab("lop") : di(S.man.tu || "hoc"); }
    else if (m === "thidua" && !S.nguoi.gv) di("hoc");
    else if (m === "ks") { S.ks.b--; ve(); scrollTo(0, 0); }
    else if (m === "kslam" || m === "lotrinh") di("hoc");
    else if (m === "hs1") { const { uid, tu, ma, tl } = S.man; di(tu || "lop", { ma, tl }); const o = [...document.querySelectorAll("[data-a=xemhs]")].find(x => x.dataset.v === uid && !tu); if (o) o.scrollIntoView({ block: "center" }); }
    else if (m === "theobai" || m === "giao" || m === "giaoct" || m === "thidua" || m === "kslop") di("lop", { ma: S.man.ma, tl: S.man.tl });
    else if (m === "bai" || m === "de" || m === "kqthi" || m === "chuong") di("hoc"); else if (m === "hd" || m === "xoatk") di("tk"); else if (m === "xemcau") di("kqthi", { id: S.man.id }); else if (m === "lop") { di("lop"); taiLop(); }
    else if (m === "soan") { S.nhap = {}; S.man.id ? di("suand", { id: S.man.id }) : di("nd"); } else di("nd");
  },
  lam(v) { const b = layBai(v); nho.xoa(khoaBai(v)); batDau(v, b.ten, b.cau); },
  /* Câu cuối đã trả lời mà chưa bấm Xem kết quả thì mở lại đúng câu cuối */
  lamTiep(v) { const b = layBai(v), d = baiDo(v); if (!d) return LAM.lam(v); batDau(v, b.ten, b.cau); const i = Math.min(d.kq.length, b.cau.length - 1); Object.assign(S.lt, { kq: d.kq, hd: d.hd, i, tl: d.kq[i] ? d.kq[i].tl : tlRong(b.cau[i]) }); ve(); },
  locSai(v) { S.locSai = v; ve(); },
  taiSai() { S.loiSai = false; ve(); },
  onsai() { const ds = saiLoc().ids.map(timCau).filter(Boolean).slice(0, 10); if (!ds.length) return ve(); batDau(null, "Ôn câu sai", ds, true); },
  tn(v) { S.lt.tl = v; ve(); },
  nhieu(v) { const a = new Set(S.lt.tl); a.has(v) ? a.delete(v) : a.add(v); S.lt.tl = [...a].sort().join(""); ve(); },
  ds(v) { const a = [...S.lt.tl]; a[+v[0]] = v[1]; S.lt.tl = a.join(""); ve(); },
  traloi: traLoi, khongBiet,
  tiep() {
    const L = S.lt; L.i++; L.tl = tlRong(L.ds[L.i]);
    if (L.i >= L.ds.length) { if (!L.on) { nho.xoa(khoaBai(L.id)); const k = kb(L.id); k.lan++; k.tot = Math.max(k.tot, L.kq.filter(r => r.dung).length); ghiLT(L.id, L.kq.filter(r => r.dung).length, L.ds.length); } { const d = L.kq.filter(r => r.dung).length, n = L.ds.length; if (L.id) ghiGiao("bai", L.id, d, n); else if (L.ve && L.ve.ten === "chuong") ghiGiao("chuong", L.ve.khoi + "|" + L.ve.ch, d, n); } xongViec(L.id ? "bai" : L.ve && L.ve.ten === "chuong" ? "on" : "sai"); luuTD(true); }
    ve(); scrollTo(0, 0);
  },
  ...LAM_THI, ...LAM_KS, ...LAM_HOTRO, ...LAM_GIAO, ...LAM_TD, ...LAM_SL, ...LAM_XOA, ...LAM_HS, ...LAM_HSG, ...LAM_DX, ...LAM_CN,
  moGS, dong: dongPhu, goiy: v => guiGS(v), gui: () => guiGS($("#gs-o").value), boAnh() { S.gs.anh = null; veGS(); },
  async dongy() { const f = S.xn; dongPhu(); try { await f(); } catch (e) { bao(loiMang(e)); } },
  async cai() { S.cai.prompt(); await S.cai.userChoice; S.cai = null; ve(); },
  xemlop(v) { di("lop", { ma: v, tl: S.lop.find(l => l.ma === v).ten }); taiHS(v); },
  khoa(v) { const h = S.hs.find(x => x.uid === v); xacNhan(h.khoa ? `Mở khóa cho ${h.ten}?` : `Khóa tài khoản của ${h.ten}? Em này sẽ không vào app được.`, h.khoa ? "Mở khóa" : "Khóa", async () => { await Kho.khoa(v, !h.khoa); h.khoa = !h.khoa; ve(); }); },
  chepBang() { const o = t => /^[=+\-@]/.test(t) ? "'" + t : t; chep([["Họ tên", "Gmail", "Số bài", "Số câu", "Câu đúng", "Tỉ lệ đúng (%)", "Số đề HSA", "Điểm HSA cao nhất", "Số đề giữa kì, cuối kì", "Điểm cao nhất", "Chi tiết từng kì", "Học gần nhất", "Hạn sử dụng"], ...S.hs.filter(x => !x.cho).map(x => [o(x.ten), o(x.email), x.soBai, x.lam, x.dung, pt(x.dung, x.lam), ...tkDe(x).cot, x.cuoi ? new Date(x.cuoi).toLocaleDateString("vi-VN") : "", x.han ? ngayVN(x.han) : "Không giới hạn"])].map(r => r.join("\t")).join("\n"), "Đã chép. Mở Excel và bấm Ctrl + V."); },
  soan(v) { S.nhap = {}; di("soan", { id: v || null }); },
  suand: v => di("suand", { id: v }),
  chepNhac: () => chep(NHAC(), "Đã chép lời nhắc. Dán vào Claude cùng file Word."),
  xemtruoc() {
    const r = docBai($("#soan").value); $("#soan").value.split("\n").forEach((l, i) => { const m = l.match(/^\s*\[\[(.+)\]\]\s*$/), h = m && veHinh(m[1]); if (h && h.includes("hinh sai")) r.loi.push(`Dòng ${i + 1}: ${h.replace(/<[^>]+>/g, "")}`); }); S.nhap.soan = $("#soan").value;
    $("#ks").innerHTML = r.loi.length ? `<div class="kq s"><strong>Cần sửa ${r.loi.length} chỗ</strong><ul>${r.loi.map(l => `<li>${thoat(l)}</li>`).join("")}</ul></div>` : `<div class="kq"><strong>Đúng định dạng</strong>${r.bai.length} bài, ${r.bai.reduce((s, b) => s + b.cau.length, 0)} câu hỏi.</div>`;
    $("#xt").innerHTML = r.bai.map(b => `<h2>${thoat(b.ten)}</h2><div style="margin-top:10px">${md(b.lythuyet)}</div>${b.vidu.map(v => `<div class="the oly vd"><h3>Ví dụ</h3>${md(v.de)}<p><b>Giải</b></p>${md(v.giai)}</div>`).join("")}${b.cau.map((q, i) => `<div class="the"><b>Câu ${i + 1}</b>${md(q.de + "\n" + q.y.map((t, j) => (q.loai === "TN" ? "ABCD"[j] + ". " : "abcd"[j] + ") ") + t).join("\n"))}<p class="dung"><b>Đáp án: ${thoat(q.da)}</b></p>${md(q.giai)}</div>`).join("")}`).join("");
    return r;
  },
  async luubai() {
    const r = LAM.xemtruoc(); if (r.loi.length || !r.bai.length) { $("#ks").scrollIntoView({ block: "center" }); return bao("Chưa lưu. Sửa các chỗ báo đỏ trước."); }
    const lam = async () => { for (const b of r.bai) await Kho.luuBai(b.id, b.goc); await taiND(); S.khoi = r.bai[0].khoi; S.nhap = {}; di("nd"); bao("Đã lưu. Học sinh mở lại app sẽ thấy."); };
    const de = r.bai.filter(b => layBai(b.id) && b.id !== S.man.id);
    if (de.length) xacNhan(`Mã bài ${de.map(b => b.id).join(", ")} đã có. Ghi đè nội dung cũ?`, "Ghi đè", lam);
    else try { await lam(); } catch (e) { bao(loiMang(e)); }
  },
  async an(v) { try { await Kho.luuChung({ an: S.nd.an.includes(v) ? S.nd.an.filter(x => x !== v) : [...S.nd.an, v] }); await taiND(); ve(); } catch (e) { bao(loiMang(e)); } },
  xoabai(v) { const b = layBai(v); xacNhan(b.coGoc ? "Bỏ phần thầy đã sửa và trả bài về bản gốc?" : `Xóa hẳn bài “${b.ten}”?`, b.coGoc ? "Trả về bản gốc" : "Xóa bài", async () => { await Kho.luuBai(v, null); await taiND(); di("nd"); }); }
};
const NOP = {
  ...NOP_DX,
  async giao() {
    const n = S.nhapGiao; if (!n.v) return bao("Thầy chọn bài cần giao."); if (!n.lop.length) return bao("Thầy chọn ít nhất một lớp.");
    const [y, m, d] = n.han.split("-").map(Number), han = new Date(y, m - 1, d, 23, 59, 59).getTime(); if (!han || han < Date.now()) return bao("Hạn nộp phải từ hôm nay trở đi.");
    const t = Date.now(); await suaGiao(ds => [...ds, ...n.lop.map((lop, i) => ({ id: t.toString(36) + i, lop, l: n.l, v: n.v, giao: t, han, ghi: n.ghi.trim().slice(0, 120) }))]);
    di("lop", { ma: S.man.ma, tl: S.man.tl }, true); bao("Đã giao bài. Thầy nhắn thêm một câu lên nhóm lớp nhé.");
  },
  xoatk: () => xoaTaiKhoan(),
  async hoi(f) { const k = f.dataset.k, n = noiHoi(k, true), t = $("#hoi-t").value.trim().slice(0, 200); if (!n) return; n.hoi = { ...n.hoi, [k]: { t, l: Date.now(), n: S.hoSo.ten } }; dongPhu(); luuTD(true); ve(); bao("Đã gửi thầy."); },
  async traloi(f) { const t = f.querySelector("textarea").value.trim(); if (t) await guiTL(f.dataset.k, t); },
  async dangky() { const h = { ten: $("#dk-ten").value.trim().replace(/\s+/g, " "), lop: $("#dk-lop").value.trim().toUpperCase() }; if (h.ten.length < 2) return bao("Em điền họ và tên."); await Kho.dangKy(h); await vaoApp(S.nguoi); },
  async ten() { const t = $("#tk-ten").value.trim(); if (t.length < 2) return bao("Em điền họ và tên."); await Kho.doiTen(t); S.hoSo.ten = t; guiTD(); bao("Đã lưu tên."); },
  async lop() { const l = { ten: $("#l-ten").value.trim(), ma: $("#l-ma").value.trim().toUpperCase() }; if ((S.lop || []).some(x => x.ma === l.ma)) return bao("Mã lớp này đã có."); await Kho.taoLop(l); bao("Đã tạo lớp."); await taiLop(); },
  async video() { const L = $("#v-link").value.split(/\s+/).filter(Boolean), s = L.filter(x => !maYT(x)); if (s.length) return bao("Link chưa đúng: " + s[0].slice(0, 60)); const v = { ...S.nd.video }; if (L.length) v[S.man.id] = L; else delete v[S.man.id]; await Kho.luuChung({ video: v }); await taiND(); ve(); bao("Đã lưu video."); }
};
document.addEventListener("click", e => { if (e.target.classList.contains("nenmo")) return dongPhu(); const n = e.target.closest("[data-a]"); if (n && !n.disabled) { chamCau(n); LAM[n.dataset.a](n.dataset.v, e); } });
document.addEventListener("focusin", e => { if (e.target.id && e.target.id.startsWith("thi-o-")) chamCau(e.target); });
document.addEventListener("change", e => {
  const g = e.target.dataset.g, l = e.target.dataset.gl, n = S.nhapGiao;
  if (g) { n[g] = e.target.value; if (g === "khoi" || g === "l") { n.v = ""; ve(); } }
  if (l) n.lop = e.target.checked ? [...n.lop, l] : n.lop.filter(x => x !== l);
});
document.addEventListener("change", e => { if (e.target.dataset.anh !== undefined) nhanAnh(e.target); });
document.addEventListener("submit", async e => { e.preventDefault(); const n = e.target.querySelector("button:not([type=button])"); n.disabled = true; try { await NOP[e.target.dataset.f](e.target); } catch (x) { bao(loiMang(x)); } n.disabled = false; });
document.addEventListener("toggle", e => { if (S.man.ten === "lam" && S.lt && e.target.matches && e.target.matches(".xembai")) S.lt.mb = e.target.open; }, true);
document.addEventListener("input", e => { if (e.target.dataset.g === "ghi") S.nhapGiao.ghi = e.target.value; if (e.target.dataset.tl) (S.nhapTL = S.nhapTL || {})[e.target.dataset.tl] = e.target.value; if (e.target.id === "soan") S.nhap.soan = e.target.value; if (e.target.id === "tln") { S.lt.tl = e.target.value; luuCho(); } if (/^thi-o(-|$)/.test(e.target.id)) { chamCau(e.target); ghiTL(e.target.value.trim()); } });
document.addEventListener("keydown", e => { if (e.key === "Escape") dongPhu(); if (e.key !== "Enter" || e.shiftKey || e.isComposing) return; if (e.target.id === "tln") traLoi(); if (/^thi-o(-|$)/.test(e.target.id)) LAM.thiDi(1); if (e.target.id === "gs-o") { e.preventDefault(); guiGS(e.target.value); } });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); S.cai = e; if (S.nguoi && S.man.ten === "tk") ve(); });

document.title = APP;
{ const r = docBai(window.NOI_DUNG || ""); GOC = r.bai; (window.VO_MAU || r.bai.filter(b => b.khoi !== "Ôn thi THPT").map(b => b.id)).forEach(i => VO_GHI.add(i)); if (r.loi.length) console.warn("Nội dung gốc có lỗi", r.loi); gopBai(); }
if (!DUNG_THU && "serviceWorker" in navigator) {
  /* Vừa mở, chưa bấm gì thì tự chuyển sang bản mới. Đang dùng dở thì chỉ hiện nút */
  const co = !!navigator.serviceWorker.controller; let daCham = false; ["pointerdown", "keydown", "scroll"].forEach(k => addEventListener(k, () => { daCham = true; }, { passive: true }));
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (co) { S.moi = true; if (!daCham && S.nguoi && S.man.ten === "hoc" && !$("#phu").innerHTML) return location.reload(); if (S.nguoi && $(".day") && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) ve(); } });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => { }); })).catch(() => { });
}
napFirebase().then(() => Kho.mo(vaoApp)).catch(e => { $("#app").innerHTML = `<div class="khung trong"><h2>Chưa mở được app</h2><p>${thoat(loiMang(e))}</p></div>`; });
