const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|bmp|svg|heic|heif|avif|jfif)(\?.*)?$/i;

function loadViaHtmlImage(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

/**
 * Compress and resize mobile camera photos client-side before uploading to ERPNext.
 * Keeps uploads fast on shop-floor 4G/WiFi without losing part detail.
 */
export async function compressImageFile(file, { maxDimension = 1280, quality = 0.8 } = {}) {
  if (!file) return file;
  const looksLikeImage =
    (file.type && file.type.startsWith('image/')) ||
    IMAGE_EXT_RE.test(file.name || '') ||
    file.type === '';
  if (!looksLikeImage) return file;

  let source = await createImageBitmap(file).catch(() => null);
  let isBitmap = Boolean(source);
  if (!source) {
    source = await loadViaHtmlImage(file);
    isBitmap = false;
  }
  if (!source) return file;

  const width = source.naturalWidth || source.width || 0;
  const height = source.naturalHeight || source.height || 0;
  if (!width || !height) {
    if (isBitmap && typeof source.close === 'function') source.close();
    return file;
  }

  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (isBitmap && typeof source.close === 'function') source.close();
    return file;
  }
  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
  if (isBitmap && typeof source.close === 'function') source.close();

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', quality)
  );

  if (!blob) return file;
  const baseName = (file.name || `photo-${Date.now()}`).replace(/\.[^.]+$/, '');
  return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
}

export function isImageUrl(url = '') {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('data:image/') || IMAGE_EXT_RE.test(url);
}
