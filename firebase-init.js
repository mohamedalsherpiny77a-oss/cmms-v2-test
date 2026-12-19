const CMMS_STORAGE_KEY = 'MULTI_HOTEL_CMMS_V7_STATE';
const CMMS_SESSION_KEY = 'MULTI_HOTEL_CMMS_PERSISTENT_SESSION_V1';
const CMMS_DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCJwSELe8ml2eRH9kmRT3zox0Iny4eFsWo",
  authDomain: "maintenance-and-monitoring.firebaseapp.com",
  projectId: "maintenance-and-monitoring",
  storageBucket: "maintenance-and-monitoring.firebasestorage.app",
  messagingSenderId: "508607987056",
  appId: "1:508607987056:web:c8d3c581d519a1dff923b5",
  measurementId: "G-FB78E8254D"
};

function initCmmsFirebase() {
  if (typeof firebase === 'undefined') return null;
  const appName = 'alwateen_cmms_v2_test';
  let app = null;
  try { app = firebase.app(appName); } catch (e) { app = firebase.initializeApp(CMMS_DEFAULT_FIREBASE_CONFIG, appName); }
  const db = app.firestore();
  if (typeof db.enablePersistence === 'function') db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  const auth = app.auth();
  if (!auth.currentUser) auth.signInAnonymously().catch(() => {});
  return { app, db, auth };
}

function cmmsToast(msg, isError = false) {
  let el = document.getElementById('cmms-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cmms-toast';
    el.className = 'toast hidden';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.background = isError ? '#ef4444' : '#10b981';
  el.classList.remove('hidden');
  clearTimeout(window._cmmsToastTimer);
  window._cmmsToastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

window.AlwateenFirebase = {
  _ctx: null,
  init() { this._ctx = initCmmsFirebase(); return this._ctx; },
  async ensureSignedIn() {
    const ctx = this.init();
    if (!ctx || !ctx.auth) return null;
    if (ctx.auth.currentUser) return ctx.auth.currentUser;
    try { const cred = await ctx.auth.signInAnonymously(); return cred.user; } catch (e) { return null; }
  },
  async saveAsset(hotelId, asset) {
    const ctx = this.init();
    if (!ctx || !ctx.db || !hotelId || !asset || !asset.id) return;
    try {
      await ctx.db.collection('hotels').doc(hotelId).collection('assets').doc(asset.id).set(asset, { merge: true });
    } catch (e) {}
  },
  subscribeActiveHotel(hotelId, handlers = {}, limit = 100) {
    const ctx = this.init();
    if (!ctx || !ctx.db || !hotelId) return () => {};
    try {
      return ctx.db.collection('hotels').doc(hotelId).collection('assets').limit(limit).onSnapshot((snap) => {
        const items = [];
        snap.forEach((doc) => items.push(doc.data()));
        if (handlers.onAssetsUpdate && items.length) handlers.onAssetsUpdate(items);
      }, () => {});
    } catch (e) { return () => {}; }
  }
};
