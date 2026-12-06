# Satek Client Frontend (Satek-Client-FE)

> **Satek Client Portal** - Production-ready frontend application for SATEK domain, cloud services, and customer management built on a clean **Layered Architecture** with React 19, TypeScript, TanStack Router, Redux Toolkit & RTK Query, and Tailwind CSS v4.

---

## 1. Core Tech Stack

| Technology | Version | Role & Purpose |
| :--- | :--- | :--- |
| **React** | `^19.2` | Core UI library with React Compiler support, StrictMode, and concurrent rendering |
| **TypeScript** | `~6.0` | 100% static type safety and strict type checking across the entire codebase |
| **Vite** | `^8.2` | Next-generation build tool and lightning-fast development server with instant HMR |
| **TanStack Router** | `^1.158` | Type-safe, file-based routing with automatic route tree generation and code-splitting |
| **Redux Toolkit & RTK Query** | `^2.12` | Predictable state management with intelligent API caching, invalidation, and data mappers |
| **Tailwind CSS** | `^4.3` | Modern utility-first CSS framework with CSS variables theme tokens and typography |
| **Radix UI** | `^1.1` | Unstyled, accessible UI primitives ensuring full compliance with WAI-ARIA standards |
| **Formik & Yup** | `^2.4` / `^1.7` | Robust form state management with declarative schema validation and error feedback |
| **Sonner** | `^2.0` | Elegant, customizable toast notification system |
| **Husky & Commitlint** | `^9.1` / `^21.2` | Git hooks for automated pre-commit linting, type checks, and Conventional Commits enforcement |

---

## 2. Layered Architecture Overview

All application source code resides in `src/` and is strictly partitioned into decoupled functional layers:

```
src/
├── assets/                   # Static media assets (SVG icons, illustrations, images)
├── components/               # Presentation & UI Layer
│   ├── common/               # Design System: 22+ atomic UI components (Button, Table, DialogWrapper, Select,...)
│   ├── layout/               # Layout components (MainHeader, MainLayout, SiteNavbar, PublicFooter)
│   ├── home/                 # Landing / Showcase views (Architecture diagram & Tech Stack highlights)
│   ├── cart/                 # Cart & Multi-step Checkout views (Items, Domain Contacts, Payment)
│   ├── domain/               # Client Domain management views (Detail tabs, DNS, WHOIS eKYC, Lifecycle)
│   ├── domain-management/    # Admin TLD configuration & pricing management views
│   ├── icons.tsx             # Centralized Lucide icon mappings
│   └── index.ts              # Clean barrel exports
├── config/                   # Configuration & Environment
│   ├── env.ts                # Singleton type-safe environment variable loader
│   └── index.ts
├── constants/                # Global immutable constants
│   ├── route.ts              # Route path definitions
│   ├── domain.constants.ts   # Domain statuses, tab definitions, TLD defaults
│   ├── registrar.constants.ts # SSOT Registrar error parameter mappings & vendor prefix patterns
│   ├── validation.ts         # Standard regular expressions (Regex) & validation rules
│   ├── config.ts             # Application constants (e.g. date formats, limit defaults)
│   └── index.ts
├── helpers/                  # Pure business logic & Data transformation helpers
│   ├── registrarHelpers.ts   # Centralized registrar error parsing (parseRegistrarError)
│   ├── domainMappers.ts      # DTO-to-Model mappers for domain entities
│   ├── cartHelpers.ts        # Cart pricing and item transform helpers
│   ├── formatters.ts         # Currency formatters (VND/USD), date/time formatters
│   └── index.ts
├── hooks/                    # Reusable React custom hooks
│   ├── useDebounce.ts        # Debounce hook for smooth search inputs
│   ├── useTranslation.ts     # Lightweight i18n hook synced with Redux store
│   ├── useDisclosure.ts      # Open/close state manager for Modals and Drawers
│   └── index.ts
├── locales/                  # Internationalization dictionaries
│   ├── vi/                   # Vietnamese translation dictionary
│   ├── en/                   # English translation dictionary
│   └── index.ts
├── routes/                   # File-Based Routing with TanStack Router
│   ├── __root.tsx            # Root route (Router Context, Redux Provider, Toaster)
│   ├── (guest)/              # Guest route group (Authentication, Password Reset)
│   └── (auth)/               # Authenticated route group
│       └── _layout/          # Layout wrapper route (mounts MainLayout & ErrorBoundary)
│           ├── domains/      # Client Domain views (/domains, /domains/:id)
│           ├── domain-management/ # Admin TLD management with route guard (/domain-management)
│           ├── cart/         # Shopping cart & checkout (/cart)
│           └── products/     # Product storefront & domain lookup (/products/domains)
├── store/                    # State Management Layer (Redux Toolkit & RTK Query)
│   ├── api/                  # API services layer
│   │   ├── baseApi.ts        # Base query injecting Auth/Locale headers & tagTypes
│   │   ├── domainApi.ts      # Domain endpoints (WHOIS, DNS, NameServer, Auto-renew)
│   │   ├── productApi.ts     # Product & TLD pricing table endpoints
│   │   ├── placeApi.ts       # Administrative locations API with safe include=children
│   │   └── index.ts
│   ├── selectors/            # Memoized typed selectors (app, cart, sidebar, auth)
│   ├── slices/               # Redux slices (appSlice, cartSlice, sidebarSlice)
│   ├── hooks.ts              # Typed useAppDispatch, useAppSelector
│   └── index.ts              # Store configuration, RootState, and AppDispatch
├── styles/                   # Global style sheets (animations, Tailwind utilities)
├── types/                    # TypeScript Type Definitions Layer
│   ├── api.types.ts          # Generic ApiResponse, PaginatedResponse, ApiError
│   ├── domain.types.ts       # Domain UI models, DNS records, WHOIS data types
│   ├── domain.dto.ts         # Raw backend DTO representations
│   ├── cart.types.ts         # Cart and order checkout payloads
│   └── index.ts
├── utils/                    # Pure utility functions (cn, format, error parsing)
├── main.tsx                  # Application entry point
├── index.css                 # Tailwind CSS v4 theme, CSS variables & typography
└── routeTree.gen.ts          # Auto-generated route tree by TanStack Router
```

---

## 3. Domain Management & E2E Lifecycle Architecture

Module Domain trong Satek Client FE được thiết kế toàn diện theo chuẩn E2E (End-to-End), quản lý trọn vẹn toàn bộ vòng đời của tên miền từ khâu tra cứu, đăng ký mua, thanh toán giỏ hàng, phê duyệt quản trị cho đến quản trị kỹ thuật phân giải DNS và vòng đời dịch vụ.

### 3.1. Luồng Nghiệp Vụ Toàn Trình (E2E Business Workflow)

```text
[Web Portal / Storefront]               [Cart & Checkout]                   [Admin Operations]                  [Client Management]
  /products/domains                        /cart                               /domain-management                  /domains
         │                                   │                                 /transaction                        /domains/:id
         ▼                                   ▼                                       │                                   │
┌──────────────────┐               ┌──────────────────┐                              │                                   ▼
│ Tra cứu WHOIS    │               │ Bước 1: Xem giỏ  │                              │                        ┌──────────────────────┐
│ Kiểm tra domain  ├──────────────►│ Bước 2: Liên hệ  │                              ▼                        │  Chi tiết tên miền   │
│ Gợi ý & chọn TLD │               │ (WHOIS Contacts) │                    ┌──────────────────┐               │  • WHOIS eKYC (Chủ)  │
└──────────────────┘               │ Bước 3: Checkout ├───────────────────►│ Duyệt đơn hàng   ├──────────────►│  • Vòng đời dịch vụ  │
                                   └──────────────────┘                    │ Kích hoạt domain │               │  • Quản lý DNS       │
                                                                           └──────────────────┘               │  • Đổi NameServer    │
                                                                                                              │  • Khóa & AuthCode   │
                                                                                                              │  • Lịch sử thao tác  │
                                                                                                              └──────────────────────┘
```

1. **Web Portal & Tra cứu khả dụng (`/products/domains`, `/products/domains/:id`)**:
   - Tra cứu trực tiếp trạng thái tồn tại và thông tin sở hữu của tên miền thông qua API WHOIS (`GET /v1/domains/check-whois`, `GET /v1/domains/get-whois`).
   - Tự động gợi ý các đuôi tên miền (TLD) thay thế khả dụng kèm bảng giá tương ứng qua `GET /v1/domains/suggest`.
   - Cấu hình chu kỳ đăng ký (1 - 10 năm), tùy chọn tự động gia hạn (auto-renew) và đồng bộ vào Redux Store qua `cartSlice`.

2. **Giỏ hàng & Đăng ký chủ thể (`/cart`)**:
   - Quy trình multi-step checkout chặt chẽ:
     - **Bước 1 (Items)**: Kiểm tra danh sách dịch vụ, thời hạn đăng ký, áp dụng mã ưu đãi/khuyến mãi.
     - **Bước 2 (Domain Contacts)**: Khai báo thông tin chủ thể sở hữu và liên hệ kỹ thuật quản trị.
     - **Bước 3 (Payment)**: Chọn phương thức thanh toán (`balance` - số dư ví hoặc `transfer` - chuyển khoản ngân hàng) và hoàn tất đặt hàng (`POST /v1/orders`).
   - Gắn kết bắt buộc thông tin liên hệ chủ thể sở hữu và liên hệ quản trị kỹ thuật cho từng tên miền trong đơn hàng:
     - `registrant_contact_id`: ID liên hệ đại diện chủ thể tên miền (cá nhân hoặc tổ chức theo CMND/CCCD/ĐKKD).
     - `admin_contact_id`: ID liên hệ quản trị kỹ thuật chịu trách nhiệm vận hành tên miền.
   - Quản lý danh bạ liên hệ trực tiếp từ API `CustomerContact` (`GET /v1/customers/contacts`), hỗ trợ chọn liên hệ có sẵn hoặc tạo mới liên hệ ngay tại giỏ hàng với validation nghiêm ngặt qua Formik và `cartCheckoutSchema`.

3. **Quản trị hệ thống (`/domain-management`, `/domain-management/:id`, `/transaction`)**:
   - Quản trị danh mục TLD, cấu hình bảng giá bán lẻ, giá gia hạn, giá chuyển nhượng (transfer) và các chương trình khuyến mãi.
   - Đối soát đơn hàng tên miền tại `/transaction` và điều phối kích hoạt trạng thái dịch vụ tên miền từ `pending` sang `active`.

4. **Khách hàng quản lý tên miền (`/domains`, `/domains/:id`)**:
   - Quản lý danh sách tên miền sở hữu: hỗ trợ phân trang chuẩn, lọc theo trạng thái (`active`, `pending`, `expired`, `expiring_soon`), tìm kiếm theo tên miền.
   - Trang chi tiết tên miền (`/domains/:id`) với 6 tab nghiệp vụ chuyên sâu:
     - **Subject Information (WHOIS eKYC)**: Hồ sơ định danh chủ thể tên miền theo tiêu chuẩn VNNIC / ICANN.
     - **Domain Lifecycle**: Theo dõi trực quan timeline ngày đăng ký, ngày hết hạn, chu kỳ gia hạn và bật/tắt Auto-Renew qua `PATCH /v1/domains/:id`.
     - **DNS Records Management**: Quản lý danh sách các bản ghi DNS (A, AAAA, CNAME, MX, TXT, SRV, NS) kèm công cụ kiểm tra bản ghi (`GET /v1/shared/domains/check-dns`).
     - **NameServer (NS) Servers**: Cấu hình cặp máy chủ NameServer tùy chỉnh hoặc mặc định của hệ thống.
     - **Lock & Security**: Bật/tắt Registrar Lock (khóa chống chuyển tên miền), quản lý DNSSEC và xuất mã EPP/AuthCode.
     - **Operation History**: Nhật ký ghi nhận toàn bộ thao tác cập nhật cấu hình trên tên miền.

---

### 3.2. Tích Hợp Contact Chủ Thể & Xử Lý An Toàn Địa Phương (`places`)

- **Tích hợp CustomerContact (`registrant_contact_id` & `admin_contact_id`)**:
  - Dữ liệu liên hệ được quản lý qua API `/v1/customers/contacts` và gán trực tiếp vào payload đăng ký / cập nhật tên miền.
  - Zero-Mapping Rule: Dữ liệu hồ sơ chủ thể trả về từ `GET /domains` (thông qua `include=registrantContact,adminContact`) được liên kết trực tiếp vào giao diện WHOIS, đảm bảo tính nhất quán giữa khâu đăng ký tại giỏ hàng và dữ liệu hiển thị sau khi kích hoạt.
- **Xử lý an toàn phân cấp địa phương (`GET /v1/places?include=children`)**:
  - Khi người dùng nhập địa chỉ hồ sơ chủ thể tên miền (Tỉnh/Thành phố, Quận/Huyện, Phường/Xã), hệ thống bắt buộc sử dụng truy vấn:
    `GET /v1/places?include=children`
  - *Tuyệt đối không sử dụng* `?include=parent` nhằm ngăn ngừa triệt để lỗi Backend 500 (Internal Server Error) do đệ quy quan hệ cha-con.
  - Cấu trúc cây dữ liệu `children` được chuẩn hóa để cấp dữ liệu cho các trường Select phân cấp (cascaded dropdowns) mượt mà và an toàn.

---

### 3.3. Cơ Chế Tab Gating Vòng Đời Dịch Vụ (Service Lifecycle Tab Gating)

Để tuân thủ quy định quản lý tên miền và bảo vệ tính toàn vẹn hệ thống DNS, module Domain áp dụng cơ chế **Tab Gating** nghiêm ngặt dựa trên trạng thái vòng đời của tên miền:

- **Khi tên miền ở trạng thái `pending` hoặc chưa xác thực hồ sơ chủ thể:**
  - **Khóa các tab kỹ thuật**: Các tab cấu hình DNS (`dns`), máy chủ NameServer (`nameservers`), và Khóa/Bảo mật (`transfer`) chuyển sang trạng thái vô hiệu hóa kèm huy hiệu khóa (🔒 Locked).
  - **Chặn truy cập bằng `DomainWhoisPendingBlocker`**: Nếu người dùng cố ý chuyển đến URL của các tab kỹ thuật khi tên miền chưa kích hoạt, giao diện sẽ hiển thị thành phần chặn `DomainWhoisPendingBlocker` giải thích rõ lý do tên miền đang chờ xác thực WHOIS eKYC, đồng thời cung cấp nút chuyển hướng trực tiếp người dùng về tab hồ sơ chủ thể.
- **Khi tên miền ở trạng thái `active` (hoặc `expiring_soon`):**
  - Mở khóa toàn bộ các tab kỹ thuật.
  - Cho phép người dùng thao tác đầy đủ: thêm/sửa/xóa bản ghi DNS, cập nhật máy chủ NameServer, kích hoạt DNSSEC, bật Registrar Lock, và yêu cầu mã chuyển tên miền (AuthCode).

---

### 3.4. Bảo Mật Route Guard Admin & Tách Biệt Cache Bảng TLD

- **Bảo vệ Route Quản trị (`/domain-management`, `/domain-management/:id`)**:
  - Sử dụng Route Guard lồng ghép trực tiếp tại thuộc tính `beforeLoad` của TanStack Router:
    ```typescript
    beforeLoad: () => {
      const auth = selectCurrentUser(store.getState());
      if (auth?.type !== 'user') {
        throw redirect({
          to: ROUTE.DASHBOARD,
        });
      }
    }
    ```
  - Cơ chế này đảm bảo chỉ tài khoản có quyền quản trị viên nội bộ (`user`) mới được phép truy cập vào khu vực cấu hình giá TLD; các tài khoản khách hàng thông thường sẽ lập tức bị chặn và chuyển hướng về trang Dashboard.
- **Tách biệt Cache Phân trang Bảng TLD (`getProductDomainsTable`)**:
  - Phân tách rõ ràng giữa endpoint phục vụ giao diện giới thiệu/mua sắm sản phẩm (`getInfiniteProducts` - cơ chế Infinite Scroll tự merge danh sách) và endpoint phục vụ bảng quản trị TLD (`getProductDomainsTable`).
  - `getProductDomainsTable` sử dụng phân trang truyền thống theo trang (`page`, `limit`), quản lý cache tag riêng biệt (`Product-domain`), không gộp mảng dữ liệu giữa các trang (no infinite scroll merge), giúp bảng quản trị phân trang chính xác, độc lập và dễ dàng invalidate khi cập nhật giá TLD.

---

## 4. Quick Start Guide

### Step 1: Clone the repository and install dependencies

```bash
git clone <repository-url>
cd Satek-Client-FE
npm install
```

### Step 2: Setup Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Configure your environment settings in `.env`:

```env
# Application Title
VITE_APP_TITLE="Satek"

# API Base URL
VITE_API_BASE_URL="https://crm-api.satek.vn/v1"

# Environment (development | staging | production)
VITE_ENV="development"

# Webmail & External Service URLs
VITE_WEBMAIL_URL="https://mailpro.satek.vn"
VITE_DOMAIN_WEB="https://web.satek.vn"
VITE_API_VIET_QR="https://api.vietqr.io/v2"
```

### Step 3: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 5. Core Design Patterns & Code Examples

### A. RTK Query: Data Transformation with `transformResponse` & `src/helpers/dataMappers.ts` *(Optional / When Needed)*

When the Backend API returns raw response structures (e.g. `snake_case`, nested fields, or missing default values), use pure mapper functions in `src/helpers/dataMappers.ts` combined with `transformResponse` to normalize the payload into clean UI models before saving to the Redux cache:

```ts
// 1. Define pure mapper in src/helpers/dataMappers.ts
export const mapRawExampleToItem = (raw: RawExampleDto): ExampleItem => ({
  id: String(raw.item_id),
  name: raw.item_name,
  category: raw.item_category ?? 'General',
  price: Number(raw.unit_price || 0),
  status: raw.is_active ? 'active' : 'inactive',
  tags: raw.tag_list ?? [],
  createdAt: raw.created_at,
});

// 2. Consume in src/store/api/exampleApi.ts
export const exampleApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getExamples: build.query<PaginatedResponse<ExampleItem>, ExampleQueryParams>({
      query: (params) => ({ url: '/examples', params }),
      providesTags: ['Example'],
      transformResponse: (
        response: ApiResponse<{
          items: RawExampleDto[];
          total: number;
          page: number;
          limit: number;
        }>,
      ) => ({
        data: response.data.items.map(mapRawExampleToItem),
        meta: {
          pagination: {
            total: response.data.total,
            current_page: response.data.page,
            per_page: response.data.limit,
            total_pages: Math.ceil(response.data.total / response.data.limit),
            count: response.data.items.length,
          },
          include: [],
        },
      }),
    }),
  }),
});
```

### B. RTK Query: Store Synchronization with `onQueryStarted` & `onCacheEntryAdded`

- **`onQueryStarted`**: Dispatch slice actions to sync data with the global Redux store upon successful mutation or query fulfillment.
- **`onCacheEntryAdded`**: Track the cache entry lifecycle (e.g. loading initial master data or setting up WebSocket subscriptions).

```ts
createExample: build.mutation<ExampleItem, CreateExamplePayload>({
  query: (body) => ({ url: '/examples', method: 'POST', body }),
  invalidatesTags: ['Example'],
  async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
    try {
      const { data } = await queryFulfilled;
      // Automatically sync newly created item into global Redux state
      dispatch(setSelectedItem(data));
    } catch {
      // Handled by UI or error middleware
    }
  },
}),
```

### C. Reading Global State with Typed Selectors (`useAppSelector`)

```tsx
import { useAppSelector } from '@/store/hooks';
import {
  selectCurrentLanguage,
  selectSelectedItem,
  selectGlobalFilter,
} from '@/store/selectors';

export const MyComponent = () => {
  const currentLang = useAppSelector(selectCurrentLanguage);
  const selectedItem = useAppSelector(selectSelectedItem);
  const globalFilter = useAppSelector(selectGlobalFilter);

  return (
    <div>
      {selectedItem?.name} ({currentLang})
    </div>
  );
};
```

### D. Dispatching Actions to Store (`useAppDispatch`)

```tsx
import { useAppDispatch } from '@/store/hooks';
import { setGlobalFilter, setSelectedItem } from '@/store/slices/appSlice';
import { setLanguage } from '@/store/slices/sidebarSlice';

export const MyControls = () => {
  const dispatch = useAppDispatch();

  const handleSearch = (keyword: string) => {
    dispatch(setGlobalFilter({ search: keyword }));
  };

  const handleSwitchLanguage = () => {
    dispatch(setLanguage('en'));
  };

  return (/* JSX */);
};
```

---

## 6. Step-by-Step Developer Workflow

When developing a new feature (e.g., `Product` or `User`), follow this standardized 6-step workflow:

1. **Step 1: Define TypeScript Types (`src/types/`)**
   Create `src/types/product.types.ts` defining DTOs, UI models, and payloads. Re-export them in `src/types/index.ts`.
2. **Step 2: Create Data Mapper (`src/helpers/dataMappers.ts`) — *(Optional / When Needed)***
   *Only required when the Backend API returns non-standard formats (snake_case, nested structures, or missing defaults).* If the backend already returns clean camelCase models matching the UI types, skip this step and use the types directly from Step 1.
3. **Step 3: Create API Service (`src/store/api/`)**
   Create `src/store/api/productApi.ts` using `baseApi.injectEndpoints`, configure `providesTags` and `invalidatesTags` (add `transformResponse` if using mappers from Step 2).
4. **Step 4: Create Slice & Selectors (`src/store/slices/` & `src/store/selectors/`) — *(Optional / When Needed)***
   *Only create a slice when state must be shared globally across independent views* (e.g. global filters, selected entity, cart items). For local view state, standard `useState` is preferred.
5. **Step 5: Build UI Components (`src/components/`)**
   Create `src/components/product/` containing `ProductTable.tsx`, `ProductModal.tsx`. Reuse atomic components from `src/components/common/`.
6. **Step 6: Declare Route (`src/routes/`)**
   Create `src/routes/(auth)/_layout/product.tsx`. TanStack Router will automatically detect the new file and update `routeTree.gen.ts`.

---

## 7. Shared UI Kit Catalog (`src/components/common/`)

The application includes 22+ pre-built, accessible UI components styled with Tailwind CSS:

- **Button**: Multi-variant buttons (`primary`, `light`, `danger`, `success`, `link`) supporting loading spinners and `asChild` composition.
- **Table**: Fixed table layout supporting custom cell renderers, skeleton loading states, and column alignment.
- **DialogWrapper**: Radix UI modal wrapper with smooth animations, backdrop scroll lock, and portal rendering.
- **ConfirmDialog**: Confirmation dialog for destructive actions with built-in loading states.
- **Select (SelectCustom)**: Enhanced React Select with portal targeting, custom scrollbars, and single/multi-selection.
- **Input & Textarea**: Form inputs with integrated error states and validation feedback.
- **Datebox & Calendar**: Interactive calendar and date picker components.
- **TimeBox**: Time picker supporting hour/minute selection.
- **Checkbox**: Accessible checkbox component.
- **Paginate**: Synchronized pagination control powered by `rc-pagination`.
- **Popover & DropdownMenu**: Radix UI dropdown menus and contextual popovers.
- **ScrollArea**: Customized scroll container with cross-browser scrollbar styling.
- **Spinner & Skeleton**: Loading indicators and placeholder skeleton loaders.
- **ErrorBoundary**: React Error Boundary with fallback UI and page reload recovery.
- **Toaster**: Sonner notification system supporting success, error, warning, and info toasts.

---

## 8. Code Standards & Git Workflow

### Available NPM Scripts

- `npm run dev`: Start local development server with instant HMR.
- `npm run build`: Type-check (`tsc -b`) and bundle for production (`vite build`).
- `npm run typecheck`: Run strict TypeScript validation without emitting output (`tsc --noEmit`).
- `npm run lint`: Check syntax and code rules with ESLint.
- `npm run lint:fix`: Automatically fix ESLint and Prettier formatting errors.
- `npm run preview`: Preview the production bundle locally.

### Git Commit Conventions (Conventional Commits)

The repository enforces **Husky** and **Commitlint**. All commit messages must follow the Conventional Commits specification:

- `feat: add product management table and filters`
- `fix: resolve pagination offset calculation on mobile view`
- `refactor: optimize data mapper for user profile endpoint`
- `docs: update developer onboarding guide`
- `chore: bump dependencies to latest stable versions`

---

## 9. Contributing & Credits

- Maintained and developed by **Satek Frontend Team**.
- For feature requests, architectural improvements, or bug reports, please submit an **Issue** or create a **Pull Request**.
