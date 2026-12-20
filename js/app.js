(function () {
  let currentRole = "technician";
  const welcomeView = document.getElementById("welcomeView");
  const qrAssetView = document.getElementById("qrAssetView");
  const workspaceView = document.getElementById("workspaceView");
  const qrModal = document.getElementById("qrModal");

  // Init Firebase if configured
  if (window.AlwateenFirebase) {
    window.AlwateenFirebase.init();
  }

  // Safe footer builder (avoids raw innerHTML injection)
  function setSafeFooter(text, href) {
    const footer = document.getElementById("siteFooter");
    if (!footer) return;
    const base = text || "جميع الحقوق محفوظة لـ إدارة شركة الوتين للصيانة";
    const marker = "إدارة";
    const idx = base.indexOf(marker);
    footer.textContent = "";
    if (idx === -1) {
      footer.textContent = base;
      const link = document.createElement("a");
      link.href = href || "admin.html";
      link.className = "admin-footer-link";
      link.textContent = "إدارة";
      footer.append(" (", link, ")");
      return;
    }
    footer.append(base.slice(0, idx));
    const link = document.createElement("a");
    link.href = href || "admin.html";
    link.className = "admin-footer-link";
    link.title = "بوابة الإدارة";
    link.textContent = marker;
    footer.append(link, base.slice(idx + marker.length));
  }

  // Apply saved branding from Admin portal
  try {
    const rawBranding = localStorage.getItem("alwateen_branding");
    if (rawBranding) {
      const b = JSON.parse(rawBranding);
      if (b.ownerName) document.getElementById("welcomeCompanyName").textContent = b.ownerName;
      setSafeFooter(b.footerText, "admin.html");
    } else {
      setSafeFooter("جميع الحقوق محفوظة لـ إدارة شركة الوتين للصيانة", "admin.html");
    }
    const logoData = localStorage.getItem("alwateen_brand_logo");
    if (logoData && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(logoData)) {
      const badge = document.getElementById("welcomeLogoBadge");
      badge.textContent = "";
      const img = document.createElement("img");
      img.src = logoData;
      img.alt = "شعار الشركة";
      img.style.cssText = "width:100%;height:100%;object-fit:contain;border-radius:14px;";
      badge.appendChild(img);
    }
  } catch (_) {}

  const i18n = {
    ar: { dir: "rtl", roleTech: "الفني", roleEng: "المهندس", roleHotel: "إدارة الفندق", loginBtn: "تسجيل الدخول" },
    en: { dir: "ltr", roleTech: "Technician", roleEng: "Engineer", roleHotel: "Hotel Admin", loginBtn: "Sign In" },
    ur: { dir: "rtl", roleTech: "ٹیکنیشن", roleEng: "انجینئر", roleHotel: "ہوٹل انتظامیہ", loginBtn: "لاگ ان" }
  };

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".lang-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const lang = btn.dataset.lang;
      const dict = i18n[lang];
      document.documentElement.dir = dict.dir;
      document.documentElement.lang = lang;
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key]) el.textContent = dict[key];
      });
    });
  });

  document.querySelectorAll(".role-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".role-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentRole = btn.dataset.role;
    });
  });

  document.getElementById("togglePinBtn").addEventListener("click", () => {
    const input = document.getElementById("hotelPinInput");
    input.type = input.type === "password" ? "text" : "password";
  });

  function showQrAsset(assetCode) {
    const asset = (window.DEFAULT_CATALOG_21 || []).find((a) => a.code === assetCode) || {
      code: assetCode,
      name: "معدة فندقية",
      department: "المطبخ",
      model: "-",
      status: "تعمل",
      photo: ""
    };
    document.getElementById("qrAssetCode").textContent = asset.code;
    document.getElementById("qrAssetName").textContent = asset.name;
    document.getElementById("qrAssetDept").textContent = asset.department;
    document.getElementById("qrAssetModel").textContent = asset.model;
    document.getElementById("qrAssetStatus").textContent = asset.status;
    welcomeView.hidden = true;
    workspaceView.hidden = true;
    qrAssetView.hidden = false;
  }

  document.getElementById("qrBackToWelcomeBtn").addEventListener("click", () => {
    window.QRGuard.unlockToWelcome();
    qrAssetView.hidden = true;
    welcomeView.hidden = false;
  });

  document.getElementById("qrRequestForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const note = document.getElementById("qrIssueNote").value.trim();
    if (!note) return;
    const params = window.QRGuard.getParams();
    const code = document.getElementById("qrAssetCode").textContent.trim();
    const res = await window.AlwateenWorkflows.submitQrMaintenanceRequest({
      hotelId: params.hotel,
      assetCode: code,
      note
    });
    document.getElementById("qrRequestStatus").textContent = res.message;
    document.getElementById("qrIssueNote").value = "";
  });

  let qrStream = null;
  function stopCamera() {
    if (qrStream) {
      qrStream.getTracks().forEach((t) => t.stop());
      qrStream = null;
    }
  }

  document.getElementById("openQrScannerBtn").addEventListener("click", async () => {
    qrModal.hidden = false;
    const video = document.getElementById("qrVideo");
    const placeholder = document.getElementById("scannerPlaceholder");
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        video.srcObject = qrStream;
        placeholder.hidden = true;
      } catch (_) {
        placeholder.textContent = "تعذر فتح الكاميرا؛ يمكنك إدخال الكود يدوياً بالأسفل.";
      }
    }
  });

  document.getElementById("closeQrModalBtn").addEventListener("click", () => {
    stopCamera();
    qrModal.hidden = true;
  });

  document.getElementById("confirmManualQrBtn").addEventListener("click", () => {
    const val = document.getElementById("manualQrInput").value.trim();
    if (!val) return;
    let assetCode = val;
    if (val.includes("asset=")) {
      const m = val.match(/asset=([^&]+)/);
      if (m) assetCode = decodeURIComponent(m[1]);
    }
    stopCamera();
    qrModal.hidden = true;
    showQrAsset(assetCode);
  });

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const hotelCode = document.getElementById("hotelCodeInput").value.trim() || "HTL-01";
    const roleLabel = currentRole === "hotel" ? "إدارة الفندق" : (currentRole === "engineer" ? "المهندس" : "الفني");
    document.getElementById("wsTitle").textContent = `لوحة ${roleLabel}`;
    document.getElementById("wsSub").textContent = `الفندق: ${hotelCode}`;
    document.getElementById("hotelOnlyAddPart").hidden = currentRole !== "hotel";

    await window.AlwateenWorkflows.seedHotelCatalogIfNeeded(hotelCode, "دابل تري باي هيلتون مكه العزيزيه");

    const list = document.getElementById("assetList");
    const select = document.getElementById("woAssetSelect");
    const catalog = window.DEFAULT_CATALOG_21 || [];
    list.innerHTML = catalog.map((item) => `
      <div class="asset-item">
        <strong>${item.code}</strong> — <span>${item.name}</span>
        <div class="hint-text">${item.department} | ${item.status}</div>
      </div>
    `).join("");
    select.innerHTML = catalog.map((item) => `<option value="${item.code}">${item.code} - ${item.name}</option>`).join("");

    welcomeView.hidden = true;
    qrAssetView.hidden = true;
    workspaceView.hidden = false;
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    workspaceView.hidden = true;
    welcomeView.hidden = false;
  });

  document.getElementById("printHotelReportBtn").addEventListener("click", () => window.print());

  document.getElementById("completeWorkForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const hotelId = document.getElementById("hotelCodeInput").value.trim() || "HTL-01";
    const res = await window.AlwateenWorkflows.completeWorkOrder({
      hotelId,
      workOrderId: document.getElementById("woIdInput").value.trim(),
      assetCode: document.getElementById("woAssetSelect").value,
      summary: document.getElementById("woSummaryInput").value.trim(),
      partCode: document.getElementById("woPartCodeInput").value.trim(),
      qty: Number(document.getElementById("woPartQtyInput").value || 1),
      role: currentRole
    });
    document.getElementById("wsStatus").textContent = res.message;
  });

  document.getElementById("unlistedPartForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const hotelId = document.getElementById("hotelCodeInput").value.trim() || "HTL-01";
    const assetCode = document.getElementById("woAssetSelect").value;
    const res = await window.AlwateenWorkflows.requestUnlistedPart({
      hotelId,
      assetCode,
      name: document.getElementById("unlistedPartName").value.trim(),
      spec: document.getElementById("unlistedPartSpec").value.trim(),
      qty: Number(document.getElementById("unlistedPartQty").value || 1),
      role: currentRole
    });
    document.getElementById("wsStatus").textContent = res.message;
  });

  document.getElementById("addSparePartForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const hotelId = document.getElementById("hotelCodeInput").value.trim() || "HTL-01";
    const assetCode = document.getElementById("woAssetSelect").value;
    const res = await window.AlwateenWorkflows.addSparePart({
      hotelId,
      assetCode,
      code: document.getElementById("newPartCode").value.trim(),
      name: document.getElementById("newPartName").value.trim(),
      stock: Number(document.getElementById("newPartStock").value || 0)
    });
    document.getElementById("wsStatus").textContent = res.message;
  });

  if (window.QRGuard.isLockedToAsset()) {
    showQrAsset(window.QRGuard.getParams().asset);
  }
})();
