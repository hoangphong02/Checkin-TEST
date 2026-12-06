import { type FC, type ReactNode } from 'react';
import { cn } from '@/utils';

export interface OperationInfoTile {
  id?: string;
  label: string;
  value: ReactNode;
  titleTooltip?: string;
  isHighlight?: boolean;
  highlightClassName?: string;
  badge?: ReactNode;
}

export interface OperationInfoCardProps {
  title: string;
  subtitle?: string;
  items: OperationInfoTile[];
  columns?: 2 | 3 | 4;
  className?: string;
}

export interface OperationTileProps {
  label: string;
  value: ReactNode;
  titleTooltip?: string;
  isHighlight?: boolean;
  highlightClassName?: string;
  badge?: ReactNode;
  className?: string;
}

const GRID_COLS_MAP = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const;

export const OperationTile: FC<OperationTileProps> = ({
  label,
  value,
  titleTooltip,
  isHighlight,
  highlightClassName = 'text-primary',
  badge,
  className,
}) => {
  const tooltip =
    titleTooltip ?? (typeof value === 'string' ? value : undefined);

  return (
    <div
      className={cn(
        'flex flex-col justify-center min-h-[62px] sm:min-h-[66px] px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-2xs transition-colors hover:border-slate-300 rounded-tile border border-slate-200/80 bg-slate-50',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-1 min-w-0">
        <span
          className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-tight text-slate-400 truncate"
          title={label}
        >
          {label}
        </span>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>

      <div
        className={cn(
          'mt-0.5 text-xs sm:text-[12.5px] xl:text-[13px] font-bold leading-snug truncate tabular-nums select-text',
          isHighlight ? highlightClassName : 'text-slate-800',
        )}
        title={tooltip}
      >
        {value}
      </div>
    </div>
  );
};

export const OperationInfoCard: FC<OperationInfoCardProps> = ({
  title,
  subtitle,
  items,
  columns = 3,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col justify-start gap-5 sm:gap-6 rounded-card border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs',
        className,
      )}
    >
      {/* Header */}
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && (
          <p className="section-subtitle mt-0.5 leading-relaxed">{subtitle}</p>
        )}
      </div>

      {/* Responsive Grid of Info Tiles */}
      <div className={cn('grid gap-2 sm:gap-2.5', GRID_COLS_MAP[columns])}>
        {items.map((item, idx) => (
          <OperationTile
            key={item.id ?? idx}
            label={item.label}
            value={item.value}
            titleTooltip={item.titleTooltip}
            isHighlight={item.isHighlight}
            highlightClassName={item.highlightClassName}
            badge={item.badge}
          />
        ))}
      </div>
    </div>
  );
};
