import { useCallback, useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '@/utils';
import { toast } from 'sonner';

export interface UseClipboardOptions {
  duration?: number;
  defaultSuccessMessage?: string;
  defaultErrorMessage?: string;
}

export interface CopyOptions {
  key?: string;
  successMessage?: string;
  errorMessage?: string;
}

export function useClipboard(options?: UseClipboardOptions) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // LOGIC: Cleanup timer an toàn khi component unmount để phòng chống memory leak
  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const copy = useCallback(
    async (text: string, copyOpts?: CopyOptions): Promise<boolean> => {
      clearTimer();
      const ok = await copyToClipboard(text);
      if (ok) {
        const key = copyOpts?.key ?? '__DEFAULT__';
        setCopiedKey(key);
        const msg = copyOpts?.successMessage ?? options?.defaultSuccessMessage;
        if (msg) {
          toast.success(msg);
        }
        timeoutRef.current = setTimeout(() => {
          setCopiedKey(null);
        }, options?.duration ?? 2000);
        return true;
      } else {
        const errMsg = copyOpts?.errorMessage ?? options?.defaultErrorMessage;
        if (errMsg) {
          toast.error(errMsg);
        }
        return false;
      }
    },
    [
      clearTimer,
      options?.defaultErrorMessage,
      options?.defaultSuccessMessage,
      options?.duration,
    ],
  );

  const isCopied = copiedKey !== null;
  const isKeyCopied = useCallback(
    (key: string) => copiedKey === key,
    [copiedKey],
  );
  const reset = useCallback(() => {
    clearTimer();
    setCopiedKey(null);
  }, [clearTimer]);

  return {
    isCopied,
    copiedKey,
    isKeyCopied,
    copy,
    reset,
  };
}
