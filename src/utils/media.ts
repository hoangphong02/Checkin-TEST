const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg|bmp)(\?|#|$)/i;
const PDF_EXT_RE = /\.pdf(\?|#|$)/i;

/**
 * Lấy trực tiếp URL tệp tin do Backend trả về (Backend là SSOT - không tự tính toán thêm bớt).
 */
export function resolveMediaUrl(raw?: string | null): string {
  return raw?.trim() ?? '';
}

export function isImageMediaUrl(raw?: string | null): boolean {
  if (!raw) return false;
  if (raw.startsWith('data:image/')) return true;
  return IMAGE_EXT_RE.test(raw);
}

export function isPdfMediaUrl(raw?: string | null): boolean {
  if (!raw) return false;
  if (raw.startsWith('data:application/pdf')) return true;
  return PDF_EXT_RE.test(raw);
}
