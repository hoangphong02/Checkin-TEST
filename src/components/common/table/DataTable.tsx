import { type ComponentType, type ReactNode } from 'react';
import { FolderSearch } from 'lucide-react';
import { cn } from '@/utils';
import { Pagination, type PaginationProps } from './Pagination';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  headerClassName?: string;
  className?: string;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  render?: (item: T, index: number) => ReactNode;
}

export type DataTablePaginationConfig = Omit<PaginationProps, 'className'>;

export interface DataTableEmptyState {
  icon?: ComponentType<{ className?: string }>;
  title?: string;
  description?: string;
  action?: ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  loading?: boolean;
  loadingRowsCount?: number;
  pagination?: DataTablePaginationConfig | false;
  emptyState?: DataTableEmptyState;
  rowKey?: keyof T | ((item: T, index: number) => string | number);
  rowClassName?: (item: T, index: number) => string;
  onRowClick?: (item: T, index: number) => void;
  showHeader?: boolean;
  headerRowClassName?: string;
  className?: string;
  tableClassName?: string;
}

const ALIGN_CLASS_MAP = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

export function DataTable<T extends object>({
  columns,
  data,
  loading = false,
  loadingRowsCount = 4,
  pagination,
  emptyState,
  rowKey,
  rowClassName,
  onRowClick,
  showHeader = true,
  headerRowClassName,
  className,
  tableClassName,
}: DataTableProps<T>) {
  const EmptyIcon = emptyState?.icon || FolderSearch;
  const emptyTitle = emptyState?.title || 'Không tìm thấy dữ liệu';
  const emptyDescription =
    emptyState?.description || 'Hiện tại chưa có bản ghi nào để hiển thị.';

  const getItemKey = (item: T, index: number): string | number => {
    if (typeof rowKey === 'function') {
      return rowKey(item, index);
    }
    if (rowKey && typeof item === 'object' && item !== null && rowKey in item) {
      return String((item as Record<string, unknown>)[rowKey as string]);
    }
    if ('id' in item && item.id !== undefined) {
      return String((item as { id: unknown }).id);
    }
    return index;
  };

  return (
    <div className={cn('w-full flex flex-col', className)}>
      {/* Table Container */}
      <div className="w-full overflow-x-auto">
        <table
          className={cn('w-full border-collapse text-left', tableClassName)}
        >
          {/* Colgroup if width is specified */}
          {columns.some((col) => col.width !== undefined) && (
            <colgroup>
              {columns.map((col, idx) => (
                <col key={col.key || idx} style={{ width: col.width }} />
              ))}
            </colgroup>
          )}

          {/* Table Header */}
          {showHeader && (
            <thead>
              <tr
                className={cn(
                  'border-b border-slate-100 bg-slate-50',
                  headerRowClassName,
                )}
              >
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'py-2 sm:py-2.5 px-4 whitespace-nowrap table-header-cell',
                      ALIGN_CLASS_MAP[col.align ?? 'left'],
                      col.headerClassName,
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
          )}

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 text-xs">
            {/* Case 1: Loading Skeleton */}
            {loading ? (
              Array.from({ length: loadingRowsCount }).map((_, rIdx) => (
                <tr key={`skeleton-${rIdx}`} className="animate-pulse">
                  {columns.map((col, cIdx) => (
                    <td
                      key={`skeleton-cell-${cIdx}`}
                      className={cn(
                        'py-3.5 px-4',
                        ALIGN_CLASS_MAP[col.align ?? 'left'],
                        col.className,
                      )}
                    >
                      <div
                        className={cn(
                          'h-4 bg-slate-200/80 rounded-tile',
                          cIdx === 0
                            ? 'w-16'
                            : cIdx === columns.length - 1
                              ? 'w-12 ml-auto'
                              : 'w-3/4',
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length > 0 ? (
              /* Case 2: Data Rows */
              data.map((item, index) => {
                const isClickable = Boolean(onRowClick);
                const customRowClass = rowClassName
                  ? rowClassName(item, index)
                  : 'hover:bg-slate-50/70';

                return (
                  <tr
                    key={getItemKey(item, index)}
                    onClick={() => onRowClick && onRowClick(item, index)}
                    className={cn(
                      'transition-colors',
                      isClickable && 'cursor-pointer',
                      customRowClass,
                    )}
                  >
                    {columns.map((col) => {
                      const cellContent = col.render
                        ? col.render(item, index)
                        : (item as Record<string, unknown>)[col.key] !==
                            undefined
                          ? String((item as Record<string, unknown>)[col.key])
                          : null;

                      return (
                        <td
                          key={col.key}
                          className={cn(
                            'py-3.5 px-4',
                            ALIGN_CLASS_MAP[col.align ?? 'left'],
                            col.className,
                          )}
                        >
                          {cellContent}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            ) : (
              /* Case 3: Empty State */
              <tr>
                <td colSpan={columns.length} className="py-12 px-4 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto select-none">
                    <div className="flex size-11 items-center justify-center bg-slate-100 text-slate-400 mb-1 rounded-tile">
                      <EmptyIcon className="size-5.5 stroke-[1.8]" />
                    </div>
                    <span className="text-xs font-bold text-slate-800">
                      {emptyTitle}
                    </span>
                    <p className="text-[11.5px] text-slate-500 leading-relaxed">
                      {emptyDescription}
                    </p>
                    {emptyState?.action && (
                      <div className="mt-2">{emptyState.action}</div>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Case 4: Integrated Pagination */}
      {pagination && data.length > 0 && !loading && (
        <Pagination {...pagination} />
      )}
    </div>
  );
}
