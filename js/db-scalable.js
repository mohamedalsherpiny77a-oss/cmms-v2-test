/* Alwateen CMMS v2 - Scalable Firestore + Anonymous Auth + LocalStorage Hybrid Engine */
let firestoreDb = null;
let firestoreAuth = null;

function initScalableFirestore() {
  if (typeof firebase === 'undefined') return null;
  try {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(APP_CONFIG.defaultFirebaseConfig);
    firestoreDb = app.firestore();
    if (typeof app.auth === 'function') {
      firestoreAuth = app.auth();
      firestoreAuth.signInAnonymously().catch((err) => {
        console.warn('Anonymous auth notice:', err?.code || err);
      });
    }
    if (typeof firestoreDb.enablePersistence === 'function') {
      firestoreDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    }
    return firestoreDb;
  } catch (e) {
    console.warn('Firestore init warning:', e);
    return null;
  }
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.storageKey);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  const demoHotelId = 'HTL-01';
  const state = {
    hotels: [
      {
        id: demoHotelId,
        code: 'HTL-01',
        name: 'فندق الوتين التجريبي (مكة)',
        pin: '1234',
        createdAt: new Date().toISOString()
      }
    ],
    assets: createStandard21AssetsForHotel(demoHotelId),
    requests: []
  };
  saveLocalState(state);
  return state;
}

function saveLocalState(state) {
  try {
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state));
  } catch (e) {
    console.warn('LocalStorage quota warning:', e);
  }
}

async function syncHotelToCloud(hotel) {
  if (!firestoreDb || !hotel || !hotel.id) return;
  try {
    await firestoreDb.collection('hotels').doc(String(hotel.id)).set({
      ...hotel, updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (e) {}
}

async function syncAssetToCloud(hotelId, asset) {
  if (!firestoreDb || !hotelId || !asset || !asset.id) return;
  try {
    await firestoreDb.collection('hotels').doc(String(hotelId))
      .collection('assets').doc(String(asset.id)).set({
        ...asset, updatedAt: new Date().toISOString()
      }, { merge: true });
  } catch (e) {}
}

async function syncRequestToCloud(hotelId, req) {
  if (!firestoreDb || !hotelId || !req || !req.id) return;
  try {
    await firestoreDb.collection('hotels').doc(String(hotelId))
      .collection('requests').doc(String(req.id)).set({
        ...req, updatedAt: new Date().toISOString()
      }, { merge: true });
  } catch (e) {}
}
