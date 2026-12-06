import { useTranslation } from '@/hooks';
import { cn } from '@/utils';
import { memo, type FC } from 'react';
import { Button, Spinner } from '../ui';
import { DialogWrapper } from './DialogWrapper';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onHide: () => void;
  loading: boolean;
  handleConfirm: () => void;
  label: string;
  message: string;
  danger?: boolean;
}

export const ConfirmDialog: FC<ConfirmDialogProps> = memo(
  ({
    isOpen,
    onHide,
    loading,
    handleConfirm,
    label,
    message,
    danger = false,
  }) => {
    const { trans } = useTranslation();
    return (
      <DialogWrapper
        isOpen={isOpen}
        onClose={onHide}
        showHeader={false}
        maxWidth="md"
        bodyClassName="p-6"
      >
        <div className="flex flex-col gap-2">
          <h2
            className={cn('text-lg font-bold tracking-tight text-slate-900', {
              'text-rose-600': danger,
            })}
          >
            {label}
          </h2>
          <p
            className={cn('text-xs leading-relaxed text-slate-500', {
              'text-rose-700': danger,
            })}
          >
            {message}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="light" disabled={loading} onClick={onHide}>
            {trans('Cancel')}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            type="button"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? <Spinner width={16} color="white" /> : trans('Confirm')}
          </Button>
        </div>
      </DialogWrapper>
    );
  },
);

ConfirmDialog.displayName = 'ConfirmDialog';
