# Hướng dẫn Cài đặt Bot Bán Hàng Serverless (Google Apps Script)

Thư mục này chứa toàn bộ mã nguồn để chạy Bot Telegram hoàn toàn miễn phí trên Google Apps Script, kết hợp tự động check API Vietcombank.

## Bước 1: Tạo Database (Google Sheets)
1. Tạo một file Google Sheets mới.
2. Tạo 4 trang tính (tabs) với tên chính xác như sau:
   - **Config**: Cột A là Key (BOT_TOKEN, VCB_USER, VCB_PASS, VCB_ACC, ADMIN_ID). Cột B là Value tương ứng.
   - **Products**: Cột A (ID), Cột B (Tên SP), Cột C (Giá - số nguyên), Cột D (Trạng thái - chữ "Active").
   - **Stock**: Cột A (ID_Tự_Tạo), Cột B (Product_ID khớp với sheet Products), Cột C (Dữ liệu tài khoản), Cột D (Trạng thái - điền "Available"). Cột E, F, G để trống (Bot sẽ tự điền khi bán).
   - **Orders**: Tạo các tiêu đề cột (Order_ID, User_ID, Product_ID, Qty, Total, Payment_Code, Status, Date). Để trống các dòng dưới.

## Bước 2: Cài đặt Apps Script
1. Trên Google Sheets, bấm **Tiện ích mở rộng (Extensions) -> Apps Script**.
2. Copy toàn bộ các file `.gs` trong thư mục này (Config.gs, DB.gs, Bot.gs, Menu.gs, VCB.gs, AutoCheck.gs) vào dự án Apps Script.
3. **Quan trọng:** File `VCB.gs` cần 2 thư viện là `CryptoJS` và `JSEncrypt`.
   - Bạn cần add thư viện thông qua Script ID (tìm Script ID của CryptoJS và JSEncrypt cho GAS trên mạng).
   - Hoặc đơn giản nhất: Tạo thêm 1 file `Lib.gs` và copy mã nguồn đã nén (minified) của CryptoJS và JSEncrypt thả vào đó.

## Bước 3: Triển khai Bot (Deploy Webhook)
1. Bấm nút **Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment)**.
2. Chọn loại: **Ứng dụng Web (Web app)**.
3. Thiết lập:
   - Chạy với tư cách: **Tôi (You)**.
   - Ai có quyền truy cập: **Bất kỳ ai (Anyone)**.
4. Bấm Triển khai và copy **URL Ứng dụng web (Web App URL)**.
5. Mở file `Bot.gs`, tìm đến hàm `setWebhook()`, dán URL vừa copy vào biến `webAppUrl`.
6. Chọn hàm `setWebhook` trên thanh công cụ và bấm **Chạy (Run)** để kết nối Bot với Telegram.

## Bước 4: Cài đặt Trigger (Cron tự động check VCB)
1. Nhìn sang menu bên trái màn hình Apps Script, biểu tượng đồng hồ báo thức **(Kích hoạt / Triggers)**.
2. Bấm **Thêm trình kích hoạt (Add Trigger)**.
3. Chọn hàm cần chạy: `autoCheckAndDeliver`.
4. Chọn nguồn sự kiện: **Theo thời gian (Time-driven)**.
5. Loại kích hoạt: **Bộ đếm thời gian theo phút (Minutes timer)** -> Chọn **Mỗi phút (Every minute)**.
6. Lưu lại. Trình duyệt có thể hỏi quyền truy cập, bạn bấm Cho phép (Advanced -> Go to...).

**Hoàn tất!** Giờ bạn có thể mở Telegram, chat `/start` với bot và test thử quy trình mua hàng.
