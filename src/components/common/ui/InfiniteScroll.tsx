import {
  useEffect,
  useRef,
  type FC,
  type ReactNode,
  type HTMLAttributes,
} from 'react';
import { Spinner } from './Spinner';
import { cn } from '@/utils';

export interface InfiniteScrollProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  children: ReactNode;
  /** Cờ xác định còn dữ liệu ở các trang tiếp theo hay không */
  hasMore: boolean;
  /** Trạng thái đang tải dữ liệu của trang tiếp theo */
  isLoading: boolean;
  /** Hàm callback kích hoạt tải thêm dữ liệu */
  onLoadMore: () => void;
  /** Khoảng đệm trước khi chạm đáy để kích hoạt tải trước (mặc định 100px) */
  rootMargin?: string;
  /** Phần tử hiển thị khi đang tải dữ liệu (mặc định là Spinner size="sm") */
  loader?: ReactNode;
  /** Thông báo hoặc giao diện hiển thị khi đã tải hết dữ liệu */
  endMessage?: ReactNode;
  /** Cho phép chỉ định phần tử gốc IntersectionObserver (mặc định tự nhận diện) */
  rootElement?: Element | Document | null;
}

/**
 * Component UI InfiniteScroll: Tự động phát hiện khi người dùng cuộn chạm ngưỡng
 * để kích hoạt tải thêm dữ liệu (tương thích cả cuộn container cục bộ và cuộn window).
 */
export const InfiniteScroll: FC<InfiniteScrollProps> = ({
  children,
  hasMore,
  isLoading,
  onLoadMore,
  rootMargin = '100px',
  loader,
  endMessage,
  rootElement,
  className,
  ...restProps
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  // Lưu callback mới nhất để tránh stale closure trong observer
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const container = containerRef.current;
    if (!sentinel || !hasMore || isLoading) return;

    // LOGIC: Tự động xác định observer root là container cục bộ nếu có overflow scroll/auto, ngược lại dùng viewport
    let effectiveRoot: Element | Document | null = rootElement ?? null;
    if (!effectiveRoot && container) {
      const style = window.getComputedStyle(container);
      const isScrollable = /(auto|scroll)/.test(
        style.overflow + style.overflowY,
      );
      if (isScrollable) {
        effectiveRoot = container;
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading) {
          onLoadMoreRef.current();
        }
      },
      {
        root: effectiveRoot,
        rootMargin,
      },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, isLoading, rootMargin, rootElement]);

  return (
    <div ref={containerRef} className={cn(className)} {...restProps}>
      {children}

      {/* Sentinel trigger element ở đáy danh sách */}
      <div
        ref={sentinelRef}
        className="h-1 w-full shrink-0 pointer-events-none opacity-0"
        aria-hidden="true"
      />

      {/* UI: Trạng thái đang tải thêm trang kế tiếp */}
      {isLoading && (
        <div className="flex w-full items-center justify-center py-3 text-slate-400">
          {loader ?? <Spinner size={18} />}
        </div>
      )}

      {/* UI: Thông báo khi đã cuộn hết danh sách */}
      {!hasMore && endMessage && (
        <div className="w-full py-2 text-center text-[11px] text-slate-400">
          {endMessage}
        </div>
      )}
    </div>
  );
};

InfiniteScroll.displayName = 'InfiniteScroll';
