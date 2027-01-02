/* Đọc định dạng bài học và hiển thị công thức. Không cần sửa file này. */
"use strict";
const thoat = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Văn bản thường + $công thức$ + **đậm** + gạch đầu dòng -> HTML an toàn */
function md(s) {
  const kho = [];
  const ct = (t, khoi) => {
    let h;
    try { h = katex.renderToString(t.trim(), { displayMode: khoi, throwOnError: false, strict: false, trust: false }); }
    catch (e) { h = thoat(t); }
    kho.push(h);
    return "\u0001" + (kho.length - 1) + "\u0002";
  };
  s = String(s ?? "").replace(/[\u0001\u0002]/g, "")
    .replace(/^\s*\[\[(.+)\]\]\s*$/gm, (m, a) => { kho.push(veHinh(a)); return "\u0001" + (kho.length - 1) + "\u0002"; })
    .replace(/\\\[([\s\S]+?)\\\]/g, (m, a) => "$$" + a + "$$").replace(/\\\(([\s\S]+?)\\\)/g, (m, a) => "$" + a + "$")
    .replace(/\$\$([\s\S]+?)\$\$/g, (m, a) => ct(a, true))
    .replace(/\$([^$\n]+?)\$/g, (m, a) => ct(a, false));
  s = thoat(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/^#{1,4} (.+)$/gm, "<strong>$1</strong>");
  let ra = "", ds = false, doan = [], bg = [];
  const dongBang = () => { if (bg.length) ra += '<div class="cuon"><table>' + bg.map(l => "<tr>" + l.trim().replace(/^\||\|$/g, "").split("|").map((c, i) => i ? `<td>${c.trim()}</td>` : `<th scope="row">${c.trim()}</th>`).join("") + "</tr>").join("") + "</table></div>"; bg = []; };
  const dongDoan = () => { if (doan.length) ra += "<p>" + doan.join("<br>") + "</p>"; doan = []; };
  for (const l of s.split("\n")) {
    if (/^\s*\|.*\|\s*$/.test(l)) { dongDoan(); if (ds) { ra += "</ul>"; ds = false; } bg.push(l); continue; }
    dongBang();
    const m = l.match(/^\s*[-•] (.*)/);
    if (m) { dongDoan(); if (!ds) { ra += "<ul>"; ds = true; } ra += "<li>" + m[1] + "</li>"; continue; }
    if (ds) { ra += "</ul>"; ds = false; }
    if (l.trim()) doan.push(l); else dongDoan();
  }
  if (ds) ra += "</ul>"; dongDoan(); dongBang();
  return '<div class="md">' + ra.replace(/\u0001(\d+)\u0002/g, (m, i) => kho[+i]) + "</div>";
}

const KHOI = ["Toán 10", "Toán 11", "Toán 12", "Ôn thi HSA", "Ôn thi TSA", "Ôn thi THPT"];
/* câu đã sửa chữ thì giữ mã cũ, để không mất kết quả của học sinh */
const MA_CU = {"t11-xu-the-trung-tam-ghep-nhom~exkdwv":"t11-xu-the-trung-tam-ghep-nhom~c7uxpy","t11-pt-bpt-mu-logarit~1h9f30v":"t11-pt-bpt-mu-logarit~5c8zha","t11-pt-bpt-mu-logarit~exrxn5":"t11-pt-bpt-mu-logarit~15jei2o","t12-nguyen-ham~lsc8j":"t12-nguyen-ham~11qs3pe","t12-nguyen-ham~1mre2dv":"t12-nguyen-ham~160lwv6"};
const bam = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const chuoiDS = s => s.toUpperCase().replace(/D/g, "Đ").replace(/[^ĐS]/g, "");

/* Trả về { bai: [...], loi: ["Dòng 5: ..."] } */
function docBai(txt) {
  const bai = [], loi = [];
  let b = null, cau = null, vd = null, o = null;
  const L = String(txt).replace(/\r/g, "").replace(/\u00a0/g, " ").split("\n");
  const xongCau = () => {
    if (!cau) return;
    const c = cau; cau = null;
    const bao = t => loi.push(`Dòng ${c.dong}: ${t}`);
    const than = c.than.join("\n");
    const re = c.loai === "TN" ? /^([A-D])[.)] ?(.*)$/ : /^([a-d])\) ?(.*)$/;
    const de = [], y = [];
    if (c.loai === "TLN") de.push(than);
    else for (const l of than.split("\n")) {
      const m = l.match(re);
      if (m && m[1].toUpperCase().charCodeAt(0) - 65 === y.length) y.push(m[2]);
      else if (y.length) y[y.length - 1] += "\n" + l; else de.push(l);
    }
    const q = { loai: c.loai, de: de.join("\n").trim(), y: y.map(t => t.trim()), giai: c.giai.join("\n").trim(), da: c.da };
    if (!q.de) bao("câu hỏi chưa có đề.");
    if (c.loai !== "TLN" && y.length !== 4) bao(`cần đủ 4 ${c.loai === "TN" ? "phương án A. B. C. D." : "ý a) b) c) d)"}, mỗi ${c.loai === "TN" ? "phương án" : "ý"} một dòng (đang đọc được ${y.length}).`);
    if (c.loai === "TN") { q.da = c.da.toUpperCase(); if (!/^[A-D]$/.test(q.da)) bao("@dapan phải là A, B, C hoặc D."); }
    if (c.loai === "DS") { q.da = chuoiDS(c.da); if (q.da.length !== 4) bao("@dapan phải gồm 4 chữ Đ hoặc S, ví dụ ĐSĐS."); }
    if (c.loai === "TLN" && !c.da.split("|").every(t => so(t) !== null)) bao("@dapan phải là số, ví dụ 3,5 hoặc 0,25|1/4.");
    q.id = b.id + "~" + bam(q.de + q.y.join("|"));
    q.id = MA_CU[q.id] || q.id;
    if (c.hinh) q.de += "\n\n[[" + c.hinh + "]]"; /* hình không tính vào mã câu, nên thêm hình không làm mất kết quả cũ */
    b.cau.push(q);
  };
  const xongBai = () => {
    xongCau();
    if (!b) return;
    b.lythuyet = b.lythuyet.join("\n").trim();
    b.vidu = b.vidu.map(v => ({ de: v.de.join("\n").trim(), giai: v.giai.join("\n").trim() }));
    b.goc = b.goc.join("\n").trim();
    if (!b.lythuyet && !b.cau.length && !b.video.length) loi.push(`Dòng ${b.dong}: bài "${b.ten}" chưa có nội dung.`);
    bai.push(b); b = null;
  };
  L.forEach((l, i) => {
    const n = i + 1, m = l.match(/^\s*@(\S+)\s*(.*)$/);
    if (m && m[1] === "bai") {
      xongBai();
      const p = m[2].split("|").map(t => t.trim());
      if (p.length < 4 || !p.every(Boolean)) { loi.push(`Dòng ${n}: viết đủ @bai mã | khối | chương | tên bài.`); while (p.length < 4) p.push(""); }
      if (!/^[a-z0-9-]{3,60}$/.test(p[0])) loi.push(`Dòng ${n}: mã bài chỉ gồm chữ thường không dấu, số và dấu gạch ngang.`);
      if (!KHOI.includes(p[1])) loi.push(`Dòng ${n}: khối phải là một trong: ${KHOI.join(", ")}.`);
      b = { id: p[0], khoi: p[1], chuong: p[2], ten: p.slice(3).join(" | "), dong: n, lythuyet: [], vidu: [], cau: [], video: [], goc: [l] };
      o = null; vd = null; return;
    }
    if (!b) { if (l.trim()) loi.push(`Dòng ${n}: nội dung phải bắt đầu bằng dòng @bai.`); return; }
    b.goc.push(l);
    if (!m) { if (o) o.push(l); else if (l.trim()) loi.push(`Dòng ${n}: dòng này nằm ngoài các mục, hãy đặt sau @lythuyet, @vidu hoặc @cau.`); return; }
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === "lythuyet") { xongCau(); vd = null; o = b.lythuyet; }
    else if (k === "vidu") { xongCau(); vd = { de: [], giai: [] }; b.vidu.push(vd); o = vd.de; if (v) o.push(v); }
    else if (k === "cau") {
      xongCau(); vd = null;
      const t = v.toUpperCase().replace("Đ", "D");
      if (!["TN", "DS", "TLN"].includes(t)) { loi.push(`Dòng ${n}: viết @cau TN, @cau DS hoặc @cau TLN.`); o = null; return; }
      cau = { loai: t, dong: n, than: [], giai: [], da: "" }; o = cau.than;
    }
    else if (k === "hinh") { if (cau) cau.hinh = v; else loi.push(`Dòng ${n}: @hinh phải nằm ngay sau @cau.`); }
    else if (k === "dapan") { if (cau) { cau.da = v; o = null; } else loi.push(`Dòng ${n}: @dapan phải nằm trong một câu hỏi.`); }
    else if (k === "giai") { if (cau) o = cau.giai; else if (vd) o = vd.giai; else loi.push(`Dòng ${n}: @giai phải nằm sau @vidu hoặc @cau.`); if (o && v) o.push(v); }
    else if (k === "video") { if (maYT(v)) b.video.push(v); else loi.push(`Dòng ${n}: link YouTube chưa đúng.`); }
    else loi.push(`Dòng ${n}: không hiểu mục @${m[1]}.`);
  });
  xongBai();
  const trung = bai.map(x => x.id).filter((x, i, a) => a.indexOf(x) !== i);
  if (trung.length) loi.push("Trùng mã bài: " + [...new Set(trung)].join(", "));
  return { bai, loi };
}

/* "3,5" "−2" "1/4" -> số; sai thì null */
function so(t) {
  t = String(t).trim().replace(/[−–]/g, "-").replace(/\s/g, "").replace(",", ".");
  const m = t.match(/^([+-]?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/);
  if (!m || (m[2] && +m[2] === 0)) return null;
  return +m[1] / (m[2] ? +m[2] : 1);
}
/* Dấu chấm có thể là dấu thập phân hoặc dấu ngăn hàng nghìn: 18.700 đọc được cả hai cách, 1.234.567 và 1.234,5 chỉ có một cách. Trả về mọi cách đọc */
function docSo(t) {
  const s = String(t).replace(/[−–]/g, "-").replace(/\s/g, ""), o = [so(s)];
  if (/^[+-]?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) o.push(so(s.replace(/\./g, "")));
  return o.filter(v => v !== null);
}
/* Câu điền từ: không phân biệt chữ hoa, khoảng trắng thừa, dấu câu ở hai đầu, chỉ số dưới */
const chuanChu = s => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[−–—]/g, "-").replace(/\s+/g, " ").replace(/^[\s"“”'.,;:]+|[\s"“”'.,;:]+$/g, "");
function cham(q, tl) {
  if (q.loai === "TN") return q.da.split("|").includes(tl);
  if (q.loai === "DS") return tl === q.da;
  if (q.loai === "CN" || q.loai === "KT") return tl === q.da;
  if (q.loai === "DT") return q.da.split("|").some(d => chuanChu(d) === chuanChu(tl));
  const x = docSo(tl);
  return q.da.split("|").some(d => docSo(d).some(a => x.some(v => Math.abs(a - v) < 1e-9)));
}
/* Điểm theo quy định thi tốt nghiệp THPT cho câu đúng/sai */
const yDung = (q, tl) => [...q.da].filter((c, i) => c === tl[i]).length;
const diemDS = n => [0, 0.1, 0.25, 0.5, 1][n];
const maYT = u => (String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/) || [])[1] || null;
if (typeof module !== "undefined") module.exports = { md, docBai, cham, so, docSo, yDung, maYT };
