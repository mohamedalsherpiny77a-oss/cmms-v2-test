const STORAGE_KEY = 'MULTI_HOTEL_CMMS_V7_STATE';
const SESSION_STORAGE_KEY = 'MULTI_HOTEL_CMMS_PERSISTENT_SESSION_V1';

window.AlwateenStore = {
  getDefaultState() {
    const hotels = loadCmmsHotels();
    const assets = hotels.flatMap(h => Array.isArray(h.assets) ? h.assets : buildHotelAssetsFromCatalog(h.id, h.hotelCode));
    return { hotels, assets };
  },
  loadState() {
    const hotels = loadCmmsHotels();
    const assets = hotels.flatMap(h => Array.isArray(h.assets) ? h.assets : buildHotelAssetsFromCatalog(h.id, h.hotelCode));
    return { hotels, assets };
  },
  saveState(state) {
    if (state && Array.isArray(state.hotels)) saveCmmsHotels(state.hotels);
  },
  saveSession(role, hotelId, assetId = '', authEpoch = 1) {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ role, hotelId, assetId, authEpoch, savedAt: Date.now() }));
  },
  loadSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || 'null'); } catch (e) { return null; }
  },
  clearSession() { localStorage.removeItem(SESSION_STORAGE_KEY); }
};
