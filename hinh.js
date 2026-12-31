/* Vẽ đồ thị và bảng biến thiên từ một dòng lệnh trong bài. Không cần sửa file này.
[[dothi | x=-3..3 | y=-2..4 | f=x^3-3x+1 | diem=(-1,3) (1,-1) | dung=1 | ngang=2 | xien=x | truc=t;h]]   (f=... @ a..b để vẽ trên đoạn; g=... là đường phụ)
Thêm cho dothi: to=0..3 (tô diện tích giữa f và g hoặc trục Ox); mien=x+y<=4 x>=0 (gạch bỏ miền không là nghiệm); tron=1,2,3; cung=0,0,1,0,180; elip=5,3; hyp=3,2; luoi=1;
  ten=A(1,2) B(3,4); lo=(1,2) chấm rỗng; doan=(0,0)(4,3); gach=(0,0)(4,3); vec=(0,0)(3,2):a; vachx=pi:π; vachy=1:1; nhan=(1,2):chữ; f=... @@ a..b vẽ trên khoảng, không chấm đầu mút
[[hinh | khoi=chop | O=tb AC | M=SA:0.5 | net=AB | dut=AC BD | vuong=SAB | nhan=SA:3 | goc=SCA:α | vec=AB | to=MNP]]  khoi: chop, chopb, chopdeu, chop3, chop3b, tudien, hop, langtru, oxyz; hoặc tự cho tọa độ A=0,0 B=4,0
[[cot | n=[0;10), [10;20) | gt=5, 8]]
[[bbt | x=-∞, -1, 1, +∞ | y'=+, 0, -, 0, + | y=-∞, 3, -1, +∞]]   (điểm không xác định: y' ghi ||, y ghi trái||phải) */
"use strict";
const soDep = n => String(Math.round(n * 100) / 100).replace("-", "−").replace(".", ",");
/* Đọc biểu thức một biến x, không dùng eval */
function bieuThuc(s) {
  s = s.replace(/−/g, "-").replace(/\s+/g, "").replace(/,/g, "."); let i = 0;
  const HAM = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, ln: Math.log, log: Math.log10, abs: Math.abs, exp: Math.exp };
  const tong = () => { let a = tich(); while (s[i] === "+" || s[i] === "-") { const d = s[i++], p = a, q = tich(); a = d === "+" ? x => p(x) + q(x) : x => p(x) - q(x); } return a; };
  const tich = () => { let a = dau(); for (;;) { const p = a; if (s[i] === "*" || s[i] === "/") { const d = s[i++], q = dau(); a = d === "*" ? x => p(x) * q(x) : x => p(x) / q(x); } else if (i < s.length && /[0-9a-z(]/.test(s[i])) { const q = mu(); a = x => p(x) * q(x); } else return a; } };
  const dau = () => { if (s[i] === "-") { i++; const q = dau(); return x => -q(x); } if (s[i] === "+") i++; return mu(); };
  const mu = () => { const a = nguyen(); if (s[i] === "^") { i++; const b = dau(); return x => Math.pow(a(x), b(x)); } return a; };
  const nguyen = () => {
    let m;
    if (s[i] === "(") { i++; const a = tong(); if (s[i++] !== ")") throw Error("thiếu dấu )"); return a; }
    if ((m = s.slice(i).match(/^\d+(\.\d+)?/))) { i += m[0].length; const v = +m[0]; return () => v; }
    if ((m = s.slice(i).match(/^(sin|cos|tan|sqrt|ln|log|abs|exp)(?=\()/))) { i += m[0].length; const a = nguyen(), f = HAM[m[0]]; return x => f(a(x)); }
    if (s.startsWith("pi", i)) { i += 2; return () => Math.PI; }
    if (s[i] === "x") { i++; return x => x; } if (s[i] === "e") { i++; return () => Math.E; }
    throw Error("không đọc được biểu thức: " + s);
  };
  const f = tong(); if (i < s.length) throw Error("không đọc được biểu thức: " + s); return f;
}
const thamSo = t => t.split(/\s\|\s/).map(p => p.trim()).filter(Boolean).map(p => { const k = p.indexOf("="); return [p.slice(0, k).trim(), p.slice(k + 1).trim()]; });
let demHinh = 0;
function veDoThi(ts) {
  const lay = k => ts.filter(t => t[0] === k).map(t => t[1]), khoang = t => t.split("..").map(v => bieuThuc(v)(0));
  const [x0, x1] = khoang(lay("x")[0]), [y0, y1] = khoang(lay("y")[0]), id = "cat" + ++demHinh;
  const W = 320, ux = W / (x1 - x0), H = Math.min(330, Math.max(170, ux * (y1 - y0))), uy = H / (y1 - y0), X = x => (x - x0) * ux, Y = y => (y1 - y) * uy, r = n => Math.round(n * 10) / 10;
  const dung = lay("dung").flatMap(t => t.split(";")).map(v => bieuThuc(v)(0)), ngang = lay("ngang").flatMap(t => t.split(";")).map(v => bieuThuc(v)(0));
  const chu = (x, y, t, a = "middle", l = "") => `<text x="${r(x)}" y="${r(y)}" text-anchor="${a}" class="nen ${l}">${thoat(t)}</text>`;
  const duong = (b, l) => {
    const kc = b.includes("@@"), [bt, d] = b.split(/@+/), f = bieuThuc(bt), [a, c] = d ? khoang(d) : [x0, x1], N = 480; let p = "", truoc = null, xt = a;
    for (let i = 0; i <= N; i++) {
      const x = a + (c - a) * i / N, y = f(x), hong = !isFinite(y) || Math.abs(y) > 1e4;
      if (hong) { truoc = null; xt = x; continue; }
      const dut = truoc === null || dung.some(v => v >= xt && v <= x) || Math.abs(y - truoc) > (y1 - y0) * 2;
      p += (dut ? "M" : "L") + r(X(x)) + " " + r(Math.max(-H, Math.min(2 * H, Y(y)))); truoc = y; xt = x;
    }
    return `<path d="${p}" class="${l}"/>` + (d && !kc ? [a, c].map(v => `<circle cx="${r(X(v))}" cy="${r(Y(f(v)))}" r="3.4" class="cham"/>`).join("") : "");
  };
  let nen = "", tren = "", nhan = "", mau = "";
  const so2 = t => t.split(",").map(v => bieuThuc(v)(0)), capDiem = t => [...t.matchAll(/\(([^(),]+),([^(),]+)\)/g)].map(m => [bieuThuc(m[1])(0), bieuThuc(m[2])(0)]);
  if (lay("luoi").length) { let g = ""; for (let i = Math.ceil(x0); i <= x1; i++) g += `M${r(X(i))} 0V${r(H)}`; for (let i = Math.ceil(y0); i <= y1; i++) g += `M0 ${r(Y(i))}H${W}`; nen += `<path d="${g}" class="o"/>`; nhan += (x1 > 1 ? chu(X(1), Y(0) + 16, "1") : "") + (y1 > 1 ? chu(X(0) - 6, Y(1) + 5, "1", "end") : ""); }
  if (lay("mien").length) {
    let P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    for (const b of lay("mien")[0].split(/\s+/)) {
      const [, l, d, p] = b.match(/^(.+?)(<=|>=)(.+)$/), v = [0, 0, 0];
      for (const [u, k] of [[l, 1], [p, -1]]) for (const m of u.matchAll(/([+-]?)(\d*\.?\d*)([xy]?)/g)) if (m[0]) v["xy".indexOf(m[3]) < 0 || !m[3] ? 2 : "xy".indexOf(m[3])] += k * (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : +m[2]);
      const h = q => (v[0] * q[0] + v[1] * q[1] + v[2]) * (d === "<=" ? -1 : 1), Q = [];
      P.forEach((a, i) => { const c = P[(i + 1) % P.length], ha = h(a), hc = h(c); if (ha >= 0) Q.push(a); if (ha * hc < 0) { const k = ha / (ha - hc); Q.push([a[0] + k * (c[0] - a[0]), a[1] + k * (c[1] - a[1])]); } }); P = Q;
      const E = Math.abs(v[1]) > 1e-9 ? [x0, x1].map(x => [x, -(v[0] * x + v[2]) / v[1]]) : [y0, y1].map(y => [-v[2] / v[0], y]);
      tren += `<path d="M${E.map(q => r(X(q[0])) + " " + r(Y(q[1]))).join("L")}" class="chinh"/>`;
    }
    mau += `<pattern id="g${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" class="soc"/></pattern>`;
    nen += `<path d="M0 0H${W}V${r(H)}H0z${P.length ? "M" + P.map(q => r(X(q[0])) + " " + r(Y(q[1]))).join("L") + "z" : ""}" fill-rule="evenodd" style="fill:url(#g${id});stroke:none"/>`;
  }
  for (const b of lay("to")) { const [a, c] = khoang(b), f = bieuThuc(lay("f")[0].split("@")[0]), g = lay("g").length ? bieuThuc(lay("g")[0].split("@")[0]) : () => 0, L = [...Array(81)].map((_, i) => a + (c - a) * i / 80); nen += `<path d="M${[...L.map(x => [x, f(x)]), ...L.reverse().map(x => [x, g(x)])].map(q => r(X(q[0])) + " " + r(Y(q[1]))).join("L")}z" class="vung"/>`; }
  for (const b of lay("tron")) { const [a, c, k] = so2(b); tren += `<ellipse cx="${r(X(a))}" cy="${r(Y(c))}" rx="${r(k * ux)}" ry="${r(k * uy)}" class="chinh kin"/>`; }
  for (const b of lay("elip")) { const [a, c] = so2(b); tren += `<ellipse cx="${r(X(0))}" cy="${r(Y(0))}" rx="${r(a * ux)}" ry="${r(c * uy)}" class="chinh kin"/>`; }
  for (const b of lay("cung")) { const [a, c, k, p, q] = so2(b); tren += `<path d="M${[...Array(91)].map((_, i) => { const g = (p + (q - p) * i / 90) * Math.PI / 180; return r(X(a + k * Math.cos(g))) + " " + r(Y(c + k * Math.sin(g))); }).join("L")}" class="chinh"/>`; }
  for (const b of lay("hyp")) { const [a, c] = so2(b); for (const d of [1, -1]) tren += `<path d="M${[...Array(61)].map((_, i) => { const g = -2.6 + 5.2 * i / 60; return r(X(d * a * Math.cosh(g))) + " " + r(Y(c * Math.sinh(g))); }).join("L")}" class="chinh"/>`; }
  for (const [k, l] of [["doan", "net"], ["gach", "giong"]]) for (const b of lay(k)) { const P = capDiem(b); for (let i = 0; i + 1 < P.length; i += 2) tren += `<path d="M${r(X(P[i][0]))} ${r(Y(P[i][1]))}L${r(X(P[i + 1][0]))} ${r(Y(P[i + 1][1]))}" class="${l}"/>`; }
  for (const b of lay("vec")) for (const m of b.matchAll(/(\([^()]+\)\([^()]+\))(?::(\S+))?/g)) { const [p, q] = capDiem(m[1]).map(z => [X(z[0]), Y(z[1])]); tren += muiTen(p, q); if (m[2]) nhan += chu((p[0] + q[0]) / 2 - 9 * Math.sign(q[1] - p[1] || 1) * -1, (p[1] + q[1]) / 2 - 7, m[2], "middle", "ng"); }
  for (const b of lay("ten")) for (const m of b.matchAll(/([A-Z]\d?'?)\(([^(),]+),([^(),]+)\)/g)) { const a = bieuThuc(m[2])(0), c = bieuThuc(m[3])(0); tren += `<circle cx="${r(X(a))}" cy="${r(Y(c))}" r="3.4" class="cham"/>`; nhan += chu(X(a) + (a < 0 ? -7 : 7), Y(c) + (c < 0 ? 17 : -7), m[1], a < 0 ? "end" : "start", "ng"); }
  for (const p of capDiem(lay("lo").join(" "))) nhan += `<circle cx="${r(X(p[0]))}" cy="${r(Y(p[1]))}" r="3.8" class="rong"/>`;
  for (const p of capDiem(lay("cham").join(" "))) nhan += `<circle cx="${r(X(p[0]))}" cy="${r(Y(p[1]))}" r="3.4" class="cham"/>`;
  for (const b of lay("vachx")) for (const p of b.split(/\s+/)) { const [v, l] = p.split(":"), a = bieuThuc(v)(0); nen += `<path d="M${r(X(a))} ${r(Y(0) - 4)}v8" class="truc"/>`; const g = lay("f").length ? bieuThuc(lay("f")[0].split("@")[0]) : null, z = g && Math.abs(g(a)) < 1e-3 ? Math.sign(g(a + .01) - g(a - .01)) : 0; nhan += chu(X(a) + 5 * z, Y(0) + 18, l, z > 0 ? "start" : z < 0 ? "end" : "middle"); }
  for (const b of lay("vachy")) for (const p of b.split(/\s+/)) { const [v, l] = p.split(":"), a = bieuThuc(v)(0); nen += `<path d="M${r(X(0) - 4)} ${r(Y(a))}h8" class="truc"/>`; nhan += chu(X(0) - 8, Y(a) + 5, l, "end"); }
  for (const b of lay("nhan")) for (const m of b.matchAll(/\(([^(),]+),([^(),]+)\):(\S+)/g)) nhan += chu(X(bieuThuc(m[1])(0)), Y(bieuThuc(m[2])(0)) + 5, m[3].replace(/_/g, " "));
  for (const v of dung) { nen += `<path d="M${r(X(v))} 0V${r(H)}" class="tc"/>`; if (Math.abs(v) > 1e-9) nhan += chu(X(v) + (v < 0 ? -5 : 5), Y(0) + 16, soDep(v), v < 0 ? "end" : "start"); }
  for (const v of ngang) { nen += `<path d="M0 ${r(Y(v))}H${W}" class="tc"/>`; if (Math.abs(v) > 1e-9) nhan += chu(X(0) - 6, Y(v) - 5, soDep(v), "end"); }
  for (const b of lay("xien")) nen += duong(b, "tc");
  for (const b of lay("g")) tren += duong(b, "phu"); for (const b of lay("f")) tren += duong(b, "chinh");
  const daX = new Set(dung.map(v => soDep(v))), daY = new Set(ngang.map(v => soDep(v)));
  for (const m of lay("diem").join(" ").matchAll(/\(([^(),]+),([^(),]+)\)/g)) {
    const a = bieuThuc(m[1])(0), b = bieuThuc(m[2])(0);
    nen += `<path d="M${r(X(a))} ${r(Y(0))}V${r(Y(b))}H${r(X(0))}" class="giong"/>`; tren += `<circle cx="${r(X(a))}" cy="${r(Y(b))}" r="3.4" class="cham"/>`;
    if (a && !daX.has(soDep(a))) { daX.add(soDep(a)); if (!b && lay("f").length) { const f = bieuThuc(lay("f")[0].split("@")[0]), len = f(a + 1e-3) > f(a - 1e-3); nhan += chu(X(a) + (len ? 6 : -6), Y(0) + 17, soDep(a), len ? "start" : "end"); } else if (!b && (lay("hyp").length || lay("elip").length)) { const p = (lay("hyp").length ? -1 : 1) * Math.sign(a); nhan += chu(X(a) + 6 * p, Y(0) + 17, soDep(a), p > 0 ? "start" : "end"); } else nhan += chu(X(a), b < 0 ? Y(0) - 7 : Y(0) + 17, soDep(a)); }
    if (b && !daY.has(soDep(b))) { daY.add(soDep(b)); const tren0 = !a && lay("f").length && bieuThuc(lay("f")[0].split("@")[0])(.05) < b; nhan += !a ? chu(X(0) + 7, Y(b) + (tren0 ? -7 : 18), soDep(b), "start") : a < 0 ? chu(X(0) + 7, Y(b) + (b > 0 ? -4 : 14), soDep(b), "start") : chu(X(0) - 7, Y(b) + 5, soDep(b), "end"); }
  }
  const tx = Math.max(0, Math.min(H, Y(0))), ty = Math.max(0, Math.min(W, X(0)));
  const truc = `<path d="M0 ${r(tx)}H${W}M${r(ty)} ${r(H)}V0" class="truc"/><path d="M${W + 9} ${r(tx)}l-10 -4.5v9zM${r(ty)} -9l-4.5 10h9z" class="mui"/>`;
  const [tx1, ty1] = (lay("truc")[0] || "x;y").split(";"), le = ty < 40 ? 44 : 12;
  return `<svg viewBox="${-le} -20 ${W + 24 + le} ${r(H + 30)}" class="dothi" role="img" aria-label="Đồ thị hàm số"><defs><clipPath id="${id}"><rect width="${W}" height="${r(H)}"/></clipPath>${mau}</defs>${truc}<g clip-path="url(#${id})">${nen}${tren}</g>${nhan}${chu(W + 12, tx + 17, tx1, "middle", "ng")}${chu(ty - 14, -5, ty1, "middle", "ng")}${chu(ty - 9, tx + 16, "O", "middle", "ng")}</svg>`;
}
function veBBT(ts) {
  const lay = k => (ts.find(t => t[0] === k) || [0, ""])[1].split(",").map(t => t.trim()), x = lay("x"), d = lay("y'"), y = lay("y"), n = x.length;
  if (d.length !== 2 * n - 3 || y.length !== n) throw Error(`bảng biến thiên có ${n} giá trị x thì y' cần ${2 * n - 3} mục, y cần ${n} mục`);
  const L = 44, o = n > 4 ? 78 : n > 3 ? 92 : 112, W = L + (n - 1) * o + 56, X = i => L + 28 + i * o, h1 = 34, h2 = 66, H = 178, cao = h2 + 24, thap = H - 12, giua = (cao + thap) / 2;
  const chu = (a, b, t, l = "", nc = "middle") => `<text x="${a}" y="${b}" text-anchor="${nc}" class="${l}">${thoat(t.replace(/-/g, "−"))}</text>`;
  let g = "", b = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" class="vien"/><path d="M1 ${h1}H${W - 1}M1 ${h2}H${W - 1}M${L} 1V${H - 1}" class="vien"/>` + chu(L / 2, 23, "x", "ng") + chu(L / 2, 55, "y′", "ng") + chu(L / 2, giua + 5, "y", "ng");
  x.forEach((t, i) => b += chu(X(i), 23, t));
  const dau = i => d[2 * i], dut = i => i > 0 && i < n - 1 && d[2 * i - 1] === "||";
  const cuoi = i => dau(i) === "+" ? cao : thap, dauK = i => dau(i) === "+" ? thap : cao;
  const muc = i => { const a = i > 0 ? cuoi(i - 1) : null, c = i < n - 1 ? dauK(i) : null; return a === null ? c : c === null || a === c ? a : giua; };
  for (let i = 0; i < n; i++) {
    if (i < n - 1) b += chu((X(i) + X(i + 1)) / 2, 55, dau(i) === "-" ? "−" : "+");
    if (dut(i)) { const [p, q] = y[i].split("||").map(t => t.trim()); g += `<path d="M${X(i) - 2} ${h1}V${H - 1}M${X(i) + 2} ${h1}V${H - 1}" class="vien"/>` + chu(X(i) - 7, cuoi(i - 1), p, "", "end") + chu(X(i) + 7, dauK(i), q, "", "start"); }
    else { if (i && i < n - 1) b += chu(X(i), 55, d[2 * i - 1]); b += chu(X(i), muc(i), y[i]); }
  }
  for (let i = 0; i < n - 1; i++) {
    const xa = k => dut(k) ? 44 : Math.max(20, 4.2 * y[k].length + 5), a = X(i) + xa(i), c = X(i + 1) - xa(i + 1), p = (dut(i) ? dauK(i) : muc(i)) - 5, q = (dut(i + 1) ? cuoi(i) : muc(i + 1)) - 5, k = Math.atan2(q - p, c - a);
    const m = [c - 9 * Math.cos(k - .4), q - 9 * Math.sin(k - .4), c - 9 * Math.cos(k + .4), q - 9 * Math.sin(k + .4)].map(v => v.toFixed(1));
    b += `<path d="M${a} ${p}L${c} ${q}" class="tenn"/><path d="M${c} ${q}L${m[0]} ${m[1]}L${m[2]} ${m[3]}z" class="mui"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W * 1.15)}px" class="bbt" role="img" aria-label="Bảng biến thiên">${b}${g}</svg>`;
}
const muiTen = (p, q, l = "vt") => { const k = Math.atan2(q[1] - p[1], q[0] - p[0]), f = v => v.toFixed(1); return `<path d="M${f(p[0])} ${f(p[1])}L${f(q[0] - 7 * Math.cos(k))} ${f(q[1] - 7 * Math.sin(k))}" class="${l}"/><path d="M${f(q[0])} ${f(q[1])}L${f(q[0] - 12 * Math.cos(k - .35))} ${f(q[1] - 12 * Math.sin(k - .35))}L${f(q[0] - 12 * Math.cos(k + .35))} ${f(q[1] - 12 * Math.sin(k + .35))}z" class="muivt"/>`; };
/* Khối mẫu: tọa độ trên hình vẽ; đỉnh khuất nằm phía sau nên các cạnh qua nó vẽ nét đứt */
const DAY4 = { A: [95, 160], B: [30, 218], C: [205, 218], D: [270, 160] }, HOP = Object.fromEntries(Object.entries(DAY4).flatMap(([k, [x, y]]) => [[k, [x, y]], [k + "'", [x, y - 125]]]));
const KHOI_HINH = {
  chop: [{ S: [95, 15], ...DAY4 }, "SB SC SD BC CD", "SA AB AD"], chopb: [{ S: [125, 12], ...DAY4 }, "SB SC SD BC CD", "SA AB AD"], chopdeu: [{ S: [150, 12], ...DAY4 }, "SB SC SD BC CD", "SA AB AD"],
  chop3: [{ S: [35, 15], A: [35, 150], B: [120, 215], C: [270, 150] }, "SA SB SC AB BC", "AC"], chop3b: [{ S: [130, 12], A: [30, 150], B: [115, 215], C: [270, 150] }, "SA SB SC AB BC", "AC"],
  tudien: [{ A: [125, 12], B: [30, 150], C: [110, 215], D: [270, 150] }, "AB AC AD BC CD", "BD"],
  hop: [HOP, "BC CD BB' CC' DD' A'B' B'C' C'D' A'D'", "AB AD AA'"],
  langtru: [{ A: [35, 170], B: [115, 220], C: [240, 170], "A'": [35, 40], "B'": [115, 90], "C'": [240, 40] }, "AB BC AA' BB' CC' A'B' B'C' A'C'", "AC"],
  oxyz: [Object.fromEntries(Object.entries(HOP).map(([k, v]) => [({ A: "O", B: "A", C: "B", D: "C" })[k[0]] + k.slice(1), v])), "AB BC AA' BB' CC' O'A' A'B' B'C' O'C'", "OA OC OO'"]
};
const tachDiem = t => t.match(/[A-Z]\d?'?/g) || [];
function veHinhHoc(ts) {
  const lay = k => ts.filter(t => t[0] === k).map(t => t[1]), khoi = lay("khoi")[0]; let P = {}, net = lay("net").join(" "), dut = lay("dut").join(" "); const them = [];
  if (khoi) { if (!KHOI_HINH[khoi]) throw Error("không có khối " + khoi); const k = KHOI_HINH[khoi]; P = { ...k[0] }; net = k[1] + " " + net; dut = k[2] + " " + dut; }
  else {
    const T = ts.filter(t => /^[A-Z]\d?'?$/.test(t[0]) && /^-?[\d.]+,-?[\d.]+$/.test(t[1])).map(([k, v]) => [k, ...v.split(",").map(Number)]), mx = Math.min(...T.map(t => t[1])), my = Math.max(...T.map(t => t[2])), R = Math.max(...T.map(t => t[1])) - mx, C = my - Math.min(...T.map(t => t[2])), tl = Math.min(250 / (R || 1), 185 / (C || .01));
    for (const [k, x, y] of T) P[k] = [(x - mx) * tl, (my - y) * tl];
  }
  for (const [k, v] of ts) if (/^[A-Z]\d?'?$/.test(k) && !P[k]) {
    const m = v.match(/^(?:tb )?([A-Z]\d?'?)([A-Z]\d?'?)(?::([\d.]+))?$/); if (!m) throw Error("không hiểu điểm " + k + "=" + v);
    const a = ld(P, m[1]), b = ld(P, m[2]), t = m[3] ? +m[3] : .5; P[k] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; them.push(k);
  }
  const cap = t => t.split(/\s+/).filter(Boolean).map(tachDiem), f = v => v.toFixed(1), g0 = Object.values(P), tam = [0, 1].map(i => g0.reduce((s, p) => s + p[i], 0) / g0.length), chu = (x, y, t, l = "") => `<text x="${f(x)}" y="${f(y + 6)}" text-anchor="middle" class="nen ${l}">${thoat(t)}</text>`, huong = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
  let o = "", n = "";
  for (const b of lay("to")) for (const c of cap(b)) o += `<path d="M${c.map(k => ld(P, k).map(f).join(" ")).join("L")}z" class="vung"/>`;
  for (const b of lay("tron")) { const [k, q] = tachDiem(b); const a = ld(P, k), c = ld(P, q); const bk = Math.hypot(a[0] - c[0], a[1] - c[1]); g0.push([a[0] - bk, a[1] - bk], [a[0] + bk, a[1] + bk]); o += `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(bk)}" class="kin"/>`; }
  for (const [a, b] of cap(dut)) o += `<path d="M${ld(P, a).map(f).join(" ")}L${ld(P, b).map(f).join(" ")}" class="khuat"/>`;
  for (const [a, b] of cap(net)) o += `<path d="M${ld(P, a).map(f).join(" ")}L${ld(P, b).map(f).join(" ")}" class="net"/>`;
  for (const b of lay("vec")) for (const [p, q] of cap(b)) o += muiTen(ld(P, p), ld(P, q));
  for (const b of lay("vuong")) for (const [a, k, c] of cap(b)) { const p = ld(P, k), u = huong(p, ld(P, a)), v = huong(p, ld(P, c)), d = 11; o += `<path d="M${f(p[0] + u[0] * d)} ${f(p[1] + u[1] * d)}L${f(p[0] + (u[0] + v[0]) * d)} ${f(p[1] + (u[1] + v[1]) * d)}L${f(p[0] + v[0] * d)} ${f(p[1] + v[1] * d)}" class="net"/>`; }
  for (const b of lay("goc")) for (const m of b.split(/\s+/)) { const [t, l] = m.split(":"), [a, k, c] = tachDiem(t), p = ld(P, k), u = huong(p, ld(P, a)), v = huong(p, ld(P, c)), d = 26, w = [u[0] + v[0], u[1] + v[1]], e = Math.hypot(...w) || 1; o += `<path d="M${f(p[0] + u[0] * d)} ${f(p[1] + u[1] * d)}A${d} ${d} 0 0 ${u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0} ${f(p[0] + v[0] * d)} ${f(p[1] + v[1] * d)}" class="cung"/>`; if (l) n += chu(p[0] + w[0] / e * 44, p[1] + w[1] / e * 42, l); }
  for (const b of lay("nhan")) for (const m of b.split(/\s+/)) { const [t, l] = m.split(":"), [a, c] = tachDiem(t).map(k => ld(P, k)), q = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], u = huong(a, c); let v = [-u[1], u[0]]; if (v[0] * (q[0] - tam[0]) + v[1] * (q[1] - tam[1]) < 0) v = [-v[0], -v[1]]; n += chu(q[0] + v[0] * (13 + 5 * l.length * Math.abs(v[0])), q[1] + v[1] * 14, l.replace(/_/g, " ")); }
  for (const b of lay("ghi")) for (const m of b.split(/\s+/)) { const i = m.indexOf(":"), p = ld(P, m.slice(0, i)); n += chu(p[0], p[1], m.slice(i + 1).replace(/_/g, " ")); }
  const giau = lay("an").join(" ").split(/\s+/), thang = g0.every(p => Math.abs(p[1] - g0[0][1]) < 1);
  for (const [k, p] of Object.entries(P)) { if (giau.includes(k)) continue; let v = huong(tam, p); if (thang) v = [0, 1]; else if (Math.hypot(p[0] - tam[0], p[1] - tam[1]) < 24 || k === "O" && khoi !== "oxyz") v = [.25, 1]; if (khoi === "oxyz" && k === "O") v = [.9, .75]; if (khoi === "oxyz" && k === "O'") v = [-1, -.3]; if (khoi && k === "A" && !/3|tudien|langtru/.test(khoi)) v = [-.9, -.25]; if (khoi === "hop" && k === "C'" || khoi === "oxyz" && k === "B'") v = [-.35, -.9]; if (khoi === "langtru" && k === "B'") v = [1, .8]; if (khoi === "hop" && k === "A'") v = [-1, -.3]; n += chu(p[0] + v[0] * 14, p[1] + v[1] * 14, k.replace("'", "′"), "ng"); if (them.includes(k) || !khoi) o += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.6" class="cham"/>`; }
  if (khoi === "oxyz") { for (const [k, l] of [["A", "x"], ["C", "y"], ["O'", "z"]]) { const p = P[k], u = huong(P.O, p), q = [p[0] + u[0] * 40, p[1] + u[1] * 34]; o += muiTen(p, q, "net").replace("muivt", "mui"); n += chu(q[0] + (l === "z" ? 14 : 0), q[1] + (l === "z" ? 4 : 13), l, "ng"); } g0.push([-8, 250], [310, 160], [95, -4]); }
  const x = g0.map(p => p[0]), y = g0.map(p => p[1]), le = lay("nhan").length ? 50 : 34, a = Math.min(...x) - le, b = Math.min(...y) - 26, W = Math.max(...x) + le - a, H = Math.max(...y) + 30 - b;
  return `<svg viewBox="${f(a)} ${f(b)} ${f(W)} ${f(H)}" style="max-width:${Math.round(W)}px" class="hh" role="img" aria-label="Hình vẽ">${o}${n}</svg>`;
}
const ld = (P, k) => { if (!P[k]) throw Error("chưa có điểm " + k); return P[k]; };
function veCot(ts) {
  const lay = k => (ts.find(t => t[0] === k) || [0, ""])[1], n = lay("n").split(/,\s+/), g = lay("gt").split(/,\s*/).map(Number), o = Math.max(n.length > 7 ? 34 : 52, 260 / n.length), W = o * n.length, M = Math.max(...g), H = 150; if (n.length !== g.length || g.some(isNaN)) throw Error("số nhóm và số giá trị phải bằng nhau");
  return `<svg viewBox="-30 -26 ${W + 50} ${H + 56}" class="dothi" role="img" aria-label="Biểu đồ tần số">${g.map((v, i) => `<rect x="${i * o}" y="${H - v / M * H}" width="${o}" height="${v / M * H}" class="cotb"/><text x="${i * o + o / 2}" y="${H - v / M * H - 6}" text-anchor="middle">${soDep(v)}</text><text x="${i * o + o / 2}" y="${H + 18}" text-anchor="middle" style="font-size:13px">${thoat(n[i])}</text>`).join("")}<path d="M0 -14V${H}H${W + 12}" class="truc"/></svg>`;
}
/* Biểu đồ số liệu: [[bieudo | loai=duong | ngang=Thời gian (s) | doc=Nhiệt độ (°C) | x=0,1,2 | Mẫu A=1,2.5,4 | Mẫu B=2,3,5 | ymin=0]]. loai: duong (đường gấp khúc) hoặc cot. Số thập phân dùng dấu chấm */
function veBieuDo(ts) {
  const lay = (k, md = "") => (ts.find(t => t[0] === k) || [0, md])[1], cot = lay("loai") === "cot", X = lay("x").split(","), day = ts.filter(([k]) => !["loai", "ngang", "doc", "x", "ymin", "ymax"].includes(k)).map(([k, v]) => [k, v.split(",").map(Number)]);
  if (!day.length || day.some(([, v]) => v.length !== X.length || v.some(isNaN))) throw Error("số giá trị trên hai trục phải bằng nhau");
  const xs = X.map(Number), so_ = !cot && !xs.some(isNaN), tat = day.flatMap(d => d[1]), lon = Math.max(...tat), nho_ = lay("ymin") !== "" ? +lay("ymin") : Math.min(0, ...tat);
  const buoc = b => { const m = Math.pow(10, Math.floor(Math.log10(b))); return [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= b * .999); }, st = buoc((lon - nho_) / 5 || 1), y0 = Math.floor(nho_ / st + 1e-9) * st, y1 = Math.ceil(lon / st - 1e-9) * st;
  const W = 360, H = 210, py = v => H - (v - y0) / (y1 - y0) * H, n = X.length, o = W / n, a = xs[0], b = xs[n - 1], px = i => so_ ? 14 + (xs[i] - a) / (b - a) * (W - 28) : o * (i + .5);
  const chuSo = v => (Math.abs(v) >= 1000 ? String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ".") : String(+v.toFixed(3)).replace(".", ",")).replace("-", "−");
  let g = "", c = "", d = ""; for (let v = y0; v <= y1 + st / 1e3; v += st) { g += `<path d="M0 ${f1(py(v))}H${W}" class="o"/><text x="-7" y="${f1(py(v) + 4.5)}" text-anchor="end">${chuSo(+v.toFixed(9))}</text>`; }
  const thua = Math.ceil(n * Math.max(...X.map(t => t.trim().length)) * 8.4 / W); X.forEach((t, i) => { if (i % thua === 0 || i === n - 1 && i % thua > thua / 2) c += `<text x="${f1(px(i))}" y="${H + 19}" text-anchor="middle">${thoat(so_ && !(+t >= 1900 && +t <= 2100 && /Năm/.test(lay("ngang"))) ? chuSo(+t) : t.trim())}</text>`; if (!cot) c += `<path d="M${f1(px(i))} ${H}v5" class="truc"/>`; });
  const diem = (j, x, y) => j % 3 === 0 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="4" class="bd${j % 4}"/>` : j % 3 === 1 ? `<rect x="${f1(x - 4)}" y="${f1(y - 4)}" width="8" height="8" class="bd${j % 4}"/>` : `<path d="M${f1(x)} ${f1(y - 5.5)}l5.4 9.4h-10.8z" class="bd${j % 4}"/>`;
  day.forEach(([, v], j) => { if (cot) { const r = Math.min(34, o * .76 / day.length), x0 = i => px(i) + (j - day.length / 2) * r; v.forEach((q, i) => { const y = Math.min(py(q), py(Math.max(0, y0))), h = Math.abs(py(q) - py(Math.max(0, y0))); d += `<rect x="${f1(x0(i))}" y="${f1(y)}" width="${f1(r - 2)}" height="${f1(h)}" class="cot${j % 4}"/>${day.length < 3 ? `<text x="${f1(x0(i) + r / 2 - 1)}" y="${f1(y - 5)}" text-anchor="middle">${chuSo(q)}</text>` : ""}`; }); }
    else d += `<path d="M${v.map((q, i) => f1(px(i)) + " " + f1(py(q))).join("L")}" class="dg${j % 4}"/>${v.map((q, i) => diem(j, px(i), py(q))).join("")}`; });
  const cg = day.length > 1 ? `<span class="bdchu">${day.map(([k], j) => `<span><svg viewBox="0 0 34 14" width="34" height="14" aria-hidden="true">${cot ? `<rect x="8" y="1" width="16" height="12" class="cot${j % 4}"/>` : `<path d="M1 7H33" class="dg${j % 4}"/>${diem(j, 17, 7)}`}</svg>${thoat(k)}</span>`).join("")}</span>` : "";
  return `<span class="bddoc">${thoat(lay("doc"))}</span><svg viewBox="-52 -20 ${W + 66} ${H + 46}" class="bieudo" role="img" aria-label="Biểu đồ ${thoat(lay("doc"))} theo ${thoat(lay("ngang"))}">${g}${d}<path d="M0 -8V${H}H${W}" class="truc"/>${c}</svg><span class="bdngang">${thoat(lay("ngang"))}</span>${cg}`;
}
const f1 = n => Math.round(n * 10) / 10;
/* Trả về SVG, hoặc báo lỗi rõ ràng để người soạn sửa */
function veHinh(dong) {
  const a = dong.match(/^\s*anh \| (hsg\/[\w-]+\.png) \| (\d+)\s*$/); if (a) return `<span class="hinh anh"><img src="${a[1]}" width="${a[2]}" alt="Hình vẽ của bài" loading="lazy"></span>`;
  try { const m = dong.match(/^\s*(dothi|bbt|hinh|cot|bieudo)\s*\|\s([\s\S]*)$/); if (!m) throw Error("không hiểu loại hình"); const h = ({ bbt: veBBT, dothi: veDoThi, hinh: veHinhHoc, cot: veCot, bieudo: veBieuDo })[m[1]](thamSo(m[2])); return `<span class="hinh">${h}</span>`; }
  catch (e) { return `<span class="hinh sai">Hình chưa vẽ được: ${thoat(e.message)}</span>`; }
}
if (typeof module !== "undefined") module.exports = { bieuThuc, veHinh };
