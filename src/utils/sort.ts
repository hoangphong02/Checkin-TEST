export type SortDirection = 'asc' | 'desc' | null;

export interface SortConfig<TKey = string> {
  key: TKey | null;
  direction: SortDirection;
}

/**
 * Tính toán trạng thái sort tiếp theo theo chu trình 3 bước chuẩn TableUtilities:
 * None (chưa sort) -> ASC (tăng dần A-Z) -> DESC (giảm dần Z-A) -> None (reset về mặc định)
 */
export function getNextSortState<TKey = string>(
  current: SortConfig<TKey>,
  targetKey: TKey,
): SortConfig<TKey> {
  if (current.key !== targetKey || current.direction === null) {
    return { key: targetKey, direction: 'asc' };
  }
  if (current.direction === 'asc') {
    return { key: targetKey, direction: 'desc' };
  }
  return { key: null, direction: null };
}

/**
 * So sánh 2 giá trị theo kiểu dữ liệu tương ứng (string / number / date / boolean)
 */
export function compareValues(
  a: unknown,
  b: unknown,
  direction: 'asc' | 'desc',
): number {
  if (a == null && b == null) return 0;
  if (a == null) return direction === 'asc' ? 1 : -1;
  if (b == null) return direction === 'asc' ? -1 : 1;

  // Nếu là Date hoặc chuỗi định dạng DD/MM/YYYY
  if (typeof a === 'string' && typeof b === 'string') {
    const isDatePattern = /^\d{2}\/\d{2}\/\d{4}$/;
    if (isDatePattern.test(a) && isDatePattern.test(b)) {
      const [da, ma, ya] = a.split('/').map(Number);
      const [db, mb, yb] = b.split('/').map(Number);
      const timeA = new Date(ya, ma - 1, da).getTime();
      const timeB = new Date(yb, mb - 1, db).getTime();
      return direction === 'asc' ? timeA - timeB : timeB - timeA;
    }
  }

  // Số
  if (typeof a === 'number' && typeof b === 'number') {
    return direction === 'asc' ? a - b : b - a;
  }

  // Boolean
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    const numA = a ? 1 : 0;
    const numB = b ? 1 : 0;
    return direction === 'asc' ? numA - numB : numB - numA;
  }

  // Chuỗi (hỗ trợ Tiếng Việt có dấu theo locale vn)
  const strA = String(a);
  const strB = String(b);
  const result = strA.localeCompare(strB, 'vi', { sensitivity: 'base' });
  return direction === 'asc' ? result : -result;
}

/**
 * Sắp xếp danh sách dữ liệu dựa trên sortConfig
 */
export function sortData<T>(
  data: T[],
  sortConfig: SortConfig<keyof T | string>,
  customGetter?: (item: T, key: string) => unknown,
): T[] {
  if (!sortConfig.key || !sortConfig.direction) {
    return [...data];
  }

  return [...data].sort((itemA, itemB) => {
    const valA = customGetter
      ? customGetter(itemA, sortConfig.key as string)
      : (itemA as unknown as Record<string, unknown>)[sortConfig.key as string];
    const valB = customGetter
      ? customGetter(itemB, sortConfig.key as string)
      : (itemB as unknown as Record<string, unknown>)[sortConfig.key as string];

    return compareValues(valA, valB, sortConfig.direction!);
  });
}
