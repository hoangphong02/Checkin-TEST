---
name: satek-ui-tokens
description: Chuẩn hóa Design System, Tailwind CSS v4 (@theme), triệt tiêu 100% arbitrary hex (#...), kiểm soát 4 token bo góc và typography utilities cho Satek Client Frontend. Dùng khi viết UI component, style Tailwind, kiểm tra mã màu brand, chỉnh sửa bo góc, typography hoặc responsive.
---

# Satek UI Tokens & Tailwind v4 Standard

Bộ quy chuẩn kiểm soát thiết kế giao diện, Design Tokens và CSS Utilities trên nền tảng **Tailwind CSS v4** (`@theme`) cho dự án **Satek-Client-FE**.

---

## 🎯 Mục Tiêu & Ranh Giới

### Khi nào sử dụng:

- Tạo mới hoặc chỉnh sửa giao diện bất kỳ component nào trong `src/components/`.
- Áp dụng màu sắc, nền (`bg`), viền (`border`), chữ (`text`), icon hoặc hiệu ứng bóng (`shadow`).
- Cấu hình bo góc (`border-radius`) cho Card, Form Input, Tile, Badge hoặc Button.
- Áp dụng các class typography chuẩn: tiêu đề trang, mô tả, header bảng, chỉ số thống kê.
- Kiểm tra tính tương thích responsive trên Mobile / Tablet / Desktop.

### Khi nào KHÔNG sử dụng:

- Viết logic routing (dùng `tanstack-thin-route`).
- Viết API fetch và mutate dữ liệu (dùng `rtk-auth-state-flow`).
- Rà soát toàn bộ code trước khi commit/PR (dùng `satek-qa-gate`).

---

## 🚫 3 BẤT BIẾN CỐT LÕI (ZERO TOLERANCE)

### 1. Zero Arbitrary Hex (Tuyệt đối CẤM mã màu hex tuỳ tiện)

- **CẤM 100%**: `text-[#...]`, `bg-[#...]`, `border-[#...]`, inline `style={{ color: '#...' }}`.
- **BẮT BUỘC**: Dùng các token đã khai báo trong `@theme` tại `src/index.css`.

```tsx
// ❌ SAI: Hardcode mã màu hex
<div className="bg-[#f8f8f8] border border-[#d1d5db] text-[#0f172a]">
  <span className="text-[#ff8a00]">Satek Portal</span>
</div>

// ✅ ĐÚNG: Sử dụng semantic design tokens
<div className="bg-bg-card border border-border-1 text-primary-navy">
  <span className="text-primary">Satek Portal</span>
</div>
```

### 2. Khuyến Nghị Sử Dụng 4 Token Bo Góc Để Đồng Bộ Hệ Thống

Dự án khuyến nghị ưu tiên sử dụng 4 mức bo góc để đồng bộ toàn hệ thống (không bắt buộc tuyệt đối, nhưng nên dùng cho các thành phần layout/card/form):

| Class Bo Góc    | Mục đích sử dụng                                        |
| --------------- | ------------------------------------------------------- |
| `rounded-card`  | Khung Card lớn, Container bảng, Modal Dialog            |
| `rounded-tile`  | Thẻ con, Tab item, Dropdown menu item, Checkbox         |
| `rounded-field` | Input field, Select trigger, Action Button thông thường |
| `rounded-pill`  | Status Badge, Tag tròn, Pill button                     |

> [!NOTE]
> Class `rounded-full` hoàn toàn hợp lệ và được phép sử dụng cho các thành phần hình tròn đặc thù như: **Spinner loading**, **Avatar**, hoặc các **chấm tròn chỉ báo (indicator dots)**.

### 3. Typography Utility Bắt Buộc

Không tự ý kết hợp font-size và font-weight ngẫu nhiên cho các thành phần chính; bắt buộc dùng `@utility`:

| Typography Utility  | Thành phần áp dụng                   |
| ------------------- | ------------------------------------ |
| `page-title`        | Tiêu đề chính của trang              |
| `page-subtitle`     | Đoạn mô tả phụ dưới tiêu đề          |
| `page-eyebrow`      | Nhãn nhỏ phía trên tiêu đề           |
| `section-title`     | Tiêu đề nhóm/phần trong Card         |
| `section-subtitle`  | Mô tả phụ cho nhóm                   |
| `table-header-cell` | Ô tiêu đề cột bảng dữ liệu           |
| `stat-number`       | Chỉ số thống kê lớn                  |
| `stat-label`        | Nhãn tiêu đề cho thẻ chỉ số thống kê |
| `stat-subtext`      | Mô tả phụ bên dưới chỉ số thống kê   |

---

## 🎨 BẢNG TRA CỨU MÀU SẮC CHUẨN (`src/index.css`)

### Core Brand & Text

- `text-primary` / `bg-primary`: Màu thương hiệu chính. Trạng thái hover: `hover:bg-primary-hover` / `hover:text-primary-hover`.
- `text-primary-navy` / `bg-primary-navy`: Màu chính cho heading, tiêu đề trang và text nổi bật. Trạng thái hover: `hover:bg-primary-navy-hover`.
- `text-text-secondary`: Màu văn bản phụ, nhãn thứ cấp.
- `text-text-muted`: Màu văn bản mờ, gợi ý (placeholder).
- `text-text-black`: Màu chữ đen đậm chuẩn.

### Status Badges & Indicators

- Active / Thành công / Đã thanh toán: `bg-status-active`, `text-status-active`, `border-status-active`.
- Pending / Chờ xử lý / Đang chờ gia hạn: `bg-status-pending`, `text-status-pending`, `border-status-pending`.
- Overdue / Quá hạn / Thất bại / Hủy: `bg-status-overdue`, `text-status-overdue`, `border-status-overdue`.

### Backgrounds & Borders

- Nền ứng dụng: `bg-bg-app` (tổng thể) / `bg-bg-main` (vùng nội dung chính).
- Nền khung card, container: `bg-bg-card`.
- Nền hàng tiêu đề bảng dữ liệu: `bg-bg-header-table`.
- Nền thanh tiêu đề trên cùng: `bg-bg-header`.
- Nền phụ, disabled, highlight: `bg-bg-muted`.
- Nền phủ overlay Modal: `bg-bg-backdrop`.
- Viền phân cách chính: `border-border-1`.
- Viền phân cách phụ nhẹ: `border-border-2`.
- Viền ô nhập liệu form: `border-border-input`.

---

## 📱 MOBILE RESPONSIVE & HTML SEMANTICS

1. **Responsive Table Toolbar**:
   - Sử dụng `flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between`.
   - Không để thanh công cụ (Search input, Filter button, Action button) bị tràn chiều ngang trên màn hình nhỏ.
2. **Radix UI `asChild`**:
   - Bắt buộc gắn `asChild` khi bọc custom Button hoặc phần tử React bên trong `PopoverTrigger`, `DialogTrigger`.
   - **CẤM** lồng button trong button: `<button><button>...</button></button>`.
3. **Table Semantics**:
   - **CẤM** lồng `<th>` bên trong `<th>`.
   - Thẻ `<th>` phải có `scope="col"`, danh sách lặp phải có `key` ổn định.

---

## 🔍 CHECKLIST TỰ KIỂM TRA (DEFINITION OF DONE)

- [ ] Code không chứa bất kỳ chuỗi `[#` nào (grep: `\[#`).
- [ ] Khuyến nghị sử dụng các token bo góc `rounded-card`, `rounded-tile`, `rounded-field`, `rounded-pill`; cho phép `rounded-full` cho spinner, avatar và indicator dots.
- [ ] Tiêu đề trang dùng class `page-title`, tiêu đề bảng dùng `table-header-cell`.
- [ ] Đã kiểm tra giao diện trên mobile (`max-md:`) không vỡ layout hoặc tràn màn hình ngang.
