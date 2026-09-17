// Config.gs
// Lấy cấu hình từ Script Properties (Bảo mật cao, thay thế cho Sheet Config)

function getConfig() {
  // Lấy toàn bộ Secret Keys đã cài đặt trong Cài đặt dự án
  var scriptProps = PropertiesService.getScriptProperties().getProperties();
  return scriptProps;
}

var CONFIG = getConfig();

// HƯỚNG DẪN CÀI ĐẶT SECRET KEY:
// 1. Mở giao diện Apps Script.
// 2. Nhìn sang menu bên trái, bấm vào biểu tượng Bánh răng (Cài đặt dự án / Project Settings).
// 3. Cuộn xuống phần "Thuộc tính tập lệnh" (Script Properties) -> Bấm "Thêm thuộc tính".
// 4. Thêm các cặp Key - Value sau:
//    - BOT_TOKEN : <Token của Bot>
//    - VCB_USER  : <SĐT đăng nhập VCB>
//    - VCB_PASS  : <Mật khẩu VCB>
//    - VCB_ACC   : <Số tài khoản VCB>
//    - ADMIN_ID  : <ID Telegram của bạn>
