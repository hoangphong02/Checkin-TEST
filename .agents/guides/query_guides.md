# CẨM NANG TRUY VẤN API (API QUERY GUIDES)

> [!NOTE]
> Tài liệu này hướng dẫn chi tiết cách sử dụng và kết hợp các tham số truy vấn (Query Parameters) khi gọi API backend trong dự án **Satek Client FE**.
>
> Hệ thống backend xây dựng trên nền tảng **RequestCriteria / Repository Pattern**, hỗ trợ các khả năng truy vấn linh hoạt như tìm kiếm đa cột, toán tử so sánh, lọc quan hệ, khoảng ngày, sắp xếp, eager loading và sparse fieldsets.

---

## 1. BẢNG TRA CỨU NHANH THEO NGHIỆP VỤ (QUERY DECISION MATRIX)

| Tình huống / Nghiệp vụ (Use Case)                | Tham số sử dụng       | Cú pháp chuẩn                        | Ví dụ URL                                                           |
| :----------------------------------------------- | :-------------------- | :----------------------------------- | :------------------------------------------------------------------ |
| **Phân trang danh sách**                         | `page`, `limit`       | `page=1&limit=20`                    | `/v1/mailservers?page=1&limit=20`                                   |
| **Sắp xếp thứ tự danh sách**                     | `orderBy`, `sortedBy` | `orderBy=field&sortedBy=asc\|desc`   | `/v1/mailservers?orderBy=created_at&sortedBy=desc`                  |
| **Lấy dữ liệu ngẫu nhiên**                       | `isRandom`            | `isRandom=1`                         | `/v1/products?isRandom=1&limit=4`                                   |
| **Tìm kiếm từ khóa chung (Tất cả cột)**          | `search`              | `search=keyword`                     | `/v1/mailservers?search=satek`                                      |
| **Tìm kiếm trên một trường xác định**            | `search`              | `search=field:keyword`               | `/v1/mailservers?search=domain_name:satek.vn`                       |
| **Tìm kiếm nhiều trường kết hợp**                | `search`              | `search=field1:kw1;field2:kw2`       | `/v1/mailservers?search=domain_name:satek;ip:1.1.1.1`               |
| **Chỉ định toán tử so sánh cho trường**          | `searchFields`        | `searchFields=field:operator`        | `/v1/users?search=age:18&searchFields=age:>=`                       |
| **Ghép nối điều kiện tìm kiếm bằng AND**         | `searchJoin`          | `searchJoin=and`                     | `/v1/users?search=age:18;role:admin&searchJoin=and`                 |
| **Ghép nối điều kiện tìm kiếm bằng OR**          | `searchJoin`          | `searchJoin=or` (mặc định)           | `/v1/users?search=name:a;name:b`                                    |
| **Lọc sau một mốc ngày (>= Start)**              | `searchDate`          | `searchDate=YYYY-MM-DD`              | `/v1/orders?searchDate=2026-01-01`                                  |
| **Lọc trước một mốc ngày (<= End)**              | `searchDate`          | `searchDate=,YYYY-MM-DD`             | `/v1/orders?searchDate=,2026-01-31`                                 |
| **Lọc trong khoảng ngày (Between)**              | `searchDate`          | `searchDate=start,end`               | `/v1/orders?searchDate=2026-01-01,2026-01-31`                       |
| **Lọc ngày trên trường cụ thể**                  | `searchDate`          | `searchDate=start,end\|field`        | `/v1/mailservers?searchDate=2026-03-01,2026-03-31\|expiration_date` |
| **Lọc trường rỗng (IS NULL)**                    | `searchNull`          | `searchNull=field`                   | `/v1/users?searchNull=birthday`                                     |
| **Lọc trường có giá trị (IS NOT NULL)**          | `searchNull`          | `searchNull=field:not`               | `/v1/users?searchNull=phone:not`                                    |
| **Lọc có quan hệ liên kết (Has)**                | `searchHas`           | `searchHas=relation`                 | `/v1/posts?searchHas=comments`                                      |
| **Lọc không có quan hệ liên kết (Doesn't Have)** | `searchHas`           | `searchHas=relation:not`             | `/v1/posts?searchHas=comments:not`                                  |
| **Lọc theo giá trị của bảng quan hệ**            | `searchInclude`       | `searchInclude=relation:field,value` | `/v1/orders?searchInclude=customer:type,vip`                        |
| **Tải kèm bảng liên kết (Eager Loading)**        | `include`             | `include=rel1,rel2`                  | `/v1/mailservers?include=product,customer`                          |
| **Thu hẹp trường trả về (Sparse Fieldsets)**     | `filter`              | `filter=field1;field2`               | `/v1/customers?filter=id;name;email`                                |
| **Bỏ qua Cache máy chủ (Bypass Cache)**          | `skipCache`           | `skipCache=true`                     | `/v1/mailservers?skipCache=true`                                    |
| **Lọc trực tiếp theo trường Model**              | `[fieldName]`         | `name=keyword`, `status=active`      | `/v1/products?name=Basic&status=active`                             |

---

## 2. CHI TIẾT CÚ PHÁP & CƠ CHẾ TỪNG THAM SỐ (QUERY MECHANICS)

### 2.1. Phân Trang: `page` & `limit`

- **Ý nghĩa:** Kiểm soát số trang và số lượng bản ghi trả về mỗi trang.
- **Cú pháp:** `page=[number]&limit=[number]`
- **Cấu trúc dữ liệu trả về trong `meta.pagination`:**
  ```json
  {
    "data": [ ... ],
    "meta": {
      "pagination": {
        "total": 120,
        "count": 20,
        "per_page": 20,
        "current_page": 1,
        "total_pages": 6,
        "links": {
          "next": "/v1/mailservers?page=2"
        }
      }
    }
  }
  ```

---

### 2.2. Sắp Xếp & Lấy Ngẫu Nhiên: `orderBy`, `sortedBy` & `isRandom`

- **`orderBy`:** Tên trường trong database cần sắp xếp (ví dụ: `created_at`, `expiration_date`, `price`).
- **`sortedBy`:** Chiều sắp xếp:
  - `asc`: Tăng dần (A-Z, cũ nhất đến mới nhất). Mặc định nếu không truyền.
  - `desc`: Giảm dần (Z-A, mới nhất đến cũ nhất).
- **`isRandom`:** Truyền `isRandom=1` để lấy ngẫu nhiên bản ghi (phù hợp widget gợi ý, banner).
- **Ví dụ:**
  ```text
  // Sắp xếp đơn hàng mới nhất lên đầu:
  /v1/orders?orderBy=created_at&sortedBy=desc

  // Lấy 4 sản phẩm ngẫu nhiên:
  /v1/products?isRandom=1&limit=4
  ```

---

### 2.3. Tìm Kiếm: `search`

Tham số `search` hỗ trợ nhiều mức độ lọc:

1.  **Tìm kiếm chung trên tất cả các cột được backend cho phép:**
    ```text
    /v1/mailservers?search=satek
    ```
2.  **Tìm nhiều từ khóa cùng lúc (ngăn cách bởi dấu chấm phẩy `;`):**
    ```text
    /v1/mailservers?search=keyword1;keyword2
    ```
3.  **Tìm kiếm đích danh trên một trường cụ thể (`field:keyword`):**
    ```text
    /v1/mailservers?search=domain_name:satek.vn
    ```
4.  **Tìm kiếm trên nhiều trường khác nhau:**
    ```text
    /v1/mailservers?search=domain_name:satek;ip:192.168.1.1
    ```

---

### 2.4. Toán Tử So Sánh Nâng Cao: `searchFields`

Mặc định khi tìm theo trường, backend thường so sánh bằng (`=`) hoặc `like` tùy cấu hình model. Tham số `searchFields` cho phép frontend chỉ định chính xác toán tử so sánh cho từng trường.

- **Cú pháp:** `searchFields=field1:operator;field2:operator`
- **Danh sách các toán tử hỗ trợ:**

|  Toán tử  | Ý nghĩa              | Ví dụ cú pháp URL                                  | Diễn giải truy vấn                      |
| :-------: | :------------------- | :------------------------------------------------- | :-------------------------------------- |
|    `=`    | Bằng chính xác       | `search=status:active&searchFields=status:=`       | `WHERE status = 'active'`               |
|   `!=`    | Khác / Không bằng    | `search=status:deleted&searchFields=status:!=`     | `WHERE status != 'deleted'`             |
|    `>`    | Lớn hơn              | `search=age:18&searchFields=age:>`                 | `WHERE age > 18`                        |
|   `>=`    | Lớn hơn hoặc bằng    | `search=price:100000&searchFields=price:>=`        | `WHERE price >= 100000`                 |
|    `<`    | Nhỏ hơn              | `search=age:60&searchFields=age:<`                 | `WHERE age < 60`                        |
|   `<=`    | Nhỏ hơn hoặc bằng    | `search=price:500000&searchFields=price:<=`        | `WHERE price <= 500000`                 |
|  `like`   | Khớp chuỗi tương đối | `search=name:john&searchFields=name:like`          | `WHERE name LIKE '%john%'`              |
|   `in`    | Nằm trong tập hợp    | `search=role:admin,manager&searchFields=role:in`   | `WHERE role IN ('admin', 'manager')`    |
|  `notin`  | Không nằm trong tập  | `search=role:guest,banned&searchFields=role:notin` | `WHERE role NOT IN ('guest', 'banned')` |
| `between` | Nằm trong khoảng     | `search=age:18,30&searchFields=age:between`        | `WHERE age BETWEEN 18 AND 30`           |

---

### 2.5. Ghép Nối Logic Điều Kiện: `searchJoin`

> [!WARNING]
> **CƠ CHẾ MẶC ĐỊNH LÀ `OR`:** Khi truyền nhiều điều kiện trong `search` (ví dụ `search=field1:val1;field2:val2`), backend **mặc định sử dụng phép `OR`**.
> Để tìm kiếm thỏa mãn **đồng thời tất cả các điều kiện (`AND`)**, bạn **bắt buộc** phải truyền thêm:
> `&searchJoin=and`

- **Mặc định (`OR`):**
  ```text
  /v1/users?search=age:17;email:john@gmail.com
  // SQL: WHERE age = 17 OR email = 'john@gmail.com'
  ```
- **Chỉ định `AND`:**
  ```text
  /v1/users?search=age:17;email:john@gmail.com&searchJoin=and
  // SQL: WHERE age = 17 AND email = 'john@gmail.com'
  ```

---

### 2.6. Lọc Khoảng Thời Gian / Ngày Tháng: `searchDate`

Chuyên dụng để lọc các trường kiểu Date hoặc Timestamp mà không cần dùng `searchFields=between`.

- **Cú pháp tổng quát:** `searchDate=[start],[end]|[field]`
- **Các cách dùng:**
  1.  **Từ ngày X trở đi (`>= start`):**
      ```text
      /v1/orders?searchDate=2026-01-01
      // SQL: WHERE created_at >= '2026-01-01 00:00:00'
      ```
  2.  **Đến hết ngày Y (`<= end` - lưu ý dấu phẩy ở đầu):**
      ```text
      /v1/orders?searchDate=,2026-01-31
      // SQL: WHERE created_at <= '2026-01-31 23:59:59'
      ```
  3.  **Trong khoảng từ ngày X đến ngày Y:**
      ```text
      /v1/orders?searchDate=2026-01-01,2026-01-31
      // SQL: WHERE created_at BETWEEN '2026-01-01 00:00:00' AND '2026-01-31 23:59:59'
      ```
  4.  **Chỉ định trường ngày cần lọc qua ký tự `|` (mặc định là `created_at`):**
      ```text
      /v1/mailservers?searchDate=2026-03-01,2026-03-31|expiration_date
      // SQL: WHERE expiration_date BETWEEN '2026-03-01 00:00:00' AND '2026-03-31 23:59:59'
      ```

---

### 2.7. Lọc Trường Rỗng / Có Dữ Liệu: `searchNull`

Dùng để lọc các bản ghi có giá trị `NULL` hoặc `NOT NULL`.

- **Kiểm tra `IS NULL`:** `searchNull=field`
  ```text
  /v1/users?searchNull=birthday
  // SQL: WHERE birthday IS NULL
  ```
- **Kiểm tra `IS NOT NULL`:** `searchNull=field:not`
  ```text
  /v1/users?searchNull=phone:not
  // SQL: WHERE phone IS NOT NULL
  ```
- **Kết hợp nhiều trường:**
  ```text
  /v1/users?searchNull=birthday;phone:not
  // SQL: WHERE birthday IS NULL AND phone IS NOT NULL
  ```

---

### 2.8. Lọc Theo Quan Hệ: `searchHas` & `searchInclude`

#### A. `searchHas` (Kiểm tra sự tồn tại của quan hệ)

- **Có quan hệ (`WHERE HAS`):**
  ```text
  /v1/posts?searchHas=comments
  // Lấy các bài viết có ít nhất 1 comment
  ```
- **Không có quan hệ (`WHERE DOESNT HAVE`):**
  ```text
  /v1/posts?searchHas=comments:not
  // Lấy các bài viết chưa có comment nào
  ```
- **Kết hợp:**
  ```text
  /v1/posts?searchHas=comments;category:not
  ```

#### B. `searchInclude` (Lọc theo thuộc tính của bảng quan hệ)

- **Cú pháp:** `searchInclude=relation:field,value`
- **Ví dụ:**
  ```text
  /v1/orders?searchInclude=customer:type,vip
  // Lấy các đơn hàng của khách hàng có type = 'vip'
  ```

---

### 2.9. Tải Kèm Dữ Liệu Liên Kết (Eager Loading): `include`

- **Ý nghĩa:** Yêu cầu backend nhúng thêm dữ liệu từ các bảng quan hệ liên quan trong cùng 1 request để tránh N+1 Query.
- **Cú pháp:** `include=relation1,relation2` (ngăn cách bằng dấu phẩy `,`).
- **Ví dụ:**
  ```text
  /v1/mailservers?include=product,customer
  ```

> [!IMPORTANT]
> Chỉ truyền những relationship mà endpoint backend cho phép. Truyền quan hệ không tồn tại có thể gây lỗi 500.
> **Opt-in:** API slice không default `include`. Màn hình nào cần eager load thì truyền lúc gọi hook.

---

### 2.10. Thu Hẹp Thuộc Tính Trả Về (Sparse Fieldsets): `filter`

- **Ý nghĩa:** Giới hạn chỉ lấy những trường dữ liệu cần thiết trong model, giúp giảm kích thước gói tin JSON.
- **Cú pháp:** `filter=field1;field2;field3` (ngăn cách bằng dấu chấm phẩy `;`).
- **Ví dụ:**
  ```text
  /v1/customers?filter=id;name;email
  ```
- Thích hợp cho các API nạp danh sách dropdown / combobox / autocomplete.

---

### 2.11. Bỏ Qua Cache Máy Chủ: `skipCache`

- **Ý nghĩa:** Cưỡng chế backend bỏ qua Redis/Memory cache và đọc dữ liệu mới nhất từ database.
- **Cú pháp:** `skipCache=true`
- **Ví dụ:**
  ```text
  /v1/mailservers?skipCache=true
  ```

---

### 2.12. Lọc Trực Tiếp Theo Trường Của Model (Direct Field Query Parameters)

- **Ý nghĩa:** Ngoài việc sử dụng cú pháp đóng gói `search=field:value` và `searchFields=field:operator`, backend engine hỗ trợ truyền trực tiếp tên trường của model dưới dạng HTTP query parameter (ví dụ: `?name=Basic`, `?type=mailserver`, `?status=active`, `?customer_id=123`).
- **Ưu điểm kiến trúc:**
  - Kết hợp hoàn hảo với generic SSOT `QueryParams<T> = PaginationParams & QueryCacheParams & Partial<PickPrimitives<T>>`. Mọi trường nguyên thủy của Entity `T` (như `name`, `status`, `type`, `customer_id`) đều có type an toàn và tự động kế thừa thông qua mẫu **Controlled Rest** (`...rest`).
  - Không cần phải format thủ công chuỗi `search=name:...` hay cấu hình `searchFields=name:like` khi chỉ cần lọc theo một trường cụ thể của Model.
- **Ví dụ:**
  ```text
  // Lấy các gói mailserver có tên chứa 'Basic' và đang active:
  /v1/products?type=mailserver&status=active&name=Basic
  ```
- **So Sánh: Khi nào dùng Direct Field vs Khi nào dùng `search` / `searchFields`:**

| Tiêu chí | Lọc Trực Tiếp (`?fieldName=val`) | Dùng `search` & `searchFields` |
| :--- | :--- | :--- |
| **Cú pháp** | `?name=Basic&status=active` | `?search=name:Basic;code:123&searchFields=name:like;code:=` |
| **Độ phức tạp** | Rất thấp, đi thẳng vào `...rest` | Cần chuỗi định dạng và cấu hình toán tử |
| **Tìm kiếm đa trường (OR)** | ❌ Không hỗ trợ (các query param độc lập luôn được backend ghép bằng `AND`) | ✅ Hỗ trợ linh hoạt qua `searchJoin=or` (ví dụ tìm theo cả `code` hoặc `note`) |
| **Toán tử so sánh nâng cao** | Phụ thuộc mặc định của backend (thường là `=` hoặc `like` tùy cấu hình model) | ✅ Chỉ định rõ ràng toán tử (`>`, `<`, `>=`, `<=`, `in`, `notin`, `between`, `like`) |
| **Trường hợp khuyến nghị** | Lọc theo trường đơn lẻ (`name`, `customer_id`, `mailserver_id`, `status`, `type`) | Tìm kiếm đa trường kết hợp (search bar đơn hàng, ví giao dịch), hoặc lọc theo khoảng giá, ngày phức tạp |

---

## 3. KHUNG MẪU CHUẨN & CÁC RECIPES TRUY VẤN TRONG RTK QUERY

### 3.1. Khung Mẫu Chuẩn Cho Endpoint Danh Sách Phân Trang (Canonical List Pipeline)

Mọi endpoint danh sách phân trang nên tuân theo một quy trình tuần tự, nhất quán 4 bước.

Ưu tiên SSOT: dùng `QueryParams<OrderData>`. Không tạo `OrderQueryParams` / `OrderListArgs` nếu chỉ thêm tab `'all'`. Slot hook args (có `'all'`) khác slot HTTP params (sau khi bỏ `'all'`).

```typescript
getOrders: builder.query<
  PaginatedResponse<OrderData>,
  | (Omit<QueryParams<OrderData>, 'status'> & {
      status?: OrderData['status'] | 'all';
    })
  | void
>({
  query: ({
    status,
    search,
    include,
    orderBy = 'id',
    sortedBy = 'desc',
    page = 1,
    limit = DEFAULT_LIMIT,
    ...rest
  } = {}) => {
    // LOGIC: Controlled Rest - ...rest nhận các query criteria chuẩn, ghi đè các trường mặc định và đã xử lý
    const queryParams: QueryParams<OrderData> = {
      ...rest,
      page,
      limit,
      orderBy,
      sortedBy,
    };

    if (include) {
      queryParams.include = include;
    }

    // LOGIC: Lọc bỏ trạng thái ảo của UI ('all')
    if (status && status !== 'all') {
      queryParams.status = status;
    }

    // LOGIC: Làm sạch chuỗi tìm kiếm và định dạng số ID
    const trimmedSearch = search?.trim();
    if (trimmedSearch) {
      if (/^#?\d+$/.test(trimmedSearch)) {
        queryParams.search = `id:${trimmedSearch.replace(/^#/, '')}`;
        queryParams.searchFields = 'id:=';
      } else {
        queryParams.search = trimmedSearch;
      }
    }

    return {
      url: '/orders',
      method: 'GET',
      params: queryParams,
    };
  },
  providesTags: (result) =>
    result?.data
      ? [
          ...result.data.map(({ id }) => ({
            type: 'Order' as const,
            id,
          })),
          { type: 'Order', id: 'LIST' },
        ]
      : [{ type: 'Order', id: 'LIST' }],
});
```

> [!TIP]
> **Quy tắc Bóc tách Tham số Nghiệp vụ & Controlled `...rest`:**
> - **Bóc tách bắt buộc trên signature (Signature Destructuring):** Bóc tách trực tiếp các tham số cần sanitize hoặc can thiệp nghiệp vụ (`status` để bỏ `'all'`, `search` để `.trim()`, `include` để kiểm soát eager loading). **Tuyệt đối cấm spread thô toàn bộ `params` mà không bóc tách**.
> - **Sử dụng `...rest` có kiểm soát (Controlled Rest):** Đặt `...rest` ở đầu `queryParams: QueryParams<T>` để tự động tiếp nhận các tham số RequestCriteria chuẩn (`searchFields`, `searchJoin`, `searchDate`, `searchNull`, `filter`, `skipCache`, các trường Entity) mà không cần phải viết tay hàng chục lệnh `if` thủ công. Sau đó, ghi đè các giá trị mặc định (`page`, `limit`, `orderBy`, `sortedBy`) và các giá trị đã qua xử lý (`status`, `search`).

---

### 3.2. Recipe: Adapter Cho Tabs Giao Diện Mở Rộng (`Omit` Inline Pattern)

Khi giao diện người dùng có các tab hoặc bộ lọc trạng thái ảo không tồn tại trong enum của database (ví dụ `'all'`, hoặc tab phái sinh `'expiring'`), TypeScript sẽ báo lỗi nếu component truyền các giá trị này vào hook query.

#### Cách xử lý chuẩn bằng Adapter Pattern:

1.  **Về mặt kiểu dữ liệu (TypeScript SSOT):** Sử dụng `QueryParams<T>` chuẩn và `Omit` inline ngay trên generic của `builder.query`. **Không** tạo interface mới nếu chỉ thêm `'all'` / `'expiring'`:

    ```typescript
    getMailservers: builder.query<
      PaginatedResponse<MailServerData>,
      | (Omit<QueryParams<MailServerData>, 'status'> & {
          status?: MailServerData['status'] | 'all' | 'expiring';
        })
      | void
    >({
      query: ({
        status,
        search,
        include,
        page = 1,
        limit = DEFAULT_LIMIT,
        orderBy = 'id',
        sortedBy = 'desc',
        ...rest
      } = {}) => {
        const queryParams: QueryParams<MailServerData> = {
          ...rest,
          page,
          limit,
          orderBy,
          sortedBy,
        };

        if (include) {
          queryParams.include = include;
        }

        // Chuyển đổi trạng thái ảo của UI sang đúng tham số backend:
        if (status && status !== 'all') {
          if (status === 'expiring') {
            const today = moment().format(DATE_FORMAT_API);
            const in30Days = moment().add(30, 'days').format(DATE_FORMAT_API);
            queryParams.status = 'active';
            queryParams.searchDate = `${today},${in30Days}|expiration_date`;
          } else {
            queryParams.status = status;
          }
        }

        const trimmedSearch = search?.trim();
        if (trimmedSearch) {
          queryParams.search = trimmedSearch.includes(':')
            ? trimmedSearch
            : `domain_name:${trimmedSearch}`;
        }

        return {
          url: '/mailservers',
          method: 'GET',
          params: queryParams,
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: 'Mailserver' as const,
                id,
              })),
              { type: 'Mailserver', id: 'LIST' },
            ]
          : [{ type: 'Mailserver', id: 'LIST' }],
    }),
    ```

2.  **Về mặt gọi Hook tại Component:** 
    - Nhờ API Slice đã adapter lọc bỏ `'all'`, tầng UI Component chỉ cần truyền **trực tiếp** `status: filters.status`:
      ```typescript
      const { data } = useGetMailserversQuery({
        page: filters.page,
        limit: filters.limit,
        status: filters.status,
      });
      ```
    - Không viết thêm bất kỳ guard điều kiện lặp lại nào tại component.

---

### 3.3. Recipe: Tái Sử Dụng Kiểu Dữ Liệu An Toàn (`Pick` vs `PickPrimitives`)

Trong quá trình phát triển, dev thường muốn tự động lấy các trường của DTO để làm tham số lọc. Cần hiểu rõ giới hạn kỹ thuật để tránh tạo ra ảo tưởng an toàn:

1.  **TypeScript Type Erasure:** Toàn bộ type và generic bị xóa sạch khi chạy. Type **không có khả năng lọc bỏ thuộc tính thừa lúc chạy**.
2.  **DTO không tương đương với Cột Lọc của Backend:**
    - DTO chứa các trường tính toán, trường quan hệ, hoặc discriminator (`object: 'Mailserver'`) mà backend không hỗ trợ lọc qua query string.
    - Ngược lại, nhiều tham số truy vấn hợp lệ của backend hoàn toàn không nằm trong DTO (ví dụ endpoint mailboxes nhận tham số `domain_name` nhưng DTO lại không có trường này; hoặc frontend truyền `search` nhưng backend nhận `query`).
3.  **Cách tiếp cận chuẩn mực & KISS:**
    - Đối với các trường trùng khớp chính xác về kiểu với DTO (như `customer_id`), sử dụng `Pick` có chủ đích:
      ```typescript
      // Tái sử dụng an toàn và có kiểm soát:
      type OrderFilterFields = Partial<
        Pick<OrderData, 'customer_id' | 'status'>
      >;
      ```
    - Khai báo rõ ràng các tham số theo đúng tài liệu API của backend thay vì cố gắng dùng meta-programming generic để "tự động hóa toàn bộ".

---

### 3.4. Recipe: Đóng Gói Tìm Kiếm Đa Trường Trong API Slice (Multi-Field Search with OR Join)

Khi một màn hình danh sách yêu cầu tìm kiếm từ khóa trên nhiều trường (ví dụ tìm theo cả `profile_name` HOẶC `name`), toàn bộ logic định dạng và cấu hình RequestCriteria được **đóng gói trực tiếp trong API Slice**:

```typescript
getCustomerContacts: builder.query<
  PaginatedResponse<CustomerContactData>,
  | (Omit<QueryParams<CustomerContactData>, 'type'> & {
      type?: CustomerContactData['type'] | 'all';
    })
  | void
>({
  query: ({
    type,
    search,
    include,
    page = 1,
    limit = DEFAULT_LIMIT,
    orderBy = 'id',
    sortedBy = 'desc',
    ...rest
  } = {}) => {
    const queryParams: QueryParams<CustomerContactData> = {
      ...rest,
      page,
      limit,
      orderBy,
      sortedBy,
    };

    // LOGIC: Xử lý bộ lọc loại hình (bỏ qua 'all')
    if (type && type !== 'all') {
      queryParams.type = type;
    }

    // LOGIC: Tự động ánh xạ từ khóa tìm kiếm sang cả 2 trường profile_name và name kèm toán tử LIKE và OR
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

    if (include) {
      queryParams.include = include;
    }

    return {
      url: '/customers/contacts',
      method: 'GET',
      params: queryParams,
    };
  },
  providesTags: (result) =>
    result?.data
      ? [
          ...result.data.map(({ id }) => ({
            type: 'Customer' as const,
            id,
          })),
          { type: 'Customer', id: 'LIST' },
        ]
      : [{ type: 'Customer', id: 'LIST' }],
});
```

- **Gọi tại Component:**
  ```typescript
  const { data } = useGetCustomerContactsQuery({
    page: filters.page,
    limit: filters.limit,
    ...(debouncedSearch && { search: debouncedSearch }),
    type: filters.type,
  });
  ```

---

## 4. CÔNG THỨC PHỐI HỢP TRUY VẤN PHỨC TẠP (COMPLEX QUERY RECIPES)

Trong thực tế, một màn hình thường yêu cầu kết hợp đồng thời nhiều tiêu chí lọc. Dưới đây là các công thức phối hợp chuẩn:

### Recipe 1: Tìm kiếm theo nhiều cột với các toán tử khác nhau + Logic AND

- **Bài toán:** Tìm khách hàng có tên chứa từ `tech`, tuổi từ 20 trở lên, và trạng thái bằng `active`.
- **Cấu trúc URL:**
  ```text
  /v1/customers?search=name:tech;age:20;status:active&searchFields=name:like;age:>=;status:=&searchJoin=and
  ```
- **Cấu trúc `queryParams` trong RTK Query:**
  ```typescript
  const queryParams: QueryParams<CustomerData> = {
    ...rest,
    search: `name:${nameKeyword};age:${minAge};status:active`,
    searchFields: 'name:like;age:>=;status:=',
    searchJoin: 'and',
  };
  ```

### Recipe 2: Tìm kiếm kết hợp Lọc khoảng thời gian + Sắp xếp + Tải kèm quan hệ

- **Bài toán:** Lấy danh sách đơn hàng có tìm kiếm mã đơn, phát sinh từ ngày `2026-01-01` đến `2026-01-31`, sắp xếp theo ngày tạo mới nhất và kèm thông tin khách hàng.
- **Cấu trúc URL:**
  ```text
  /v1/orders?search=code:DH123&searchDate=2026-01-01,2026-01-31&orderBy=created_at&sortedBy=desc&include=customer
  ```
- **Cấu trúc `queryParams` trong RTK Query:**
  ```typescript
  const queryParams: QueryParams<OrderData> = {
    ...rest,
    search: `code:${orderCode}`,
    searchDate: `${startDate},${endDate}`,
    orderBy: 'created_at',
    sortedBy: 'desc',
    include: 'customer',
    page,
    limit,
  };
  ```

### Recipe 3: Lọc dịch vụ chưa cấu hình (IS NULL) nhưng đang kích hoạt

- **Bài toán:** Lấy các gói email đang hoạt động (`status = 'active'`) nhưng chưa có bản ghi cấu hình DNS (`dns_configured IS NULL`).
- **Cấu trúc URL:**
  ```text
  /v1/mailservers?status=active&searchNull=dns_configured
  ```

### Recipe 4: Lọc theo thuộc tính quan hệ kết hợp Eager Loading

- **Bài toán:** Tìm các đơn hàng của khách hàng VIP và tải kèm chi tiết khách hàng đó trong response.
- **Cấu trúc URL:**
  ```text
  /v1/orders?searchInclude=customer:type,vip&include=customer
  ```

---

## 5. LƯU Ý QUAN TRỌNG VỀ KÝ TỰ PHÂN CÁCH (DELIMITERS CAVEAT)

Cú pháp query của backend sử dụng các ký tự đặc biệt làm dấu phân cách (delimiters). Khi truyền giá trị, cần nắm rõ quy ước:

| Ký tự | Vị trí sử dụng                                                         | Chức năng                                            | Ví dụ                                       |
| :---: | :--------------------------------------------------------------------- | :--------------------------------------------------- | :------------------------------------------ |
|  `;`  | Trong `search`, `searchFields`, `searchNull`, `filter`                 | Ngăn cách giữa các trường/điều kiện độc lập          | `search=a:1;b:2`                            |
|  `:`  | Trong `search`, `searchFields`, `searchNull`, `searchInclude`          | Ngăn cách tên trường với giá trị hoặc toán tử        | `field:value`, `field:like`, `field:not`    |
|  `,`  | Trong `searchDate`, `include`, `searchInclude`, toán tử `in`/`between` | Ngăn cách giá trị mảng hoặc khoảng ngày              | `searchDate=start,end`, `include=rel1,rel2` |
| `\|`  | Trong `searchDate`                                                     | Phân cách giữa khoảng thời gian và tên cột tùy chỉnh | `start,end\|expiration_date`                |

> [!TIP]
>
> - Nếu từ khóa tìm kiếm người dùng nhập chứa dấu hai chấm (`:`), hãy kiểm tra chuỗi trước khi gắn prefix cột (như trong ví dụ `trimmedSearch.includes(':') ? trimmedSearch : 'column:' + trimmedSearch`).
> - Định dạng ngày tháng cho `searchDate` luôn là `YYYY-MM-DD` (hoặc định dạng ngày chuẩn mà backend quy ước `DATE_FORMAT_API`).
