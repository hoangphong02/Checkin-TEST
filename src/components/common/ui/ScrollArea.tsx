import {
  forwardRef,
  memo,
  type ComponentPropsWithoutRef,
  type ComponentRef,
} from 'react';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import { cn } from '@/utils';

export const ScrollBar = memo(
  forwardRef<
    ComponentRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
    ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
  >(({ className, orientation = 'vertical', ...props }, ref) => (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      ref={ref}
      orientation={orientation}
      className={cn(
        'flex touch-none select-none transition-colors',
        orientation === 'vertical' &&
          'h-full w-1.5 border-l border-l-transparent p-[1px]',
        orientation === 'horizontal' &&
          'h-1.5 flex-col border-t border-t-transparent p-[1px]',
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-pill bg-slate-300/80 hover:bg-slate-400 active:bg-slate-500 transition-colors" />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )),
);
ScrollBar.displayName = 'ScrollBar';

export interface ScrollAreaProps extends ComponentPropsWithoutRef<
  typeof ScrollAreaPrimitive.Root
> {
  viewportClassName?: string;
}

export const ScrollArea = memo(
  forwardRef<ComponentRef<typeof ScrollAreaPrimitive.Root>, ScrollAreaProps>(
    ({ className, viewportClassName, children, ...props }, ref) => (
      <ScrollAreaPrimitive.Root
        ref={ref}
        className={cn('relative overflow-hidden', className)}
        {...props}
      >
        <ScrollAreaPrimitive.Viewport
          className={cn(
            'h-full w-full rounded-[inherit] max-h-[inherit]',
            viewportClassName,
          )}
        >
          {children}
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar />
        <ScrollAreaPrimitive.Corner />
      </ScrollAreaPrimitive.Root>
    ),
  ),
);
ScrollArea.displayName = 'ScrollArea';
