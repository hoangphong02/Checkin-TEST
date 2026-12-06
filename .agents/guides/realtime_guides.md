# CẨM NANG TÍCH HỢP REALTIME & ĐỒNG BỘ DỮ LIỆU (REALTIME & SOCKET INTEGRATION GUIDE)

> [!NOTE]
> Tài liệu này chuẩn hóa toàn bộ kiến trúc kết nối **Realtime (WebSocket)**, quy trình đăng ký sự kiện (**Event Registration**), thiết kế **Domain Realtime Hooks**, và kỹ thuật phối hợp đồng bộ giữa **Socket Events** với **RTK Query Cache Tags** trong dự án **Satek Client FE**.
>
> - **Tiêu chuẩn thiết kế (SSOT):** Toàn bộ các module dịch vụ (`Order`, `Mailserver`, `Domain`, `Hosting`...) **bắt buộc tuân thủ 100% mô hình phòng cấp Customer (`customers.{customerId}`) theo chuẩn thực tế của Order**.
> - Quy chuẩn chung về Realtime-Primary Sync: xem [`.agents/rules/quy_chuan_code_cong_ty.md` (Mục 4.1)](../rules/quy_chuan_code_cong_ty.md).
> - Quy chuẩn về Phối hợp Mutation & Cache Tags Invalidation: xem [`.agents/rules/api.md` (Mục 4.3)](../rules/api.md).
> - Quy chuẩn về Single Source of Truth (SSOT) & Constants: xem [`.agents/rules/rules.md`](../rules/rules.md).

---

## 1. NGUYÊN TẮC CỐT LÕI: PHÒNG CẤP CUSTOMER (CUSTOMER-LEVEL ROOM MANDATE)

### 1.1. Học tập từ Mẫu Chuẩn Thực Tế của Order

Trong dự án, module **Order** là chuẩn mực kiến trúc Realtime thực tế:

- **Không phân phòng theo từng đơn hàng chi tiết (`orders.{id}`):** Toàn bộ sự kiện đơn hàng (`orders.created`, `orders.updated`) đều được backend phát vào duy nhất một phòng của khách hàng: `customers.{customerId}`.
- **Bản chất Trigger Signal của Socket Event:**
  - Sự kiện socket chỉ đóng vai trò là một **Trigger Signal** (tín hiệu thông báo) chạy ngầm kích hoạt RTK Query làm mới dữ liệu.
  - Payload của socket chỉ chứa các trường nhận diện và trạng thái tối thiểu (`id`, `status`). Dữ liệu hiển thị UI 100% lấy từ DTO API chính thống thông qua RTK Query Cache Invalidation.
- **Tất cả các dịch vụ (Mailserver, Domain, Hosting...) bắt buộc tuân theo chuẩn này:**
  - **Tuyệt đối KHÔNG tạo room theo chi tiết** dạng `mailservers.{id}` hay `domains.{id}`.
  - Hằng số `REALTIME_ROOMS` trong `src/constants/realtime.ts` **chỉ có 2 loại phòng**: `CUSTOMERS` và `ADMIN`.
  - Root Layout (`src/routes/(auth)/_layout/route.tsx`) là nơi duy nhất chịu trách nhiệm `connect([REALTIME_ROOMS.CUSTOMERS(...)])` khi người dùng đăng nhập.

### 1.2. Tại sao kiến trúc này tối ưu vượt trội?

1. **Một kết nối duy nhất (Single Global Connection):** Ứng dụng chỉ duy trì 1 room socket duy nhất cho toàn bộ phiên làm việc của user.
2. **Đồng bộ tự động cả Danh sách lẫn Chi tiết:** Khi trạng thái dịch vụ thay đổi (tạo mới, hết hạn, kích hoạt), event bắn về phòng của user. RTK Query tự động phát hiện màn hình nào đang mở (bảng danh sách hay trang chi tiết) để kích hoạt re-fetch tự động.
3. **Triệt tiêu nguy cơ rò rỉ Socket (Zero Room Leakage):** Không cần viết logic `joinRoom` / `leaveRoom` phức tạp ở từng trang/modal, loại bỏ hoàn toàn nguy cơ nghẽn socket hay rò rỉ bộ nhớ khi người dùng chuyển trang liên tục.

### 1.3. Kỹ Thuật Phân Nhánh Invalidation Theo Trạng Thái (Status-Driven Cache Invalidation Pattern)

Khi một thực thể dữ liệu dùng chung sự kiện socket cho nhiều giai đoạn trong vòng đời (ví dụ: bản ghi nháp `draft` vs bản ghi chính thức `new`/`active`):

- **Bối cảnh điển hình**: Trong hệ thống, một tài nguyên tạm thời (như đơn hàng nháp `draft` phục vụ Giỏ hàng) và tài nguyên chính thức (Đơn hàng đã chốt) đều phát sinh từ cùng một bảng dữ liệu và dùng chung event `orders.created`, `orders.updated`.
- **Nguyên tắc Invalidation có định hướng (Targeted Invalidation Mandate)**:
  1. **Kiểm tra trạng thái payload (`payload?.status`)**: Handler bắt buộc kiểm tra cờ trạng thái trước khi thực hiện dispatch.
  2. **Tránh re-fetch lãng phí**: Nếu sự kiện chỉ thuộc trạng thái nháp (draft) và không hiển thị trên bảng danh sách chính, **tuyệt đối không invalidate tag `LIST`**. Chỉ invalidate đúng cache tag mục tiêu (ví dụ: tag `CART`).
  3. **Đồng bộ chuyển tiếp (State Transition Sync)**: Khi tài nguyên chuyển từ trạng thái tạm sang chính thức (ví dụ: từ `draft` sang `new` sau khi thanh toán), tiến hành invalidate đồng thời tag danh sách (`LIST`), chi tiết đơn (`order.id`), và tag của tài nguyên tạm (`CART`) để dọn sạch dữ liệu cũ.

---

## 2. TỔNG QUAN KIẾN TRÚC 4 TẦNG (4-TIER REALTIME ARCHITECTURE)

```mermaid
graph TD
    A["Tầng 1: Global SDK CDN (window.SRealtime tại index.html)"] --> B1["Tầng 2A: Core Connection Hook (useRealtime.ts)"]
    B1 --> B2["Tầng 2B: Declarative Hook (useRealtimeEvents.ts - Latest Ref Pattern)"]
    B2 --> C["Tầng 3: Domain Event Hooks (useOrderRealtime, useMailserverRealtime)"]
    C --> D["Tầng 4: RTK Query Cache Invalidation (100% Silent Sync)"]
    B1 --> E["Layout Lifecycle (src/routes/(auth)/_layout/route.tsx - Room: customers.id)"]
    C --> F["Mounting Strategy (AuthenticatedLayout cho Global Sync, Page cho Module Sync)"]
```

1. **Tầng 1 - Global SDK CDN:** Nạp `<script src="https://realtime.satek.vn/1.3/all.min.js"></script>` trong `index.html`.
2. **Tầng 2 - Core Connection & Declarative Event Hooks:** 
   - `useRealtime`: Quản lý kết nối token, authenticate, join room và phân phối sự kiện theo mô hình **Event Bus / Pub-Sub** nội bộ (`type RealtimeCallback = (payload: unknown) => void;`). Cơ chế này đảm bảo Type-Safety tuyệt đối cho người dùng bên ngoài qua Generic `<K extends RealtimeEventName>` (`addEventListener`, `removeEventListener`), đồng thời triệt tiêu hoàn toàn lỗi TypeScript TS2345 (Union Contravariance) khi duyệt mảng `REALTIME_EVENTS`.
   - `useRealtimeEvents`: Hook khai báo sử dụng **Latest Ref Pattern** giúp đăng ký sự kiện an toàn, loại bỏ 100% nguy cơ Stale Closure và tự động dọn dẹp (cleanup) khi unmount.
3. **Tầng 3 - Domain Event Hooks (`use{Domain}Realtime`):** Mỗi domain có hook riêng (`useOrderRealtime`, `useMailserverRealtime`), lắng nghe sự kiện từ phòng của user và thực hiện phân nhánh invalidation.
4. **Tầng 4 - RTK Query Silent Sync:** Tận dụng `api.util.invalidateTags` để tự động làm mới dữ liệu cho các component đang mount trên giao diện mà không cần reload trang hay bắn popup làm phiền người dùng (100% Silent Sync).

---

## 3. QUY TRÌNH 4 BƯỚC TRIỂN KHAI TÍNH NĂNG REALTIME MỚI

Mọi module dịch vụ mới đều triển khai tuần tự theo 4 bước chuẩn thực tế sau:

### Bước 1: Khai báo Sự kiện & Định nghĩa Kiểu Payload

1. Thêm tên sự kiện mới vào mảng `REALTIME_EVENTS` trong `src/constants/realtime.ts`:

```typescript
// src/constants/realtime.ts
import type { RealtimeEventName } from '@/types';

export const REALTIME_ROOMS = {
  CUSTOMERS: (customerId: number) => `customers.${customerId}`,
  ADMIN: 'admin',
} as const;

export const REALTIME_EVENTS: readonly RealtimeEventName[] = [
  // Order & Cart events
  'orders.created',
  'orders.updated',

  // Mailserver events
  'mailservers.created',
  'mailservers.updated',
];
```

2. Định nghĩa kiểu dữ liệu payload tập trung trong `src/types/realtime.types.ts`:

```typescript
// src/types/realtime.types.ts
import type { ApiOrderStatus } from './order.types';

export interface RealtimeEventPayloads {
  'orders.created': {
    order?: {
      id?: number;
      status?: ApiOrderStatus;
    };
  };
  'orders.updated': {
    order?: {
      id?: number;
      status?: ApiOrderStatus;
    };
  };
  'mailservers.created': {
    mailserver?: {
      id?: number;
      status?: string;
      domain_name?: string;
    };
  };
  'mailservers.updated': {
    mailserver?: {
      id?: number;
      status?: string;
      is_dns_verified?: boolean;
      domain_name?: string;
    };
  };
}

export type RealtimeEventName = keyof RealtimeEventPayloads;
```

---

### Bước 2: Xây dựng Custom Domain Hook với `useRealtimeEvents`

Tận dụng hook khai báo `useRealtimeEvents` để viết domain hook ngắn gọn, sạch sẽ, triệt tiêu boilerplate `useEffect` và `addEventListener/removeEventListener` thủ công:

#### Trường hợp A: Chuẩn hóa Domain Hook thông thường (Ví dụ: `useMailserverRealtime.ts`)

```typescript
// src/hooks/realtime/useMailserverRealtime.ts
import { useAppDispatch } from '@/store/hooks';
import { emailApi } from '@/store/api';
import { useRealtimeEvents } from './useRealtimeEvents';

/**
 * Hook đồng bộ dữ liệu Mailserver theo thời gian thực (Silent Sync).
 */
export function useMailserverRealtime(): void {
  const dispatch = useAppDispatch();

  useRealtimeEvents({
    // 1. Khi có Mailserver mới được tạo/cấp phát thành công (Ưu tiên 1)
    'mailservers.created': () => {
      dispatch(
        emailApi.util.invalidateTags([{ type: 'Mailserver', id: 'LIST' }]),
      );
    },

    // 2. Khi trạng thái Mailserver thay đổi (Ưu tiên 1, 2, 3: Kích hoạt, Xác minh DNS, Gia hạn, Nâng cấp)
    'mailservers.updated': (payload) => {
      const mailserver = payload?.mailserver;

      dispatch(
        emailApi.util.invalidateTags([
          // Làm mới danh sách Mailserver (cột trạng thái, ngày hết hạn, gói dịch vụ)
          { type: 'Mailserver', id: 'LIST' },
          // Làm mới chi tiết Mailserver (Ưu tiên 2: mở khóa tab DNS; Ưu tiên 3: ngày hết hạn & quota)
          ...(mailserver?.id
            ? [{ type: 'Mailserver' as const, id: mailserver.id }]
            : []),
          // Ưu tiên 3: Làm mới danh sách tài khoản & bí danh để cập nhật hạn mức hòm thư tối đa (used/max)
          { type: 'EmailAccount', id: 'LIST' },
          { type: 'EmailAlias', id: 'LIST' },
          // Ưu tiên 3: Làm mới danh sách đơn hàng liên quan đến giao dịch gia hạn / nâng cấp
          { type: 'Order', id: 'LIST' },
        ]),
      );
    },
  });
}
```

#### Trường hợp B: Áp dụng Status-Driven Invalidation Pattern (Ví dụ: `useOrderRealtime.ts`)

Khi sự kiện socket phục vụ cả dữ liệu nháp (Giỏ hàng) và dữ liệu chính thức (Đơn hàng):

```typescript
// src/hooks/realtime/useOrderRealtime.ts
import { useAppDispatch } from '@/store/hooks';
import { orderApi } from '@/store/api';
import { useRealtimeEvents } from './useRealtimeEvents';

export function useOrderRealtime(): void {
  const dispatch = useAppDispatch();

  useRealtimeEvents({
    // 1. Xử lý khi có đơn hàng mới (hoặc thêm món vào giỏ draft)
    'orders.created': (payload) => {
      const order = payload?.order;
      const isDraft = order?.status === 'draft';

      if (isDraft) {
        // TARGETED INVALIDATION: Chỉ làm mới giỏ hàng, KHÔNG đụng đến bảng đơn hàng
        dispatch(orderApi.util.invalidateTags([{ type: 'Order', id: 'CART' }]));
        return;
      }

      // ĐƠN HÀNG THẬT: Invalidate danh sách đơn, dọn giỏ và chi tiết đơn nếu có ID
      dispatch(
        orderApi.util.invalidateTags([
          { type: 'Order', id: 'LIST' },
          { type: 'Order', id: 'CART' },
          ...(order?.id ? [{ type: 'Order' as const, id: order.id }] : []),
        ]),
      );
    },

    // 2. Xử lý khi trạng thái thay đổi (hoặc cập nhật số lượng trong giỏ)
    'orders.updated': (payload) => {
      const order = payload?.order;
      const isDraft = order?.status === 'draft';

      if (isDraft) {
        // TARGETED INVALIDATION: Chỉ làm mới giỏ hàng
        dispatch(orderApi.util.invalidateTags([{ type: 'Order', id: 'CART' }]));
        return;
      }

      // ĐƠN HÀNG THẬT: Invalidate danh sách, dọn giỏ sau checkout và chi tiết đơn
      dispatch(
        orderApi.util.invalidateTags([
          { type: 'Order', id: 'LIST' },
          { type: 'Order', id: 'CART' },
          ...(order?.id ? [{ type: 'Order' as const, id: order.id }] : []),
        ]),
      );
    },
  });
}
```

---

### Bước 3: Barrel Export tại `src/hooks/realtime/index.ts`

```typescript
// src/hooks/realtime/index.ts
export * from './useOrderRealtime';
export * from './useMailserverRealtime';
export * from './useRealtimeEvents';
export * from './useRealtime';
```

Và các component bên ngoài chỉ import qua alias chuẩn `@/hooks`:

```typescript
import { useMailserverRealtime, useOrderRealtime } from '@/hooks';
```

---

### Bước 4: Chiến Lược Mount Hook & Khử Trùng Lặp Listener

Tùy theo phạm vi ảnh hưởng của domain, áp dụng một trong hai chiến lược mount sau:

#### A. Mount Toàn Cục (Global Layout Mounting):
- **Phạm vi áp dụng**: Các tài nguyên hiển thị xuyên suốt toàn bộ ứng dụng (ví dụ: `useOrderRealtime` cần cập nhật badge giỏ hàng trên `AppHeader`).
- **Nơi đặt**: Gắn trực tiếp tại `src/components/layout/AuthenticatedLayout.tsx`:
  ```tsx
  export const AuthenticatedLayout: FC<AuthenticatedLayoutProps> = ({ children }) => {
    useGetProfileQuery();
    // REALTIME: Đồng bộ trạng thái Đơn hàng, Dịch vụ và Giao dịch toàn cục (Silent Sync)
    useOrderRealtime();
    useMailserverRealtime();
    useTransactionRealtime();
    // ...
  };
  ```
- **Quy tắc chống trùng lặp (No Duplicate Listener Mandate)**: Khi một hook đã được mount toàn cục tại `AuthenticatedLayout`, các trang con bên trong (như `OrdersPage`, `OrderDetailPage`) **tuyệt đối không gọi lại hook đó** nhằm tránh việc tạo 2 listener cùng lúc cho một sự kiện.

#### B. Mount Cục Bộ (Feature Page Mounting):
- **Phạm vi áp dụng**: Các hook realtime đặc thù theo tính năng chỉ cần cập nhật khi người dùng đang ở trong các màn hình của module đó.
- **Nơi đặt**: Gọi tại component trang Danh sách hoặc trang Chi tiết của module đó. Khi người dùng rời khỏi module, `useRealtimeEvents` tự động dọn dẹp listener.

---

## 4. CHIẾN LƯỢC ĐỒNG BỘ CACHE RTK QUERY (TAG INVALIDATION LÀ SSOT)

- **Quy chuẩn duy nhất:** Khi nhận socket event, luôn sử dụng `dispatch(api.util.invalidateTags([...]))`.
- **Cơ chế hoạt động:**
  1. Khi dispatch invalidate tags: Redux Store đánh dấu các active query subscription khớp với tags là hết hạn (`isInvalidated: true`).
  2. **Nếu component tương ứng đang được mount trên màn hình:** RTK Query lập tức kích hoạt lại query GET ngầm để cập nhật dữ liệu mới nhất từ backend mà không giật màn hình (no UI jitter).
  3. **Nếu component không mount (người dùng đang ở trang khác):** RTK Query không gọi API thừa, chỉ xóa cache cũ để khi người dùng chuyển vào trang đó mới fetch dữ liệu mới.
- **Cơ chế khử trùng lặp (Deduplication Guarantee):**
  RTK Query gom nhóm các tag bị invalidate theo từng `queryCacheKey` độc lập (dạng `Set`). Dù một query cung cấp nhiều tags khớp với mảng invalidation, RTK Query **chỉ gửi đúng 1 request API duy nhất**, hoàn toàn không phát sinh duplicate network request.
- **100% Silent Sync:**
  Socket event đóng vai trò là một Trigger Signal chạy ngầm. Không lạm dụng toast popup thông báo trong socket listener để tránh gây gián đoạn và spam giao diện khi người dùng thao tác trên nhiều tab.

---

## 5. BỘ QUY TẮC PHÒNG CHỐNG ANTI-PATTERNS BẮT BUỘC

1. **Tuyệt đối không tạo room chi tiết:** Cấm định nghĩa `mailservers.${id}`, `domains.${id}` trong `REALTIME_ROOMS`. Mọi nghiệp vụ đều gắn liền với quyền sở hữu của Customer trong room `customers.${customerId}`.
2. **Không tạo type Payload ảo:** Không tự ý bịa các field không có trong socket payload. Khai báo đúng các trường backend gửi về (`id`, `status`) trong `RealtimeEventPayloads`. Dữ liệu hiển thị chi tiết luôn lấy từ DTO chính thống của backend qua API GET.
3. **Cấm viết tay `addEventListener/removeEventListener` trong Domain Hook:** Bắt buộc sử dụng hook khai báo chuẩn `useRealtimeEvents` để loại bỏ Stale Closure và tự động cleanup.
4. **Cấm bỏ qua kiểm tra trạng thái khi tài nguyên có nhiều giai đoạn (Status Branching Violation):** Nếu một sự kiện đại diện cho cả bản ghi nháp và chính thức, bắt buộc phải phân nhánh `status` để thực hiện Targeted Invalidation, tránh invalidate tag `LIST` cho các bản ghi nháp.
5. **Cấm mount trùng lặp giữa Layout và Page:** Nếu một realtime hook đã được kích hoạt ở cấp Layout, các trang con không được gọi lại hook đó.
6. **Không gọi API trực tiếp trong Realtime Hook:** Chỉ dispatch `invalidateTags`, không tự ý gọi `trigger()` hay dispatch cập nhật state thủ công làm phát sinh loop hoặc double dispatch.
7. **Luôn đọc dữ liệu qua đối tượng tài nguyên lồng (Resource Object Scope):**
   ```typescript
   // ❌ SAI: Đọc trường phẳng cấp ngoài không tồn tại trong payload thực tế
   const isDraft = payload?.status === 'draft';
   const targetId = payload?.id;

   // ✅ ĐÚNG: Bóc tách đối tượng lồng trước khi đọc thuộc tính
   const order = payload?.order;
   const isDraft = order?.status === 'draft';
   const targetId = order?.id;
   ```

---

## 6. CHECKLIST NGHIỆM THU TÍNH NĂNG REALTIME (QUALITY AUDIT CHECKLIST)

Mọi tính năng hoặc PR liên quan đến Realtime bắt buộc phải kiểm tra đạt 100% các tiêu chí sau:

- [ ] Sử dụng phòng chuẩn `customers.{customerId}`, không tạo thêm room chi tiết.
- [ ] Tên sự kiện mới được thêm đầy đủ vào mảng `REALTIME_EVENTS` trong `src/constants/realtime.ts`.
- [ ] Kiểu dữ liệu payload được khai báo chuẩn xác trong `RealtimeEventPayloads` (`src/types/realtime.types.ts`).
- [ ] Hook domain (`use{Domain}Realtime.ts`) được xây dựng qua hook khai báo `useRealtimeEvents`.
- [ ] Áp dụng đúng Status-Driven Invalidation Pattern nếu sự kiện liên quan đến nhiều trạng thái vòng đời.
- [ ] Invalidation sử dụng đúng cache tags của RTK Query (`{ type: 'Feature', id }` và `{ type: 'Feature', id: 'LIST' }`).
- [ ] Tuân thủ nguyên tắc 100% Silent Sync (không spam toast popup trong socket handler).
- [ ] Vị trí mount hook hợp lý (toàn cục tại Layout hoặc cục bộ tại Feature Page), không bị duplicate listener.
- [ ] Re-export đầy đủ qua `src/hooks/realtime/index.ts` và `@/hooks`.
- [ ] Kiểm tra lệnh `npm run typecheck` (`tsc --noEmit`) đạt `0 errors`.
- [ ] Kiểm tra lệnh `npm run lint` đạt `0 errors, 0 warnings`.
- [ ] Kiểm tra lệnh `npm run build` thành công.
