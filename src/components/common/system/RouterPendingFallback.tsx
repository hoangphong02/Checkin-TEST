import { memo } from 'react';
import { Skeleton } from '../ui/Skeleton';

export const RouterPendingFallback = memo(() => {
  return (
    <div className="flex flex-col gap-6 w-full mx-auto p-4 sm:p-6 animate-fade-in">
      {/* 1. Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-28 rounded-tile" />
          <Skeleton className="h-7 w-48 rounded-tile" />
          <Skeleton className="h-3.5 w-72 rounded-tile" />
        </div>
        <Skeleton className="h-10 w-36 rounded-field shrink-0" />
      </div>

      {/* 2. Stat Cards Grid Skeleton (4 columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3.5 p-4 rounded-xl border border-slate-100 bg-white shadow-2xs"
          >
            <Skeleton className="size-11 rounded-lg shrink-0" />
            <div className="flex flex-col gap-1.5 flex-1">
              <Skeleton className="h-3 w-20 rounded-tile" />
              <Skeleton className="h-6 w-14 rounded-tile" />
            </div>
          </div>
        ))}
      </div>

      {/* 3. Toolbar Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-white">
        <Skeleton className="h-9 w-64 rounded-field" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-20 rounded-tile" />
          <Skeleton className="h-8 w-24 rounded-tile" />
          <Skeleton className="h-8 w-20 rounded-tile" />
        </div>
      </div>

      {/* 4. Table Skeleton */}
      <div className="rounded-xl border border-slate-100 bg-white overflow-hidden shadow-2xs">
        <div className="h-11 bg-slate-50/70 border-b border-slate-100 px-4 flex items-center gap-4">
          <Skeleton className="h-3.5 w-24 rounded-tile" />
          <Skeleton className="h-3.5 w-32 rounded-tile" />
          <Skeleton className="h-3.5 w-28 rounded-tile" />
          <Skeleton className="h-3.5 w-20 rounded-tile ml-auto" />
        </div>
        <div className="flex flex-col divide-y divide-slate-100 p-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 px-4 flex items-center gap-4">
              <Skeleton className="size-8 rounded-full shrink-0" />
              <div className="flex flex-col gap-1 flex-1">
                <Skeleton className="h-3.5 w-40 rounded-tile" />
                <Skeleton className="h-2.5 w-24 rounded-tile" />
              </div>
              <Skeleton className="h-6 w-20 rounded-tile" />
              <Skeleton className="h-8 w-16 rounded-tile ml-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

RouterPendingFallback.displayName = 'RouterPendingFallback';
