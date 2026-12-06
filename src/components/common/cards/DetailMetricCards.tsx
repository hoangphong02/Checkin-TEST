import { type FC } from 'react';
import { cn } from '@/utils';

export interface DetailMetricBadge {
  text: string;
  variant?: 'emerald' | 'amber' | 'rose' | 'slate';
}

export interface DetailMetricProgress {
  percentage: number;
  barColorClass: string;
  trackColorClass?: string;
}

export interface DetailMetricItem {
  label: string;
  value: string;
  highlightGreen?: boolean;
  highlightAmber?: boolean;
  highlightRose?: boolean;
  subText?: string;
  badge?: DetailMetricBadge;
  progress?: DetailMetricProgress;
}

export interface DetailMetricCardsProps {
  metrics: DetailMetricItem[];
  /** Nền của từng ô (mặc định bg-slate-50) */
  tileBg?: string;
  className?: string;
}

export const DetailMetricCards: FC<DetailMetricCardsProps> = ({
  metrics,
  tileBg = 'bg-slate-50',
  className,
}) => {
  const defaultCols =
    metrics.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : metrics.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div className={cn('grid gap-2.5 md:gap-3', defaultCols, className)}>
      {metrics.map((item, idx) => (
        <div
          key={idx}
          className={cn(
            'flex flex-col justify-center shadow-2xs transition-all hover:border-slate-300 rounded-tile border border-slate-200/80 px-3.5 py-2 sm:py-2.5',
            tileBg,
          )}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {item.label}
          </span>
          <div className="mt-0.5 flex items-center justify-between gap-1.5 flex-wrap min-w-0">
            <div className="flex items-baseline gap-1.5 min-w-0 max-w-full">
              <span
                className={cn(
                  'text-sm sm:text-base font-black tracking-tight leading-tight break-all',
                  item.highlightGreen
                    ? 'text-emerald-600'
                    : item.highlightAmber
                      ? 'text-amber-600'
                      : item.highlightRose
                        ? 'text-rose-600'
                        : 'text-primary-navy',
                )}
              >
                {item.value}
              </span>
              {item.subText && (
                <span className="text-[11px] text-slate-500 font-medium">
                  {item.subText}
                </span>
              )}
            </div>

            {item.badge && (
              <span
                className={cn(
                  'inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold rounded-pill border select-none',
                  item.badge.variant === 'rose'
                    ? 'bg-rose-50 text-rose-700 border-rose-200/80'
                    : item.badge.variant === 'amber'
                      ? 'bg-amber-50 text-amber-700 border-amber-200/80'
                      : item.badge.variant === 'slate'
                        ? 'bg-slate-100 text-slate-600 border-slate-200/80'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
                )}
              >
                {item.badge.text}
              </span>
            )}
          </div>

          {item.progress && (
            <div
              className={cn(
                'mt-2 h-1.5 w-full overflow-hidden rounded-pill',
                item.progress.trackColorClass || 'bg-slate-200/80',
              )}
            >
              <div
                className={cn(
                  'h-full rounded-pill transition-all duration-500',
                  item.progress.barColorClass,
                )}
                style={{
                  width: `${Math.min(Math.max(item.progress.percentage, 0), 100)}%`,
                }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
