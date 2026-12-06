import { type FC, type ReactNode } from 'react';
import type { StatusBadgeVariant, StatusVariant } from '@/types';
import { cn } from '@/utils';

export type { StatusBadgeVariant, StatusVariant };

export interface StatusBadgeProps {
  label: string;
  variant?: StatusBadgeVariant;
  showDot?: boolean;
  pulseDot?: boolean;
  className?: string;
  icon?: ReactNode;
}

const STATUS_VARIANT_MAP: Record<
  StatusBadgeVariant,
  { badge: string; dot: string }
> = {
  success: {
    badge: 'bg-emerald-50 text-emerald-500',
    dot: 'bg-emerald-500',
  },
  warning: {
    badge: 'bg-orange-50 text-orange-400',
    dot: 'bg-orange-500',
  },
  danger: {
    badge: 'bg-rose-50 text-red-500',
    dot: 'bg-rose-500',
  },
  info: {
    badge: 'bg-indigo-50 text-indigo-500',
    dot: 'bg-indigo-500',
  },
  cyan: {
    badge: 'bg-sky-50 text-sky-500',
    dot: 'bg-sky-500',
  },
  neutral: {
    badge: 'bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
  },
  muted: {
    badge: 'bg-slate-100 text-slate-500',
    dot: 'bg-slate-400',
  },
};

export const StatusBadge: FC<StatusBadgeProps> = ({
  label,
  variant = 'neutral',
  showDot = true,
  pulseDot = false,
  className,
  icon,
}) => {
  const currentVariant =
    STATUS_VARIANT_MAP[variant] ?? STATUS_VARIANT_MAP.neutral;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase whitespace-nowrap shrink-0 select-none rounded-pill',
        currentVariant.badge,
        className,
      )}
    >
      {showDot && (
        <span
          className={cn(
            'size-1.5 shrink-0 rounded-pill',
            currentVariant.dot,
            pulseDot && 'animate-pulse',
          )}
        />
      )}

      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{label}</span>
    </span>
  );
};
