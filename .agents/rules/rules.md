---
trigger: always_on
---

# QUY TẮC CHUẨN (STANDARD RULES)

> [!NOTE]
> File này thiết lập các quy tắc chuẩn kiến trúc cốt lõi của dự án Satek Client FE.
>
> - Quy chuẩn kiến trúc về **API, RTK Query & Truy vấn dữ liệu**: xem [`api.md`](./api.md).
> - Quy chuẩn kiến trúc về **Trang danh sách, Quản lý State Bộ lọc, Phân trang và Tabs i18n**: xem [`list_page_table_rules.md`](./list_page_table_rules.md).
> - Toàn bộ các quy chuẩn chung về **TypeScript Strict, React Hooks, UI/Layout, Z-Index, Realtime Sync, Git Workflow & Quality Gates**: xem [`quy_chuan_code_cong_ty.md`](./quy_chuan_code_cong_ty.md).
> - Quy chuẩn về **Đa ngôn ngữ, Từ điển Locales, Scoped Namespace & Hàm dịch Trans**: xem [`i18n.md`](./i18n.md).
> - Quy chuẩn về **Xử lý Form, Formik, Yup Schema & Chống Race Condition**: xem [`form_and_validation_rules.md`](./form_and_validation_rules.md).

---

## 1. NGUYÊN TẮC SINGLE SOURCE OF TRUTH (SSOT) & CẤM TƯƠNG THÍCH NGƯỢC

### 1.1. Nghiêm cấm giữ lại Alias / Props tương thích ngược khi Refactor

- **Nguyên tắc cốt lõi:** Mỗi thực thể dữ liệu, cấu hình hoặc trạng thái chỉ được phép bắt nguồn từ một nguồn dữ liệu duy nhất và chuẩn xác (Single Source of Truth).
- **Tuyệt đối KHÔNG sử dụng tương thích ngược (No Backward-Compatibility Aliases):**
  - Khi thực hiện tái cấu trúc (refactoring), đổi tên biến, đổi tên model, props, Redux action/selector hoặc endpoints API, bắt buộc phải đổi đồng bộ và triệt để **100% trên toàn bộ các tầng**:
    - TypeScript Interfaces & Types (`src/types/`)
    - Redux Store, Slices & Selectors (`src/store/`)
    - RTK Query API Endpoints, Tags & Hooks (`src/store/api/`)
    - Mappers, Helpers & Mock Data (`src/helpers/`, `src/mocks/`)
    - Component Props (cha, con, tabs, modals) & UI Pages
  - **Không giữ 2 nguồn dữ liệu/props song song:** Nghiêm cấm component nhận cả 2 props song song cho cùng một đối tượng (ví dụ: cấm nhận cùng lúc `workspace` và `mailserver`, hay `workspaceId` và `mailserverId`).
  - **Không re-export alias gây xung đột HMR:** Tuyệt đối không tạo file alias re-export component cũ (ví dụ: `export const EmailWorkspaceTable = MailserverTable`) khi đã có component mới, nhằm tránh làm ô nhiễm namespace và gây lỗi xung đột Vite Fast Refresh / HMR Invalidation.

### 1.2. Nguyên tắc Dữ liệu Thật thay thế Mock (Real Data Over Mocks)

- **100% API-Driven:** Khi một module hoặc endpoint đã có API backend hoạt động và cung cấp dữ liệu thực tế, bắt buộc toàn bộ luồng hiển thị và nghiệp vụ của frontend phải kết nối trực tiếp với API backend và triệt tiêu hoàn toàn mock mồ côi (Dead Mock Cleanup).
- 👉 **Quy chuẩn chi tiết:** Xem toàn bộ quy định kết nối API thật, triệt tiêu mock và phòng ngừa Schema Drift tại [`api.md` (Mục 1)](./api.md).

### 1.3. Nghiêm cấm Hardcode Giá trị Cấu hình & Hằng số Rải rác (Constants SSOT Mandate)

- **Quy định:** Mọi giá trị cấu hình hệ thống, chuỗi định dạng ngày tháng (`DATE_FORMAT_API`, `DATE_FORMAT_DISPLAY`), số dòng phân trang (`DEFAULT_LIMIT`, `LIMIT_OPTIONS`), kích thước tệp tải lên (`MAX_UPLOAD_FILE_SIZE_MB`), hoặc các cờ trạng thái dùng chung **bắt buộc phải được khai báo tập trung tại `@/constants` (`src/constants/config.ts`)**.
- **Tuyệt đối CẤM:**
  - Không hardcode các chuỗi literal (ví dụ: `'YYYY-MM-DD'`, `'DD/MM/YYYY'`, `limit: 20`, `5 * 1024 * 1024`) rải rác bên trong components, modals, form states hoặc helpers.
  - Khi khởi tạo giá trị mặc định cho form hoặc state, bắt buộc import và sử dụng hằng số chuẩn từ `@/constants` (ví dụ: `moment().format(DATE_FORMAT_API)`).
- **Mục đích:** Loại trừ triệt để sự phân mảnh giá trị, đảm bảo khi thay đổi định dạng hoặc cấu hình toàn hệ thống chỉ cần sửa tại 1 điểm duy nhất (Single Source of Truth).

---

## 2. 🚦 TANSTACK ROUTER & THIN ROUTE ADAPTER

- **Thin Route Delegation:** File trong `src/routes/**` chỉ làm nhiệm vụ parse query search params (`validateSearch`), auth loader, và render đúng 1 dòng Page component từ `@/components/{module}` (file route < 20-30 dòng, không chứa JSX layout/form).
- **Dynamic Param Naming:** Mọi file route detail đặt tên thống nhất là `$id.tsx` / `$id.lazy.tsx` (nhận param qua `Route.useParams()`).
- **Zero Standalone Create Route (Cấm route /create riêng lẻ):**
  - Tuyệt đối **KHÔNG tạo route `/create` riêng biệt** (ví dụ: `src/routes/.../{feature}/create.lazy.tsx` hoặc sub-route `/{feature}/create`).
  - Toàn bộ thao tác tạo mới (Create Ticket, Create Account, Create Domain...) phải do **chính trang nơi phát sinh hành động (như `{Feature}ListPage`, điển hình là `SupportListPage`) trực tiếp điều phối việc hiển thị**:
    - **Tôn trọng bản chất UI của từng tính năng (UI Role Fidelity):**
      - **Dạng Form View / Sub-view** (như `CreateSupportTicketForm` trong Support): `SupportListPage` trực tiếp kiểm soát việc chuyển đổi trạng thái hiển thị giữa bảng dữ liệu và form tạo mới qua state UI (tuân thủ quy tắc `is[Feature][State]`, ví dụ `isCreateTicketVisible`), Form View nhận callback `onBack` / `onSuccess` để đóng lại danh sách.
      - **Dạng Dialog / Modal / Drawer** (như `CreateAccountModal` trong Email): `ListPage` hoặc Tab cha trực tiếp sở hữu state mở/đóng (`isCreateAccountOpen`).
  - *Ví dụ đối chiếu chuẩn mực (Case Study Support - Form View):*
    - ❌ *Sai (Anti-pattern):* Tạo route `src/routes/(auth)/_layout/support/create.lazy.tsx` trỏ tới wrapper `CreateSupportTicketPage`. Khi người dùng bấm tạo mới, trình duyệt chuyển hướng toàn trang làm mất trắng trạng thái tìm kiếm, bộ lọc tab và số trang hiện tại của danh sách.
    - ✅ *Đúng (SSOT Orchestrator Pattern):* `SupportListPage` tự quản lý hiển thị `CreateSupportTicketForm`:
      ```tsx
      export const SupportListPage: FC = () => {
        // UI: Quản lý hiển thị Form View tạo mới theo chuẩn is[Feature][State]
        const [isCreateTicketVisible, setIsCreateTicketVisible] = useState(false);

        // UI: Chuyển đổi hiển thị Form View tạo mới ngay tại Page
        if (isCreateTicketVisible) {
          return (
            <CreateSupportTicketForm
              onBack={() => setIsCreateTicketVisible(false)}
              onSuccess={() => setIsCreateTicketVisible(false)}
            />
          );
        }

        return (
          <div className="flex flex-col gap-5 w-full mx-auto">
            <SupportHeader onCreateClick={() => setIsCreateTicketVisible(true)} />
            <TableToolbar ... />
            <SupportTable ... />
          </div>
        );
      };
      ```
  - *Lý do kiến trúc & Trải nghiệm người dùng (UX):*
    1. **Bảo toàn ngữ cảnh (Context Preservation):** Giữ nguyên vẹn toàn bộ bộ lọc, phân trang và từ khóa tìm kiếm trong memory của component cha khi chuyển đổi qua lại giữa List và Form View.
    2. **Tối ưu cây định tuyến (Lean Route Tree):** Triệt tiêu hoàn toàn các file route và wrapper page trung gian, giảm tải cho TanStack Router code generator.
    3. **Tận dụng RTK Query Cache Invalidation:** Khi submit form thành công và đóng form view, RTK Query tự động refetch tag `'LIST'` và bảng danh sách ngay lập tức hiển thị dữ liệu mới nhất mà không cần tải lại toàn bộ trang (No full-page refresh).
  - *Ngoại lệ duy nhất:* Các phễu mua hàng hoặc quy trình wizard đa bước toàn trang phức tạp (như Cart Checkout tại `src/routes/.../cart`) có URL query state phân bước chuyên biệt.
- **Zero-Breaking Module Contract:**
  - File `src/components/{module}/index.ts` là Public API Surface duy nhất xuất khẩu toàn bộ module (`export * from './pages'; export * from './shared'; ...`).
  - Các route ngoài (`src/routes/...`) chỉ import thông qua alias đại diện `@/components/{module}`. Nhờ đó, mọi hoạt động tái cấu trúc thư mục con bên trong module (pages, shared, tabs, steps) hoàn toàn không làm gián đoạn hay gãy import path của hệ thống định tuyến (Zero-Breaking).
- **Generated File:** Cấm sửa thủ công `src/routeTree.gen.ts`. Khi có conflict, chạy lại `npm run dev` để sinh tự động.

---

## 3. 📁 CẤU TRÚC FOLDER, BARREL EXPORT & KỶ LUẬT IMPORT

### 3.1. Cấu trúc Folder Chuẩn mực & Ranh giới Phạm vi (Scope Boundaries)

- **Domain Modules:** `src/components/{module}/pages|shared|tabs|modals` kèm `index.ts`.
- **Common Kit:** 7 nhóm tại `src/components/common/` (`cards`, `feedback`, `forms`, `navigation`, `system`, `table`, `ui`).

#### 3.1.1. Nguyên tắc Co-location (Gom theo ngữ cảnh sử dụng)

- **Quy định:** Component, Sub-form hoặc Modal nào chỉ phục vụ riêng cho một Tab hoặc một Step cụ thể thì **BẮT BUỘC** phải nằm ngay bên trong thư mục của Tab/Step đó.
- **Nghiêm cấm:** Tuyệt đối không đẩy các component/modal mang tính cục bộ ra thư mục chung (`shared/` hoặc root component) làm loãng phạm vi sử dụng.
- _Ví dụ:_ Modal tạo tài khoản đặt tại `tabs/accounts/CreateAccountModal.tsx`, icon thương hiệu thẻ thanh toán đặt tại `steps/payment/PaymentBrandIcons.tsx`, modal DNS record đặt tại `tabs/dns/DnsRecordModal.tsx`.

#### 3.1.2. Nguyên tắc Shared Separation (Tách biệt thành phần dùng chung)

- **Quy định:** Thư mục `shared/` nội bộ module chỉ được phép chứa các thành phần thỏa mãn ít nhất một trong 3 điều kiện sau:
  1. Component/Modal được gọi tái sử dụng từ **2 trang (Page) trở lên** trong module (ví dụ: `RenewModal` dùng ở cả danh sách và chi tiết).
  2. Khung layout, Header, Tab Bar, hoặc Sidebar điều hướng ở cấp trang (ví dụ: `{Feature}DetailHeader`, `{Feature}DetailTabs`).
  3. Bảng dữ liệu chính của màn hình danh sách (ví dụ: `{Feature}Table`).

### 3.2. Nghiêm Cấm Import Tương Đối Nhiều Tầng (`../../`)

- **Quy định nghiêm ngặt:** Tuyệt đối **KHÔNG sử dụng** chuỗi import tương đối từ 2 cấp trở lên (`../../`, `../../../`...).
- **Giải pháp bắt buộc:** Bắt buộc sử dụng **Path Alias `@/`** trỏ tới alias gốc tương ứng để đường dẫn code rõ ràng, không bị vỡ khi di chuyển file.
- **Giới hạn duy nhất của import tương đối:**
  1. File anh em cùng cấp trong cùng thư mục: `./` (ví dụ: `import { Sibling } from './Sibling';`).
  2. Thư mục anh em trực tiếp đúng 1 cấp: `../` (ví dụ: từ `pages/` sang `../shared` hoặc `../tabs`).
- **Bảng ánh xạ Path Alias `@/` bắt buộc:**

| Tình huống Import               | ❌ SAI (Cấm dùng `../../`)                                | ✅ ĐÚNG (Dùng Path Alias `@/`)                                  |
| :------------------------------ | :-------------------------------------------------------- | :-------------------------------------------------------------- |
| **Common components**           | `import { Button } from '../../../../components/common';` | `import { Button } from '@/components/common';`                 |
| **Kiểu dữ liệu (Types)**        | `import type { EmailItem } from '../../../types';`        | `import type { EmailItem } from '@/types';`                     |
| **RTK Query API hooks**         | `import { useGetListQuery } from '../../../store/api';`   | `import { useGetListQuery } from '@/store/api';`                |
| **Custom Hooks**                | `import { useDebounce } from '../../../hooks';`           | `import { useDebounce } from '@/hooks';`                        |
| **Hằng số & Cấu hình**          | `import { DEFAULT_LIMIT } from '../../../constants';`     | `import { DEFAULT_LIMIT } from '@/constants';`                  |
| **Tiện ích thuần túy**          | `import { cn } from '../../../utils';`                    | `import { cn } from '@/utils';`                                 |
| **Từ tab/step sâu sang shared** | `import { DetailHeader } from '../../shared';`            | `import { DetailHeader } from '@/components/{feature}/shared';` |

### 3.3. Quy tắc Barrel Import & Chống Circular Dependency

- **Consumer Mandate (Bên ngoài import vào):** Bắt buộc import thông qua barrel `@/components/{module}`, `@/types`, `@/store/api` (cấm import sâu vào từng file con).
- **Internal Restriction (Nội bộ import lẫn nhau):** Trong cùng 1 thư mục **TUYỆT ĐỐI CẤM import từ chính `./index`** (bắt buộc dùng relative `./SiblingComponent` để tránh lỗi vòng lặp phụ thuộc Require Cycles).
- **Cấm import sâu API slice:** Chỉ import hooks và slices từ `@/store/api`, cấm import sâu `src/store/api/*Api.ts`.

---

## 4. ⚖️ PHÂN ĐỊNH TIỆN ÍCH THUẦN TÚY (SRC/UTILS/) VS LOGIC NGHIỆP VỤ (SRC/HELPERS/)

- **`src/utils/` (Pure Utilities - Domain Agnostic):**
  - Chỉ chứa các hàm tiện ích thuần túy (pure functions), hoàn toàn **không có tri thức về nghiệp vụ** (domain-agnostic).
  - Thao tác độc quyền trên các kiểu dữ liệu nguyên thủy: `string`, `number`, `boolean`, `Date`, mảng generic `T[]`.
  - **Nghiêm cấm:** Tuyệt đối không import bất kỳ kiểu dữ liệu Entity/DTO nào từ `src/types/` (như `MailServerData`, `ApiDomain`, `OrderItem`...).
  - Hàm trong `utils` phải có tính tổng quát, có thể tái sử dụng nguyên vẹn ở bất kỳ dự án nào.
  - _Ví dụ chuẩn:_ `cn()`, `formatCurrency()`, `formatBytes()`, `filterByFuzzySearch()`, `slugify()`.

- **`src/helpers/` (Business Logic & Data Mappers - Domain Specific):**
  - Tập trung toàn bộ logic nghiệp vụ (business logic), mappers và cấu hình hiển thị gắn liền với domain/entity của dự án.
  - **Data Mappers / Transformers:** Chuyển đổi dữ liệu thô từ API Response/DTO sang UI ViewModel (ví dụ: `mapApiMailboxToAccountItem`, `mapApiDomainToDomainItem`).
  - **Business Calculations:** Tính toán logic đặc thù domain (tính phí giỏ hàng kèm khuyến mãi, tính ngày hết hạn dịch vụ theo chu kỳ, tính dung lượng quota mailbox).
  - **Status & Badge Display Configs:** Mapping mã trạng thái từ backend sang label tiếng Việt/Anh, màu sắc badge (`statusVariant`), icon (`getMailserverStatusDisplay`, `getOrderStatusConfig`).
  - **Quy ước đặt tên file:** Bắt buộc theo định dạng `{domain}Helpers.ts` hoặc `{domain}Mappers.ts` (ví dụ: `cartHelpers.ts`, `domainMappers.ts`, `emailMappers.ts`).
  - Luôn re-export đầu mối qua `src/helpers/index.ts`.

- **Cấm kỵ (Anti-patterns):**
  - ❌ Cấm đặt Data Mappers hoặc hàm xử lý Entity vào `src/utils/`.
  - ❌ Cấm viết logic tính toán nghiệp vụ inline trực tiếp trong JSX hoặc trong Custom Hook khi có thể trích xuất thành helper testable trong `src/helpers/`.

---

## 5. 💬 QUY CHUẨN COMMENT MÃ NGUỒN (SEMANTIC COMMENT MANDATE)

### 5.1. Nghiêm cấm gán số thứ tự quy tắc vào Comment (No Hardcoded Rule Numbers)

- **Quy định nghiêm ngặt:** Tuyệt đối **KHÔNG** ghi số thứ tự quy tắc, số mục tài liệu hoặc tên file quy tắc cố định vào trong comment mã nguồn (ví dụ: cấm ghi `theo Quy tắc 3.1`, `theo Quy tắc 6`, `theo Section 3.3`, `theo rules.md`).
- **Lý do:** Khi hệ thống tài liệu quy chuẩn được bổ sung, tái cấu trúc hoặc thay đổi thứ tự các mục trong tương lai, các comment ghi số thứ tự này sẽ bị trôi lệch (Out-of-sync / Schema Drift), làm sai lệch bối cảnh và gây khó khăn cho việc bảo trì mã nguồn.

### 5.2. Diễn đạt Bản chất Nghiệp vụ & Kỹ thuật thuần túy (Semantic Intent)

- Mọi chú thích phải tập trung làm rõ lý do kỹ thuật hoặc điều kiện nghiệp vụ thực tế, tuân thủ các tiền tố chuẩn hóa (`// QUYỀN:`, `// LOGIC:`, `// UI:`) được quy định tại [quy_chuan_code_cong_ty.md - Semantic Logic Commenting](./quy_chuan_code_cong_ty.md).
- **Ví dụ đối chiếu:**
  - ❌ _Tránh:_ `// UI: Tạm đóng các tab chưa hoàn thiện API theo Quy tắc 6 (Feature Gating Ritual)`
  - ✅ _Đúng:_ `// UI: Tạm đóng các tab chưa hoàn thiện API (Feature Gating Ritual)`
  - ❌ _Tránh:_ `// UI: Metadata tĩnh của các Tab (Module Scope - Quy tắc 3.1 trong list_page_table_rules.md)`
  - ✅ _Đúng:_ `// UI: Metadata tĩnh của các Tab chi tiết (Module Scope - Hybrid Pattern)`
  - ❌ _Tránh:_ `{/* Backdrop (Z-Index 10000 theo quy chuẩn công ty section 3.3) */}`
  - ✅ _Đúng:_ `{/* Backdrop (Z-Index cố định theo phân lớp Z-Index Dialog) */}`

---

## 6. 📡 QUY CHUẨN API, RTK QUERY & TRUY VẤN DỮ LIỆU

> [!NOTE]
> Toàn bộ quy chuẩn về **Định nghĩa API Endpoints, Parameter Isolation, Strict Query Params, Phân trang mặc định, Cache Tags, Zero-Mapping Rule và Tiêu thụ dữ liệu API** đã được tách thành file quy chuẩn chuyên biệt:
> 👉 Xem chi tiết tại [`api.md`](./api.md).
