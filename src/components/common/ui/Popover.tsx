import {
  forwardRef,
  memo,
  type ComponentPropsWithoutRef,
  type ComponentRef,
} from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '@/utils';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;
export const PopoverArrow = PopoverPrimitive.Arrow;

export const PopoverContent = memo(
  forwardRef<
    ComponentRef<typeof PopoverPrimitive.Content>,
    ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
  >(
    (
      { className, align = 'center', sideOffset = 4, children, ...props },
      ref,
    ) => (
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          ref={ref}
          align={align}
          sideOffset={sideOffset}
          className={cn(
            'z-1000 w-72 rounded-field border border-slate-200 bg-white p-4 text-slate-900 shadow-md outline-none data-[state=open]:animate-fade-in',
            className,
          )}
          {...props}
        >
          {children}
          <PopoverArrow className="h-2 w-5 fill-white" />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    ),
  ),
);

PopoverContent.displayName = 'PopoverContent';
