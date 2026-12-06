# HƯỚNG DẪN TẠO TÍNH NĂNG MỚI (FEATURE DEVELOPMENT GUIDE)

> [!NOTE]
> Tài liệu này chuẩn hóa toàn diện quy trình tạo một tính năng / domain module mới trong dự án **Satek Client FE**.
> Mọi developer và AI Agent khi khởi tạo tính năng bắt buộc phải tuân theo hướng dẫn này để đảm bảo tính nhất quán về mặt kiến trúc, kiểu dữ liệu, định tuyến và chất lượng mã nguồn.

---

## 1. NGUYÊN TẮC PHÂN CHIA THƯ MỤC & GOM NHÓM NGỮ NGHĨA (CONTEXT-DRIVEN SEMANTIC GROUPING)

Cấu trúc thư mục tại `src/components/{feature}/` **không cố định cứng nhắc**, mà được tổ chức linh hoạt tùy theo bản chất ngữ cảnh của tính năng. Tuy nhiên, nó bắt buộc phải tuân thủ **Nguyên tắc Gom nhóm Ngữ nghĩa (Semantic Grouping)**: _Tuyệt đối cấm xả phẳng (flat dumping) hàng chục component vào cùng một cấp thư mục._

### 1.1. Ba Trụ Cột Cố Định (Fixed Pillars)

Mọi module tính năng đều phải có tối thiểu 3 thành phần sau:

```text
src/components/{feature}/
├── index.ts                      # Barrel export chính của toàn bộ module
├── pages/                        # Các trang hoàn chỉnh tương ứng trực tiếp với Route
└── shared/                       # Các component dùng chung trong phạm vi nội bộ module
```

1. **`pages/`**: Nơi chứa các Page Component (`{Feature}ListPage.tsx`, `{Feature}DetailPage.tsx`...).
   - Đóng vai trò là "Orchestrator": Lắp ráp Header, Banner, Table, Tab Switcher, hoặc Step Container.
   - Không nhồi nhét quá nhiều JSX chi tiết của form/table vào Page Component.
   - Luôn có file `pages/index.ts` re-export các page.
2. **`shared/`**: Chứa các component dùng chung cho nhiều trang hoặc nhiều phân hệ con trong module:
   - Header thông tin chi tiết (`{Feature}DetailHeader.tsx`).
   - Thanh chuyển tab chi tiết (`{Feature}DetailTabs.tsx`).
   - Bảng danh sách thực thể chính (`{Feature}Table.tsx`).
   - Banner thông báo, thẻ trạng thái dùng chung.
   - Các modal dùng chung ở cấp module (hoặc có thể tách thành `modals/` nếu số lượng modal dùng chung lớn).
   - Luôn có file `shared/index.ts` re-export các component này.
3. **`index.ts` (Module Root)**:
   - Điểm chạm duy nhất cho các module bên ngoài import vào:
     ```typescript
     export * from './pages';
     export * from './shared';
     // export * from './tabs'; (nếu có)
     // export * from './steps'; (nếu chỉ có 1 quy trình wizard duy nhất)
     // export * from './create-mailserver-steps'; (nếu có quy trình đa bước chuyên biệt)
     ```

---

### 1.2. Phân Rã Linh Hoạt Theo Các Kiểu Module Điển Hình (Archetypes)

Tùy vào luồng trải nghiệm người dùng (UX Flow), developer lựa chọn 1 trong các mô hình cấu trúc dưới đây:

#### Mô hình A: Tab-Driven Module (Màn hình Quản trị / Chi tiết Phức tạp)

- **Ví dụ tiêu biểu:** [src/components/email/](@/components/email), `domain`, `hosting`.
- **Áp dụng khi:** Trang chi tiết cần chia thành nhiều phân hệ quản trị độc lập (Tổng quan, Tài khoản, DNS, Bảo mật, Nhật ký...).
- **Cấu trúc thư mục:**
  ```text
  src/components/{feature}/
  ├── index.ts
  ├── pages/
  │   ├── {Feature}ListPage.tsx
  │   ├── {Feature}DetailPage.tsx
  │   └── index.ts
  ├── shared/
  │   ├── {Feature}DetailHeader.tsx
  │   ├── {Feature}DetailTabs.tsx
  │   └── index.ts
  └── tabs/
      ├── index.ts              # Re-export tất cả các tab
      ├── overview/             # Domain con: Tổng quan
      │   ├── OverviewTab.tsx
      │   └── index.ts
      ├── accounts/             # Domain con: Quản lý tài khoản
      │   ├── AccountsTab.tsx
      │   ├── CreateAccountModal.tsx    # Modal thuộc riêng tab này đặt tại đây
      │   ├── EditPasswordModal.tsx
      │   └── index.ts
      └── dns/                  # Domain con: Cấu hình DNS
          ├── DnsTab.tsx
          └── index.ts
  ```

#### Mô hình B: Step-Driven Module (Luồng Wizard / Phễu Đa bước)

- **Áp dụng khi:** Người dùng phải hoàn thành các bước nghiệp vụ tuần tự (Step 1 -> Step 2 -> Step 3).
- **Phân nhóm theo số lượng quy trình trong Module:**

##### B.1: Single-Workflow Module (Chỉ có 1 quy trình Wizard duy nhất)

- **Ví dụ tiêu biểu:** [src/components/cart/](@/components/cart) (luồng Checkout đơn hàng), luồng Đăng ký dịch vụ nhanh.
- **Cấu trúc thư mục:** Sử dụng thư mục `steps/` tiêu chuẩn:
  ```text
  src/components/{feature}/
  ├── index.ts              # Re-export pages, shared, steps
  ├── pages/
  │   ├── {Feature}CheckoutPage.tsx
  │   └── index.ts
  ├── shared/
  │   ├── StepProgressBar.tsx
  │   ├── OrderSummarySidebar.tsx
  │   └── index.ts
  └── steps/
      ├── index.ts          # Re-export tất cả các steps
      ├── configure/        # Bước 1: Cấu hình dịch vụ
      │   ├── ConfigureStep.tsx
      │   └── index.ts
      ├── review/           # Bước 2: Xem lại đơn hàng
      │   ├── ReviewStep.tsx
      │   └── index.ts
      ├── payment/          # Bước 3: Thanh toán
      │   ├── PaymentStep.tsx
      │   └── index.ts
      └── success/          # Bước 4: Hoàn tất
          ├── SuccessStep.tsx
          └── index.ts
  ```

##### B.2: Multi-Workflow Module (Nhiều quy trình đa bước độc lập trong cùng 1 Module)

- **Ví dụ tiêu biểu:** Phân hệ [src/components/email/](@/components/email) hoặc `mailserver` (vừa có quy trình tạo mới Mailserver, vừa có quy trình di chuyển dữ liệu Migration), phân hệ `domain` (vừa có quy trình Đăng ký mới, vừa có Chuyển tên miền Transfer).
- **Quy chuẩn đặt tên thư mục:**
  - Tuyệt đối không nhồi nhét các bước của nhiều quy trình khác nhau vào chung một thư mục `steps/` phẳng gây xung đột và khó bảo trì.
  - Bắt buộc đặt tên thư mục theo định dạng Kebab-case có hậu tố `-steps`: **`{action}-{target}-steps`** hoặc **`{workflow}-steps`**.
  - _Ví dụ chuẩn:_ `create-mailserver-steps/`, `migrate-mailserver-steps/`, `register-domain-steps/`, `transfer-domain-steps/`.
- **Cấu trúc thư mục:**
  ```text
  src/components/{feature}/
  ├── index.ts                      # Re-export pages, shared, create-mailserver-steps...
  ├── pages/
  │   ├── CreateMailserverPage.tsx  # Orchestrator cho quy trình tạo mới (nếu là Full-page)
  │   ├── MigrateMailserverPage.tsx # Orchestrator cho quy trình di chuyển
  │   └── index.ts
  ├── shared/
  │   ├── StepNavigation.tsx        # Nút Tiếp tục/Quay lại dùng chung
  │   ├── StepIndicator.tsx         # Thanh tiến trình dùng chung
  │   └── index.ts
  ├── create-mailserver-steps/      # Quy trình A: Khởi tạo Mail Server
  │   ├── index.ts                  # Re-export các step của quy trình khởi tạo
  │   ├── plan-selection/           # Bước 1: Chọn gói tài nguyên
  │   │   ├── PlanSelectionStep.tsx
  │   │   └── index.ts
  │   ├── domain-config/            # Bước 2: Cấu hình Domain & IP
  │   │   ├── DomainConfigStep.tsx
  │   │   └── index.ts
  │   ├── admin-account/            # Bước 3: Tài khoản quản trị
  │   │   ├── AdminAccountStep.tsx
  │   │   └── index.ts
  │   └── confirmation/             # Bước 4: Xem lại & Khởi tạo
  │       ├── ConfirmationStep.tsx
  │       └── index.ts
  └── migrate-mailserver-steps/     # Quy trình B: Di chuyển Dữ liệu Mail
      ├── index.ts                  # Re-export các step của quy trình migrate
      ├── source-server/            # Bước 1: Khai báo nguồn IMAP
      │   ├── SourceServerStep.tsx
      │   └── index.ts
      ├── mailbox-mapping/          # Bước 2: Khớp nối danh sách hộp thư
      │   ├── MailboxMappingStep.tsx
      │   └── index.ts
      └── sync-execution/           # Bước 3: Xác nhận & Tiến hành đồng bộ
          ├── SyncExecutionStep.tsx
          └── index.ts
  ```

#### Mô hình C: Standard CRUD Module (Quản lý Tiêu chuẩn)

- **Ví dụ tiêu biểu:** [src/components/order/](@/components/order), `employee`.
- **Áp dụng khi:** Nghiệp vụ chỉ gồm màn hình Danh sách, màn hình Chi tiết đơn giản hoặc Popup Create/Edit, không có nhiều phân hệ con.
- **Cấu trúc thư mục:**
  ```text
  src/components/{feature}/
  ├── index.ts
  ├── pages/
  │   ├── {Feature}ListPage.tsx
  │   ├── {Feature}DetailPage.tsx
  │   └── index.ts
  ├── shared/
  │   ├── {Feature}Table.tsx
  │   ├── {Feature}FilterBar.tsx
  │   └── index.ts
  └── modals/                   # (Tùy chọn) Nếu có nhiều hơn 2 modal độc lập
      ├── Create{Feature}Modal.tsx
      ├── Update{Feature}Modal.tsx
      └── index.ts
  ```

#### Mô hình D: Hybrid Module (Tab-Driven kết hợp Multi-Workflow / Wizard)

- **Ví dụ tiêu biểu:** Phân hệ [src/components/email/](@/components/email), `hosting`, `workspace`.
- **Áp dụng khi:** Module vừa có màn hình quản trị chi tiết gồm nhiều Tab chuyên sâu (`tabs/`), vừa cung cấp các quy trình khởi tạo/nâng cấp phức tạp theo luồng đa bước (`{workflow}-steps/`).
- **Cấu trúc thư mục kết hợp:**
  ```text
  src/components/{feature}/
  ├── index.ts
  ├── pages/
  │   ├── {Feature}ListPage.tsx     # Danh sách quản lý
  │   ├── {Feature}DetailPage.tsx   # Quản trị chi tiết chứa tabs
  │   ├── Create{Feature}Page.tsx   # Trang Wizard tạo mới (nếu là Full-page)
  │   └── index.ts
  ├── shared/
  │   ├── {Feature}DetailHeader.tsx
  │   ├── {Feature}DetailTabs.tsx
  │   └── index.ts
  ├── tabs/                         # Phân hệ Tab quản trị chi tiết
  │   ├── overview/
  │   ├── accounts/
  │   └── dns/
  └── create-{feature}-steps/       # Quy trình Wizard tạo mới đa bước
      ├── index.ts
      ├── configure/
      ├── credentials/
      └── confirm/
  ```

---

### 1.3. Quy Tắc Về Đặt Modal (Modal Placement Mandate)

> [!NOTE]
> Áp dụng trực tiếp theo **Nguyên tắc Co-location** và **Nguyên tắc Shared Separation** chuẩn hóa tại [rules.md - Co-location & Shared Separation](.agents/rules/rules.md):

- **Local Modal (Modal cục bộ):** Nếu một modal chỉ được mở từ 1 Tab cụ thể hoặc 1 Step cụ thể, **bắt buộc đặt modal đó ngay bên trong thư mục của Tab/Step đó** (như `tabs/accounts/CreateAccountModal.tsx`). Không đẩy modal cục bộ ra `shared/` hay root component.
- **Global/Shared Modal:** Nếu modal có thể được kích hoạt từ Header, từ Page chính, hoặc dùng chung cho nhiều trang trong module (ví dụ: `EmailRenewModal.tsx`), hãy đặt vào `shared/` (hoặc `modals/`).
- **Wizard Modal (Quy trình đa bước hiển thị dạng Modal):** Khi quy trình đa bước `{workflow}-steps` được kích hoạt bên trong một Dialog/Modal thay vì toàn trang (Page):
  - Component Container của Modal (ví dụ: `CreateMailserverWizardModal.tsx`) có thể đặt trực tiếp tại thư mục `{workflow}-steps/` nếu nó gắn liền với quy trình đó, hoặc đặt tại `shared/` nếu được gọi từ nhiều trang/tab khác nhau.
  - Các step con bên trong luôn nằm gọn gàng trong thư mục `{workflow}-steps/` tương ứng.

---

### 1.4. Kỷ Luật Barrel Import & Quy Tắc Path Alias (@) (Strict Import & Alias Mandate)

> [!IMPORTANT]
> Toàn bộ quy chuẩn về **Nghiêm cấm Import tương đối nhiều tầng (`../../`)**, **Bảng ánh xạ Path Alias `@/` bắt buộc**, và **Kỷ luật Barrel Import** đã được chuẩn hóa làm Single Source of Truth tại [rules.md - Barrel Import & Path Alias Mandate](.agents/rules/rules.md). Developer và AI Agent bắt buộc áp dụng:

1. **Path Alias `@/` Bắt Buộc:** Tuyệt đối không dùng `../../` từ 2 cấp trở lên; bắt buộc dùng `@/components/common`, `@/types`, `@/store/api`, `@/hooks`, `@/constants`, `@/utils`.
2. **Từ Tab/Step sâu sang Shared nội bộ:** Bắt buộc dùng `@/components/{feature}/shared`, cấm dùng `../../shared`.
3. **Consumer Mandate (Bên ngoài import vào module):** Bắt buộc import qua barrel `@/components/{feature}` (ví dụ: `import { EmailListPage } from '@/components/email';`), cấm import sâu vào từng file con.
4. **Internal Restriction (Chống Circular Dependency):** Trong nội bộ cùng một thư mục, tuyệt đối cấm import từ chính file `index.ts` của thư mục đó (bắt buộc dùng relative `./SiblingComponent` để tránh lỗi vòng lặp phụ thuộc Require Cycles).

---

## 2. QUY TRÌNH 6 BƯỚC PHÁT TRIỂN TÍNH NĂNG MỚI (END-TO-END LIFECYCLE)

Khi nhận yêu cầu tạo mới một tính năng (ví dụ: `ssl`, `ticket`, `invoice`), hãy triển khai tuần tự theo 6 bước chuẩn:

```mermaid
flowchart LR
    Step1[1. Types & DTOs] --> Step2[2. RTK Query API]
    Step2 --> Step3[3. UI Components]
    Step3 --> Step4[4. TanStack Routes]
    Step4 --> Step5[5. Constants & Nav]
    Step5 --> Step6[6. Quality Gates]
```

---

### BƯỚC 1: KHAI BÁO KIỂU DỮ LIỆU (`src/types/{feature}.types.ts`)

1. Tạo file `src/types/{feature}.types.ts`.
2. Định nghĩa các kiểu cốt lõi (tuân thủ quy ước đặt tên DTO tại [api.md](.agents/rules/api.md)):
   - **Entity Data Model từ backend (hậu tố `...Data`):** `export interface {Feature}Data { ... }`
   - **Filter Status Union:** `export type {Feature}FilterStatus = 'all' | 'active' | 'inactive';`
   - **Tab/Step Key Union (nếu có):** `export type {Feature}TabKey = 'overview' | 'config' | 'logs';`
   - **Mutation Payload (hậu tố `...Payload`):** `Create{Feature}Payload`, `Update{Feature}Payload`
   - **HTTP Query:** mặc định `QueryParams<{Feature}Data>` từ `@/types`. **Không** tạo `{Feature}QueryParams` nếu chỉ có `page`, `limit`, `search`, `include` và field của Entity. Tab `'all'` mở rộng bằng `Omit<QueryParams<T>, 'status'> & { status?: T['status'] | 'all' }` ngay tại endpoint. Chỉ tạo interface query mới khi có field đặc thù (không nằm trong pagination + Entity).
3. **Re-export:** Thêm `export * from './{feature}.types';` vào [src/types/index.ts](@/types/index.ts).
4. **Quy tắc:** Tuyệt đối cấm kiểu `any`. Với dữ liệu động, dùng `unknown` và type narrowing.

---

### BƯỚC 2: TÍCH HỢP RTK QUERY API (`src/store/api/{feature}Api.ts`)

1. Tạo file `src/store/api/{feature}Api.ts`.
2. Sử dụng `baseApi.injectEndpoints` để mở rộng endpoint:
   - Tuân thủ quy chuẩn xử lý tham số truy vấn và cache tag tại [api.md](.agents/rules/api.md) (bóc tách params, dựng HTTP params tường minh, `DEFAULT_LIMIT`, bỏ qua `'all'`, trim search). Không spread `...rest`, không dùng `Record<string, any>`, không default `include` trong API slice.
   - Khai báo đầy đủ `providesTags` và `invalidatesTags` cho cơ chế tự động làm mới bộ nhớ đệm (giữ nguyên ID tự nhiên của entity).
   - **Hạn chế `transformResponse` (Zero-Mapping):** Ưu tiên sử dụng trực tiếp kiểu thực thể từ API (`ApiResponse<T>`, `PaginatedResponse<T>`). Cân nhắc loại bỏ hoàn toàn `transformResponse` nếu chỉ dùng để mở gói thuộc tính đơn thuần hoặc map type 1-1 giữa DTO và client entity (theo [api.md](.agents/rules/api.md)). Chỉ sử dụng khi cần biến đổi cấu trúc dữ liệu phức tạp.
3. **Nguyên tắc Dữ liệu Thật (Real Data Over Mocks):** Khi backend đã có API thật, kết nối 100% bằng dữ liệu từ API và xóa bỏ hoàn toàn các mock data/mock files mồ côi (theo [api.md](.agents/rules/api.md)).
4. Export các generated hooks: `useGet{Feature}ListQuery`, `useGet{Feature}DetailQuery`, `useCreate{Feature}Mutation`...
5. **Re-export:** Thêm `export * from './{feature}Api';` vào [src/store/api/index.ts](@/store/api/index.ts).

---

### BƯỚC 3: XÂY DỰNG UI COMPONENTS (`src/components/{feature}/`)

Tổ chức thư mục theo 1 trong 4 mô hình ở **Mục 1.2**.

#### Yêu cầu Bắt buộc đối với Màn hình Danh sách (List Page):

Tuân thủ nghiêm ngặt các quy chuẩn tại [list_page_table_rules.md](.agents/rules/list_page_table_rules.md):

- **1 State Object `filters` duy nhất:** Gom toàn bộ trạng thái `search`, `status`, `page`, `limit` vào 1 state, cấm phân mảnh nhiều `useState`.
- **1 Hàm `updateFilter` duy nhất (useCallback):** Tự động reset `page: 1` khi thay đổi bất kỳ tiêu chí lọc nào khác (search, status, limit).
- **Bắt buộc Debounce Search:** Áp dụng `useDebounce(filters.search, 300)` trước khi gửi vào RTK Query hook.
- **Memoize Pagination:** Bọc `paginationConfig` bằng `useMemo`. Tuyệt đối cấm hardcode inline `limit: 20`, bắt buộc dùng `DEFAULT_LIMIT` và `LIMIT_OPTIONS` từ `@/constants`.
- **Hybrid i18n Tabs:** Khai báo metadata tab tĩnh ngoài module scope, map label động qua `useMemo(..., [trans])`.
- **RTK Query Hygiene:** Đọc trực tiếp `data?.data` và `data?.meta?.pagination`, không bọc qua `useMemo` thừa thãi (theo [api.md](.agents/rules/api.md)).

👉 _Xem toàn bộ mã nguồn triển khai mẫu tại [Mục 3.3 (Mẫu List Page)](#33-mẫu-list-page-srccomponentsfeaturepagesfeaturelistpagetsx)._

#### Yêu cầu Bắt buộc đối với Radix UI & Layout:

Tuân thủ nghiêm ngặt [quy_chuan_code_cong_ty.md](.agents/rules/quy_chuan_code_cong_ty.md):

- Khai báo `asChild` trên `PopoverTrigger`, `TooltipTrigger`, `DialogTrigger` khi bọc nút bấm để tránh lỗi lồng thẻ `<button>`.
- Quản lý phân tầng Z-Index cố định: Popover cục bộ `z-[1000]`, Dialog chính `z-[10000]`, Overlay/Viewer `z-[1050]`/`z-[1060]`.
- Tuyệt đối cấm dùng biểu thức Boolean tĩnh `{false && <Component />}` trong JSX (ESLint error); sử dụng `{/* <Component /> */}` kèm dọn dẹp biến thừa.

---

### BƯỚC 4: THIẾT LẬP TANSTACK ROUTER ADAPTER (`src/routes/(auth)/_layout/{feature}/`)

Tuân thủ theo [rules.md](.agents/rules/rules.md): **File route chỉ làm nhiệm vụ Thin Route Adapter (< 20-30 dòng), không chứa JSX layout hay state nghiệp vụ.**

1. **Trang danh sách:**
   - File `src/routes/(auth)/_layout/{feature}/index.tsx`:
     Chỉ làm nhiệm vụ `validateSearch` sử dụng các hàm parse an toàn (`parseStringParam`, `parseEnumParam`, `parseNumberParam`).
   - File `src/routes/(auth)/_layout/{feature}/index.lazy.tsx`:
     Chỉ render trực tiếp component `ListPage`:
     ```tsx
     import { FeatureListPage } from '@/components/{feature}';
     import { createLazyFileRoute } from '@tanstack/react-router';

     export const Route = createLazyFileRoute('/(auth)/_layout/{feature}/')({
       component: FeatureListPage,
     });
     ```
2. **Trang chi tiết:**
   - File `src/routes/(auth)/_layout/{feature}/$id.lazy.tsx`:
     Lấy param ID qua `Route.useParams()` và chuyển tiếp vào `DetailPage`:
     ```tsx
     import { FeatureDetailPage } from '@/components/{feature}';
     import { createLazyFileRoute } from '@tanstack/react-router';

     export const Route = createLazyFileRoute('/(auth)/_layout/{feature}/$id')({
       component: FeatureDetailRouteComponent,
     });

     function FeatureDetailRouteComponent() {
       const { id } = Route.useParams();
       return <FeatureDetailPage featureId={id} />;
     }
     ```
3. **Cấm sửa thủ công `src/routeTree.gen.ts`:** Hệ thống dev server của Vite (`npm run dev`) sẽ tự động quét và cập nhật cây định tuyến.

---

### BƯỚC 5: ĐỊNH CẤU HÌNH ROUTE CONSTANTS & MENU (`src/constants/`)

1. Bổ sung hằng số URL vào `src/constants/route.ts`:
   ```typescript
   export const ROUTE = {
     // ...
     FEATURE_LIST: '/{feature}',
     FEATURE_DETAIL: (id: string) => `/{feature}/${id}`,
   };
   ```
2. Đăng ký liên kết điều hướng tại thanh Sidebar / Navbar layout nếu tính năng xuất hiện trên thanh menu chính.

---

### BƯỚC 6: QUALITY GATES CHECKLIST (KIỂM TRA CHẤT LƯỢNG TRƯỚC KHI PR)

Trước khi commit và tạo Pull Request, developer bắt buộc tự kiểm tra:

- [ ] **TypeScript Check:** Không còn bất kỳ cảnh báo hoặc lỗi kiểu dữ liệu nào (`npm run type-check` hoặc `tsc -b`).
- [ ] **No `any` Check:** Không sử dụng kiểu `any` ở bất kỳ đâu; tất cả DTOs và transform responses đều được định kiểu chặt chẽ.
- [ ] **Lint & Format Check:** Chạy `npm run lint` và `npm run format` (thụt lề 2-space chuẩn Prettier).
- [ ] **Barrel Import Check:** Không có bất kỳ file nội bộ nào import từ chính `./index` (chống Circular Dependency).
- [ ] **No `../../` Import Check:** Không sử dụng import tương đối từ 2 cấp trở lên (`../../`); bắt buộc sử dụng Path Alias `@/` cho mọi import tài nguyên ngoài cấp trực tiếp.
- [ ] **Multi-Workflow Steps Check:** Khi module có từ 2 quy trình wizard trở lên, các thư mục đã được đặt tên chuẩn theo format `{workflow}-steps/` (ví dụ: `create-mailserver-steps/`), có file `index.ts` re-export độc lập và không gộp lẫn lộn vào một thư mục `steps/` phẳng.
- [ ] **List Page Rules Check:** Kiểm tra ô search đã có debounce 300ms, bộ lọc dùng 1 state duy nhất `filters`, đổi filter có tự động reset trang về 1.
- [ ] **Git Hook & Branch Name:** Đặt tên nhánh cá nhân theo chuẩn `dev_{developer_name}_{feature_description}` và commit message theo chuẩn **Conventional Commits** (`feat: ...`, `fix: ...`).

---

## 3. MẪU CODE KHUNG CHUẨN (BOILERPLATE STARTERS)

### 3.1. Mẫu File Types (`src/types/{feature}.types.ts`)

```typescript
export type FeatureStatus = 'active' | 'inactive' | 'pending';
export type FeatureFilterStatus = 'all' | FeatureStatus;

// Entity DTO từ API (hậu tố Data):
export interface FeatureData {
  id: string;
  name: string;
  status: FeatureStatus;
  created_at: string;
  updated_at: string;
}

// Không tạo FeatureQueryParams: dùng QueryParams<FeatureData>.

// Mutation Payload gửi qua body (hậu tố Payload):
export interface CreateFeaturePayload {
  name: string;
  status?: FeatureStatus;
}

export interface UpdateFeaturePayload {
  id: string;
  name?: string;
  status?: FeatureStatus;
}
```

---

### 3.2. Mẫu File API (`src/store/api/{feature}Api.ts`)

> [!TIP]
> **Quy chuẩn API Endpoint:** Tham khảo chi tiết tại [api.md](.agents/rules/api.md) và [query_guides.md](.agents/guides/query_guides.md). Luôn bóc tách tham số, gán fallback phân trang chuẩn, loại bỏ `status === 'all'`, làm sạch chuỗi search và giữ nguyên ID tự nhiên trong cache tags.
> **Nguyên tắc Zero-Mapping:** Định nghĩa endpoint trả về trực tiếp `PaginatedResponse<T>` / `ApiResponse<T>`, không sử dụng `transformResponse` thừa thãi nếu chỉ để mở gói dữ liệu hoặc map type.

```typescript
import { baseApi } from './baseApi';
import { DEFAULT_LIMIT } from '@/constants';
import type {
  ApiResponse,
  PaginatedResponse,
  QueryParams,
  FeatureData,
  CreateFeaturePayload,
} from '@/types';

export const featureApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFeatureList: builder.query<
      PaginatedResponse<FeatureData>,
      | (Omit<QueryParams<FeatureData>, 'status'> & {
          status?: FeatureData['status'] | 'all';
        })
      | void
    >({
      query: ({
        status,
        search,
        include,
        page = 1,
        limit = DEFAULT_LIMIT,
      } = {}) => {
        const queryParams: QueryParams<FeatureData> = {
          page,
          limit,
        };

        if (include) {
          queryParams.include = include;
        }

        // LOGIC: Xử lý bộ lọc trạng thái (bỏ qua 'all')
        if (status && status !== 'all') {
          queryParams.status = status;
        }

        // LOGIC: Trim search term trước khi gửi lên server
        const trimmedSearch = search?.trim();
        if (trimmedSearch) {
          queryParams.search = trimmedSearch;
        }

        return {
          url: '/features',
          method: 'GET',
          params: queryParams,
        };
      },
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
    }),

    getFeatureDetail: builder.query<ApiResponse<FeatureData>, string | number>({
      query: (id) => ({
        url: `/features/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'Feature', id }],
    }),

    createFeature: builder.mutation<
      ApiResponse<FeatureData>,
      CreateFeaturePayload
    >({
      query: (body) => ({
        url: '/features',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Feature', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetFeatureListQuery,
  useGetFeatureDetailQuery,
  useCreateFeatureMutation,
} = featureApi;
```

---

### 3.3. Mẫu List Page (`src/components/{feature}/pages/{Feature}ListPage.tsx`)

> [!NOTE]
> **Lưu ý quan trọng (Khung mã nguồn chỉ mang tính chất tham khảo):**
> Mẫu List Page dưới đây đóng vai trò là **bộ khung tham khảo kiến trúc** nhằm minh họa cách phối hợp chuẩn giữa: Unified Filter State, Hàm `updateFilter` tự động reset trang, Debounce ô tìm kiếm, Hybrid i18n Tabs và Memoized Pagination.
> Khi phát triển thực tế, developer cần linh hoạt điều chỉnh theo cấu trúc entity, bộ tiêu chí lọc nâng cao (khoảng ngày, danh mục chuyên biệt) và schema phản hồi cụ thể của từng API.

```tsx
import { useCallback, useMemo, useState } from 'react';
import { PageHeader, TableToolbar, type TabItem } from '@/components/common';
import { useGetFeatureListQuery } from '@/store/api';
import type { FeatureFilterStatus } from '@/types';
import { useDebounce, useTranslation } from '@/hooks';
import { DEFAULT_LIMIT, LIMIT_OPTIONS } from '@/constants';
import { FeatureTable } from '../shared';

const FILTER_TAB_CONFIG: readonly {
  key: FeatureFilterStatus;
  label: string;
}[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'active', label: 'Đang hoạt động' },
  { key: 'inactive', label: 'Không hoạt động' },
];

export function FeatureListPage() {
  const { trans } = useTranslation();

  const [filters, setFilters] = useState({
    search: '',
    status: 'all' as FeatureFilterStatus,
    page: 1,
    limit: DEFAULT_LIMIT,
  });

  const debouncedSearch = useDebounce(filters.search, 300);

  const { data, isLoading } = useGetFeatureListQuery({
    limit: filters.limit,
    page: filters.page,
    status: filters.status,
    search: debouncedSearch,
  });

  const apiPagination = data?.meta?.pagination;
  const items = data?.data ?? [];

  const updateFilter = useCallback((updates: Partial<typeof filters>) => {
    setFilters((prev) => ({
      ...prev,
      ...updates,
      page: updates.page ?? 1,
    }));
  }, []);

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

  const filterTabs: TabItem<FeatureFilterStatus>[] = useMemo(
    () =>
      FILTER_TAB_CONFIG.map((tab) => ({
        key: tab.key,
        label: trans(tab.label),
      })),
    [trans],
  );

  return (
    <div className="space-y-4 p-6">
      <PageHeader title={trans('Quản lý Tính năng')} />
      <TableToolbar<FeatureFilterStatus>
        search={{
          value: filters.search,
          onChange: (search) => updateFilter({ search }),
          placeholder: trans('Tìm kiếm tính năng...'),
        }}
        tabs={{
          activeTab: filters.status,
          onChange: (status) => updateFilter({ status }),
          items: filterTabs,
        }}
      />
      <FeatureTable
        data={items}
        isLoading={isLoading}
        pagination={paginationConfig}
      />
    </div>
  );
}
```
