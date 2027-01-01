/* Nơi lưu dữ liệu: Firebase khi đã cài đặt, bộ nhớ máy khi dùng thử. Không cần sửa file này. */
"use strict";
const CH = window.CAU_HINH || {};
const DUNG_THU = !(CH.firebase && CH.firebase.apiKey && CH.firebase.projectId);
const nho = {
  tam: {},
  doc(k, md) { try { const v = localStorage.getItem("hthung." + k); return v ? JSON.parse(v) : md; } catch (e) { return this.tam[k] ?? md; } },
  ghi(k, v) { this.tam[k] = v; try { localStorage.setItem("hthung." + k, JSON.stringify(v)); } catch (e) { } },
  xoa(k) { delete this.tam[k]; try { localStorage.removeItem("hthung." + k); } catch (e) { } }
};
/* Ngày thứ Hai của tuần này, lech = -1 là tuần trước */
const dauTuan = (lech = 0) => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * lech); return homNay(d); };
const homNay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/* Hạn sử dụng: 0 hoặc không có nghĩa là không giới hạn */
const themNam = t => { const d = new Date(Math.max(Date.now(), t || 0)); d.setFullYear(d.getFullYear() + 1); return d.getTime(); };
const tienDoMoi = lop => ({ lop, bai: {}, sai: [], ngay: [], cap: 0, de: {} });

/* ---------- Dùng thử ---------- */
/* Câu hỏi của học sinh nằm ngay trong kết quả học của em đó: bai[mã bài].hoi hoặc de[mã đề].hoi */
const nhatHoi = (td, uid, ten) => [...Object.values(td.bai || {}), ...Object.values(td.de || {})].flatMap(k => Object.entries(k && k.hoi || {}).map(([m, h]) => ({ uid, ten: String(h.n || ten || "Học sinh"), lop: td.lop || "", k: m, t: String(h.t || ""), l: +h.l || 0 })));
/* Đề xuất của học sinh cho app nằm ở bai.gb.dx, xem dexuat.js */
const nhatDX = (td, uid, ten) => Object.entries(((td.bai || {}).gb || {}).dx || {}).map(([m, d]) => ({ m, uid, ten: String(d.n || ten || "Học sinh"), lop: td.lop || "", k: ["tn", "nd", "loi"].includes(d.k) ? d.k : "kh", t: String(d.t || "").slice(0, 500), l: +d.l || 0 }));
/* Xóa mọi thứ app ghi trên máy này về một em */
const xoaTrenMay = uid => { try { Object.keys(localStorage).filter(k => k.startsWith("hthung.") && k.split(".").includes(uid)).forEach(k => localStorage.removeItem(k)); } catch (e) { } for (const k of Object.keys(nho.tam)) if (k.split(".").includes(uid)) delete nho.tam[k]; };
const CAU_MAU_SAI = i => { const b = layBai("t11-ptlg"); return b ? b.cau.slice(i, i + 3).map(c => c.id) : []; };
const KhoThu = {
  nguoi: null,
  async mo(cb) { this.nguoi = nho.doc("thu.nguoi", null); cb(this.nguoi); this.cb = cb; },
  async vao(vai) {
    this.nguoi = vai === "gv" ? { uid: "gv", email: "thay@vidu", ten: CH.tenThay || "Thầy giáo", gv: true } : { uid: "hs", email: "hocsinh@vidu", ten: "", gv: false };
    nho.ghi("thu.nguoi", this.nguoi); this.cb(this.nguoi);
  },
  async ra() { nho.xoa("thu.nguoi"); this.nguoi = null; this.cb(null); },
  async hoSo() { return nho.doc("thu.hoso", null); },
  async dangKy(h) { if (!(await this.timLop(h.lop))) throw Error("Mã lớp không đúng. Bản dùng thử nhận mã TOAN11A1."); nho.ghi("thu.hoso", { ...h, khoa: true, cho: true }); },
  async thuDuyet() { nho.ghi("thu.hoso", { ...nho.doc("thu.hoso", {}), khoa: false, cho: false, han: themNam(0) }); },
  async datHan(uid, han) { const h = nho.doc("thu.han", {}); h[uid] = han; nho.ghi("thu.han", h); },
  async choDuyet() { return nho.doc("thu.cho", [{ uid: "c1", ten: "Học sinh mẫu 5", email: "mau5@vidu", lop: "TOAN11A1", tao: Date.now() - 36e5 }, { uid: "c2", ten: "Học sinh mẫu 6", email: "mau6@vidu", lop: "K62HUNG", tao: Date.now() - 6e5 }]); },
  async duyet(uid) { nho.ghi("thu.cho", (await this.choDuyet()).filter(x => x.uid !== uid)); },
  async doiTen(ten) { const h = nho.doc("thu.hoso", {}); h.ten = ten; nho.ghi("thu.hoso", h); },
  async xoaTK() { ["thu.hoso", "thu.tiendo", "thu.td"].forEach(k => nho.xoa(k)); xoaTrenMay("hs"); await this.ra(); },
  async xoaHS(uid) { nho.ghi("thu.xoa", [...nho.doc("thu.xoa", []), uid]); },
  async tienDo() { return nho.doc("thu.tiendo", null); },
  async tienDoXa() { return { v: await this.tienDo() }; },
  async luuTienDo(t) { nho.ghi("thu.tiendo", t); },
  dsLop() { return nho.doc("thu.lop", [{ ma: "TOAN11A1", ten: "11A1" }, { ma: "K62HUNG", ten: "Lớp K62" }]); },
  async lop() { return this.dsLop(); },
  async timLop(ma) { return this.dsLop().find(l => l.ma === ma) || null; },
  async taoLop(l) { nho.ghi("thu.lop", [...this.dsLop().filter(x => x.ma !== l.ma), l]); },
  async hocSinh(ma) {
    const nay = Date.now(), n = 864e5;
    const mau = ma === "TOAN11A1" ? [["Học sinh mẫu 1", 5, 30, 26, 0], ["Học sinh mẫu 2", 3, 18, 11, 1], ["Học sinh mẫu 3", 1, 6, 2, 6], ["Học sinh mẫu 4", 0, 0, 0, null]] : [];
    const khoa = nho.doc("thu.khoa", {}), daXoa = nho.doc("thu.xoa", []);
    return mau.map((m, i) => ({ uid: "m" + i, ten: m[0], email: `mau${i + 1}@vidu`, khoa: !!khoa["m" + i], han: nho.doc("thu.han", { m0: themNam(0), m1: nay - 3 * n })["m" + i] || 0, bai: i < 3 ? { gb: { lam: 0, dung: 0, tot: 0, lan: 0, ...(i < 2 ? { ks: { l: 11, c: 3, m: "cb", t: nay - 5 * n, tu: nay - 5 * n, d: 11 - 5 * i, n: 15, kq: { "10.5": [i ? 0 : 2, 2], "10.2": [1 - i, 1], "10.7": [1, 1], "11.0": [2 - i, 4], "11.1": [i ? 1 : 3, 3], "11.2": [i ? 2 : 3, 4] }, ch: [], x: { "t11-ptlg": [80, 1] }, lt: [{ b: ["t11-ptlg", "t11-csc"] }], cu: [] } } : {}), gb: i < 2 ? { g1: { l: nay - n, d: 13 - 5 * i, m: 15, n: 1 } } : {} }, "t11-ptlg": { lam: 9, dung: 3 + i, luc: nay - (i + 1) * n }, "t11-csc": { lam: 8, dung: i ? 3 : 7, luc: nay - i * n } } : {}, soBai: m[1], lam: m[2], dung: m[3], cuoi: m[4] === null ? 0 : nay - m[4] * n, de: i === 0 ? [{ id: "hsa01", tot: 38, lan: 1 }, { id: "hk11-1-1", tot: 8.25, lan: 2 }] : i === 1 ? [{ id: "hk11-1-1", tot: 6.5, lan: 1 }] : [] })).filter(x => !daXoa.includes(x.uid)).map((x, i) => {
      x.ngay = i < 3 ? [i, i + 1, i + 3].map(k => homNay(new Date(nay - k * n))) : []; x.sai = i < 3 ? CAU_MAU_SAI(i) : [];
      if (i < 3) { x.bai.gb.td = { ng: Object.fromEntries(x.ngay.map((h, k) => [h, { c: 17 - 5 * k, p: 0 }])) }; x.de.forEach((d, k) => { d.cuoi = nay - (i + k) * n; }); }
      return x;
    });
  },
  async khoa(uid, v) { const k = nho.doc("thu.khoa", {}); k[uid] = v; nho.ghi("thu.khoa", k); },
  async noiDung() { return nho.doc("thu.nd", { bai: {}, video: {}, an: [] }); },
  async luuBai(id, goc) { const n = await this.noiDung(); if (goc === null) delete n.bai[id]; else n.bai[id] = goc; nho.ghi("thu.nd", n); },
  async luuChung(c) { const n = await this.noiDung(); Object.assign(n, c); nho.ghi("thu.nd", n); },
  /* Câu học sinh hỏi thầy */
  async giaoBai() {
    const h = d => { const t = new Date(Date.now() + d * 864e5); t.setHours(23, 59, 59, 0); return t.getTime(); };
    return nho.doc("thu.giao", [{ id: "g1", lop: "TOAN11A1", l: "bai", v: "t11-ptlg", giao: Date.now() - 2 * 864e5, han: h(2), ghi: "Làm hết trước buổi thứ Bảy nhé" }]);
  },
  async luuGiao(ds) { nho.ghi("thu.giao", ds); },
  async dsHoi() {
    const c = (b, i) => (layBai(b) || { cau: [] }).cau[i], n = Date.now(), h = nho.doc("thu.hoso", {}), o = [];
    for (const [b, i, ten, t, g] of [["t11-csc", 3, "Học sinh mẫu 1", "Em không hiểu vì sao lại nhân với n trừ 1", 5], ["t11-csc", 3, "Học sinh mẫu 2", "", 20], ["t11-csc", 3, "Học sinh mẫu 3", "Bước 2 làm thế nào ra được ạ?", 26], ["t11-ptlg", 6, "Học sinh mẫu 2", "Khi nào thì cộng k2π, khi nào cộng kπ ạ?", 30]]) if (c(b, i)) o.push({ uid: ten, ten, lop: "TOAN11A1", k: c(b, i).id, t, l: n - g * 36e5 });
    const mau = [["dm1", "Học sinh mẫu 1", "tn", "Em muốn có ô tìm bài theo tên, kéo tìm bài hơi lâu ạ.", 3], ["dm2", "Học sinh mẫu 2", "nd", "Thầy thêm giúp em bài tập phần hình không gian mức khó hơn được không ạ?", 28], ["dm3", "Học sinh mẫu 3", "loi", "Chữ trong bảng biến thiên hơi nhỏ trên điện thoại của em.", 50]];
    this.dsDX = [...mau.map(([m, ten, k, t, g]) => ({ m, uid: m, ten, lop: "TOAN11A1", k, t, l: n - g * 36e5 })), ...nhatDX(nho.doc("thu.tiendo", null) || {}, "hs", h.ten)];
    return [...o, ...nhatHoi(nho.doc("thu.tiendo", null) || {}, "hs", h.ten)];
  },
  async traLoiDX() { return nho.doc("thu.tldx", {}); },
  async luuTLDX(q) { nho.ghi("thu.tldx", q); },
  async traLoi() { return nho.doc("thu.tl", {}); },
  async luuTraLoi(q) { nho.ghi("thu.tl", q); },
  /* Bảng thi đua: dữ liệu mẫu cộng với kết quả của em đang dùng thử */
  async thiDua() {
    const m = [[3, 74, 97.5], [3, 61, 81], [2, 52, 72.5], [2, 47, 64], [2, 44, 58], [2, 38, 47.5], [2, 33, 34], [1, 40, 40], [1, 24, 27], [1, 19, 20.5], [1, 15, 15], [0, 6, 0]], h = nho.doc("thu.td", null);
    return [...m.map(([n, c, d], i) => { const o = (b, x) => ({ k: khoaTD(b), n: n * x, c: c * x, d: d * x }); return { uid: "td" + i, ten: "Học sinh mẫu " + (i + 1), hn: { k: khoaTD("hn"), n: +(i % 4 < 2), c: i % 4 < 2 ? 15 + i : 8, d: i % 4 < 2 ? 15 + i : 0 }, hq: { k: khoaTD("hq"), n: +(i % 3 < 2), c: 15 + 2 * i, d: i % 3 < 2 ? Math.min(40, 15 + 2.5 * i) : 0 }, tu: o("tu", 1), tt: o("tt", [2, 3, 1][i % 3]), th: o("th", [4, 3, 5][i % 3]), tp: o("tp", [5, 6, 3][i % 3]) }; }), ...(h ? [{ uid: "hs", ...h }] : [])];
  },
  /* Bản sao lưu của bản dùng thử: cùng khuôn với bản thật */
  async saoLuu() {
    const c = { lop: {}, users: {}, tiendo: {}, thidua: {}, noidung: {}, cauhinh: {} }, n = await this.noiDung();
    for (const l of this.dsLop()) {
      c.lop[l.ma] = { ten: l.ten };
      for (const x of await this.hocSinh(l.ma)) { c.users[x.uid] = { ten: x.ten, lop: l.ma, email: x.email, khoa: x.khoa, han: x.han, dongY: true, tao: Date.now() - 30 * 864e5 }; if (x.lam) c.tiendo[x.uid] = { lop: l.ma, bai: x.bai, sai: [], ngay: [], cap: x.cuoi, de: Object.fromEntries(x.de.map(({ id, ...d }) => [id, d])) }; }
    }
    for (const [id, goc] of Object.entries(n.bai)) c.noidung[id] = { goc };
    c.cauhinh = { chung: { video: n.video, an: n.an }, giaobai: { ds: await this.giaoBai() }, traloi: { q: await this.traLoi() }, dexuat: { q: await this.traLoiDX() } };
    return c;
  },
  async luuThiDua(v) { v ? nho.ghi("thu.td", v) : nho.xoa("thu.td"); },
  async luuAnTD(tdAn) { const n = await this.noiDung(); n.tdAn = tdAn; nho.ghi("thu.nd", n); },
  async banGS() { return "nhận ảnh, mọi môn"; },
  async hoi(d) { await new Promise(r => setTimeout(r, 500)); if (d && d.anh) return "Đây là bản dùng thử nên gia sư chưa đọc ảnh thật. Ở bản chính thức, gia sư sẽ **chép lại đề đọc được** để em kiểm tra, gợi ý bước đầu, rồi đưa lời giải khi em đã thử làm."; return "Đây là bản dùng thử nên gia sư AI chưa được nối. Sau khi thầy cài đặt xong, gia sư sẽ **gợi ý từng bước** cho đúng câu em đang làm, có hiển thị công thức như $x^2-5x+6=(x-2)(x-3)$."; }
};

/* ---------- Firebase ---------- */
const KhoFB = {
  nguoi: null,
  async mo(cb) {
    const app = FB.initializeApp(CH.firebase);
    this.auth = FB.getAuth(app); this.auth.languageCode = "vi";
    let ch = {}; try { ch = { localCache: FB.persistentLocalCache({}) }; } catch (e) { }
    this.db = FB.initializeFirestore(app, ch);
    if (window.THU_NGHIEM) window.THU_NGHIEM(this);
    FB.onAuthStateChanged(this.auth, u => {
      this.nguoi = u && { uid: u.uid, email: (u.email || "").toLowerCase(), ten: u.displayName || "", gv: (u.email || "").toLowerCase() === (CH.emailGiaoVien || "").trim().toLowerCase() };
      cb(this.nguoi);
    });
  },
  d(...p) { return FB.doc(this.db, ...p); },
  async lay(...p) { const s = await FB.getDoc(this.d(...p)); return s.exists() ? s.data() : null; },
  async vao() { const p = new FB.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); await FB.signInWithPopup(this.auth, p); },
  async ra() { await FB.signOut(this.auth); },
  async hoSo() { return this.lay("users", this.nguoi.uid); },
  async dangKy(h) {
    if (!(await this.timLop(h.lop))) throw Error("Mã lớp không đúng. Em kiểm tra lại mã thầy gửi.");
    const d = this.d("users", this.nguoi.uid), v = { ten: h.ten, lop: h.lop, email: this.nguoi.email, dongY: true, tao: Date.now() };
    /* Đăng ký ở trạng thái chờ duyệt. Khi thầy chưa dán quy tắc mới trong Firebase thì đăng ký theo cách cũ */
    try { await FB.setDoc(d, { ...v, khoa: true, cho: true }); }
    catch (e) { if (!/permission/.test(e.code || e.message)) throw e; await FB.setDoc(d, { ...v, khoa: false }); }
  },
  async doiTen(ten) { await FB.updateDoc(this.d("users", this.nguoi.uid), { ten }); },
  /* Học sinh tự xóa tài khoản: đăng nhập lại để xác nhận đúng chủ, xóa cả ba nơi cùng lúc rồi xóa tài khoản đăng nhập */
  async xoaTK() {
    const u = this.auth.currentUser, uid = u.uid, p = new FB.GoogleAuthProvider(); p.setCustomParameters({ login_hint: u.email || "" });
    await FB.reauthenticateWithPopup(u, p);
    await this.xoaHS(uid); xoaTrenMay(uid);
    try { await FB.deleteUser(u); } catch (e) { await FB.signOut(this.auth); }
  },
  async xoaHS(uid) { const b = FB.writeBatch(this.db); for (const c of ["thidua", "tiendo", "users"]) b.delete(this.d(c, uid)); await b.commit(); },
  async tienDo() { return this.lay("tiendo", this.nguoi.uid); },
  /* tam: mất mạng nên Firebase trả bản nhớ tạm, không phải bản mới nhất */
  async tienDoXa() { const s = await FB.getDoc(this.d("tiendo", this.nguoi.uid)); return { v: s.exists() ? s.data() : null, tam: !!(s.metadata && s.metadata.fromCache) }; },
  async luuTienDo(t) { await FB.setDoc(this.d("tiendo", this.nguoi.uid), t); },
  async lop() { return (await FB.getDocs(FB.collection(this.db, "lop"))).docs.map(x => ({ ma: x.id, ...x.data() })); },
  async timLop(ma) { return /^[A-Z0-9-]{4,20}$/.test(ma) ? this.lay("lop", ma) : null; },
  async taoLop(l) { await FB.setDoc(this.d("lop", l.ma), { ten: l.ten }); },
  async hocSinh(ma) {
    const q = c => FB.getDocs(FB.query(FB.collection(this.db, c), FB.where("lop", "==", ma)));
    const [u, t] = await Promise.all([q("users"), q("tiendo")]);
    const td = Object.fromEntries(t.docs.map(x => [x.id, x.data()]));
    return u.docs.map(x => {
      const h = x.data(), b = Object.values((td[x.id] || {}).bai || {});
      return { uid: x.id, ten: h.ten, email: h.email, khoa: h.khoa, cho: !!h.cho, han: h.han || 0, bai: (td[x.id] || {}).bai || {}, soBai: b.filter(k => k.lam).length, lam: b.reduce((s, k) => s + (k.lam || 0), 0), dung: b.reduce((s, k) => s + (k.dung || 0), 0), cuoi: (td[x.id] || {}).cap || 0, sai: (td[x.id] || {}).sai || [], ngay: (td[x.id] || {}).ngay || [], de: Object.entries((td[x.id] || {}).de || {}).map(([id, d]) => ({ id, ...d })) };
    });
  },
  async khoa(uid, v) { await FB.updateDoc(this.d("users", uid), { khoa: v }); },
  async choDuyet() { return (await FB.getDocs(FB.query(FB.collection(this.db, "users"), FB.where("cho", "==", true)))).docs.map(x => { const h = x.data(); return { uid: x.id, ten: h.ten, email: h.email, lop: h.lop, tao: h.tao }; }); },
  async duyet(uid, ok) { await FB.updateDoc(this.d("users", uid), { khoa: !ok, cho: false, ...(ok ? { han: themNam(0) } : {}) }); },
  async datHan(uid, han) { await FB.updateDoc(this.d("users", uid), { han }); },
  /* Nội dung thầy thêm: chỉ tải lại khi số phiên bản đổi, để tiết kiệm lượt đọc miễn phí */
  async noiDung() {
    const c = await this.lay("cauhinh", "chung") || { phienBan: 0, video: {}, an: [] };
    let k = nho.doc("nd", null);
    if (!k || k.phienBan !== c.phienBan) {
      const bai = {};
      if (c.phienBan) (await FB.getDocs(FB.collection(this.db, "noidung"))).forEach(x => bai[x.id] = x.data().goc);
      k = { phienBan: c.phienBan, bai }; nho.ghi("nd", k);
    }
    return { bai: k.bai, video: c.video || {}, an: c.an || [], tdAn: c.tdAn || [] };
  },
  /* Bài thầy giao: một tài liệu chung, học sinh chỉ đọc */
  async giaoBai() { return (await this.lay("cauhinh", "giaobai") || {}).ds || []; },
  async luuGiao(ds) { await FB.setDoc(this.d("cauhinh", "giaobai"), { ds }); },
  /* Đọc một lần, lấy cả câu hỏi lẫn đề xuất (để ở dsDX) cho đỡ tốn lượt đọc miễn phí */
  async dsHoi() { const ds = (await FB.getDocs(FB.collection(this.db, "tiendo"))).docs.map(x => [x.data(), x.id]); this.dsDX = ds.flatMap(([d, id]) => nhatDX(d, id)); return ds.flatMap(([d, id]) => nhatHoi(d, id)); },
  async traLoiDX() { return (await this.lay("cauhinh", "dexuat") || {}).q || {}; },
  async luuTLDX(q) { await FB.setDoc(this.d("cauhinh", "dexuat"), { q }); },
  async traLoi() { return (await this.lay("cauhinh", "traloi") || {}).q || {}; },
  async luuTraLoi(q) { await FB.setDoc(this.d("cauhinh", "traloi"), { q }); },
  async tangPB(c = {}) { await FB.setDoc(this.d("cauhinh", "chung"), { ...c, phienBan: Date.now() }, { merge: true }); },
  async luuBai(id, goc) { goc === null ? await FB.deleteDoc(this.d("noidung", id)) : await FB.setDoc(this.d("noidung", id), { goc }); await this.tangPB(); },
  /* mergeFields để xoá hẳn link video cũ thay vì trộn */
  async luuChung(c) { await FB.setDoc(this.d("cauhinh", "chung"), { ...c, phienBan: Date.now() }, { mergeFields: [...Object.keys(c), "phienBan"] }); },
  /* Bảng thi đua: mỗi em một dòng thidua/{uid} do máy của em ghi, chỉ bạn cùng lớp và thầy đọc được */
  async thiDua(lop) { return (await FB.getDocs(FB.query(FB.collection(this.db, "thidua"), FB.where("lop", "==", lop)))).docs.map(x => ({ uid: x.id, ...x.data() })); },
  /* Bản sao lưu: đọc thẳng từ máy chủ. Mất mạng thì Firebase trả bản nhớ tạm có thể thiếu, khi đó báo lỗi chứ không lưu */
  async saoLuu() {
    const c = {};
    await Promise.all(["lop", "users", "tiendo", "thidua", "noidung", "cauhinh"].map(async k => {
      const s = await FB.getDocs(FB.collection(this.db, k));
      if (s.metadata && s.metadata.fromCache) throw Error("unavailable");
      c[k] = Object.fromEntries(s.docs.map(x => [x.id, x.data()]));
    }));
    return c;
  },
  async luuThiDua(v) { const d = this.d("thidua", this.nguoi.uid); v ? await FB.setDoc(d, v) : await FB.deleteDoc(d); },
  async luuAnTD(tdAn) { await FB.setDoc(this.d("cauhinh", "chung"), { tdAn }, { merge: true }); },
  /* Lời chào của mã gia sư cho biết đang ở bản nào. Thầy dán mã mới xong thì tính năng mới tự hiện */
  async banGS() { try { return await (await fetch(CH.linkGiaSu)).text(); } catch (e) { return ""; } },
  async hoi(d) {
    const idToken = await this.auth.currentUser.getIdToken();
    const r = await fetch(CH.linkGiaSu, { method: "POST", body: JSON.stringify({ idToken, ...d }) });
    const k = await r.json(); if (k.loi) throw Error(k.loi); return k.traLoi;
  }
};
const Kho = DUNG_THU ? KhoThu : KhoFB;
const CO_GIA_SU = DUNG_THU || !!CH.linkGiaSu;
const napFile = f => new Promise((ok, no) => { const s = document.createElement("script"); s.src = f; s.onload = ok; s.onerror = () => { s.remove(); no(Error("Failed to fetch")); }; document.head.append(s); });
const napFirebase = () => DUNG_THU ? Promise.resolve() : napFile("firebase.js");
