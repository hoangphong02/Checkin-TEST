import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type ComponentType,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '@/hooks';

export interface DetailTabItem<T extends string = string> {
  key: T;
  label: string;
  icon: ComponentType<{ className?: string }>;
  minWidth?: string;
  disabled?: boolean;
  disabledTooltip?: string;
  badge?: ReactNode;
}

export interface DetailTabsProps<T extends string = string> {
  tabs: readonly DetailTabItem<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function DetailTabs<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  ariaLabel,
  className,
}: DetailTabsProps<T>) {
  const { trans } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLButtonElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollability = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    checkScrollability();
    const handleResize = () => checkScrollability();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [checkScrollability]);

  useEffect(() => {
    const container = containerRef.current;
    const activeTabEl = activeTabRef.current;
    if (!container || !activeTabEl) return;

    // Chỉ cuộn container nếu danh sách tab thực sự bị tràn ngang (overflow)
    if (container.scrollWidth > container.clientWidth) {
      const tabLeft = activeTabEl.offsetLeft;
      const tabWidth = activeTabEl.offsetWidth;
      const containerWidth = container.clientWidth;
      const targetScrollLeft = tabLeft - containerWidth / 2 + tabWidth / 2;

      container.scrollTo({
        left: Math.max(0, targetScrollLeft),
        behavior: 'smooth',
      });
    }
  }, [activeTab]);

  const handleScroll = (direction: 'left' | 'right') => {
    const el = containerRef.current;
    if (!el) return;
    const scrollAmount = 240;
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div
      className={cn(
        'relative group w-full border border-slate-200/90 bg-white rounded-xl shadow-2xs p-1 select-none',
        className,
      )}
    >
      {/* Nút cuộn trái khi bị tràn */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => handleScroll('left')}
          aria-label={trans('Scroll tabs left')}
          className="absolute left-1.5 top-1/2 -translate-y-1/2 z-20 size-8 bg-white/95 backdrop-blur-xs border border-slate-200 shadow-md flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-white cursor-pointer transition-all hover:scale-105 rounded-full"
        >
          <ChevronLeft className="size-4 stroke-[2.5]" />
        </button>
      )}

      {/* Tabs Container */}
      <div
        ref={containerRef}
        onScroll={checkScrollability}
        className="w-full overflow-x-auto no-scrollbar scrollbar-none scroll-smooth touch-pan-x"
      >
        <nav
          role="tablist"
          aria-label={
            ariaLabel ? trans(ariaLabel) : trans('Configuration tabs')
          }
          className="flex w-full min-w-max items-center gap-1.5"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const Icon = tab.icon;

            return (
              <button
                key={tab.key}
                ref={isActive ? activeTabRef : null}
                role="tab"
                aria-selected={isActive}
                aria-disabled={tab.disabled}
                tabIndex={isActive ? 0 : -1}
                type="button"
                disabled={tab.disabled}
                title={tab.disabledTooltip || undefined}
                onClick={() => {
                  if (tab.disabled) return;
                  onTabChange(tab.key);
                }}
                className={cn(
                  'flex flex-1 shrink-0 items-center justify-center text-center gap-2 h-10 px-4 sm:px-5 text-xs sm:text-[13px] font-semibold rounded-lg transition-colors duration-150 select-none whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-900',
                  tab.minWidth,
                  tab.disabled
                    ? 'opacity-50 cursor-not-allowed text-slate-400 hover:bg-transparent hover:text-slate-400'
                    : isActive
                      ? 'bg-slate-900 text-white shadow-xs cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer',
                )}
              >
                <Icon
                  className={cn(
                    'size-4 shrink-0 transition-colors',
                    tab.disabled
                      ? 'text-slate-300'
                      : isActive
                        ? 'text-amber-400'
                        : 'text-slate-400',
                  )}
                  aria-hidden="true"
                />
                <span className="tracking-tight whitespace-nowrap">
                  {trans(tab.label)}
                </span>
                {tab.badge}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Nút cuộn phải khi bị tràn */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => handleScroll('right')}
          aria-label={trans('Scroll tabs right')}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 size-8 bg-white/95 backdrop-blur-xs border border-slate-200 shadow-md flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-white cursor-pointer transition-all hover:scale-105 rounded-full"
        >
          <ChevronRight className="size-4 stroke-[2.5]" />
        </button>
      )}
    </div>
  );
}
