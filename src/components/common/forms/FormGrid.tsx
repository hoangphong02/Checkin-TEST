import { type FC, type ReactNode } from 'react';
import { cn } from '@/utils';

export interface FormGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4;
  className?: string;
}

const COL_STYLES_MAP = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const;

export const FormGrid: FC<FormGridProps> = ({
  children,
  columns = 2,
  className,
}) => {
  return (
    <div
      className={cn(
        'grid gap-3.5 md:gap-4',
        COL_STYLES_MAP[columns],
        className,
      )}
    >
      {children}
    </div>
  );
};
