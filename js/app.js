(function () {
  let currentRole = "technician";
  let currentHotel = "HTL-01";
  let currentDeptId = null;
  let currentAssetCode = null;
  let deferredPrompt = null;

  const welcomeView = document.getElementById("welcomeView");
  const qrAssetView = document.getElementById("qrAssetView");
  const deptsView = document.getElementById("deptsView");
  const deptAssetsView = document.getElementById("deptAssetsView");
  const assetDetailView = document.getElementById("assetDetailView");
  const qrModal = document.getElementById("qrModal");
  const installModal = document.getElementById("installModal");

  if (window.AlwateenFirebase) window.AlwateenFirebase.init();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

  // PWA Install button always visible
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });
  document.getElementById("installPwaBtn").addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    } else {
      installModal.hidden = false;
    }
  });
  document.getElementById("closeInstallModalBtn").addEventListener("click", () => (installModal.hidden = true));

  // Notifications Bell
  function refreshNotifications() {
    const list = window.AlwateenWorkflows.getNotifications(currentHotel);
    const unread = list.filter((n) => !n.read).length;
    document.getElementById("notifBadge").textContent = unread;
    const panel = document.getElementById("notifPanel");
    panel.innerHTML = list.length
      ? list.map((n) => `<div class="notif-item"><div>${n.text}</div><small class="hint-text">${n.at}</small></div>`).join("")
      : '<div class="notif-item">لا توجد إشعارات حالياً</div>';
  }
  document.getElementById("notifBellBtn").addEventListener("click", () => {
    const p = document.getElementById("notifPanel");
    p.hidden = !p.hidden;
    if (!p.hidden) {
      window.AlwateenWorkflows.markNotificationsRead(currentHotel);
      refreshNotifications();
    }
  });
  refreshNotifications();

  // Global Search (works from any view)
  const searchInput = document.getElementById("globalSearchInput");
  const searchDrop = document.getElementById("globalSearchResults");
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { searchDrop.hidden = true; return; }
    const hits = window.AlwateenWorkflows.getAssets(currentHotel).filter((a) =>
      a.name.toLowerCase().includes(q) || a.code.toLowerCase().includes(q) || (a.model || "").toLowerCase().includes(q)
    );
    searchDrop.innerHTML = hits.length
      ? hits.map((a) => `<div class="search-item" data-code="${a.code}"><strong>${a.code}</strong> — ${a.name} <small class="hint-text">(${a.department})</small></div>`).join("")
      : '<div class="search-item">لا توجد نتائج مطابقة</div>';
    searchDrop.hidden = false;
    searchDrop.querySelectorAll(".search-item[data-code]").forEach((el) => {
      el.addEventListener("click", () => {
        searchDrop.hidden = true;
        searchInput.value = "";
        openAssetDetail(el.dataset.code);
      });
    });
  });

  // Safe Footer
  function setSafeFooter(text) {
    const footer = document.getElementById("siteFooter");
    const base = text || "جميع الحقوق محفوظة لـ إدارة شركة الوتين للصيانة";
    const marker = "إدارة";
    const idx = base.indexOf(marker);
    footer.textContent = "";
    if (idx === -1) {
      footer.textContent = base;
      return;
    }
    footer.append(base.slice(0, idx));
    const link = document.createElement("a");
    link.href = "admin.html";
    link.className = "admin-footer-link";
    link.textContent = marker;
    footer.append(link, base.slice(idx + marker.length));
  }
  try {
    const raw = localStorage.getItem("alwateen_branding");
    if (raw) {
      const b = JSON.parse(raw);
      if (b.ownerName) document.getElementById("welcomeCompanyName").textContent = b.ownerName;
      setSafeFooter(b.footerText);
    }
  } catch (_) {}

  // Languages
  const i18n = {
    ar: { dir: "rtl", roleTech: "الفني", roleEng: "المهندس", roleHotel: "إدارة الفندق", loginBtn: "تسجيل الدخول" },
    en: { dir: "ltr", roleTech: "Technician", roleEng: "Engineer", roleHotel: "Hotel Admin", loginBtn: "Sign In" },
    ur: { dir: "rtl", roleTech: "ٹیکنیشن", roleEng: "انجینئر", roleHotel: "ہوٹل انتظامیہ", loginBtn: "لاگ ان" }
  };
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".lang-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const dict = i18n[btn.dataset.lang];
      document.documentElement.dir = dict.dir;
      document.documentElement.lang = btn.dataset.lang;
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n];
      });
    });
  });

  // Role Buttons
  document.querySelectorAll(".role-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".role-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentRole = btn.dataset.role;
    });
  });

  document.getElementById("togglePinBtn").addEventListener("click", () => {
    const inp = document.getElementById("hotelPinInput");
    inp.type = inp.type === "password" ? "text" : "password";
  });

  function hideAllViews() {
    welcomeView.hidden = true;
    qrAssetView.hidden = true;
    deptsView.hidden = true;
    deptAssetsView.hidden = true;
    assetDetailView.hidden = true;
  }

  function renderDepts() {
    const depts = window.AlwateenWorkflows.getDepartments();
    const assets = window.AlwateenWorkflows.getAssets(currentHotel);
    const grid = document.getElementById("deptCardsGrid");
    grid.innerHTML = depts.map((d) => {
      const count = assets.filter((a) => (a.categoryId || "kitchen") === d.id).length;
      return `
        <div class="dept-card" data-dept="${d.id}">
          <div class="dept-icon">${d.icon || "🔧"}</div>
          <strong>${d.name}</strong>
          <div class="hint-text" style="margin-top:6px;"><span class="badge badge-info">${count} معدة</span></div>
        </div>
      `;
    }).join("");
    grid.querySelectorAll(".dept-card").forEach((c) => {
      c.addEventListener("click", () => openDeptAssets(c.dataset.dept));
    });
  }

  function openDeptAssets(deptId) {
    currentDeptId = deptId;
    const dept = window.AlwateenWorkflows.getDepartments().find((d) => d.id === deptId);
    document.getElementById("selectedDeptTitle").textContent = dept ? dept.name : "المعدات";
    const list = window.AlwateenWorkflows.getAssets(currentHotel).filter((a) => (a.categoryId || "kitchen") === deptId);
    const grid = document.getElementById("deptAssetsGrid");
    grid.innerHTML = list.length
      ? list.map((a) => `
          <div class="asset-item">
            <div class="inline-row" style="justify-content:space-between;">
              <strong>${a.code}</strong>
              <span class="badge badge-success">${a.status}</span>
            </div>
            <div><strong>${a.name}</strong></div>
            <small class="hint-text">${a.department} — ${a.model}</small>
            <button type="button" class="btn btn-info btn-sm btn-block open-asset-btn" data-code="${a.code}">فتح المعدة</button>
          </div>
        `).join("")
      : '<div class="card">لا توجد معدات في هذا القسم حالياً.</div>';
    grid.querySelectorAll(".open-asset-btn").forEach((b) => {
      b.addEventListener("click", () => openAssetDetail(b.dataset.code));
    });
    hideAllViews();
    deptAssetsView.hidden = false;
  }

  function openAssetDetail(code) {
    const asset = window.AlwateenWorkflows.getAssets(currentHotel).find((a) => a.code === code);
    if (!asset) return;
    currentAssetCode = code;
    document.getElementById("detailAssetName").textContent = asset.name;
    document.getElementById("detailAssetMeta").textContent = `كود المعدة: ${asset.code} | الموديل: ${asset.model} | القسم: ${asset.department}`;
    document.getElementById("detailAssetStatusBadge").textContent = asset.status;
    document.getElementById("hotelOnlyAddPart").hidden = currentRole !== "hotel";

    const partsGrid = document.getElementById("detailPartsGrid");
    const parts = asset.parts || [];
    partsGrid.innerHTML = parts.length
      ? parts.map((p) => `<div class="part-card"><strong>${p.name}</strong><div class="hint-text">${p.code} — رصيد: ${p.stock}</div></div>`).join("")
      : '<div class="hint-text">لا توجد قطع غيار مسجلة لهذه المعدة بعد.</div>';

    const store = window.AlwateenWorkflows.loadStore();
    const reqs = store.requests.filter((r) => r.hotelId === currentHotel && r.assetCode === code);
    document.getElementById("assetRequestsList").innerHTML = reqs.map((r) => `<div class="notif-item">${r.note} — <small>${r.status}</small></div>`).join("");
    const logs = store.workOrders.filter((w) => w.hotelId === currentHotel && w.assetCode === code);
    document.getElementById("assetWorkLogList").innerHTML = logs.map((w) => `<div class="notif-item"><strong>${w.maintType}</strong> (${w.techName}): ${w.summary}</div>`).join("");
    const cmts = store.comments.filter((c) => c.hotelId === currentHotel && c.assetCode === code);
    document.getElementById("assetCommentsList").innerHTML = cmts.map((c) => `<div class="notif-item"><strong>${c.author}:</strong> ${c.text}</div>`).join("");

    hideAllViews();
    assetDetailView.hidden = false;
  }

  document.querySelectorAll(".tab-btn[data-dtab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn[data-dtab]").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".dtab-panel").forEach((p) => (p.hidden = true));
      btn.classList.add("active");
      document.getElementById(btn.dataset.dtab).hidden = false;
    });
  });

  document.querySelectorAll(".status-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      if (!currentAssetCode) return;
      const res = window.AlwateenWorkflows.updateAssetStatus(currentHotel, currentAssetCode, pill.dataset.status);
      document.getElementById("detailAssetStatusBadge").textContent = pill.dataset.status;
      document.getElementById("wsStatus").textContent = res.message;
      refreshNotifications();
    });
  });

  document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    currentHotel = document.getElementById("hotelCodeInput").value.trim() || "HTL-01";
    const roleLabel = currentRole === "hotel" ? "إدارة الفندق" : (currentRole === "engineer" ? "المهندس" : "فني الصيانة");
    document.getElementById("wsTitle").textContent = `أقسام المعدات — ${currentHotel}`;
    document.getElementById("wsSub").textContent = `الدور الحالي: ${roleLabel}`;
    renderDepts();
    hideAllViews();
    deptsView.hidden = false;
    refreshNotifications();
  });

  document.getElementById("backToDeptsBtn").addEventListener("click", () => {
    renderDepts();
    hideAllViews();
    deptsView.hidden = false;
  });
  document.getElementById("backToDeptAssetsBtn").addEventListener("click", () => {
    if (currentDeptId) openDeptAssets(currentDeptId);
    else { renderDepts(); hideAllViews(); deptsView.hidden = false; }
  });
  document.getElementById("logoutBtn").addEventListener("click", () => { hideAllViews(); welcomeView.hidden = false; });
  document.getElementById("printHotelReportBtn").addEventListener("click", () => window.print());

  document.getElementById("completeWorkForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const res = window.AlwateenWorkflows.completeWorkOrder({
      hotelId: currentHotel,
      workOrderId: document.getElementById("woIdInput").value.trim(),
      assetCode: currentAssetCode,
      techName: document.getElementById("woTechNameInput").value.trim(),
      maintType: document.getElementById("woMaintTypeInput").value,
      summary: document.getElementById("woSummaryInput").value.trim(),
      partCode: document.getElementById("woPartCodeInput").value.trim(),
      qty: Number(document.getElementById("woPartQtyInput").value || 1),
      role: currentRole
    });
    document.getElementById("wsStatus").textContent = res.message;
    openAssetDetail(currentAssetCode);
    refreshNotifications();
  });

  document.getElementById("commentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const res = window.AlwateenWorkflows.addComment({
      hotelId: currentHotel,
      assetCode: currentAssetCode,
      author: document.getElementById("commentAuthorInput").value.trim(),
      text: document.getElementById("commentTextInput").value.trim()
    });
    document.getElementById("wsStatus").textContent = res.message;
    document.getElementById("commentTextInput").value = "";
    openAssetDetail(currentAssetCode);
  });

  document.getElementById("unlistedPartForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const res = window.AlwateenWorkflows.requestUnlistedPart({
      hotelId: currentHotel,
      assetCode: currentAssetCode,
      name: document.getElementById("unlistedPartName").value.trim(),
      spec: document.getElementById("unlistedPartSpec").value.trim(),
      qty: Number(document.getElementById("unlistedPartQty").value || 1),
      role: currentRole
    });
    document.getElementById("wsStatus").textContent = res.message;
    refreshNotifications();
  });

  document.getElementById("addSparePartForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const res = window.AlwateenWorkflows.addSparePart({
      hotelId: currentHotel,
      assetCode: currentAssetCode,
      code: document.getElementById("newPartCode").value.trim(),
      name: document.getElementById("newPartName").value.trim(),
      stock: Number(document.getElementById("newPartStock").value || 0)
    });
    document.getElementById("wsStatus").textContent = res.message;
    openAssetDetail(currentAssetCode);
    refreshNotifications();
  });

  // QR Visitor View & Camera
  function showQrAsset(assetCode) {
    const a = window.AlwateenWorkflows.getAssets(currentHotel).find((x) => x.code === assetCode) || {
      code: assetCode, name: "معدة فندقية", department: "المطبخ", model: "-", status: "تعمل"
    };
    document.getElementById("qrAssetCode").textContent = a.code;
    document.getElementById("qrAssetName").textContent = a.name;
    document.getElementById("qrAssetDept").textContent = a.department;
    document.getElementById("qrAssetModel").textContent = a.model;
    document.getElementById("qrAssetStatus").textContent = a.status;
    hideAllViews();
    qrAssetView.hidden = false;
  }

  document.getElementById("qrBackToWelcomeBtn").addEventListener("click", () => {
    window.QRGuard.unlockToWelcome();
    hideAllViews();
    welcomeView.hidden = false;
  });

  document.getElementById("qrRequestForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const res = window.AlwateenWorkflows.submitQrMaintenanceRequest({
      hotelId: window.QRGuard.getParams().hotel,
      assetCode: document.getElementById("qrAssetCode").textContent.trim(),
      note: document.getElementById("qrIssueNote").value.trim()
    });
    document.getElementById("qrRequestStatus").textContent = res.message;
    document.getElementById("qrIssueNote").value = "";
    refreshNotifications();
  });

  let qrStream = null;
  function stopCamera() {
    if (qrStream) { qrStream.getTracks().forEach((t) => t.stop()); qrStream = null; }
  }
  document.getElementById("openQrScannerBtn").addEventListener("click", async () => {
    qrModal.hidden = false;
    const video = document.getElementById("qrVideo");
    const ph = document.getElementById("scannerPlaceholder");
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
        video.srcObject = qrStream;
        ph.hidden = true;
      } catch (err) {
        ph.hidden = false;
        ph.textContent = "تعذر فتح الكاميرا (تأكد من السماح للإذن أو استخدم الإدخال اليدوي بالأسفل).";
      }
    }
  });
  document.getElementById("closeQrModalBtn").addEventListener("click", () => { stopCamera(); qrModal.hidden = true; });
  document.getElementById("confirmManualQrBtn").addEventListener("click", () => {
    let code = document.getElementById("manualQrInput").value.trim();
    if (!code) return;
    if (code.includes("asset=")) {
      const m = code.match(/asset=([^&]+)/);
      if (m) code = decodeURIComponent(m[1]);
    }
    stopCamera();
    qrModal.hidden = true;
    showQrAsset(code);
  });

  if (window.QRGuard.isLockedToAsset()) {
    currentHotel = window.QRGuard.getParams().hotel;
    showQrAsset(window.QRGuard.getParams().asset);
  }
})();
