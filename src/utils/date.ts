import moment from 'moment';

/**
 * Format ISO date string or Date object to display format (default: DD/MM/YYYY)
 */
export const formatDate = (
  date: string | Date | null | undefined,
  format = 'DD/MM/YYYY',
): string => {
  if (!date) return '-';
  const m = moment(date);
  return m.isValid() ? m.format(format) : '-';
};

/**
 * Format ISO datetime string or Date object to display format (default: HH:mm DD/MM/YYYY)
 */
export const formatDateTime = (
  date: string | Date | null | undefined,
  format = 'HH:mm DD/MM/YYYY',
): string => {
  if (!date) return '-';
  const m = moment(date);
  return m.isValid() ? m.format(format) : '-';
};

export interface RelativeTimeOptions {
  trans?: (key: string, params?: Record<string, string | number>) => string;
  fallbackDate?: string;
  now?: moment.MomentInput;
}

/**
 * Format date string or Date object to human-readable relative time
 * Rules:
 * - < 1 min: "Vừa xong" (Just now)
 * - < 60 min: "X phút trước" (X minutes ago)
 * - Same day: "X giờ trước" (X hours ago)
 * - Yesterday: "Hôm qua" (Yesterday)
 * - Older in current year: "DD/MM"
 * - Older in previous years: "DD/MM/YYYY"
 */
export const formatRelativeTime = (
  date: string | Date | null | undefined,
  options?: RelativeTimeOptions,
): string => {
  if (!date) return '';

  let m = moment(date);
  if (!m.isValid()) {
    // If date is like "10:45" without date part, try combining with fallbackDate or today
    if (typeof date === 'string' && /^\d{1,2}:\d{2}$/.test(date)) {
      if (options?.fallbackDate) {
        m = moment(`${options.fallbackDate} ${date}`, 'YYYY-MM-DD HH:mm');
      } else {
        const todayStr = moment().format('YYYY-MM-DD');
        m = moment(`${todayStr} ${date}`, 'YYYY-MM-DD HH:mm');
      }
    }
  }

  if (!m.isValid()) return String(date);

  const now = moment(options?.now);
  const diffMinutes = Math.max(0, now.diff(m, 'minutes'));
  const diffHours = Math.max(0, now.diff(m, 'hours'));
  const isYesterday = now.clone().subtract(1, 'day').isSame(m, 'day');
  const isSameDay = now.isSame(m, 'day');

  const t =
    options?.trans ??
    ((key: string, params?: Record<string, unknown>) => {
      let result = key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          result = result.replace(`{{${k}}}`, String(v));
        }
      }
      return result;
    });

  if (diffMinutes < 1) {
    return t('Just now');
  }

  if (diffMinutes < 60) {
    const key =
      diffMinutes === 1 ? '{{count}} minute ago' : '{{count}} minutes ago';
    return t(key, { count: diffMinutes });
  }

  if (isSameDay) {
    const key = diffHours <= 1 ? '{{count}} hour ago' : '{{count}} hours ago';
    return t(key, { count: Math.max(1, diffHours) });
  }

  if (isYesterday) {
    return t('Yesterday');
  }

  if (now.year() === m.year()) {
    return m.format('DD/MM');
  }

  return m.format('DD/MM/YYYY');
};
