import { type FC, type ReactNode } from 'react';
import { cn } from '@/utils';
import { ShieldCheck } from 'lucide-react';

export interface FeatureCardItem {
  id: string | number;
  name: string;
  enabled?: boolean;
  icon?: ReactNode;
  description?: string;
}

export interface FeatureCardsGridProps {
  title?: string;
  items: FeatureCardItem[];
  columns?: 1 | 2 | 3 | 4;
  className?: string;
  itemClassName?: string;
}

const GRID_COLUMNS_MAP = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
} as const;

export const FeatureCardsGrid: FC<FeatureCardsGridProps> = ({
  title = 'Tính năng gói',
  items,
  columns = 4,
  className,
  itemClassName,
}) => {
  if (!items || items.length === 0) return null;

  return (
    <div
      className={cn(
        'bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between rounded-card p-5 sm:p-6 gap-4 sm:gap-5',
        className,
      )}
    >
      {title && (
        <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
      )}

      <div
        className={cn('grid gap-2.5 sm:gap-3 pt-1', GRID_COLUMNS_MAP[columns])}
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'flex items-center gap-2.5 border border-slate-200/80 bg-slate-50 px-3.5 py-3 hover:bg-slate-100/60 transition-all min-w-0 rounded-tile',
              itemClassName,
            )}
          >
            <div className="flex size-7 shrink-0 items-center justify-center bg-emerald-100/70 text-emerald-600 rounded-tile">
              {item.icon ?? <ShieldCheck className="size-4 stroke-[2.5]" />}
            </div>
            <span className="text-xs sm:text-[13px] font-bold text-slate-800 tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
