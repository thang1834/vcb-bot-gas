// Bot.gs
// Xử lý kết nối Telegram API và Webhook

function getTelegramUrl() {
  var token = PropertiesService.getScriptProperties().getProperty("BOT_TOKEN");
  return "https://api.telegram.org/bot" + token;
}

// Hàm doPost nhận webhook từ Telegram
function doPost(e) {
  try {
    var update = JSON.parse(e.postData.contents);
    
    // CƠ CHẾ CHỐNG SPAM (DEDUPLICATION):
    // Ngăn Telegram gửi lại (retry) update cũ nếu Google xử lý chậm
    if (update.update_id) {
      var cache = CacheService.getScriptCache();
      var updateIdStr = update.update_id.toString();
      if (cache.get(updateIdStr)) {
        return ContentService.createTextOutput("OK"); // Đã xử lý, bỏ qua
      }
      cache.put(updateIdStr, "1", 21600); // Lưu ID vào cache 6 tiếng
    }
    
    if (update.message) {
      handleMessage(update.message);
    } else if (update.callback_query) {
      handleCallbackQuery(update.callback_query);
    }
    return ContentService.createTextOutput("OK");
  } catch(err) {
    Logger.log("doPost Error: " + err);
    try {
      var update = JSON.parse(e.postData.contents);
      var cid = update.message ? update.message.chat.id : (update.callback_query ? update.callback_query.message.chat.id : null);
      if (cid) {
        sendMessage(cid, "⚠️ LỖI HỆ THỐNG: " + err.toString());
      }
    } catch(e2) {}
    return ContentService.createTextOutput("Error");
  }
}

// Gọi API Telegram
function callTelegramApi(method, payload) {
  var options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  var res = UrlFetchApp.fetch(getTelegramUrl() + "/" + method, options);
  return res.getContentText();
}

// Gửi tin nhắn
function sendMessage(chatId, text, replyMarkup) {
  var payload = {
    chat_id: chatId,
    text: text,
    parse_mode: "HTML"
  };
  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }
  return callTelegramApi("sendMessage", payload);
}

// Sửa tin nhắn (dành cho inline keyboard)
function editMessageText(chatId, messageId, text, replyMarkup) {
  var payload = {
    chat_id: chatId,
    message_id: messageId,
    text: text,
    parse_mode: "HTML"
  };
  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }
  return callTelegramApi("editMessageText", payload);
}

// Gửi ảnh
function sendPhoto(chatId, photoUrl, caption, replyMarkup) {
  var payload = {
    chat_id: chatId,
    photo: photoUrl,
    caption: caption,
    parse_mode: "HTML"
  };
  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }
  return callTelegramApi("sendPhoto", payload);
}

// Answer callback query
function answerCallbackQuery(callbackQueryId, text) {
  var payload = {
    callback_query_id: callbackQueryId
  };
  if (text) {
    payload.text = text;
    payload.show_alert = false;
  }
  return callTelegramApi("answerCallbackQuery", payload);
}

// Để thiết lập Webhook (Chạy thủ công sau khi Publish Web App)
function setWebhook() {
  var webAppUrl = PropertiesService.getScriptProperties().getProperty("WEBHOOK_URL");
  if (!webAppUrl) {
    Logger.log("⚠️ BẠN CHƯA THÊM 'WEBHOOK_URL' VÀO SCRIPT PROPERTIES!");
    return;
  }
  // drop_pending_updates=true giúp xóa toàn bộ các lệnh bị kẹt cũ, tránh bot bị spam trả lời dồn dập
  var res = UrlFetchApp.fetch(getTelegramUrl() + "/setWebhook?url=" + webAppUrl + "&drop_pending_updates=true");
  Logger.log(res.getContentText());
}

// Thiết lập Menu lệnh (Command Menu) góc dưới bên trái Telegram (Chạy thủ công 1 lần)
function setBotCommands() {
  var payload = {
    commands: [
      { command: "start", description: "Bắt đầu / Khởi động lại Bot" },
      { command: "product", description: "Xem danh sách sản phẩm / View products" },
      { command: "wallet", description: "Xem số dư ví / View Wallet" },
      { command: "nap", description: "Nạp tiền vào ví / Top up (VD: /nap 50000)" },
      { command: "language", description: "Cài đặt ngôn ngữ / Language settings" }
    ]
  };
  
  var options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload)
  };
  
  var res = UrlFetchApp.fetch(getTelegramUrl() + "/setMyCommands", options);
  Logger.log(res.getContentText());
}
