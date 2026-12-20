// Firebase v10 Compat (CDN) wrapper for alwateen-cmms-v2
window.ALWATEEN_FIREBASE_CONFIG = window.ALWATEEN_FIREBASE_CONFIG || {
  apiKey: "",
  authDomain: "",
  projectId: "alwateen-cmms-v2",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

(function () {
  function loadSavedConfig() {
    try {
      const raw = localStorage.getItem("alwateen_firebase_json");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.projectId) {
          window.ALWATEEN_FIREBASE_CONFIG = Object.assign({}, window.ALWATEEN_FIREBASE_CONFIG, parsed);
        }
      }
    } catch (_) {}
  }

  function hasValidConfig(cfg) {
    return Boolean(cfg && cfg.apiKey && cfg.projectId);
  }

  window.AlwateenFirebase = {
    app: null,
    auth: null,
    db: null,
    ready: false,
    init() {
      loadSavedConfig();
      const cfg = window.ALWATEEN_FIREBASE_CONFIG;
      if (!hasValidConfig(cfg) || typeof window.firebase === "undefined") {
        this.ready = false;
        return { ok: false, reason: "missing_config_or_sdk" };
      }
      if (!firebase.apps.length) {
        this.app = firebase.initializeApp(cfg);
      } else {
        this.app = firebase.app();
      }
      this.auth = firebase.auth();
      this.db = firebase.firestore();
      this.ready = true;
      return { ok: true };
    }
  };
})();
