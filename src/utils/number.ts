/**
 * Pure utility functions for numbers and currency formatting
 */

export interface FormatVndOptions {
  showSign?: boolean; // Tự động thêm dấu + nếu dương, - nếu âm
  suffix?: string; // Mặc định 'đ' (hoặc '₫')
  spaceBetween?: boolean; // Cách khoảng giữa số và chữ đ
}

/**
 * Format số tiền VNĐ chuẩn theo thiết kế Figma Satek (VD: "5.000.000 đ" hoặc "+2.000.000đ")
 */
export const formatVnd = (
  amount: number | string | null | undefined,
  options?: FormatVndOptions,
): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (num === null || num === undefined || Number.isNaN(num)) {
    return '0 đ';
  }

  const { showSign = false, suffix = 'đ', spaceBetween = true } = options || {};
  const formatted = new Intl.NumberFormat('vi-VN').format(Math.abs(num));
  const sign = showSign
    ? num > 0
      ? '+'
      : num < 0
        ? '-'
        : ''
    : num < 0
      ? '-'
      : '';
  const spacer = suffix ? (spaceBetween ? ' ' : '') : '';

  return `${sign}${formatted}${spacer}${suffix}`.trim();
};

/**
 * Format currency with locale VND or USD
 */
export const formatCurrency = (
  amount: number | string | null | undefined,
  currency = 'VND',
  locale = 'vi-VN',
): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (num === null || num === undefined || Number.isNaN(num)) {
    return '0 ₫';
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `${num.toLocaleString('vi-VN')} ₫`;
  }
};

/**
 * Format số tự nhiên kèm đơn vị tiền tệ hoặc suffix tùy chọn
 */
export const formatNumber = (
  value: number | string | null | undefined,
  currency = '',
): string => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (num === null || num === undefined || Number.isNaN(num)) {
    return currency ? `0 ${currency}` : '0';
  }
  const formatted = new Intl.NumberFormat('vi-VN').format(num);
  return currency ? `${formatted} ${currency}` : formatted;
};

/**
 * Chuyển đổi Megabytes (MB) sang Gigabytes (GB)
 */
export function mbToGb(mb: number): number {
  if (!mb || isNaN(mb)) return 0;
  return Number((mb / 1024).toFixed(2));
}

/**
 * Chuyển đổi Gigabytes (GB) sang Megabytes (MB)
 */
export function gbToMb(gb: number): number {
  if (!gb || isNaN(gb)) return 0;
  return Math.round(gb * 1024);
}

/**
 * Chuyển đổi bytes (B) sang Gigabytes (GB)
 */
export function bytesToGb(bytes: number): number {
  if (!bytes || isNaN(bytes)) return 0;
  return Number((bytes / (1024 * 1024 * 1024)).toFixed(2));
}
