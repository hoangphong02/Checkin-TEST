import { type FC, type MouseEvent, type ReactNode } from 'react';
import { Eye, RefreshCw, Trash2, Edit } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { cn } from '@/utils';

export type RowActionVariant =
  'default' | 'outline' | 'amber' | 'ghost' | 'destructive';

export interface RowActionButtonProps {
  label: string;
  icon?: ReactNode;
  onClick?: (e: MouseEvent) => void;
  to?: string;
  href?: string;
  variant?: RowActionVariant;
  disabled?: boolean;
  className?: string;
  title?: string;
}

const ROW_ACTION_VARIANT_MAP: Record<RowActionVariant, string> = {
  default:
    'bg-primary-navy text-white hover:bg-primary-navy-hover shadow-2xs border-transparent',
  outline:
    'border border-slate-200/90 bg-white text-slate-800 hover:bg-slate-50/80 hover:text-slate-900 shadow-2xs',
  amber:
    'border border-amber-300 bg-amber-50/70 text-amber-800 hover:bg-amber-100/90 shadow-2xs',
  ghost:
    'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  destructive:
    'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 shadow-2xs',
};

export const RowActionButton: FC<RowActionButtonProps> = ({
  label,
  icon,
  onClick,
  to,
  href,
  variant = 'outline',
  disabled = false,
  className,
  title,
}) => {
  const buttonClasses = cn(
    'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold transition-all select-none whitespace-nowrap shrink-0 rounded-pill',
    disabled
      ? 'opacity-40 cursor-not-allowed pointer-events-none'
      : 'cursor-pointer active:scale-[0.98]',
    ROW_ACTION_VARIANT_MAP[variant],
    className,
  );

  const content = (
    <>
      {icon && (
        <span className="size-3.5 shrink-0 flex items-center justify-center text-slate-700">
          {icon}
        </span>
      )}
      <span>{label}</span>
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={buttonClasses} title={title ?? label}>
        {content}
      </Link>
    );
  }

  if (href && !disabled) {
    return (
      <a href={href} className={buttonClasses} title={title ?? label}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={buttonClasses}
      title={title ?? label}
    >
      {content}
    </button>
  );
};

export const ViewDetailButton: FC<
  Omit<RowActionButtonProps, 'label' | 'icon'> & {
    label?: string;
    icon?: ReactNode;
  }
> = ({
  label = 'Chi tiết',
  icon = <Eye className="size-3.5 text-slate-700" />,
  ...props
}) => (
  <RowActionButton label={label} icon={icon} variant="outline" {...props} />
);

export const RenewActionButton: FC<
  Omit<RowActionButtonProps, 'label' | 'icon'> & {
    label?: string;
    icon?: ReactNode;
  }
> = ({
  label = 'Gia hạn',
  icon = <RefreshCw className="size-3.5 text-slate-700" />,
  ...props
}) => (
  <RowActionButton label={label} icon={icon} variant="outline" {...props} />
);

export const EditActionButton: FC<
  Omit<RowActionButtonProps, 'label' | 'icon'> & {
    label?: string;
    icon?: ReactNode;
  }
> = ({
  label = 'Sửa',
  icon = <Edit className="size-3.5 text-slate-700" />,
  ...props
}) => (
  <RowActionButton label={label} icon={icon} variant="outline" {...props} />
);

export const DeleteActionButton: FC<
  Omit<RowActionButtonProps, 'label' | 'icon'> & {
    label?: string;
    icon?: ReactNode;
  }
> = ({
  label = 'Xóa',
  icon = <Trash2 className="size-3.5 text-rose-600" />,
  ...props
}) => (
  <RowActionButton label={label} icon={icon} variant="destructive" {...props} />
);

export const RowActions: FC<{
  children: ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div
    className={cn(
      'flex items-center justify-end gap-2 shrink-0 whitespace-nowrap',
      className,
    )}
  >
    {children}
  </div>
);
