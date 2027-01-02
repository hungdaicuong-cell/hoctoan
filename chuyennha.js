/* App có địa chỉ mới. Ở địa chỉ cũ (GitHub) chỉ hiện một dòng, học sinh bấm một lần là sang, app tự lo phần còn lại:
   1. Lưu hết kết quả lên Firebase (hai địa chỉ dùng chung nên kết quả tự có ở địa chỉ mới).
   2. Đề, bài đang làm dở chỉ nằm trên máy, nên gói lại đặt sau dấu # của link. Phần sau dấu # không gửi lên máy chủ nào.
   3. Địa chỉ mới cất gói đó, em đăng nhập đúng tài khoản thì mở ra, không ghi đè thứ đã có.
   Không mang được: ảnh bài làm Ôn HSG (quá nặng). Đang trong giờ làm đề HSG thì chưa hiện dòng này. */
"use strict";
const NHA_CU = "hungdaicuong-cell.github.io", NHA_MOI = "https://toanthayhungcma.com/";
const oNhaCu = () => location.hostname === NHA_CU;
const CHU_CN = "Bấm vào đây để chuyển sang địa chỉ mới";
const CN = { ban: false };
const veCNBao = () => { if (!oNhaCu()) return ""; const t = thiHSG(); return t && !hetHT(t) ? "" : `<button class="luuy tl" data-a="chuyenNha" ${CN.ban ? "disabled" : ""}><b>${CN.ban ? "Đang chuyển…" : CHU_CN}</b></button>`; };
const veCNVao = () => oNhaCu() ? `<a class="luuy cn-vao" href="${NHA_MOI}"><b>${CHU_CN}</b></a>` : "";

/* Các thứ được mang theo, xếp theo mức cần. Khóa trên máy là <loại>.<uid> hoặc <loại>.<uid>.<mã bài, tên chương> */
const LOAI_CN = ["thi", "luot", "hsgthi", "ks", "hn", "tdc", "kssau", "xemtl", "xemdx", "mon1", "mon1t", "p3", "dangbai", "dang", "on"], CN_DAI = 60000;
const maCN = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const giaiCN = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
/* Link ai cũng tự chế được, nên bỏ mọi ký tự có thể thành mã HTML trước khi cất */
const XAU = /[<>"'`&]/g, sachCN = x => typeof x === "string" ? x.replace(XAU, "") : Array.isArray(x) ? x.map(sachCN) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "__proto__").map(([k, v]) => [sachCN(k), sachCN(v)])) : x;
function goiCN(uid) {
  let ds = [], dai = 0; const o = {}; try { ds = Object.keys(localStorage); } catch (e) { }
  for (const l of LOAI_CN) for (const x of ds) {
    const dau = `hthung.${l}.${uid}`; if (x !== dau && !x.startsWith(dau + ".")) continue;
    const k = l + x.slice(dau.length), v = nho.doc(x.slice(7), null); if (v === null) continue;
    const n = new TextEncoder().encode(JSON.stringify([k, v])).length * 4 / 3; if (dai + n > CN_DAI) continue; dai += n; o[k] = v;
  }
  return maCN(JSON.stringify({ u: uid, o }));
}
/* Ở địa chỉ mới: cất gói vào máy rồi xóa khỏi thanh địa chỉ */
function catCN() {
  const m = oNhaCu() ? null : location.hash.match(/^#chuyen=([\w-]+)$/); if (!m) return false;
  try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) { }
  try { const g = JSON.parse(giaiCN(m[1])); if (g && typeof g.u === "string" && g.o && typeof g.o === "object") { nho.ghi("cn", { u: g.u, o: sachCN(g.o), t: Date.now() }); return true; } } catch (e) { console.warn(e); }
  return false;
}
/* Gọi lúc vừa đăng nhập, trước khi đọc đề, bài đang dở */
function nhanCN(u) {
  const g = u && nho.doc("cn", null); if (!g) return; if (Date.now() - g.t > 7 * 864e5) return nho.xoa("cn"); if (g.u !== u.uid) return;
  for (const [k, v] of Object.entries(g.o)) {
    const [l] = k.split("."); if (!LOAI_CN.includes(l)) continue;
    const kh = l + "." + u.uid + k.slice(l.length); if (nho.doc(kh, null) === null) nho.ghi(kh, v);
  }
  nho.xoa("cn");
}
/* Đăng nhập nhầm Gmail ở địa chỉ mới thì hiện trang đăng ký: nhắc chọn lại */
const veCNNham = () => { const g = nho.doc("cn", null); return g && g.u !== S.nguoi.uid ? `<div class="luuy"><b>Gmail này khác Gmail em dùng ở app cũ</b><p style="margin:4px 0 12px">Chọn lại đúng Gmail cũ thì kết quả của em có đủ.</p><button type="button" class="nut rong" data-a="ra">Chọn Gmail khác</button></div>` : ""; };
const LAM_CN = {
  async chuyenNha() {
    if (CN.ban) return; const u = S.nguoi, veLai = () => { if (S.man.ten === "hoc") { const y = scrollY; ve(); scrollTo(0, y); } };
    CN.ban = true; veLai(); let ok = u.gv, loi = null;
    if (henLuu) { clearTimeout(henLuu); henLuu = null; }
    if (!ok) try { ok = await luuXa(); } catch (e) { loi = e; }
    CN.ban = false; if (S.nguoi !== u) return; veLai();
    if (!ok) return bao(loi ? loiMang(loi) : "Mạng đang yếu. Em thử lại sau nhé.");
    location.href = NHA_MOI + "#chuyen=" + goiCN(u.uid);
  }
};
catCN(); addEventListener("hashchange", () => { if (catCN()) location.reload(); });
