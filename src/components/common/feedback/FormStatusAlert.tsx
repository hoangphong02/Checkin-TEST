import { type FC, type ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/utils';

export interface FormStatusAlertProps {
  /** Nội dung thông báo chính */
  message?: ReactNode;
  /** Nội dung con thay thế message */
  children?: ReactNode;
  /** Badge góc phải (e.g. "eKYC Đạt Chuẩn") */
  badgeText?: string;
  /** Biến thể màu */
  variant?: 'success' | 'warning' | 'info' | 'danger';
  /**
   * Kiểu hiển thị:
   * - 'bordered': Viền bo 4 cạnh (mặc định)
   * - 'accent': Vạch đứng nhấn bo tròn cạnh trái theo thiết kế banner thông báo
   */
  styleType?: 'bordered' | 'accent';
  /** Tuỳ chỉnh icon nếu không muốn dùng icon mặc định theo variant */
  icon?: ReactNode;
  className?: string;
}

const ALERT_VARIANT_MAP = {
  success: {
    bordered: {
      container: 'bg-emerald-50/60 border-emerald-200/80 text-emerald-900',
      icon: 'text-emerald-600',
      badge: 'border-emerald-300 bg-white text-emerald-700 font-bold',
    },
    accent: {
      container:
        'bg-emerald-50/60 border-l-4 border-l-emerald-500 text-slate-800',
      icon: 'text-emerald-500',
    },
  },
  warning: {
    bordered: {
      container: 'bg-amber-50/60 border-amber-200/80 text-amber-900',
      icon: 'text-amber-600',
      badge: 'border-amber-300 bg-white text-amber-700 font-bold',
    },
    accent: {
      container: 'bg-amber-50/60 border-l-4 border-l-amber-500 text-slate-800',
      icon: 'text-amber-500',
    },
  },
  info: {
    bordered: {
      container: 'bg-sky-50/60 border-sky-200/80 text-sky-900',
      icon: 'text-sky-600',
      badge: 'border-sky-300 bg-white text-sky-700 font-bold',
    },
    accent: {
      container: 'bg-sky-50/60 border-l-4 border-l-sky-500 text-slate-800',
      icon: 'text-sky-500',
    },
  },
  danger: {
    bordered: {
      container: 'bg-rose-50/60 border-rose-200/80 text-rose-900',
      icon: 'text-rose-600',
      badge: 'border-rose-300 bg-white text-rose-700 font-bold',
    },
    accent: {
      container: 'bg-[#fff5f5] border-l-4 border-l-[#ef4444] text-slate-800',
      icon: 'text-[#ef4444]',
    },
  },
} as const;

export const FormStatusAlert: FC<FormStatusAlertProps> = ({
  message,
  children,
  badgeText,
  variant = 'success',
  styleType = 'bordered',
  icon,
  className,
}) => {
  const currentVariant = ALERT_VARIANT_MAP[variant];
  const content = children ?? message;

  // LOGIC: Tự động ánh xạ icon phù hợp theo từng variant nếu không truyền icon tuỳ biến
  const renderDefaultIcon = () => {
    const iconClass = cn('size-4.5 shrink-0', currentVariant[styleType].icon);
    switch (variant) {
      case 'danger':
        return <AlertCircle className={iconClass} />;
      case 'warning':
        return <AlertTriangle className={iconClass} />;
      case 'info':
        return <Info className={iconClass} />;
      case 'success':
      default:
        return <CheckCircle2 className={iconClass} />;
    }
  };

  const resolvedIcon = icon !== undefined ? icon : renderDefaultIcon();

  // UI: Kiểu thanh thông báo có vạch đứng nhấn cạnh trái (Accent Bar)
  if (styleType === 'accent') {
    return (
      <div
        className={cn(
          'w-full py-3 px-4 transition-all flex items-center gap-2.5',
          currentVariant.accent.container,
          className,
        )}
      >
        {/* Icon */}
        <span className="shrink-0 flex items-center justify-center">
          {resolvedIcon}
        </span>

        {/* Message Content */}
        <div className="flex-1 text-xs sm:text-[13px] leading-normal text-slate-800">
          {content}
        </div>

        {/* Right Badge (Tùy chọn) */}
        {badgeText && (
          <span
            className={cn(
              'inline-flex items-center justify-center border px-3 py-1 text-xs font-bold select-none shrink-0 self-start sm:self-auto shadow-2xs rounded-tile',
              currentVariant.bordered.badge,
            )}
          >
            {badgeText}
          </span>
        )}
      </div>
    );
  }

  // UI: Kiểu thẻ có viền 4 cạnh tiêu chuẩn (Bordered)
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center justify-between gap-3 border p-4 shadow-2xs transition-all rounded-tile',
        currentVariant.bordered.container,
        className,
      )}
    >
      {/* Icon & Message */}
      <div className="flex items-center gap-2.5 text-xs">
        {resolvedIcon}
        <div className="leading-normal">{content}</div>
      </div>

      {/* Right Badge */}
      {badgeText && (
        <span
          className={cn(
            'inline-flex items-center justify-center border px-3 py-1 text-xs font-bold select-none shrink-0 self-start sm:self-auto shadow-2xs rounded-tile',
            currentVariant.bordered.badge,
          )}
        >
          {badgeText}
        </span>
      )}
    </div>
  );
};
