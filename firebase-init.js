/**
 * AlWateen Maintenance Company - CMMS v2 (cmms-v2-test)
 * File: firebase-init.js
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, where, limit, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAMSgGfT978500cFGDMcG-Hs43sHP48JTo",
  authDomain: "alwateen-cmms-v2.firebaseapp.com",
  projectId: "alwateen-cmms-v2",
  storageBucket: "alwateen-cmms-v2.firebasestorage.app",
  messagingSenderId: "292576778753",
  appId: "1:292576778753:web:3a4f822496151466747e00",
  measurementId: "G-VD0JHD09NW"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  collection, doc, getDocs, getDoc, setDoc, addDoc,
  updateDoc, deleteDoc, query, where, limit, serverTimestamp
};

export async function ensureAuth() {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      unsub();
      if (user) {
        resolve(user);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          resolve(cred.user);
        } catch (err) {
          console.error("Auth error:", err);
          resolve(null);
        }
      }
    });
  });
}

export async function fetchHotelAssets(hotelId, maxResults = 100) {
  const q = query(
    collection(db, "assets"),
    where("hotelId", "==", hotelId),
    limit(maxResults)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}