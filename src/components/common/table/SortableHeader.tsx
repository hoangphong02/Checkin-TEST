import { type ReactNode } from 'react';
import { ChevronDown, ChevronsUpDown, ChevronUp } from 'lucide-react';
import { cn, type SortConfig, type SortDirection } from '@/utils';

export interface SortableHeaderProps<TKey = string> {
  label?: string;
  sortKey: TKey;
  sortConfig: SortConfig<TKey>;
  onSort: (key: TKey) => void;
  align?: 'left' | 'center' | 'right';
  className?: string;
  children?: ReactNode;
}

const ALIGN_CLASS_MAP = {
  left: 'justify-start text-left',
  center: 'justify-center text-center',
  right: 'justify-end text-right',
} as const;

/**
 * SortableHeader chuẩn TableUtilities:
 * - Mặc định (chưa sort): ChevronsUpDown (icon 2 đầu ^ và v thanh mảnh màu xám)
 * - Sort ASC (A-Z): ChevronUp (^ đậm)
 * - Sort DESC (Z-A): ChevronDown (v đậm)
 */
export function SortableHeader<TKey = string>({
  label,
  sortKey,
  sortConfig,
  onSort,
  align = 'left',
  className,
  children,
}: SortableHeaderProps<TKey>) {
  const isSorted = sortConfig.key === sortKey && sortConfig.direction !== null;
  const direction: SortDirection = isSorted ? sortConfig.direction : null;

  return (
    <button
      type="button"
      aria-sort={
        direction === 'asc'
          ? 'ascending'
          : direction === 'desc'
            ? 'descending'
            : 'none'
      }
      onClick={() => onSort(sortKey)}
      className={cn(
        'inline-flex items-center gap-1.5 transition-colors cursor-pointer group select-none text-inherit font-inherit',
        ALIGN_CLASS_MAP[align],
        isSorted
          ? 'text-slate-900 font-bold'
          : 'text-slate-500 hover:text-slate-800',
        className,
      )}
    >
      <span>{children ?? label}</span>
      <span className="shrink-0 transition-transform">
        {direction === 'asc' ? (
          <ChevronUp className="size-3.5 text-slate-900 stroke-[2.5]" />
        ) : direction === 'desc' ? (
          <ChevronDown className="size-3.5 text-slate-900 stroke-[2.5]" />
        ) : (
          <ChevronsUpDown className="size-3.5 text-slate-400 group-hover:text-slate-600 transition-colors" />
        )}
      </span>
    </button>
  );
}
