import { useMemo, type FC } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LIMIT_OPTIONS } from '@/constants';
import { useTranslation } from '@/hooks';
import { Select } from '../ui/Select';
import type { TOption } from '@/types';
import { cn } from '@/utils';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  entityLabel?: string;
  pageSizeOptions?: number[];
  /** Tự động ẩn dải chuyển trang khi chỉ có 1 trang duy nhất */
  hideOnSinglePage?: boolean;
  className?: string;
}

/**
 * Thuật toán sinh danh sách trang có dấu 3 chấm (...)
 */
export function generatePaginationItems(
  currentPage: number,
  totalPages: number,
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items: (number | 'ellipsis')[] = [];

  // Luôn có trang 1
  items.push(1);

  if (currentPage > 3) {
    items.push('ellipsis');
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    items.push(i);
  }

  if (currentPage < totalPages - 2) {
    items.push('ellipsis');
  }

  // Luôn có trang cuối
  if (totalPages > 1) {
    items.push(totalPages);
  }

  return items;
}

export const Pagination: FC<PaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  entityLabel,
  pageSizeOptions = LIMIT_OPTIONS,
  hideOnSinglePage = true,
  className,
}) => {
  const { trans } = useTranslation();
  const label = entityLabel ?? trans('results');
  const pageSizeOptionList: TOption[] = useMemo(
    () =>
      pageSizeOptions.map((opt) => ({
        value: opt,
        label: String(opt),
      })),
    [pageSizeOptions],
  );

  if (totalItems <= 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const isSinglePage = totalPages <= 1;

  if (isSinglePage && hideOnSinglePage && totalItems <= pageSizeOptions[0]) {
    return (
      <div
        className={cn(
          'shrink-0 border-t border-border-2 bg-bg-card px-4 py-3 text-xs font-medium text-text-secondary',
          className,
        )}
      >
        <span>
          {trans('Showing')}{' '}
          <strong className="font-bold text-primary-navy">{totalItems}</strong>{' '}
          {label}
        </span>
      </div>
    );
  }

  const paginationItems = generatePaginationItems(currentPage, totalPages);

  return (
    <div
      className={cn(
        '@container shrink-0 border-t border-border-2 bg-bg-card px-4 py-3 text-xs font-medium text-text-secondary',
        className,
      )}
    >
      {/* UI: Respond to the available panel width, not the viewport width. */}
      <div className="flex min-w-0 flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 @3xl:justify-start">
          {onPageSizeChange && (
            <div
              role="group"
              aria-label={trans('Rows per page')}
              className="order-last flex shrink-0 items-center gap-1.5 whitespace-nowrap @3xl:order-first"
            >
              <span className="hidden @lg:inline">{trans('Show')}</span>
              <div className="w-18 shrink-0">
                <Select
                  aria-label={trans('Rows per page')}
                  size="sm"
                  isSearchable={false}
                  menuPlacement="auto"
                  options={pageSizeOptionList}
                  value={pageSizeOptionList.find(
                    (opt) => opt.value === pageSize,
                  )}
                  onChange={(selected) => {
                    if (selected) {
                      onPageSizeChange(Number(selected.value));
                    }
                  }}
                />
              </div>
              <span>{trans('per page')}</span>
            </div>
          )}

          <span className="whitespace-nowrap tabular-nums">
            <strong className="font-semibold text-primary-navy">
              {startItem}–{endItem}
            </strong>
            {' / '}
            {totalItems} {label}
          </span>
        </div>

        {!isSinglePage && (
          <nav
            aria-label={trans('Pagination')}
            className="flex w-full shrink-0 items-center justify-between gap-1 @sm:justify-center @3xl:w-auto"
          >
            <button
              type="button"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="flex h-8 shrink-0 items-center gap-1 rounded-field border border-border-1 px-2.5 text-xs font-medium text-primary-navy transition-colors hover:bg-bg-muted focus-visible:outline-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
              aria-label={trans('Previous page')}
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              <span className="hidden @lg:inline">{trans('Previous')}</span>
            </button>

            <span
              className="px-3 font-semibold text-primary-navy tabular-nums @sm:hidden"
              aria-live="polite"
            >
              {trans('Page {{current}} of {{total}}', {
                current: currentPage,
                total: totalPages,
              })}
            </span>
            <div className="hidden items-center gap-1 @sm:flex">
              {paginationItems.map((item, idx) => {
                if (item === 'ellipsis') {
                  return (
                    <span
                      key={`ellipsis-${idx}`}
                      className="flex h-8 w-7 items-center justify-center text-text-muted select-none text-xs"
                      aria-hidden="true"
                    >
                      ...
                    </span>
                  );
                }

                const isCurrent = item === currentPage;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onPageChange(item)}
                    aria-label={trans('Page {{page}}', { page: item })}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={cn(
                      'flex h-8 min-w-8 items-center justify-center rounded-field px-2 text-xs font-bold border transition-colors focus-visible:outline-2 focus-visible:outline-primary cursor-pointer select-none',
                      isCurrent
                        ? 'border-primary-navy bg-primary-navy text-white shadow-2xs'
                        : 'border-border-1 text-primary-navy hover:bg-bg-muted',
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="flex h-8 shrink-0 items-center gap-1 rounded-field border border-border-1 px-2.5 text-xs font-medium text-primary-navy transition-colors hover:bg-bg-muted focus-visible:outline-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
              aria-label={trans('Next page')}
            >
              <span className="hidden @lg:inline">{trans('Next')}</span>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};
