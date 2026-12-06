import { Fragment, isValidElement, type FC, type ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { cn } from '@/utils';

export interface PageHeaderAction {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  to?: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'orange';
  className?: string;
}

export interface BreadcrumbItem {
  label: string;
  to?: string;
  href?: string;
}

export interface PageHeaderProps {
  /** Subtitle / Eyebrow text (e.g. "QUẢN TRỊ TÊN MIỀN") */
  eyebrow?: string;
  /** Danh sách breadcrumbs thay cho eyebrow nếu là trang chi tiết/nested */
  breadcrumbs?: BreadcrumbItem[];
  /** Tiêu đề chính của trang (e.g. "Danh sách miền") */
  title: string;
  /** Badge nhỏ hiển thị cạnh tiêu đề (ví dụ số lượng, trạng thái) */
  titleBadge?: ReactNode;
  /** Mô tả ngắn dưới tiêu đề */
  description?: string;
  /** Cấu hình nút hành động chính góc phải hoặc custom ReactNode */
  action?: PageHeaderAction | ReactNode;
  /** Căn chỉnh trục dọc của cụm action so với tiêu đề ('start' | 'center') */
  alignAction?: 'start' | 'center';
  /** Các nút bổ sung hoặc filter phụ nếu có */
  children?: ReactNode;
  className?: string;
}

const ACTION_VARIANT_MAP = {
  primary: 'bg-primary-navy hover:bg-primary-navy-hover text-white shadow-2xs',
  orange: 'bg-primary hover:bg-primary-hover text-white shadow-2xs',
  secondary:
    'bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200/80 shadow-2xs',
  outline:
    'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 shadow-2xs',
  ghost: 'bg-transparent hover:bg-slate-100 text-slate-700',
} as const;

export const PageHeader: FC<PageHeaderProps> = ({
  eyebrow,
  breadcrumbs,
  title,
  titleBadge,
  description,
  action,
  alignAction = 'center',
  children,
  className,
}) => {
  const renderAction = () => {
    if (!action) return null;

    if (isValidElement(action)) {
      return action;
    }

    const act = action as PageHeaderAction;
    const variantStyles = ACTION_VARIANT_MAP[act.variant ?? 'primary'];

    const buttonContent = (
      <>
        {act.icon ? (
          <span className="size-4 shrink-0 flex items-center justify-center">
            {act.icon}
          </span>
        ) : (
          <Plus className="size-4 stroke-[2.5]" />
        )}
        <span>{act.label}</span>
      </>
    );

    const buttonClass = cn(
      'inline-flex items-center justify-center gap-2 h-10 rounded-field px-4.5 text-xs font-bold transition-all cursor-pointer select-none whitespace-nowrap active:scale-[0.98]',
      variantStyles,
      act.className,
    );

    if (act.to) {
      return (
        <Link to={act.to} className={buttonClass}>
          {buttonContent}
        </Link>
      );
    }

    if (act.href) {
      return (
        <a href={act.href} className={buttonClass}>
          {buttonContent}
        </a>
      );
    }

    return (
      <button type="button" onClick={act.onClick} className={buttonClass}>
        {buttonContent}
      </button>
    );
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:justify-between',
        alignAction === 'start' ? 'sm:items-start' : 'sm:items-center',
        className,
      )}
    >
      {/* Cụm Tiêu đề & Mô tả */}
      <div className="flex flex-col">
        {/* Eyebrow hoặc Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 page-eyebrow mb-1"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <Fragment key={idx}>
                  {crumb.to && !isLast ? (
                    <Link
                      to={crumb.to}
                      className="hover:text-slate-600 transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : crumb.href && !isLast ? (
                    <a
                      href={crumb.href}
                      className="hover:text-slate-600 transition-colors"
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span className={isLast ? 'text-slate-700' : ''}>
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && <span className="text-slate-300">/</span>}
                </Fragment>
              );
            })}
          </nav>
        ) : eyebrow ? (
          <span className="page-eyebrow mb-1">{eyebrow}</span>
        ) : null}

        {/* Title & Optional Title Badge */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="page-title text-2xl md:text-2xl">{title}</h1>
          {titleBadge && <div className="shrink-0">{titleBadge}</div>}
        </div>

        {/* Description */}
        {description && (
          <p className="page-subtitle mt-1 leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {/* Cụm Nút Hành Động Góc Phải */}
      {(action || children) && (
        <div className="flex flex-wrap items-center gap-3 shrink-0 sm:pt-0.5">
          {children}
          {renderAction()}
        </div>
      )}
    </div>
  );
};
