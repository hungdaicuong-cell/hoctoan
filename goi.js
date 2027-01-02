/* Học thử và mua từng gói. ĐANG TẮT: chỉ chạy trong bản dùng thử có window.THU_PHI.
   Đây mới là khóa ở màn hình. Khi thu tiền thật phải cất bài học vào kho có khóa, rồi mới được bật cho bản nối Firebase. */
"use strict";
const THU_PHI = DUNG_THU && !!window.THU_PHI;
/* Học phí một năm, thầy chốt ngày 2/1/2027. Trọn bộ = tổng các gói trừ 20%, làm tròn về dạng 99. Đổi giá thì chỉ sửa ở đây */
const GOI = {
  t10: { ten: "Toán 10", khoi: "Toán 10", gia: 99000 }, t11: { ten: "Toán 11", khoi: "Toán 11", gia: 99000 }, t12: { ten: "Toán 12", khoi: "Toán 12", gia: 99000 },
  hsa: { ten: "Ôn thi HSA", khoi: "Ôn thi HSA", gia: 199000 }, tsa: { ten: "Ôn thi TSA", khoi: "Ôn thi TSA", gia: 199000 }, thpt: { ten: "Ôn thi THPT", khoi: "Ôn thi THPT", gia: 99000 },
  tb: { ten: "Trọn bộ", khoi: "", gia: 599000 }
};
const LE_GOI = Object.keys(GOI).filter(g => g !== "tb");
const tien = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".") + "đ";
const goiKhoi = khoi => LE_GOI.find(g => GOI[g].khoi === khoi) || "";
const hanGoi = g => +(((S.hoSo || {}).goi || {})[g]) || 0;
const conGoi = g => hanGoi(g) > Date.now();
const coGoi = g => !THU_PHI || !!(S.nguoi && S.nguoi.gv) || !g || conGoi(g) || conGoi("tb");
const tenGoi = ds => ds.map(g => GOI[g].ten).join(", ");

/* ---------- Phần học thử ---------- */
/* Bài đầu mỗi chương, đề giữa kì số 1 của mỗi học kì, đề luyện số 1 của mỗi kì thi, chuyên đề HSG đầu tiên của mỗi lớp */
let baiThu = null;
const laBaiThu = id => { if (!baiThu) { const co = new Set(); baiThu = new Set(); for (const b of GOC) { const k = b.khoi + "|" + b.chuong; if (!co.has(k) && !hkDe(b)) { co.add(k); baiThu.add(b.id); } } } return baiThu.has(id); };
const laDeThu = id => kyDe(id) ? soDe(id) === 1 : /^gk1[0-2]-[12]-11$/.test(id);
/* Bài thầy đang giao cho lớp thì em nào trong lớp cũng mở được, kể cả chưa mua gói */
const thayGiao = (l, v) => !S.nguoi.gv && giaoEm().some(g => g.l === l && g.v === v);
const laHSGThu = id => /^hsg1[0-2]-cd1$/.test(id);
/* Trả về { g: gói, thu: có được học thử không, ten } của một mục, hoặc null nếu mục đó không thuộc gói nào */
function mucGoi(loai, v, khoi) {
  if (loai === "bai") { const b = layBai(v); return b && { g: goiKhoi(b.khoi), thu: laBaiThu(v) || thayGiao("bai", v), giao: !laBaiThu(v), ten: b.ten }; }
  if (loai === "chuong") return { g: goiKhoi(khoi), thu: thayGiao("chuong", khoi + "|" + v), giao: true, ten: "Ôn " + v };
  if (loai === "de") { const m = metaDe(v); return m && { g: goiKhoi(m.khoi), thu: laDeThu(v) || thayGiao("de", v) || thayGiao("de", String(v).slice(0, 5) + "f"), giao: !laDeThu(v), ten: m.ten + (m.ot ? "" : ", " + m.ky) }; }
  if (loai === "hsgcd") { const c = cdHSG(v); return c && { g: "t" + c.k, thu: laHSGThu(v), ten: "Ôn HSG: " + c.ten }; }
  if (loai === "hsgde") { const d = deHSG(v); return d && { g: "t" + d.k, thu: !!d.cd && laHSGThu(d.cd), ten: "Ôn HSG: " + d.ten }; }
  return null;
}
const moBai = id => { const m = mucGoi("bai", id); return !m || m.thu || coGoi(m.g); };
/* Màn hình đang mở có bị khóa không. Đề đang làm dở và kết quả cũ thì luôn mở được */
function khoaMan(m) {
  if (!THU_PHI || !S.nguoi || S.nguoi.gv || !S.hoSo) return null;
  const L = S.lt, x = m.ten === "bai" ? mucGoi("bai", m.id) : m.ten === "lam" && L ? L.id ? mucGoi("bai", L.id) : L.ve && L.ve.ten === "chuong" ? mucGoi("chuong", L.ve.ch, L.ve.khoi) : null
    : m.ten === "chuong" ? mucGoi("chuong", m.ch, m.khoi) : m.ten === "de" ? mucGoi("de", m.id) : m.ten === "hsgcd" ? mucGoi("hsgcd", m.id) : m.ten === "hsgbt" ? mucGoi("hsgcd", m.cd) : m.ten === "hsgde" ? mucGoi("hsgde", m.id) : null;
  return x && !x.thu && !coGoi(x.g) ? x : null;
}
/* Gắn ổ khóa, nhãn Học thử vào các danh sách vừa vẽ */
const O_KHOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function ganKhoa() {
  if (!THU_PHI || !S.nguoi || S.nguoi.gv || !S.hoSo) return;
  const L = { bai: "bai", moDe: "de", moPhan: "de", moChuong: "chuong", hsgCD: "hsgcd", hsgDe: "hsgde" };
  document.querySelectorAll("#app button.bai[data-a]").forEach(n => {
    const l = L[n.dataset.a], m = l && mucGoi(l, n.dataset.v.split("|")[0], S.khoi); if (!m || coGoi(m.g)) return;
    const giua = n.querySelector(".giua"); if (!giua) return;
    if (m.thu) return giua.insertAdjacentHTML("beforeend", `<span class="hoc-thu">${m.giao ? "Thầy giao, được mở" : "Học thử miễn phí"}</span>`);
    n.classList.add("bi-khoa"); const v = n.querySelector(".vong"); if (v) v.remove();
    const c = n.lastChild; if (c !== giua && c.textContent.trim() === "›") c.remove();
    n.insertAdjacentHTML("beforeend", `<span class="o-khoa" role="img" aria-label="Chưa mở">${O_KHOA}</span>`);
  });
}

/* ---------- Học sinh ---------- */
function trongGoi(g) {
  const bai = k => GOC.filter(b => b.khoi === k && !hkDe(b)).length, cu = window.DE_CU || [];
  if (g === "tb") return ["Cả Toán 10, 11, 12 và ôn thi HSA, TSA, THPT"];
  const o = GOI[g]; if (laOT(o.khoi)) { const k = KY[kyKhoi(o.khoi)]; return [`${bai(o.khoi)} chuyên đề, ${k.so} đề có bấm giờ${k.moi1 ? " đủ ba phần" : ""}`]; }
  const l = o.khoi.slice(-2); return [`${bai(o.khoi)} bài học, ôn từng chương, ${Object.keys(window.DE_HK || {}).filter(i => i.slice(2, 4) === l && !cu.includes(i)).length} đề giữa kì, cuối kì`, `Ôn HSG: ${HSG.cd.filter(c => c.k === +l).length} chuyên đề, ${HSG.de.filter(d => d.k === +l).length} đề`];
}
const thuGoi = g => laOT(GOI[g].khoi) ? "bài đầu mỗi phần và đề số 1" : "bài đầu mỗi chương, đề giữa kì số 1, chuyên đề HSG đầu tiên";
/* Dải báo ở trang đầu, theo khối đang xem */
function veBangGoi() {
  if (!THU_PHI || S.nguoi.gv || !S.hoSo) return "";
  const g = goiKhoi(S.khoi), h = Math.max(hanGoi(g), hanGoi("tb")); if (!g) return "";
  if (S.don) return `<button class="the dai-goi" data-a="xemGoi"><span><b>Đang chờ thầy mở gói ${thoat(tenGoi(S.don.goi))}</b><small>Thầy kiểm tra tiền về rồi mở. Trong lúc chờ, em học phần miễn phí.</small></span>›</button>`;
  if (coGoi(g)) { const n = conNgay(h); return n <= 15 ? `<button class="the dai-goi" data-a="xemGoi" data-v="${hanGoi("tb") >= hanGoi(g) ? "tb" : g}"><span><b>Gói ${GOI[hanGoi("tb") >= hanGoi(g) ? "tb" : g].ten} còn ${n} ngày</b><small>Bấm để gia hạn thêm 1 năm.</small></span>›</button>` : ""; }
  return `<button class="the dai-goi" data-a="xemGoi" data-v="${g}"><span><b>${h ? `Gói ${GOI[g].ten} đã hết hạn` : `Em đang học thử ${GOI[g].ten}`}</b><small>${h ? "Kết quả học của em vẫn giữ nguyên. " : ""}Miễn phí: ${thuGoi(g)}. Mở hết: ${tien(GOI[g].gia)} một năm.</small></span><i>Mở hết</i></button>`;
}
const MAN_GOI = {
  goi() {
    const chon = S.chonGoi || (S.chonGoi = []), tong = chon.reduce((s, g) => s + GOI[g].gia, 0), re = !chon.includes("tb") && tong >= GOI.tb.gia * .95;
    const dong = g => { const c = chon.includes(g), h = hanGoi(g); return `<button class="o-goi ${g === "tb" ? "tron" : ""}" data-a="chonGoi" data-v="${g}" role="checkbox" aria-checked="${c}"><i aria-hidden="true">${c ? "✓" : ""}</i><span><b>${GOI[g].ten}</b><small>${trongGoi(g).join("<br>")}</small>${h ? `<small class="${conGoi(g) ? "dung" : "sai"}">${conGoi(g) ? "Đang mở đến" : "Hết hạn từ"} ${ngayVN(h)}</small>` : ""}</span><strong>${tien(GOI[g].gia)}</strong></button>`; };
    return khung(`${lui("Trang chính")}<h1>Các gói học</h1><p>Mua gói nào học gói đó, dùng 1 năm.</p>`,
      (S.don ? veDonEm() : `<h2 class="muc">Theo lớp</h2>${["t10", "t11", "t12"].map(dong).join("")}<h2 class="muc">Theo kì thi</h2>${["hsa", "tsa", "thpt"].map(dong).join("")}<h2 class="muc">Học hết mọi phần</h2>${dong("tb")}
${re ? `<div class="luuy">Các gói em chọn hết ${tien(tong)}. ${tong < GOI.tb.gia ? `Thêm ${tien(GOI.tb.gia - tong)} là có Trọn bộ, học được tất cả.` : `Mua Trọn bộ chỉ ${tien(GOI.tb.gia)}.`} <button class="nut phu rong" style="margin-top:10px" data-a="chonGoi" data-v="tb">Đổi sang Trọn bộ</button></div>` : ""}
<div class="tong-goi"><span>${chon.length ? `<small>${tenGoi(chon)}</small><b>${tien(tong)}</b>` : "<small>Em chọn gói cần học</small>"}</span><button class="nut" data-a="traGoi" ${chon.length ? "" : "disabled"}>Tiếp tục</button></div>`), !!S.don);
  },
  tragoi() {
    const chon = S.chonGoi || []; if (S.don || !chon.length) return MAN_GOI.goi(); const so = chon.reduce((s, g) => s + GOI[g].gia, 0);
    return khung(`${lui("Các gói học")}<h1>Đóng học phí</h1><p>${tenGoi(chon)}, dùng 1 năm</p>`,
      `<div class="luuy"><b>Đây là bản thử</b><br>${TK ? "Tài khoản là thật. Quét để xem app ngân hàng điền sẵn, đừng bấm chuyển tiền." : "Số tài khoản bên dưới là mẫu. Không chuyển tiền."}</div>
<div class="the"><h3>1. Chuyển khoản cho thầy</h3>${TK ? `<img class="ma-qr" src="${anhQR(so, maCK())}" alt="Mã QR chuyển ${tien(so)} cho ${thoat(TK.ten)}, nội dung ${maCK()}" width="240" height="240"><p class="mo" style="text-align:center">Mở app ngân hàng, quét mã là có sẵn số tiền và nội dung.</p>` : ""}<dl class="ck"><dt>Ngân hàng</dt><dd>${TK ? thoat(TK.nganHang) : "(tên ngân hàng của thầy)"}</dd>${TK ? `<dt>Chủ tài khoản</dt><dd>${thoat(TK.ten)}</dd>` : ""}<dt>Số tài khoản</dt><dd><b>${TK ? thoat(TK.so) : "0000 0000 0000"}</b></dd><dt>Số tiền</dt><dd><b>${tien(so)}</b></dd><dt>Nội dung</dt><dd><b>${maCK()}</b></dd></dl><p class="mo">Ghi đúng nội dung để thầy biết tiền của em nào. Chuyển bằng chính điện thoại này thì chụp màn hình rồi chọn ảnh trong app ngân hàng, hoặc chép hai mục dưới đây.</p><div class="hang">${TK ? `<button class="nut phu" data-a="chepSTK">Chép số tài khoản</button>` : ""}<button class="nut phu" data-a="chepCK">Chép nội dung</button></div></div>
<div class="the"><h3>2. Báo cho thầy</h3><p style="margin-top:6px">Thầy thấy tiền về thì mở gói. Em nhờ bố mẹ chuyển cũng được.</p><button class="nut rong" data-a="guiDon">Em đã chuyển khoản</button></div>`, false);
  },
  canmua(x) {
    const g = GOI[x.g], co = hanGoi(x.g), ds = GOC.filter(b => b.khoi === g.khoi && laBaiThu(b.id) && !(S.td.bai[b.id] || {}).lan).slice(0, 3);
    return khung(`${lui("Quay lại")}<h1>${thoat(x.ten)}</h1><p class="nho">Thuộc gói ${g.ten}</p>`,
      `<section class="the can-mua"><span class="o-khoa" aria-hidden="true">${O_KHOA}</span><h2>${co ? `Gói ${g.ten} đã hết hạn` : `Phần này nằm trong gói ${g.ten}`}</h2><ul>${trongGoi(x.g).map(t => `<li>${t}</li>`).join("")}</ul>${co ? "<p>Kết quả học của em vẫn giữ nguyên.</p>" : ""}${S.don ? `<p><b>Em đã báo chuyển khoản gói ${tenGoi(S.don.goi)}. Đang chờ thầy mở.</b></p>` : `<button class="nut rong" data-a="xemGoi" data-v="${x.g}">${co ? "Gia hạn" : "Mở gói"} ${g.ten}: ${tien(g.gia)} một năm</button>`}<button class="nut phu rong" style="margin-top:10px" data-a="xemGoi">Xem tất cả các gói</button></section>` +
      (ds.length ? `<h2 class="muc">Em học thử miễn phí</h2>${ds.map(b => `<button class="bai" data-a="bai" data-v="${thoat(b.id)}"><span class="giua"><b>${thoat(b.ten)}</b><span class="mo">${b.cau.length} câu luyện</span></span>›</button>`).join("")}` : ""));
  }
};
/* Tài khoản nhận học phí đọc từ cài đặt taiKhoan: { nganHang, bin, so, ten }. Không ghi số tài khoản trong mã nguồn vì kho này công khai */
const TK = CH.taiKhoan || null;
const crcQR = s => { let c = 0xffff; for (const k of s) { c ^= k.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? c << 1 ^ 0x1021 : c << 1) & 0xffff; } return c.toString(16).toUpperCase().padStart(4, "0"); };
/* Chuỗi VietQR theo chuẩn Napas: quét là app ngân hàng điền sẵn tài khoản, số tiền, nội dung */
function chuoiQR(soTien, nd) {
  const o = (m, v) => m + String(v.length).padStart(2, "0") + v;
  const s = o("00", "01") + o("01", "12") + o("38", o("00", "A000000727") + o("01", o("00", TK.bin) + o("01", TK.so)) + o("02", "QRIBFTTA")) + o("53", "704") + o("54", String(soTien)) + o("58", "VN") + o("62", o("08", nd)) + "6304";
  return s + crcQR(s);
}
const anhQR = (soTien, nd) => { const q = qrcode(0, "M"); q.addData(chuoiQR(soTien, nd)); q.make(); return q.createDataURL(8, 32); };
const maCK = () => "TOAN " + String([...S.nguoi.email].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9000, 7) + 1000);
const veDonEm = () => `<div class="the"><h3>Đang chờ thầy mở gói</h3><dl class="ck"><dt>Gói</dt><dd>${thoat(tenGoi(S.don.goi))}</dd><dt>Số tiền</dt><dd>${tien(S.don.tien)}</dd><dt>Nội dung</dt><dd>${thoat(S.don.ma)}</dd><dt>Em báo lúc</dt><dd>${new Date(S.don.t).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric" })}</dd></dl><button class="nut phu" data-a="boDon">Em báo nhầm, hủy</button></div>`;
const veGoiTK = () => !THU_PHI || S.nguoi.gv ? "" : `<section class="the" style="margin-top:18px"><h3>Gói học của em</h3>${Object.keys(GOI).filter(hanGoi).map(g => `<p style="margin:8px 0 0"><b>${GOI[g].ten}</b><br><span class="${conGoi(g) ? "mo" : "sai"}">${conGoi(g) ? "Mở đến" : "Hết hạn từ"} ${ngayVN(hanGoi(g))}</span></p>`).join("") || '<p class="mo" style="margin-top:6px">Em đang học phần miễn phí.</p>'}<button class="nut phu rong" style="margin-top:12px" data-a="xemGoi">Xem các gói học</button></section>`;
/* Một lần báo chuyển khoản: { id, uid, ten, lop, goi, tien, ma, t, x }. x có khi thầy đã xử lí: { t, kq: "mo" hoặc "chua" } */
const donCho = () => (S.dsDon || []).filter(d => !d.x);
async function taiDon(u) {
  S.don = null; S.donXong = null; S.dsDon = null; S.chonGoi = []; anTin(); if (!THU_PHI || !u) return;
  const ds = await Kho.dsDon(); if (u.gv) { S.dsDon = ds; setTimeout(hienTin); return; }
  nhanDonEm(ds, u);
}
function nhanDonEm(ds, u) { const em = ds.filter(d => d.uid === u.uid); S.don = em.find(d => !d.x) || null; S.donXong = em.filter(d => d.x && d.x.t > nho.doc("xemhp." + u.uid, 0)).sort((a, b) => b.x.t - a.x.t)[0] || null; }
const veTinEm = () => { const d = THU_PHI && !S.nguoi.gv && S.donXong; return !d ? "" : `<div class="luuy"><b>${d.x.kq === "mo" ? `Thầy đã mở gói ${thoat(tenGoi(d.goi))}` : "Thầy chưa thấy tiền chuyển khoản của em"}</b><p style="margin:4px 0 12px">${d.x.kq === "mo" ? "Em vào học được rồi, dùng 1 năm." : `Số tiền ${tien(d.tien)}, nội dung ${thoat(d.ma)}. Em xem lại đã chuyển chưa rồi báo lại, hoặc nhắn thầy.`}</p><button class="nut phu" data-a="daXemHP">Đã hiểu</button></div>`; };

/* ---------- Thầy ---------- */
const gioHP = t => new Date(t).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric" });
const veDonGV = () => { const ds = THU_PHI ? donCho() : []; return !ds.length ? "" : `<section class="the" style="margin-bottom:18px"><h3>Báo đã chuyển tiền (${ds.length})</h3><p class="mo">App chỉ biết em đã bấm báo. Thầy so số tiền và nội dung với tin nhắn ngân hàng rồi hãy mở.</p>${ds.slice().sort((a, b) => b.t - a.t).map(d => `<div class="don"><b>${thoat(d.ten)}</b><span class="mo">Lớp ${thoat(d.lop)}, báo lúc ${gioHP(d.t)}</span><span>${thoat(tenGoi(d.goi))}: <b>${tien(d.tien)}</b></span><span>Nội dung: <b>${thoat(d.ma)}</b></span><div class="hang"><button class="nut" data-a="nhanTien" data-v="${thoat(d.id)}">Đã nhận tiền, mở gói</button><button class="nut phu" data-a="chuaTien" data-v="${thoat(d.id)}">Chưa nhận được</button></div></div>`).join("")}</section>`; };
/* Thẻ ở trang đầu của thầy */
const veHPGV = () => { if (!THU_PHI || !S.nguoi.gv) return ""; const ds = donCho().sort((a, b) => b.t - a.t), d = ds[0]; return `<button class="the dai-goi" style="margin-top:0" data-a="moHP"><span><b>${d ? `${ds.length} em báo đã chuyển tiền` : "Học phí"}</b><small>${d ? `Mới nhất: ${thoat(d.ten)}, ${thoat(tenGoi(d.goi))}, ${tien(d.tien)}.` : "Chưa có em nào đang chờ mở gói."}</small></span>${d ? "<i>Xem</i>" : "›"}</button>`; };
MAN_GOI.hocphi = () => {
  const xong = (S.dsDon || []).filter(d => d.x).sort((a, b) => b.x.t - a.x.t), n = new Date(), thang = xong.filter(d => { const t = new Date(d.x.t); return d.x.kq === "mo" && t.getMonth() === n.getMonth() && t.getFullYear() === n.getFullYear(); });
  return khung(`${lui("Trang chính")}<h1>Học phí</h1><p>Tháng ${n.getMonth() + 1}: đã mở ${thang.length} lượt, ${tien(thang.reduce((s, d) => s + d.tien, 0))}.</p>`,
    (veDonGV() || '<div class="the"><h3>Không có em nào đang chờ</h3><p class="mo" style="margin-top:6px">Khi có em báo đã chuyển tiền, tin hiện ngay trên app của thầy.</p></div>') +
    (xong.length ? `<h2 class="muc">Đã xử lí</h2>${xong.slice(0, 50).map(d => `<div class="dong"><div><b>${thoat(d.ten)}</b><br><span class="mo">${thoat(tenGoi(d.goi))}, ${gioHP(d.x.t)}</span></div><span class="${d.x.kq === "mo" ? "dung" : "sai"}">${d.x.kq === "mo" ? tien(d.tien) : "Chưa có tiền"}</span></div>`).join("")}` : ""));
};
/* Tin nổi ở đầu màn hình: hiện khi có em mới báo, ở lại cho đến khi thầy bấm */
const anTin = () => { const o = document.getElementById("tin-hp"); if (o) o.remove(); };
function hienTin() {
  anTin(); if (!S.nguoi || !S.nguoi.gv || S.man.ten === "hocphi") return;
  const moi = donCho().filter(d => d.t > nho.doc("xemhp.gv", 0)).sort((a, b) => b.t - a.t), d = moi[0]; if (!d) return;
  const o = document.createElement("div"); o.id = "tin-hp"; o.setAttribute("role", "status");
  o.innerHTML = `<b>${thoat(d.ten)} báo đã chuyển ${tien(d.tien)}</b><span>Gói ${thoat(tenGoi(d.goi))}, nội dung ${thoat(d.ma)}${moi.length > 1 ? `. Còn ${moi.length - 1} tin khác` : ""}</span><div class="hang"><button class="nut" data-a="moHP">Xem và mở gói</button><button class="nut phu" data-a="boTin">Để sau</button></div>`;
  document.body.append(o);
}
const daXemTin = () => { nho.ghi("xemhp.gv", Math.max(0, ...donCho().map(d => d.t))); anTin(); };
/* Đang mở app thì cứ 15 giây hỏi lại một lần, không vẽ lại khi đang gõ dở */
async function hoiTin() {
  const u = S.nguoi; if (!THU_PHI || !u || document.hidden || !u.gv && !S.don) return;
  const ds = await Kho.dsDon(), ve1 = () => { if (!$("#phu").innerHTML && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) { const y = scrollY; ve(); scrollTo(0, y); } }; if (S.nguoi !== u) return;
  if (u.gv) { const ma = x => (x || []).map(d => d.id + !!d.x).join(); if (ma(ds) === ma(S.dsDon)) return; S.dsDon = ds; if (["hoc", "lop", "hocphi"].includes(S.man.ten)) ve1(); hienTin(); }
  else { nhanDonEm(ds, u); if (!S.don) { S.hoSo = await Kho.hoSo() || S.hoSo; if (["hoc", "goi", "bai"].includes(S.man.ten)) ve1(); if (S.donXong && S.donXong.x.kq === "mo") bao(`Thầy đã mở gói ${tenGoi(S.donXong.goi)}.`); } }
}
if (THU_PHI) { setInterval(() => hoiTin().catch(() => { }), 15000); addEventListener("visibilitychange", () => hoiTin().catch(() => { })); }
const chuGoiHS = x => { const g = x.goi || {}, ds = Object.keys(GOI).filter(k => g[k]); return ds.length ? ds.map(k => `<span class="${g[k] > Date.now() ? "dung" : "sai"}">${GOI[k].ten} ${g[k] > Date.now() ? "đến" : "hết hạn"} ${ngayVN(g[k])}</span>`).join(", ") + ". " : "Đang học thử. "; };
function hopGoi(uid) {
  const h = S.hs.find(x => x.uid === uid), g = h.goi || {};
  $("#phu").innerHTML = `<div class="nenmo"><div class="tam" role="dialog" aria-modal="true" aria-label="Gói học"><div class="dau"><h3>${thoat(h.ten)}</h3><button data-a="dong">Đóng</button></div><p class="mo">Bấm Mở để cho em học 1 năm kể từ hôm nay. Gói còn hạn thì cộng thêm 1 năm.</p><div style="overflow-y:auto">${Object.keys(GOI).map(k => { const con = g[k] > Date.now(); return `<div class="dong"><div><b>${GOI[k].ten}</b><br><span class="${g[k] && !con ? "sai" : "mo"}">${!g[k] ? "Chưa mua" : (con ? "Mở đến " : "Hết hạn từ ") + ngayVN(g[k])}</span></div>${con ? `<button data-a="tatGoi" data-v="${thoat(uid)}|${k}" style="color:var(--do)">Tắt</button>` : ""}<button data-a="batGoi" data-v="${thoat(uid)}|${k}">${con ? "Thêm 1 năm" : "Mở"}</button></div>`; }).join("")}</div></div></div>`;
}
const LAM_GOI = {
  xemGoi(v) { S.chonGoi = v ? [v] : S.chonGoi || []; di("goi"); },
  chonGoi(v) { const c = S.chonGoi || []; S.chonGoi = c.includes(v) ? c.filter(x => x !== v) : v === "tb" ? ["tb"] : [...c.filter(x => x !== "tb"), v]; const y = scrollY; ve(); scrollTo(0, y); },
  traGoi: () => di("tragoi"),
  chepSTK: () => chep(TK.so, "Đã chép số tài khoản."),
  chepCK: () => chep(maCK(), "Đã chép nội dung chuyển khoản."),
  async guiDon() { const goi = [...S.chonGoi], h = S.hoSo; S.don = { id: "d" + Date.now(), uid: S.nguoi.uid, ten: h.ten, lop: h.lop, goi, tien: goi.reduce((s, g) => s + GOI[g].gia, 0), ma: maCK(), t: Date.now() }; await Kho.ghiDon(S.don); S.chonGoi = []; di("goi", {}, true); bao("Đã báo thầy. Thầy mở gói thì em học được ngay."); },
  boDon: () => xacNhan("Hủy báo chuyển khoản này?", "Hủy báo", async () => { await Kho.xoaDon(S.don.id); S.don = null; ve(); }),
  async nhanTien(v) { const d = S.dsDon.find(x => x.id === v); for (const g of d.goi) await Kho.datGoi(d.uid, g, 1); await Kho.xongDon(v, "mo"); S.dsDon = await Kho.dsDon(); hienTin(); if (S.man.ma) taiHS(S.man.ma); else ve(); bao(`Đã mở gói ${tenGoi(d.goi)} cho ${d.ten}, dùng đến ${ngayVN(themNam(0))}.`); },
  chuaTien(v) { const d = S.dsDon.find(x => x.id === v); xacNhan(`Chưa thấy tiền của ${d.ten}? App sẽ nhắn em đó kiểm tra lại. Em đó báo lại được.`, "Nhắn em kiểm tra", async () => { await Kho.xongDon(v, "chua"); S.dsDon = await Kho.dsDon(); ve(); hienTin(); }); },
  moHP() { daXemTin(); S.man.ma = null; di("hocphi"); }, boTin: () => daXemTin(),
  daXemHP() { nho.ghi("xemhp." + S.nguoi.uid, Date.now()); S.donXong = null; ve(); },
  goiHS: v => hopGoi(v),
  async batGoi(v) { const [u, g] = v.split("|"), h = S.hs.find(x => x.uid === u); h.goi = await Kho.datGoi(u, g, 1); ve(); hopGoi(u); bao(`Đã mở ${GOI[g].ten} cho ${h.ten}.`); },
  async tatGoi(v) { const [u, g] = v.split("|"), h = S.hs.find(x => x.uid === u); h.goi = await Kho.datGoi(u, g, 0); ve(); hopGoi(u); bao(`Đã tắt ${GOI[g].ten} của ${h.ten}.`); }
};

/* ---------- Kho của bản dùng thử ---------- */
if (THU_PHI) {
  const mauGoi = () => ({ m0: { t11: themNam(0), hsa: themNam(0) }, m1: { t11: Date.now() - 3 * 864e5 }, m2: {}, m3: { tb: themNam(0) } }), hsCu = KhoThu.hocSinh;
  Object.assign(KhoThu, {
    async dsDon() { return nho.doc("thu.don", [{ id: "dm1", uid: "m2", ten: "Học sinh mẫu 3", lop: "TOAN11A1", goi: ["t11"], tien: GOI.t11.gia, ma: "TOAN 2718", t: Date.now() - 36e5 }]); },
    async ghiDon(d) { nho.ghi("thu.don", [...(await this.dsDon()).filter(x => x.uid !== d.uid || x.x), d]); },
    async xoaDon(id) { nho.ghi("thu.don", (await this.dsDon()).filter(x => x.id !== id)); },
    async xongDon(id, kq) { nho.ghi("thu.don", (await this.dsDon()).map(x => x.id === id ? { ...x, x: { t: Date.now(), kq } } : x)); },
    /* nam = 1: thêm một năm, 0: tắt. Trả về các gói hiện có của em đó */
    async datGoi(uid, g, nam) {
      const ca = nho.doc("thu.goi", mauGoi()), h = nho.doc("thu.hoso", {}), cua = { ...(uid === "hs" ? h.goi : ca[uid]) };
      if (nam) cua[g] = themNam(cua[g]); else delete cua[g];
      if (uid === "hs") { nho.ghi("thu.hoso", { ...h, goi: cua }); nho.xoa("hn.hs." + GOI[g].khoi); } else { ca[uid] = cua; nho.ghi("thu.goi", ca); }
      return cua;
    },
    async hocSinh(ma) {
      const ds = await hsCu.call(this, ma), ca = nho.doc("thu.goi", mauGoi()), h = nho.doc("thu.hoso", null), t = nho.doc("thu.tiendo", null) || {}, b = Object.values(t.bai || {});
      ds.forEach(x => { x.goi = ca[x.uid] || {}; x.han = 0; });
      if (h && h.lop === ma) ds.push({ uid: "hs", ten: h.ten, email: "hocsinh@vidu", khoa: false, han: 0, goi: h.goi || {}, bai: t.bai || {}, soBai: b.filter(k => k.lam).length, lam: b.reduce((s, k) => s + (k.lam || 0), 0), dung: b.reduce((s, k) => s + (k.dung || 0), 0), cuoi: t.cap || 0, sai: t.sai || [], ngay: t.ngay || [], de: Object.entries(t.de || {}).map(([id, d]) => ({ id, ...d })) });
      return ds;
    }
  });
}
