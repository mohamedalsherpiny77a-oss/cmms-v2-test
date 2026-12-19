/**
 * AlWateen Maintenance Company - CMMS v2 (cmms-v2-test)
 * File: i18n.js
 * Trilingual support: Arabic (ar), English (en), Urdu (ur)
 */
const DICT = {
  ar: {
    brand: "شركة الوتين للصيانة",
    subtitle: "نظام إدارة الصيانة الفندقية الذكي (CMMS v2 - Test)",
    selectRole: "اختر بوابة الدخول",
    adminRole: "الإدارة العليا",
    techRole: "بوابة الفني / المهندس / الفندق",
    qrRole: "مسح QR للمعدة",
    printRole: "طباعة التقارير",
    equipmentCatalog: "كتالوج المعدات",
    spareParts: "قطع الغيار",
    hotel: "الفندق",
    department: "القسم",
    searchPlaceholder: "ابحث باسم المعدة أو الكود (مثال: MX-01)...",
    submitTicket: "رفع بلاغ صيانة",
    save: "حفظ",
    delete: "حذف",
    cancel: "إلغاء",
    backHome: "الرئيسية",
    addHotel: "إضافة فندق جديد",
    passcodePrompt: "أدخل رمز مرور الإدارة لتأكيد حذف الفندق:",
    wrongPasscode: "رمز المرور غير صحيح",
    compressedOk: "تم ضغط الصورة بنجاح أقل من 150 KB",
    noNotifications: "لا توجد إشعارات جديدة"
  },
  en: {
    brand: "AlWateen Maintenance",
    subtitle: "Smart Hotel CMMS (v2 - Test)",
    selectRole: "Select Access Portal",
    adminRole: "Upper Management",
    techRole: "Technician / Engineer / Hotel",
    qrRole: "Equipment QR Scan",
    printRole: "Print Reports",
    equipmentCatalog: "Equipment Catalog",
    spareParts: "Spare Parts",
    hotel: "Hotel",
    department: "Department",
    searchPlaceholder: "Search by equipment name or code (e.g. MX-01)...",
    submitTicket: "Submit Maintenance Ticket",
    save: "Save",
    delete: "Delete",
    cancel: "Cancel",
    backHome: "Home",
    addHotel: "Add New Hotel",
    passcodePrompt: "Enter management passcode to confirm hotel deletion:",
    wrongPasscode: "Invalid passcode",
    compressedOk: "Image compressed successfully under 150 KB",
    noNotifications: "No new notifications"
  },
  ur: {
    brand: "الوتین مینٹیننس کمپنی",
    subtitle: "ہوٹل مینٹیننس مینجمنٹ سسٹم (CMMS v2 - Test)",
    selectRole: "رسائی پورٹل منتخب کریں",
    adminRole: "اعلیٰ انتظامیہ",
    techRole: "ٹیکنیشن / انجینئر / ہوٹل",
    qrRole: "QR اسکین",
    printRole: "رپورٹ پرنٹ کریں",
    equipmentCatalog: "سامان کی کیٹلاگ",
    spareParts: "اسپیئر پارٹس",
    hotel: "ہوٹل",
    department: "شعبہ",
    searchPlaceholder: "نام یا کوڈ سے تلاش کریں (مثلاً MX-01)...",
    submitTicket: "مرمت کی شکایت درج کریں",
    save: "محفوظ کریں",
    delete: "حذف کریں",
    cancel: "منسوخ کریں",
    backHome: "ہوم",
    addHotel: "نیا ہوٹل شامل کریں",
    passcodePrompt: "ہوٹل حذف کرنے کے لیے انتظامی پاس کوڈ درج کریں:",
    wrongPasscode: "پاس کوڈ غلط ہے",
    compressedOk: "تصویر 150 KB سے کم کمپریس ہوگئی",
    noNotifications: "کوئی نیا نوٹیفکیشن نہیں"
  }
};

export function getLang() {
  return localStorage.getItem("alwateen_lang") || "ar";
}

export function setLang(lang) {
  if (!DICT[lang]) lang = "ar";
  localStorage.setItem("alwateen_lang", lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === "en") ? "ltr" : "rtl";
  applyTranslations();
}

export function t(key) {
  const lang = getLang();
  return (DICT[lang] && DICT[lang][key]) || DICT.ar[key] || key;
}

export function applyTranslations() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === "en") ? "ltr" : "rtl";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.placeholder = t(key);
  });
}

export function mountLangSwitcher(containerId = "langSwitcher") {
  const el = document.getElementById(containerId);
  if (!el) return;
  const current = getLang();
  el.innerHTML = `
    <select id="langSelect" style="width:auto;padding:6px 10px;">
      <option value="ar" ${current === "ar" ? "selected" : ""}>العربية</option>
      <option value="en" ${current === "en" ? "selected" : ""}>English</option>
      <option value="ur" ${current === "ur" ? "selected" : ""}>اردو</option>
    </select>
  `;
  el.querySelector("#langSelect").addEventListener("change", (e) => {
    setLang(e.target.value);
  });
}
