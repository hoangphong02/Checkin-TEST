import { forwardRef, memo, type ButtonHTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-bold focus:outline-none cursor-pointer rounded-field transition-all duration-150 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 select-none whitespace-nowrap',
  {
    variants: {
      variant: {
        default:
          'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200/80',
        primary: 'bg-primary hover:bg-primary-hover text-white shadow-2xs',
        navy: 'bg-primary-navy hover:bg-primary-navy-hover text-white shadow-2xs',
        dark: 'bg-primary-navy hover:bg-primary-navy-hover text-white shadow-2xs',
        light:
          'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200/80 shadow-2xs',
        outline:
          'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 shadow-2xs',
        ghost: 'hover:bg-slate-100 text-slate-700 hover:text-slate-900',
        link: 'text-primary hover:underline p-0 h-auto font-semibold',
        info: 'bg-sky-500 text-white hover:bg-sky-600',
        success: 'bg-emerald-600 text-white hover:bg-emerald-700',
        warning: 'bg-amber-500 text-white hover:bg-amber-600',
        danger: 'bg-rose-600 text-white hover:bg-rose-700',
      },
      size: {
        default: 'h-10 px-4 text-xs',
        xs: 'h-7 text-[11px] px-2.5 rounded-tile',
        sm: 'h-9 text-xs px-3.5 rounded-tile',
        md: 'h-10 text-xs px-4 rounded-field',
        lg: 'h-11 text-sm px-5 rounded-field',
        icon: 'size-9 rounded-field',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = memo(
  forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
      const Comp = asChild ? Slot : 'button';
      return (
        <Comp
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        />
      );
    },
  ),
);

Button.displayName = 'Button';
