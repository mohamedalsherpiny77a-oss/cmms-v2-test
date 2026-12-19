/* Alwateen CMMS v2 - Full Application Controller */
let appState = loadLocalState();
let currentSession = null;
let selectedLoginRole = 'tech';
let activeCategory = null;
let activeAssetId = null;

function showToast(msg, isError = false) {
  const el = document.getElementById('toast-box');
  if (!el) return;
  el.textContent = msg;
  el.style.background = isError ? '#ef4444' : '#10b981';
  el.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function saveSession(sess) {
  currentSession = sess;
  if (sess) localStorage.setItem(APP_CONFIG.sessionKey, JSON.stringify(sess));
  else localStorage.removeItem(APP_CONFIG.sessionKey);
}

function restoreSession() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.sessionKey);
    if (raw) currentSession = JSON.parse(raw);
  } catch (e) {}
}

function selectRole(role) {
  selectedLoginRole = role;
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.role === role);
  });
}

async function handleHotelLogin() {
  const code = (document.getElementById('app-hotel-code-input')?.value || '').trim().toUpperCase();
  const pin = (document.getElementById('app-hotel-pin-input')?.value || '').trim();
  if (!code || !pin) return showToast('يرجى إدخال كود الفندق والرقم السري', true);

  const hotel = appState.hotels.find(h => (h.code || '').toUpperCase() === code || h.id.toUpperCase() === code);
  if (!hotel) return showToast('كود الفندق غير موجود', true);

  const ok = await verifySecretMatch(pin, hotel.pin);
  if (!ok) return showToast('الرقم السري غير صحيح', true);

  saveSession({ role: selectedLoginRole, hotelId: hotel.id, hotelName: hotel.name, hotelCode: hotel.code });
  activeCategory = null;
  activeAssetId = null;
  showToast('تم تسجيل الدخول بنجاح');
  renderActiveView();
}

function handleLogout() {
  saveSession(null);
  activeCategory = null;
  activeAssetId = null;
  renderActiveView();
}

function showView(viewId) {
  ['view-app-login', 'view-sections', 'view-assets', 'view-asset-detail'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', id !== viewId);
  });
  const topbar = document.getElementById('app-topbar');
  if (topbar) topbar.classList.toggle('hidden', viewId === 'view-app-login');
}

function renderActiveView() {
  if (typeof document === 'undefined') return;
  // Admin page
  if (document.getElementById('admin-hotels-list')) {
    renderAdminDashboard();
    return;
  }

  if (!currentSession) {
    showView('view-app-login');
    return;
  }

  const hotelBadge = document.getElementById('topbar-hotel-name');
  if (hotelBadge) hotelBadge.textContent = currentSession.hotelName || currentSession.hotelCode;

  updateBellBadge();

  if (activeAssetId) {
    renderAssetDetail(activeAssetId);
    showView('view-asset-detail');
  } else if (activeCategory) {
    renderCategoryAssets(activeCategory);
    showView('view-assets');
  } else {
    renderHotelSections();
    showView('view-sections');
  }
}

function getHotelAssets(hotelId) {
  return appState.assets.filter(a => a.hotelId === hotelId);
}

function getStatusBadge(status) {
  if (status === 'broken') return `<span class="badge badge-broken">${t('statusBroken')}</span>`;
  if (status === 'maintenance') return `<span class="badge badge-maintenance">${t('statusMaint')}</span>`;
  return `<span class="badge badge-operational">${t('statusOp')}</span>`;
}

function renderHotelSections() {
  const grid = document.getElementById('sections-grid');
  if (!grid || !currentSession) return;
  const assets = getHotelAssets(currentSession.hotelId);

  grid.innerHTML = APP_CONFIG.defaultCategories.map(cat => {
    const count = assets.filter(a => inferAssetCategory(a) === cat.id).length;
    const issues = assets.filter(a => inferAssetCategory(a) === cat.id && a.status !== 'operational').length;
    const label = (cat.label && cat.label[currentLang]) || cat.id;
    return `
      <div class="big-cat-card" onclick="openCategory('${escapeHtml(cat.id)}')">
        <div class="big-cat-icon">${cat.icon}</div>
        <div class="big-cat-title">${escapeHtml(label)}</div>
        <div class="big-cat-count">${count} ${t('assetsCount')}</div>
        ${issues > 0 ? `<div style="font-size:0.75rem;color:#fbbf24;font-weight:700;">⚠️ ${issues} تنبيه</div>` : ''}
      </div>
    `;
  }).join('');
}

function openCategory(catId) {
  activeCategory = catId;
  activeAssetId = null;
  renderActiveView();
}

function backToSections() {
  activeCategory = null;
  activeAssetId = null;
  renderActiveView();
}

function renderCategoryAssets(catId) {
  const title = document.getElementById('assets-view-title');
  const grid = document.getElementById('assets-grid');
  if (!grid || !currentSession) return;
  const q = (document.getElementById('assets-search-input')?.value || '').trim().toLowerCase();

  const catObj = APP_CONFIG.defaultCategories.find(c => c.id === catId);
  if (title) title.textContent = (catObj && catObj.label[currentLang]) || catId;

  const list = getHotelAssets(currentSession.hotelId)
    .filter(a => inferAssetCategory(a) === catId)
    .filter(a => !q || `${a.name} ${a.code} ${a.model}`.toLowerCase().includes(q));

  if (!list.length) {
    grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">لا توجد معدات في هذا القسم حالياً</div>`;
    return;
  }

  grid.innerHTML = list.map(a => `
    <div class="asset-card">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <strong style="color:#38bdf8;">${escapeHtml(a.code)}</strong>
          ${getStatusBadge(a.status)}
        </div>
        <h3 style="font-size:1rem;margin-bottom:4px;">${escapeHtml(a.name)}</h3>
        <div style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(a.model || '')} • ${escapeHtml(a.dept || '')}</div>
      </div>
      <div style="display:flex;gap:8px;margin-top:8px;">
        <button class="btn btn-primary btn-sm" style="flex:1;" onclick="openAsset('${escapeHtml(a.id)}')">عرض التفاصيل</button>
        <button class="btn btn-outline btn-sm" onclick="showAssetQrModal('${escapeHtml(a.id)}')">QR</button>
      </div>
    </div>
  `).join('');
}

function openAsset(assetId) {
  activeAssetId = assetId;
  renderActiveView();
}

function renderAssetDetail(assetId) {
  const asset = appState.assets.find(a => a.id === assetId);
  const box = document.getElementById('asset-detail-content');
  if (!asset || !box) return;

  const partsHtml = (asset.parts || []).map(p => {
    const imgSrc = sanitizeImageUrl(p.image) || generatePartMockupDataUrl(p.name, p.partNumber);
    return `
      <div class="part-card">
        <div class="part-thumb"><img src="${imgSrc}" alt="${escapeHtml(p.name)}" /></div>
        <div>
          <div style="font-weight:800;font-size:0.9rem;">${escapeHtml(p.name)}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(p.partNumber || '')} • ${escapeHtml(p.specs || '')}</div>
          <div style="font-size:0.8rem;color:#34d399;font-weight:700;margin-top:4px;">الرصيد: ${p.stock ?? 0}</div>
        </div>
      </div>
    `;
  }).join('');

  const logsHtml = (asset.logs || []).slice().reverse().map(l => `
    <div class="list-item">
      <div>
        <div style="font-weight:800;">${escapeHtml(l.note)}</div>
        <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(l.date)} • ${escapeHtml(l.by || 'فني')}</div>
      </div>
    </div>
  `).join('') || '<p style="color:var(--text-muted);font-size:0.86rem;">لا توجد سجلات صيانة مسجلة بعد.</p>';

  box.innerHTML = `
    <div class="card" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <div style="color:#38bdf8;font-weight:800;font-size:0.88rem;">${escapeHtml(asset.code)} • ${escapeHtml(asset.dept || '')}</div>
          <h2 style="font-size:1.35rem;margin:4px 0;">${escapeHtml(asset.name)}</h2>
          <div style="font-size:0.85rem;color:var(--text-muted);">${escapeHtml(asset.model || '')} | ${escapeHtml(asset.power || '')} | S/N: ${escapeHtml(asset.serial || '-')}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          ${getStatusBadge(asset.status)}
          <button class="btn btn-amber btn-sm" onclick="openFaultModal('${escapeHtml(asset.id)}')">${t('reportFault')}</button>
          <button class="btn btn-outline btn-sm" onclick="showAssetQrModal('${escapeHtml(asset.id)}')">طباعة QR</button>
          <button class="btn btn-outline btn-sm" onclick="printAssetReport('${escapeHtml(asset.id)}')">${t('printReport')}</button>
        </div>
      </div>
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-emerald btn-sm" onclick="updateAssetStatus('${escapeHtml(asset.id)}','operational')">تعيين: تعمل</button>
        <button class="btn btn-amber btn-sm" onclick="updateAssetStatus('${escapeHtml(asset.id)}','maintenance')">تعيين: تحت الصيانة</button>
        <button class="btn btn-red btn-sm" onclick="updateAssetStatus('${escapeHtml(asset.id)}','broken')">تعيين: متوقفة</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:16px;">
      <h3 style="margin-bottom:12px;">🔩 ${t('partsTitle')} (${(asset.parts || []).length})</h3>
      <div class="grid-3">${partsHtml}</div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:12px;">📝 ${t('logsTitle')}</h3>
      ${logsHtml}
    </div>
  `;
}

function updateAssetStatus(assetId, newStatus) {
  const asset = appState.assets.find(a => a.id === assetId);
  if (!asset) return;
  asset.status = newStatus;
  asset.logs = asset.logs || [];
  asset.logs.push({
    date: new Date().toLocaleString('ar-SA'),
    note: `تغيير حالة المعدة إلى: ${newStatus === 'operational' ? 'تعمل' : newStatus === 'maintenance' ? 'تحت الصيانة' : 'متوقفة'}`,
    by: currentSession?.role || 'tech'
  });
  saveLocalState(appState);
  syncAssetToCloud(asset.hotelId, asset);
  showToast('تم تحديث حالة المعدة');
  renderActiveView();
}

function openFaultModal(assetId) {
  document.getElementById('fault-asset-id').value = assetId;
  document.getElementById('fault-note-input').value = '';
  openModal('modal-fault');
}

function submitFaultReport() {
  const assetId = document.getElementById('fault-asset-id').value;
  const note = (document.getElementById('fault-note-input').value || '').trim();
  if (!note) return showToast('يرجى كتابة وصف العطل', true);

  const asset = appState.assets.find(a => a.id === assetId);
  if (!asset) return;

  const req = {
    id: 'REQ-' + Date.now(),
    hotelId: asset.hotelId,
    assetId: asset.id,
    assetName: asset.name,
    note,
    date: new Date().toLocaleString('ar-SA'),
    status: 'open'
  };
  appState.requests.push(req);
  asset.status = 'maintenance';
  asset.logs = asset.logs || [];
  asset.logs.push({ date: req.date, note: 'بلاغ عطل: ' + note, by: currentSession?.role || 'guest' });

  saveLocalState(appState);
  syncRequestToCloud(asset.hotelId, req);
  syncAssetToCloud(asset.hotelId, asset);
  closeModal('modal-fault');
  showToast('تم إرسال بلاغ العطل بنجاح');
  renderActiveView();
}

function updateBellBadge() {
  const badge = document.getElementById('bell-badge');
  const listEl = document.getElementById('bell-dropdown-list');
  if (!badge || !listEl || !currentSession) return;
  const openReqs = appState.requests.filter(r => r.hotelId === currentSession.hotelId && r.status === 'open');
  badge.textContent = openReqs.length;
  badge.classList.toggle('hidden', openReqs.length === 0);
  listEl.innerHTML = openReqs.length
    ? openReqs.map(r => `<div class="list-item"><div><strong>${escapeHtml(r.assetName)}</strong><div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(r.note)}</div></div></div>`).join('')
    : '<p style="font-size:0.82rem;color:var(--text-muted);text-align:center;">لا توجد بلاغات مفتوحة</p>';
}

function toggleBellDropdown() {
  const dd = document.getElementById('bell-dropdown');
  if (dd) dd.classList.toggle('hidden');
}

function showAssetQrModal(assetId) {
  const asset = appState.assets.find(a => a.id === assetId);
  if (!asset) return;
  const url = `${APP_CONFIG.defaultBaseUrl}/index.html?hotel=${encodeURIComponent(asset.hotelId)}&asset=${encodeURIComponent(asset.id)}`;
  document.getElementById('qr-modal-title').textContent = `${asset.code} - ${asset.name}`;
  document.getElementById('qr-modal-url').textContent = url;
  renderQrInto(document.getElementById('qr-canvas-box'), url, 190);
  openModal('modal-qr');
}

function printAssetReport(assetId) {
  const asset = appState.assets.find(a => a.id === assetId);
  const area = document.getElementById('printable-report-area');
  if (!asset || !area) return;
  const rows = (asset.parts || []).map(p => `<tr><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.partNumber)}</td><td>${p.stock ?? 0}</td></tr>`).join('');
  area.innerHTML = `
    <div class="a4-paper">
      <h2 style="margin-bottom:6px;">${APP_CONFIG.defaultCompanyName} — تقرير معدة</h2>
      <p><strong>المعدة:</strong> ${escapeHtml(asset.name)} (${escapeHtml(asset.code)})</p>
      <p><strong>الموديل:</strong> ${escapeHtml(asset.model || '')} | <strong>القسم:</strong> ${escapeHtml(asset.dept || '')}</p>
      <table class="a4-table">
        <thead><tr><th>قطعة الغيار</th><th>الرقم</th><th>الرصيد</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
  window.print();
}

function exportHotelExcel() {
  if (typeof XLSX === 'undefined' || !currentSession) return showToast('مكتبة Excel غير محمّلة', true);
  const rows = getHotelAssets(currentSession.hotelId).map(a => ({
    الكود: a.code, المعدة: a.name, القسم: inferAssetCategory(a), الموديل: a.model, الحالة: a.status, القطع: (a.parts || []).length
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'المعدات');
  XLSX.writeFile(wb, `${currentSession.hotelCode || 'hotel'}_assets.xlsx`);
}

/* ==================== ADMIN DASHBOARD ==================== */
function renderAdminDashboard() {
  const listEl = document.getElementById('admin-hotels-list');
  const statsHotels = document.getElementById('stat-hotels-count');
  const statsAssets = document.getElementById('stat-assets-count');
  const statsReqs = document.getElementById('stat-reqs-count');
  if (statsHotels) statsHotels.textContent = appState.hotels.length;
  if (statsAssets) statsAssets.textContent = appState.assets.length;
  if (statsReqs) statsReqs.textContent = appState.requests.filter(r => r.status === 'open').length;

  if (!listEl) return;
  listEl.innerHTML = appState.hotels.map(h => {
    const count = appState.assets.filter(a => a.hotelId === h.id).length;
    return `
      <div class="list-item">
        <div>
          <strong>🏨 ${escapeHtml(h.name)}</strong>
          <div style="font-size:0.8rem;color:var(--text-muted);">الكود: ${escapeHtml(h.code)} | المعدات: ${count}</div>
        </div>
        <button class="btn btn-red btn-sm" onclick="adminDeleteHotel('${escapeHtml(h.id)}')">حذف</button>
      </div>
    `;
  }).join('');
}

async function adminAddHotel() {
  const name = (document.getElementById('new-hotel-name')?.value || '').trim();
  const code = (document.getElementById('new-hotel-code')?.value || '').trim().toUpperCase();
  const pin = (document.getElementById('new-hotel-pin')?.value || '').trim();
  if (!name || !code || !pin) return showToast('يرجى تعبئة جميع الحقول', true);

  const id = code;
  if (appState.hotels.some(h => h.id === id)) return showToast('هذا الكود موجود مسبقاً', true);

  const hashedPin = await hashSecretAsync(pin);
  const hotel = { id, code, name, pin: hashedPin, createdAt: new Date().toISOString() };
  appState.hotels.push(hotel);

  // Auto-initialize 21 commercial machines
  const newAssets = createStandard21AssetsForHotel(id);
  appState.assets.push(...newAssets);

  saveLocalState(appState);
  await syncHotelToCloud(hotel);
  newAssets.forEach(a => syncAssetToCloud(id, a));

  document.getElementById('new-hotel-name').value = '';
  document.getElementById('new-hotel-code').value = '';
  document.getElementById('new-hotel-pin').value = '';
  showToast('تمت إضافة الفندق مع 21 معدة تلقائياً');
  renderAdminDashboard();
}

function adminDeleteHotel(hotelId) {
  appState.hotels = appState.hotels.filter(h => h.id !== hotelId);
  appState.assets = appState.assets.filter(a => a.hotelId !== hotelId);
  saveLocalState(appState);
  showToast('تم حذف الفندق ومعداته');
  renderAdminDashboard();
}

window.addEventListener('DOMContentLoaded', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  initScalableFirestore();
  restoreSession();
  applyTranslations();

  // Direct QR deep-link support
  const params = new URLSearchParams(window.location.search);
  const qrAssetId = params.get('asset');
  const qrHotelId = params.get('hotel');
  if (qrHotelId && qrAssetId && !document.getElementById('admin-hotels-list')) {
    const h = appState.hotels.find(x => x.id === qrHotelId);
    if (h) {
      currentSession = { role: 'guest', hotelId: h.id, hotelName: h.name, hotelCode: h.code };
      activeAssetId = qrAssetId;
    }
  }

  renderActiveView();
});
