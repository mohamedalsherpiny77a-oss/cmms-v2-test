const CMMS_LANG_KEY = 'MULTI_HOTEL_CMMS_LANG';
const CMMS_I18N = {
  ar: { dir: 'rtl', loginTitle: 'تسجيل الدخول', hotelCode: 'كود الفندق', pin: 'الرقم السري (4 أرقام)', qrScan: 'مسح الباركود (QR)', adminPortal: 'إدارة' },
  en: { dir: 'ltr', loginTitle: 'Sign In', hotelCode: 'Hotel Code', pin: 'Hotel PIN (4 digits)', qrScan: 'Scan QR Barcode', adminPortal: 'Admin' },
  ur: { dir: 'rtl', loginTitle: 'لاگ ان کریں', hotelCode: 'ہوٹل کوڈ', pin: 'ہوٹل پن (4 ہندسے)', qrScan: 'QR بارکوڈ اسکین', adminPortal: 'ایڈمن' }
};
function setCmmsLanguage(lang) {
  const cfg = CMMS_I18N[lang] || CMMS_I18N.ar;
  localStorage.setItem(CMMS_LANG_KEY, lang);
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', cfg.dir);
}
window.AlwateenI18N = {
  applyDirection() { setCmmsLanguage(localStorage.getItem(CMMS_LANG_KEY) || 'ar'); }
};
