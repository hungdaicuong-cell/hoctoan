/* Học sinh đề xuất tính năng, thầy đọc và trả lời.
   Đề xuất nằm trong kết quả học của chính em đó, ở bai.gb.dx = {mã: {k: loại, t: nội dung, l: lúc gửi, n: tên}}, nên chỉ em đó và thầy đọc được.
   Trả lời của thầy nằm ở cauhinh/dexuat = {q: {mã: {tt: trạng thái, t: lời nhắn, l: lúc trả lời}}}, không ghi tên học sinh. */
"use strict";
const LOAI_DX = { tn: "Tính năng mới", nd: "Bài học, đề thi", loi: "Chỗ bị lỗi, khó dùng", kh: "Ý khác" };
const TT_DX = { lam: "Sẽ làm", xong: "Đã có trong app", sau: "Để sau", doc: "Đã đọc" };
const DX = { ngay: 3, tong: 20, dai: 500 };
const dxEm = () => nhatDX(S.td, "", "").sort((a, b) => b.l - a.l);
const tlDX = m => (S.tldx || {})[m];
const dxMoi = () => { if (S.nguoi.gv) return 0; const x = nho.doc("xemdx." + S.nguoi.uid, 0); return dxEm().filter(d => tlDX(d.m) && tlDX(d.m).l > x).length; };
const dxCho = () => (S.dx || []).filter(d => !tlDX(d.m));
async function taiDX() { try { S.tldx = await Kho.traLoiDX(); } catch (e) { S.tldx = S.tldx || {}; } }

/* Ô ở các trang khác */
const veDXBao = () => dxMoi() ? `<button class="luuy tl" data-a="moDX"><b>Thầy đã trả lời đề xuất của em</b><br>Bấm để xem.</button>` : "";
const veDXMoi = () => S.nguoi.gv ? "" : `<button class="luuy tl" style="margin-top:26px" data-a="moDX"><b>Em muốn app có thêm gì?</b><br>Bấm để gửi đề xuất cho thầy.</button>`;
const veDXGV = () => { const n = dxCho().length; return S.dx && S.dx.length ? `<button class="luuy tl" data-a="moDX"><b>${n ? `${n} đề xuất mới cho app` : "Đề xuất của học sinh"}</b><br>${n ? "Bấm để đọc và trả lời." : "Bấm để xem lại các đề xuất đã trả lời."}</button>` : ""; };

const nhanDX = t => t ? `<b class="nhan ${t.tt === "lam" || t.tt === "xong" ? "co" : ""}">${TT_DX[t.tt] || TT_DX.doc}</b>` : `<b class="nhan">Chờ thầy đọc</b>`;
const MAN_DX = {
  dexuat() {
    if (S.nguoi.gv) return manDXGV();
    const ds = dxEm();
    return khung(`${lui("Quay lại")}<h1>Đề xuất cho app</h1><p>Em muốn app có thêm gì, hay chỗ nào khó dùng? Chỉ thầy đọc được.</p>`,
      `<form data-f="dexuat"><label class="o"><span>Em đề xuất về</span><select id="dx-k">${Object.entries(LOAI_DX).map(([k, t]) => `<option value="${k}" ${S.nhap.dxk === k ? "selected" : ""}>${t}</option>`).join("")}</select></label><label class="o"><span>Nội dung</span><textarea id="dx-t" required maxlength="${DX.dai}" placeholder="Ví dụ: em muốn có ô tìm bài theo tên">${thoat(S.nhap.dxt || "")}</textarea><small>Mỗi ngày gửi được ${DX.ngay} đề xuất. Em đừng ghi số điện thoại, địa chỉ hay chuyện riêng tư.</small></label><button class="nut rong">Gửi thầy</button></form>` +
      (ds.length ? `<h2 class="muc" style="margin-top:28px">Em đã gửi</h2>` + ds.map(d => { const t = tlDX(d.m); return `<section class="hoic dx"><div class="dx-dau">${nhanDX(t)}<span class="mo">${LOAI_DX[d.k]}, ${ngayVN(d.l)}</span></div><p>${thoat(d.t)}</p>${t && t.t ? `<div class="the tl"><h3>Thầy trả lời</h3><p>${thoat(t.t)}</p></div>` : ""}<button class="lk" data-a="xoaDX" data-v="${thoat(d.m)}">Xóa đề xuất này</button></section>`; }).join("") : ""));
  }
};
function manDXGV() {
  const dau = `${lui("Quay lại")}<h1>Đề xuất của học sinh</h1><p>Bấm một nút là em đó thấy trả lời. Lời nhắn không bắt buộc.</p>`;
  if (!S.dx) return khung(dau, '<p class="mo">Đang tải…</p>');
  const thu = Object.keys(TT_DX), cho = dxCho(), cu = S.dx.filter(d => tlDX(d.m)).sort((a, b) => thu.indexOf(tlDX(a.m).tt) - thu.indexOf(tlDX(b.m).tt) || tlDX(b.m).l - tlDX(a.m).l);
  const o = d => { const t = tlDX(d.m), mo = !t || S.suaDX === d.m; return `<section class="hoic dx"><div class="dx-dau">${t ? nhanDX(t) : ""}<span class="mo">${LOAI_DX[d.k]}, ${ngayVN(d.l)}</span></div><p>${thoat(d.t)}</p><p class="mo">${thoat(d.ten)}${d.lop ? ` (${thoat(d.lop)})` : ""}</p>${mo ? `<label class="o"><span>Lời nhắn cho em</span><textarea class="ngan" data-dx="${thoat(d.m)}" maxlength="300" placeholder="Không bắt buộc">${thoat((S.nhapDX || {})[d.m] ?? (t ? t.t : ""))}</textarea></label><div class="dx-nut">${thu.map(k => `<button class="nut phu" data-a="tlDX" data-v="${thoat(d.m + "|" + k)}" ${S.guiDX ? "disabled" : ""}>${k === "xong" ? "Đã có" : TT_DX[k]}</button>`).join("")}</div>` : `${t.t ? `<div class="the tl"><p>${thoat(t.t)}</p></div>` : ""}<button class="lk" data-a="suaDX" data-v="${thoat(d.m)}">Sửa trả lời</button>`}</section>`; };
  return khung(dau, (DUNG_THU ? '<p class="mo">Có đề xuất mẫu để thầy xem thử, không phải học sinh thật.</p>' : "") +
    (S.dx.some(d => !tlDX(d.m) || tlDX(d.m).tt === "lam") ? `<button class="nut phu rong" style="margin-bottom:8px" data-a="chepDX">Chép danh sách để gửi Claude</button><p class="mo" style="margin-bottom:16px">Gồm đề xuất mới và đề xuất Sẽ làm, không kèm tên học sinh.</p>` : "") +
    (cho.map(o).join("") || `<div class="trong"><h2>Không có đề xuất mới</h2><p>Học sinh gửi đề xuất từ trang đầu hoặc mục Tài khoản.</p></div>`) + (cu.length ? `<h2 class="muc">Đã trả lời</h2>` + cu.map(o).join("") : ""));
}
/* Ghi ngay lên máy chủ, không tính là một ngày có học. Mất mạng thì máy giữ lại và tự gửi khi có mạng */
async function luuDX(dx) {
  const g = kb("gb"), cu = g.dx; if (Object.keys(dx).length) g.dx = dx; else delete g.dx;
  S.td.cap = Date.now(); nho.ghi("td." + S.nguoi.uid, S.td);
  try { return await Promise.race([Kho.luuTienDo(S.td).then(() => true), new Promise(r => setTimeout(() => r(false), 8000))]); }
  catch (e) { if (cu) g.dx = cu; else delete g.dx; nho.ghi("td." + S.nguoi.uid, S.td); throw e; }
}
const LAM_DX = {
  moDX() { di("dexuat", { tu: S.man.ten }); if (S.nguoi.gv) return void taiHoi(); nho.ghi("xemdx." + S.nguoi.uid, Date.now()); },
  xoaDX(m) { xacNhan("Xóa đề xuất này? Thầy cũng sẽ không thấy nữa.", "Xóa", async () => { const { [m]: _, ...con } = kb("gb").dx || {}; await luuDX(con); ve(); bao("Đã xóa."); }); },
  suaDX(m) { S.suaDX = m; ve(); },
  async tlDX(v) {
    if (S.guiDX) return; const [m, tt] = v.split("|"), t = ((S.nhapDX || {})[m] ?? (tlDX(m) || {}).t ?? "").trim().slice(0, 300);
    S.guiDX = true; ve();
    try {
      /* Đọc bản mới nhất rồi mới ghi. Bỏ trả lời của đề xuất học sinh đã xóa cho gọn */
      const co = new Set(S.dx.map(d => d.m)), q = { ...await Kho.traLoiDX(), [m]: { tt, t, l: Date.now() } };
      const moi = Object.fromEntries(Object.entries(q).filter(([k]) => co.has(k)).sort((a, b) => b[1].l - a[1].l).slice(0, 800));
      await Kho.luuTLDX(moi); S.tldx = moi; S.suaDX = null; if (S.nhapDX) delete S.nhapDX[m]; bao("Đã gửi. Học sinh mở lại app sẽ thấy.");
    } catch (e) { bao(loiMang(e)); }
    S.guiDX = false; if (S.man.ten === "dexuat") ve();
  },
  chepDX() {
    const d = (ten, ds) => ds.length ? `${ten}:\n${ds.map(x => `- [${LOAI_DX[x.k]}] ${x.t.replace(/\s+/g, " ")}`).join("\n")}\n` : "";
    chep("Đề xuất của học sinh cho app Học toán\n\n" + d("Mới, chưa trả lời", dxCho()) + "\n" + d("Thầy đã chọn Sẽ làm", S.dx.filter(x => (tlDX(x.m) || {}).tt === "lam")), "Đã chép. Thầy dán vào Claude nhé.");
  }
};
const NOP_DX = {
  async dexuat() {
    const t = $("#dx-t").value.trim().slice(0, DX.dai), k = $("#dx-k").value, ds = dxEm();
    if (t.length < 10) return bao("Em viết rõ hơn một chút để thầy hiểu nhé.");
    if (ds.some(d => d.t === t)) return bao("Em đã gửi đề xuất này rồi.");
    if (ds.filter(d => homNay(new Date(d.l)) === homNay()).length >= DX.ngay) return bao(`Hôm nay em đã gửi ${DX.ngay} đề xuất. Mai em gửi tiếp nhé.`);
    if (ds.length >= DX.tong) return bao(`Em đã gửi ${DX.tong} đề xuất. Em xóa bớt đề xuất cũ rồi gửi tiếp nhé.`);
    const m = "x" + [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(36).padStart(2, "0")).join("");
    const ok = await luuDX({ ...kb("gb").dx, [m]: { k, t, l: Date.now(), n: S.hoSo.ten } });
    S.nhap.dxt = ""; if (S.man.ten === "dexuat") ve(); bao(ok ? "Đã gửi thầy. Cảm ơn em!" : "Mạng đang chậm. Có mạng là app tự gửi cho thầy.");
  }
};
document.addEventListener("input", e => { if (e.target.id === "dx-t") S.nhap.dxt = e.target.value; if (e.target.id === "dx-k") S.nhap.dxk = e.target.value; if (e.target.dataset.dx) (S.nhapDX = S.nhapDX || {})[e.target.dataset.dx] = e.target.value; });
