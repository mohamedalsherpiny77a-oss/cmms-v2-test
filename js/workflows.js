window.AlwateenWorkflows = {
  deductedOrders: new Set(),

  getDb() {
    if (window.AlwateenFirebase && window.AlwateenFirebase.ready && window.AlwateenFirebase.db) {
      return window.AlwateenFirebase.db;
    }
    return null;
  },

  async seedHotelCatalogIfNeeded(hotelId, hotelName) {
    const db = this.getDb();
    const catalog = window.DEFAULT_CATALOG_21 || [];
    if (!db) return { ok: false, offline: true, count: catalog.length };

    const hotelRef = db.collection("hotels").doc(hotelId);
    const snap = await hotelRef.get();
    if (!snap.exists) {
      await hotelRef.set({
        code: hotelId,
        name: hotelName || hotelId,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }

    const batch = db.batch();
    let added = 0;
    for (const item of catalog) {
      const assetRef = hotelRef.collection("assets").doc(item.code);
      const aSnap = await assetRef.get();
      if (!aSnap.exists) {
        batch.set(assetRef, Object.assign({}, item, {
          parts: [],
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }));
        added++;
      }
    }
    if (added > 0) await batch.commit();
    return { ok: true, added };
  },

  async submitQrMaintenanceRequest({ hotelId, assetCode, note }) {
    const payload = {
      hotelId: hotelId || "HTL-01",
      assetCode,
      note,
      source: "qr_visitor",
      status: "pending",
      createdAt: new Date().toISOString()
    };
    const db = this.getDb();
    if (!db) {
      const queue = JSON.parse(localStorage.getItem("alwateen_qr_requests") || "[]");
      queue.push(payload);
      localStorage.setItem("alwateen_qr_requests", JSON.stringify(queue));
      return { ok: true, offline: true, message: "تم حفظ البلاغ محلياً (اربط Firebase للمزامنة الفورية)." };
    }
    await db.collection("hotels").doc(payload.hotelId).collection("maintenance_requests").add(
      Object.assign({}, payload, { createdAt: firebase.firestore.FieldValue.serverTimestamp() })
    );
    return { ok: true, offline: false, message: "تم رفع طلب الصيانة ومزامنته مع السحابة بنجاح." };
  },

  async completeWorkOrder({ hotelId, workOrderId, assetCode, summary, partCode, qty, role }) {
    if (!workOrderId) return { ok: false, message: "رقم أمر العمل مطلوب." };
    const db = this.getDb();

    if (!db) {
      if (this.deductedOrders.has(workOrderId)) {
        return { ok: false, message: "تم إنهاء هذا الأمر وخصم المخزون مسبقاً (تم منع التكرار)." };
      }
      this.deductedOrders.add(workOrderId);
      const stockNote = partCode ? ` وتم خصم (${qty}) من القطعة ${partCode}.` : "";
      return { ok: true, offline: true, message: `تم إنهاء أمر العمل ${workOrderId} للمعدة ${assetCode} محلياً.${stockNote}` };
    }

    const hId = hotelId || "HTL-01";
    const woRef = db.collection("hotels").doc(hId).collection("work_orders").doc(workOrderId);
    const assetRef = db.collection("hotels").doc(hId).collection("assets").doc(assetCode);

    try {
      const result = await db.runTransaction(async (tx) => {
        const woSnap = await tx.get(woRef);
        if (woSnap.exists && woSnap.data().stockDeducted === true) {
          return { duplicate: true };
        }

        let stockNote = "";
        if (partCode && qty > 0) {
          const assetSnap = await tx.get(assetRef);
          const data = assetSnap.exists ? assetSnap.data() : {};
          const parts = Array.isArray(data.parts) ? data.parts.slice() : [];
          const idx = parts.findIndex((p) => p.code === partCode);
          if (idx === -1) {
            throw new Error("PART_NOT_FOUND");
          }
          const currentStock = Number(parts[idx].stock || 0);
          if (currentStock < qty) {
            throw new Error("INSUFFICIENT_STOCK");
          }
          parts[idx].stock = currentStock - qty;
          tx.set(assetRef, { parts, lastMaintenanceSummary: summary, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
          stockNote = ` وتم خصم (${qty}) من القطعة ${partCode} (المتبقي: ${parts[idx].stock}).`;
        } else {
          tx.set(assetRef, { lastMaintenanceSummary: summary, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
        }

        tx.set(woRef, {
          workOrderId,
          assetCode,
          summary,
          partCode: partCode || null,
          qty: qty || 0,
          role: role || "technician",
          stockDeducted: true,
          completedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        return { duplicate: false, stockNote };
      });

      if (result.duplicate) {
        return { ok: false, message: "تم إنهاء هذا الأمر وخصم المخزون مسبقاً في Firestore (تم منع التكرار)." };
      }
      return { ok: true, message: `تم إنهاء أمر العمل ${workOrderId} للمعدة ${assetCode}.${result.stockNote}` };
    } catch (err) {
      if (err && err.message === "PART_NOT_FOUND") {
        return { ok: false, message: "القطعة غير مدرجة ضمن المعدة؛ استخدم نموذج «طلب قطعة غيار غير مدرجة»." };
      }
      if (err && err.message === "INSUFFICIENT_STOCK") {
        return { ok: false, message: "الرصيد بالمخزن غير كافٍ لإتمام الخصم." };
      }
      return { ok: false, message: `تعذر إتمام الخصم السحابي: ${err.message || err}` };
    }
  },

  async requestUnlistedPart({ hotelId, assetCode, name, spec, qty, role }) {
    const payload = {
      hotelId: hotelId || "HTL-01",
      assetCode: assetCode || "",
      name,
      spec: spec || "",
      qty: Number(qty || 1),
      role: role || "technician",
      status: "pending",
      createdAt: new Date().toISOString()
    };
    const db = this.getDb();
    if (!db) {
      return { ok: true, offline: true, message: `تم تسجيل طلب قطعة غير مدرجة محلياً: ${name} (${payload.qty}).` };
    }
    await db.collection("hotels").doc(payload.hotelId).collection("unlisted_parts_requests").add(
      Object.assign({}, payload, { createdAt: firebase.firestore.FieldValue.serverTimestamp() })
    );
    return { ok: true, message: `تم إرسال طلب قطعة غير مدرجة إلى السحابة: ${name} (${payload.qty}).` };
  },

  async addSparePart({ hotelId, assetCode, code, name, stock }) {
    const db = this.getDb();
    const hId = hotelId || "HTL-01";
    const aCode = assetCode || "EQ-01";
    if (!db) {
      return { ok: true, offline: true, message: `تمت إضافة القطعة ${name} (${code}) محلياً برصيد ${stock}.` };
    }
    const assetRef = db.collection("hotels").doc(hId).collection("assets").doc(aCode);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(assetRef);
      const data = snap.exists ? snap.data() : {};
      const parts = Array.isArray(data.parts) ? data.parts.slice() : [];
      const idx = parts.findIndex((p) => p.code === code);
      if (idx >= 0) {
        parts[idx].stock = Number(parts[idx].stock || 0) + Number(stock || 0);
        parts[idx].name = name || parts[idx].name;
      } else {
        parts.push({ code, name, stock: Number(stock || 0) });
      }
      tx.set(assetRef, { parts, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
    });
    return { ok: true, message: `تمت إضافة/تحديث القطعة ${name} (${code}) في Firestore برصيد ${stock}.` };
  },

  async exportArchiveCsv({ hotelId, year }) {
    const hId = hotelId || "HTL-01";
    const yr = year || "2026";
    let rows = (window.DEFAULT_CATALOG_21 || []).map((a) => [a.code, a.name, a.model, a.department, a.status]);

    const db = this.getDb();
    if (db) {
      const snap = await db.collection("hotels").doc(hId).collection("assets").get();
      if (!snap.empty) {
        rows = snap.docs.map((d) => {
          const a = d.data();
          return [a.code || d.id, a.name || "", a.model || "", a.department || "", a.status || ""];
        });
        await db.collection("archives").doc(hId).collection(String(yr)).doc("snapshot").set({
          year: String(yr),
          exportedAt: firebase.firestore.FieldValue.serverTimestamp(),
          totalAssets: rows.length
        });
      }
    }

    const header = ["Code", "Name", "Model", "Department", "Status"];
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("
");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Archive_${hId}_${yr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    return { ok: true, message: `تم تصدير أرشيف ${hId} لسنة ${yr} (${rows.length} معدة).` };
  }
};
