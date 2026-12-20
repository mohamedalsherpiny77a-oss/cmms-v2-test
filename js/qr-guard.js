window.QRGuard = {
  getParams() {
    const p = new URLSearchParams(window.location.search);
    return {
      hotel: p.get("hotel") || "HTL-01",
      asset: p.get("asset") || ""
    };
  },
  isLockedToAsset() {
    return Boolean(this.getParams().asset);
  },
  unlockToWelcome() {
    const url = new URL(window.location.href);
    url.searchParams.delete("asset");
    window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
  }
};
