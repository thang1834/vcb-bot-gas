// DB.gs
// Xử lý đọc/ghi với Google Sheets

/**
 * Chạy hàm này thủ công 1 lần đầu tiên để hệ thống tự động tạo tất cả các Sheet cần thiết
 */
function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var sheetsConfig = {
    "Users": ["ID", "Tên", "Username", "Ngày tham gia", "Ngôn ngữ", "Số dư ví"],
    "Products": ["ID", "Tên sản phẩm", "Giá tiền", "Trạng thái (Active/Inactive)", "Tên Sheet Kho (VD: GPT)"],
    "Orders": ["Mã đơn", "ID Khách", "ID Sản phẩm", "Số lượng", "Tổng tiền", "Mã thanh toán", "Trạng thái", "Thời gian"]
  };
  
  for (var sheetName in sheetsConfig) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(sheetsConfig[sheetName]);
      // Trang trí header cho dễ nhìn
      sheet.getRange(1, 1, 1, sheetsConfig[sheetName].length).setFontWeight("bold").setBackground("#e0e0e0");
    }
  }
  
  // Tạo 1 sheet kho mẫu cho sản phẩm GPT nếu chưa có
  if (!ss.getSheetByName("GPT")) {
    var gptSheet = ss.insertSheet("GPT");
    gptSheet.appendRow(["ID Kho", "ID Sản phẩm", "Thông tin tài khoản (Tài khoản|Mật khẩu)", "Trạng thái (Available/Sold)", "Mã đơn hàng", "ID Khách", "Ngày giao"]);
    gptSheet.getRange(1, 1, 1, 7).setFontWeight("bold").setBackground("#fff2cc");
    
    // Thêm dữ liệu mẫu vào Products
    var prodSheet = ss.getSheetByName("Products");
    prodSheet.appendRow(["SP01", "Tài khoản ChatGPT 1 Tháng", 50000, "Active", "GPT"]);
    
    // Thêm 1 tài khoản mẫu vào kho GPT
    gptSheet.appendRow(["KHO_01", "SP01", "email_mau@gmail.com|pass123", "Available", "", "", ""]);
  }
  
  Logger.log("✅ Đã tự động tạo và định dạng toàn bộ Database thành công!");
}

var DB = {
  // Bộ nhớ tạm để lưu dữ liệu Sheet trong 1 lần chạy lệnh, giúp Bot phản hồi siêu tốc
  _cache: {},
  _getSheetData: function(sheetName) {
    if (this._cache[sheetName]) return this._cache[sheetName];
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) return [];
    var data = sheet.getDataRange().getValues();
    this._cache[sheetName] = data;
    return data;
  },
  _clearCache: function() {
    this._cache = {}; // Xóa cache khi có thao tác Ghi để dữ liệu không bị cũ
  },

  saveUser: function(userId, name, username) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users");
    if (!sheet) return false;
    var data = this._getSheetData("Users");
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == userId) return false; // Đã tồn tại
    }
    var date = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");
    sheet.appendRow([userId, name, username, date, "vi", 0]); // Cột F (6) lưu Balance, mặc định 0
    this._clearCache();
    return true; // Trả về true nếu là người dùng mới
  },
  
  getUserBalance: function(userId) {
    var data = this._getSheetData("Users");
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == userId) {
        return parseInt(data[i][5]) || 0; // Cột 6 là Balance
      }
    }
    return 0;
  },

  addBalance: function(userId, amount) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users");
    if (!sheet) return 0;
    var data = this._getSheetData("Users");
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == userId) {
        var current = parseInt(data[i][5]) || 0;
        var newBalance = current + parseInt(amount);
        sheet.getRange(i + 1, 6).setValue(newBalance);
        this._clearCache();
        return newBalance;
      }
    }
    return 0;
  },

  deductBalance: function(userId, amount) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users");
    if (!sheet) return false;
    var data = this._getSheetData("Users");
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == userId) {
        var current = parseInt(data[i][5]) || 0;
        if (current >= amount) {
          sheet.getRange(i + 1, 6).setValue(current - amount);
          this._clearCache();
          return true;
        }
        return false;
      }
    }
    return false;
  },
  
  getUserLanguage: function(userId) {
    var data = this._getSheetData("Users");
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == userId) {
        return data[i][4] || "vi";
      }
    }
    return "vi";
  },
  
  setUserLanguage: function(userId, lang) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Users");
    if (!sheet) return;
    var data = this._getSheetData("Users");
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == userId) {
        sheet.getRange(i + 1, 5).setValue(lang);
        this._clearCache();
        return;
      }
    }
  },

  getProducts: function() {
    var data = this._getSheetData("Products");
    var products = [];
    for (var i = 1; i < data.length; i++) {
      if (data[i][3] === "Active" || data[i][3] === true || data[i][3] === "TRUE") {
        products.push({
          id: data[i][0],
          name: data[i][1],
          price: data[i][2],
          stockSheet: data[i][4] || "Stock", // Cột E: Tên Tab chứa tài khoản (ví dụ: GPT, Quizlet)
          sheetName: data[i][4] || "Stock"
        });
      }
    }
    return products;
  },
  
  getProductById: function(id) {
    var products = this.getProducts();
    for (var i = 0; i < products.length; i++) {
      if (products[i].id == id) return products[i];
    }
    return null;
  },

  getAvailableStockCount: function(productId) {
    var p = this.getProductById(productId);
    if(!p) return 0;
    
    var targetSheet = p.stockSheet || p.sheetName;
    var data = this._getSheetData(targetSheet);
    if(!data) return 0;
    var count = 0;
    for (var i = 1; i < data.length; i++) {
      if (data[i][1] == productId && data[i][3] == "Available") {
        count++;
      }
    }
    return count;
  },

  getPendingOrder: function(userId, productId, qty) {
    var data = this._getSheetData("Orders");
    if (!data) return null;
    // Tìm từ dưới lên để lấy đơn mới nhất
    for (var i = data.length - 1; i >= 1; i--) {
      if (data[i][1] == userId && data[i][2] == productId && data[i][3] == qty && data[i][6] == "Pending") {
        return {
          orderId: data[i][0],
          total: data[i][4],
          paymentCode: data[i][5]
        };
      }
    }
    return null;
  },
  
  createOrder: function(userId, productId, qty, total, paymentCode) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Orders");
    var orderId = "ORD" + new Date().getTime();
    var date = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");
    
    // Cấu trúc: Order_ID, User_ID, Product_ID, Qty, Total, Payment_Code, Status, Date
    sheet.appendRow([orderId, userId, productId, qty, total, paymentCode, "Pending", date]);
    this._clearCache();
    return orderId;
  },
  
  getPendingOrders: function() {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Orders");
    if(!sheet) return [];
    var data = sheet.getDataRange().getValues();
    var pending = [];
    for (var i = 1; i < data.length; i++) {
      if (data[i][6] == "Pending") {
        pending.push({
          row: i + 1,
          orderId: data[i][0],
          userId: data[i][1],
          productId: data[i][2],
          qty: data[i][3],
          total: data[i][4],
          paymentCode: data[i][5]
        });
      }
    }
    return pending;
  },

  getOrderById: function(orderId) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Orders");
    if(!sheet) return null;
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == orderId) {
        return {
          row: i + 1,
          orderId: data[i][0],
          userId: data[i][1],
          productId: data[i][2],
          qty: data[i][3],
          total: data[i][4],
          paymentCode: data[i][5],
          status: data[i][6]
        };
      }
    }
    return null;
  },
  
  markOrderDelivered: function(row) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Orders");
    sheet.getRange(row, 7).setValue("Delivered");
    this._clearCache();
  },

  deliverStock: function(productId, qty, orderId, userId) {
    var p = this.getProductById(productId);
    if(!p) return [];
    
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(p.stockSheet);
    if(!sheet) return [];
    
    var data = sheet.getDataRange().getValues();
    var delivered = [];
    var deliveredCount = 0;
    var date = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][1] == productId && data[i][3] == "Available") {
        var row = i + 1;
        // Update: Status (D), Order_ID (E), User_ID (F), Date (G)
        sheet.getRange(row, 4).setValue("Sold");
        sheet.getRange(row, 5).setValue(orderId);
        sheet.getRange(row, 6).setValue(userId);
        sheet.getRange(row, 7).setValue(date);
        
        deliveredAccounts.push(data[i][2]); // Dữ liệu tài khoản
        deliveredCount++;
        if (deliveredCount >= qty) break;
      }
    }
    this._clearCache();
    return deliveredAccounts;
  }
};
