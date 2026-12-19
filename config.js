/* Alwateen CMMS v2 - Global Configuration */
const APP_CONFIG = {
  storageKey: 'ALWATEEN_CMMS_V2_STATE',
  sessionKey: 'ALWATEEN_CMMS_V2_SESSION',
  langKey: 'MULTI_HOTEL_CMMS_LANG',
  maxImageBytes: 150 * 1024,
  defaultCompanyName: 'شركة الوتين للصيانة',
  defaultBaseUrl: window.location.origin + window.location.pathname.replace(/\/[^/]*$/, ''),
  defaultFirebaseConfig: {
    apiKey: "AIzaSyCJwSELe8ml2eRH9kmRT3zox0Iny4eFsWo",
    authDomain: "maintenance-and-monitoring.firebaseapp.com",
    projectId: "maintenance-and-monitoring",
    storageBucket: "maintenance-and-monitoring.firebasestorage.app",
    messagingSenderId: "508607987056",
    appId: "1:508607987056:web:c8d3c581d519a1dff923b5",
    measurementId: "G-FB78E8254D"
  },
  defaultCategories: [
    { id: 'معدات المطبخ', icon: '🍳', label: { ar: 'معدات المطبخ', en: 'Kitchen Equipment', ur: 'کچن آلات' } },
    { id: 'التكييفات', icon: '❄️', label: { ar: 'التكييفات', en: 'HVAC / AC', ur: 'ایئر کنڈیشنگ' } },
    { id: 'المضخات', icon: '💧', label: { ar: 'المضخات', en: 'Pumps', ur: 'پمپ' } },
    { id: 'المغاسل', icon: '🧺', label: { ar: 'المغاسل', en: 'Laundry', ur: 'لانڈری' } },
    { id: 'الكهرباء واللوحات', icon: '⚡', label: { ar: 'الكهرباء واللوحات', en: 'Electrical Panels', ur: 'الیکٹریکل پینل' } }
  ]
};
