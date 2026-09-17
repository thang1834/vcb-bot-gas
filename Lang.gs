// Lang.gs
// Từ điển đa ngôn ngữ (Tiếng Việt & English)

var LANG = {
  vi: {
    CHOOSE_LANG: "🇻🇳 Vui lòng chọn ngôn ngữ của bạn:\n🇬🇧 Please select your language:",
    WELCOME: "👋 Chào mừng bạn đến với Shop!\n\nGõ /product để xem danh sách sản phẩm.\nGõ /wallet để xem số dư.\nGõ /language để cài đặt ngôn ngữ.",
    NO_PRODUCTS: "❌ Hiện tại không có sản phẩm nào.",
    PRODUCT_LIST_TITLE: "📦 <b>DANH SÁCH SẢN PHẨM</b>\n👇 Chọn sản phẩm bạn muốn mua:",
    REFRESH: "🔄 Làm mới",
    OUT_OF_STOCK: "❌ Rất tiếc, sản phẩm này đã hết hàng.",
    BACK: "↩️ Quay lại",
    CANCEL: "❌ Hủy",
    CANCELLED: "❌ Đã hủy thao tác.",
    QTY_SELECT: "📦 <b>{name}</b>\n💰 Giá: {price}/cái\n📊 Còn lại: {stock} sản phẩm\n\n👇 Chọn số lượng muốn mua:",
    NOT_ENOUGH_STOCK: "❌ Không đủ hàng. Hiện chỉ còn {stock} sản phẩm.",
    CHECKOUT_MSG: "⏳ <b>Đang chờ thanh toán {total}...</b>\n\n📦 Sản phẩm: {name}\n📊 Số lượng: {qty}\n💵 Tổng tiền: <b>{total}</b>\n\n🏦 Quét mã QR để chuyển khoản\n├ Ngân hàng: <b>VCB</b>\n├ Số tài khoản: <b>{acc}</b>\n└ Nội dung CK: <code>{code}</code>\n\n✅ Hệ thống tự động duyệt trong 1-2 phút.",
    ORDER_SUCCESS: "✅ <b>ĐƠN HÀNG THÀNH CÔNG!</b>\n\n📦 {name} × {qty}\n\n🔑 <b>Thông tin tài khoản:</b>\n",
    WALLET_INFO: "💳 <b>VÍ CỦA BẠN</b>\n\n👤 Người dùng: {name}\n💰 Số dư hiện tại: <b>{balance}</b>\n\n👉 Để nạp thêm tiền, vui lòng gõ lệnh:\n<code>/nap [số tiền]</code>\n<i>Ví dụ: /nap 50000 (để nạp 50.000đ)</i>",
    INVALID_AMOUNT: "❌ Số tiền không hợp lệ. Vui lòng nhập số (VD: /nap 50000).",
    BTN_CHECK_PAID: "🔄 Tôi đã chuyển khoản",
    BTN_PAY_WALLET: "💰 Mua bằng số dư ({balance})",
    CHECKING_PAYMENT: "⏳ Đang kiểm tra giao dịch... Vui lòng chờ trong giây lát.",
    PAYMENT_NOT_FOUND: "⚠️ Chưa tìm thấy giao dịch chuyển khoản của bạn. Nếu bạn vừa chuyển, xin vui lòng đợi thêm 1-2 phút để ngân hàng xử lý nhé!",
    WALLET_PAY_SUCCESS: "✅ Đã thanh toán bằng Số dư ví thành công!",
    WALLET_NOT_ENOUGH: "❌ Số dư ví của bạn không đủ để thanh toán đơn hàng này.",
    TOPUP_SUCCESS: "✅ <b>NẠP TIỀN THÀNH CÔNG!</b>\n\n💰 Bạn vừa nạp thành công <b>{amount}</b> vào ví.\n💳 Số dư hiện tại: <b>{balance}</b>"
  },
  en: {
    CHOOSE_LANG: "🇻🇳 Vui lòng chọn ngôn ngữ của bạn:\n🇬🇧 Please select your language:",
    WELCOME: "👋 Welcome to our Shop!\n\nType /product to see our products.\nType /wallet to check your balance.\nType /language to change language.",
    NO_PRODUCTS: "❌ There are currently no products available.",
    PRODUCT_LIST_TITLE: "📦 <b>PRODUCT LIST</b>\n👇 Select a product to buy:",
    REFRESH: "🔄 Refresh",
    OUT_OF_STOCK: "❌ Sorry, this product is currently out of stock.",
    BACK: "↩️ Back",
    CANCEL: "❌ Cancel",
    CANCELLED: "❌ Operation cancelled.",
    QTY_SELECT: "📦 <b>{name}</b>\n💰 Price: {price}/item\n📊 In stock: {stock} items\n\n👇 Select quantity:",
    NOT_ENOUGH_STOCK: "❌ Not enough stock. Only {stock} items left.",
    CHECKOUT_MSG: "⏳ <b>Waiting for payment {total}...</b>\n\n📦 Product: {name}\n📊 Quantity: {qty}\n💵 Total: <b>{total}</b>\n\n🏦 Scan QR code to pay\n├ Bank: <b>VCB</b>\n├ Account: <b>{acc}</b>\n└ Memo/Message: <code>{code}</code>\n\n✅ System automatically verifies within 1-2 mins.",
    ORDER_SUCCESS: "✅ <b>ORDER SUCCESSFUL!</b>\n\n📦 {name} × {qty}\n\n🔑 <b>Account Information:</b>\n",
    WALLET_INFO: "💳 <b>YOUR WALLET</b>\n\n👤 User: {name}\n💰 Current Balance: <b>{balance}</b>\n\n👉 To top up, please type:\n<code>/nap [amount]</code>\n<i>Example: /nap 50000 (to deposit 50,000 VND)</i>",
    INVALID_AMOUNT: "❌ Invalid amount. Please enter a number (e.g. /nap 50000).",
    BTN_CHECK_PAID: "🔄 I have paid",
    BTN_PAY_WALLET: "💰 Pay with Wallet ({balance})",
    CHECKING_PAYMENT: "⏳ Checking payment... Please wait a moment.",
    PAYMENT_NOT_FOUND: "⚠️ Payment not found yet. If you just transferred, please wait 1-2 minutes for bank processing!",
    WALLET_PAY_SUCCESS: "✅ Successfully paid using Wallet balance!",
    WALLET_NOT_ENOUGH: "❌ Your wallet balance is not enough for this order.",
    TOPUP_SUCCESS: "✅ <b>TOP UP SUCCESSFUL!</b>\n\n💰 You have deposited <b>{amount}</b> to your wallet.\n💳 Current Balance: <b>{balance}</b>"
  }
};

function getText(lang, key, params) {
  if (!LANG[lang]) lang = "vi";
  var text = LANG[lang][key] || LANG["vi"][key] || key;
  
  if (params) {
    for (var p in params) {
      // Dùng split + join để thay thế TẤT CẢ các từ khóa (VD: có 2 chữ {total})
      text = text.split("{" + p + "}").join(params[p]);
    }
  }
  return text;
}
