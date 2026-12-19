const CMMS_MAX_IMAGE_BYTES = 150 * 1024;
function compressImageUnder150KB(file, onDone) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      let maxDim = 900, quality = 0.82, attempts = 0;
      const step = () => {
        attempts++;
        const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.width || 300) * ratio));
        canvas.height = Math.max(1, Math.round((img.height || 300) * ratio));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const out = canvas.toDataURL('image/jpeg', quality);
        const bytes = Math.ceil(((out.split(',')[1] || '').length * 3) / 4);
        if (bytes > CMMS_MAX_IMAGE_BYTES && attempts < 10) {
          if (quality > 0.35) quality = Math.max(0.32, +(quality - 0.12).toFixed(2));
          else { maxDim = Math.max(240, Math.round(maxDim * 0.75)); quality = 0.72; }
          return step();
        }
        onDone(out, bytes);
      };
      step();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
window.AlwateenMedia = {
  escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  },
  sanitizeImageUrl(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    if (u.startsWith('data:image/') || u.startsWith('https://') || u.startsWith('./') || u.startsWith('/')) return u;
    return '';
  },
  handleFileUpload(inputEl, targetInputId, previewId, fallbackIcon = '⚙️', onDone) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    compressImageUnder150KB(file, (dataUrl, bytes) => {
      const target = document.getElementById(targetInputId);
      if (target) target.value = dataUrl;
      const prev = document.getElementById(previewId);
      if (prev) prev.innerHTML = `<img src="${dataUrl}" style="max-height:110px;border-radius:10px;" />`;
      if (typeof onDone === 'function') onDone(dataUrl, Math.max(1, Math.round(bytes / 1024)));
    });
  }
};
