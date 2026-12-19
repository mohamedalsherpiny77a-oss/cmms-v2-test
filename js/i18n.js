/* Alwateen CMMS v2 - Trilingual Translations (AR / EN / UR) */
const I18N = {
  ar: {
    dir: 'rtl', langAttr: 'ar',
    companyName: 'شركة الوتين للصيانة',
    loginSub: 'نظام إدارة صيانة معدات المطابخ والمغاسل للفنادق',
    roleTech: '🔧 الفني', roleResp: '👷‍♂️ المهندس', roleHotelAdmin: '🏨 إدارة الفندق',
    hotelCode: 'كود الفندق:', hotelPin: 'الرقم السري (PIN):',
    loginBtn: 'تسجيل الدخول', qrScanBtn: '📷 مسح الباركود (QR) / بوابة المعدة',
    logout: 'خروج', backToSections: '⬅ العودة للأقسام',
    sectionsTitle: 'أقسام الفندق', assetsCount: 'معدة',
    searchPlaceholder: 'ابحث باسم المعدة أو الكود...',
    statusOp: '● تعمل', statusMaint: '● تحت الصيانة', statusBroken: '● متوقفة / عطل',
    partsTitle: 'قطع الغيار', logsTitle: 'سجل الصيانة',
    reportFault: 'بلاغ عطل / طلب صيانة', printReport: 'طباعة تقرير A4', exportExcel: 'تصدير Excel',
    footerPrefix: 'جميع الحقوق محفوظة ل', footerLinkText: 'إدارة', footerAfter: 'الوتين للصيانة'
  },
  en: {
    dir: 'ltr', langAttr: 'en',
    companyName: 'Alwateen Maintenance Co.',
    loginSub: 'Smart Maintenance System for Commercial Kitchen & Laundry Equipment',
    roleTech: '🔧 Technician', roleResp: '👷‍♂️ Engineer', roleHotelAdmin: '🏨 Hotel Admin',
    hotelCode: 'Hotel Code:', hotelPin: 'Hotel PIN:',
    loginBtn: 'Sign In', qrScanBtn: '📷 Scan Barcode (QR) / Equipment Portal',
    logout: 'Logout', backToSections: '⬅ Back to Sections',
    sectionsTitle: 'Hotel Sections', assetsCount: 'Assets',
    searchPlaceholder: 'Search by asset name or code...',
    statusOp: '● Operational', statusMaint: '● Under Maintenance', statusBroken: '● Out of Service',
    partsTitle: 'Spare Parts', logsTitle: 'Maintenance Logs',
    reportFault: 'Report Fault / Request', printReport: 'Print A4 Report', exportExcel: 'Export Excel',
    footerPrefix: 'All rights reserved to ', footerLinkText: 'Admin', footerAfter: ' Alwateen Maintenance'
  },
  ur: {
    dir: 'rtl', langAttr: 'ur',
    companyName: 'الوتین مینٹیننس کمپنی',
    loginSub: 'ہوٹلوں کے کچن اور لانڈری آلات کی مینٹیننس کا اسمارٹ نظام',
    roleTech: '🔧 ٹیکنیشن', roleResp: '👷‍♂️ انجینئر', roleHotelAdmin: '🏨 ہوٹل ایڈمن',
    hotelCode: 'ہوٹل کوڈ:', hotelPin: 'خفیہ پن (PIN):',
    loginBtn: 'لاگ ان کریں', qrScanBtn: '📷 بارکوڈ (QR) اسکین / آلات پورٹل',
    logout: 'لاگ آؤٹ', backToSections: '⬅ شعبوں پر واپس',
    sectionsTitle: 'ہوٹل کے شعبے', assetsCount: 'آلات',
    searchPlaceholder: 'نام یا کوڈ سے تلاش کریں...',
    statusOp: '● فعال', statusMaint: '● زیر مرمت', statusBroken: '● بند / خراب',
    partsTitle: 'اسپیئر پارٹس', logsTitle: 'مینٹیننس ریکارڈ',
    reportFault: 'خرابی کی رپورٹ / درخواست', printReport: 'A4 رپورٹ پرنٹ', exportExcel: 'ایکسل ایکسپورٹ',
    footerPrefix: 'جملہ حقوق محفوظ ہیں ', footerLinkText: 'Admin', footerAfter: ' الوتین مینٹیننس'
  }
};

let currentLang = localStorage.getItem(APP_CONFIG.langKey) || 'ar';
function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ar[key] || key; }

function applyTranslations() {
  const cfg = I18N[currentLang] || I18N.ar;
  document.documentElement.setAttribute('lang', cfg.langAttr);
  document.documentElement.setAttribute('dir', cfg.dir);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (cfg[k]) el.textContent = cfg[k];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const k = el.getAttribute('data-i18n-placeholder');
    if (cfg[k]) el.placeholder = cfg[k];
  });
  ['ar', 'en', 'ur'].forEach(code => {
    document.querySelectorAll(`.lang-btn[data-lang="${code}"]`).forEach(btn => {
      btn.classList.toggle('active', code === currentLang);
    });
  });
}

function setAppLanguage(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem(APP_CONFIG.langKey, lang);
  applyTranslations();
  if (typeof renderActiveView === 'function') renderActiveView();
}
