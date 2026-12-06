import { type FC } from 'react';
import { cn } from '@/utils';
import { StatCard, type StatItem, type StatLayout } from './StatCard';
import { Skeleton } from '../ui/Skeleton';

export interface StatCardsGridProps {
  items: StatItem[];
  columns?: 1 | 2 | 3 | 4 | 5;
  layout?: StatLayout;
  className?: string;
  loading?: boolean;
}

const GRID_COLUMNS_MAP = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5',
} as const;

export const StatCardsGrid: FC<StatCardsGridProps> = ({
  items,
  columns = 4,
  layout,
  className,
  loading = false,
}) => {
  const isStacked = layout === 'stacked';

  if (loading) {
    return (
      <div
        className={cn(
          'grid gap-3 sm:gap-4',
          GRID_COLUMNS_MAP[columns],
          className,
        )}
      >
        {Array.from({ length: columns }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col border border-slate-200/90 bg-white p-4 sm:p-4.5 rounded-tile"
          >
            <Skeleton className="h-3.5 w-24 rounded-tile" />
            {isStacked ? (
              <div className="flex flex-col gap-1.5 mt-2.5">
                <Skeleton className="h-7 w-16 rounded-tile" />
                <Skeleton className="h-3.5 w-3/4 rounded-tile" />
              </div>
            ) : (
              <div className="flex items-baseline justify-between mt-2">
                <Skeleton className="h-7 w-12 rounded-tile" />
                <Skeleton className="h-3.5 w-28 rounded-tile" />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        'grid gap-3 sm:gap-4',
        GRID_COLUMNS_MAP[columns],
        className,
      )}
    >
      {items.map((item, index) => (
        <StatCard
          key={item.id ?? index}
          {...item}
          layout={item.layout ?? layout ?? 'inline'}
        />
      ))}
    </div>
  );
};
