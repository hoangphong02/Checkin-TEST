import { type FC, type ReactNode } from 'react';
import { cn } from '@/utils';

export interface AuthWindowCardProps {
  routeLabel: string;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export const AuthWindowCard: FC<AuthWindowCardProps> = ({
  routeLabel,
  children,
  className,
  contentClassName,
}) => {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 antialiased selection:bg-neutral-900 selection:text-white">
      {/* macOS Window Card */}
      <div
        className={cn(
          'w-full max-w-105 rounded-2xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.06)] overflow-hidden border border-neutral-200/60 flex flex-col animate-slide-up-fade',
          className,
        )}
      >
        {/* Titlebar Header */}
        <div className="flex items-center gap-4 px-5 py-3.5 bg-bg-header border-b border-neutral-200/70 select-none">
          {/* macOS 3 Dots */}
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-dot-red" />
            <span className="size-2.5 rounded-full bg-dot-yellow" />
            <span className="size-2.5 rounded-full bg-dot-green" />
          </div>

          {/* Route Label */}
          <span className="text-xs tracking-wide text-neutral-500 uppercase">
            {routeLabel}
          </span>
        </div>

        {/* Content Area */}
        <div className={cn('p-6 sm:p-7 space-y-6', contentClassName)}>
          {children}
        </div>
      </div>
    </div>
  );
};
