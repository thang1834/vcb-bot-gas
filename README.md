# Hướng Dẫn Cài Đặt & Cập Nhật VCB Telegram Bot (Google Apps Script)

Bot này được viết 100% bằng Google Apps Script, sử dụng Google Sheets làm cơ sở dữ liệu và tích hợp API VietQR để thanh toán tự động.

## Cấu trúc thư mục Database (Google Sheets)
Bạn cần tạo các tab sau trong Google Sheets:
1. **Users**: Quản lý người dùng (ID, Tên, Username, Ngày tham gia, Ngôn ngữ, Số dư ví).
2. **Products**: Danh sách sản phẩm (ID, Tên, Giá, Trạng thái, Tên Sheet Kho).
3. **Orders**: Lịch sử đơn hàng (Mã đơn, ID Khách, ID Sản phẩm, Số lượng, Tổng tiền, Mã thanh toán, Trạng thái, Thời gian).
4. **Các kho (VD: GPT, Quizlet)**: Chứa tài khoản bán (ID Kho, ID Sản phẩm, Thông tin tài khoản, Trạng thái, Mã đơn, ID Khách, Ngày giao).

## Cách lấy các thông số bảo mật
* BOT_TOKEN: Lấy từ @BotFather trên Telegram.
* VCB_ACC: Số tài khoản Vietcombank của bạn.
* VCB_USER: Số điện thoại đăng nhập App VCB.
* VCB_PASS: Mật khẩu đăng nhập App VCB.

## QUAN TRỌNG: Quy trình Cập Nhật Code (Triển khai Webhook)
Mỗi khi bạn copy code mới hoặc sửa code, bạn BẮT BUỘC phải làm chuẩn 4 bước sau để Telegram nhận được code mới. Rất nhiều lỗi phát sinh do làm sai quy trình này khiến Bot vẫn chạy code cũ.

Bước 1: Bấm chữ Triển khai (Deploy) ở góc trên bên phải -> Chọn Quản lý bản triển khai (Manage deployments).
Bước 2: Bấm vào biểu tượng cây bút chì (Chỉnh sửa).
Bước 3: Ở mục Phiên bản (Version), click vào menu thả xuống và BẮT BUỘC chọn "Phiên bản mới" (New version). 
Bước 4: Bấm Triển khai.

Sau khi triển khai xong, copy đường link Web App.
Bước 5: Vào Cài đặt dự án (Bánh răng) -> Thêm biến WEBHOOK_URL và dán link vừa copy vào.
Bước 6: Mở file Bot.gs, chọn hàm setWebhook và bấm Chạy.

## Cách xử lý khi Bot bị treo, không phản hồi
* Nếu bấm nút In-line hoạt động nhưng gõ lệnh bị ngơ: 100% là do bạn chưa Cập nhật Phiên bản mới (làm lại Bước 1-4 ở trên).
* Nếu không hiện mã QR: Kiểm tra xem biến VCB_ACC trong Cài đặt dự án đã có chưa.
* Nếu bị kẹt lệnh cũ: Chạy lại hàm setWebhook trong Bot.gs, hệ thống sẽ tự dọn dẹp các lệnh đang treo.
