(function () {
  'use strict';
  const VAT_RATE = 0.15;
  const MAX_IMG_BYTES = 150 * 1024; // ~150 KB target for compressed images

  function getSupLang() {
    try {
      if (typeof window !== 'undefined' && window.currentLang) return window.currentLang;
      const saved = localStorage.getItem('MULTI_HOTEL_CMMS_LANG');
      if (saved === 'en' || saved === 'ur' || saved === 'ar') return saved;
    } catch (_) {}
    return 'ar';
  }
  const S_I18N = {
    ar: {
      currency: 'ر.س',
      suppliersFab: '🏭 الموردون',
      marketFab: '🏪 سوق الموردين',
      cartFab: '🧺 السلة',
      customFab: '🧩 طلب قطعة غير مدرجة',
      close: '✕ إغلاق',
      print: '🖨️ طباعة',
      printPO: '🖨️ طباعة طلب الشراء',
      viewEval: '📄 عرض / تقييم',
      viewDetails: '📄 عرض التفاصيل',
      accept: '✅ قبول',
      defer: '⏸️ تأجيل',
      revise: '✏️ تعديل',
      reject: '❌ رفض',
      all: 'الكل',
      atSupplier: 'عند المورد',
      pendingHotel: 'بانتظار إدارة الفندق',
      approved: 'مقبولة / قيد التنفيذ',
      deferred: 'مؤجلة',
      rejected: 'مرفوضة',
      done: 'تم التوريد/مغلقة',
      quotesTitle: '📋 متابعة عروض الأسعار والطلبات',
      quoteDetailTitle: '📄 تفاصيل عرض السعر وطلب الشراء',
      marketTitle: '🏪 سوق الموردين وقطع الغيار',
      cartTitle: '🧺 سلة طلبات عروض الأسعار (15% VAT)',
      customTitle: '🧩 طلب قطعة غيار غير مدرجة من مورد محدد',
      engHint: 'وضع المتابعة للمهندس: يمكنك إنشاء الطلبات ومتابعة حالتها وطباعتها هنا. قرار القبول أو الرفض أو التأجيل خاص بإدارة الفندق بعد موافقة المورد.',
      noQuotes: 'لا توجد عروض أسعار ضمن هذا التصنيف.',
      customHeading: '🧩 طلبات القطع غير المدرجة',
      noCustom: 'لا توجد طلبات قطع ضمن هذا التصنيف.',
      colRef: 'الرقم',
      colHotel: 'الفندق',
      colSupplier: 'المورد',
      colTotal: 'الإجمالي (15% VAT)',
      colStatus: 'الحالة الحالية',
      colActions: 'إجراءات',
      colPart: 'القطعة',
      colItem: 'الصنف',
      colCode: 'الرمز',
      colQty: 'الكمية',
      colPrice: 'السعر',
      colSub: 'المجموع الفرعي',
      colVat: 'ضريبة القيمة المضافة (15%)',
      colGrand: 'الإجمالي النهائي',
      notePh: 'ملاحظة التقييم (قبول / رفض / تأجيل)',
      mgrNotes: 'ملاحظات الإدارة:',
      natAddr: 'العنوان الوطني للمورد:',
      st_pending_supplier: 'بانتظار مراجعة المورد',
      st_pending_hotel_approval: 'بانتظار اعتماد إدارة الفندق',
      st_approved_for_execution: 'مقبول — بانتظار تنفيذ المورد',
      st_in_progress: 'تحت التنفيذ والتجهيز',
      st_deferred: 'مؤجل للمراجعة',
      st_executed: 'تم التوريد',
      st_closed: 'مغلق بعد التوريد',
      st_rejected: 'مرفوض'
    },
    en: {
      currency: 'SAR',
      suppliersFab: '🏭 Suppliers',
      marketFab: '🏪 Supplier Market',
      cartFab: '🧺 Cart',
      customFab: '🧩 Custom Part',
      close: '✕ Close',
      print: '🖨️ Print',
      printPO: '🖨️ Print Purchase Order',
      viewEval: '📄 View / Evaluate',
      viewDetails: '📄 View Details',
      accept: '✅ Accept',
      defer: '⏸️ Defer',
      revise: '✏️ Revise',
      reject: '❌ Reject',
      all: 'All',
      atSupplier: 'At Supplier',
      pendingHotel: 'Pending Hotel Mgmt',
      approved: 'Approved / In Progress',
      deferred: 'Deferred',
      rejected: 'Rejected',
      done: 'Supplied / Closed',
      quotesTitle: '📋 Price Quotes & Requests Tracker',
      quoteDetailTitle: '📄 Quote & Purchase Request Details',
      marketTitle: '🏪 Suppliers Spare Parts Market',
      cartTitle: '🧺 Quote Request Cart (15% VAT)',
      customTitle: '🧩 Custom Unlisted Part Request',
      engHint: 'Engineer view-only tracking: you can submit requests, track status, and print here. Accept/Reject/Defer is restricted to Hotel Management after supplier approval.',
      noQuotes: 'No price quotes in this category.',
      customHeading: '🧩 Custom Part Requests',
      noCustom: 'No custom part requests in this category.',
      colRef: 'Ref #',
      colHotel: 'Hotel',
      colSupplier: 'Supplier',
      colTotal: 'Total (15% VAT)',
      colStatus: 'Status',
      colActions: 'Actions',
      colPart: 'Part',
      colItem: 'Item',
      colCode: 'Code',
      colQty: 'Qty',
      colPrice: 'Price',
      colSub: 'Subtotal',
      colVat: 'VAT (15%)',
      colGrand: 'Grand Total',
      notePh: 'Evaluation note (accept / reject / defer)',
      mgrNotes: 'Management Notes:',
      natAddr: 'Supplier National Address:',
      st_pending_supplier: 'Pending supplier review',
      st_pending_hotel_approval: 'Pending hotel management approval',
      st_approved_for_execution: 'Approved — awaiting supplier execution',
      st_in_progress: 'In progress',
      st_deferred: 'Deferred for review',
      st_executed: 'Supplied',
      st_closed: 'Closed after delivery',
      st_rejected: 'Rejected'
    },
    ur: {
      currency: 'SAR',
      suppliersFab: '🏭 سپلائرز',
      marketFab: '🏪 سپلائر مارکیٹ',
      cartFab: '🧺 ٹوکری',
      customFab: '🧩 غیر درج شدہ پرزہ',
      close: '✕ بند کریں',
      print: '🖨️ پرنٹ',
      printPO: '🖨️ پرچیز آرڈر پرنٹ کریں',
      viewEval: '📄 دیکھیں / فیصلہ کریں',
      viewDetails: '📄 تفصیلات دیکھیں',
      accept: '✅ قبول کریں',
      defer: '⏸️ مؤخر کریں',
      revise: '✏️ ترمیم',
      reject: '❌ مسترد کریں',
      all: 'سب',
      atSupplier: 'سپلائر کے پاس',
      pendingHotel: 'ہوٹل انتظامیہ کے انتظار میں',
      approved: 'منظور شدہ / جاری',
      deferred: 'مؤخر',
      rejected: 'مسترد',
      done: 'فراہم شدہ / بند',
      quotesTitle: '📋 کوٹیشنز اور درخواستوں کا جائزہ',
      quoteDetailTitle: '📄 کوٹیشن اور پرچیز آرڈر کی تفصیلات',
      marketTitle: '🏪 سپلائرز کے اسپیئر پارٹس مارکیٹ',
      cartTitle: '🧺 کوٹیشن درخواست ٹوکری (15% VAT)',
      customTitle: '🧩 غیر درج شدہ پرزے کی درخواست',
      engHint: 'انجینئر کے لیے صرف مشاہدہ: آپ درخواست بنا سکتے ہیں، حیثیت دیکھ سکتے ہیں اور پرنٹ کر سکتے ہیں۔ قبول/مسترد/مؤخر کرنے کا اختیار سپلائر کی منظوری کے بعد صرف ہوٹل انتظامیہ کو ہے۔',
      noQuotes: 'اس زمرے میں کوئی کوٹیشن نہیں ہے۔',
      customHeading: '🧩 غیر درج شدہ پرزوں کی درخواستیں',
      noCustom: 'اس زمرے میں کوئی درخواست نہیں ہے۔',
      colRef: 'نمبر',
      colHotel: 'ہوٹل',
      colSupplier: 'سپلائر',
      colTotal: 'کل رقم (15% VAT)',
      colStatus: 'حیثیت',
      colActions: 'اقدامات',
      colPart: 'پرزہ',
      colItem: 'آئٹم',
      colCode: 'کوڈ',
      colQty: 'تعداد',
      colPrice: 'قیمت',
      colSub: 'ذیلی کل',
      colVat: 'وی اے ٹی (15%)',
      colGrand: 'حتمی کل',
      notePh: 'فیصلے کا نوٹ (قبول / مسترد / مؤخر)',
      mgrNotes: 'انتظامیہ کے نوٹس:',
      natAddr: 'سپلائر کا قومی پتہ:',
      st_pending_supplier: 'سپلائر کے جائزے کے انتظار میں',
      st_pending_hotel_approval: 'ہوٹل انتظامیہ کی منظوری کے انتظار میں',
      st_approved_for_execution: 'منظور شدہ — سپلائر کی تکمیل کے انتظار میں',
      st_in_progress: 'کام جاری ہے',
      st_deferred: 'جائزے کے لیے مؤخر',
      st_executed: 'فراہم کر دیا گیا',
      st_closed: 'ترسیل کے بعد بند',
      st_rejected: 'مسترد'
    }
  };
  function stTxt(key) {
    const lang = getSupLang();
    return (S_I18N[lang] && S_I18N[lang][key]) || S_I18N.ar[key] || key;
  }

  function ensureSupplyState(state) {
    if (!state || typeof state !== 'object') return;
    if (!Array.isArray(state.suppliers)) {
      state.suppliers = [
        {
          id: 'SUP-01',
          companyName: 'مؤسسة الوتين للتوريدات التجارية',
          taxNumber: '310482910500003',
          iban: 'SA0380000000608010167519',
          contactName: 'إدارة المبيعات',
          phone: '+966500000000',
          username: 'supplier1',
          passwordHash: '',
          nationalAddress: '',
          authVersion: 1,
          active: true,
          notes: 'مورد افتراضي - يُرجى تحديث البيانات والآيبان',
          items: [
            { id: 'ITM-101', code: 'OV-HT9', name: 'هيتر فرن 9kW', specs: '380V ستانلس', price: 650, stock: 6, active: true },
            { id: 'ITM-102', code: 'DW-HB9', name: 'هيتر بويلر 9kW', specs: '380V', price: 520, stock: 5, active: true },
            { id: 'ITM-103', code: 'FR-TH200', name: 'ثرموستات قلاية 200°C', specs: '3-Phase', price: 240, stock: 10, active: true }
          ]
        }
      ];
    }
    if (!Array.isArray(state.supplierQuotes)) state.supplierQuotes = [];
    if (!Array.isArray(state.customPartRequests)) state.customPartRequests = [];
    if (!state.hotelProfiles || typeof state.hotelProfiles !== 'object') state.hotelProfiles = {};
    if (!Array.isArray(state.supplierCart)) state.supplierCart = [];
  }

  function getActiveSupplierSession() {
    try {
      const raw = sessionStorage.getItem('alwateen_supplier_session_v1');
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function setActiveSupplierSession(sess) {
    try {
      if (sess) sessionStorage.setItem('alwateen_supplier_session_v1', JSON.stringify(sess));
      else sessionStorage.removeItem('alwateen_supplier_session_v1');
    } catch (_) {}
  }

  function getCurrentSupplier(state) {
    const sess = getActiveSupplierSession();
    if (!sess || !sess.supplierId) return null;
    const sup = (state.suppliers || []).find(s => String(s.id || '').toLowerCase() === String(sess.supplierId || '').toLowerCase()) || null;
    if (!sup || sup.active === false) {
      setActiveSupplierSession(null);
      return null;
    }
    if (!sess.viaAdminLink && !sess.viaQuery) {
      const curUser = String(sup.username || '').trim().toLowerCase();
      const curHash = String(sup.passwordHash || '');
      const curVer = Number(sup.authVersion || 1);
      if (sess.username !== undefined && String(sess.username || '').trim().toLowerCase() !== curUser) {
        setActiveSupplierSession(null);
        return null;
      }
      if (sess.passwordHash !== undefined && String(sess.passwordHash || '') !== curHash) {
        setActiveSupplierSession(null);
        return null;
      }
      if (sess.authVersion !== undefined && Number(sess.authVersion || 1) !== curVer) {
        setActiveSupplierSession(null);
        return null;
      }
    }
    return sup;
  }

  function getRoleSafe() {
    if (typeof currentRole !== 'undefined' && currentRole) return String(currentRole).toLowerCase();
    try {
      const bodyRole = document.body && document.body.getAttribute('data-role');
      if (bodyRole) return String(bodyRole).toLowerCase();
      const el = document.querySelector('[data-role]');
      if (el) return String(el.getAttribute('data-role')).toLowerCase();
    } catch (_) {}
    return 'visitor';
  }

  function isAdminRole() {
    const r = getRoleSafe();
    return r === 'admin' || r === 'company_admin' || r === 'super_admin';
  }

  function isHotelManagerOnly() {
    const r = getRoleSafe();
    return r === 'hotel_admin' || r === 'hotel_manager' || r === 'manager';
  }

  function isEngineerOnly() {
    const r = getRoleSafe();
    return r === 'engineer' || r === 'responsible' || r === 'supervisor';
  }

  function isHotelOrEngineerRole() {
    return isHotelManagerOnly() || isEngineerOnly();
  }

  function canDecideQuotes() {
    return isAdminRole() || isHotelManagerOnly();
  }

  function canHotelDecideStatus(st) {
    return st === 'pending_hotel_approval' || st === 'quoted' || st === 'pending_hotel' || st === 'deferred';
  }

  function canAccessSupplierPricing() {
    return isAdminRole() || isHotelOrEngineerRole() || !!getActiveSupplierSession();
  }

  function escapeH(v) {
    return typeof escapeHtml === 'function'
      ? escapeHtml(String(v == null ? '' : v))
      : String(v ?? '').replace(/[&<>"']/g, m => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
  }

  function escapeJs(v) {
    return String(v ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
  }

  function fmtMoney(n) {
    const num = Number(n) || 0;
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + stTxt('currency');
  }


  function supplierCloseQuote(quoteId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    q.status = 'closed';
    q.closedAt = new Date().toISOString();
    persistSupplyState(q);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم إغلاق الطلب بعد التوريد');
  }

  function supplierCloseCustomPart(reqId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    r.status = 'closed';
    r.closedAt = new Date().toISOString();
    persistSupplyState(null, r);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم إغلاق طلب القطعة بعد التوريد');
  }

  function printCustomPartRequest(reqId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    const sup = (state.suppliers || []).find(s => String(s.id || '').toLowerCase() === String(r.supplierId || '').toLowerCase()) || {};
    const supName = sup.companyName || r.supplierName || '';
    const supTax = sup.taxNumber || '';
    const supIban = sup.iban || '';
    const supNatAddr = sup.nationalAddress || sup.address || 'Makkah / Jeddah, Saudi Arabia';
    const supCr = sup.crNumber || '';
    const supLogo = sup.logo || '';
    const hProf = (state.hotelProfiles && state.hotelProfiles[r.hotelId]) || {};
    const hotelName = r.hotelName || hProf.hotelName || '';
    const hotelAddr = hProf.nationalAddress || '';
    const hotelTax = hProf.taxNumber || '';
    const createdDate = r.createdAt ? new Date(r.createdAt) : new Date();
    const expDate = new Date(createdDate.getTime() + 15 * 24 * 60 * 60 * 1000);
    const fmtDate = (d) => (d.getMonth() + 1) + '/' + d.getDate() + '/' + d.getFullYear();
    const qty = Number(r.qty) || 1;
    const unitPrice = Number(r.quotedPrice) || 0;
    const exclVat = unitPrice * qty;
    const vat = exclVat * VAT_RATE;
    const inclVat = exclVat + vat;
    const imgHtml = r.partImage ? `<img src="${escapeH(r.partImage)}" alt="" style="width:42px;height:42px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">` : '—';
    const w = window.open('', '_blank', 'width=900,height=780');
    if (!w) return;
    w.document.write(`
      <!doctype html>
      <html lang="ar">
      <head>
        <meta charset="utf-8">
        <title>عرض سعر قطعة غير مدرجة / Custom Part Quotation ${escapeH(r.id)}</title>
        <style>
          body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;margin:0;padding:24px 28px;color:#1e293b;background:#fff;font-size:12px;}
          .top-header{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #cbd5e1;padding-bottom:14px;margin-bottom:16px;gap:12px;}
          .co-box{width:34%;line-height:1.5;font-size:11px;color:#334155;}
          .co-box.right{text-align:right;direction:rtl;}
          .co-box.left{text-align:left;direction:ltr;}
          .logo-box{width:32%;display:flex;justify-content:center;align-items:center;}
          .logo-box img{max-height:74px;max-width:160px;object-fit:contain;border-radius:6px;}
          .logo-placeholder{border:1px dashed #94a3b8;padding:12px 18px;border-radius:8px;font-weight:800;color:#475569;text-align:center;font-size:13px;}
          .cust-row{display:flex;justify-content:space-between;margin-bottom:16px;gap:16px;font-size:11.5px;line-height:1.6;}
          .cust-col{width:48%;}
          .cust-col.right{text-align:right;direction:rtl;}
          .cust-col.left{text-align:left;direction:ltr;}
          .q-title-bar{display:flex;justify-content:space-between;align-items:center;color:#475569;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;}
          .q-title-bar h2{margin:0;font-size:20px;font-weight:700;color:#334155;}
          .meta-row{display:flex;justify-content:space-between;font-size:11px;margin-bottom:12px;line-height:1.8;}
          .meta-left{direction:ltr;text-align:left;width:45%;}
          .meta-right{direction:rtl;text-align:right;width:45%;}
          .meta-center{text-align:center;width:20%;font-weight:600;color:#1e293b;}
          table.qt{width:100%;border-collapse:collapse;margin-top:8px;font-size:11px;}
          table.qt th{border:1px solid #94a3b8;background:#f8fafc;color:#1e293b;padding:7px 6px;text-align:center;font-weight:700;}
          table.qt td{border:1px solid #cbd5e1;padding:7px 6px;vertical-align:middle;}
          .totals-wrap{display:flex;justify-content:flex-end;margin-top:16px;}
          .totals-box{width:320px;border-collapse:collapse;font-size:12px;}
          .totals-box td{padding:6px 10px;border-bottom:1px solid #e2e8f0;}
          .totals-box tr.grand td{font-weight:900;font-size:13.5px;border-top:2px solid #334155;border-bottom:2px solid #334155;background:#f8fafc;}
          .extra-imgs{margin-top:14px;display:flex;gap:12px;flex-wrap:wrap;}
          .extra-imgs img{max-width:180px;max-height:160px;border:1px solid #cbd5e1;border-radius:6px;object-fit:contain;}
          .terms{margin-top:22px;padding-top:12px;border-top:1px solid #cbd5e1;font-size:10.5px;line-height:1.65;color:#475569;direction:ltr;text-align:left;}
          .terms h4{margin:0 0 6px;font-size:12px;color:#334155;}
          @media print { body{padding:10px 14px;} }
        </style>
      </head>
      <body>
        <div class="top-header">
          <div class="co-box left">
            <div style="font-weight:800;font-size:12px;color:#0f172a;">${escapeH(supName)}</div>
            <div>${escapeH(supNatAddr)}</div>
            ${supCr ? `<div>CR No: ${escapeH(supCr)}</div>` : ''}
            <div>VAT ID: ${escapeH(supTax || '—')}</div>
            ${supIban ? `<div>IBAN: ${escapeH(supIban)}</div>` : ''}
          </div>
          <div class="logo-box">
            ${supLogo ? `<img src="${escapeH(supLogo)}" alt="Logo">` : `<div class="logo-placeholder">${escapeH(supName || 'LOGO')}</div>`}
          </div>
          <div class="co-box right">
            <div style="font-weight:800;font-size:12px;color:#0f172a;">${escapeH(supName)}</div>
            <div>${escapeH(supNatAddr)}</div>
            ${supCr ? `<div>السجل التجاري: ${escapeH(supCr)}</div>` : ''}
            <div>الرقم الضريبي: ${escapeH(supTax || '—')}</div>
            ${supIban ? `<div>الآيبان: <span dir="ltr">${escapeH(supIban)}</span></div>` : ''}
          </div>
        </div>
        <div class="cust-row">
          <div class="cust-col left">
            <div><strong>Customer:</strong> ${escapeH(hotelName)}</div>
            <div><strong>Address:</strong> ${escapeH(hotelAddr)}</div>
            <div><strong>VAT Number:</strong> ${escapeH(hotelTax)}</div>
          </div>
          <div class="cust-col right">
            <div><strong>العميل:</strong> ${escapeH(hotelName)}</div>
            <div><strong>العنوان:</strong> ${escapeH(hotelAddr)}</div>
            <div><strong>الرقم الضريبي:</strong> ${escapeH(hotelTax)}</div>
          </div>
        </div>
        <div class="q-title-bar">
          <h2>Custom Part RFQ</h2>
          <h2>${escapeH(r.id)}</h2>
          <h2>طلب قطعة غير مدرجة</h2>
        </div>
        <div class="meta-row">
          <div class="meta-left"><div><strong>Order Date:</strong></div><div><strong>Expiration:</strong></div><div><strong>Status:</strong></div></div>
          <div class="meta-center"><div>${fmtDate(createdDate)}</div><div>${fmtDate(expDate)}</div><div>${escapeH(statusLabel(r.status))}</div></div>
          <div class="meta-right"><div><strong>تاريخ الطلب:</strong></div><div><strong>تاريخ الانتهاء:</strong></div><div><strong>الحالة:</strong></div></div>
        </div>
        <div style="text-align:right;font-size:11px;font-weight:700;margin-bottom:4px;direction:rtl;">العملة / Currency: SAR</div>
        <table class="qt">
          <thead>
            <tr>
              <th>TOTAL INCL. VAT<br>الإجمالي شامل الضريبة</th>
              <th>VAT<br>ضريبة القيمة المضافة</th>
              <th>TOTAL EXCL. VAT<br>الإجمالي قبل الضريبة</th>
              <th>UNIT PRICE<br>سعر الوحدة</th>
              <th>QTY<br>الكمية</th>
              <th>IMAGE<br>الصورة</th>
              <th>DESCRIPTION<br>الوصف</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align:right;font-weight:600;">${fmtMoney(inclVat)}</td>
              <td style="text-align:right;">${fmtMoney(vat)}</td>
              <td style="text-align:right;">${fmtMoney(exclVat)}</td>
              <td style="text-align:right;">${fmtMoney(unitPrice)}</td>
              <td style="text-align:center;">${qty}<br><span style="font-size:10px;color:#64748b;">PCS</span></td>
              <td style="text-align:center;">${imgHtml}</td>
              <td style="text-align:right;"><strong>${escapeH(r.partName || '')}</strong>${r.partNumber ? `<div style="font-size:10px;color:#64748b;">Code: ${escapeH(r.partNumber)}</div>` : ''}</td>
            </tr>
          </tbody>
        </table>
        <div class="totals-wrap">
          <table class="totals-box">
            <tr><td><strong>Untaxed Amount</strong><br><span style="font-size:10.5px;color:#475569;">المبلغ قبل الضريبة</span></td><td style="text-align:right;">${fmtMoney(exclVat)} SAR</td></tr>
            <tr><td><strong>VAT Taxes (15%)</strong><br><span style="font-size:10.5px;color:#475569;">ضريبة القيمة المضافة</span></td><td style="text-align:right;">${fmtMoney(vat)} SAR</td></tr>
            <tr class="grand"><td>Total<br><span style="font-size:11px;">الإجمالي</span></td><td style="text-align:right;">${fmtMoney(inclVat)} SAR</td></tr>
          </table>
        </div>
        ${(r.partImage || r.nameplateImage) ? `<div class="extra-imgs">${r.partImage ? `<img src="${escapeH(r.partImage)}" alt="صورة القطعة">` : ''}${r.nameplateImage ? `<img src="${escapeH(r.nameplateImage)}" alt="بيانات المعدة">` : ''}</div>` : ''}
        <div class="terms">
          <h4>Terms &amp; Conditions / الشروط والأحكام</h4>
          <div><strong>1- Validity of Quotation:</strong> This quotation is valid for (15) days from the date of issuance, unless otherwise stated in writing.</div>
          <div><strong>2- Order Confirmation:</strong> This quotation shall not be considered binding unless written approval is received from the client or an official purchase order is issued.</div>
          <div><strong>3- Payment Terms:</strong> Credit / Transfer to supplier IBAN.</div>
          <div><strong>4- Delivery Time:</strong> EX-Work / As agreed.</div>
        </div>
        <script>window.onload=function(){window.print();};<\/script>
      </body></html>
    `);
    w.document.close();
  }

  function statusLabel(st) {
    const keyMap = {
      pending_supplier: 'st_pending_supplier',
      pending: 'st_pending_supplier',
      pending_hotel_approval: 'st_pending_hotel_approval',
      pending_hotel: 'st_pending_hotel_approval',
      quoted: 'st_pending_hotel_approval',
      approved_for_execution: 'st_approved_for_execution',
      in_progress: 'st_in_progress',
      deferred: 'st_deferred',
      executed: 'st_executed',
      closed: 'st_closed',
      rejected: 'st_rejected'
    };
    return keyMap[st] ? stTxt(keyMap[st]) : (st || stTxt('st_pending_supplier'));
  }

  function simpleFallbackHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  async function hashPassword(password) {
    const raw = String(password || '');
    if (!raw) return '';
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
        return 'sha256_' + Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    return simpleFallbackHash(raw);
  }

  async function verifyPassword(sup, password) {
    const raw = String(password || '');
    if (!sup) return false;
    if (!sup.passwordHash && !sup.passwordPlain) return true;
    if (sup.passwordHash) {
      const candidate = await hashPassword(raw);
      if (candidate === sup.passwordHash) return true;
      if (simpleFallbackHash(raw) === sup.passwordHash) return true;
      return false;
    }
    return sup.passwordPlain === raw;
  }

  let _supplyFsDb = null;
  let _supplyUnsubs = [];
  let _supplySyncActive = false;

  function getSupplyFsDb() {
    if (_supplyFsDb) return _supplyFsDb;
    if (typeof window !== 'undefined' && window.firestoreDb) return window.firestoreDb;
    if (typeof firestoreDb !== 'undefined' && firestoreDb) return firestoreDb;
    return null;
  }

  function sanitizeForFs(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch (_) { return obj; }
  }

  function pushDocToFs(col, id, data) {
    const fsDb = getSupplyFsDb();
    if (!fsDb || !col || !id || !data) return;
    try {
      const clean = sanitizeForFs(data);
      clean.updatedAt = clean.updatedAt || new Date().toISOString();
      fsDb.collection(col).doc(String(id)).set(clean, { merge: true }).catch((err) => {
        console.warn('Firestore supply write error [' + col + '/' + id + ']:', err && err.code ? err.code : err);
      });
    } catch (_) {}
  }

  function pushSupplierToFs(sup) {
    if (sup && sup.id) pushDocToFs('suppliers', sup.id, sup);
  }

  function pushHotelProfileToFs(hotelId, profile) {
    if (hotelId && profile) pushDocToFs('hotel_profiles', hotelId, Object.assign({ id: hotelId }, profile));
  }

  function persistSupplyState(quoteDoc, customDoc, supplierDoc, hotelProfileEntry) {
    if (typeof state !== 'undefined') {
      try { localStorage.setItem('MULTI_HOTEL_CMMS_V7_STATE', JSON.stringify(state)); } catch (_) {}
    }
    if (typeof saveState === 'function') {
      try { saveState(); } catch (_) {}
    }
    try {
      if (quoteDoc && quoteDoc.id) pushDocToFs('supplier_quotes', quoteDoc.id, quoteDoc);
      if (customDoc && customDoc.id) pushDocToFs('custom_part_requests', customDoc.id, customDoc);
      if (supplierDoc && supplierDoc.id) pushSupplierToFs(supplierDoc);
      if (hotelProfileEntry && hotelProfileEntry.hotelId && hotelProfileEntry.profile) {
        pushHotelProfileToFs(hotelProfileEntry.hotelId, hotelProfileEntry.profile);
      }
    } catch (_) {}
    try { if (window.AlwateenSupply && typeof window.AlwateenSupply.updateQuotesHeaderBadge === 'function') window.AlwateenSupply.updateQuotesHeaderBadge(); } catch (_) {}
  }

  function attachSupplyFirestoreListeners(fsDb) {
    if (!fsDb) return;
    _supplyFsDb = fsDb;
    if (_supplySyncActive) {
      _supplyUnsubs.forEach(u => { try { u(); } catch (_) {} });
      _supplyUnsubs = [];
    }
    _supplySyncActive = true;

    const saveLocalOnly = () => {
      try { if (typeof state !== 'undefined') localStorage.setItem('MULTI_HOTEL_CMMS_V7_STATE', JSON.stringify(state)); } catch (_) {}
      try { refreshAllSupplyViews(); } catch (_) {}
      try {
        const trk = document.getElementById('modal-quotes-tracker');
        if (trk && !trk.classList.contains('hidden')) renderQuotesTrackerBody();
      } catch (_) {}
      try { if (window.AlwateenSupply && typeof window.AlwateenSupply.updateQuotesHeaderBadge === 'function') window.AlwateenSupply.updateQuotesHeaderBadge(); } catch (_) {}
    };

    // 1. Suppliers collection
    _supplyUnsubs.push(fsDb.collection('suppliers').onSnapshot((snap) => {
      if (typeof state === 'undefined') return;
      ensureSupplyState(state);
      if (snap.empty) {
        // Seed existing local suppliers once so they appear on other devices
        (state.suppliers || []).forEach(s => { if (s && s.id && !s.deleted) pushSupplierToFs(s); });
        return;
      }
      const remoteList = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!d || d.deleted === true) return;
        if (!d.id) d.id = doc.id;
        remoteList.push(d);
      });
      state.suppliers = remoteList;
      saveLocalOnly();
    }, (err) => console.warn('suppliers sync error:', err && err.code)));

    // 2. Supplier quotes collection
    _supplyUnsubs.push(fsDb.collection('supplier_quotes').onSnapshot((snap) => {
      if (typeof state === 'undefined') return;
      ensureSupplyState(state);
      if (snap.empty && (state.supplierQuotes || []).length) {
        (state.supplierQuotes || []).forEach(q => { if (q && q.id) pushDocToFs('supplier_quotes', q.id, q); });
        return;
      }
      const list = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!d || d.deleted === true) return;
        if (!d.id) d.id = doc.id;
        list.push(d);
      });
      list.sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
      state.supplierQuotes = list;
      saveLocalOnly();
    }, (err) => console.warn('supplier_quotes sync error:', err && err.code)));

    // 3. Custom part requests collection
    _supplyUnsubs.push(fsDb.collection('custom_part_requests').onSnapshot((snap) => {
      if (typeof state === 'undefined') return;
      ensureSupplyState(state);
      if (snap.empty && (state.customPartRequests || []).length) {
        (state.customPartRequests || []).forEach(r => { if (r && r.id) pushDocToFs('custom_part_requests', r.id, r); });
        return;
      }
      const list = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!d || d.deleted === true) return;
        if (!d.id) d.id = doc.id;
        list.push(d);
      });
      list.sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
      state.customPartRequests = list;
      saveLocalOnly();
    }, (err) => console.warn('custom_part_requests sync error:', err && err.code)));

    // 4. Hotel profiles collection
    _supplyUnsubs.push(fsDb.collection('hotel_profiles').onSnapshot((snap) => {
      if (typeof state === 'undefined') return;
      ensureSupplyState(state);
      if (snap.empty) {
        Object.keys(state.hotelProfiles || {}).forEach(k => {
          pushHotelProfileToFs(k, state.hotelProfiles[k]);
        });
        return;
      }
      const map = {};
      snap.forEach(doc => {
        const d = doc.data();
        if (d) map[doc.id] = d;
      });
      state.hotelProfiles = map;
      saveLocalOnly();
    }, (err) => console.warn('hotel_profiles sync error:', err && err.code)));
  }

  window.onFirestoreReady = function (fsDb) {
    attachSupplyFirestoreListeners(fsDb);
  };

  function compressImageFile(file, opts) {
    const options = opts || {};
    const maxDim = Number(options.maxDim) || 1000;
    const maxBytes = Number(options.maxBytes) || MAX_IMG_BYTES;
    const isLogo = Boolean(options.isLogo);
    return new Promise((resolve) => {
      if (!file) return resolve('');
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (isLogo) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);
          let quality = isLogo ? 0.85 : 0.78;
          let out = canvas.toDataURL('image/jpeg', quality);
          while (out.length > maxBytes * 1.37 && quality > 0.25) {
            quality -= 0.08;
            out = canvas.toDataURL('image/jpeg', quality);
          }
          resolve(out);
        };
        img.onerror = () => resolve(String(ev.target.result || ''));
        img.src = String(ev.target.result || '');
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  function encodeFbConfigForUrl() {
    try {
      let raw = (typeof state !== 'undefined' && state.firebaseConfig) ? state.firebaseConfig : '';
      if (!raw) raw = localStorage.getItem('alwateen_firebase_config_v1') || '';
      if (!raw) return '';
      const str = typeof raw === 'string' ? raw.trim() : JSON.stringify(raw);
      if (!str || str.indexOf('projectId') === -1) return '';
      return btoa(unescape(encodeURIComponent(str)));
    } catch (_) { return ''; }
  }

  function getSupplierPortalUrl(supId) {
    const base = window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    const fb = encodeFbConfigForUrl();
    return `${base}supplier-portal.html?id=${encodeURIComponent(supId)}${fb ? '&fb=' + encodeURIComponent(fb) : ''}`;
  }

  function openSupplierPortalById(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    setActiveSupplierSession({ supplierId: sup.id, loggedAt: Date.now(), viaAdminLink: isAdminRole() });
    renderSupplierPortal();
    updateCartFab();
    const panel = document.getElementById('supplier-portal-view');
    if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (typeof showToast === 'function') showToast('تم فتح بوابة المورد: ' + sup.companyName);
  }

  function getSupplierRegisterUrl() {
    const base = window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    const fb = encodeFbConfigForUrl();
    return `${base}supplier-portal.html?mode=register${fb ? '&fb=' + encodeURIComponent(fb) : ''}`;
  }

  function copySupplierRegisterLink() {
    const url = getSupplierRegisterUrl();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    if (typeof showToast === 'function') showToast('تم نسخ رابط تسجيل الموردين العام');
  }

  function copySupplierPortalLink(supId) {
    const url = getSupplierPortalUrl(supId);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    if (typeof showToast === 'function') showToast('تم نسخ رابط بوابة المورد');
  }

  function ensureFloatingSupplierFab() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    let fab = document.getElementById('alwateen-supplier-fab');
    if (!fab) {
      fab = document.createElement('div');
      fab.id = 'alwateen-supplier-fab';
      fab.style.cssText = 'position:fixed;bottom:18px;left:18px;z-index:9998;display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
      document.body.appendChild(fab);
    }

    const loginView = document.getElementById('view-app-login');
    const welcomeView = document.getElementById('view-welcome');
    const onAuthScreen = (loginView && !loginView.classList.contains('hidden')) || (welcomeView && !welcomeView.classList.contains('hidden'));
    const show = canAccessSupplierPricing() && !onAuthScreen;
    if (!show) {
      fab.style.display = 'none';
      return;
    }
    fab.style.display = 'flex';

    const cartQty = (state.supplierCart || []).reduce((acc, r) => acc + (Number(r.qty) || 0), 0);
    const buttons = [];
    if (isAdminRole()) {
      buttons.push(`<button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.jumpToAdminSuppliers()">${stTxt('suppliersFab')}</button>`);
    }
    if (isHotelOrEngineerRole() && !isAdminRole()) {
      buttons.push(`<button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.openMarketplace()">${stTxt('marketFab')}</button>`);
      buttons.push(`<button type="button" class="btn btn-outline btn-sm" style="background:var(--card,#141a24);" onclick="window.AlwateenSupply.openCart()">${stTxt('cartFab')} (${cartQty})</button>`);
      buttons.push(`<button type="button" class="btn btn-outline btn-sm" style="background:var(--card,#141a24);" onclick="window.AlwateenSupply.openCustomPartModal()">${stTxt('customFab')}</button>`);
    }
    fab.innerHTML = buttons.join('');
  }

  function jumpToAdminSuppliers() {
    showAdminSuppliersTab();
    const el = document.getElementById('atab-suppliers');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function ensureModalsExist() {
    if (!document.getElementById('modal-supplier-market')) {
      const m = document.createElement('div');
      m.id = 'modal-supplier-market';
      m.className = 'modal hidden';
      m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;';
      m.innerHTML = `
        <div class="card" style="width:min(980px,100%);max-height:90vh;overflow:auto;padding:18px;background:var(--card,#141a24);border-radius:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
            <h3 style="margin:0;font-weight:900;">🏪 سوق الموردين وقطع الغيار</h3>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.closeModalEl('modal-supplier-market')">✕ إغلاق</button>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
            <input id="market-search-input" type="text" placeholder="ابحث باسم القطعة أو الكود..." oninput="window.AlwateenSupply.renderMarketplace()" style="flex:1;min-width:200px;">
            <select id="market-supplier-filter" onchange="window.AlwateenSupply.renderMarketplace()" style="min-width:200px;"></select>
          </div>
          <div id="market-items-grid" class="grid-3" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;"></div>
        </div>
      `;
      document.body.appendChild(m);
    }

    if (!document.getElementById('modal-quote-cart')) {
      const m = document.createElement('div');
      m.id = 'modal-quote-cart';
      m.className = 'modal hidden';
      m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:10001;display:flex;align-items:center;justify-content:center;padding:16px;';
      m.innerHTML = `
        <div class="card" style="width:min(960px,100%);max-height:90vh;overflow:auto;padding:18px;background:var(--card,#141a24);border-radius:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
            <h3 style="margin:0;font-weight:900;">🧺 سلة طلبات عروض الأسعار (15% VAT)</h3>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.closeModalEl('modal-quote-cart')">✕ إغلاق</button>
          </div>
          <div id="quote-cart-body"></div>
        </div>
      `;
      document.body.appendChild(m);
    }

    if (!document.getElementById('modal-custom-part')) {
      const m = document.createElement('div');
      m.id = 'modal-custom-part';
      m.className = 'modal hidden';
      m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:10002;display:flex;align-items:center;justify-content:center;padding:16px;';
      m.innerHTML = `
        <div class="card" style="width:min(760px,100%);max-height:90vh;overflow:auto;padding:18px;background:var(--card,#141a24);border-radius:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
            <h3 style="margin:0;font-weight:900;">🧩 طلب قطعة غيار غير مدرجة من مورد محدد</h3>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.closeModalEl('modal-custom-part')">✕ إغلاق</button>
          </div>
          <div id="custom-part-form-body"></div>
        </div>
      `;
      document.body.appendChild(m);
    }
  }


  function bindModalBackdropClose() {
    ['modal-supplier-market', 'modal-quote-cart', 'modal-custom-part', 'modal-quotes-tracker', 'modal-quote-detail', 'modal-logo-preview'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.dataset.backdropBound) {
        el.dataset.backdropBound = '1';
        el.addEventListener('click', (e) => {
          if (e.target === el) closeModalEl(id);
        });
      }
    });
  }

  function openModalEl(id) {
    ensureModalsExist();
    bindModalBackdropClose();
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('open');
    el.style.removeProperty('display');
  }

  function closeModalEl(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('open');
    el.style.setProperty('display', 'none', 'important');
  }

  function addToSupplierCart(supplierId, itemId, qty) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supplierId);
    if (!sup) return;
    const itm = (sup.items || []).find(i => i.id === itemId);
    if (!itm || itm.active === false) return;
    const q = Math.max(1, Number(qty) || 1);
    const existing = state.supplierCart.find(c => c.supplierId === supplierId && c.itemId === itemId);
    if (existing) existing.qty += q;
    else state.supplierCart.push({ supplierId, itemId, qty: q });
    persistSupplyState();
    updateCartFab();
    if (typeof showToast === 'function') showToast('تمت إضافة القطعة إلى سلة عروض الأسعار');
  }

  function updateCartQty(idx, delta) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const row = state.supplierCart[idx];
    if (!row) return;
    row.qty += delta;
    if (row.qty <= 0) state.supplierCart.splice(idx, 1);
    persistSupplyState();
    updateCartFab();
    renderQuoteCartModal();
  }

  function removeCartItem(idx) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    state.supplierCart.splice(idx, 1);
    persistSupplyState();
    updateCartFab();
    renderQuoteCartModal();
  }

  function updateCartFab() {
    ensureFloatingSupplierFab();
  }

  function openSupplierMarketplace(searchQuery) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    ensureModalsExist();
    const inp = document.getElementById('market-search-input');
    if (inp && typeof searchQuery === 'string') inp.value = searchQuery;
    renderSupplierMarketplace();
    openModalEl('modal-supplier-market');
  }

  function renderSupplierMarketplace() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const selSup = document.getElementById('market-supplier-filter');
    const q = ((document.getElementById('market-search-input') || {}).value || '').trim().toLowerCase();
    const grid = document.getElementById('market-items-grid');
    if (!grid) return;

    const activeSuppliers = (state.suppliers || []).filter(s => s.active !== false);
    if (selSup) {
      const prev = selSup.value;
      selSup.innerHTML = '<option value="">جميع الموردين</option>' + activeSuppliers.map(s => `<option value="${escapeH(s.id)}">${escapeH(s.companyName)}</option>`).join('');
      if (prev) selSup.value = prev;
    }
    const chosenSupId = selSup ? selSup.value : '';

    const cards = [];
    activeSuppliers.forEach(sup => {
      if (chosenSupId && sup.id !== chosenSupId) return;
      (sup.items || []).forEach(itm => {
        if (itm.active === false) return;
        const hay = `${sup.companyName} ${itm.name} ${itm.code || ''} ${itm.specs || ''}`.toLowerCase();
        if (q && !hay.includes(q)) return;
        const stock = Number(itm.stock) || 0;
        cards.push(`
          <div class="card" style="padding:14px;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
              <div>
                <div style="font-weight:800;font-size:0.98rem;">${escapeH(itm.name)}</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">${escapeH(itm.code || '')} ${itm.specs ? '• ' + escapeH(itm.specs) : ''}</div>
              </div>
              <span class="badge ${stock > 0 ? 'badge-ok' : 'badge-warn'}">${stock > 0 ? 'متاح (' + stock + ')' : 'غير متاح'}</span>
            </div>
            <div style="font-size:0.8rem;color:var(--accent);">المورد: ${escapeH(sup.companyName)}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:8px;border-top:1px solid var(--border);">
              <strong style="font-size:1rem;">${fmtMoney(itm.price)}</strong>
              <button type="button" class="btn btn-primary btn-sm" ${stock <= 0 ? 'disabled' : ''} onclick="window.AlwateenSupply.addToCart('${escapeJs(sup.id)}','${escapeJs(itm.id)}',1)">🛒 أضف للسلة</button>
            </div>
          </div>
        `);
      });
    });

    grid.innerHTML = cards.length ? cards.join('') : '<div class="card" style="padding:18px;color:var(--text-muted);">لا توجد قطع مطابقة للبحث.</div>';
    updateCartFab();
  }

  function getHotelKey() {
    if (typeof currentHotelId !== 'undefined' && currentHotelId) return currentHotelId;
    if (typeof state !== 'undefined' && Array.isArray(state.hotels) && state.hotels[0]) return state.hotels[0].id;
    return 'DEFAULT_HOTEL';
  }

  function openQuoteCartModal() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    ensureModalsExist();
    renderQuoteCartModal();
    openModalEl('modal-quote-cart');
  }

  function renderQuoteCartModal() {
    const body = document.getElementById('quote-cart-body');
    if (!body || typeof state === 'undefined') return;
    ensureSupplyState(state);

    const hKey = getHotelKey();
    const savedProfile = state.hotelProfiles[hKey] || {};
    const currentHotelObj = (typeof state !== 'undefined' && Array.isArray(state.hotels)) ? (state.hotels.find(h => h.id === hKey) || {}) : {};

    const grouped = {};
    (state.supplierCart || []).forEach((row, idx) => {
      const sup = (state.suppliers || []).find(s => s.id === row.supplierId);
      const itm = sup ? (sup.items || []).find(i => i.id === row.itemId) : null;
      if (!sup || !itm) return;
      if (!grouped[sup.id]) grouped[sup.id] = { supplier: sup, lines: [] };
      grouped[sup.id].lines.push({ idx, item: itm, qty: Number(row.qty) || 1 });
    });

    const groupKeys = Object.keys(grouped);
    let groupsHtml = '';
    if (!groupKeys.length) {
      groupsHtml = '<div class="card" style="padding:16px;color:var(--text-muted);">السلة فارغة. اختر قطع غيار من سوق الموردين أولًا.</div>';
    } else {
      groupsHtml = groupKeys.map(sid => {
        const g = grouped[sid];
        const sup = g.supplier;
        const subtotal = g.lines.reduce((s, l) => s + (Number(l.item.price) || 0) * l.qty, 0);
        const vat = subtotal * VAT_RATE;
        const total = subtotal + vat;
        const rowsHtml = g.lines.map(l => `
          <tr>
            <td>${escapeH(l.item.name)} <span style="color:var(--text-muted);font-size:0.78rem;">(${escapeH(l.item.code || '')})</span></td>
            <td>${fmtMoney(l.item.price)}</td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.updateQty(${l.idx},-1)">-</button>
              <strong style="margin:0 6px;">${l.qty}</strong>
              <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.updateQty(${l.idx},1)">+</button>
            </td>
            <td>${fmtMoney((Number(l.item.price) || 0) * l.qty)}</td>
            <td><button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.removeItem(${l.idx})">✕</button></td>
          </tr>
        `).join('');

        return `
          <div class="card" style="padding:14px;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;border-bottom:1px solid var(--border);padding-bottom:8px;">
              <div>
                <div style="font-weight:900;font-size:1rem;">${escapeH(sup.companyName)}</div>
                <div style="font-size:0.8rem;color:var(--text-muted);">الرقم الضريبي: <strong>${escapeH(sup.taxNumber || '—')}</strong> • الآيبان (IBAN): <strong dir="ltr">${escapeH(sup.iban || '—')}</strong></div>
              </div>
              <span class="badge badge-info">عرض سعر مسودة</span>
            </div>
            <div style="overflow-x:auto;">
              <table class="quote-table">
                <thead><tr><th>الصنف</th><th>السعر</th><th>الكمية</th><th>الإجمالي</th><th></th></tr></thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
            <div style="margin-top:10px;text-align:left;font-size:0.9rem;line-height:1.8;">
              <div>المجموع الفرعي: <strong>${fmtMoney(subtotal)}</strong></div>
              <div>ضريبة القيمة المضافة (15%): <strong>${fmtMoney(vat)}</strong></div>
              <div style="font-size:1.05rem;color:var(--accent);">الإجمالي النهائي شامل الضريبة: <strong>${fmtMoney(total)}</strong></div>
            </div>
          </div>
        `;
      }).join('');
    }

    body.innerHTML = `
      <div class="card" style="padding:14px;margin-bottom:14px;">
        <h4 style="margin-bottom:8px;font-weight:800;">بيانات الفندق لطلب عرض السعر (تُحفظ تلقائيًا للمرات القادمة)</h4>
        <div class="grid-3" style="gap:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">
          <div>
            <label>اسم الفندق</label>
            <input id="q-hotel-name" type="text" value="${escapeH(savedProfile.hotelName || currentHotelObj.name || '')}" placeholder="مثال: دبل تري مكة العزيزية">
          </div>
          <div>
            <label>الرقم الضريبي للفندق</label>
            <input id="q-hotel-tax" type="text" value="${escapeH(savedProfile.taxNumber || '')}" placeholder="3xxxxxxxxxxxx03">
          </div>
          <div>
            <label>العنوان الوطني</label>
            <input id="q-hotel-address" type="text" value="${escapeH(savedProfile.nationalAddress || '')}" placeholder="الرمز البريدي / الحي / الشارع">
          </div>
        </div>
      </div>
      ${groupsHtml}
      <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" ${!groupKeys.length ? 'disabled' : ''} onclick="window.AlwateenSupply.submitQuoteRequests()">📤 إرسال طلب عرض السعر للموردين</button>
      </div>
    `;
  }

  function submitQuoteRequests() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const hotelName = (document.getElementById('q-hotel-name')?.value || '').trim();
    const taxNumber = (document.getElementById('q-hotel-tax')?.value || '').trim();
    const nationalAddress = (document.getElementById('q-hotel-address')?.value || '').trim();
    if (!hotelName || !taxNumber || !nationalAddress) {
      if (typeof showToast === 'function') showToast('يرجى إدخال اسم الفندق والرقم الضريبي والعنوان الوطني أولًا');
      return;
    }

    const hKey = getHotelKey();
    state.hotelProfiles[hKey] = { hotelName, taxNumber, nationalAddress, updatedAt: new Date().toISOString() };
    pushHotelProfileToFs(hKey, state.hotelProfiles[hKey]);

    const grouped = {};
    (state.supplierCart || []).forEach(row => {
      const sup = (state.suppliers || []).find(s => s.id === row.supplierId) || (state.suppliers || [])[0];
      const itm = sup ? ((sup.items || []).find(i => i.id === row.itemId) || (sup.items || [])[0]) : null;
      if (!sup || !itm) return;
      if (!grouped[sup.id]) grouped[sup.id] = { supplier: sup, lines: [] };
      grouped[sup.id].lines.push({
        itemId: itm.id,
        code: itm.code || '',
        name: itm.name,
        price: Number(itm.price) || 0,
        qty: Number(row.qty) || 1
      });
    });

    const createdIds = [];
    Object.values(grouped).forEach(g => {
      const subtotal = g.lines.reduce((s, l) => s + l.price * l.qty, 0);
      const vatAmount = Number((subtotal * VAT_RATE).toFixed(2));
      const totalWithVat = Number((subtotal + vatAmount).toFixed(2));
      const qId = 'RFQ-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 90 + 10);
      const quoteDoc = {
        id: qId,
        createdAt: new Date().toISOString(),
        status: 'pending_supplier',
        requestedByRole: getRoleSafe(),
        hotelId: hKey,
        hotelProfile: { hotelName, taxNumber, nationalAddress },
        supplierId: String(g.supplier.id || '').trim().toUpperCase(),
        supplierSnapshot: {
          companyName: g.supplier.companyName,
          taxNumber: g.supplier.taxNumber || '',
          iban: g.supplier.iban || '',
          address: g.supplier.address || '',
          nationalAddress: g.supplier.nationalAddress || '',
          crNumber: g.supplier.crNumber || '',
          logo: g.supplier.logo || ''
        },
        items: g.lines,
        subtotal: Number(subtotal.toFixed(2)),
        vatRate: VAT_RATE,
        vatAmount,
        totalWithVat,
        supplierNotes: '',
        hotelNotes: ''
      };
      state.supplierQuotes.unshift(quoteDoc);
      persistSupplyState(quoteDoc);
      createdIds.push(qId);
    });

    state.supplierCart = [];
    try { if (window.AlwateenSupply && typeof window.AlwateenSupply.updateQuotesHeaderBadge === 'function') window.AlwateenSupply.updateQuotesHeaderBadge(); } catch (_) {}
    persistSupplyState();
    refreshAllSupplyViews();
    closeModalEl('modal-quote-cart');
    if (typeof showToast === 'function') showToast('تم إرسال الطلب للمورد (' + createdIds.join(', ') + ')');
    if (typeof openQuotesTrackerModal === 'function') {
      setTimeout(() => { try { openQuotesTrackerModal(); } catch (_) {} }, 250);
    }
  }

  // دورة الاعتماد الثلاثية: 1) المورد يوافق/يعدّل -> 2) الفندق يعتمد -> 3) يعود للمورد للتنفيذ
  function supplierApproveQuote(quoteId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    const noteEl = document.getElementById('sup-quote-note-' + quoteId);
    if (noteEl) q.supplierNotes = noteEl.value.trim();
    const priceInputs = document.querySelectorAll(`[data-quote-price="${quoteId}"]`);
    if (priceInputs.length) {
      let subtotal = 0;
      priceInputs.forEach(inp => {
        const idx = Number(inp.getAttribute('data-idx'));
        const newPrice = Math.max(0, Number(inp.value || 0));
        if (q.items && q.items[idx]) {
          q.items[idx].price = newPrice;
          subtotal += newPrice * (Number(q.items[idx].qty) || 1);
        }
      });
      q.subtotal = Number(subtotal.toFixed(2));
      q.vatAmount = Number((subtotal * VAT_RATE).toFixed(2));
      q.totalWithVat = Number((subtotal + q.vatAmount).toFixed(2));
    }
    q.status = 'pending_hotel_approval';
    q.supplierApprovedAt = new Date().toISOString();
    persistSupplyState(q);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم إرسال عرض السعر لإدارة الفندق للاعتماد');
  }

  function hotelApproveQuote(quoteId) {
    if (typeof state === 'undefined') return;
    if (!canDecideQuotes()) {
      if (typeof showToast === 'function') showToast('صلاحية قبول عروض الأسعار خاصة بإدارة الفندق وإدارة الشركة فقط');
      return;
    }
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    if (!isAdminRole() && !canHotelDecideStatus(q.status)) {
      if (typeof showToast === 'function') showToast('لا يمكن تقييم الطلب قبل مراجعة وموافقة المورد أولًا');
      return;
    }
    const noteEl = document.getElementById('qmodal-note-' + quoteId) || document.getElementById('trk-note-' + quoteId) || document.getElementById('hotel-quote-note-' + quoteId);
    if (noteEl) q.hotelNotes = noteEl.value.trim();
    q.status = 'approved_for_execution';
    q.hotelApprovedAt = new Date().toISOString();
    persistSupplyState(q);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم قبول الطلب وإعادته للمورد للتنفيذ والتوريد');
  }

  function supplierMarkInProgress(quoteId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    q.status = 'in_progress';
    q.inProgressAt = new Date().toISOString();
    persistSupplyState(q);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم تحديث الحالة إلى: تحت التنفيذ');
  }

  function supplierMarkExecuted(quoteId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    q.status = 'executed';
    q.executedAt = new Date().toISOString();
    persistSupplyState(q);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم تسجيل توريد الطلب');
  }

  function deferQuote(quoteId) {
    if (typeof state === 'undefined') return;
    if (!canDecideQuotes()) {
      if (typeof showToast === 'function') showToast('صلاحية تأجيل عروض الأسعار خاصة بإدارة الفندق وإدارة الشركة فقط');
      return;
    }
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    if (!isAdminRole() && !canHotelDecideStatus(q.status)) {
      if (typeof showToast === 'function') showToast('لا يمكن تأجيل الطلب قبل مراجعة وموافقة المورد أولًا');
      return;
    }
    const noteEl = document.getElementById('qmodal-note-' + quoteId) || document.getElementById('trk-note-' + quoteId) || document.getElementById('hotel-quote-note-' + quoteId);
    if (noteEl && noteEl.value.trim()) q.hotelNotes = noteEl.value.trim();
    q.status = 'deferred';
    q.deferredAt = new Date().toISOString();
    persistSupplyState(q);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم تأجيل عرض السعر للمراجعة لاحقًا');
  }

  function rejectQuote(quoteId) {
    if (typeof state === 'undefined') return;
    if (!canDecideQuotes() && !getActiveSupplierSession()) {
      if (typeof showToast === 'function') showToast('صلاحية رفض عروض الأسعار خاصة بإدارة الفندق وإدارة الشركة فقط');
      return;
    }
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    if (!isAdminRole() && !getActiveSupplierSession() && !canHotelDecideStatus(q.status)) {
      if (typeof showToast === 'function') showToast('لا يمكن رفض الطلب قبل مراجعة وموافقة المورد أولًا');
      return;
    }
    const noteEl = document.getElementById('qmodal-note-' + quoteId) || document.getElementById('trk-note-' + quoteId) || document.getElementById('hotel-quote-note-' + quoteId);
    if (noteEl && noteEl.value.trim()) q.hotelNotes = noteEl.value.trim();
    q.status = 'rejected';
    q.rejectedAt = new Date().toISOString();
    persistSupplyState(q);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم رفض عرض السعر');
  }

  // طلب قطع غيار غير مدرجة من مورد محدد
  function openCustomPartModal() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    ensureModalsExist();
    const body = document.getElementById('custom-part-form-body');
    if (!body) return;
    const activeSuppliers = (state.suppliers || []).filter(s => s.active !== false);
    const hKey = getHotelKey();
    const savedProfile = state.hotelProfiles[hKey] || {};
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
        <div>
          <label>اختر المورد *</label>
          <select id="cp-supplier">${activeSuppliers.map(s => `<option value="${escapeH(s.id)}">${escapeH(s.companyName)}</option>`).join('')}</select>
        </div>
        <div>
          <label>اسم القطعة *</label>
          <input id="cp-name" type="text" placeholder="مثال: حساس حرارة فرن كونفيكشن">
        </div>
        <div>
          <label>رقم القطعة / الكود *</label>
          <input id="cp-code" type="text" placeholder="مثال: RT-SN-902">
        </div>
        <div>
          <label>الكمية المطلوبة</label>
          <input id="cp-qty" type="number" min="1" value="1">
        </div>
        <div>
          <label>اسم الفندق</label>
          <input id="cp-hotel" type="text" value="${escapeH(savedProfile.hotelName || '')}" placeholder="اسم الفندق">
        </div>
        <div>
          <label>ملاحظات إضافية</label>
          <input id="cp-notes" type="text" placeholder="الجهد الكهربائي أو المقاس">
        </div>
        <div>
          <label>صورة القطعة (تُضغط تلقائيًا لأقل من 150 KB)</label>
          <input id="cp-part-img" type="file" accept="image/*">
        </div>
        <div>
          <label>صورة بيانات المعدة (Nameplate) إن وجدت</label>
          <input id="cp-plate-img" type="file" accept="image/*">
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;">
        <button type="button" class="btn btn-primary" onclick="window.AlwateenSupply.submitCustomPartRequest()">📤 إرسال طلب القطعة للمورد</button>
      </div>
    `;
    openModalEl('modal-custom-part');
  }

  async function submitCustomPartRequest() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const supplierId = (document.getElementById('cp-supplier')?.value || '').trim();
    const partName = (document.getElementById('cp-name')?.value || '').trim();
    const partNumber = (document.getElementById('cp-code')?.value || '').trim();
    const qty = Math.max(1, Number(document.getElementById('cp-qty')?.value || 1));
    const hotelName = (document.getElementById('cp-hotel')?.value || '').trim();
    const notes = (document.getElementById('cp-notes')?.value || '').trim();
    const partFile = document.getElementById('cp-part-img')?.files?.[0];
    const plateFile = document.getElementById('cp-plate-img')?.files?.[0];

    if (!supplierId || !partName || !partNumber) {
      if (typeof showToast === 'function') showToast('يرجى اختيار المورد وإدخال اسم القطعة ورقمها');
      return;
    }

    const sup = (state.suppliers || []).find(s => s.id === supplierId);
    const partImage = partFile ? await compressImageFile(partFile) : '';
    const nameplateImage = plateFile ? await compressImageFile(plateFile) : '';
    const hKey = getHotelKey();

    const doc = {
      id: 'CPR-' + Date.now().toString(36).toUpperCase(),
      createdAt: new Date().toISOString(),
      status: 'pending_supplier',
      requestedByRole: getRoleSafe(),
      hotelId: hKey,
      hotelName: hotelName || (state.hotelProfiles[hKey]?.hotelName || hKey),
      supplierId,
      supplierName: sup ? sup.companyName : supplierId,
      partName,
      partNumber,
      qty,
      notes,
      partImage,
      nameplateImage,
      quotedPrice: 0,
      supplierNotes: '',
      hotelNotes: ''
    };

    state.customPartRequests.unshift(doc);
    persistSupplyState(null, doc);
    refreshAllSupplyViews();
    closeModalEl('modal-custom-part');
    if (typeof showToast === 'function') showToast('تم إرسال طلب القطعة غير المدرجة للمورد');
  }

  function supplierQuoteCustomPart(reqId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    const price = Math.max(0, Number(document.getElementById('cp-price-' + reqId)?.value || 0));
    const note = (document.getElementById('cp-sup-note-' + reqId)?.value || '').trim();
    r.quotedPrice = price;
    r.quotedTotalWithVat = Number((price * (Number(r.qty) || 1) * (1 + VAT_RATE)).toFixed(2));
    r.supplierNotes = note;
    r.status = 'pending_hotel_approval';
    persistSupplyState(null, r);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم إرسال تسعير القطعة للفندق للاعتماد');
  }

  function hotelApproveCustomPart(reqId) {
    if (typeof state === 'undefined') return;
    if (!canDecideQuotes()) {
      if (typeof showToast === 'function') showToast('صلاحية قبول طلبات القطع خاصة بإدارة الفندق وإدارة الشركة فقط');
      return;
    }
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    if (!isAdminRole() && !canHotelDecideStatus(r.status)) {
      if (typeof showToast === 'function') showToast('لا يمكن تقييم الطلب قبل تسعير المورد وموافقته أولًا');
      return;
    }
    r.status = 'approved_for_execution';
    r.hotelApprovedAt = new Date().toISOString();
    persistSupplyState(null, r);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم قبول الطلب وإعادته للمورد للتنفيذ والتوريد');
  }

  function deferCustomPart(reqId) {
    if (typeof state === 'undefined') return;
    if (!canDecideQuotes()) {
      if (typeof showToast === 'function') showToast('صلاحية التأجيل خاصة بإدارة الفندق وإدارة الشركة فقط');
      return;
    }
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    if (!isAdminRole() && !canHotelDecideStatus(r.status)) return;
    r.status = 'deferred';
    r.deferredAt = new Date().toISOString();
    persistSupplyState(null, r);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم تأجيل طلب القطعة للمراجعة');
  }

  function rejectCustomPart(reqId) {
    if (typeof state === 'undefined') return;
    if (!canDecideQuotes() && !getActiveSupplierSession()) {
      if (typeof showToast === 'function') showToast('صلاحية الرفض خاصة بإدارة الفندق وإدارة الشركة فقط');
      return;
    }
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    if (!isAdminRole() && !getActiveSupplierSession() && !canHotelDecideStatus(r.status)) return;
    r.status = 'rejected';
    r.rejectedAt = new Date().toISOString();
    persistSupplyState(null, r);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم رفض طلب القطعة');
  }

  function supplierInProgressCustomPart(reqId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    r.status = 'in_progress';
    r.inProgressAt = new Date().toISOString();
    persistSupplyState(null, r);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم تحديث الحالة إلى: تحت التنفيذ');
  }

  function supplierExecuteCustomPart(reqId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const r = (state.customPartRequests || []).find(x => x.id === reqId);
    if (!r) return;
    r.status = 'executed';
    r.executedAt = new Date().toISOString();
    persistSupplyState(null, r);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم تسجيل توريد القطعة');
  }

  function printQuote(quoteId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    const sup = (state.suppliers || []).find(s => String(s.id || '').toLowerCase() === String(q.supplierId || '').toLowerCase()) || q.supplierSnapshot || {};
    const supName = sup.companyName || q.supplierSnapshot?.companyName || '';
    const supTax = sup.taxNumber || q.supplierSnapshot?.taxNumber || '';
    const supIban = sup.iban || q.supplierSnapshot?.iban || '';
    const supNatAddr = sup.nationalAddress || q.supplierSnapshot?.nationalAddress || '';
    const supAddr = supNatAddr || sup.address || q.supplierSnapshot?.address || 'Makkah / Jeddah, Saudi Arabia';
    const supCr = sup.crNumber || q.supplierSnapshot?.crNumber || '';
    const supLogo = sup.logo || q.supplierSnapshot?.logo || '';
    const hotelName = q.hotelProfile?.hotelName || '';
    const hotelAddr = q.hotelProfile?.nationalAddress || '';
    const hotelTax = q.hotelProfile?.taxNumber || '';
    const createdDate = q.createdAt ? new Date(q.createdAt) : new Date();
    const expDate = new Date(createdDate.getTime() + 15 * 24 * 60 * 60 * 1000);
    const fmtDate = (d) => (d.getMonth() + 1) + '/' + d.getDate() + '/' + d.getFullYear();

    const rows = (q.items || []).map(i => {
      const qty = Number(i.qty) || 1;
      const unitPrice = Number(i.price) || 0;
      const exclVat = unitPrice * qty;
      const vat = exclVat * 0.15;
      const inclVat = exclVat + vat;
      const imgHtml = i.image ? `<img src="${escapeH(i.image)}" alt="" style="width:42px;height:42px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;">` : '—';
      return `
        <tr>
          <td style="text-align:right;font-weight:600;">${fmtMoney(inclVat)}</td>
          <td style="text-align:right;">${fmtMoney(vat)}</td>
          <td style="text-align:right;">${fmtMoney(exclVat)}</td>
          <td style="text-align:right;">${fmtMoney(unitPrice)}</td>
          <td style="text-align:center;">${qty}<br><span style="font-size:10px;color:#64748b;">PCS</span></td>
          <td style="text-align:center;">${imgHtml}</td>
          <td style="text-align:right;">
            <strong>${escapeH(i.name || '')}</strong>
            ${i.code ? `<div style="font-size:10px;color:#64748b;">Code: ${escapeH(i.code)}</div>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    const untaxed = Number(q.subtotal) || 0;
    const vatTotal = Number(q.vatAmount) || (untaxed * 0.15);
    const grandTotal = Number(q.totalWithVat) || (untaxed + vatTotal);

    const w = window.open('', '_blank', 'width=900,height=780');
    if (!w) return;
    w.document.write(`
      <!doctype html>
      <html lang="ar">
      <head>
        <meta charset="utf-8">
        <title>عرض سعر / Quotation ${escapeH(q.id)}</title>
        <style>
          body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;margin:0;padding:24px 28px;color:#1e293b;background:#fff;font-size:12px;}
          .top-header{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #cbd5e1;padding-bottom:14px;margin-bottom:16px;gap:12px;}
          .co-box{width:34%;line-height:1.5;font-size:11px;color:#334155;}
          .co-box.right{text-align:right;direction:rtl;}
          .co-box.left{text-align:left;direction:ltr;}
          .logo-box{width:32%;display:flex;justify-content:center;align-items:center;}
          .logo-box img{max-height:74px;max-width:160px;object-fit:contain;border-radius:6px;}
          .logo-placeholder{border:1px dashed #94a3b8;padding:12px 18px;border-radius:8px;font-weight:800;color:#475569;text-align:center;font-size:13px;}
          .cust-row{display:flex;justify-content:space-between;margin-bottom:16px;gap:16px;font-size:11.5px;line-height:1.6;}
          .cust-col{width:48%;}
          .cust-col.right{text-align:right;direction:rtl;}
          .cust-col.left{text-align:left;direction:ltr;}
          .q-title-bar{display:flex;justify-content:space-between;align-items:center;color:#475569;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;}
          .q-title-bar h2{margin:0;font-size:20px;font-weight:700;color:#334155;}
          .meta-row{display:flex;justify-content:space-between;font-size:11px;margin-bottom:12px;line-height:1.8;}
          .meta-left{direction:ltr;text-align:left;width:45%;}
          .meta-right{direction:rtl;text-align:right;width:45%;}
          .meta-center{text-align:center;width:20%;font-weight:600;color:#1e293b;}
          table.qt{width:100%;border-collapse:collapse;margin-top:8px;font-size:11px;}
          table.qt th{border:1px solid #94a3b8;background:#f8fafc;color:#1e293b;padding:7px 6px;text-align:center;font-weight:700;}
          table.qt td{border:1px solid #cbd5e1;padding:7px 6px;vertical-align:middle;}
          .totals-wrap{display:flex;justify-content:flex-end;margin-top:16px;}
          .totals-box{width:320px;border-collapse:collapse;font-size:12px;}
          .totals-box td{padding:6px 10px;border-bottom:1px solid #e2e8f0;}
          .totals-box tr.grand td{font-weight:900;font-size:13.5px;border-top:2px solid #334155;border-bottom:2px solid #334155;background:#f8fafc;}
          .terms{margin-top:22px;padding-top:12px;border-top:1px solid #cbd5e1;font-size:10.5px;line-height:1.65;color:#475569;direction:ltr;text-align:left;}
          .terms h4{margin:0 0 6px;font-size:12px;color:#334155;}
          @media print { body{padding:10px 14px;} }
        </style>
      </head>
      <body>
        <div class="top-header">
          <div class="co-box left">
            <div style="font-weight:800;font-size:12px;color:#0f172a;">${escapeH(supName)}</div>
            <div>${escapeH(supAddr)}</div>
            ${supCr ? `<div>CR No: ${escapeH(supCr)}</div>` : ''}
            <div>VAT ID: ${escapeH(supTax || '—')}</div>
            ${supIban ? `<div>IBAN: ${escapeH(supIban)}</div>` : ''}
          </div>
          <div class="logo-box">
            ${supLogo ? `<img src="${escapeH(supLogo)}" alt="Logo">` : `<div class="logo-placeholder">${escapeH(supName || 'LOGO')}</div>`}
          </div>
          <div class="co-box right">
            <div style="font-weight:800;font-size:12px;color:#0f172a;">${escapeH(supName)}</div>
            <div>${escapeH(supAddr)}</div>
            ${supCr ? `<div>السجل التجاري: ${escapeH(supCr)}</div>` : ''}
            <div>الرقم الضريبي: ${escapeH(supTax || '—')}</div>
            ${supIban ? `<div>الآيبان: <span dir="ltr">${escapeH(supIban)}</span></div>` : ''}
          </div>
        </div>

        <div class="cust-row">
          <div class="cust-col left">
            <div><strong>Customer:</strong> ${escapeH(hotelName)}</div>
            <div><strong>Address:</strong> ${escapeH(hotelAddr)}</div>
            <div><strong>VAT Number:</strong> ${escapeH(hotelTax)}</div>
          </div>
          <div class="cust-col right">
            <div><strong>العميل:</strong> ${escapeH(hotelName)}</div>
            <div><strong>العنوان:</strong> ${escapeH(hotelAddr)}</div>
            <div><strong>الرقم الضريبي:</strong> ${escapeH(hotelTax)}</div>
          </div>
        </div>

        <div class="q-title-bar">
          <h2>Quotation</h2>
          <h2>${escapeH(q.id)}</h2>
          <h2>عرض سعر</h2>
        </div>

        <div class="meta-row">
          <div class="meta-left">
            <div><strong>Order Date:</strong></div>
            <div><strong>Expiration:</strong></div>
            <div><strong>Status:</strong></div>
          </div>
          <div class="meta-center">
            <div>${fmtDate(createdDate)}</div>
            <div>${fmtDate(expDate)}</div>
            <div>${escapeH(statusLabel(q.status))}</div>
          </div>
          <div class="meta-right">
            <div><strong>تاريخ الطلب:</strong></div>
            <div><strong>تاريخ الانتهاء:</strong></div>
            <div><strong>الحالة:</strong></div>
          </div>
        </div>

        <div style="text-align:right;font-size:11px;font-weight:700;margin-bottom:4px;direction:rtl;">العملة / Currency: SAR</div>

        <table class="qt">
          <thead>
            <tr>
              <th>TOTAL INCL. VAT<br>الإجمالي شامل الضريبة</th>
              <th>VAT<br>ضريبة القيمة المضافة</th>
              <th>TOTAL EXCL. VAT<br>الإجمالي قبل الضريبة</th>
              <th>UNIT PRICE<br>سعر الوحدة</th>
              <th>QTY<br>الكمية</th>
              <th>IMAGE<br>الصورة</th>
              <th>DESCRIPTION<br>الوصف</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="totals-wrap">
          <table class="totals-box">
            <tr>
              <td><strong>Untaxed Amount</strong><br><span style="font-size:10.5px;color:#475569;">المبلغ قبل الضريبة</span></td>
              <td style="text-align:right;">${fmtMoney(untaxed)} SAR</td>
            </tr>
            <tr>
              <td><strong>VAT Taxes (15%)</strong><br><span style="font-size:10.5px;color:#475569;">ضريبة القيمة المضافة</span></td>
              <td style="text-align:right;">${fmtMoney(vatTotal)} SAR</td>
            </tr>
            <tr class="grand">
              <td>Total<br><span style="font-size:11px;">الإجمالي</span></td>
              <td style="text-align:right;">${fmtMoney(grandTotal)} SAR</td>
            </tr>
          </table>
        </div>

        <div class="terms">
          <h4>Terms &amp; Conditions / الشروط والأحكام</h4>
          <div><strong>1- Validity of Quotation:</strong> This quotation is valid for (15) days from the date of issuance, unless otherwise stated in writing.</div>
          <div><strong>2- Order Confirmation:</strong> This quotation shall not be considered binding unless written approval is received from the client or an official purchase order is issued.</div>
          <div><strong>3- Payment Terms:</strong> Credit / Transfer to supplier IBAN.</div>
          <div><strong>4- Delivery Time:</strong> EX-Work / As agreed.</div>
        </div>
        <script>window.print();</script>
      </body></html>
    `);
    w.document.close();
  }

  function renderHotelEngineerSupplyPanel() {
    // Keep hotel/engineer sections page clean without the cluttered inline quotes table.
    // All quotes tracking, evaluation, and printing are accessed via the header 'عروض الأسعار' button.
    const existing = document.getElementById('alwateen-hotel-supply-panel');
    if (existing) existing.remove();
  }

  function renderAdminSuppliersTab() {
    const container = document.getElementById('atab-suppliers');
    if (!container || typeof state === 'undefined') return;
    ensureSupplyState(state);

    const sortedSuppliers = [...(state.suppliers || [])].sort((a, b) => {
      const ap = (a.active === false && a.approvalStatus === 'pending_approval') ? 0 : 1;
      const bp = (b.active === false && b.approvalStatus === 'pending_approval') ? 0 : 1;
      return ap - bp;
    });
    const pendingCount = sortedSuppliers.filter(x => x.active === false && x.approvalStatus === 'pending_approval').length;
    const supRows = sortedSuppliers.map(sup => {
      const isPending = (sup.active === false && sup.approvalStatus === 'pending_approval');
      const portalUrl = getSupplierPortalUrl(sup.id);
      const itemsHtml = (sup.items || []).map(itm => `
        <tr>
          <td>${escapeH(itm.code || '')}</td>
          <td>${escapeH(itm.name)}</td>
          <td>${fmtMoney(itm.price)}</td>
          <td>${Number(itm.stock) || 0}</td>
          <td><button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.deleteSupplierItem('${escapeJs(sup.id)}','${escapeJs(itm.id)}')">حذف</button></td>
        </tr>
      `).join('');

      return `
        <div class="card" style="padding:14px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
            <div>
              <div style="font-weight:900;font-size:1.02rem;">${escapeH(sup.companyName)} <span class="badge ${isPending ? 'badge-warn' : (sup.active !== false ? 'badge-ok' : 'badge-warn')}">${isPending ? '⏳ بانتظار الموافقة' : (sup.active !== false ? 'نشط' : 'موقوف')}</span>${sup.phone ? ` <span style="font-size:0.78rem;font-weight:500;color:var(--text-muted);" dir="ltr">📞 ${escapeH(sup.phone)}</span>` : ''}</div>
              <div style="font-size:0.8rem;color:var(--text-muted);">الرقم الضريبي: ${escapeH(sup.taxNumber || '—')} • العنوان الوطني: ${escapeH(sup.nationalAddress || '—')} • الآيبان: <span dir="ltr">${escapeH(sup.iban || '—')}</span></div>
              <div style="margin-top:8px;padding:8px;background:rgba(15,23,42,0.6);border-radius:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <span style="font-size:0.78rem;font-weight:700;">🔑 بيانات الدخول:</span>
                <input id="sup-edit-user-${escapeH(sup.id)}" type="text" value="${escapeH(sup.username || '')}" placeholder="اسم المستخدم" style="max-width:140px;font-size:0.8rem;">
                <input id="sup-edit-pass-${escapeH(sup.id)}" type="text" value="${escapeH(sup.passwordPlain || '')}" placeholder="كلمة السر" style="max-width:140px;font-size:0.8rem;">
                <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.updateSupplierCredentials('${escapeJs(sup.id)}')">حفظ الدخول</button>
              </div>
              <div style="margin-top:6px;padding:8px;background:rgba(15,23,42,0.45);border-radius:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <span style="font-size:0.78rem;font-weight:700;">📍 العنوان الوطني والبيانات:</span>
                <input id="sup-edit-na-${escapeH(sup.id)}" type="text" value="${escapeH(sup.nationalAddress || '')}" placeholder="العنوان الوطني للمورد" style="min-width:200px;font-size:0.8rem;">
                <input id="sup-edit-tax-${escapeH(sup.id)}" type="text" value="${escapeH(sup.taxNumber || '')}" placeholder="الرقم الضريبي" style="max-width:145px;font-size:0.8rem;">
                <input id="sup-edit-iban-${escapeH(sup.id)}" type="text" value="${escapeH(sup.iban || '')}" placeholder="الآيبان" dir="ltr" style="max-width:190px;font-size:0.8rem;">
                <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.updateSupplierProfile('${escapeJs(sup.id)}')">حفظ البيانات</button>
              </div>
              <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                ${sup.logo ? `<img src="${escapeH(sup.logo)}" alt="Logo" style="height:36px;max-width:90px;object-fit:contain;border-radius:4px;border:1px solid var(--border);background:#fff;padding:2px;">` : '<span style="font-size:0.75rem;color:var(--text-muted);">لا يوجد لوجو</span>'}
                <label class="btn btn-outline btn-sm" style="cursor:pointer;">🖼️ تغيير اللوجو (ضغط ومعاينة) <input type="file" accept="image/*" style="display:none;" onchange="window.AlwateenSupply.uploadSupplierLogo('${escapeJs(sup.id)}', this)"></label>
                ${sup.logo ? `<button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.removeSupplierLogo('${escapeJs(sup.id)}')">حذف اللوجو</button>` : ''}
              </div>
              <div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.openSupplierPortalById('${escapeJs(sup.id)}')">🔗 دخول صفحة المورد</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.copySupplierPortalLink('${escapeJs(sup.id)}')">📋 نسخ رابط المورد</button>
                <span style="font-size:0.75rem;color:var(--text-muted);user-select:all;">${escapeH(portalUrl)}</span>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${isPending ? `<button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.approveSupplier('${escapeJs(sup.id)}')">✅ موافقة وتفعيل</button>` : `<button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.toggleSupplierActive('${escapeJs(sup.id)}')">${sup.active !== false ? 'إيقاف' : 'تفعيل'}</button>`}
              <button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.deleteSupplier('${escapeJs(sup.id)}')">حذف المورد</button>
            </div>
          </div>
          <div style="margin-top:10px;overflow-x:auto;">
            <table class="quote-table">
              <thead><tr><th>الكود</th><th>القطعة</th><th>السعر</th><th>المتاح</th><th>إجراء</th></tr></thead>
              <tbody>${itemsHtml || '<tr><td colspan="5" style="color:var(--text-muted);">لا توجد أصناف مسجلة</td></tr>'}</tbody>
            </table>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <input id="add-itm-code-${escapeH(sup.id)}" type="text" placeholder="كود القطعة" style="max-width:120px;">
            <input id="add-itm-name-${escapeH(sup.id)}" type="text" placeholder="اسم القطعة" style="max-width:200px;">
            <input id="add-itm-price-${escapeH(sup.id)}" type="number" step="0.01" placeholder="السعر" style="max-width:110px;">
            <input id="add-itm-stock-${escapeH(sup.id)}" type="number" placeholder="المتاح" style="max-width:95px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.addSupplierItem('${escapeJs(sup.id)}')">➕ إضافة صنف</button>
          </div>
        </div>
      `;
    }).join('');

    const quotesHtml = (state.supplierQuotes || []).map(q => `
      <div class="card" style="padding:12px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <div><strong>${escapeH(q.id)}</strong> — الفندق: ${escapeH(q.hotelProfile?.hotelName || '')} → المورد: ${escapeH(q.supplierSnapshot?.companyName || '')}</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="badge badge-info">${escapeH(statusLabel(q.status))}</span>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.openQuoteDetailModal('${escapeJs(q.id)}')">📄 عرض / تحكم</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.printQuote('${escapeJs(q.id)}')">${stTxt('print')}</button>
          </div>
        </div>
        <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">الضريبي للفندق: ${escapeH(q.hotelProfile?.taxNumber || '')} • العنوان الوطني: ${escapeH(q.hotelProfile?.nationalAddress || '')}</div>
        <div style="margin-top:6px;font-size:0.88rem;">الإجمالي شامل الضريبة (15%): <strong>${fmtMoney(q.totalWithVat)}</strong></div>
      </div>
    `).join('');

    const customHtml = (state.customPartRequests || []).map(r => `
      <div class="card" style="padding:12px;margin-bottom:10px;">
        <div><strong>${escapeH(r.id)}</strong> — ${escapeH(r.hotelName)} → ${escapeH(r.supplierName)} | القطعة: <strong>${escapeH(r.partName)}</strong> (<code>${escapeH(r.partNumber)}</code>) × ${r.qty}</div>
        <div style="font-size:0.8rem;color:var(--text-muted);">الحالة: ${escapeH(statusLabel(r.status))}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
          ${r.partImage ? `<img src="${r.partImage}" alt="صورة القطعة" style="width:84px;height:84px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">` : ''}
          ${r.nameplateImage ? `<img src="${r.nameplateImage}" alt="بيانات المعدة" style="width:84px;height:84px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">` : ''}
        </div>
      </div>
    `).join('');

    const regUrl = getSupplierRegisterUrl();
    container.innerHTML = `
      <div class="card" style="padding:14px;margin-bottom:14px;border:1px solid rgba(59,130,246,0.45);background:rgba(37,99,235,0.08);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <div style="font-weight:900;">🌐 رابط تسجيل الموردين العام ${pendingCount > 0 ? `<span class="badge badge-warn" style="margin-inline-start:6px;">${pendingCount} بانتظار الموافقة</span>` : ''}</div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:3px;">ابعته لأي مورد عشان يكتب بياناته بنفسه؛ الحساب بيوصل هنا <strong>بانتظار موافقتك</strong> وتقدر تعدّل كل بياناته قبل أو بعد التفعيل.</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.copySupplierRegisterLink()">📋 نسخ رابط تسجيل الموردين</button>
        </div>
        <div style="font-size:0.72rem;color:var(--text-muted);margin-top:6px;word-break:break-all;user-select:all;" dir="ltr">${escapeH(regUrl)}</div>
      </div>
      <div class="card" style="padding:14px;margin-bottom:16px;">
        <h3 style="font-weight:900;margin-bottom:10px;">➕ إضافة مورد جديد</h3>
        <div class="grid-3" style="gap:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
          <input id="sup-company-name" type="text" placeholder="اسم شركة المورد">
          <input id="sup-tax-number" type="text" placeholder="الرقم الضريبي (15 رقم)">
          <input id="sup-iban" type="text" placeholder="رقم الآيبان (SA...)">
          <input id="sup-national-address" type="text" placeholder="العنوان الوطني للمورد">
          <input id="sup-username" type="text" placeholder="اسم مستخدم دخول المورد">
          <input id="sup-password" type="password" placeholder="كلمة مرور المورد">
          <button type="button" class="btn btn-primary" onclick="window.AlwateenSupply.addSupplier()">حفظ المورد</button>
        </div>
      </div>
      <h3 style="font-weight:900;margin-bottom:10px;">قائمة الموردين وروابط بواباتهم (${(state.suppliers || []).length})</h3>
      ${supRows || '<div class="card" style="padding:14px;">لا يوجد موردون بعد.</div>'}
      <h3 style="font-weight:900;margin:18px 0 10px;">طلبات عروض الأسعار (${(state.supplierQuotes || []).length})</h3>
      ${quotesHtml || '<div class="card" style="padding:14px;color:var(--text-muted);">لا توجد طلبات عروض أسعار بعد.</div>'}
      <h3 style="font-weight:900;margin:18px 0 10px;">طلبات القطع غير المدرجة (${(state.customPartRequests || []).length})</h3>
      ${customHtml || '<div class="card" style="padding:14px;color:var(--text-muted);">لا توجد طلبات قطع غير مدرجة.</div>'}
    `;
  }

  async function addSupplier() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const companyName = (document.getElementById('sup-company-name')?.value || '').trim();
    const taxNumber = (document.getElementById('sup-tax-number')?.value || '').trim();
    const iban = (document.getElementById('sup-iban')?.value || '').trim();
    const nationalAddress = (document.getElementById('sup-national-address')?.value || '').trim();
    const username = (document.getElementById('sup-username')?.value || '').trim();
    const password = (document.getElementById('sup-password')?.value || '').trim();
    if (!companyName || !username) {
      if (typeof showToast === 'function') showToast('يرجى إدخال اسم الشركة واسم المستخدم');
      return;
    }
    const dup = (state.suppliers || []).some(s => String(s.username || '').trim().toLowerCase() === username.toLowerCase());
    if (dup) {
      if (typeof showToast === 'function') showToast('اسم المستخدم مستخدم لمورد آخر، اختر اسمًا مختلفًا');
      return;
    }
    const id = 'SUP-' + Date.now().toString(36).toUpperCase();
    const passwordHash = password ? await hashPassword(password) : '';
    const newSup = {
      id, companyName, taxNumber, iban, nationalAddress, username,
      passwordHash,
      passwordPlain: password,
      authVersion: 1,
      active: true,
      items: [],
      updatedAt: new Date().toISOString()
    };
    state.suppliers.push(newSup);
    persistSupplyState(null, null, newSup);
    renderAdminSuppliersTab();
    if (typeof showToast === 'function') showToast('تمت إضافة المورد بنجاح');
  }

  function deleteSupplier(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    if ((state.suppliers || []).length <= 1) {
      if (typeof showToast === 'function') showToast('يجب الإبقاء على مورد واحد على الأقل');
      return;
    }
    if (typeof confirm === 'function' && !confirm('هل أنت متأكد من حذف هذا المورد؟')) return;
    const targetSup = (state.suppliers || []).find(s => s.id === supId);
    if (targetSup) {
      targetSup.deleted = true;
      targetSup.active = false;
      targetSup.updatedAt = new Date().toISOString();
      pushSupplierToFs(targetSup);
    }
    state.suppliers = (state.suppliers || []).filter(s => s.id !== supId);
    persistSupplyState();
    renderAdminSuppliersTab();
  }

  function approveSupplier(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    sup.active = true;
    sup.approvalStatus = 'approved';
    sup.approvedAt = new Date().toISOString();
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    renderAdminSuppliersTab();
    if (typeof showToast === 'function') showToast('تمت الموافقة وتفعيل حساب المورد: ' + (sup.companyName || ''));
  }

  function toggleSupplierActive(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    sup.active = sup.active === false ? true : false;
    if (sup.active) sup.approvalStatus = 'approved';
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    renderAdminSuppliersTab();
  }

  function addSupplierItem(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    const code = (document.getElementById('add-itm-code-' + supId)?.value || '').trim();
    const name = (document.getElementById('add-itm-name-' + supId)?.value || '').trim();
    const price = Math.max(0, Number(document.getElementById('add-itm-price-' + supId)?.value || 0));
    const stock = Math.max(0, Number(document.getElementById('add-itm-stock-' + supId)?.value || 0));
    if (!name) return;
    sup.items = sup.items || [];
    sup.items.push({ id: 'ITM-' + Date.now().toString(36).toUpperCase(), code, name, price, stock, active: true });
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    refreshAllSupplyViews();
  }

  function deleteSupplierItem(supId, itemId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    if (typeof confirm === 'function' && !confirm('هل أنت متأكد من حذف هذه القطعة؟')) return;
    sup.items = (sup.items || []).filter(i => i.id !== itemId);
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    refreshAllSupplyViews();
  }

  async function loginSupplier(username, password) {
    if (typeof state === 'undefined') return false;
    ensureSupplyState(state);
    const u = String(username || '').trim().toLowerCase();
    const p = String(password || '').trim();
    const sup = (state.suppliers || []).find(s => s.active !== false && String(s.username || '').toLowerCase() === u);
    if (!sup) return false;
    const ok = await verifyPassword(sup, p);
    if (!ok) return false;
    setActiveSupplierSession({ supplierId: sup.id, username: sup.username || '', passwordHash: sup.passwordHash || '', authVersion: Number(sup.authVersion || 1), loggedAt: Date.now() });
    refreshAllSupplyViews();
    return true;
  }

  function logoutSupplier() {
    setActiveSupplierSession(null);
    refreshAllSupplyViews();
  }

  function renderSupplierPortal() {
    let panel = document.getElementById('supplier-portal-view');
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = getCurrentSupplier(state);
    if (!sup) {
      if (panel) panel.classList.add('hidden');
      return;
    }
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'supplier-portal-view';
      panel.style.cssText = 'margin:16px 0;';
      const host = document.getElementById('main-content') || document.body;
      host.appendChild(panel);
    }
    panel.classList.remove('hidden');

    const myQuotes = (state.supplierQuotes || []).filter(q => q.supplierId === sup.id);
    const myCustom = (state.customPartRequests || []).filter(r => r.supplierId === sup.id);
    const myItems = sup.items || [];

    panel.innerHTML = `
      <div class="card" style="padding:16px;margin-bottom:16px;border:2px solid var(--accent,#2563eb);">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
          <div>
            <h2 style="margin:0;font-weight:900;">بوابة المورد: ${escapeH(sup.companyName)}</h2>
            <div style="font-size:0.82rem;color:var(--text-muted);">الرقم الضريبي: ${escapeH(sup.taxNumber || '—')} • الآيبان: <span dir="ltr">${escapeH(sup.iban || '—')}</span></div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.logout()">إغلاق بوابة المورد</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <input id="portal-itm-code" type="text" placeholder="كود القطعة" style="max-width:130px;">
          <input id="portal-itm-name" type="text" placeholder="اسم القطعة" style="max-width:220px;">
          <input id="portal-itm-price" type="number" step="0.01" placeholder="السعر" style="max-width:120px;">
          <input id="portal-itm-stock" type="number" placeholder="المتاح" style="max-width:100px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.portalAddItem()">➕ إضافة قطعة</button>
        </div>
        <div style="margin-top:12px;overflow-x:auto;">
          <table class="quote-table">
            <thead><tr><th>الكود</th><th>القطعة</th><th>السعر</th><th>المتاح</th><th>حذف</th></tr></thead>
            <tbody>${myItems.map(i => `<tr><td>${escapeH(i.code || '')}</td><td>${escapeH(i.name)}</td><td>${fmtMoney(i.price)}</td><td>${Number(i.stock) || 0}</td><td><button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.deleteSupplierItem('${escapeJs(sup.id)}','${escapeJs(i.id)}')">حذف</button></td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>

      <div class="card" style="padding:16px;margin-bottom:16px;">
        <h3 style="font-weight:900;margin-bottom:10px;">طلبات عروض الأسعار الواردة (${myQuotes.length})</h3>
        ${myQuotes.map(q => `
          <div class="card" style="padding:12px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <div><strong>${escapeH(q.id)}</strong> — ${escapeH(q.hotelProfile?.hotelName || '')} (${escapeH(q.hotelProfile?.taxNumber || '')})</div>
              <span class="badge badge-info">${escapeH(statusLabel(q.status))}</span>
            </div>
            <div style="margin-top:8px;overflow-x:auto;">
              <table class="quote-table">
                <thead><tr><th>الصنف</th><th>الكمية</th><th>السعر (قابل للتعديل)</th></tr></thead>
                <tbody>${(q.items || []).map((itm, idx) => `
                  <tr>
                    <td>${escapeH(itm.name)}</td>
                    <td>${Number(itm.qty) || 1}</td>
                    <td><input type="number" step="0.01" data-quote-price="${escapeH(q.id)}" data-idx="${idx}" value="${Number(itm.price) || 0}" style="max-width:120px;"></td>
                  </tr>
                `).join('')}</tbody>
              </table>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center;">
              <input id="sup-quote-note-${escapeH(q.id)}" type="text" value="${escapeH(q.supplierNotes || '')}" placeholder="ملاحظة المورد أو التعديل" style="flex:1;min-width:200px;">
              ${q.status === 'pending_supplier' || q.status === 'pending' ? `
                <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.supplierApproveQuote('${escapeJs(q.id)}')">✔ موافقة وإرسال للفندق للاعتماد</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.rejectQuote('${escapeJs(q.id)}')">رفض</button>
              ` : ''}
              ${q.status === 'approved_for_execution' ? `
                <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.supplierMarkInProgress('${escapeJs(q.id)}')">⏳ تحت التنفيذ</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.supplierMarkExecuted('${escapeJs(q.id)}')">📦 تم التوريد</button>
              ` : ''}
              ${q.status === 'in_progress' ? `
                <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.supplierMarkExecuted('${escapeJs(q.id)}')">📦 تم التوريد</button>
              ` : ''}
              ${q.status === 'executed' ? `
                <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.supplierCloseQuote('${escapeJs(q.id)}')">🔒 إغلاق الطلب</button>
              ` : ''}
            </div>
          </div>
        `).join('') || '<div style="color:var(--text-muted);">لا توجد طلبات واردة حالياً.</div>'}
      </div>

      <div class="card" style="padding:16px;">
        <h3 style="font-weight:900;margin-bottom:10px;">طلبات القطع غير المدرجة الواردة (${myCustom.length})</h3>
        ${myCustom.map(r => `
          <div class="card" style="padding:12px;margin-bottom:10px;">
            <div><strong>${escapeH(r.id)}</strong> — ${escapeH(r.hotelName)} | القطعة: <strong>${escapeH(r.partName)}</strong> (<code>${escapeH(r.partNumber)}</code>) × ${r.qty}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);">الحالة: ${escapeH(statusLabel(r.status))}</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
              ${r.partImage ? `<img src="${r.partImage}" alt="صورة القطعة" style="width:90px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">` : ''}
              ${r.nameplateImage ? `<img src="${r.nameplateImage}" alt="بيانات المعدة" style="width:90px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
              <input id="cp-price-${escapeH(r.id)}" type="number" step="0.01" value="${Number(r.quotedPrice) || 0}" placeholder="سعر الوحدة" style="max-width:130px;">
              <input id="cp-sup-note-${escapeH(r.id)}" type="text" value="${escapeH(r.supplierNotes || '')}" placeholder="ملاحظة المورد" style="flex:1;min-width:180px;">
              ${r.status === 'pending_supplier' ? `<button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.supplierQuoteCustomPart('${escapeJs(r.id)}')">✔ إرسال السعر للفندق</button>` : ''}
              ${r.status === 'approved_for_execution' ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.supplierInProgressCustomPart('${escapeJs(r.id)}')">⏳ تحت التنفيذ</button><button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.supplierExecuteCustomPart('${escapeJs(r.id)}')">📦 تم التوريد</button>` : ''}
              ${r.status === 'in_progress' ? `<button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.supplierExecuteCustomPart('${escapeJs(r.id)}')">📦 تم التوريد</button>` : ''}
            </div>
          </div>
        `).join('') || '<div style="color:var(--text-muted);">لا توجد طلبات قطع غير مدرجة.</div>'}
      </div>
    `;
  }

  function portalAddItem() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = getCurrentSupplier(state);
    if (!sup) return;
    const code = (document.getElementById('portal-itm-code')?.value || '').trim();
    const name = (document.getElementById('portal-itm-name')?.value || '').trim();
    const price = Math.max(0, Number(document.getElementById('portal-itm-price')?.value || 0));
    const stock = Math.max(0, Number(document.getElementById('portal-itm-stock')?.value || 0));
    if (!name) return;
    sup.items = sup.items || [];
    sup.items.push({ id: 'ITM-' + Date.now().toString(36).toUpperCase(), code, name, price, stock, active: true });
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    refreshAllSupplyViews();
  }

  function showAdminSuppliersTab() {
    const el = document.getElementById('atab-suppliers');
    if (el) el.classList.remove('hidden');
    renderAdminSuppliersTab();
  }

  function refreshAllSupplyViews() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    ensureFloatingSupplierFab();
    renderAdminSuppliersTab();
    renderHotelEngineerSupplyPanel();
    renderSupplierPortal();
  }

  function checkQuerySupplierPortal() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const supId = params.get('supplierPortal');
      if (supId && typeof state !== 'undefined') {
        ensureSupplyState(state);
        const sup = (state.suppliers || []).find(s => s.id === supId);
        if (sup) {
          setActiveSupplierSession({ supplierId: sup.id, loggedAt: Date.now(), viaQuery: true });
          renderSupplierPortal();
        }
      }
    } catch (_) {}
  }

  function setupAutoRenderWatchers() {
    document.addEventListener('click', (e) => {
      const target = e.target && e.target.closest ? e.target.closest('button, a, [data-tab]') : null;
      if (!target) return;
      const txt = (target.textContent || '').trim();
      const dt = (target.getAttribute && (target.getAttribute('data-tab') || target.getAttribute('onclick') || '')) || '';
      if (dt.includes('suppliers') || txt.includes('الموردين')) {
        setTimeout(() => { showAdminSuppliersTab(); }, 60);
      }
      setTimeout(() => { refreshAllSupplyViews(); }, 180);
    }, true);

    const el = document.getElementById('atab-suppliers');
    if (el && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => { refreshAllSupplyViews(); });
      obs.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
    }

    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      refreshAllSupplyViews();
      if (tries >= 25) clearInterval(timer);
    }, 350);
  }


  function openQuotesTrackerModal() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    ensureModalsExist();
    let m = document.getElementById('modal-quotes-tracker');
    if (!m) {
      m = document.createElement('div');
      m.id = 'modal-quotes-tracker';
      m.className = 'modal hidden';
      m.innerHTML = `
        <div class="card" style="width:min(1040px,100%);max-height:90vh;overflow:auto;padding:18px;background:#111827;border-radius:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
            <h3 id="quotes-tracker-title" style="margin:0;font-weight:900;">${stTxt('quotesTitle')}</h3>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.closeModalEl('modal-quotes-tracker')">✕ إغلاق</button>
          </div>
          <div id="quotes-tracker-body"></div>
        </div>
      `;
      document.body.appendChild(m);
    }
    bindModalBackdropClose();
    renderQuotesTrackerBody();
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;';
    openModalEl('modal-quotes-tracker');
  }

  let _trackerFilter = 'ALL';
  function setTrackerFilter(f) {
    _trackerFilter = f || 'ALL';
    renderQuotesTrackerBody();
  }

  function renderQuotesTrackerBody() {
    const body = document.getElementById('quotes-tracker-body');
    if (!body || typeof state === 'undefined') return;
    ensureSupplyState(state);
    const stageLabel = (st) => ({
      pending_supplier: 'عند المورد (بانتظار مراجعة وقبول المورد)',
      pending_hotel_approval: 'عند إدارة الفندق (بانتظار القبول/الرفض/التأجيل)',
      pending_hotel: 'عند إدارة الفندق (بانتظار القبول/الرفض/التأجيل)',
      quoted: 'عند إدارة الفندق (بانتظار القبول/الرفض/التأجيل)',
      approved_for_execution: 'مقبول — بانتظار تنفيذ المورد',
      in_progress: 'تحت التنفيذ والتجهيز عند المورد',
      deferred: 'مؤجل للمراجعة من إدارة الفندق',
      executed: 'تم التوريد',
      closed: 'مغلق بعد التوريد',
      rejected: 'مرفوض'
    })[st] || statusLabel(st);

    const canDecide = canDecideQuotes();
    const isAdmin = isAdminRole();
    const hKey = String(getHotelKey() || '').trim().toLowerCase();
    const allHotelQuotes = (state.supplierQuotes || []).filter(q => {
      if (isAdmin) return true;
      const qHotel = String(q.hotelId || '').trim().toLowerCase();
      return !qHotel || (hKey && qHotel === hKey);
    });
    const allHotelCustom = (state.customPartRequests || []).filter(r => {
      if (isAdmin) return true;
      const rHotel = String(r.hotelId || '').trim().toLowerCase();
      return !rHotel || (hKey && rHotel === hKey);
    });

    const matchesFilter = (st) => {
      if (_trackerFilter === 'ALL') return true;
      if (_trackerFilter === 'PENDING') return st === 'pending_hotel_approval' || st === 'quoted' || st === 'pending_hotel';
      if (_trackerFilter === 'SUPPLIER') return st === 'pending_supplier' || st === 'pending';
      if (_trackerFilter === 'APPROVED') return st === 'approved_for_execution' || st === 'in_progress';
      if (_trackerFilter === 'DEFERRED') return st === 'deferred';
      if (_trackerFilter === 'REJECTED') return st === 'rejected';
      if (_trackerFilter === 'DONE') return st === 'executed' || st === 'closed';
      return true;
    };

    const visibleQuotes = allHotelQuotes.filter(q => matchesFilter(q.status));
    const visibleCustom = allHotelCustom.filter(r => matchesFilter(r.status));
    const countOf = (f) => {
      const prev = _trackerFilter;
      _trackerFilter = f;
      const c = allHotelQuotes.filter(q => matchesFilter(q.status)).length;
      _trackerFilter = prev;
      return c;
    };

    const filterBtns = [
      ['ALL', stTxt('all') + ' (' + allHotelQuotes.length + ')'],
      ['SUPPLIER', stTxt('atSupplier') + ' (' + countOf('SUPPLIER') + ')'],
      ['PENDING', stTxt('pendingHotel') + ' (' + countOf('PENDING') + ')'],
      ['APPROVED', stTxt('approved') + ' (' + countOf('APPROVED') + ')'],
      ['DEFERRED', stTxt('deferred') + ' (' + countOf('DEFERRED') + ')'],
      ['REJECTED', stTxt('rejected') + ' (' + countOf('REJECTED') + ')'],
      ['DONE', stTxt('done') + ' (' + countOf('DONE') + ')']
    ].map(([k, lbl]) => `<button type="button" class="btn ${_trackerFilter === k ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="window.AlwateenSupply.setTrackerFilter('${k}')">${lbl}</button>`).join('');

    const rows = visibleQuotes.map(q => {
      const showDecisionBtns = canDecide && (isAdmin || canHotelDecideStatus(q.status));
      return `
      <tr>
        <td><strong>${escapeH(q.id)}</strong></td>
        <td>${escapeH(q.hotelProfile?.hotelName || q.hotelId || '—')}</td>
        <td>${escapeH(q.supplierSnapshot?.companyName || '—')}</td>
        <td>${fmtMoney(q.totalWithVat)}</td>
        <td><span class="badge badge-info">${escapeH(stageLabel(q.status))}</span></td>
        <td style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.openQuoteDetailModal('${escapeJs(q.id)}')">${showDecisionBtns ? stTxt('viewEval') : stTxt('viewDetails')}</button>
          ${showDecisionBtns ? `
            <input id="trk-note-${escapeH(q.id)}" type="text" value="${escapeH(q.hotelNotes || '')}" placeholder="ملاحظة" style="max-width:120px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.hotelApproveQuote('${escapeJs(q.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('accept')}</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.deferQuote('${escapeJs(q.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('defer')}</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.requestQuoteRevision('${escapeJs(q.id)}')">${stTxt('revise')}</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.rejectQuote('${escapeJs(q.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('reject')}</button>
          ` : ''}
          <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.printQuote('${escapeJs(q.id)}')">${stTxt('print')}</button>
        </td>
      </tr>
    `;
    }).join('');

    const customRows = visibleCustom.map(r => {
      const showCpDecision = canDecide && (isAdmin || canHotelDecideStatus(r.status));
      return `
      <tr>
        <td><strong>${escapeH(r.id)}</strong></td>
        <td>${escapeH(r.partName || '')} <span style="font-size:0.78rem;color:var(--text-muted);">(${escapeH(r.partNumber || '')})</span></td>
        <td>${escapeH(r.supplierName || '—')}</td>
        <td>${r.quotedPrice ? fmtMoney(r.quotedTotalWithVat || (Number(r.quotedPrice) * (Number(r.qty) || 1) * (1 + VAT_RATE))) : 'بانتظار التسعير'}</td>
        <td><span class="badge badge-info">${escapeH(stageLabel(r.status))}</span></td>
        <td style="display:flex;gap:6px;flex-wrap:wrap;">
          ${showCpDecision ? `
            <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.hotelApproveCustomPart('${escapeJs(r.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('accept')}</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.deferCustomPart('${escapeJs(r.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('defer')}</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.rejectCustomPart('${escapeJs(r.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('reject')}</button>
          ` : ''}
          <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.printCustomPartRequest('${escapeJs(r.id)}')">${stTxt('print')}</button>
        </td>
      </tr>
    `;
    }).join('');

    const roleHint = isEngineerOnly()
      ? `<div style="margin-bottom:10px;padding:8px 12px;border-radius:8px;background:rgba(59,130,246,0.12);border:1px solid rgba(59,130,246,0.3);font-size:0.84rem;color:#93c5fd;">${stTxt('engHint')}</div>`
      : '';

    body.innerHTML = `
      ${roleHint}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">${filterBtns}</div>
      <div style="overflow-x:auto;">
        <table class="quote-table">
          <thead><tr><th>${stTxt('colRef')}</th><th>${stTxt('colHotel')}</th><th>${stTxt('colSupplier')}</th><th>${stTxt('colTotal')}</th><th>${stTxt('colStatus')}</th><th>${stTxt('colActions')}</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="6" style="color:var(--text-muted);">${stTxt('noQuotes')}</td></tr>`}</tbody>
        </table>
      </div>
      ${allHotelCustom.length ? `
        <h4 style="margin:16px 0 8px;font-weight:800;">${stTxt('customHeading')} (${visibleCustom.length})</h4>
        <div style="overflow-x:auto;">
          <table class="quote-table">
            <thead><tr><th>${stTxt('colRef')}</th><th>${stTxt('colPart')}</th><th>${stTxt('colSupplier')}</th><th>${stTxt('colTotal')}</th><th>${stTxt('colStatus')}</th><th>${stTxt('colActions')}</th></tr></thead>
            <tbody>${customRows || `<tr><td colspan="6" style="color:var(--text-muted);">${stTxt('noCustom')}</td></tr>`}</tbody>
          </table>
        </div>
      ` : ''}
    `;
  }

  function requestQuoteRevision(quoteId) {
    if (typeof state === 'undefined') return;
    if (!canDecideQuotes()) {
      if (typeof showToast === 'function') showToast('صلاحية طلب التعديل خاصة بإدارة الفندق وإدارة الشركة فقط');
      return;
    }
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    if (!isAdminRole() && !canHotelDecideStatus(q.status)) {
      if (typeof showToast === 'function') showToast('لا يمكن طلب تعديل قبل مراجعة المورد أولًا');
      return;
    }
    const note = (document.getElementById('trk-note-' + quoteId)?.value || '').trim() || 'مطلوب تعديل الأسعار أو الكميات';
    q.hotelNotes = note;
    q.status = 'pending_supplier';
    persistSupplyState(q);
    refreshAllSupplyViews();
    renderQuotesTrackerBody();
    if (typeof showToast === 'function') showToast('تم إرسال طلب التعديل للمورد');
  }

  async function updateSupplierCredentials(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    const u = (document.getElementById('sup-edit-user-' + supId)?.value || '').trim();
    const p = (document.getElementById('sup-edit-pass-' + supId)?.value || '').trim();
    if (!u) {
      if (typeof showToast === 'function') showToast('اسم المستخدم لا يمكن أن يكون فارغًا');
      return;
    }
    const dup = (state.suppliers || []).some(s => s.id !== supId && String(s.username || '').trim().toLowerCase() === u.toLowerCase());
    if (dup) {
      if (typeof showToast === 'function') showToast('اسم المستخدم مستخدم لمورد آخر');
      return;
    }
    const changedUser = u !== String(sup.username || '').trim();
    const changedPass = Boolean(p) && p !== String(sup.passwordPlain || '');
    sup.username = u;
    if (p) {
      sup.passwordHash = await hashPassword(p);
      sup.passwordPlain = p;
    }
    if (changedUser || changedPass || !sup.authVersion) {
      sup.authVersion = (Number(sup.authVersion) || 1) + 1;
      sup.credentialsUpdatedAt = new Date().toISOString();
    }
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    renderAdminSuppliersTab();
    if (typeof showToast === 'function') showToast('تم تحديث بيانات دخول المورد وإلغاء الجلسات القديمة');
  }

  function updateSupplierProfile(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    const na = (document.getElementById('sup-edit-na-' + supId)?.value || '').trim();
    const tax = (document.getElementById('sup-edit-tax-' + supId)?.value || '').trim();
    const iban = (document.getElementById('sup-edit-iban-' + supId)?.value || '').trim();
    sup.nationalAddress = na;
    sup.taxNumber = tax;
    sup.iban = iban;
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم حفظ بيانات المورد والعنوان الوطني بنجاح');
  }

  let _pendingLogo = null;
  async function uploadSupplierLogo(supId, inputEl) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!sup || !file) return;
    const origKB = (file.size / 1024).toFixed(1);
    const compressed = await compressImageFile(file, { maxDim: 500, maxBytes: 110 * 1024, isLogo: true });
    if (!compressed) {
      if (typeof showToast === 'function') showToast('تعذر قراءة ملف الصورة');
      return;
    }
    const compKB = (((compressed.length * 3) / 4) / 1024).toFixed(1);
    _pendingLogo = { supId, dataUrl: compressed };
    inputEl.value = '';

    let m = document.getElementById('modal-logo-preview');
    if (!m) {
      m = document.createElement('div');
      m.id = 'modal-logo-preview';
      m.className = 'modal hidden';
      m.innerHTML = `
        <div class="card" style="width:min(460px,100%);padding:20px;background:#0f172a;color:#f8fafc;border-radius:14px;border:1px solid #334155;text-align:center;">
          <h3 style="margin:0 0 12px;font-weight:900;">🖼️ معاينة اللوجو بعد الضغط</h3>
          <div id="logo-preview-body"></div>
          <div style="display:flex;justify-content:center;gap:10px;margin-top:16px;">
            <button type="button" class="btn btn-primary" onclick="window.AlwateenSupply.confirmPendingLogo()">✅ اعتماد وحفظ اللوجو</button>
            <button type="button" class="btn btn-outline" onclick="window.AlwateenSupply.closeModalEl('modal-logo-preview')">✕ إلغاء</button>
          </div>
        </div>
      `;
      document.body.appendChild(m);
    }
    const body = document.getElementById('logo-preview-body');
    if (body) {
      body.innerHTML = `
        <div style="background:#fff;padding:12px;border-radius:10px;display:inline-block;margin-bottom:10px;">
          <img src="${compressed}" alt="Preview" style="max-height:140px;max-width:280px;object-fit:contain;">
        </div>
        <div style="font-size:0.85rem;color:#94a3b8;">المورد: <strong style="color:#f8fafc;">${escapeH(sup.companyName)}</strong></div>
        <div style="font-size:0.85rem;color:#34d399;margin-top:4px;">الحجم الأصلي: ${origKB} KB ← بعد الضغط: <strong>${compKB} KB</strong></div>
      `;
    }
    bindModalBackdropClose();
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:10060;display:flex;align-items:center;justify-content:center;padding:16px;';
    openModalEl('modal-logo-preview');
  }

  function confirmPendingLogo() {
    if (!_pendingLogo || typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === _pendingLogo.supId);
    if (sup) {
      sup.logo = _pendingLogo.dataUrl;
      sup.updatedAt = new Date().toISOString();
      persistSupplyState(null, null, sup);
      refreshAllSupplyViews();
      if (typeof showToast === 'function') showToast('تم حفظ شعار المورد المضغوط بنجاح');
    }
    _pendingLogo = null;
    closeModalEl('modal-logo-preview');
  }

  function removeSupplierLogo(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    if (typeof confirm === 'function' && !confirm('هل تريد حذف شعار المورد؟')) return;
    sup.logo = '';
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    refreshAllSupplyViews();
    if (typeof showToast === 'function') showToast('تم حذف شعار المورد');
  }

  async function changeSupplierOwnPassword(supId, newPass) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    const p = String(newPass || '').trim();
    if (!sup || !p) {
      if (typeof showToast === 'function') showToast('أدخل كلمة المرور الجديدة');
      return;
    }
    sup.passwordHash = await hashPassword(p);
    sup.passwordPlain = p;
    sup.authVersion = (Number(sup.authVersion) || 1) + 1;
    sup.credentialsUpdatedAt = new Date().toISOString();
    sup.updatedAt = new Date().toISOString();
    persistSupplyState(null, null, sup);
    if (typeof showToast === 'function') showToast('تم تغيير كلمة المرور بنجاح');
  }


  function openQuoteDetailModal(quoteId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const role = getRoleSafe();
    if (role === 'technician' || role === 'visitor') {
      if (typeof showToast === 'function') showToast('غير مسموح لهذا الدور بالوصول إلى عروض الأسعار');
      return;
    }
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) {
      if (typeof showToast === 'function') showToast('لم يتم العثور على عرض السعر');
      return;
    }
    const hKey = String(getHotelKey() || '').trim().toLowerCase();
    const qHotel = String(q.hotelId || '').trim().toLowerCase();
    if (!isAdminRole() && !getActiveSupplierSession() && qHotel && hKey && qHotel !== hKey) {
      if (typeof showToast === 'function') showToast('هذا العرض يخص فندقًا آخر');
      return;
    }

    let m = document.getElementById('modal-quote-detail');
    if (!m) {
      m = document.createElement('div');
      m.id = 'modal-quote-detail';
      m.className = 'modal hidden';
      m.innerHTML = `
        <div class="card" style="width:min(860px,100%);max-height:92vh;overflow:auto;padding:20px;background:#0f172a;color:#f8fafc;border-radius:14px;border:1px solid #334155;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;border-bottom:1px solid #334155;padding-bottom:10px;">
            <h3 id="quote-detail-title" style="margin:0;font-weight:900;">${stTxt('quoteDetailTitle')}</h3>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.closeModalEl('modal-quote-detail')">✕ إغلاق</button>
          </div>
          <div id="quote-detail-body"></div>
        </div>
      `;
      document.body.appendChild(m);
    }
    bindModalBackdropClose();
    renderQuoteDetailBody(quoteId);
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:10050;display:flex;align-items:center;justify-content:center;padding:16px;';
    openModalEl('modal-quote-detail');
  }

  function renderQuoteDetailBody(quoteId) {
    const body = document.getElementById('quote-detail-body');
    if (!body || typeof state === 'undefined') return;
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    const showDecisionBtns = canDecideQuotes() && (isAdminRole() || canHotelDecideStatus(q.status));
    const items = Array.isArray(q.items) ? q.items : [];
    const rows = items.map((it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeH(it.partName || it.name || '')}</td>
        <td>${escapeH(it.code || it.partNumber || it.sku || '-')}</td>
        <td>${Number(it.qty || 1)}</td>
        <td>${fmtMoney(it.unitPrice || it.price || 0)}</td>
        <td>${fmtMoney((Number(it.qty || 1)) * (Number(it.unitPrice || it.price || 0)))}</td>
      </tr>
    `).join('');

    const subtotal = Number(q.subtotal || items.reduce((s, it) => s + (Number(it.qty || 1)) * (Number(it.unitPrice || it.price || 0)), 0));
    const vat = Number(q.vatAmount != null ? q.vatAmount : subtotal * 0.15);
    const total = Number(q.totalWithVat != null ? q.totalWithVat : subtotal + vat);

    body.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px;background:#1e293b;padding:12px;border-radius:10px;">
        <div><strong>رقم العرض:</strong> ${escapeH(q.id)}</div>
        <div><strong>الفندق:</strong> ${escapeH(q.hotelProfile?.hotelName || q.hotelId || '-')}</div>
        <div><strong>المورد:</strong> ${escapeH(q.supplierSnapshot?.companyName || '-')}</div>
        <div><strong>${stTxt('natAddr')}</strong> ${escapeH(q.supplierSnapshot?.nationalAddress || ((state.suppliers || []).find(s => String(s.id || '').toLowerCase() === String(q.supplierId || '').toLowerCase())?.nationalAddress) || '-')}</div>
        <div><strong>الحالة:</strong> <span class="badge badge-info">${escapeH(statusLabel(q.status))}</span></div>
      </div>
      <div style="overflow-x:auto;margin-bottom:14px;">
        <table class="quote-table">
          <thead><tr><th>#</th><th>${stTxt('colItem')}</th><th>${stTxt('colCode')}</th><th>${stTxt('colQty')}</th><th>${stTxt('colPrice')}</th><th>${stTxt('colTotal')}</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="6">لا توجد بنود مفصلة</td></tr>'}</tbody>
        </table>
      </div>
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <div><strong>${stTxt('mgrNotes')}</strong> ${escapeH(q.hotelNotes || '-')}</div>
        <div style="text-align:left;">
          <div>المجموع الفرعي: <strong>${fmtMoney(subtotal)}</strong></div>
          <div>ضريبة القيمة المضافة (15%): <strong>${fmtMoney(vat)}</strong></div>
          <div style="font-size:1.08em;">الإجمالي النهائي: <strong>${fmtMoney(total)}</strong></div>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid #334155;padding-top:12px;">
        <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.printQuote('${escapeJs(q.id)}')">${stTxt('printPO')}</button>
        ${showDecisionBtns ? `
          <input id="qmodal-note-${escapeH(q.id)}" type="text" value="${escapeH(q.hotelNotes || '')}" placeholder="${stTxt('notePh')}" style="flex:1;min-width:200px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.hotelApproveQuote('${escapeJs(q.id)}');window.AlwateenSupply.renderQuoteDetailBody('${escapeJs(q.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('accept')}</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.deferQuote('${escapeJs(q.id)}');window.AlwateenSupply.renderQuoteDetailBody('${escapeJs(q.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('defer')}</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.rejectQuote('${escapeJs(q.id)}');window.AlwateenSupply.renderQuoteDetailBody('${escapeJs(q.id)}');window.AlwateenSupply.renderQuotesTrackerBody();">${stTxt('reject')}</button>
        ` : `
          <span style="font-size:0.84rem;color:#94a3b8;">
            ${isEngineerOnly()
              ? 'صلاحيتك متابعة الطلب وطباعته فقط — التقييم (قبول / تأجيل / رفض) خاص بإدارة الفندق بعد موافقة المورد.'
              : (q.status === 'pending_supplier'
                  ? 'الطلب بانتظار مراجعة وموافقة المورد أولًا، وبعدها ستظهر أزرار القبول أو التأجيل أو الرفض لإدارة الفندق.'
                  : 'تم اتخاذ قرار نهائي على هذا الطلب أو إغلاقه.')}
          </span>
        `}
      </div>
    `;
  }

  window.AlwateenSupply = {
    ensureState: ensureSupplyState,
    addToCart: addToSupplierCart,
    updateQty: updateCartQty,
    removeItem: removeCartItem,
    updateCartFab,
    openMarketplace: openSupplierMarketplace,
    renderMarketplace: renderSupplierMarketplace,
    openCart: openQuoteCartModal,
    submitQuoteRequests,
    supplierApproveQuote,
    hotelApproveQuote,
    supplierMarkInProgress,
    supplierMarkExecuted,
    deferCustomPart,
    rejectCustomPart,
    supplierInProgressCustomPart,
    rejectQuote,
    openCustomPartModal,
    submitCustomPartRequest,
    supplierQuoteCustomPart,
    hotelApproveCustomPart,
    supplierExecuteCustomPart,
    printQuote,
    deferQuote,
    openQuoteDetailModal,
    renderQuoteDetailBody,
    printCustomPartRequest,
    supplierCloseQuote,
    supplierCloseCustomPart,
    renderHotelEngineerSupplyPanel,
    renderAdminSuppliersTab,
    showAdminSuppliersTab,
    jumpToAdminSuppliers,
    openSupplierPortalById,
    copySupplierPortalLink,
    copySupplierRegisterLink,
    approveSupplier,
    closeModalEl,
    addSupplier,
    deleteSupplier,
    toggleSupplierActive,
    addSupplierItem,
    deleteSupplierItem,
    portalAddItem,
    login: loginSupplier,
    logout: logoutSupplier,
    openQuotesTrackerModal,
    renderQuotesTrackerBody,
    requestQuoteRevision,
    updateSupplierCredentials,
    updateSupplierProfile,
    uploadSupplierLogo,
    confirmPendingLogo,
    removeSupplierLogo,
    changeSupplierOwnPassword,
    setTrackerFilter,
    compressImageFile,
    refreshLanguage: function () {
      try { ensureFloatingSupplierFab(); } catch (_) {}
      try { renderAdminSuppliersTab(); } catch (_) {}
      try {
        const qt = document.getElementById('quotes-tracker-title'); if (qt) qt.textContent = stTxt('quotesTitle');
        const qdt = document.getElementById('quote-detail-title'); if (qdt) qdt.textContent = stTxt('quoteDetailTitle');
        const trk = document.getElementById('modal-quotes-tracker');
        if (trk && !trk.classList.contains('hidden')) renderQuotesTrackerBody();
      } catch (_) {}
      try { if (window.AlwateenSupply.updateQuotesHeaderBadge) window.AlwateenSupply.updateQuotesHeaderBadge(); } catch (_) {}
    },
    renderPortal: renderSupplierPortal
  };

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      if (typeof state !== 'undefined') {
        ensureSupplyState(state);
        checkQuerySupplierPortal();
        refreshAllSupplyViews();
      }
      if (getSupplyFsDb()) attachSupplyFirestoreListeners(getSupplyFsDb());
      setupAutoRenderWatchers();
    }, 350);
  });
})();


(function () {
  const origCloseModal = window.closeModal;
  window.closeModal = function (id) {
    if (id === 'modal-supplier-market' || id === 'modal-quote-cart' || id === 'modal-custom-part' || id === 'modal-quotes-tracker' || id === 'modal-quote-detail' || id === 'modal-logo-preview') {
      if (window.AlwateenSupply && typeof window.AlwateenSupply.closeModalEl === 'function') {
        window.AlwateenSupply.closeModalEl(id);
        return;
      }
    }
    if (typeof origCloseModal === 'function') return origCloseModal.apply(this, arguments);
    const el = document.getElementById(id);
    if (el) { el.classList.add('hidden'); el.classList.remove('open'); }
  };
})();



(function () {
  function escLocal(v) {
    return String(v ?? '').replace(/[&<>"']/g, function (m) {
      return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m];
    });
  }
  function fmtLocal(n) {
    return (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ر.س';
  }
  function getRoleLocal() {
    if (typeof currentRole !== 'undefined' && currentRole) return String(currentRole).toLowerCase();
    if (typeof window !== 'undefined' && window.currentRole) return String(window.currentRole).toLowerCase();
    return '';
  }
  function getHotelLocal() {
    if (typeof currentHotelId !== 'undefined' && currentHotelId) return String(currentHotelId);
    if (typeof state !== 'undefined' && Array.isArray(state.hotels) && state.hotels[0]) return String(state.hotels[0].id);
    return '';
  }
  function isAdminLocal() {
    return getRoleLocal() === 'admin';
  }
  function getSupplyBellItems() {
    if (typeof state === 'undefined' || !state) return [];
    const quotes = Array.isArray(state.supplierQuotes) ? state.supplierQuotes : [];
    const customs = Array.isArray(state.customPartRequests) ? state.customPartRequests : [];
    const out = [];
    const role = getRoleLocal();
    const hKey = getHotelLocal().trim().toLowerCase();
    quotes.forEach(function (q) {
      const qHotel = String(q.hotelId || '').trim().toLowerCase();
      const sameHotel = isAdminLocal() || (qHotel && hKey && qHotel === hKey);
      if (!sameHotel) return;
      if (q.status === 'pending_hotel_approval' || q.status === 'quoted' || q.status === 'pending_hotel') {
        out.push({
          title: 'عرض سعر جاهز لتقييم إدارة الفندق (' + q.id + ')',
          subtitle: (q.supplierSnapshot && q.supplierSnapshot.companyName ? q.supplierSnapshot.companyName : '') + ' • ' + fmtLocal(q.totalWithVat)
        });
      } else if ((q.status === 'approved_for_execution' || q.status === 'in_progress') && (role === 'engineer' || role === 'responsible' || role === 'supervisor' || isAdminLocal())) {
        out.push({
          title: (q.status === 'in_progress' ? 'تحت التنفيذ عند المورد (' : 'مقبول بانتظار تنفيذ المورد (') + q.id + ')',
          subtitle: (q.supplierSnapshot && q.supplierSnapshot.companyName ? q.supplierSnapshot.companyName : '')
        });
      }
    });
    customs.forEach(function (r) {
      const rHotel = String(r.hotelId || '').trim().toLowerCase();
      const sameHotel = isAdminLocal() || (rHotel && hKey && rHotel === hKey);
      if (!sameHotel) return;
      if (r.status === 'pending_hotel_approval') {
        out.push({
          title: 'طلب قطعة غير مدرجة جاهز للاعتماد (' + r.id + ')',
          subtitle: (r.partName || '') + ' • ' + fmtLocal(r.quotedTotalWithVat)
        });
      }
    });
    return out;
  }

  function updateQuotesHeaderBadge() {
    try {
      const btn = document.getElementById('btn-quotes-header');
      const badge = document.getElementById('quotes-count-badge');
      if (!badge && !btn) return;
      const items = getSupplyBellItems();
      const count = items.length;
      if (badge) {
        if (count > 0) {
          badge.textContent = String(count);
          badge.classList.remove('hidden');
        } else {
          badge.textContent = '0';
          badge.classList.add('hidden');
        }
      }
      if (btn) {
        if (count > 0) {
          btn.style.borderColor = '#ef4444';
          btn.title = 'لديك ' + count + ' عرض سعر بانتظار المراجعة/الإجراء';
        } else {
          btn.style.borderColor = '';
          btn.title = 'عروض الأسعار';
        }
      }
    } catch (err) {
      console.warn('Quotes badge error:', err);
    }
  }

  // Strict hotel isolation override for getSupplyBellItems
  const _origGetSupplyBellItems = getSupplyBellItems;
  function getSupplyQuotesPendingStrict() {
    if (typeof state === 'undefined' || !state) return [];
    const quotes = Array.isArray(state.supplierQuotes) ? state.supplierQuotes : [];
    const customs = Array.isArray(state.customPartRequests) ? state.customPartRequests : [];
    const out = [];
    const hKey = getHotelLocal().trim().toLowerCase();
    quotes.forEach(function (q) {
      const qHotel = String(q.hotelId || '').trim().toLowerCase();
      const sameHotel = isAdminLocal() || (qHotel && hKey && qHotel === hKey);
      if (!sameHotel) return;
      if (q.status === 'pending_hotel_approval' || q.status === 'quoted' || q.status === 'pending_hotel') {
        out.push(q);
      }
    });
    customs.forEach(function (r) {
      const rHotel = String(r.hotelId || '').trim().toLowerCase();
      const sameHotel = isAdminLocal() || (rHotel && hKey && rHotel === hKey);
      if (!sameHotel) return;
      if (r.status === 'pending_hotel_approval') {
        out.push(r);
      }
    });
    return out;
  }

  // Keep quotes badge updated without touching the bell!
  const origUpdateBell = window.updateNotificationBell;
  if (typeof origUpdateBell === 'function') {
    window.updateNotificationBell = function () {
      origUpdateBell.apply(this, arguments);
      updateQuotesHeaderBadge();
    };
  }
  window.AlwateenSupply.updateQuotesHeaderBadge = updateQuotesHeaderBadge;

  setTimeout(updateQuotesHeaderBadge, 800);
})();
