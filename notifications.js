/**
 * AlWateen Maintenance Company - CMMS v2 (cmms-v2-test)
 * File: notifications.js
 * Scoped notifications per hotel/role to avoid cross-hotel overlap.
 */
export function showToast(message, duration = 3000) {
  let toast = document.getElementById("alwateenToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "alwateenToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.display = "block";
  clearTimeout(window.__alwateenToastTimer);
  window.__alwateenToastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, duration);
}

export function getScopedNotifications(hotelId) {
  const key = `alwateen_notifs_${hotelId || "global"}`;
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

export function pushScopedNotification(hotelId, title, body) {
  const key = `alwateen_notifs_${hotelId || "global"}`;
  const list = getScopedNotifications(hotelId);
  list.unshift({
    id: Date.now(),
    title,
    body,
    createdAt: new Date().toISOString(),
    read: false
  });
  localStorage.setItem(key, JSON.stringify(list.slice(0, 30)));
  showToast(`${title}: ${body}`);
}
