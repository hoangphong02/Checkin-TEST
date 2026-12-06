import { type FC } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils';

export interface SwitchProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  loading?: boolean;
  size?: 'sm' | 'md';
  variant?: 'emerald' | 'orange' | 'indigo' | 'primary';
  ariaLabel?: string;
  className?: string;
}

const VARIANT_COLOR_MAP = {
  orange: 'bg-primary',
  indigo: 'bg-indigo-600',
  primary: 'bg-primary-navy',
  emerald: 'bg-emerald-500',
} as const;

export const Switch: FC<SwitchProps> = ({
  checked,
  onChange,
  onCheckedChange,
  disabled = false,
  loading = false,
  size = 'md',
  variant = 'emerald',
  ariaLabel,
  className,
}) => {
  const isDisabled = disabled || loading;

  const handleClick = () => {
    if (isDisabled) return;
    const next = !checked;
    onChange?.(next);
    onCheckedChange?.(next);
  };

  const isSmall = size === 'sm';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-busy={loading}
      disabled={isDisabled}
      onClick={handleClick}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer rounded-pill border-2 border-transparent transition-colors duration-200 ease-in-out outline-hidden select-none',
        isSmall ? 'h-5 w-9' : 'h-6 w-11',
        checked ? VARIANT_COLOR_MAP[variant] : 'bg-slate-200',
        isDisabled && !loading && 'opacity-50 cursor-not-allowed',
        loading && 'cursor-wait opacity-70',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none inline-flex items-center justify-center rounded-pill bg-white shadow-xs ring-0 transition duration-200 ease-in-out',
          isSmall ? 'size-4' : 'size-5',
          checked
            ? isSmall
              ? 'translate-x-4'
              : 'translate-x-5'
            : 'translate-x-0',
        )}
      >
        {loading && (
          <Loader2
            className={cn(
              'animate-spin text-slate-500',
              isSmall ? 'size-2.5' : 'size-3',
            )}
          />
        )}
      </span>
    </button>
  );
};
