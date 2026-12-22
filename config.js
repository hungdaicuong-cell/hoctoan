/* CHỈ SỬA FILE NÀY. Để trống firebase thì app chạy ở chế độ dùng thử. */
window.CAU_HINH = {
  tenApp: "Học toán thầy Hưng CMA",
  tenThay: "Thầy Hưng CMA",

  // Gmail của thầy (viết thường). Phải trùng với email trong firestore-rules.txt
  emailGiaoVien: "",

  // Dán các giá trị Firebase cấp vào giữa các dấu nháy
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  },

  // Link gia sư AI (kết thúc bằng /exec). Để trống thì nút hỏi gia sư được ẩn
  linkGiaSu: ""
};
