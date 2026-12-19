/* Alwateen CMMS v2 - Central Admin Dashboard, Branding, Security & A4 Reports */
let activeAdminTab = 'hotels';
let tempAdminResetCode = null;

function switchAdminTab(tab) {
  activeAdminTab = tab;
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.admin-tab-pane').forEach(pane => {
    pane.classList.toggle('hidden', pane.id !== 'tab-' + tab);
  });
  if (tab === 'branding') loadBrandingTab();
  if (tab === 'security') loadSecurityTab();
  if (tab === 'cloud') loadCloudTab();
}

function getAllCategories() {
  const custom = appState.customCategories || [];
  return [...APP_CONFIG.defaultCategories, ...custom];
}

function ensureAdminSettings() {
  appState.settings = appState.settings || {
    companyName: APP_CONFIG.defaultCompanyName,
    companyLogo: '',
    applyCompanyToAll: true,
    footerText: 'جميع الحقوق محفوظة لإدارة شركة الوتين',
    baseUrl: APP_CONFIG.defaultBaseUrl,
    adminEmail: APP_CONFIG.superAdmin.email,
    adminPhone: '',
    adminPasswordHash: APP_CONFIG.superAdmin.passwordHash
  };
  return appState.settings;
}

function applyAdminHeaderBranding() {
  const s = ensureAdminSettings();
  const nameEl = document.getElementById('admin-top-company-name');
  if (nameEl) nameEl.textContent = s.companyName || APP_CONFIG.defaultCompanyName;
  const logoEl = document.getElementById('admin-top-logo');
  if (logoEl && s.companyLogo) {
    logoEl.innerHTML = `<img src="${sanitizeImageUrl(s.companyLogo)}" style="width:100%;height:100%;object-fit:contain;border-radius:8px;" alt="Logo">`;
  }
}

/* Override Super Admin Login to use stored hash & support password change */
async function handleAdminLogin() {
  const email = (document.getElementById('admin-email-input')?.value || '').trim().toLowerCase();
  const pass = (document.getElementById('admin-pass-input')?.value || '').trim();
  if (!email || !pass) return showToast('أدخل البريد الإلكتروني وكلمة المرور', true);

  const s = ensureAdminSettings();
  const expectedEmail = (s.adminEmail || APP_CONFIG.superAdmin.email).toLowerCase();
  const expectedHash = s.adminPasswordHash || APP_CONFIG.superAdmin.passwordHash;
  const ok = await verifySecretMatch(pass, expectedHash);
  if (email !== expectedEmail || !ok) {
    return showToast('بيانات دخول إدارة الشركة غير صحيحة', true);
  }

  sessionStorage.setItem(APP_CONFIG.adminSessionKey, JSON.stringify({
    email, role: 'super_admin', loginAt: new Date().toISOString()
  }));
  showToast('تم تسجيل دخول إدارة شركة الوتين');
  renderAdminPage();
}

function generateAdminResetCode() {
  const email = (document.getElementById('forgot-email-input')?.value || '').trim().toLowerCase();
  const s = ensureAdminSettings();
  if (!email || email !== (s.adminEmail || '').toLowerCase()) {
    return showToast('البريد الإلكتروني غير مطابق لبريد الإدارة المسجل', true);
  }
  tempAdminResetCode = String(Math.floor(100000 + Math.random() * 900000));
  document.getElementById('forgot-code-input').value = tempAdminResetCode;
  showToast(`تم توليد رمز الاستعادة المؤقت: ${tempAdminResetCode}`);
}

async function confirmAdminPasswordReset() {
  const code = (document.getElementById('forgot-code-input')?.value || '').trim();
  const newPass = (document.getElementById('forgot-new-pass-input')?.value || '').trim();
  if (!tempAdminResetCode || code !== tempAdminResetCode) {
    return showToast('رمز الاستعادة غير صحيح', true);
  }
  if (newPass.length < 4) {
    return showToast('كلمة المرور الجديدة يجب أن تكون 4 أحرف على الأقل', true);
  }
  const s = ensureAdminSettings();
  s.adminPasswordHash = await hashSecretAsync(newPass);
  tempAdminResetCode = null;
  saveLocalState(appState);
  closeModal('modal-forgot-admin-pw');
  showToast('تم إعادة تعيين كلمة المرور بنجاح، يمكنك الدخول الآن');
}

function renderAdminDashboard() {
  applyAdminHeaderBranding();
  const s = ensureAdminSettings();
  const openReqs = appState.requests.filter(r => r.status === 'open');
  const issuesCount = appState.assets.filter(a => a.status !== 'operational').length;

  document.getElementById('stat-hotels-count').textContent = appState.hotels.length;
  document.getElementById('stat-assets-count').textContent = appState.assets.length;
  document.getElementById('stat-issues-count').textContent = issuesCount;
  document.getElementById('stat-reqs-count').textContent = openReqs.length;

  const badge = document.getElementById('bell-badge');
  const listEl = document.getElementById('bell-dropdown-list');
  if (badge && listEl) {
    badge.textContent = openReqs.length;
    badge.classList.toggle('hidden', openReqs.length === 0);
    listEl.innerHTML = openReqs.length ? openReqs.map(r => `
      <div class="list-item">
        <div><strong>${escapeHtml(r.hotelId)} — ${escapeHtml(r.assetName)}</strong><div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(r.note)}</div></div>
        <button class="btn btn-emerald btn-sm" onclick="closeFaultRequest('${escapeHtml(r.id)}')">إغلاق</button>
      </div>
    `).join('') : '<p style="font-size:0.82rem;color:var(--text-muted);text-align:center;">لا توجد بلاغات مفتوحة</p>';
  }

  const filterSelect = document.getElementById('admin-filter-hotel');
  if (filterSelect) {
    const prev = filterSelect.value || 'ALL';
    filterSelect.innerHTML = `<option value="ALL">جميع الفنادق (${appState.hotels.length})</option>` +
      appState.hotels.map(h => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)} (${escapeHtml(h.code)})</option>`).join('');
    filterSelect.value = prev;
  }

  const selectedHotelId = filterSelect ? filterSelect.value : 'ALL';
  const q = (document.getElementById('admin-search-asset')?.value || '').trim().toLowerCase();
  const container = document.getElementById('admin-hotels-container');
  if (!container) return;

  const hotelsToShow = selectedHotelId === 'ALL' ? appState.hotels : appState.hotels.filter(h => h.id === selectedHotelId);
  const cats = getAllCategories();

  container.innerHTML = hotelsToShow.map(h => {
    const hAssets = appState.assets.filter(a => a.hotelId === h.id)
      .filter(a => !q || `${a.name} ${a.code} ${a.model}`.toLowerCase().includes(q));

    const deptBlocks = cats.map(cat => {
      const catAssets = hAssets.filter(a => inferAssetCategory(a) === cat.id);
      if (!catAssets.length && q) return '';
      const catLabel = (cat.label && cat.label.ar) || cat.id;
      const cards = catAssets.map(a => `
        <div class="eq-card">
          <div>
            <div class="eq-card-top">
              ${getStatusBadge(a.status)}
              <span class="eq-code">${escapeHtml(a.code)}</span>
            </div>
            <h4 style="font-size:0.98rem;margin:8px 0 4px;">${escapeHtml(a.name)}</h4>
            <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(a.dept || a.model || '')}</div>
          </div>
          <div class="eq-actions">
            <button class="btn btn-cyan btn-sm" style="flex:1;" onclick="openAssetReportA4('${escapeHtml(a.id)}')">فتح وتقرير المعدة</button>
            <button class="btn-delete-sq" title="حذف المعدة" onclick="adminDeleteAsset('${escapeHtml(a.id)}')">🗑</button>
          </div>
        </div>
      `).join('');

      return `
        <div class="dept-section-header">
          <div style="display:flex;align-items:center;gap:8px;font-weight:800;">
            <span>${cat.icon || '🛠️'} ${escapeHtml(catLabel)}</span>
            <span class="badge badge-operational" style="font-size:0.72rem;">${catAssets.length} معدة</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="openAddAssetModal('${escapeHtml(h.id)}','${escapeHtml(cat.id)}')">+ معدة لهذا القسم</button>
          </div>
        </div>
        <div class="grid-3">${cards || '<p style="color:var(--text-muted);font-size:0.82rem;">لا توجد معدات في هذا القسم</p>'}</div>
      `;
    }).join('');

    return `
      <div class="hotel-block-card">
        <div class="hotel-block-header">
          <div>
            <h2 style="font-size:1.15rem;">🏨 ${escapeHtml(h.name)} <span class="badge badge-operational" style="margin-right:6px;">رقم الفندق: ${escapeHtml(h.code)}</span></h2>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(h.city || 'مكة المكرمة')} • عدد المعدات المعروضة: ${hAssets.length}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-amber btn-sm" onclick="exportHotelArchiveExcel('${escapeHtml(h.id)}')">📥 أرشفة وتصدير Excel للسنة</button>
            <button class="btn btn-outline btn-sm" onclick="openGeneralReportA4('${escapeHtml(h.id)}')">📋 تقرير الفندق</button>
            <button class="btn btn-emerald btn-sm" onclick="openModal('modal-manage-depts')">+ إضافة قسم</button>
            <button class="btn btn-red btn-sm" onclick="adminDeleteHotel('${escapeHtml(h.id)}')">حذف الفندق</button>
          </div>
        </div>
        ${deptBlocks}
      </div>
    `;
  }).join('');
}

function openAddAssetModal(hotelId, category) {
  document.getElementById('add-asset-hotel-id').value = hotelId;
  document.getElementById('add-asset-category').value = category;
  document.getElementById('add-asset-name').value = '';
  document.getElementById('add-asset-code').value = 'EQ-' + String(appState.assets.length + 1).padStart(2, '0');
  openModal('modal-add-asset');
}

function submitAddAsset() {
  const hotelId = document.getElementById('add-asset-hotel-id').value;
  const category = document.getElementById('add-asset-category').value;
  const name = (document.getElementById('add-asset-name').value || '').trim();
  const code = (document.getElementById('add-asset-code').value || '').trim();
  const model = (document.getElementById('add-asset-model').value || '').trim();
  const dept = (document.getElementById('add-asset-dept').value || '').trim();
  const serial = (document.getElementById('add-asset-serial').value || '').trim();
  if (!name || !code) return showToast('أدخل اسم وكود المعدة', true);

  const asset = {
    id: `${hotelId}-${code}-${Date.now()}`,
    hotelId, code, name, model, dept, serial,
    category, status: 'operational', parts: [], logs: []
  };
  appState.assets.push(asset);
  saveLocalState(appState);
  closeModal('modal-add-asset');
  showToast('تمت إضافة المعدة');
  renderAdminDashboard();
}

function adminDeleteAsset(assetId) {
  appState.assets = appState.assets.filter(a => a.id !== assetId);
  saveLocalState(appState);
  showToast('تم حذف المعدة');
  renderAdminDashboard();
}

function addCustomDepartment() {
  const name = (document.getElementById('new-dept-name').value || '').trim();
  const icon = (document.getElementById('new-dept-icon').value || '🛠️').trim();
  if (!name) return showToast('أدخل اسم القسم', true);
  appState.customCategories = appState.customCategories || [];
  appState.customCategories.push({ id: name, icon, label: { ar: name, en: name, ur: name } });
  saveLocalState(appState);
  closeModal('modal-manage-depts');
  showToast('تمت إضافة القسم بنجاح');
  renderAdminDashboard();
}

/* ==================== BRANDING TAB ==================== */
function loadBrandingTab() {
  const s = ensureAdminSettings();
  document.getElementById('brand-company-name').value = s.companyName || '';
  document.getElementById('brand-company-logo-url').value = s.companyLogo || '';
  document.getElementById('brand-apply-all').checked = s.applyCompanyToAll !== false;
  document.getElementById('brand-footer-text').value = s.footerText || '';
  const prev = document.getElementById('brand-company-logo-preview');
  if (prev) prev.innerHTML = s.companyLogo ? `<img src="${sanitizeImageUrl(s.companyLogo)}">` : 'معاينة';

  const sel = document.getElementById('brand-hotel-select');
  if (sel) {
    sel.innerHTML = appState.hotels.map(h => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('');
    loadHotelBrandingForm();
  }
}

function loadHotelBrandingForm() {
  const hid = document.getElementById('brand-hotel-select')?.value;
  const h = appState.hotels.find(x => x.id === hid);
  if (!h) return;
  document.getElementById('brand-hotel-name').value = h.name || '';
  document.getElementById('brand-hotel-city').value = h.city || 'مكة المكرمة';
  document.getElementById('brand-hotel-logo-url').value = h.logo || '';
  document.getElementById('brand-hotel-report-footer').value = h.reportFooter || 'معتمد من قسم الصيانة الهندسية';
}

function handleLogoUpload(ev, target) {
  const file = ev.target.files?.[0];
  if (!file) return;
  if (file.size > 150 * 1024) return showToast('حجم الصورة يجب ألا يتجاوز 150KB', true);
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    if (target === 'company') {
      document.getElementById('brand-company-logo-url').value = dataUrl;
      document.getElementById('brand-company-logo-preview').innerHTML = `<img src="${dataUrl}">`;
    } else {
      document.getElementById('brand-hotel-logo-url').value = dataUrl;
    }
  };
  reader.readAsDataURL(file);
}

function saveCompanyBranding() {
  const s = ensureAdminSettings();
  s.companyName = document.getElementById('brand-company-name').value.trim() || APP_CONFIG.defaultCompanyName;
  s.companyLogo = document.getElementById('brand-company-logo-url').value.trim();
  s.applyCompanyToAll = document.getElementById('brand-apply-all').checked;
  s.footerText = document.getElementById('brand-footer-text').value.trim();
  saveLocalState(appState);
  applyAdminHeaderBranding();
  showToast('تم حفظ هوية الشركة');
}

function saveHotelBranding() {
  const hid = document.getElementById('brand-hotel-select')?.value;
  const h = appState.hotels.find(x => x.id === hid);
  if (!h) return;
  h.name = document.getElementById('brand-hotel-name').value.trim() || h.name;
  h.city = document.getElementById('brand-hotel-city').value.trim();
  h.logo = document.getElementById('brand-hotel-logo-url').value.trim();
  h.reportFooter = document.getElementById('brand-hotel-report-footer').value.trim();
  saveLocalState(appState);
  showToast('تم حفظ بيانات الفندق');
  renderAdminDashboard();
}

/* ==================== SECURITY TAB ==================== */
function loadSecurityTab() {
  const s = ensureAdminSettings();
  document.getElementById('sec-admin-email').value = s.adminEmail || APP_CONFIG.superAdmin.email;
  document.getElementById('sec-admin-phone').value = s.adminPhone || '';
  document.getElementById('sec-admin-new-pass').value = '';

  const sel = document.getElementById('sec-hotel-select');
  if (sel) {
    sel.innerHTML = appState.hotels.map(h => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('');
    loadHotelPinsForm();
  }
}

function loadHotelPinsForm() {
  const hid = document.getElementById('sec-hotel-select')?.value;
  const h = appState.hotels.find(x => x.id === hid);
  if (!h) return;
  document.getElementById('sec-hotel-code').value = h.code || '';
  document.getElementById('sec-pin-tech').value = '';
  document.getElementById('sec-pin-engineer').value = '';
  document.getElementById('sec-pin-hotel').value = '';
}

async function saveAdminCredentials() {
  const s = ensureAdminSettings();
  const email = document.getElementById('sec-admin-email').value.trim().toLowerCase();
  const phone = document.getElementById('sec-admin-phone').value.trim();
  const newPass = document.getElementById('sec-admin-new-pass').value.trim();
  if (!email) return showToast('أدخل البريد الإلكتروني للإدارة', true);
  s.adminEmail = email;
  s.adminPhone = phone;
  if (newPass) {
    if (newPass.length < 4) return showToast('كلمة المرور قصيرة جداً', true);
    s.adminPasswordHash = await hashSecretAsync(newPass);
  }
  saveLocalState(appState);
  document.getElementById('sec-admin-new-pass').value = '';
  showToast('تم تحديث بيانات دخول الإدارة بنجاح');
}

async function saveHotelPins() {
  const hid = document.getElementById('sec-hotel-select')?.value;
  const h = appState.hotels.find(x => x.id === hid);
  if (!h) return;
  const code = document.getElementById('sec-hotel-code').value.trim().toUpperCase();
  const pTech = document.getElementById('sec-pin-tech').value.trim();
  const pEng = document.getElementById('sec-pin-engineer').value.trim();
  const pHotel = document.getElementById('sec-pin-hotel').value.trim();
  if (code) h.code = code;
  h.rolePins = h.rolePins || {};
  if (pTech) h.rolePins.tech = await hashSecretAsync(pTech);
  if (pEng) h.rolePins.engineer = await hashSecretAsync(pEng);
  if (pHotel) {
    const hashed = await hashSecretAsync(pHotel);
    h.rolePins.hotel = hashed;
    h.pin = hashed;
  }
  saveLocalState(appState);
  loadHotelPinsForm();
  showToast('تم حفظ رقم الفندق والأرقام السرية');
}

/* ==================== CLOUD TAB ==================== */
function loadCloudTab() {
  const s = ensureAdminSettings();
  document.getElementById('cloud-base-url').value = s.baseUrl || APP_CONFIG.defaultBaseUrl;
  document.getElementById('cloud-firebase-json').value = JSON.stringify(APP_CONFIG.defaultFirebaseConfig, null, 2);
}

function saveBaseUrl() {
  const s = ensureAdminSettings();
  s.baseUrl = document.getElementById('cloud-base-url').value.trim();
  saveLocalState(appState);
  showToast('تم حفظ الرابط الأساسي للموقع');
}

function copyDirectAdminUrl() {
  const base = (document.getElementById('cloud-base-url').value.trim() || APP_CONFIG.defaultBaseUrl).replace(/\/$/, '');
  const url = `${base}/admin.html`;
  navigator.clipboard?.writeText(url).then(() => showToast('تم نسخ رابط الإدارة المباشر')).catch(() => prompt('انسخ الرابط:', url));
}

async function unlockCloudConfig() {
  const pass = prompt('أدخل كلمة مرور إدارة الشركة لفك القفل:');
  if (!pass) return;
  const s = ensureAdminSettings();
  const ok = await verifySecretMatch(pass, s.adminPasswordHash || APP_CONFIG.superAdmin.passwordHash);
  if (!ok) return showToast('كلمة المرور غير صحيحة', true);
  document.getElementById('cloud-firebase-json').disabled = false;
  document.getElementById('btn-save-cloud').classList.remove('hidden');
  document.getElementById('btn-unlock-cloud').classList.add('hidden');
  showToast('تم فك قفل التعديل');
}

function saveCloudConfig() {
  try {
    const parsed = JSON.parse(document.getElementById('cloud-firebase-json').value);
    appState.settings.firebaseConfigOverride = parsed;
    saveLocalState(appState);
    showToast('تم حفظ إعدادات Firebase (سيتم تفعيل الربط النهائي لاحقاً)');
  } catch (e) {
    showToast('صيغة JSON غير صحيحة', true);
  }
}

/* ==================== OFFICIAL A4 REPORTS ==================== */
function openGeneralHotelReportFromAdmin() {
  const hid = document.getElementById('admin-filter-hotel')?.value;
  const target = (hid && hid !== 'ALL') ? hid : (appState.hotels[0]?.id);
  if (!target) return showToast('لا يوجد فنادق لعرض تقريرها', true);
  openGeneralReportA4(target);
}

function openGeneralReportA4(hotelId) {
  const hotel = appState.hotels.find(h => h.id === hotelId);
  if (!hotel) return;
  const s = ensureAdminSettings();
  const assets = appState.assets.filter(a => a.hotelId === hotelId);
  const opCount = assets.filter(a => a.status === 'operational').length;
  const maintCount = assets.filter(a => a.status === 'maintenance').length;
  const brokenCount = assets.filter(a => a.status === 'broken').length;
  const openReqs = appState.requests.filter(r => r.hotelId === hotelId && r.status === 'open').length;
  const refNo = `SUM-${hotel.code}-${new Date().toISOString().slice(0,10).replace(/-/g,'')}`;

  const rows = assets.map((a, i) => {
    const stText = a.status === 'broken' ? 'متوقفة' : a.status === 'maintenance' ? 'تحت الصيانة' : 'تعمل';
    const lastLog = (a.logs && a.logs.length) ? a.logs[a.logs.length - 1].date : 'لا يوجد سجل بعد';
    return `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${escapeHtml(a.code)}</strong></td>
        <td><div>${escapeHtml(a.name)}</div><div style="font-size:0.74rem;color:#64748b;">${escapeHtml(a.model || '')}</div></td>
        <td>${escapeHtml(a.dept || inferAssetCategory(a))}</td>
        <td><strong>${stText}</strong></td>
        <td>${escapeHtml(lastLog)}</td>
      </tr>
    `;
  }).join('');

  const modal = document.getElementById('a4-report-modal');
  modal.innerHTML = `
    <div class="a4-toolbar no-print">
      <div><strong>📄 معاينة التقرير الرسمي (A4)</strong><div style="font-size:0.76rem;color:#94a3b8;">جاهز للطباعة الورقية أو الحفظ كملف PDF من المتصفح</div></div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-emerald btn-sm" onclick="window.print()">🖨 طباعة فعلية / حفظ PDF</button>
        <button class="btn btn-outline btn-sm" onclick="closeA4Modal()">إغلاق</button>
      </div>
    </div>
    <div class="a4-paper">
      <div class="a4-header">
        <div class="a4-brand-side">
          ${s.companyLogo ? `<img src="${sanitizeImageUrl(s.companyLogo)}" alt="Logo">` : ''}
          <div><div style="font-size:1.15rem;font-weight:900;">${escapeHtml(s.companyName)}</div><div style="font-size:0.78rem;color:#475569;">تقرير ملخص الحالة العامة لمعدات الفندق</div></div>
        </div>
        <div class="a4-hotel-side">
          <div style="font-size:1.05rem;font-weight:800;">${escapeHtml(hotel.name)}</div>
          <div style="color:#475569;font-size:0.8rem;">${escapeHtml(hotel.city || 'مكة المكرمة')}</div>
        </div>
      </div>
      <div class="a4-report-title">
        <h2>التقرير المختصر للحالة العامة لمعدات المطابخ والمغاسل</h2>
        <div class="ref-line">رقم المرجع: ${refNo} | تاريخ الإصدار: ${new Date().toLocaleDateString('ar-SA')}</div>
      </div>
      <div class="a4-stats-row">
        <div class="a4-stat-box"><div class="num">${assets.length}</div><div class="lbl">إجمالي المعدات</div></div>
        <div class="a4-stat-box"><div class="num">${opCount}</div><div class="lbl">تعمل بكفاءة</div></div>
        <div class="a4-stat-box"><div class="num">${maintCount}</div><div class="lbl">تحت الصيانة</div></div>
        <div class="a4-stat-box"><div class="num">${brokenCount}</div><div class="lbl">متوقفة</div></div>
        <div class="a4-stat-box"><div class="num">${openReqs}</div><div class="lbl">الطلبات المعلقة</div></div>
      </div>
      <div class="a4-section-heading">بيان تفصيلي بمعدات الفندق وحالتها الفنية:</div>
      <table class="a4-table">
        <thead><tr><th>#</th><th>الكود</th><th>اسم المعدة والموديل</th><th>القسم / الموقع</th><th>الحالة الفنية</th><th>آخر صيانة مسجلة</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="a4-footer">
        <span>${escapeHtml(hotel.reportFooter || 'معتمد من قسم الصيانة الهندسية')}</span>
        <span>${escapeHtml(s.footerText || 'جميع الحقوق محفوظة لإدارة شركة الوتين')}</span>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

function openAssetReportA4(assetId) {
  const a = appState.assets.find(x => x.id === assetId);
  if (!a) return;
  const hotel = appState.hotels.find(h => h.id === a.hotelId) || {};
  const s = ensureAdminSettings();
  const stText = a.status === 'broken' ? 'متوقفة' : a.status === 'maintenance' ? 'تحت الصيانة' : 'تعمل';
  const refNo = `RPT-${hotel.code || 'HTL'}-${a.code}-${new Date().toISOString().slice(0,10).replace(/-/g,'')}`;

  const partsRows = (a.parts || []).length ? a.parts.map(p => `
    <tr><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.partNumber || '-')}</td><td>${escapeHtml(p.specs || '-')}</td><td>${p.stock ?? 0}</td></tr>
  `).join('') : '<tr><td colspan="4" style="text-align:center;color:#64748b;">لا توجد قطع غيار مسجلة</td></tr>';

  const logsRows = (a.logs || []).length ? a.logs.slice().reverse().map(l => `
    <tr><td>${escapeHtml(l.date)}</td><td>صيانة / متابعة</td><td>${escapeHtml(l.by || 'فني')}</td><td>${escapeHtml(l.note)}</td></tr>
  `).join('') : '<tr><td colspan="4" style="text-align:center;color:#64748b;">لا توجد سجلات صيانة مسجلة</td></tr>';

  const modal = document.getElementById('a4-report-modal');
  modal.innerHTML = `
    <div class="a4-toolbar no-print">
      <div><strong>📄 معاينة التقرير الرسمي (A4)</strong><div style="font-size:0.76rem;color:#94a3b8;">جاهز للطباعة الورقية أو الحفظ كملف PDF من المتصفح</div></div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-emerald btn-sm" onclick="window.print()">🖨 طباعة فعلية / حفظ PDF</button>
        <button class="btn btn-outline btn-sm" onclick="closeA4Modal()">إغلاق</button>
      </div>
    </div>
    <div class="a4-paper">
      <div class="a4-header">
        <div class="a4-brand-side">
          ${s.companyLogo ? `<img src="${sanitizeImageUrl(s.companyLogo)}" alt="Logo">` : ''}
          <div><div style="font-size:1.15rem;font-weight:900;">${escapeHtml(s.companyName)}</div><div style="font-size:0.78rem;color:#475569;">إدارة الصيانة الهندسية ومعدات المطابخ التجارية</div></div>
        </div>
        <div class="a4-hotel-side">
          <div style="font-size:1.05rem;font-weight:800;">${escapeHtml(hotel.name || '')}</div>
          <div style="color:#475569;font-size:0.8rem;">${escapeHtml(hotel.city || 'مكة المكرمة')}</div>
        </div>
      </div>
      <div class="a4-report-title">
        <h2>تقرير الحالة الفنية وآخر صيانة للمعدة</h2>
        <div class="ref-line">رقم المرجع: ${refNo} | تاريخ الإصدار: ${new Date().toLocaleString('ar-SA')}</div>
      </div>
      <table class="a4-table">
        <tbody>
          <tr><th>اسم المعدة</th><td>${escapeHtml(a.name)}</td><th>كود المعدة</th><td><strong>${escapeHtml(a.code)}</strong></td></tr>
          <tr><th>الموديل</th><td>${escapeHtml(a.model || '-')}</td><th>الرقم التسلسلي</th><td>${escapeHtml(a.serial || '-')}</td></tr>
          <tr><th>القسم / الموقع</th><td>${escapeHtml(a.dept || inferAssetCategory(a))}</td><th>الحالة الفنية الحالية</th><td><strong>${stText}</strong></td></tr>
        </tbody>
      </table>
      <div class="a4-section-heading">1. قطع الغيار المعتمدة للمعدة:</div>
      <table class="a4-table">
        <thead><tr><th>اسم القطعة</th><th>رقم القطعة</th><th>المواصفات</th><th>الرصيد بالمخزن</th></tr></thead>
        <tbody>${partsRows}</tbody>
      </table>
      <div class="a4-section-heading">2. سجل الصيانة الفنية المنفذة:</div>
      <table class="a4-table">
        <thead><tr><th>التاريخ</th><th>نوع الصيانة</th><th>الفني المنفذ</th><th>تفاصيل الأعمال المنفذة</th></tr></thead>
        <tbody>${logsRows}</tbody>
      </table>
      <div class="a4-footer">
        <span>${escapeHtml(hotel.reportFooter || 'معتمد من قسم الصيانة الهندسية')}</span>
        <span>${escapeHtml(s.footerText || 'جميع الحقوق محفوظة لإدارة شركة الوتين')}</span>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeA4Modal() {
  document.getElementById('a4-report-modal').classList.add('hidden');
}

function exportHotelArchiveExcel(hotelId) {
  if (typeof XLSX === 'undefined') return showToast('مكتبة Excel غير محمّلة', true);
  const hotel = appState.hotels.find(h => h.id === hotelId);
  const year = document.getElementById('admin-archive-year')?.value || '2026';
  const rows = appState.assets.filter(a => a.hotelId === hotelId).map(a => ({
    السنة: year, الفندق: hotel?.name || hotelId, الكود: a.code, المعدة: a.name,
    القسم: inferAssetCategory(a), الموقع: a.dept || '', الموديل: a.model || '', الحالة: a.status,
    عدد_القطع: (a.parts || []).length
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `أرشيف_${year}`);
  XLSX.writeFile(wb, `${hotel?.code || hotelId}_archive_${year}.xlsx`);
  showToast('تم تصدير ملف الأرشفة Excel');
}
