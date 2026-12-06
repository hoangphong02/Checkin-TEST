import { type FC } from 'react';
import { CheckIcon } from 'lucide-react';
import { cn } from '@/utils';

export interface CheckboxProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  label?: string;
  labelClassName?: string;
}

export const Checkbox: FC<CheckboxProps> = ({
  checked = false,
  onChange,
  disabled = false,
  className = '',
  label,
  labelClassName = '',
}) => {
  return (
    <label
      className={cn(
        'inline-flex items-center justify-start select-none transition-colors group',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
    >
      <input
        type="checkbox"
        className="sr-only peer"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />

      <div
        className={cn(
          'size-4 rounded-tile flex items-center justify-center transition-all bg-white border shrink-0',
          checked
            ? 'border-primary bg-primary'
            : 'border-slate-300 group-hover:border-slate-400 bg-white',
          'peer-focus-visible:ring-2 peer-focus-visible:ring-primary/30 peer-focus-visible:ring-offset-1',
        )}
      >
        {checked && <CheckIcon className="size-3 text-white stroke-[3]" />}
      </div>

      {label && (
        <span
          className={cn(
            'ml-2 text-xs font-semibold text-slate-700 select-none whitespace-nowrap',
            labelClassName,
          )}
        >
          {label}
        </span>
      )}
    </label>
  );
};
