import { type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/utils';
import { useTranslation } from '@/hooks';

export interface TabItem<TKey extends string = string> {
  key: TKey;
  label: string;
  count?: number;
}

export interface TableToolbarProps<TTab extends string = string> {
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    showClear?: boolean;
  };
  tabs?: {
    activeTab: TTab;
    onChange: (key: TTab) => void;
    items: TabItem<TTab>[];
    className?: string;
  };
  extraActions?: ReactNode;
  className?: string;
}

export function TableToolbar<TTab extends string = string>({
  search,
  tabs,
  extraActions,
  className,
}: TableToolbarProps<TTab>) {
  const { trans } = useTranslation();

  return (
    <div
      className={cn(
        'flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between w-full',
        className,
      )}
    >
      {/* Vế trái: Fuzzy Search Input */}
      {search && (
        <div className="relative w-full xl:w-72 shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            placeholder={search.placeholder ?? trans('Search...')}
            className={cn(
              'w-full h-10 rounded-field border border-slate-200/90 bg-white pl-9.5 pr-8 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary/20 focus:outline-none transition-all shadow-2xs',
              search.className,
            )}
          />
          {search.showClear !== false && search.value && (
            <button
              type="button"
              onClick={() => search.onChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-pill text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title={trans('Clear search')}
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Vế phải: Cụm Filter Tabs dạng Khung Liền & Extra Actions */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between xl:justify-end min-w-0 max-w-full xl:ml-auto">
        {tabs && (
          <div className="flex items-center overflow-x-auto scrollbar-none pb-1 sm:pb-0 min-w-0 max-w-full">
            <div
              className={cn(
                'inline-flex items-center gap-1 p-1 rounded-field border border-slate-200/90 bg-white shadow-2xs shrink-0',
                tabs.className,
              )}
            >
              {tabs.items.map((tab) => {
                const isSelected = tabs.activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => tabs.onChange(tab.key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-tile text-xs font-semibold transition-colors cursor-pointer select-none whitespace-nowrap shrink-0',
                      isSelected
                        ? 'bg-primary-navy text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
                    )}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span
                        className={cn(
                          'flex h-4.5 min-w-4.5 items-center justify-center px-1.5 rounded-pill text-[10px] font-extrabold',
                          isSelected
                            ? 'bg-slate-700 text-white'
                            : 'bg-slate-100 text-slate-600',
                        )}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {extraActions && <div className="shrink-0">{extraActions}</div>}
      </div>
    </div>
  );
}
