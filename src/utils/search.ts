import { removeVietnameseTones } from './string';

/**
 * Fuzzy search kiểm tra chuỗi truy vấn có xuất hiện trong danh sách các trường của đối tượng không
 */
export function fuzzyMatch(
  query: string,
  target: string | number | null | undefined,
): boolean {
  if (!query) return true;
  if (target == null) return false;

  const q = removeVietnameseTones(String(query).toLowerCase().trim());
  const t = removeVietnameseTones(String(target).toLowerCase().trim());

  if (t.includes(q)) return true;

  // Thuật toán so khớp từng ký tự tuần tự (Fuzzy matching)
  let qIdx = 0;
  let tIdx = 0;
  while (qIdx < q.length && tIdx < t.length) {
    if (q[qIdx] === t[tIdx]) {
      qIdx++;
    }
    tIdx++;
  }

  return qIdx === q.length;
}

/**
 * Lọc danh sách items theo từ khóa tìm kiếm trên nhiều trường
 */
export function filterByFuzzySearch<T>(
  items: T[],
  searchTerm: string,
  searchFields: (keyof T | ((item: T) => string | number | undefined | null))[],
): T[] {
  if (!searchTerm.trim()) return items;

  return items.filter((item) => {
    return searchFields.some((field) => {
      const val =
        typeof field === 'function'
          ? field(item)
          : (item as unknown as Record<string, unknown>)[field as string];
      return fuzzyMatch(searchTerm, val as string | number | null | undefined);
    });
  });
}

/**
 * Parse and sanitize string parameter from URL search params
 */
export const parseStringParam = (val: unknown): string | undefined => {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
};

/**
 * Parse positive integer number parameter (page, pageSize, etc.)
 */
export const parseNumberParam = (val: unknown): number | undefined => {
  if (val === null || val === undefined || val === '') return undefined;
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : undefined;
};

/**
 * Parse and validate enum search parameter against allowed union values
 */
export const parseEnumParam = <T extends string>(
  val: unknown,
  validValues: readonly T[],
): T | undefined => {
  if (typeof val === 'string' && validValues.includes(val as T)) {
    return val as T;
  }
  return undefined;
};
