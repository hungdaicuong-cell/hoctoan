/* Thông báo app có địa chỉ mới. Chỉ hiện ở địa chỉ cũ trên GitHub, ở địa chỉ mới thì không hiện gì.
   Hai địa chỉ dùng chung Firebase nên kết quả đã lưu lên thì sang đủ. Chỉ nằm trên máy, không sang được:
   đề và bài đang làm dở, ảnh bài làm Ôn HSG. Vì vậy trang này nhắc nộp bài dở và kiểm tra đã lưu đủ trước khi chuyển. */
"use strict";
const NHA_CU = "hungdaicuong-cell.github.io", NHA_MOI = "https://toanthayhungcma.com/", TEN_NHA_MOI = "toanthayhungcma.com";
const oNhaCu = () => location.hostname === NHA_CU;
const veCNBao = () => oNhaCu() ? `<button class="luuy tl" data-a="moCN"><b>App đã có địa chỉ mới</b><br>Bấm vào đây để chuyển. Kết quả học của em vẫn giữ nguyên.</button>` : "";
/* Trang đăng nhập: chưa vào tài khoản thì sang thẳng địa chỉ mới */
const veCNVao = () => oNhaCu() ? `<div class="luuy"><b>App đã có địa chỉ mới</b><br>Em mở <a class="cn-link" href="${NHA_MOI}">${TEN_NHA_MOI}</a> rồi đăng nhập đúng Gmail cũ, kết quả vẫn giữ nguyên.</div>` : "";

/* Đề đang làm dở: phải nộp ở app cũ, nếu không sẽ mất */
function deDoCN() {
  const o = [], L = luotDo(), t = S.thi && metaDe(S.thi.de), h = thiHSG(), k = dangKS();
  const tenDe = m => m.ot ? `Đề ${KY[m.ot].ten} số ${soDe(m.id)}${coDu(m.id) ? ", " + tenPhan(m.id) : ""}` : m.ten;
  if (t) o.push([tenDe(t), "thiTiep"]);
  if (L && metaDe(L.de) && !(t && idLuot(L).includes(S.thi.de))) o.push([`Đề ${KY[metaDe(L.de).ot].ten} số ${soDe(L.de)}, thi cả ba phần`, "luotTiep"]);
  if (h) o.push([`Đề học sinh giỏi Toán ${deHSG(h.id).k}, ${deHSG(h.id).ten}`, "hsgTiep"]);
  if (k && k.ids && k.tl && k.tl.length) o.push(["Bài kiểm tra trình độ", "ksTiep"]);
  return o;
}
/* Bài luyện đang dở: câu đã trả lời được tính rồi, chỉ mất chỗ đang làm */
function baiDoCN() {
  const o = hienBai().map(b => [b, baiDo(b.id)]).filter(x => x[1]).map(([b, d]) => [b.ten, d.kq.length, b.cau.length, "b|" + b.id]), co = new Set();
  for (const b of hienBai()) { const v = b.khoi + "|" + b.chuong; if (co.has(v)) continue; co.add(v); const d = lopDo(b.khoi, b.chuong); if (d && d.kq.length) o.push(["Ôn chương: " + b.chuong, d.kq.length, d.ids.length, "c|" + v]); }
  return o;
}
/* Lưu hết lên máy chủ rồi mới báo đã xong. cap là lần sửa cuối của bản đã kiểm, kết quả đổi thì kiểm lại */
const CN = { tt: "", cap: null, uid: "", anh: 0 };
async function kiemCN() {
  const u = S.nguoi; Object.assign(CN, { tt: "dang", uid: u.uid }); let ok = false;
  if (henLuu) { clearTimeout(henLuu); henLuu = null; }
  try { const ks = await AnhHSG.lam("readonly", s => s.getAllKeys()); CN.anh = (ks || []).filter(k => String(k).startsWith(u.uid + "|")).length; } catch (e) { }
  if (!u.gv) try { ok = await luuXa(); } catch (e) { console.warn(e); }
  if (S.nguoi !== u) { CN.tt = ""; return; }
  Object.assign(CN, { tt: ok ? "xong" : "loi", cap: S.td.cap }); if (S.man.ten === "chuyennha" && !$("#phu").innerHTML) { const y = scrollY; ve(); scrollTo(0, y); }
}
const MAN_CN = {
  chuyennha() {
    if (CN.tt !== "dang" && (!CN.tt || CN.uid !== S.nguoi.uid || CN.cap !== S.td.cap)) kiemCN();
    const de = deDoCN(), bai = baiDoCN(), gv = S.nguoi.gv, san = gv || !de.length && CN.tt === "xong";
    const dong = (ten, mo, a, v = "") => `<button class="bai" data-a="${a}" data-v="${thoat(v)}"><span class="giua"><b>${thoat(ten)}</b><span class="mo">${mo}</span></span>›</button>`;
    const luu = gv ? "Trên máy học sinh, chỗ này báo kết quả đã lưu đủ hay chưa." : CN.tt === "xong" ? `<b class="dung">Đã lưu đủ.</b> Kết quả, điểm thi đua và lớp của em sẽ có ở địa chỉ mới.` : CN.tt === "loi" ? `<b class="sai">Chưa lưu được.</b> Em kiểm tra mạng rồi bấm thử lại.` : "Đang lưu kết quả của em…";
    return khung(`${lui("Quay lại")}<h1>Chuyển sang địa chỉ mới</h1><p>Làm lần lượt 4 bước, kết quả học của em vẫn giữ nguyên.</p>`,
      `<section class="the cn"><h2>1. Nộp đề đang làm dở</h2>${de.length ? `<p>Đề dở chỉ nằm trên máy này, không sang địa chỉ mới được. Em làm nốt và nộp trước nhé.</p>${de.map(([t, a]) => dong(t, "Bấm để làm tiếp", a)).join("")}` : `<p><b class="dung">Không có đề nào đang dở.</b></p>`}${bai.length ? `<details><summary>${bai.length} bài luyện chưa xong</summary><p class="mo">Các câu em đã trả lời vẫn được tính. Sang địa chỉ mới thì bài này bắt đầu lại từ câu 1.</p>${bai.slice(0, 8).map(([t, n, m, v]) => dong(t, `Đã làm ${n}/${m} câu`, "cnBai", v)).join("")}${bai.length > 8 ? `<p class="mo" style="margin-top:8px">Và ${bai.length - 8} bài khác.</p>` : ""}</details>` : ""}${CN.anh ? `<p class="mo" style="margin-top:10px">Ảnh bài làm Ôn HSG cũng chỉ nằm trên máy này. Em muốn giữ ảnh nào thì mở ra, chụp màn hình lại.</p>` : ""}</section>
<section class="the cn"><h2>2. Lưu kết quả</h2><p role="status">${luu}</p>${CN.tt === "loi" && !gv ? `<button class="nut phu rong" data-a="cnLai">Thử lại</button>` : ""}<p class="mo">Em học trên nhiều máy thì mở app cũ một lần trên từng máy, khi có mạng.</p></section>
<section class="the cn"><h2>3. Mở địa chỉ mới</h2><p>Đăng nhập đúng Gmail này:<br><b class="cn-mail">${thoat(S.nguoi.email)}</b></p>${san ? `<a class="nut rong" href="${NHA_MOI}" target="_blank" rel="noopener">Mở ${TEN_NHA_MOI}</a>` : `<button class="nut rong phu" data-a="cnMo">Mở ${TEN_NHA_MOI}</button>`}<button class="nut phu rong" style="margin-top:10px" data-a="cnChep">Chép địa chỉ mới</button></section>
<section class="the cn"><h2>4. Thêm vào màn hình chính</h2><p>Ở địa chỉ mới, em xem đã đủ kết quả chưa rồi làm tiếp:</p><ul><li><b>Android:</b> mở bằng Chrome, bấm ⋮, chọn Thêm vào màn hình chính.</li><li><b>iPhone:</b> mở bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính.</li></ul><p class="mo">Không thấy mục đó thì em chép địa chỉ mới, mở Chrome hoặc Safari rồi dán vào.</p><p>Xong hết rồi mới xóa biểu tượng app cũ.</p></section>`);
  }
};
const LAM_CN = {
  moCN() { CN.tt = CN.tt === "dang" ? "dang" : ""; di("chuyennha"); },
  cnLai() { if (CN.tt !== "dang") kiemCN(); ve(); },
  cnBai(v) { const [l, a, ...b] = v.split("|"); if (l === "b") return di("bai", { id: a }); S.khoi = a; LAM.moChuong(b.join("|")); },
  cnMo() { xacNhan(deDoCN().length ? "Em còn đề đang làm dở. Sang địa chỉ mới sẽ không có đề đó. Vẫn mở?" : "Kết quả trên máy này chưa lưu xong. Em nên đợi báo Đã lưu đủ. Vẫn mở?", "Vẫn mở", () => { window.open(NHA_MOI, "_blank", "noopener"); }); },
  cnChep: () => chep(NHA_MOI, "Đã chép. Mở Chrome hoặc Safari rồi dán vào.")
};
