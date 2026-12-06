import { IMAGE_MAX_DIMENSION_PX, IMAGE_UPLOAD_QUALITY } from '@/constants';

export interface OptimizeImageOptions {
  maxDimension?: number;
  quality?: number;
}

const SKIP_IMAGE_TYPES = new Set([
  'image/gif',
  'image/svg+xml',
  'image/heic',
  'image/heif',
]);

function isOptimizableImage(file: File): boolean {
  if (!file.type.startsWith('image/')) return false;
  return !SKIP_IMAGE_TYPES.has(file.type.toLowerCase());
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to read image'));
    };

    img.src = objectUrl;
  });
}

function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/webp', quality);
  });
}

function replaceExtension(fileName: string, ext: string): string {
  const base = fileName.replace(/\.[^/.]+$/, '');
  return `${base}.${ext}`;
}

/**
 * Resize longest side + convert sang WebP. PDF/GIF/SVG giữ nguyên.
 * Fail thì trả file gốc, không chặn upload.
 */
export async function optimizeImageFile(
  file: File,
  options: OptimizeImageOptions = {},
): Promise<File> {
  if (!isOptimizableImage(file)) return file;

  const maxDimension = options.maxDimension ?? IMAGE_MAX_DIMENSION_PX;
  const quality = options.quality ?? IMAGE_UPLOAD_QUALITY;

  try {
    const img = await loadImage(file);
    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;

    if (!srcWidth || !srcHeight) return file;

    const longest = Math.max(srcWidth, srcHeight);
    const scale = longest > maxDimension ? maxDimension / longest : 1;
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await canvasToWebpBlob(canvas, quality);
    if (!blob) return file;

    // Giữ file gốc nếu WebP không nhẹ hơn
    if (blob.size >= file.size && scale === 1) return file;

    return new File([blob], replaceExtension(file.name, 'webp'), {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

export async function optimizeUploadFiles(
  files: File[],
  options: OptimizeImageOptions = {},
): Promise<File[]> {
  return Promise.all(files.map((file) => optimizeImageFile(file, options)));
}
