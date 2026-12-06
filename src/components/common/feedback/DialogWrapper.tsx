import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { type FC, type ReactNode, useEffect } from 'react';
import { cn } from '@/utils';
import { useTranslation } from '@/hooks';

export interface DialogWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string | ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '6xl';
  showCloseButton?: boolean;
  showHeader?: boolean;
  headerClassName?: string;
  titleClassName?: string;
  closeClassName?: string;
  contentClassName?: string;
  bodyClassName?: string;
  preventCloseOnOutsideClick?: boolean;
}

const MAX_WIDTH_MAP = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '6xl': 'max-w-6xl',
} as const;

const POPUP_SELECTORS =
  '[data-radix-popper-content-wrapper], [data-radix-menu-content], [data-radix-popover-content], [role="menu"], [role="listbox"], [data-radix-select-content], .react-select-menu-container';

export const DialogWrapper: FC<DialogWrapperProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = 'md',
  showCloseButton = true,
  showHeader = true,
  headerClassName,
  titleClassName,
  closeClassName,
  contentClassName,
  bodyClassName = 'p-5',
  preventCloseOnOutsideClick = false,
}) => {
  const { trans } = useTranslation();

  useEffect(() => {
    if (!isOpen) return;

    const stopScroll = (e: Event) => {
      if ((e.target as HTMLElement)?.closest?.(POPUP_SELECTORS)) {
        e.stopPropagation();
      }
    };

    ['wheel', 'touchmove'].forEach((ev) =>
      window.addEventListener(ev, stopScroll, { capture: true }),
    );
    return () => {
      ['wheel', 'touchmove'].forEach((ev) =>
        window.removeEventListener(ev, stopScroll, { capture: true }),
      );
    };
  }, [isOpen]);

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay
          data-modal-dialog="true"
          className="fixed inset-0 z-10000 bg-black/40 backdrop-blur-xs data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        />
        <Dialog.Content
          data-modal-dialog="true"
          onPointerDownOutside={(e) => {
            if (preventCloseOnOutsideClick) {
              e.preventDefault();
            }
          }}
          onEscapeKeyDown={(e) => {
            if (preventCloseOnOutsideClick) {
              e.preventDefault();
            }
          }}
          className={cn(
            'fixed z-10000 flex flex-col bg-white shadow-xl max-sm:inset-0 max-sm:h-full max-sm:w-full max-sm:rounded-none sm:left-1/2 sm:top-1/2 sm:max-h-[90vh] sm:w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-card border border-slate-200/90',
            MAX_WIDTH_MAP[maxWidth],
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            contentClassName,
          )}
        >
          {/* Header */}
          {showHeader ? (
            <div
              className={cn(
                'flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 bg-slate-50/50 sm:rounded-t-card',
                headerClassName,
              )}
            >
              {typeof title === 'string' ? (
                <Dialog.Title
                  className={cn(
                    'text-base font-bold tracking-tight text-slate-900',
                    titleClassName,
                  )}
                >
                  {title}
                </Dialog.Title>
              ) : (
                <Dialog.Title asChild>{title}</Dialog.Title>
              )}
              {showCloseButton && (
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label={trans('Close')}
                    className={cn(
                      'ml-auto cursor-pointer p-1 rounded-tile text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors',
                      closeClassName,
                    )}
                  >
                    <X className="size-4.5" />
                  </button>
                </Dialog.Close>
              )}
            </div>
          ) : (
            <Dialog.Title className="sr-only">
              {typeof title === 'string' ? title : 'Dialog'}
            </Dialog.Title>
          )}

          {/* Content - Scrollable */}
          <div className={cn('flex-1 overflow-y-auto', bodyClassName)}>
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="shrink-0 border-t border-slate-100 px-5 py-3.5 bg-slate-50/30 sm:rounded-b-card">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
