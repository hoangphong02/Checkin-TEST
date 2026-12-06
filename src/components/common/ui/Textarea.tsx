import { forwardRef, memo, type ComponentProps } from 'react';
import { cn } from '@/utils';

export type TextareaProps = ComponentProps<'textarea'>;

export const Textarea = memo(
  forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, ...props }, ref) => {
      return (
        <textarea
          className={cn(
            'flex min-h-20 w-full rounded-field border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400',
            className,
          )}
          ref={ref}
          {...props}
        />
      );
    },
  ),
);

Textarea.displayName = 'Textarea';
