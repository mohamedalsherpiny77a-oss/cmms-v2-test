/* Alwateen CMMS v2 - QR Guest Lock & Limited Maintenance Request Module */
(function () {
  const STORAGE_KEY = 'ALWATEEN_QR_LOCKED_ASSET';

  function parseQrPayloadFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const hotel = (params.get('hotel') || params.get('hotelId') || '').trim();
    const asset = (params.get('asset') || params.get('assetId') || params.get('eq') || '').trim();
    const code = (params.get('code') || '').trim();
    if (!hotel && !asset && !code) return null;
    return {
      hotelId: hotel || 'HTL-01',
      assetId: asset || code,
      code: code || asset,
      lockedAt: Date.now()
    };
  }

  function getLockedQrAsset() {
    const fromUrl = parseQrPayloadFromUrl();
    if (fromUrl) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fromUrl));
      return fromUrl;
    }
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setLockedQrAsset(payload) {
    if (!payload) {
      sessionStorage.removeItem(STORAGE_KEY);
      document.body.classList.remove('qr-guest-mode');
      return;
    }
    const normalized = {
      hotelId: payload.hotelId || 'HTL-01',
      assetId: payload.assetId || payload.code || '',
      code: payload.code || payload.assetId || '',
      name: payload.name || '',
      category: payload.category || '',
      brandModel: payload.brandModel || '',
      serialNo: payload.serialNo || '',
      specs: payload.specs || '',
      status: payload.status || 'operational',
      imageUrl: payload.imageUrl || ''
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    document.body.classList.add('qr-guest-mode');
    renderQrWelcomeCard(normalized);
  }

  function resolveAssetDetails(payload) {
    const state = window.APP_STATE || window.state || {};
    const assets = Array.isArray(state.assets) ? state.assets : [];
    const catalog = Array.isArray(window.DEFAULT_EQUIPMENT_CATALOG) ? window.DEFAULT_EQUIPMENT_CATALOG : [];
    const target = (payload.assetId || payload.code || '').toLowerCase();

    const foundAsset = assets.find(a =>
      String(a.id || '').toLowerCase() === target ||
      String(a.code || '').toLowerCase() === target ||
      String(a.templateId || '').toLowerCase() === target
    );
    const foundTpl = catalog.find(c =>
      String(c.id || '').toLowerCase() === target ||
      String(c.code || '').toLowerCase() === target
    );

    return Object.assign(
      {
        hotelId: 'HTL-01',
        assetId: payload.assetId || 'EQ-20',
        code: payload.code || payload.assetId || 'EQ-20',
        name: 'معدة محددة عبر الباركود',
        category: 'قسم التشغيل',
        brandModel: '-',
        serialNo: '-',
        specs: '-',
        status: 'operational',
        imageUrl: ''
      },
      foundTpl || {},
      foundAsset || {},
      payload
    );
  }

  function renderQrWelcomeCard(payload) {
    const info = resolveAssetDetails(payload);
    const host =
      document.getElementById('qrLockedAssetCard') ||
      document.querySelector('[data-qr-asset-card]');
    if (!host) return;

    const hotelInput = document.querySelector('#hotelCodeInput, #hotelCode, [data-hotel-code]');
    if (hotelInput && info.hotelId) {
      hotelInput.value = info.hotelId;
      hotelInput.readOnly = true;
    }

    const statusText = info.status === 'down' ? 'متوقفة' : info.status === 'maintenance' ? 'تحت الصيانة' : 'تعمل';
    const thumbHtml = info.imageUrl
      ? `<img class="qr-asset-thumb" src="${escapeAttr(info.imageUrl)}" alt="${escapeAttr(info.name)}" onerror="this.style.display='none'">`
      : `<div class="qr-asset-thumb qr-asset-thumb-placeholder">⚙️</div>`;

    host.style.display = 'block';
    host.innerHTML = `
      <div class="qr-locked-box">
        <div class="qr-locked-header">
          <span class="qr-locked-badge">📌 المعدة المحددة عبر مسح الباركود (QR) فقط</span>
          <button type="button" class="qr-clear-btn" onclick="window.AlwateenQrGuest.clearLock()">إلغاء تحديد المعدة</button>
        </div>
        <div class="qr-asset-row">
          <div class="qr-asset-meta">
            <div class="qr-asset-title">${escapeHtml(info.name)}</div>
            <div class="qr-asset-code">الكود: ${escapeHtml(info.code)}</div>
            <div class="qr-asset-sub">القسم: ${escapeHtml(info.category)} • الموديل: ${escapeHtml(info.brandModel)}</div>
            <div class="qr-asset-sub">الرقم التسلسلي (S/N): ${escapeHtml(info.serialNo)} • القدرة/الكهرباء: ${escapeHtml(info.specs)}</div>
            <span class="qr-status-pill ${escapeAttr(info.status)}">• ${statusText}</span>
          </div>
          ${thumbHtml}
        </div>
        <button type="button" class="qr-request-btn" onclick="window.AlwateenQrGuest.openRequestModal()">
          🚨 إرسال طلب صيانة لهذه المعدة فقط
        </button>
      </div>
    `;
  }

  function openRequestModal() {
    const payload = getLockedQrAsset();
    if (!payload) return;
    const info = resolveAssetDetails(payload);

    let modal = document.getElementById('qrGuestRequestModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'qrGuestRequestModal';
      modal.className = 'qr-modal-backdrop';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="qr-modal-card" dir="rtl">
        <div class="qr-modal-head">
          <h3>إرسال طلب صيانة — ${escapeHtml(info.code)}</h3>
          <button type="button" class="qr-modal-close" onclick="window.AlwateenQrGuest.closeRequestModal()">✕</button>
        </div>
        <p class="qr-modal-desc">${escapeHtml(info.name)} (${escapeHtml(info.hotelId)})</p>
        <form id="qrGuestRequestForm" onsubmit="return window.AlwateenQrGuest.submitRequest(event)">
          <label class="qr-label">اسم المبلّغ / القسم</label>
          <input type="text" id="qrReporterName" class="qr-input" required placeholder="مثال: شيف المطبخ الساخن">
          <label class="qr-label">وصف العطل</label>
          <textarea id="qrIssueDesc" class="qr-textarea" rows="4" required placeholder="اشرح المشكلة باختصار..."></textarea>
          <label class="qr-label">صورة للعطل (اختياري — يتم ضغطها تلقائياً)</label>
          <input type="file" id="qrIssuePhoto" class="qr-input" accept="image/*">
          <div class="qr-modal-actions">
            <button type="submit" class="qr-request-btn">إرسال البلاغ</button>
            <button type="button" class="qr-secondary-btn" onclick="window.AlwateenQrGuest.closeRequestModal()">إلغاء</button>
          </div>
        </form>
      </div>
    `;
    modal.style.display = 'flex';
  }

  function closeRequestModal() {
    const modal = document.getElementById('qrGuestRequestModal');
    if (modal) modal.style.display = 'none';
  }

  async function compressImageUnder150Kb(file) {
    if (!file) return '';
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let w = img.width;
          let h = img.height;
          const maxDim = 900;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          let quality = 0.75;
          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          while (dataUrl.length > 200000 && quality > 0.25) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }
          resolve(dataUrl);
        };
        img.onerror = () => resolve('');
        img.src = e.target.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  async function submitRequest(event) {
    event.preventDefault();
    const payload = getLockedQrAsset();
    if (!payload) return false;
    const info = resolveAssetDetails(payload);
    const reporter = document.getElementById('qrReporterName').value.trim();
    const description = document.getElementById('qrIssueDesc').value.trim();
    const fileInput = document.getElementById('qrIssuePhoto');
    const photoDataUrl = fileInput && fileInput.files[0]
      ? await compressImageUnder150Kb(fileInput.files[0])
      : '';

    const ticket = {
      id: 'QR-' + Date.now(),
      source: 'qr_guest',
      hotelId: info.hotelId,
      assetId: info.assetId,
      assetCode: info.code,
      assetName: info.name,
      reporterName: reporter,
      description,
      photoDataUrl,
      status: 'open',
      createdAt: new Date().toISOString()
    };

    if (typeof window.submitQrGuestMaintenanceRequest === 'function') {
      await window.submitQrGuestMaintenanceRequest(ticket);
    } else {
      const queue = JSON.parse(localStorage.getItem('ALWATEEN_PENDING_QR_TICKETS') || '[]');
      queue.push(ticket);
      localStorage.setItem('ALWATEEN_PENDING_QR_TICKETS', JSON.stringify(queue));
    }

    closeRequestModal();
    alert('تم إرسال طلب الصيانة لهذه المعدة بنجاح.');
    return false;
  }

  function clearLock() {
    setLockedQrAsset(null);
    const hotelInput = document.querySelector('#hotelCodeInput, #hotelCode, [data-hotel-code]');
    if (hotelInput) hotelInput.readOnly = false;
    const host = document.getElementById('qrLockedAssetCard') || document.querySelector('[data-qr-asset-card]');
    if (host) {
      host.style.display = 'none';
      host.innerHTML = '';
    }
  }

  function guardSystemAccess(isAuthenticated) {
    const locked = getLockedQrAsset();
    if (locked && !isAuthenticated) {
      document.body.classList.add('qr-guest-mode');
      renderQrWelcomeCard(locked);
      return false;
    }
    return true;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const locked = getLockedQrAsset();
    if (locked) {
      document.body.classList.add('qr-guest-mode');
      renderQrWelcomeCard(locked);
    }
  });

  window.AlwateenQrGuest = {
    getLockedQrAsset,
    setLockedQrAsset,
    clearLock,
    openRequestModal,
    closeRequestModal,
    submitRequest,
    guardSystemAccess
  };
})();
