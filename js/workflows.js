window.AlwateenWorkflows = {
  STORE_KEY: "alwateen_cmms_store_v3",

  getDb() {
    if (window.AlwateenFirebase && window.AlwateenFirebase.ready && window.AlwateenFirebase.db) {
      return window.AlwateenFirebase.db;
    }
    return null;
  },

  loadStore() {
    try {
      const raw = localStorage.getItem(this.STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const init = {
      hotels: [
        { code: "HTL-01", name: "دابل تري باي هيلتون مكه العزيزيه", city: "مكة المكرمة", pinTech: "1111", pinEng: "2222", pinHotel: "3333" }
      ],
      departments: JSON.parse(JSON.stringify(window.DEFAULT_DEPARTMENTS || [])),
      assets: {
        "HTL-01": JSON.parse(JSON.stringify(window.DEFAULT_CATALOG_21 || []))
      },
      requests: [],
      workOrders: [],
      comments: [],
      unlistedRequests: [],
      notifications: [
        { id: "N-1", hotelId: "HTL-01", text: "مرحباً بك في نظام شركة الوتين للصيانة", read: false, at: new Date().toLocaleString("ar-SA") }
      ]
    };
    this.saveStore(init);
    return init;
  },

  saveStore(store) {
    localStorage.setItem(this.STORE_KEY, JSON.stringify(store));
  },

  addNotification(hotelId, text) {
    const s = this.loadStore();
    s.notifications.unshift({
      id: "N-" + Date.now(),
      hotelId: hotelId || "HTL-01",
      text,
      read: false,
      at: new Date().toLocaleString("ar-SA")
    });
    this.saveStore(s);
  },

  getNotifications(hotelId) {
    const s = this.loadStore();
    return s.notifications.filter((n) => !hotelId || n.hotelId === hotelId);
  },

  markNotificationsRead(hotelId) {
    const s = this.loadStore();
    s.notifications.forEach((n) => {
      if (!hotelId || n.hotelId === hotelId) n.read = true;
    });
    this.saveStore(s);
  },

  getHotels() {
    return this.loadStore().hotels;
  },

  addHotel({ code, name, city }) {
    const s = this.loadStore();
    if (!code || !name) return { ok: false, message: "أدخل كود الفندق واسمه." };
    if (s.hotels.some((h) => h.code === code)) return { ok: false, message: "كود الفندق موجود مسبقاً." };
    s.hotels.push({ code, name, city: city || "مكة المكرمة", pinTech: "1111", pinEng: "2222", pinHotel: "3333" });
    s.assets[code] = JSON.parse(JSON.stringify(window.DEFAULT_CATALOG_21 || []));
    this.saveStore(s);
    this.addNotification(code, `تمت إضافة فندق جديد: ${name} (${code}) مع 21 معدة افتراضية.`);
    return { ok: true, message: `تمت إضافة الفندق ${name} (${code}) بنجاح.` };
  },

  getDepartments() {
    return this.loadStore().departments;
  },

  addDepartment({ name, icon }) {
    const s = this.loadStore();
    if (!name) return { ok: false, message: "اكتب اسم القسم." };
    const id = "dept_" + Date.now();
    s.departments.push({ id, name, icon: icon || "🔧" });
    this.saveStore(s);
    return { ok: true, message: `تمت إضافة القسم: ${name}` };
  },

  deleteDepartment(deptId) {
    const s = this.loadStore();
    s.departments = s.departments.filter((d) => d.id !== deptId);
    this.saveStore(s);
    return { ok: true, message: "تم حذف القسم." };
  },

  getAssets(hotelId) {
    const s = this.loadStore();
    return s.assets[hotelId || "HTL-01"] || [];
  },

  addAsset(hotelId, asset) {
    const s = this.loadStore();
    const hId = hotelId || "HTL-01";
    if (!s.assets[hId]) s.assets[hId] = [];
    if (s.assets[hId].some((a) => a.code === asset.code)) {
      return { ok: false, message: "كود المعدة موجود مسبقاً." };
    }
    s.assets[hId].push(Object.assign({ status: "تعمل", serial: "", photo: "", parts: [] }, asset));
    this.saveStore(s);
    this.addNotification(hId, `تمت إضافة معدة جديدة: ${asset.name} (${asset.code})`);
    return { ok: true, message: `تمت إضافة المعدة ${asset.name} (${asset.code}).` };
  },

  deleteAsset(hotelId, assetCode) {
    const s = this.loadStore();
    const hId = hotelId || "HTL-01";
    s.assets[hId] = (s.assets[hId] || []).filter((a) => a.code !== assetCode);
    this.saveStore(s);
    return { ok: true, message: `تم حذف المعدة ${assetCode}.` };
  },

  updateAssetStatus(hotelId, assetCode, status) {
    const s = this.loadStore();
    const hId = hotelId || "HTL-01";
    const asset = (s.assets[hId] || []).find((a) => a.code === assetCode);
    if (!asset) return { ok: false, message: "المعدة غير موجودة." };
    asset.status = status;
    this.saveStore(s);
    this.addNotification(hId, `تغيير حالة ${asset.name} (${assetCode}) إلى: ${status}`);
    return { ok: true, message: `تم تحديث حالة المعدة إلى: ${status}` };
  },

  addSparePart({ hotelId, assetCode, code, name, spec, stock }) {
    const s = this.loadStore();
    const hId = hotelId || "HTL-01";
    const asset = (s.assets[hId] || []).find((a) => a.code === assetCode);
    if (!asset) return { ok: false, message: "اختر معدة صحيحة." };
    if (!Array.isArray(asset.parts)) asset.parts = [];
    const existing = asset.parts.find((p) => p.code === code);
    if (existing) {
      existing.stock = Number(existing.stock || 0) + Number(stock || 0);
      existing.name = name || existing.name;
      existing.spec = spec || existing.spec || "";
    } else {
      asset.parts.push({ code, name, spec: spec || "", stock: Number(stock || 0) });
    }
    this.saveStore(s);
    this.addNotification(hId, `إضافة/تحديث قطعة غيار ${name} (${code}) للمعدة ${assetCode}`);
    return { ok: true, message: `تم حفظ القطعة ${name} (${code}) برصيد ${stock}.` };
  },

  submitQrMaintenanceRequest({ hotelId, assetCode, note, requester }) {
    const s = this.loadStore();
    const hId = hotelId || "HTL-01";
    const req = {
      id: "REQ-" + Date.now(),
      hotelId: hId,
      assetCode,
      note,
      requester: requester || "زائر باركود",
      status: "pending",
      at: new Date().toLocaleString("ar-SA")
    };
    s.requests.unshift(req);
    this.saveStore(s);
    this.addNotification(hId, `طلب صيانة جديد للمعدة ${assetCode}: ${note}`);
    return { ok: true, message: "تم رفع طلب الصيانة وإرسال إشعار للفندق والإدارة بنجاح." };
  },

  closeRequest(reqId) {
    const s = this.loadStore();
    const req = s.requests.find((r) => r.id === reqId);
    if (!req) return { ok: false, message: "الطلب غير موجود." };
    req.status = "closed";
    this.saveStore(s);
    this.addNotification(req.hotelId, `تم إغلاق طلب الصيانة ${req.id} للمعدة ${req.assetCode}`);
    return { ok: true, message: `تم إغلاق الطلب ${req.id}.` };
  },

  completeWorkOrder({ hotelId, workOrderId, assetCode, techName, maintType, summary, partCode, qty, role }) {
    const s = this.loadStore();
    const hId = hotelId || "HTL-01";
    const woId = workOrderId || ("WO-" + Date.now());
    if (s.workOrders.some((w) => w.workOrderId === woId && w.stockDeducted)) {
      return { ok: false, message: "تم إنهاء هذا الأمر وخصم المخزون مسبقاً (تم منع التكرار)." };
    }
    let stockNote = "";
    if (partCode && qty > 0) {
      const asset = (s.assets[hId] || []).find((a) => a.code === assetCode);
      const part = asset && (asset.parts || []).find((p) => p.code === partCode);
      if (!part) {
        return { ok: false, message: "القطعة غير مدرجة بالمعدة؛ استخدم نموذج طلب قطعة غير مدرجة." };
      }
      if (Number(part.stock || 0) < qty) {
        return { ok: false, message: "الرصيد بالمخزن غير كافٍ للخصم." };
      }
      part.stock = Number(part.stock) - Number(qty);
      stockNote = ` وتم خصم (${qty}) من القطعة ${partCode} (المتبقي: ${part.stock}).`;
    }
    s.workOrders.unshift({
      workOrderId: woId,
      hotelId: hId,
      assetCode,
      techName: techName || role || "فني الصيانة",
      maintType: maintType || "صيانة وقائية دورية",
      summary,
      partCode: partCode || "",
      qty: qty || 0,
      stockDeducted: true,
      at: new Date().toLocaleString("ar-SA")
    });
    this.saveStore(s);
    this.addNotification(hId, `تم إنجاز عمل صيانة (${maintType}) للمعدة ${assetCode}${stockNote}`);
    return { ok: true, message: `تم حفظ سجل الصيانة ${woId} للمعدة ${assetCode}.${stockNote}` };
  },

  addComment({ hotelId, assetCode, author, text }) {
    const s = this.loadStore();
    s.comments.unshift({
      id: "C-" + Date.now(),
      hotelId: hotelId || "HTL-01",
      assetCode,
      author: author || "فني",
      text,
      at: new Date().toLocaleString("ar-SA")
    });
    this.saveStore(s);
    return { ok: true, message: "تمت إضافة الملاحظة." };
  },

  requestUnlistedPart({ hotelId, assetCode, name, spec, qty, role }) {
    const s = this.loadStore();
    const hId = hotelId || "HTL-01";
    s.unlistedRequests.unshift({
      id: "UP-" + Date.now(),
      hotelId: hId,
      assetCode: assetCode || "",
      name,
      spec: spec || "",
      qty: Number(qty || 1),
      role: role || "technician",
      status: "pending",
      at: new Date().toLocaleString("ar-SA")
    });
    this.saveStore(s);
    this.addNotification(hId, `طلب قطعة غير مدرجة: ${name} (${qty}) للمعدة ${assetCode}`);
    return { ok: true, message: `تم إرسال طلب قطعة غير مدرجة: ${name} (${qty}).` };
  },

  exportArchiveCsv({ hotelId, year }) {
    const hId = hotelId || "HTL-01";
    const yr = year || "2026";
    const rows = this.getAssets(hId).map((a) => [a.code, a.name, a.model, a.department, a.status]);
    const header = ["Code", "Name", "Model", "Department", "Status"];
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Archive_${hId}_${yr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    return { ok: true, message: `تم تصدير أرشيف ${hId} لسنة ${yr} (${rows.length} معدة).` };
  }
};
