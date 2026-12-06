---
trigger: always_on
---

# QUY CHUẨN API, RTK QUERY & TRUY VẤN DỮ LIỆU (API & RTK QUERY STANDARDS)

> [!NOTE]
> Tài liệu này chuẩn hóa toàn bộ kiến trúc kết nối API, cấu trúc **RTK Query Slices**, kỹ thuật xử lý **Tham số truy vấn (Query Parameters)**, **Cache Tags Invalidation**, và quy tắc **Tiêu thụ dữ liệu API (API Data Consumption)** trong dự án **Satek Client FE**.
>
> - Hướng dẫn chi tiết từng cú pháp query backend (`search`, `searchFields`, `searchDate`, `searchNull`, `include`...): xem cẩm nang [query_guides.md](../guides/query_guides.md).
> - Quy chuẩn về State bộ lọc và phân trang tại màn hình danh sách: xem [list_page_table_rules.md](./list_page_table_rules.md).
> - Quy chuẩn cấu hình endpoint cho Infinite Scroll (`serializeQueryArgs`, `merge`, `forceRefetch`): xem [infinite_scroll_rules.md](./infinite_scroll_rules.md).

---

## 1. NGUYÊN TẮC DỮ LIỆU THẬT & KẾT NỐI API (REAL DATA OVER MOCKS)

### 1.1. 100% API-Driven

- Khi một module hoặc endpoint đã có API backend hoạt động và cung cấp dữ liệu thực tế, bắt buộc toàn bộ luồng hiển thị và nghiệp vụ của frontend phải kết nối trực tiếp với API backend.
- Nghiêm cấm duy trì song song dữ liệu giả lập (mock) và dữ liệu thực tế cho cùng một chức năng, nhằm loại trừ triệt để nguy cơ trôi lệch cấu trúc dữ liệu (**Schema Drift**).

### 1.2. Triệt tiêu Mock mồ côi (Dead Mock Cleanup)

- Bắt buộc phải xóa bỏ các file mock, biến mock hoặc mock helper mồ côi (ví dụ: `INITIAL_MOCK_*`, `mockData`) sau khi chuyển đổi xong sang API thật.
- Tuyệt đối không lưu giữ mã nguồn rác hoặc các dữ liệu fallback giả lập che giấu lỗi API.

---

## 2. TỔ CHỨC MODULE API & QUY TẮC BARREL EXPORT (API SLICE ARCHITECTURE)

### 2.1. Cấu trúc Module tại `src/store/api/`

Mọi API slice đều được khai báo mở rộng từ `baseApi` thông qua cơ chế `injectEndpoints`:

```typescript
import { baseApi } from './baseApi';

export const featureApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ...
  }),
});

export const {
  useGetFeaturesQuery,
  useGetFeatureDetailQuery,
  useCreateFeatureMutation,
} = featureApi;
```

### 2.2. Quy tắc Barrel Export & Cấm Import Sâu

- **Điểm xuất khẩu duy nhất:** File `src/store/api/index.ts` là đầu mối duy nhất re-export toàn bộ hooks và API slices của dự án.
- **Consumer Mandate:** Các component bên ngoài chỉ được phép import thông qua alias đại diện `@/store/api`:
  - _Đúng:_ `import { useGetMailserversQuery } from '@/store/api';`
  - _Sai:_ `import { useGetMailserversQuery } from '@/store/api/emailApi';`

---

## 3. QUY CHUẨN ĐỊNH NGHĨA QUERY ENDPOINTS & THAM SỐ TRUY VẤN (QUERY PARAMS STANDARDS)

### 3.0. Nguồn Sự Thật của Type & Ranh Giới Runtime (Contract-First & Type-Runtime Boundary)

- **Contract-First Mandate:** Kiểu dữ liệu (types) phải bắt nguồn từ contract thực tế của backend (tài liệu API, backend validation rules, Swagger/OpenAPI). Một vài response mẫu trả về từ Postman/browser chỉ dùng để đối chiếu, **không đủ căn cứ để tự suy luận** trường nào bắt buộc, trường nào nullable hoặc union.
- **Phân định rạch ròi 3 khái niệm khác nhau:**
  1.  Trường backend **bắt buộc khi gửi lên (Request validation)**.
  2.  Trường backend **luôn có trong kết quả trả về (Response field)**.
  3.  Trường **chỉ xuất hiện khi có `include` quan hệ** (Optional relation).
- **Không ép type tùy tiện:** Phân biệt rõ `field: string` (luôn có) vs `field: string | null` (có thể null) vs `field?: string` (có thể vắng mặt). Nghiêm cấm tùy tiện thêm `?`, `| string`, `| null` hoặc ép kiểu (`as`) chỉ để "dập lỗi đỏ" TypeScript.
- **TypeScript không lọc dữ liệu lúc chạy (Type Erasure):**
  - Type annotations và generic bị xóa bỏ hoàn toàn khi build JS. Gán `const queryParams: QueryType = params` **KHÔNG hề lọc bỏ các thuộc tính thừa ở runtime** do tính chất tương thích cấu trúc (Structural Typing).
  - `fetchBaseQuery` mặc định chỉ loại bỏ các trường mang giá trị `undefined`. Giá trị `null` sẽ bị chuyển thành chuỗi `"null"`, mảng thành `"a,b"`, và object lồng nhau sẽ thành `"[object Object]"` trên URL query.
  - **Nguyên tắc an toàn:** Không dựa vào type để sanitize URL; chỉ dựng object HTTP params bằng các trường được phép của backend.
- **Định danh Cache RTK Query theo Query Arguments:**
  - RTK Query mặc định sinh cache key dựa trên `endpointName` và tham số truyền vào hook (`queryArgs`), **không dựa trên URL query string sau khi đã xử lý trong hàm `query()`**.
  - Hai lần gọi với `{ status: 'all' }` và `{}` (hoặc `{ search: ' a ' }` và `{ search: 'a' }`) sẽ tạo ra **2 cache entries độc lập**, dù hàm `query()` có thể trả về cùng một URL. Giữ cách truyền args nhất quán từ component/filter state.

### 3.0.1. Chuẩn Hóa Đặt Tên Type Theo Vai Trò Dữ Liệu (DTO & Query Naming SSOT)

Phân định rõ ràng hậu tố theo vai trò dữ liệu (chỉ tách type khi có sự khác biệt thực tế về cấu trúc):

| Vai trò                    | Hậu tố chuẩn                             | Ví dụ minh họa                                                       | Lưu ý kiến trúc                                                                                                                                                                      |
| :------------------------- | :--------------------------------------- | :------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entity DTO từ API**      | `...Data`                                | `OrderData`, `MailServerData`                                        | Phản ánh cấu trúc thực tế backend trả về; không chèn các giá trị bộ lọc UI ảo (`'all'`, `'expiring'`).                                                                               |
| **Gói Response Envelope**  | `ApiResponse<T>`, `PaginatedResponse<T>` | `PaginatedResponse<OrderData>`                                       | Chuẩn dùng chung tại `@/types/api.types.ts`.                                                                                                                                         |
| **Request Body Mutation**  | `...Payload`                             | `CreateOrderPayload`, `UpdateEmailAccountPayload`                    | Dữ liệu đóng gói gửi qua HTTP `POST`, `PUT`, `PATCH`.                                                                                                                                |
| **HTTP Query Parameters**  | `QueryParams<T>` (mặc định)              | `QueryParams<OrderData>`                                             | Dùng generic SSOT khi endpoint chỉ có `page`, `limit`, `search`, `include`, `orderBy` và field primitive của Entity. **Không** tạo `{Feature}QueryParams` chỉ để copy các field này. |
| **HTTP Query đặc thù**     | `...QueryParams` (khi cần)               | inline `{ mailserver_id?: number }`                                  | Chỉ đặt tên/interface mới khi có field **không** nằm trong pagination + Entity (ví dụ `domain_name` trên mailbox).                                                                   |
| **Endpoint Hook Args**     | `Omit` inline (khi cần)                  | `Omit<QueryParams<OrderData>, 'status'> & { status?: ... \| 'all' }` | Tab UI `'all'` / `'expiring'`: mở rộng ngay trên generic endpoint. Không nhét `'all'` vào DTO. Không tạo `{Feature}ListArgs` nếu chỉ thêm `'all'`.                                   |
| **State bộ lọc giao diện** | `...Filters` / `...FormValues`           | `EmailFilterParams`, `CreateMailserverFormState`                     | State màn hình / form. Không phải HTTP params.                                                                                                                                       |

### 3.0.2. Ranh Giới Lưu Trữ Type (SSOT trước, type mới sau)

- **Mặc định:** `QueryParams<T>` từ `@/types`. Không tạo interface mới nếu không có field đặc thù ngoài pagination + primitive của Entity.
- **Tab `'all'`:** `Omit<QueryParams<T>, 'status'> & { status?: T['status'] | 'all' }` ngay tại `builder.query`. Không đẩy type này vào `src/types/`.
- **Field đặc thù 1 endpoint:** khai báo inline (`{ mailserver_id?: number; domain_name?: string }`).
- **`src/types/`:** Entity `...Data`, Envelope, `...Payload` dùng lại, Filter State của trang lớn. Cấm interface sao chép 1-1 của `QueryParams<T>`.

### 3.1. Bóc tách và Cô lập Tham số (Signature Parameter Destructuring & Controlled Rest)

- **Quy định:** Bắt buộc bóc tách các tham số cần tiền xử lý, sanitize hoặc gán giá trị mặc định trực tiếp ngay trên **signature của hàm `query`**:
  ```typescript
  query: ({
    status,
    search,
    include,
    page = 1,
    limit = DEFAULT_LIMIT,
    orderBy = 'id',
    sortedBy = 'desc',
    ...rest
  } = {}) => { ... }
  ```
- **Bản chất kỹ thuật & Phân định ranh giới:**
  - **Bóc tách bắt buộc (Parameter Isolation):** Bóc tách các biến logic đặc thù (như loại bỏ `'all'`, `.trim()` chuỗi search, opt-in `include`, xử lý ID) để tránh rò rỉ giá trị ảo hoặc state UI xuống URL. **Tuyệt đối cấm spread thô toàn bộ `...params` mà không qua bóc tách.**
  - **Sử dụng `...rest` có kiểm soát (Controlled Rest):** Đặt `...rest` ở đầu object `queryParams` để tự động tiếp nhận các tham số RequestCriteria chuẩn (`searchFields`, `searchJoin`, `searchDate`, `searchNull`, `filter`, `skipCache`, các trường Entity) mà không cần phải viết tay hàng loạt câu lệnh `if` thủ công. Sau đó, luôn ghi đè (override) các giá trị mặc định (`page`, `limit`, `orderBy`, `sortedBy`) và các giá trị đã qua xử lý (`status`, `search`).
  - **Tận dụng Lọc Trực Tiếp Theo Trường (Direct Field Filtering via `...rest`):** Nhờ generic `QueryParams<T>` đã bao gồm `Partial<PickPrimitives<T>>`, các tham số lọc trực tiếp theo trường của model (như `name`, `customer_id`, `type`) khi được truyền vào hook sẽ tự động được tiếp nhận qua `...rest` và đưa thẳng xuống URL query parameter (ví dụ `?name=Basic`) mà không cần đóng gói thủ công vào chuỗi `search` hay cấu hình `searchFields`.
  - Mẫu chuẩn:
    ```typescript
    const queryParams: QueryParams<OrderData> = {
      ...rest,
      page,
      limit,
      orderBy,
      sortedBy,
    };
    ```

### 3.2. Kiểu dữ liệu Tham số Truy vấn Nghiêm ngặt (Strict Query Params Typing)

- **Quy định:**
  - Tuyệt đối **KHÔNG** khai báo kiểu tham số truy vấn động dạng `Record<string, any>`.
  - HTTP params mặc định dùng `QueryParams<T>`. `Record<string, string | number>` không phải “strict”. Chỉ tạo type mới khi có field ngoài pagination + Entity.
  - Khi gán giá trị mặc định, luôn sử dụng ES6 default parameters trên signature hoặc Nullish Coalescing (`??`) để không nuốt nhầm số `0` hoặc boolean `false`:
    ```typescript
    const queryParams: QueryParams<OrderData> = {
      ...rest,
      page,
      limit,
    };
    ```

### 3.3. Phân trang Mặc định Chuẩn mực (Pagination Defaults)

- **Quy định:** Mọi endpoint danh sách phân trang bắt buộc phải gán giá trị mặc định cho `page` và `limit` ngay trên signature hàm `query`:
  - `page = 1`
  - `limit = DEFAULT_LIMIT` (import từ `@/constants`, tuyệt đối không hardcode số `20`).

### 3.3.1. Không gắn mặc định `include` tại API slice (Opt-in Eager Loading)

- **Quy định:** Endpoint **không** gán sẵn `include = 'product,items'` hay `include ?? 'customer,items,transaction'`.
- Chỉ gắn `include` vào HTTP params khi caller truyền giá trị. Màn hình nào cần eager load thì màn đó truyền lúc gọi hook.
- **Lý do:** Default `include` làm nặng payload cho mọi chỗ dùng chung một endpoint, kể cả list không cần relation.

```typescript
if (include) {
  queryParams.include = include;
}
```

### 3.4. Loại trừ Trạng thái UI Khỏi Tham số Truy vấn (Filter Status & UI Value Hygiene)

- **Quy định tại API Slice:** Khi người dùng chọn tab hoặc bộ lọc mang giá trị nội bộ của UI (như `'all'`), tuyệt đối không gửi trực tiếp giá trị này lên backend API vì database sẽ tìm bản ghi có `status = 'all'` và trả về mảng rỗng.
- **Xử lý chuẩn trong API Slice:**
  ```typescript
  // LOGIC: Xử lý bộ lọc trạng thái (bỏ qua 'all')
  if (status && status !== 'all') {
    queryParams.status = status;
  }
  ```
- **Quy định SSOT khi gọi Hook tại Component:** 
  - Vì API Slice đã đảm nhiệm việc lọc bỏ `'all'`, tại tầng UI Component chỉ cần truyền **trực tiếp** `status: filters.status` (hoặc `type: filters.type`) vào hook query.
  - **Nghiêm cấm** viết các guard lặp lại ở component như `...(filters.status !== 'all' && { status: filters.status })` hoặc `status: filters.status !== 'all' ? filters.status : undefined`.
- **Adapter Pattern cho Tabs mở rộng:** Khi UI có tab ảo không nằm trong enum backend (như tab `'expiring'`), endpoint nhận union mở rộng và ánh xạ sang đúng cặp tham số backend (ví dụ `status=active` kết hợp `searchDate=...`), tuyệt đối không chèn trực tiếp giá trị ảo này vào DTO backend.

### 3.5. Làm sạch Từ khóa & Đóng gói Tìm kiếm Đa trường (Search Trimming & Encapsulation)

- **Làm sạch từ khóa:** Luôn sử dụng `.trim()` đối với chuỗi tìm kiếm trước khi đưa vào `queryParams` để tránh gửi request chỉ chứa khoảng trắng:
  ```typescript
  const trimmedSearch = search?.trim();
  ```
- **Đóng gói tìm kiếm đa trường (Multi-Field Search Encapsulation):**
  - Khi màn hình cần tìm kiếm đồng thời trên nhiều trường (ví dụ tìm theo cả `profile_name` HOẶC `name`), **toàn bộ logic ghép nối và cấu hình toán tử phải được đóng gói bên trong API Slice**:
    ```typescript
    // LOGIC: Xử lý tìm kiếm mặc định theo cả profile_name HOẶC name
    const trimmedSearch = search?.trim();
    if (trimmedSearch) {
      if (trimmedSearch.includes(':')) {
        queryParams.search = trimmedSearch;
      } else {
        queryParams.search = `profile_name:${trimmedSearch};name:${trimmedSearch}`;
        queryParams.searchFields = 'profile_name:like;name:like';
        queryParams.searchJoin = 'or';
      }
    }
    ```
  - **Lợi ích:** Tầng UI Component hoàn toàn độc lập với chi tiết backend RequestCriteria và chỉ cần truyền `search: debouncedSearch`.

### 3.6. Tích Hợp Các Tham Số Truy Vấn Backend Chuẩn

Khi xây dựng các bộ lọc nâng cao, các endpoint bắt buộc sử dụng chuẩn tham số của backend engine (RequestCriteria):

- `orderBy` & `sortedBy`: Sắp xếp thứ tự (`asc` / `desc`).
- `searchFields`: Chỉ định toán tử so sánh (`=`, `!=`, `>`, `<`, `>=`, `<=`, `like`, `in`, `notin`, `between`).
- `searchJoin`: Ghép nối điều kiện tìm kiếm (`searchJoin=and` - lưu ý backend mặc định là `OR`).
- `searchDate`: Lọc khoảng thời gian (`start,end|field`).
- `searchNull`: Lọc trường rỗng hoặc có giá trị (`field` hoặc `field:not`).
- `searchHas` & `searchInclude`: Lọc theo quan hệ model.
- `include`: Tải kèm model liên kết (Eager Loading). **Opt-in:** chỉ gửi khi caller truyền, không default trong API slice.
- `filter`: Thu hẹp trường dữ liệu trả về (Sparse Fieldsets).
- `skipCache`: Bỏ qua Redis/Memory cache máy chủ.
  _(Xem chi tiết bảng tra cứu và cú pháp tại [query_guides.md](../guides/query_guides.md))._

### 3.7. Chuẩn Hóa Tham Số Lọc Theo Trường Sang `snake_case` (Field-Based Query Params SSOT)

- **Quy định cốt lõi:** Khi endpoint nhận tham số để tìm kiếm hoặc lọc theo trường của model/database backend (như `mailserver_id`, `domain_name`, `customer_id`, `domain_ext`...), tên thuộc tính trong TypeScript generic của query bắt buộc phải sử dụng **`snake_case`** nhất quán:
  - _Đúng:_ `{ mailserver_id?: number; domain_name?: string }`
  - _Sai:_ `{ mailserverId?: number; domainName?: string }`
- **Triệt tiêu hoàn toàn Alias Tương thích Ngược (Zero Backward-Compatibility Aliases):**
  - Nghiêm cấm định nghĩa tham số kép để "hỗ trợ cả hai" kiểu đặt tên:
    ```typescript
    // ❌ SAI: Dirty query params, phá vỡ SSOT và duy trì alias tương thích ngược
    getEmailAccounts: builder.query<
      Response,
      {
        mailserver_id?: number;
        mailserverId?: number;
        domain_name?: string;
        domainName?: string;
      }
    >({
      query: ({ mailserver_id, mailserverId, ...rest } = {}) => {
        const msId = mailserver_id ?? mailserverId; // <-- CẤM fallback
        // ...
      },
    });
    ```
  - _Đúng chuẩn SSOT:_
    ```typescript
    // ✅ ĐÚNG: Chuẩn snake_case duy nhất, không fallback, không alias
    getEmailAccounts: builder.query<
      Response,
      {
        mailserver_id?: number;
        domain_name?: string;
        search?: string;
      } | void
    >({
      query: ({ mailserver_id, domain_name, search, ...rest } = {}) => {
        // ...
      },
    });
    ```
  - Khi tái cấu trúc, bắt buộc chuyển đổi dứt điểm 100% sang `snake_case` ở cả API Slice và toàn bộ các component tiêu thụ.

### 3.8. Vị Trí Khai Báo Kiểu Tham Số (SSOT `QueryParams<T>`)

- **Quy định:**
  - Endpoint list chuẩn: `builder.query<PaginatedResponse<T>, QueryParams<T> | void>`.
  - Có tab `'all'`: `Omit<QueryParams<T>, 'status'> & { status?: T['status'] | 'all' }` ngay trên generic. Không tạo `{Feature}ListArgs` / `{Feature}QueryParams` chỉ vì thêm `'all'`.
  - Field đặc thù không có trên Entity: khai báo inline tại endpoint.
  - Tuyệt đối **không** đẩy one-off interface vào `src/types/`.

### 3.9. Checklist Kiểm Định Endpoint API (Quality Gate Checklist)

Trước khi hoàn thiện endpoint hoặc review PR, bắt buộc tự kiểm tra theo danh sách sau:

- [ ] Tên thuộc tính, kiểu dữ liệu và tính chất optional/nullable có căn cứ từ contract backend thực tế (không đoán mò qua vài mẫu JSON).
- [ ] Bóc tách tham số trực tiếp trên signature hàm `query` kèm ES6 defaults (`page = 1, limit = DEFAULT_LIMIT, orderBy = 'id', sortedBy = 'desc'`).
- [ ] Không tạo alias kép (`camelCase` + `snake_case`) để fallback tương thích ngược; 100% dùng `snake_case` cho trường dữ liệu backend.
- [ ] Giá trị giao diện đặc thù (`'all'`, `'expiring'`) được xử lý triệt để trong hàm `query()`, không để lọt lên URL query string; component chỉ truyền trực tiếp giá trị.
- [ ] Chuỗi tìm kiếm được `.trim()` và kiểm tra độ dài trước khi gắn vào request; logic tìm kiếm đa trường được đóng gói trong API Slice.
- [ ] Không default `include` trong API slice; chỉ gửi khi caller truyền (opt-in).
- [ ] Bóc tách và xử lý triệt để các tham số nghiệp vụ (status, search, include) trước khi truyền ...rest vào HTTP queryParams.
- [ ] `providesTags` cung cấp đầy đủ cả tag bản ghi cụ thể và `{ type: 'Feature', id: 'LIST' }` (kể cả khi danh sách trả về rỗng).
- [ ] Mutations cấu hình `invalidatesTags` đúng phạm vi: `POST` invalidate `'LIST'`, `PATCH`/`PUT`/`DELETE` invalidate cả `{ type: 'Feature', id }` và `'LIST'`.

---

## 4. QUẢN LÝ TOÀN VẸN CACHE TAGS (CACHE TAG INTEGRITY & INVALIDATION)

### 4.1. Cấu trúc Tag Item & Tag LIST

- **Quy định:**
  - Mỗi endpoint query danh sách phải cung cấp cả tag cho từng bản ghi riêng lẻ (phục vụ cập nhật chi tiết) và tag `'LIST'` đại diện cho toàn bộ bảng:
    ```typescript
    providesTags: (result) =>
      result?.data
        ? [
            ...result.data.map(({ id }) => ({
              type: 'Feature' as const,
              id,
            })),
            { type: 'Feature', id: 'LIST' },
          ]
        : [{ type: 'Feature', id: 'LIST' }],
    ```
  - **Toàn vẹn kiểu dữ liệu ID:** Giữ nguyên kiểu dữ liệu tự nhiên của `id` `{ type: 'Feature' as const, id }`. Tuyệt đối không tùy tiện ép kiểu sang chuỗi `String(id)` nếu `id` gốc là kiểu số hoặc union.

### 4.2. Invalidation Chuẩn mực cho Mutations

- **Quy định:**
  - Mọi thao tác Mutation (Thêm mới `POST`, Cập nhật `PUT`/`PATCH`, Xóa `DELETE`, Gia hạn dịch vụ...) bắt buộc phải cấu hình `invalidatesTags` chuẩn xác trong API slice (`aiApi`, `domainApi`, `emailApi`...):
    - Khi thực hiện mutation tạo mới (`POST`): Bắt buộc invalidate tag `{ type: 'Feature', id: 'LIST' }` (hoặc `'Feature'`).
    - Khi cập nhật (`PATCH`/`PUT`), xóa (`DELETE`) hoặc gia hạn dịch vụ: Bắt buộc invalidate cả `{ type: 'Feature', id }` và tag `'LIST'`.
  - **Phạm vi tự động làm mới (Auto Re-fetch Scope):** Cấu hình đúng `invalidatesTags` cho phép RTK Query tự động đánh dấu cache hết hạn và kích hoạt truy vấn lại đối với các endpoint **trong cùng Redux store đang có active subscriptions (đang được mount trên giao diện)** và khớp cache tag, loại trừ việc reload trang thủ công hay dispatch cập nhật lặp lại.
  - **Phân biệt phạm vi Invalidation:**
    - Tag dạng chuỗi đơn giản `'Feature'` sẽ invalidate **toàn bộ cache** mang type đó (cả list và mọi detail).
    - Tag cấu trúc `{ type: 'Feature', id: 'LIST' }` chỉ khớp với các endpoint danh sách cung cấp tag `LIST`, không tự động chạm tới các cache detail độc lập.
    - Quy ước cung cấp và invalidate cả `id` bản ghi + `'LIST'` là chuẩn mực an toàn của dự án để đảm bảo cả bảng dữ liệu và chi tiết luôn đồng bộ.

### 4.3. Phối Hợp Giữa API Mutation và Realtime Sync

- **Quy định:** Theo mô hình Realtime-Primary Sync, khi hệ thống đã có socket event đồng bộ cập nhật dữ liệu, **tuyệt đối không dispatch cập nhật trùng lặp** từ kết quả phản hồi của API mutation để tránh lỗi UI Jitter hoặc Race Condition.

---

## 5. QUY CHUẨN XỬ LÝ RESPONSE & NGUYÊN TẮC ZERO-MAPPING

### 5.1. Triệt tiêu `transformResponse` Thừa Thãi (Zero-Mapping Rule)

- **Nguyên tắc cốt lõi:** Khi API backend đã cung cấp dữ liệu thực tế với cấu trúc rõ ràng (`ApiResponse<T>`, `PaginatedResponse<T>`), ưu tiên định nghĩa endpoint trả về trực tiếp kiểu dữ liệu từ backend thay vì bọc hàm `transformResponse` để ánh xạ (map) dữ liệu.
- **Quy định loại bỏ:** Cân nhắc xóa bỏ hoàn toàn `transformResponse` khi:
  1.  Hàm chỉ làm nhiệm vụ mở gói dữ liệu đơn giản: ví dụ `(res: ApiResponse<T>) => res.data` (thay vào đó, hãy để endpoint trả về `ApiResponse<T>` hoặc `PaginatedResponse<T>`, và tại component đọc trực tiếp qua `data?.data`).
  2.  Hàm chỉ làm nhiệm vụ ánh xạ kiểu (Type Mapping) 1-1 giữa API DTO và Client ViewModel (ví dụ: đổi `snake_case` sang `camelCase` hoặc sao chép các trường dữ liệu giống nhau qua các helper `mapApiXToXItem`).
- **Lợi ích kiến trúc & Ranh giới:**
  - **Triệt tiêu Schema Drift:** Loại bỏ hoàn toàn việc duy trì song song 2 interface cho cùng một thực thể dữ liệu.
  - **Giảm tải bảo trì:** Loại bỏ mapper trung gian giúp giảm một tầng chuyển đổi thủ công khi backend mở rộng. Lưu ý: với DTO được khai báo tĩnh ở frontend, developer vẫn phải cập nhật interface theo contract mới của backend; nguyên tắc zero-mapping cấm mapping response 1-1 thừa thãi, **KHÔNG cấm chuyển đổi bộ lọc UI sang query backend** trong hàm `query()`.
  - **Tối ưu hiệu năng:** Loại bỏ chi phí duyệt mảng (`.map(...)`) và cấp phát object reference mới ở mỗi lượt truy vấn.

### 5.2. Trường Hợp ĐƯỢC PHÉP Giữ Lại `transformResponse`

- Cần thực hiện các thuật toán tái cấu trúc dữ liệu phức tạp mà backend chưa hỗ trợ (ví dụ: chuyển mảng phẳng thành cây phân cấp Tree/Nested Hierarchy, tính toán tổng hợp aggregate đa chiều).
- Bắt buộc xử lý chuẩn hóa dữ liệu đặc thù (ví dụ: parse chuỗi JSON lồng nhau trong trường string thành object có cấu trúc).
- **TypeScript Strict:** Khi bắt buộc phải sử dụng `transformResponse`, phải khai báo kiểu tham số và kiểu trả về tường minh, tuyệt đối cấm ép kiểu cưỡng chế qua `any`.

---

## 6. QUY CHUẨN TIÊU THỤ DỮ LIỆU API TẠI COMPONENT (API CONSUMPTION HYGIENE)

### 6.1. Không Dùng `useMemo` Thừa Thãi Cho API Response

- **Nguyên lý:** Dữ liệu trả về từ hook RTK Query (`data`) đã được lưu trữ trong Redux store với immutable reference. Khi query không có kết quả mới, reference của `data?.data` và `data?.meta?.pagination` được giữ nguyên ổn định giữa các lần render.
- _Sai (Overhead vô nghĩa):_
  ```tsx
  // ❌ useMemo cho property access O(1) chỉ gây tốn bộ nhớ so sánh dependencies
  const apiPagination = useMemo(() => data?.meta?.pagination, [data]);
  const list = useMemo(() => data?.data ?? [], [data]);
  ```
- _Đúng (Clean & Zero Overhead):_
  ```tsx
  // ✅ Đọc trực tiếp, an toàn và sạch sẽ
  const apiPagination = data?.meta?.pagination;
  const list = data?.data ?? [];
  ```

### 6.2. Phân Biệt Trạng Thái `isLoading` và `isFetching`

- **`isLoading`:** Chỉ có giá trị `true` ở **lần đầu tiên** query được gọi khi chưa có cache trong Redux store. Dùng để hiển thị skeleton loading toàn trang.
- **`isFetching`:** Có giá trị `true` **mỗi khi có request mạng đang chạy**, bao gồm cả khi chuyển trang, đổi từ khóa tìm kiếm hoặc đổi tab trạng thái. Dùng để hiển thị spinner trên bảng hoặc thanh loading mỏng.

### 6.3. Null / Undefined Guards

- Luôn chủ động sử dụng toán tử Optional Chaining (`?.`) và Nullish Coalescing (`??`) khi truy xuất các thuộc tính sâu từ API payload (`data?.data?.[0]?.name ?? ''`), ngăn chặn tối đa lỗi `Cannot read property of undefined` gây sập giao diện.

### 6.4. Nguyên tắc Tự trị Component qua RTK Query (Component Autonomy & Prop-Drilling Elimination)

- **Nguyên tắc Tự trị (Component Autonomy):** Mỗi component con (Tab hoặc Step) cần có khả năng tự vận hành độc lập:
  - Nếu không được truyền sẵn dữ liệu thông qua props từ component cha, component con **chủ động gọi RTK Query Hook** tương ứng để lấy dữ liệu thay vì bắt buộc component cha phải fetch toàn bộ rồi truyền props xuống.
  - **Tận dụng Cache & Deduplication:** RTK Query tự động deduplicate các request trùng lặp và phục vụ dữ liệu từ Redux cache nếu thời gian cache còn hiệu lực. Do đó, việc component con tự gọi hook vừa loại trừ triệt để tình trạng truyền props qua quá nhiều tầng (Prop-Drilling), vừa đảm bảo component con có thể đứng độc lập và dễ dàng tái sử dụng ở bất kỳ đâu.
