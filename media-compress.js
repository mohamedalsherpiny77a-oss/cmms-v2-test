/**
 * AlWateen Maintenance Company - CMMS v2 (cmms-v2-test)
 * File: media-compress.js
 * Automatically compresses uploaded equipment/spare-part images below 150 KB.
 */
export async function compressImageUnder150KB(file, maxBytes = 150 * 1024) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = dataUrl;
  });

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  let width = img.width;
  let height = img.height;
  const maxDim = 1280;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.85;
  let resultUrl = canvas.toDataURL("image/jpeg", quality);

  while (estimateBytes(resultUrl) > maxBytes && quality > 0.25) {
    quality -= 0.1;
    resultUrl = canvas.toDataURL("image/jpeg", quality);
  }

  // Fallback resize if still above 150 KB
  if (estimateBytes(resultUrl) > maxBytes) {
    canvas.width = Math.round(width * 0.7);
    canvas.height = Math.round(height * 0.7);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    resultUrl = canvas.toDataURL("image/jpeg", 0.55);
  }

  return {
    dataUrl: resultUrl,
    sizeKB: Math.round(estimateBytes(resultUrl) / 1024),
    width: canvas.width,
    height: canvas.height
  };
}

function estimateBytes(base64Url) {
  const base64 = base64Url.split(",")[1] || "";
  return Math.round((base64.length * 3) / 4);
}
