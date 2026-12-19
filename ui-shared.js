window.AlwateenUI = {
  showToast(msg, isError = false) { cmmsToast(msg, isError); },
  openModal(id) { const el = document.getElementById(id); if (el) el.classList.add('open'); },
  closeModal(id) { const el = document.getElementById(id); if (el) el.classList.remove('open'); },
  getCategoryIcon(catName) {
    const n = String(catName || '').toLowerCase();
    if (n.includes('طبخ') || n.includes('مطبخ')) return '🍳';
    if (n.includes('تكييف') || n.includes('تبريد')) return '❄️';
    if (n.includes('مغسل') || n.includes('غسيل')) return '🧼';
    if (n.includes('مضخ')) return '💧';
    if (n.includes('كهرب')) return '⚡';
    return '🧰';
  }
};
