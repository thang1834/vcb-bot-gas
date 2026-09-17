// AutoCheck.gs
// Xử lý đối soát lịch sử VCB (Cronjob và Check tay)

function autoCheckAndDeliver() {
  var pendingOrders = DB.getPendingOrders();
  if (pendingOrders.length === 0) return;
  
  var history = fetchVCBHistory();
  if (!history || history.length === 0) return;
  
  for (var i = 0; i < pendingOrders.length; i++) {
    processOrderMatch(pendingOrders[i], history);
  }
}

function checkSingleOrder(orderId, chatId) {
  var lang = DB.getUserLanguage(chatId);
  var order = DB.getOrderById(orderId);
  
  if (!order) return;
  if (order.status !== "Pending") return; // Đã xử lý rồi
  
  var history = fetchVCBHistory();
  if (!history || history.length === 0) {
    sendMessage(chatId, getText(lang, "PAYMENT_NOT_FOUND"));
    return;
  }
  
  var isMatched = processOrderMatch(order, history);
  if (!isMatched) {
    sendMessage(chatId, getText(lang, "PAYMENT_NOT_FOUND"));
  }
}

function fetchVCBHistory() {
  var captchaObj = getVcbCaptcha(); 
  var loginRes = loginVCB("", captchaObj);
  
  if (!loginRes || !loginRes.sessionId) {
    Logger.log("Đăng nhập VCB thất bại.");
    return null;
  }
  
  return getVcbHistory(loginRes.sessionId, CONFIG.VCB_ACC, loginRes.userInfo);
}

function processOrderMatch(order, history) {
  var isPaid = false;
  var targetCode = order.paymentCode.toUpperCase();
  
  for (var j = 0; j < history.length; j++) {
    var tx = history[j];
    var amount = parseFloat(tx.Amount || tx.amount || tx.AmountOC || 0); 
    var desc = (tx.Description || tx.TxnRemark || tx.remark || tx.MoTa || "").toUpperCase();
    
    if (desc.indexOf(targetCode) !== -1 && amount >= order.total) {
      isPaid = true;
      break;
    }
  }
  
  if (isPaid) {
    DB.markOrderDelivered(order.row);
    var lang = DB.getUserLanguage(order.userId);
    
    if (order.productId === "TOPUP") {
      // Xử lý nạp tiền vào ví
      var newBalance = DB.addBalance(order.userId, order.total);
      
      var msg = getText(lang, "TOPUP_SUCCESS", {
        amount: formatPrice(order.total),
        balance: formatPrice(newBalance)
      });
      sendMessage(order.userId, msg);
      
      if (CONFIG.ADMIN_ID) {
        sendMessage(CONFIG.ADMIN_ID, "💰 User " + order.userId + " vừa nạp " + formatPrice(order.total) + " vào ví.");
      }
    } 
    else {
      // Xử lý xuất kho sản phẩm
      var deliveredAccounts = DB.deliverStock(order.productId, order.qty, order.orderId, order.userId);
      var product = DB.getProductById(order.productId);
      
      var msg = getText(lang, "ORDER_SUCCESS", {
        name: product.name,
        qty: order.qty
      });
                
      for (var k = 0; k < deliveredAccounts.length; k++) {
        msg += (k+1) + ") <code>" + deliveredAccounts[k] + "</code>\n";
      }
      
      sendMessage(order.userId, msg);
      
      if (CONFIG.ADMIN_ID) {
        sendMessage(CONFIG.ADMIN_ID, "🔔 Đơn <b>#" + order.orderId + "</b> (" + product.name + ") vừa tự động giao thành công qua VCB!");
      }
    }
    return true;
  }
  return false;
}
