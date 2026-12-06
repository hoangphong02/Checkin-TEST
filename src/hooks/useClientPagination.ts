import { useMemo } from 'react';
import { DEFAULT_LIMIT, LIMIT_OPTIONS } from '@/constants';

export interface UseClientPaginationOptions<T> {
  /**
   * Danh sách toàn bộ các phần tử sau khi đã qua bộ lọc (Filtered items)
   */
  items: T[];
  /**
   * Số trang hiện tại (1-based index)
   */
  page?: number;
  /**
   * Số lượng bản ghi trên một trang (mặc định DEFAULT_LIMIT = 20)
   */
  limit?: number;
  /**
   * Danh sách tùy chọn số dòng trên trang (mặc định LIMIT_OPTIONS = [10, 20, 50])
   */
  pageSizeOptions?: number[];
  /**
   * Callback khi người dùng chuyển trang
   */
  onPageChange?: (page: number) => void;
  /**
   * Callback khi người dùng thay đổi số lượng bản ghi / trang
   */
  onPageSizeChange?: (limit: number) => void;
}

export interface UseClientPaginationResult<T> {
  /**
   * Mảng dữ liệu đã được cắt (slice) tương ứng với trang hiện tại
   */
  paginatedItems: T[];
  /**
   * Cấu hình phân trang chuẩn để truyền trực tiếp vào component Table
   */
  paginationConfig:
    | {
        pageSize: number;
        currentPage: number;
        totalPages: number;
        totalItems: number;
        pageSizeOptions: number[];
        onPageSizeChange: (limit: number) => void;
        onPageChange: (page: number) => void;
      }
    | false;
  /**
   * Tổng số lượng bản ghi sau lọc
   */
  totalItems: number;
  /**
   * Tổng số trang tính toán được
   */
  totalPages: number;
  /**
   * Trang hiện tại (được clamp trong khoảng [1, totalPages])
   */
  currentPage: number;
}

/**
 * Custom Hook chuẩn hóa việc phân trang dữ liệu phía Client (Client-Side Pagination)
 * Dùng cho các màn hình lấy trọn bộ dữ liệu qua API limit = 0
 */
export function useClientPagination<T>({
  items,
  page = 1,
  limit = DEFAULT_LIMIT,
  pageSizeOptions = LIMIT_OPTIONS,
  onPageChange,
  onPageSizeChange,
}: UseClientPaginationOptions<T>): UseClientPaginationResult<T> {
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;
  const currentPage = Math.min(Math.max(1, page), totalPages);

  // LOGIC: Cắt dữ liệu hiển thị theo trang hiện tại (Client-side slicing)
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * limit;
    return items.slice(startIndex, startIndex + limit);
  }, [items, currentPage, limit]);

  // LOGIC: Memoize cấu hình phân trang chuẩn cho Table component
  const paginationConfig = useMemo(() => {
    if (totalItems <= 0) return false;

    return {
      pageSize: limit,
      currentPage,
      totalPages,
      totalItems,
      pageSizeOptions,
      onPageSizeChange: (newLimit: number) => onPageSizeChange?.(newLimit),
      onPageChange: (newPage: number) => onPageChange?.(newPage),
    };
  }, [
    totalItems,
    limit,
    currentPage,
    totalPages,
    pageSizeOptions,
    onPageSizeChange,
    onPageChange,
  ]);

  return {
    paginatedItems,
    paginationConfig,
    totalItems,
    totalPages,
    currentPage,
  };
}
