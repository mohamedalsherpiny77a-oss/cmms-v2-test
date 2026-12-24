(function () {
  'use strict';
  const VAT_RATE = 0.15;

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
    return (state.suppliers || []).find(s => s.id === sess.supplierId) || null;
  }

  function getRoleSafe() {
    if (typeof currentRole !== 'undefined' && currentRole) return String(currentRole);
    try {
      const el = document.querySelector('[data-role]');
      if (el) return el.getAttribute('data-role');
    } catch (_) {}
    return 'visitor';
  }

  function canRequestQuotes() {
    const role = getRoleSafe();
    return role === 'admin' || role === 'hotel_admin' || role === 'engineer' || role === 'manager' || role === 'hotel_manager';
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
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ر.س';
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

  function persistSupplyState(quoteDoc) {
    if (typeof saveState === 'function') saveState();
    try {
      if (typeof db !== 'undefined' && db && typeof firebase !== 'undefined' && firebase.auth && firebase.auth().currentUser) {
        if (quoteDoc && quoteDoc.id) {
          db.collection('supplier_quotes').doc(String(quoteDoc.id)).set(quoteDoc, { merge: true }).catch(() => {});
        }
      }
    } catch (_) {}
  }

  function canAccessSupplierPricing() {
    const role = getRoleSafe();
    return role === 'admin' || role === 'hotel_admin' || role === 'engineer' || role === 'manager' || role === 'hotel_manager' || role === 'technician' || !!getActiveSupplierSession();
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
    const fab = document.getElementById('supplier-cart-fab');
    const badge = document.getElementById('supplier-cart-count');
    if (!fab || !badge || typeof state === 'undefined') return;
    ensureSupplyState(state);
    const totalQty = (state.supplierCart || []).reduce((acc, r) => acc + (Number(r.qty) || 0), 0);
    badge.textContent = String(totalQty);
    fab.classList.toggle('hidden', !canAccessSupplierPricing() && totalQty === 0);
  }

  function openSupplierMarketplace(searchQuery) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const modal = document.getElementById('modal-supplier-market');
    if (!modal) return;
    const inp = document.getElementById('market-search-input');
    if (inp && typeof searchQuery === 'string') inp.value = searchQuery;
    renderSupplierMarketplace();
    if (typeof openModal === 'function') openModal('modal-supplier-market');
    else modal.classList.remove('hidden');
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
              <button class="btn btn-primary btn-sm" ${stock <= 0 ? 'disabled' : ''} onclick="window.AlwateenSupply.addToCart('${escapeJs(sup.id)}','${escapeJs(itm.id)}',1)">🛒 أضف للسلة</button>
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
    renderQuoteCartModal();
    if (typeof openModal === 'function') openModal('modal-quote-cart');
    else document.getElementById('modal-quote-cart')?.classList.remove('hidden');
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
              <button class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.updateQty(${l.idx},-1)">-</button>
              <strong style="margin:0 6px;">${l.qty}</strong>
              <button class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.updateQty(${l.idx},1)">+</button>
            </td>
            <td>${fmtMoney((Number(l.item.price) || 0) * l.qty)}</td>
            <td><button class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.removeItem(${l.idx})">✕</button></td>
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
        <div class="grid-3" style="gap:10px;">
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
        <button class="btn btn-primary" ${!groupKeys.length ? 'disabled' : ''} onclick="window.AlwateenSupply.submitQuoteRequests()">📤 إرسال طلب عرض السعر للموردين</button>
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

    const grouped = {};
    (state.supplierCart || []).forEach(row => {
      const sup = (state.suppliers || []).find(s => s.id === row.supplierId);
      const itm = sup ? (sup.items || []).find(i => i.id === row.itemId) : null;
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
        status: 'pending',
        requestedByRole: getRoleSafe(),
        hotelId: hKey,
        hotelProfile: { hotelName, taxNumber, nationalAddress },
        supplierId: g.supplier.id,
        supplierSnapshot: {
          companyName: g.supplier.companyName,
          taxNumber: g.supplier.taxNumber || '',
          iban: g.supplier.iban || ''
        },
        items: g.lines,
        subtotal: Number(subtotal.toFixed(2)),
        vatRate: VAT_RATE,
        vatAmount,
        totalWithVat
      };
      state.supplierQuotes.unshift(quoteDoc);
      persistSupplyState(quoteDoc);
      createdIds.push(qId);
    });

    state.supplierCart = [];
    persistSupplyState();
    updateCartFab();
    renderAdminSuppliersTab();
    renderHotelEngineerSupplyPanel();
    renderSupplierPortal();
    if (typeof closeModal === 'function') closeModal('modal-quote-cart');
    if (typeof showToast === 'function') showToast('تم إرسال طلب عرض السعر (' + createdIds.join(', ') + ')');
  }

  function printQuote(quoteId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    const rows = (q.items || []).map(i => `
      <tr>
        <td>${escapeH(i.code || '')}</td>
        <td>${escapeH(i.name)}</td>
        <td>${Number(i.qty) || 1}</td>
        <td>${fmtMoney(i.price)}</td>
        <td>${fmtMoney((Number(i.price) || 0) * (Number(i.qty) || 1))}</td>
      </tr>
    `).join('');
    const w = window.open('', '_blank', 'width=820,height=700');
    if (!w) return;
    w.document.write(`
      <html dir="rtl" lang="ar"><head><title>طلب عرض سعر ${escapeH(q.id)}</title>
      <style>body{font-family:Tahoma,Arial,sans-serif;padding:24px;color:#111}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #ccc;padding:8px;text-align:right}h2{margin:0 0 8px}.box{border:1px solid #ddd;padding:12px;border-radius:8px;margin-bottom:12px}</style>
      </head><body>
        <h2>طلب عرض سعر — ${escapeH(q.id)}</h2>
        <div class="box">
          <div><strong>الفندق:</strong> ${escapeH(q.hotelProfile?.hotelName || '')} | <strong>الرقم الضريبي:</strong> ${escapeH(q.hotelProfile?.taxNumber || '')}</div>
          <div><strong>العنوان الوطني:</strong> ${escapeH(q.hotelProfile?.nationalAddress || '')}</div>
          <div><strong>المورد:</strong> ${escapeH(q.supplierSnapshot?.companyName || '')} | <strong>الآيبان:</strong> ${escapeH(q.supplierSnapshot?.iban || '')}</div>
        </div>
        <table><thead><tr><th>الكود</th><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>${rows}</tbody></table>
        <div style="margin-top:14px;text-align:left;line-height:1.9">
          <div>المجموع الفرعي: <strong>${fmtMoney(q.subtotal)}</strong></div>
          <div>ضريبة القيمة المضافة (15%): <strong>${fmtMoney(q.vatAmount)}</strong></div>
          <div>الإجمالي شامل الضريبة: <strong>${fmtMoney(q.totalWithVat)}</strong></div>
        </div>
        <script>window.print();</script>
      </body></html>
    `);
    w.document.close();
  }

  function renderHotelEngineerSupplyPanel() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    if (!canRequestQuotes()) return;

    const hKey = getHotelKey();
    const myQuotes = (state.supplierQuotes || []).filter(q => !q.hotelId || q.hotelId === hKey || getRoleSafe() === 'admin');
    const cartCount = (state.supplierCart || []).reduce((acc, r) => acc + (Number(r.qty) || 0), 0);

    const targets = [
      document.getElementById('hotel-workspace'),
      document.getElementById('engineer-workspace'),
      document.getElementById('hotel-view'),
      document.getElementById('engineer-view'),
      document.getElementById('hotel-dashboard'),
      document.getElementById('main-content')
    ].filter(Boolean);

    const role = getRoleSafe();
    const isAdminPage = document.getElementById('atab-suppliers') && !document.getElementById('atab-suppliers').closest('.hidden');
    if (role === 'admin' && isAdminPage && !targets.some(t => t.id === 'hotel-workspace' || t.id === 'engineer-workspace')) {
      return;
    }

    const host = targets[0];
    if (!host) return;

    let panel = document.getElementById('alwateen-hotel-supply-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'alwateen-hotel-supply-panel';
      panel.className = 'card';
      panel.style.cssText = 'padding:16px;margin:16px 0;border:1px solid var(--border);border-radius:12px;';
      host.prepend(panel);
    }

    const quotesRows = myQuotes.slice(0, 8).map(q => `
      <tr>
        <td><strong>${escapeH(q.id)}</strong></td>
        <td>${escapeH(q.supplierSnapshot?.companyName || '')}</td>
        <td>${fmtMoney(q.totalWithVat)}</td>
        <td><span class="badge badge-info">${escapeH(q.status || 'pending')}</span></td>
        <td><button class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.printQuote('${escapeJs(q.id)}')">🖨️ طباعة</button></td>
      </tr>
    `).join('');

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;">
        <div>
          <h3 style="margin:0;font-weight:900;">🛒 الموردون وطلبات عروض الأسعار (شامل 15% VAT)</h3>
          <div style="font-size:0.82rem;color:var(--text-muted);">اختر قطع الغيار من كتالوج الموردين وأرسل طلب عرض السعر باسم الفندق مباشرة.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.openMarketplace()">🏪 سوق الموردين</button>
          <button class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.openCart()">🧺 السلة (${cartCount})</button>
        </div>
      </div>
      <div style="overflow-x:auto;">
        <table class="quote-table">
          <thead><tr><th>رقم الطلب</th><th>المورد</th><th>الإجمالي (15% VAT)</th><th>الحالة</th><th>طباعة</th></tr></thead>
          <tbody>${quotesRows || '<tr><td colspan="5" style="color:var(--text-muted);">لا توجد طلبات عروض أسعار مسجلة لهذا الفندق بعد.</td></tr>'}</tbody>
        </table>
      </div>
    `;
  }

  function renderAdminSuppliersTab() {
    const container = document.getElementById('atab-suppliers');
    if (!container || typeof state === 'undefined') return;
    ensureSupplyState(state);

    const supRows = (state.suppliers || []).map(sup => {
      const itemsHtml = (sup.items || []).map(itm => `
        <tr>
          <td>${escapeH(itm.code || '')}</td>
          <td>${escapeH(itm.name)}</td>
          <td>${fmtMoney(itm.price)}</td>
          <td>${Number(itm.stock) || 0}</td>
          <td><button class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.deleteSupplierItem('${escapeJs(sup.id)}','${escapeJs(itm.id)}')">حذف</button></td>
        </tr>
      `).join('');

      return `
        <div class="card" style="padding:14px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
            <div>
              <div style="font-weight:900;font-size:1.02rem;">${escapeH(sup.companyName)} <span class="badge ${sup.active !== false ? 'badge-ok' : 'badge-warn'}">${sup.active !== false ? 'نشط' : 'موقوف'}</span></div>
              <div style="font-size:0.8rem;color:var(--text-muted);">الرقم الضريبي: ${escapeH(sup.taxNumber || '—')} • الآيبان: <span dir="ltr">${escapeH(sup.iban || '—')}</span> • الدخول: <code>${escapeH(sup.username || '—')}</code></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.toggleSupplierActive('${escapeJs(sup.id)}')">${sup.active !== false ? 'إيقاف' : 'تفعيل'}</button>
              <button class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.deleteSupplier('${escapeJs(sup.id)}')">حذف المورد</button>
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
            <button class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.addSupplierItem('${escapeJs(sup.id)}')">➕ إضافة صنف</button>
          </div>
        </div>
      `;
    }).join('');

    const quotesHtml = (state.supplierQuotes || []).map(q => `
      <div class="card" style="padding:12px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <div><strong>${escapeH(q.id)}</strong> — الفندق: ${escapeH(q.hotelProfile?.hotelName || '')} → المورد: ${escapeH(q.supplierSnapshot?.companyName || '')}</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="badge badge-info">${escapeH(q.status)}</span>
            <button class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.printQuote('${escapeJs(q.id)}')">🖨️ طباعة</button>
          </div>
        </div>
        <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">الضريبي للفندق: ${escapeH(q.hotelProfile?.taxNumber || '')} • العنوان الوطني: ${escapeH(q.hotelProfile?.nationalAddress || '')}</div>
        <div style="margin-top:6px;font-size:0.88rem;">الإجمالي شامل الضريبة (15%): <strong>${fmtMoney(q.totalWithVat)}</strong></div>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="card" style="padding:14px;margin-bottom:16px;">
        <h3 style="font-weight:900;margin-bottom:10px;">➕ إضافة مورد جديد</h3>
        <div class="grid-3" style="gap:10px;">
          <input id="sup-company-name" type="text" placeholder="اسم شركة المورد">
          <input id="sup-tax-number" type="text" placeholder="الرقم الضريبي (15 رقم)">
          <input id="sup-iban" type="text" placeholder="رقم الآيبان (SA...)">
          <input id="sup-username" type="text" placeholder="اسم مستخدم دخول المورد">
          <input id="sup-password" type="password" placeholder="كلمة مرور المورد">
          <button class="btn btn-primary" onclick="window.AlwateenSupply.addSupplier()">حفظ المورد</button>
        </div>
      </div>
      <h3 style="font-weight:900;margin-bottom:10px;">قائمة الموردين وأصنافهم (${(state.suppliers || []).length})</h3>
      ${supRows || '<div class="card" style="padding:14px;">لا يوجد موردون بعد.</div>'}
      <h3 style="font-weight:900;margin:18px 0 10px;">طلبات عروض الأسعار الواردة (${(state.supplierQuotes || []).length})</h3>
      ${quotesHtml || '<div class="card" style="padding:14px;color:var(--text-muted);">لا توجد طلبات عروض أسعار بعد.</div>'}
    `;
  }

  async function addSupplier() {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const companyName = (document.getElementById('sup-company-name')?.value || '').trim();
    const taxNumber = (document.getElementById('sup-tax-number')?.value || '').trim();
    const iban = (document.getElementById('sup-iban')?.value || '').trim();
    const username = (document.getElementById('sup-username')?.value || '').trim();
    const password = (document.getElementById('sup-password')?.value || '').trim();
    if (!companyName || !username) {
      if (typeof showToast === 'function') showToast('يرجى إدخال اسم الشركة واسم المستخدم');
      return;
    }
    const id = 'SUP-' + Date.now().toString(36).toUpperCase();
    const passwordHash = password ? await hashPassword(password) : '';
    state.suppliers.push({
      id, companyName, taxNumber, iban, username,
      passwordHash,
      active: true,
      items: []
    });
    persistSupplyState();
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
    state.suppliers = (state.suppliers || []).filter(s => s.id !== supId);
    persistSupplyState();
    renderAdminSuppliersTab();
  }

  function toggleSupplierActive(supId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    sup.active = sup.active === false ? true : false;
    persistSupplyState();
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
    persistSupplyState();
    renderAdminSuppliersTab();
    renderSupplierPortal();
  }

  function deleteSupplierItem(supId, itemId) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = (state.suppliers || []).find(s => s.id === supId);
    if (!sup) return;
    if (typeof confirm === 'function' && !confirm('هل أنت متأكد من حذف هذه القطعة؟')) return;
    sup.items = (sup.items || []).filter(i => i.id !== itemId);
    persistSupplyState();
    renderAdminSuppliersTab();
    renderSupplierPortal();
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
    setActiveSupplierSession({ supplierId: sup.id, loggedAt: Date.now() });
    renderSupplierPortal();
    updateCartFab();
    return true;
  }

  function logoutSupplier() {
    setActiveSupplierSession(null);
    renderSupplierPortal();
    updateCartFab();
  }

  function updateQuoteStatus(quoteId, status) {
    if (typeof state === 'undefined') return;
    ensureSupplyState(state);
    const q = (state.supplierQuotes || []).find(x => x.id === quoteId);
    if (!q) return;
    q.status = status;
    persistSupplyState(q);
    renderSupplierPortal();
    renderAdminSuppliersTab();
    renderHotelEngineerSupplyPanel();
  }

  function renderSupplierPortal() {
    const panel = document.getElementById('supplier-portal-view');
    if (!panel || typeof state === 'undefined') return;
    ensureSupplyState(state);
    const sup = getCurrentSupplier(state);
    if (!sup) {
      panel.classList.add('hidden');
      return;
    }
    panel.classList.remove('hidden');
    const myQuotes = (state.supplierQuotes || []).filter(q => q.supplierId === sup.id);
    const myItems = sup.items || [];
    panel.innerHTML = `
      <div class="card" style="padding:16px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
          <div>
            <h2 style="font-weight:900;">بوابة المورد: ${escapeH(sup.companyName)}</h2>
            <div style="font-size:0.82rem;color:var(--text-muted);">الرقم الضريبي: ${escapeH(sup.taxNumber || '—')} • الآيبان: <span dir="ltr">${escapeH(sup.iban || '—')}</span></div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="window.AlwateenSupply.logout()">تسجيل خروج المورد</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <input id="portal-itm-code" type="text" placeholder="كود القطعة" style="max-width:130px;">
          <input id="portal-itm-name" type="text" placeholder="اسم القطعة" style="max-width:220px;">
          <input id="portal-itm-price" type="number" step="0.01" placeholder="السعر" style="max-width:120px;">
          <input id="portal-itm-stock" type="number" placeholder="المتاح" style="max-width:100px;">
          <button class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.portalAddItem()">➕ إضافة قطعة</button>
        </div>
        <div style="margin-top:12px;overflow-x:auto;">
          <table class="quote-table">
            <thead><tr><th>الكود</th><th>القطعة</th><th>السعر</th><th>المتاح</th><th>حذف</th></tr></thead>
            <tbody>${myItems.map(i => `<tr><td>${escapeH(i.code || '')}</td><td>${escapeH(i.name)}</td><td>${fmtMoney(i.price)}</td><td>${Number(i.stock) || 0}</td><td><button class="btn btn-danger btn-sm" onclick="window.AlwateenSupply.deleteSupplierItem('${escapeJs(sup.id)}','${escapeJs(i.id)}')">حذف</button></td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
      <div class="card" style="padding:16px;">
        <h3 style="font-weight:900;margin-bottom:10px;">طلبات عروض الأسعار الواردة (${myQuotes.length})</h3>
        ${myQuotes.map(q => `
          <div class="card" style="padding:12px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <div><strong>${escapeH(q.id)}</strong> — ${escapeH(q.hotelProfile?.hotelName || '')} (${escapeH(q.hotelProfile?.taxNumber || '')})</div>
              <div style="display:flex;gap:6px;align-items:center;">
                <span class="badge badge-info">${escapeH(q.status)}</span>
                <button class="btn btn-primary btn-sm" onclick="window.AlwateenSupply.updateQuoteStatus('${escapeJs(q.id)}','quoted')">تأكيد عرض السعر</button>
              </div>
            </div>
            <div style="font-size:0.84rem;margin-top:6px;">العنوان الوطني: ${escapeH(q.hotelProfile?.nationalAddress || '')} • الإجمالي شامل الضريبة (15%): <strong>${fmtMoney(q.totalWithVat)}</strong></div>
          </div>
        `).join('') || '<div style="color:var(--text-muted);">لا توجد طلبات واردة حالياً.</div>'}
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
    persistSupplyState();
    renderSupplierPortal();
    renderAdminSuppliersTab();
  }

  function showAdminSuppliersTab() {
    const el = document.getElementById('atab-suppliers');
    if (el) el.classList.remove('hidden');
    renderAdminSuppliersTab();
  }

  function ensureSuppliersRenderedIfVisible() {
    if (typeof state === 'undefined') return;
    const el = document.getElementById('atab-suppliers');
    if (el && !el.classList.contains('hidden') && !el.innerHTML.trim()) {
      ensureSupplyState(state);
      renderAdminSuppliersTab();
    }
    renderHotelEngineerSupplyPanel();
    updateCartFab();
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
      setTimeout(() => {
        renderHotelEngineerSupplyPanel();
        updateCartFab();
      }, 150);
    }, true);

    const el = document.getElementById('atab-suppliers');
    if (el && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => { ensureSuppliersRenderedIfVisible(); });
      obs.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
    }

    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      ensureSuppliersRenderedIfVisible();
      if (tries >= 25) clearInterval(timer);
    }, 300);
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
    printQuote,
    renderHotelEngineerSupplyPanel,
    renderAdminSuppliersTab,
    showAdminSuppliersTab,
    addSupplier,
    deleteSupplier,
    toggleSupplierActive,
    addSupplierItem,
    deleteSupplierItem,
    login: loginSupplier,
    logout: logoutSupplier,
    updateQuoteStatus,
    renderPortal: renderSupplierPortal
  };

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      if (typeof state !== 'undefined') {
        ensureSupplyState(state);
        renderAdminSuppliersTab();
        renderHotelEngineerSupplyPanel();
        renderSupplierPortal();
        updateCartFab();
      }
      setupAutoRenderWatchers();
    }, 300);
  });
})();
