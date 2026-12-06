import { type FC } from 'react';
import { cn } from '@/utils';
import { useTranslation } from '@/hooks';

export interface PendingUiUxPlaceholderProps {
  title?: string;
  className?: string;
}

export const PendingUiUxPlaceholder: FC<PendingUiUxPlaceholderProps> = ({
  className,
}) => {
  const { trans } = useTranslation();

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-16 rounded-card border border-slate-200/90 bg-white shadow-2xs text-center w-full min-h-[260px]',
        className,
      )}
    >
      <span className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200/60 rounded-field select-none">
        {trans('Chờ UI UX')}
      </span>
    </div>
  );
};
