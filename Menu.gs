// Menu.gs
// Xử lý logic hiển thị và luồng mua hàng (Đa ngôn ngữ, Ví, Check Payment)

function handleMessage(message) {
  var chatId = message.chat.id;
  var text = message.text;
  
  if (!text) return;
  
  // Chuẩn hóa văn bản: xóa khoảng trắng thừa do bộ gõ Telegram tự động thêm, 
  // và cắt bỏ đuôi @Tên_Bot nếu có (thường gặp khi bấm từ Menu)
  text = text.split("@")[0].trim();
  
  if (text === "/start") {
    var name = message.from.first_name + " " + (message.from.last_name || "");
    var username = message.from.username ? ("@" + message.from.username) : "";
    var isNewUser = DB.saveUser(chatId, name.trim(), username);
    
    if (isNewUser) {
      // Chỉ hiện chọn ngôn ngữ nếu là User mới lần đầu chat với Bot
      var markup = {
        inline_keyboard: [
          [{ text: "🇻🇳 Tiếng Việt", callback_data: "setlang_vi" }, { text: "🇬🇧 English", callback_data: "setlang_en" }]
        ]
      };
      sendMessage(chatId, getText("vi", "CHOOSE_LANG"), markup);
    } else {
      // User cũ (đã có trong sheet Users) -> Bỏ qua chọn ngôn ngữ, hiển thị lời chào luôn
      var lang = DB.getUserLanguage(chatId);
      sendMessage(chatId, getText(lang, "WELCOME"));
    }
  }
  else if (text === "/language" || text === "/settings") {
    var lang = DB.getUserLanguage(chatId);
    var markup = {
      inline_keyboard: [
        [{ text: "🇻🇳 Tiếng Việt", callback_data: "setlang_vi" }, { text: "🇬🇧 English", callback_data: "setlang_en" }]
      ]
    };
    sendMessage(chatId, getText(lang, "CHOOSE_LANG"), markup);
  }
  else if (text === "/menu" || text === "/product") {
    sendProductList(chatId);
  }
  else if (text === "/wallet") {
    var lang = DB.getUserLanguage(chatId);
    var balance = DB.getUserBalance(chatId);
    var name = message.from.first_name + " " + (message.from.last_name || "");
    // Lọc ký tự HTML đặc biệt để tránh Telegram API báo lỗi 400 Bad Request
    name = name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    
    var msg = getText(lang, "WALLET_INFO", {
      name: name,
      balance: formatPrice(balance)
    });
    sendMessage(chatId, msg);
  }
  else if (text === "/language") {
    var lang = DB.getUserLanguage(chatId);
    var markup = {
      inline_keyboard: [
        [{ text: "🇻🇳 Tiếng Việt", callback_data: "setlang_vi" }, { text: "🇬🇧 English", callback_data: "setlang_en" }]
      ]
    };
    sendMessage(chatId, getText(lang, "CHOOSE_LANG"), markup);
  }
  else if (text.indexOf("/nap") === 0) {
    var lang = DB.getUserLanguage(chatId);
    var parts = text.split(" ");
    if (parts.length < 2 || isNaN(parts[1])) {
      sendMessage(chatId, getText(lang, "INVALID_AMOUNT"));
      return;
    }
    var amount = parseInt(parts[1]);
    if (amount <= 0) return;
    
    checkoutTopup(chatId, amount);
  }
}

function handleCallbackQuery(cb) {
  var chatId = cb.message.chat.id;
  var messageId = cb.message.message_id;
  var data = cb.data;
  var lang = DB.getUserLanguage(chatId);
  
  answerCallbackQuery(cb.id);
  
  if (data.indexOf("setlang_") === 0) {
    var newLang = data.split("_")[1];
    DB.setUserLanguage(chatId, newLang);
    editMessageText(chatId, messageId, getText(newLang, "WELCOME"));
  }
  else if (data === "refresh_products") {
    sendProductList(chatId, messageId);
  }
  else if (data.indexOf("product_") === 0) {
    var productId = data.replace("product_", "");
    showQuantitySelector(chatId, messageId, productId);
  }
  else if (data.indexOf("qty_") === 0) {
    var parts = data.split("_");
    var productId = parts[1];
    var qty = parseInt(parts[2]);
    checkout(chatId, messageId, productId, qty);
  }
  else if (data === "cancel_order") {
    editMessageText(chatId, messageId, getText(lang, "CANCELLED"));
  }
  else if (data.indexOf("checkpaid_") === 0) {
    var orderId = data.replace("checkpaid_", "");
    sendMessage(chatId, getText(lang, "CHECKING_PAYMENT"));
    // Gọi trigger ngầm (có thể hơi tốn thời gian API nên báo chờ trước)
    checkSingleOrder(orderId, chatId);
  }
  else if (data.indexOf("walletpay_") === 0) {
    var orderId = data.replace("walletpay_", "");
    processWalletPayment(chatId, messageId, orderId);
  }
}

function sendProductList(chatId, messageId) {
  var lang = DB.getUserLanguage(chatId);
  var products = DB.getProducts();
  if (products.length === 0) {
    var text = getText(lang, "NO_PRODUCTS");
    if (messageId) editMessageText(chatId, messageId, text);
    else sendMessage(chatId, text);
    return;
  }
  
  var inlineKeyboard = [];
  for (var i = 0; i < products.length; i++) {
    var p = products[i];
    var stockCount = DB.getAvailableStockCount(p.id);
    var btnText = p.name + " - " + formatPrice(p.price) + " (" + stockCount + ")";
    inlineKeyboard.push([{ text: btnText, callback_data: "product_" + p.id }]);
  }
  inlineKeyboard.push([{ text: getText(lang, "REFRESH"), callback_data: "refresh_products" }]);
  
  var textMsg = getText(lang, "PRODUCT_LIST_TITLE");
  var markup = { inline_keyboard: inlineKeyboard };
  
  if (messageId) editMessageText(chatId, messageId, textMsg, markup);
  else sendMessage(chatId, textMsg, markup);
}

function showQuantitySelector(chatId, messageId, productId) {
  var lang = DB.getUserLanguage(chatId);
  var product = DB.getProductById(productId);
  if (!product) return;
  
  var stock = DB.getAvailableStockCount(productId);
  if (stock === 0) {
    editMessageText(chatId, messageId, getText(lang, "OUT_OF_STOCK"), {
      inline_keyboard: [[{text: getText(lang, "BACK"), callback_data: "refresh_products"}]]
    });
    return;
  }
  
  var maxQty = Math.min(stock, 10);
  var inlineKeyboard = [];
  var row = [];
  for (var i = 1; i <= maxQty; i++) {
    row.push({ text: i.toString(), callback_data: "qty_" + productId + "_" + i });
    if (row.length === 5) {
      inlineKeyboard.push(row);
      row = [];
    }
  }
  if (row.length > 0) inlineKeyboard.push(row);
  inlineKeyboard.push([{ text: getText(lang, "CANCEL"), callback_data: "cancel_order" }]);
  
  var text = getText(lang, "QTY_SELECT", {
    name: product.name,
    price: formatPrice(product.price),
    stock: stock
  });
             
  editMessageText(chatId, messageId, text, { inline_keyboard: inlineKeyboard });
}

function checkout(chatId, messageId, productId, qty) {
  var lang = DB.getUserLanguage(chatId);
  var product = DB.getProductById(productId);
  var stock = DB.getAvailableStockCount(productId);
  if (stock < qty) {
    editMessageText(chatId, messageId, getText(lang, "NOT_ENOUGH_STOCK", {stock: stock}));
    return;
  }
  
  // Tái sử dụng đơn hàng đang chờ thanh toán nếu có
  var orderId, total, paymentCode;
  var pendingOrder = DB.getPendingOrder(chatId, productId, qty);
  
  if (pendingOrder) {
    orderId = pendingOrder.orderId;
    total = pendingOrder.total;
    paymentCode = pendingOrder.paymentCode;
  } else {
    total = product.price * qty;
    paymentCode = "NAP" + Math.random().toString(36).substring(2, 8).toUpperCase();
    orderId = DB.createOrder(chatId, productId, qty, total, paymentCode);
  }
  
  var qrUrl = "https://img.vietqr.io/image/970436-" + CONFIG.VCB_ACC + "-compact2.png?amount=" + total + "&addInfo=" + paymentCode;
              
  var caption = getText(lang, "CHECKOUT_MSG", {
    total: formatPrice(total),
    name: product.name,
    qty: qty,
    acc: CONFIG.VCB_ACC,
    code: paymentCode
  });
  
  var inlineButtons = [
    [{ text: getText(lang, "BTN_CHECK_PAID"), callback_data: "checkpaid_" + orderId }]
  ];
  
  var balance = DB.getUserBalance(chatId);
  if (balance >= total) {
    inlineButtons.unshift([{ 
      text: getText(lang, "BTN_PAY_WALLET", {balance: formatPrice(balance)}), 
      callback_data: "walletpay_" + orderId 
    }]);
  }
                
  sendPhoto(chatId, qrUrl, caption, { inline_keyboard: inlineButtons });
  callTelegramApi("deleteMessage", {chat_id: chatId, message_id: messageId});
}

function checkoutTopup(chatId, amount) {
  var lang = DB.getUserLanguage(chatId);
  var paymentCode = "NAP" + Math.random().toString(36).substring(2, 8).toUpperCase();
  var orderId = DB.createOrder(chatId, "TOPUP", 1, amount, paymentCode);
  
  var qrUrl = "https://img.vietqr.io/image/970436-" + CONFIG.VCB_ACC + "-compact2.png?amount=" + amount + "&addInfo=" + paymentCode;
              
  var caption = getText(lang, "CHECKOUT_MSG", {
    total: formatPrice(amount),
    name: "Nạp tiền vào Ví / Top up Wallet",
    qty: 1,
    acc: CONFIG.VCB_ACC,
    code: paymentCode
  });
  
  var inlineButtons = [
    [{ text: getText(lang, "BTN_CHECK_PAID"), callback_data: "checkpaid_" + orderId }]
  ];
                
  sendPhoto(chatId, qrUrl, caption, { inline_keyboard: inlineButtons });
}

function formatPrice(amount) {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
}

function processWalletPayment(chatId, messageId, orderId) {
  var lang = DB.getUserLanguage(chatId);
  var order = DB.getOrderById(orderId);
  
  if (!order || order.status !== "Pending") return;
  if (order.productId === "TOPUP") return; // Không thể dùng ví để nạp ví
  
  var balance = DB.getUserBalance(chatId);
  if (balance < order.total) {
    sendMessage(chatId, getText(lang, "WALLET_NOT_ENOUGH"));
    return;
  }
  
  if (DB.deductBalance(chatId, order.total)) {
    DB.markOrderDelivered(order.row);
    
    var product = DB.getProductById(order.productId);
    var deliveredAccounts = DB.deliverStock(order.productId, order.qty, order.orderId, chatId);
    
    var msg = getText(lang, "ORDER_SUCCESS", {
      name: product.name,
      qty: order.qty
    });
    
    for (var k = 0; k < deliveredAccounts.length; k++) {
      msg += (k+1) + ") <code>" + deliveredAccounts[k] + "</code>\n";
    }
    
    editMessageText(chatId, messageId, getText(lang, "WALLET_PAY_SUCCESS"));
    sendMessage(chatId, msg);
    
    if (CONFIG.ADMIN_ID) {
      sendMessage(CONFIG.ADMIN_ID, "🔔 Đơn <b>#" + order.orderId + "</b> (" + product.name + ") được thanh toán bằng Số dư ví!");
    }
  }
}
