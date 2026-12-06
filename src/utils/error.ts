import type { ApiError } from '@/types';

/**
 * Extracts human-readable message from ApiError or RTK Query error payload.
 */
export const getApiErrorMessage = (
  error: unknown,
  fallbackMessage?: string,
): string | null => {
  if (!error) return fallbackMessage ?? null;

  if (typeof error === 'string') return error;

  if (typeof error === 'object' && error !== null) {
    const errObj = error as { data?: ApiError; message?: string };

    // RTK query error format: errObj.data.message
    if (errObj.data?.message && typeof errObj.data.message === 'string') {
      return errObj.data.message;
    }

    // Direct ApiError or Standard Error: errObj.message
    if (errObj.message && typeof errObj.message === 'string') {
      return errObj.message;
    }

    // Nested errors record
    const apiErr = (errObj.data || errObj) as ApiError;
    if (apiErr.errors && typeof apiErr.errors === 'object') {
      const firstKey = Object.keys(apiErr.errors)[0];
      if (firstKey) {
        const val = (apiErr.errors as Record<string, unknown>)[firstKey];
        if (
          Array.isArray(val) &&
          val.length > 0 &&
          typeof val[0] === 'string'
        ) {
          return val[0];
        }
        if (typeof val === 'string') return val;
      }
    }
  }

  return fallbackMessage ?? null;
};

/**
 * Pure utility function to strip common error prefixes without domain or vendor dependencies.
 * Domain-specific registrar formatting should use `formatRegistrarErrorMessage` from `@/helpers`.
 */
export const formatRegistrarErrorMessage = (message: string): string => {
  if (!message) return '';
  return message
    .trim()
    .replace(/^(?:error|loi|lỗi)\s*:\s*/i, '')
    .trim();
};
