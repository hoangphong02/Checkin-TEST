import { memo, type HTMLAttributes } from 'react';
import { cn } from '@/utils';

export type SkeletonProps = HTMLAttributes<HTMLDivElement>;

export const Skeleton = memo(({ className, ...props }: SkeletonProps) => {
  return (
    <div
      className={cn('bg-slate-100 animate-pulse rounded-tile', className)}
      {...props}
    />
  );
});

Skeleton.displayName = 'Skeleton';
