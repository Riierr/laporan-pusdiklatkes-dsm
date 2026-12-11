export interface CompressedImageResult {
  dataUrl: string;
  sizeLabel: string;
}

const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function isAcceptedImageFile(file: File): boolean {
  return ACCEPTED_TYPES.has(file.type);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

/**
 * Compresses an uploaded image file via HTMLCanvasElement so localStorage and
 * PDF generation stay fast and within browser storage limits.
 */
export async function compressImageFile(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number; preservePng?: boolean } = {}
): Promise<CompressedImageResult> {
  const { maxWidth = 1400, maxHeight = 1400, quality = 0.82, preservePng = false } = options;

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  let { width, height } = img;
  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawDataUrl, sizeLabel: formatBytes(file.size) };
  }

  const outputMime =
    preservePng || file.type === 'image/png'
      ? file.type === 'image/png' && preservePng
        ? 'image/png'
        : 'image/jpeg'
      : 'image/jpeg';

  if (outputMime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl =
    outputMime === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/jpeg', quality);

  const approxBytes = Math.round((dataUrl.length * 3) / 4);
  return {
    dataUrl,
    sizeLabel: formatBytes(approxBytes),
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Format gambar tidak valid atau rusak.'));
    img.src = src;
  });
}
