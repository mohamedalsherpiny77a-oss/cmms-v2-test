/* Alwateen CMMS v2 - QR Generation & Image Compression (<=150KB) */
function estimateDataUrlBytes(dataUrl) {
  const base64Part = (dataUrl || '').split(',')[1] || '';
  return Math.ceil((base64Part.length * 3) / 4);
}

function compressImageTo150KB(img, callback) {
  let maxDim = 900;
  let quality = 0.82;
  let attempts = 0;

  function encodeStep() {
    attempts++;
    const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round((img.width || 300) * ratio));
    canvas.height = Math.max(1, Math.round((img.height || 300) * ratio));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (estimateDataUrlBytes(dataUrl) > APP_CONFIG.maxImageBytes && attempts < 10) {
      if (quality > 0.35) quality = Math.max(0.32, +(quality - 0.12).toFixed(2));
      else { maxDim = Math.max(240, Math.round(maxDim * 0.75)); quality = 0.72; }
      encodeStep();
      return;
    }
    callback(dataUrl, estimateDataUrlBytes(dataUrl));
  }
  encodeStep();
}

function generatePartMockupDataUrl(partName, partNumber = '') {
  const label = String(partName || 'قطعة غيار').trim();
  const shortLabel = label.length > 24 ? label.slice(0, 24) + '…' : label;
  const code = String(partNumber || 'SPARE').trim();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <rect width="320" height="200" rx="14" fill="#0f172a"/>
    <rect x="10" y="10" width="300" height="180" rx="10" fill="none" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="6 4"/>
    <text x="160" y="102" text-anchor="middle" fill="#f8fafc" font-family="Cairo, Arial, sans-serif" font-size="16" font-weight="700">${escapeHtml(shortLabel)}</text>
    <text x="160" y="138" text-anchor="middle" fill="#38bdf8" font-family="Cairo, Arial, sans-serif" font-size="12" font-weight="700">${escapeHtml(code)}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function renderQrInto(containerEl, urlText, size = 180) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  if (typeof QRCode !== 'undefined') {
    new QRCode(containerEl, { text: urlText, width: size, height: size, colorDark: '#0f172a', colorLight: '#ffffff' });
  } else {
    containerEl.textContent = urlText;
  }
}
