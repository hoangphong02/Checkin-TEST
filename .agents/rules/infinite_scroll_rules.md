---
trigger: always_on
---

# QUY CHUẨN INFINITE SCROLL & TÍCH HỢP RTK QUERY (INFINITE SCROLL STANDARDS)

> [!NOTE]
> Tài liệu này chuẩn hóa toàn bộ kiến trúc **Cuộn nạp dữ liệu vô tận (Infinite Scroll)**, **Tách biệt RTK Query Endpoints**, **Cấu hình Cache (`serializeQueryArgs`, `merge`, `forceRefetch`)**, và **Component UI dùng chung `<InfiniteScroll>`** trong dự án **Satek Client FE**.
>
> - Quy chuẩn về **Bảng dữ liệu phân trang độc lập từng trang (Table Pagination)**: xem [`list_page_table_rules.md`](./list_page_table_rules.md).
> - Quy chuẩn về **API Endpoints, Parameter Isolation, Cache Tags & Zero-Mapping**: xem [`api.md`](./api.md).

---

## 1. NGUYÊN TẮC TÁCH BIỆT ENDPOINT (ENDPOINT SEPARATION MANDATE)

### 1.1. Bắt buộc tách 2 Endpoint riêng biệt cho Table vs Infinite Scroll

Khi cùng một tài nguyên dữ liệu (ví dụ: Sản phẩm `Product`, Đơn hàng `Order`, Khách hàng `Customer`) cần được hiển thị ở cả 2 định dạng:
1. **Dạng Bảng phân trang chuẩn (Table Pagination)**: Chuyển trang `1, 2, 3...` thay thế dữ liệu từng trang.
2. **Dạng Cuộn nạp thêm (Infinite Scroll / Load More)**: Tích lũy dồn dữ liệu nối tiếp (`page 1 + page 2 + ...`).

👉 **BẮT BUỘC** phải khai báo **2 query endpoints độc lập** trong cùng API Slice:
* `get{Feature}` -> sinh hook `useGet{Feature}Query` (Dành cho Table / Pagination).
* `getInfinite{Feature}` -> sinh hook `useGetInfinite{Feature}Query` (Dành cho Infinite Scroll / Dropdown / Feeds).

### 1.2. Lý do kiến trúc & Triệt tiêu Anti-Patterns

* **Xung đột cấu trúc Cache (Cache Shape Collision):**
  * Endpoint Table lưu cache đúng 1 trang hiện tại (`data: [20 items]`).
  * Endpoint Infinite Scroll lưu cache dạng mảng tích lũy dồn (`data: [60 items]`).
  * Nếu dùng chung, khi một màn hình mở Table và một modal mở Infinite Scroll, chúng sẽ ghi đè và phá hỏng cấu trúc cache của nhau (bảng dữ liệu bị nối dài bất thường hoặc cuộn bị cắt cụt).
* **Nghiêm cấm cờ `isInfinite: true` (Flag-Driven Anti-Pattern):** Tuyệt đối không dùng chung 1 endpoint rồi truyền thêm cờ `isInfinite: true` và viết hàng loạt lệnh rẽ nhánh `if/else` trong hàm `merge`.
* **Nghiêm cấm trích xuất helper ngoài scope (No External Query Param Wrappers):** Mỗi endpoint bắt buộc phải tự bóc tách và đóng gói tham số truy vấn trực tiếp trên signature của hàm `query` (tuân thủ quy chuẩn Parameter Isolation tại `api.md`).

---

## 2. QUY CHUẨN CẤU HÌNH RTK QUERY CHO INFINITE SCROLL

### 2.1. Cấu hình Chuẩn 3 Yếu tố (`serializeQueryArgs`, `merge`, `forceRefetch`)

Mọi endpoint Infinite Scroll bắt buộc phải có đầy đủ 3 cấu hình sau:

```typescript
export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInfiniteProducts: builder.query<
      PaginatedResponse<ProductData>,
      | (Omit<QueryParams<ProductData>, 'status'> & {
          status?: ProductData['status'] | 'all';
        })
      | void
    >({
      // 1. Signature Parameter Destructuring & Parameter Isolation
      query: ({
        type = 'mailserver',
        status,
        search,
        page = 1,
        limit = DEFAULT_LIMIT,
        ...rest
      } = {}) => {
        const queryParams: QueryParams<ProductData> = {
          ...rest,
          type,
          page,
          limit,
        };
        if (status && status !== 'all') {
          queryParams.status = status;
        }
        if (search?.trim()) {
          queryParams.search = search.trim();
        }
        return {
          url: '/products',
          method: 'GET',
          params: queryParams,
        };
      },

      // 2. serializeQueryArgs: Bỏ qua `page` để toàn bộ các trang cùng filter dùng chung 1 cache entry
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const filters = { ...(queryArgs as QueryParams<ProductData>) };
        delete filters.page;
        return `${endpointName}/${JSON.stringify(filters)}`;
      },

      // 3. merge: Reset khi page 1; Khử trùng lặp ID khi page > 1
      merge: (currentCache, newResponse, { arg }) => {
        const currentPage = (arg as QueryParams<ProductData>)?.page ?? 1;
        if (currentPage === 1) {
          return newResponse;
        }
        // LOGIC: Dùng Set khử trùng lặp ID khi backend nạp lệch trang
        const existingIds = new Set(currentCache.data.map((item) => item.id));
        const uniqueIncoming = newResponse.data.filter(
          (item) => !existingIds.has(item.id),
        );
        currentCache.data.push(...uniqueIncoming);
        currentCache.meta = newResponse.meta;
      },

      // 4. forceRefetch: Kích hoạt query khi số trang thay đổi
      forceRefetch: ({ currentArg, previousArg }) => {
        return (
          (currentArg as QueryParams<ProductData>)?.page !==
          (previousArg as QueryParams<ProductData>)?.page
        );
      },

      // 5. Cache Tags đầy đủ cho từng bản ghi + LIST
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: 'Product' as const,
                id,
              })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),
  }),
});
```

### 2.2. Khử trùng lặp ID bắt buộc (Deduplication Mandate)

Khi người dùng cuộn nhanh hoặc backend có dữ liệu mới chèn vào giữa các lần truy vấn, bản ghi giữa 2 trang có thể bị trùng lặp. Hàm `merge` **bắt buộc** phải sử dụng `Set` để lọc bỏ các bản ghi đã có trong `currentCache.data` trước khi nối tiếp, ngăn chặn triệt để lỗi trùng khóa `key={item.id}` trong React JSX.

---

## 3. QUY CHUẨN COMPONENT UI `<InfiniteScroll>`

### 3.1. Single Source of Truth (SSOT)

* Toàn bộ các giao diện cuộn vô tận trong dự án bắt buộc sử dụng component dùng chung:
  ```typescript
  import { InfiniteScroll } from '@/components/common';
  ```
  *(Được định nghĩa tại `src/components/common/ui/InfiniteScroll.tsx` và re-export qua `@/components/common`).*
* **Native IntersectionObserver:** Component không phụ thuộc vào thư viện bên ngoài; sử dụng phần tử Sentinel trigger ở đáy danh sách và `useRef` lưu `onLoadMore` để loại bỏ rủi ro Stale Closure.

### 3.2. Cơ chế Tự Động Nhận Diện Ngữ Cảnh Cuộn (Context Adaptation)

Component `<InfiniteScroll>` tự động phát hiện ngữ cảnh cuộn của nó:
* Nếu phần tử cha/bọc có thuộc tính CSS `overflow-y-auto` hoặc `scroll`: Tự động gán chính container đó làm `root` của `IntersectionObserver` (cuộn cục bộ trong modal, drawer, sidebar).
* Nếu không: Tự động dùng `root = null` để quan sát theo viewport của trình duyệt (cuộn toàn trang Window).

### 3.3. Cấu hình Props Chuẩn

| Prop | Kiểu dữ liệu | Bắt buộc | Mặc định | Ý nghĩa |
| :--- | :--- | :---: | :---: | :--- |
| `children` | `ReactNode` | Có | - | Danh sách các phần tử hiển thị (cards, items, radio rows...). |
| `hasMore` | `boolean` | Có | - | Còn trang tiếp theo để tải không (`current_page < total_pages`). |
| `isLoading` | `boolean` | Có | - | Trạng thái đang tải dữ liệu (truyền `isFetching` để tránh trigger trùng lặp). |
| `onLoadMore` | `() => void` | Có | - | Callback tăng số trang `setPage(prev => prev + 1)`. |
| `rootMargin` | `string` | Không | `'100px'` | Khoảng đệm tải trước để nạp dữ liệu mượt mà trước khi người dùng chạm đáy. |
| `loader` | `ReactNode` | Không | `<Spinner size={18} />` | Giao diện spinner hiển thị ở chân danh sách khi đang nạp thêm trang. |
| `endMessage` | `ReactNode` | Không | `undefined` | Thông báo hiển thị khi đã nạp hết toàn bộ danh sách (`!hasMore`). |

---

## 4. QUY CHUẨN STATE & LIFECYCLE TẠI CONSUMER COMPONENT

### 4.1. Quản lý State Phân trang & Auto-Reset

* **Khai báo State `page` độc lập:**
  ```typescript
  const [page, setPage] = useState(1);
  ```
* **Tự động Reset `page = 1` khi Bộ lọc hoặc Tìm kiếm thay đổi:**
  Bắt buộc phải có `useEffect` theo dõi từ khóa tìm kiếm đã debounce (`debouncedSearch`) hoặc tab bộ lọc (`status`, `type`) để reset về trang 1:
  ```typescript
  // LOGIC: Tự động reset trang về 1 khi từ khóa tìm kiếm thay đổi
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);
  ```

### 4.2. Tính toán `hasMore` và Callback `handleLoadMore`

```typescript
const {
  data: productsData,
  isLoading: isProductsLoading,
  isFetching: isProductsFetching,
  isError: isProductsError,
} = useGetInfiniteProductsQuery({
  type: 'mailserver',
  status: 'active',
  limit: DEFAULT_LIMIT,
  page,
  ...(debouncedSearch ? { search: debouncedSearch.trim() } : {}),
});

const products = productsData?.data ?? [];
const pagination = productsData?.meta?.pagination;
const hasMore = pagination
  ? pagination.current_page < pagination.total_pages
  : false;

const handleLoadMore = () => {
  if (!isProductsFetching && hasMore) {
    setPage((prev) => prev + 1);
  }
};
```

### 4.3. Bảo toàn Chọn Lựa Mặc định (Initial Selection Guard)

Khi màn hình có logic tự động chọn phần tử đầu tiên (như `defaultProduct` trong form khởi tạo dịch vụ), **bắt buộc phải có guard kiểm tra `page === 1`**:

```typescript
useEffect(() => {
  // QUYỀN/LOGIC: Chỉ gán phần tử mặc định ở lượt tải đầu tiên (page === 1) và chưa có giá trị được chọn
  if (
    isProductsLoading ||
    isProductsError ||
    isSubmitting ||
    productId ||
    page !== 1 ||
    !productsData?.data?.length
  ) {
    return;
  }

  const defaultProduct = productsData.data[0];
  // ... setValues(...)
}, [isProductsLoading, isProductsError, isSubmitting, productId, page, productsData, setValues]);
```
> [!IMPORTANT]
> Nếu thiếu guard `page !== 1`, mỗi khi người dùng cuộn xuống nạp trang 2, 3, hiệu ứng `useEffect` có thể chạy lại và reset mất lựa chọn hiện tại của người dùng!

### 4.4. Cấu trúc JSX Hoàn chỉnh

```tsx
<InfiniteScroll
  role="radiogroup"
  aria-label={trans('Package List')}
  hasMore={hasMore}
  isLoading={isProductsFetching}
  onLoadMore={handleLoadMore}
  className={cn(
    'min-h-0 flex-1 overflow-y-auto pr-1 flex flex-col gap-2',
    error && 'border border-red-400 p-1 rounded-card',
  )}
>
  {products.map((product) => (
    <ProductCard key={product.id} product={product} />
  ))}
</InfiniteScroll>
```

---

## 5. BẢNG CHECKLIST NGHIỆM THU INFINITE SCROLL (QUALITY AUDIT CHECKLIST)

Mọi tính năng sử dụng Infinite Scroll bắt buộc phải kiểm tra đạt 100% các tiêu chí sau:

- [ ] Tách riêng endpoint `getInfinite{Feature}` với endpoint `get{Feature}` của bảng phân trang.
- [ ] Không sử dụng cờ `isInfinite: true` hoặc helper đóng gói query params bên ngoài scope endpoint.
- [ ] `serializeQueryArgs` đã loại bỏ trường `page` khỏi cache key.
- [ ] `merge` reset cache khi `page === 1` và bắt buộc dùng `Set` lọc trùng lặp ID khi `page > 1`.
- [ ] `forceRefetch` kích hoạt chính xác khi `currentArg?.page !== previousArg?.page`.
- [ ] Sử dụng component chuẩn `<InfiniteScroll>` từ `@/components/common` (không cài thêm thư viện ngoài).
- [ ] Consumer component tự động reset `page = 1` khi filter hoặc `debouncedSearch` thay đổi.
- [ ] Truyền `isFetching` vào prop `isLoading` của `<InfiniteScroll>` để chặn trigger API trùng lặp.
- [ ] Các logic tự động chọn giá trị mặc định có guard `page === 1` để không ghi đè khi nạp trang tiếp theo.
- [ ] Kiểm tra lệnh `npm run typecheck`, `npm run lint`, và `npm run build` đạt 0 lỗi.
