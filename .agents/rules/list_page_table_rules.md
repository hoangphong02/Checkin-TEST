---
trigger: always_on
---

# QUY CHUẨN TRANG DANH SÁCH, BỘ LỌC & PHÂN TRANG (LIST PAGE & TABLE STANDARDS)

> [!NOTE]
> Tài liệu này chuẩn hóa kiến trúc cho toàn bộ các màn hình **Trang danh sách (List Page)**, **Quản lý bộ lọc (Filter State)**, **Cấu hình phân trang (Pagination)** và **Tabs trạng thái đa ngôn ngữ (i18n Hybrid Pattern)** trong dự án Satek Client FE.
>
> - Toàn bộ quy chuẩn về **API Endpoints, Tham số truy vấn, Cache Tags & Zero-Mapping Rule**: xem [`api.md`](./api.md).
> - Quy chuẩn về **Cuộn nạp dữ liệu vô tận (Infinite Scroll) & Tách biệt RTK Query endpoint**: xem [`infinite_scroll_rules.md`](./infinite_scroll_rules.md).
> - Cẩm nang chi tiết từng tham số truy vấn backend: xem [`query_guides.md`](../guides/query_guides.md).

---

## 1. MÔ HÌNH GỘP STATE BỘ LỌC & HANDLER THỐNG NHẤT (UNIFIED FILTER STATE & AUTO-RESET PAGE)

### 1.1. Cấm phân mảnh State bộ lọc

- **Quy định:** Không khai báo 4–5 `useState` rời rạc (`searchTerm`, `statusFilter`, `page`, `limit`) cho một màn hình danh sách dữ liệu.
- **Giải pháp:** Bắt buộc gom toàn bộ trạng thái truy vấn vào **1 State Object duy nhất** mang tên `filters`.
- _Tránh (Anti-pattern):_
  ```tsx
  // ❌ Rời rạc, khó đồng bộ, gây re-render rải rác
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  ```
- _Đúng (Standard):_
  ```tsx
  // ✅ Gom nhóm thành 1 nguồn chân lý duy nhất (SSOT)
  const [filters, setFilters] = useState({
    search: '',
    status: 'all' as EmailFilterStatus,
    page: 1,
    limit: DEFAULT_LIMIT,
  });
  ```

### 1.2. Hàm `updateFilter` duy nhất & Tự động Reset Trang

- **Quy định:** Không viết các hàm handler riêng lẻ lặp lại logic `setPage(1)`. Bắt buộc chỉ sử dụng **1 hàm `updateFilter` duy nhất** bọc bằng `useCallback`.
- **Cơ chế hoạt động:**
  - Nếu tham số có truyền thuộc tính `page` (thao tác chuyển trang), hàm sẽ giữ nguyên số trang mới.
  - Nếu thay đổi bất kỳ tiêu chí nào khác (`search`, `status`, `limit`), hàm sẽ **tự động reset `page: 1`**.
- _Triển khai mẫu:_
  ```tsx
  const updateFilter = useCallback((updates: Partial<typeof filters>) => {
    setFilters((prev) => ({
      ...prev,
      ...updates,
      page: updates.page ?? 1,
    }));
  }, []);
  ```
- _Kết nối ngắn gọn tại JSX:_
  ```tsx
  // Search:
  onChange: (search) => updateFilter({ search });

  // Tabs trạng thái:
  onChange: (status) => updateFilter({ status });

  // Đổi số dòng / trang:
  onPageSizeChange: (limit: number) => updateFilter({ limit });

  // Chuyển trang:
  onPageChange: (page: number) => updateFilter({ page });
  ```

### 1.3. Bắt buộc Debounce cho ô Tìm kiếm

- **Quy định:** Mọi ô tìm kiếm text đều phải được debounce bằng hook `useDebounce(filters.search, 300)` trước khi gửi tham số vào RTK Query hook.
- _Mục đích:_ Giúp ô input phản hồi gõ phím tức thì nhưng ngăn chặn hoàn toàn việc spam network request khi người dùng đang nhập liệu.

---

## 2. CẤU HÌNH PHÂN TRANG BẢNG (PAGINATION STANDARDS)

### 2.1. Nghiêm cấm Hardcode cấu hình phân trang

- **Quy định:** Kích thước trang mặc định và các lựa chọn số lượng dòng bắt buộc phải import và sử dụng hằng số chuẩn từ `@/constants` (`src/constants/config.ts`):
  - `DEFAULT_LIMIT`: Số dòng mặc định (hiện tại là `20`).
  - `LIMIT_OPTIONS`: Mảng các tùy chọn hiển thị dòng (`[10, 20, 50]`).
- **Cấm:** Hardcode inline các số liệu như `const limit = 20;` hoặc `pageSizeOptions: [10, 20, 50]`.

### 2.2. Bắt buộc Memoize `paginationConfig` cho Server-Side Pagination

- **Vấn đề:** Việc tạo inline object `pagination={{ ... }}` trực tiếp trong JSX của Table sẽ sinh ra một object reference mới ở **tất cả các lần component cha render**, làm vô hiệu hóa cơ chế tối ưu của component bảng bên dưới.
- **Giải pháp:** Bắt buộc gom cấu hình phân trang vào `useMemo` với dependency array chuẩn xác:
  ```tsx
  const paginationConfig = useMemo(() => {
    if (!apiPagination || apiPagination.total <= 0) return false;

    return {
      pageSize: filters.limit,
      currentPage: apiPagination.current_page || filters.page,
      totalPages: apiPagination.total_pages || 1,
      totalItems: apiPagination.total,
      pageSizeOptions: LIMIT_OPTIONS,
      onPageSizeChange: (limit: number) => updateFilter({ limit }),
      onPageChange: (page: number) => updateFilter({ page }),
    };
  }, [apiPagination, filters.page, filters.limit, updateFilter]);
  ```

### 2.3. Quy chuẩn Phân trang Phía Client (`useClientPagination` & `limit: 0`)

- **Bối cảnh áp dụng:** Khi màn hình giao diện cần:
  1. Hiển thị số lượng huy hiệu (Badge Count) đồng thời trên **tất cả các Tab trạng thái** dựa trên toàn bộ tập dữ liệu (thay vì chỉ đếm trên trang hiện tại).
  2. Tìm kiếm tức thì (fuzzy search) trên nhiều trường dữ liệu phức tạp phía Client khi tập dữ liệu có quy mô vừa phải.
- **Quy chuẩn gọi API:** Truyền `limit: 0` vào RTK Query hook để lấy trọn bộ dữ liệu:
  ```tsx
  // LOGIC: Lấy trọn bộ dữ liệu qua limit: 0 để đếm số lượng tab và lọc/phân trang client-side
  const { data, isFetching } = useGetMailserversQuery({
    limit: 0,
  });
  ```
- **Quy chuẩn sử dụng Hook SSOT (`useClientPagination`):**
  - Bắt buộc sử dụng hook chuẩn hóa `useClientPagination` từ `@/hooks`:
    ```tsx
    const { paginatedItems, paginationConfig } = useClientPagination({
      items: filteredMailservers,
      page: filters.page,
      limit: filters.limit,
      onPageChange: (page) => updateFilter({ page }),
      onPageSizeChange: (limit) => updateFilter({ limit }),
    });
    ```
  - **Nghiêm cấm:** Tuyệt đối không tự viết tay logic cắt mảng (`items.slice()`) hay tính toán lại `totalPages`, `currentPage` rời rạc ở từng màn hình/component.

---

## 3. MÔ HÌNH HYBRID CHO TABS LỌC TRẠNG THÁI (FILTER TABS & I18N)

### 3.1. Tách Metadata tĩnh ra ngoài Module Scope

- **Quy định:** Mảng cấu hình các tab (chứa `key` và `label`) phải được định nghĩa tĩnh bên ngoài component (phạm vi module). **Bắt buộc dùng nhãn tiếng Anh (English-as-Identifier)** để `trans()` hoạt động đúng với cơ chế 2-Tier Fallback khi đổi ngôn ngữ:
  ```tsx
  // UI: Metadata tĩnh của Filter Tabs (Module Scope - Hybrid Pattern)
  // QUAN TRỌNG: label phải là English key → trans() sẽ tra cứu bản dịch VI tương ứng
  const FILTER_TAB_CONFIG: readonly {
    key: EmailFilterStatus;
    label: string;
  }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'expiring', label: 'Expiring Soon' },
    { key: 'inactive', label: 'Inactive' },
  ];
  ```
- _Lợi ích:_ Tránh cấp phát lại mảng cấu trúc ở mỗi lượt render của component. Đồng thời các nhãn tiếng Anh là Translation Key chuẩn, hệ thống i18n tự fallback về chính key khi ngôn ngữ là EN mà không cần tạo file `en/{domain}.ts`.

### 3.2. Dịch nhãn động qua `useMemo(..., [trans])`

- **Quy định:** Bên trong component, sử dụng `useMemo` map các `label` qua hàm `trans`:
  ```tsx
  // Filter tabs config with dynamic translation
  const filterTabs: TabItem<EmailFilterStatus>[] = useMemo(
    () =>
      FILTER_TAB_CONFIG.map((tab) => ({
        key: tab.key,
        label: trans(tab.label),
      })),
    [trans],
  );
  ```
- _Lợi ích kép (Dual Benefits):_
  1. **100% Đa ngôn ngữ (i18n):** Khi người dùng đổi ngôn ngữ (`VI` <-> `EN`), `trans` cập nhật và các tab tự động hiển thị đúng ngôn ngữ.
  2. **Tối ưu Reference:** Khi component re-render do tìm kiếm, đổi trang hay chọn tab, `filterTabs` **không bao giờ bị tính toán lại** vì `trans` không đổi.

### 3.3. Tích hợp Huy hiệu Đếm số lượng trên Tab (Tab Badge Counts via All-Data Scanning)

- **Quy định:** Khi tab lọc yêu cầu hiển thị số lượng bản ghi tương ứng (`count`), số lượng này phải được tính toán trên toàn bộ dữ liệu (`limit: 0`) thông qua một vòng lặp quét đơn trong `useMemo`:
  ```tsx
  // LOGIC: Đếm số lượng phần tử cho từng tab và lọc dữ liệu
  const { tabCounts, filteredItems } = useMemo(() => {
    const rawItems = data?.data ?? [];
    const counts: Record<string, number> = { all: rawItems.length };

    for (const item of rawItems) {
      const matchedTabs = getItemTabKeys(item);
      for (const tab of matchedTabs) {
        if (tab !== 'all') {
          counts[tab] = (counts[tab] || 0) + 1;
        }
      }
    }
    // ...
    return { tabCounts: counts, filteredItems: filtered };
  }, [data?.data, filters.status, debouncedSearchTerm]);
  ```
- **Ánh xạ `count` vào `filterTabs`:**
  ```tsx
  const filterTabs: TabItem<EmailFilterStatus>[] = useMemo(
    () =>
      FILTER_TAB_CONFIG.map((tab) => ({
        key: tab.key,
        label: trans(tab.label),
        count: tabCounts[tab.key] ?? 0,
      })),
    [trans, tabCounts],
  );
  ```

---

## 4. VỆ SINH THAM CHIẾU RTK QUERY (RTK QUERY REFERENCE HYGIENE)

- **Không dùng `useMemo` thừa thãi cho thuộc tính API Response:** Dữ liệu từ hook RTK Query (`data?.data`, `data?.meta?.pagination`) đã có immutable reference ổn định từ Redux store. Bắt buộc đọc trực tiếp mà không bọc qua `useMemo` để tránh lãng phí chi phí tính toán dependency array.
- 👉 **Chi tiết quy chuẩn & ví dụ đối chiếu:** Xem tại [`api.md` (Mục 6.1)](./api.md).
