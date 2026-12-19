/* Alwateen CMMS v2 - Security, Hashing & Sanitization */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function sanitizeImageUrl(url) {
  const val = String(url || '').trim();
  if (!val) return '';
  if (/^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);/i.test(val)) return val;
  try {
    const parsed = new URL(val, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch (e) {}
  return '';
}

async function hashSecretAsync(raw) {
  const str = String(raw || '');
  if (!str) return '';
  try {
    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder().encode('CMMS_SALT_2026::' + str);
      const buf = await window.crypto.subtle.digest('SHA-256', enc);
      return 'sha256:' + Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  return hashSecretSyncFallback(str);
}

function hashSecretSyncFallback(raw) {
  const str = String(raw || '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'fnv1a:' + (h >>> 0).toString(16);
}

async function verifySecretMatch(inputVal, storedVal) {
  const candidate = String(inputVal || '').trim();
  const target = String(storedVal || '').trim();
  if (!candidate || !target) return false;
  if (target.startsWith('sha256:')) return (await hashSecretAsync(candidate)) === target;
  if (target.startsWith('fnv1a:')) return hashSecretSyncFallback(candidate) === target;
  return candidate === target;
}

function togglePasswordVisibility(inputId, btnEl) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  const isPass = inp.type === 'password';
  inp.type = isPass ? 'text' : 'password';
  if (btnEl) btnEl.textContent = isPass ? '🙈' : '👁';
}
