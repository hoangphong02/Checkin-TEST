import { type FC, type ReactNode } from 'react';
import { cn } from '@/utils';

export type StatVariant =
  'default' | 'warning' | 'success' | 'danger' | 'muted' | 'info';

export type StatLayout = 'inline' | 'stacked';

export interface StatItem {
  id?: string;
  label: string;
  value: string | number;
  subtext?: string;
  variant?: StatVariant;
  layout?: StatLayout;
  valueClassName?: string;
  subtextClassName?: string;
  icon?: ReactNode;
  onClick?: () => void;
  className?: string;
}

const SUBTEXT_VARIANT_STYLES: Record<StatVariant, string> = {
  default: 'text-slate-500',
  warning: 'text-orange-600 font-semibold',
  success: 'text-emerald-700 font-semibold',
  danger: 'text-rose-600 font-semibold',
  muted: 'text-slate-400',
  info: 'text-sky-600 font-medium',
};

export const StatCard: FC<StatItem> = ({
  label,
  value,
  subtext,
  variant = 'default',
  layout = 'inline',
  valueClassName,
  subtextClassName,
  icon,
  onClick,
  className,
}) => {
  const isClickable = Boolean(onClick);
  const isStacked = layout === 'stacked';

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex flex-col border border-slate-200/90 bg-white p-3.5 sm:p-4 lg:p-4.5 shadow-2xs transition-colors rounded-tile',
        isClickable &&
          'cursor-pointer hover:border-slate-300 active:bg-slate-50/50 select-none',
        className,
      )}
    >
      {/* Header Label & Optional Icon */}
      <div className="flex items-center justify-between gap-1">
        <span className="stat-label truncate">{label}</span>
        {icon && <div className="text-slate-400 shrink-0">{icon}</div>}
      </div>

      {isStacked ? (
        /* STACKED LAYOUT */
        <div className="mt-2 flex flex-col gap-1">
          <span
            className={cn(
              'stat-number leading-tight whitespace-nowrap',
              valueClassName,
            )}
          >
            {value}
          </span>

          {subtext && (
            <span
              className={cn(
                'text-[11px] sm:text-xs text-slate-500 font-normal leading-snug line-clamp-2 min-h-[2rem] flex items-start',
                SUBTEXT_VARIANT_STYLES[variant],
                subtextClassName,
              )}
              title={subtext}
            >
              {subtext}
            </span>
          )}
        </div>
      ) : (
        /* INLINE LAYOUT */
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span
            className={cn(
              'stat-number leading-tight shrink-0 whitespace-nowrap',
              valueClassName,
            )}
          >
            {value}
          </span>

          {subtext && (
            <span
              className={cn(
                'text-right text-[11px] leading-snug flex-1 pl-2 line-clamp-2',
                SUBTEXT_VARIANT_STYLES[variant],
                subtextClassName,
              )}
              title={subtext}
            >
              {subtext}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
