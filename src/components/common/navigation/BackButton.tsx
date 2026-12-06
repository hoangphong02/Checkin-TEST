import { type FC } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/utils';

export interface BackButtonProps {
  /** Nhãn hiển thị, ví dụ: "Về danh sách", "Quay lại" */
  label?: string;
  /** Đường dẫn điều hướng cụ thể (e.g. "/domains", "/hosting", "/orders") */
  to?: string;
  /** Kiểu hiển thị: dạng nút bấm (button) hoặc dạng text link (link) */
  variant?: 'button' | 'link';
  /** Callback tùy biến khi click */
  onClick?: () => void;
  className?: string;
}

export const BackButton: FC<BackButtonProps> = ({
  label = 'Quay lại',
  to,
  variant = 'button',
  onClick,
  className,
}) => {
  const content =
    variant === 'link' ? (
      <>
        <ChevronLeft className="size-4 text-slate-400 group-hover:text-slate-700 transition-transform group-hover:-translate-x-0.5 duration-150" />
        <span>{label}</span>
      </>
    ) : (
      <>
        <ChevronLeft className="size-4 text-slate-500 group-hover:text-slate-800 transition-transform group-hover:-translate-x-0.5 duration-150 stroke-[2.5]" />
        <span>{label}</span>
      </>
    );

  const buttonClasses =
    variant === 'link'
      ? cn(
          'group inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer select-none focus-visible:outline-hidden rounded-tile',
          className,
        )
      : cn(
          'group inline-flex items-center gap-1.5 border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 hover:text-slate-900 transition-all shadow-2xs cursor-pointer select-none whitespace-nowrap focus-visible:outline-hidden h-10 rounded-field px-4 text-xs font-bold active:scale-[0.98]',
          className,
        );

  if (to && !onClick) {
    return (
      <Link to={to} className={buttonClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick || (() => window.history.back())}
      className={buttonClasses}
    >
      {content}
    </button>
  );
};
