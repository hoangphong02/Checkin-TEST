# Bảng Tra Cứu Toàn Bộ Tokens Tailwind v4 & Utility Classes

Tài liệu tham chiếu các CSS Variables Token và Utility Classes trong `src/index.css` của dự án **Satek-Client-FE**.

> [!NOTE]
> Toàn bộ giá trị CSS cụ thể (mã màu, kích thước, timing animations) được quản lý tập trung và duy nhất tại `src/index.css` (SSOT). Tài liệu này đóng vai trò tra cứu tên token, class Tailwind tương ứng và ngữ cảnh sử dụng chuẩn trong hệ thống.

---

## 1. BẢNG MÀU NGỮ NGHĨA (COLOR TOKENS)

### Brand & Accents
| Token Variable | Tailwind Classes tương ứng | Mục đích / Ngữ cảnh sử dụng |
|---|---|---|
| `--color-primary` | `text-primary`, `bg-primary`, `border-primary` | Màu thương hiệu chính của Satek |
| `--color-primary-hover` | `hover:bg-primary-hover`, `hover:text-primary-hover` | Trạng thái tương tác hover của nút/link thương hiệu |
| `--color-primary-orange` | `text-primary-orange`, `bg-primary-orange` | Biến thể màu cam thương hiệu đồng bộ |
| `--color-primary-orange-hover` | `hover:bg-primary-orange-hover` | Trạng thái hover của biến thể màu cam |
| `--color-primary-navy` | `text-primary-navy`, `bg-primary-navy` | Màu xanh navy cho tiêu đề, heading, văn bản chính |
| `--color-primary-navy-hover` | `hover:bg-primary-navy-hover` | Trạng thái hover cho nền navy |
| `--color-primary-dark` | `text-primary-dark`, `bg-primary-dark` | Nền tối hoặc văn bản tương phản cao |
| `--color-primary-text` | `text-primary-text` | Màu văn bản mặc định toàn giao diện |

### Status & Feedback
| Token Variable | Tailwind Classes tương ứng | Mục đích / Ngữ cảnh sử dụng |
|---|---|---|
| `--color-status-active` | `text-status-active`, `bg-status-active`, `border-status-active` | Trạng thái đang hoạt động, thành công, đã thanh toán |
| `--color-status-pending` | `text-status-pending`, `bg-status-pending`, `border-status-pending` | Trạng thái chờ xử lý, đang chờ gia hạn, lưu nháp |
| `--color-status-overdue` | `text-status-overdue`, `bg-status-overdue`, `border-status-overdue` | Trạng thái quá hạn, thất bại, đã hủy, khóa dịch vụ |
| `--color-tag-green` | `text-tag-green`, `bg-tag-green` | Nhãn phân loại tag trạng thái màu xanh lá |

### Surfaces & Backgrounds
| Token Variable | Tailwind Classes tương ứng | Mục đích / Ngữ cảnh sử dụng |
|---|---|---|
| `--color-bg-app` | `bg-bg-app` | Nền xám nhạt toàn khung ứng dụng bên ngoài |
| `--color-bg-main` | `bg-bg-main` | Nền khu vực hiển thị nội dung chính |
| `--color-bg-card` | `bg-bg-card` | Nền khung Card container, bảng thống kê |
| `--color-bg-header-table` | `bg-bg-header-table` | Nền hàng tiêu đề của Data Table |
| `--color-bg-header` | `bg-bg-header` | Nền thanh Top Header điều hướng |
| `--color-bg-muted` | `bg-bg-muted` | Nền phụ, hàng chẵn bảng, trạng thái disabled |
| `--color-bg-backdrop` | `bg-bg-backdrop` | Lớp nền mờ overlay che phủ cho Modal Dialog |

### Text & Grayscale
| Token Variable | Tailwind Classes tương ứng | Mục đích / Ngữ cảnh sử dụng |
|---|---|---|
| `--color-text-secondary` | `text-text-secondary` | Văn bản thứ cấp, nhãn phụ, mô tả ngắn |
| `--color-text-muted` | `text-text-muted` | Văn bản mờ, placeholder trong ô nhập liệu |
| `--color-text-black` | `text-text-black` | Văn bản màu đen nhấn mạnh |
| `--color-border-1` | `border-border-1` | Đường viền phân cách chính giữa các khối |
| `--color-border-2` | `border-border-2` | Đường viền phân cách phụ, nét mờ nhẹ |
| `--color-border-input` | `border-border-input` | Đường viền ô nhập liệu (Input, Select, Textarea) |

---

## 2. BORDER RADIUS (4 TOKENS CHUẨN)

| Token Variable | Class Tailwind | Thành phần áp dụng |
|---|---|---|
| `--radius-card` | `rounded-card` | Khung Card lớn, Container bảng, Modal Dialog, Drawer |
| `--radius-tile` | `rounded-tile` | Thẻ con (Sub-item), Tab item, Dropdown menu item, Checkbox |
| `--radius-field` | `rounded-field` | Input field, Select trigger, Action Button, Textarea |
| `--radius-pill` | `rounded-pill` | Status Badge, Tag trạng thái tròn, Pill Button |

### Ví dụ Component Mẫu:
```tsx
export const ResourceCard = ({ title, status, onAction }: CardProps) => {
  return (
    <div className="rounded-card bg-bg-card border border-border-1 p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="section-title">{title}</h3>
        <span className="rounded-pill px-2.5 py-0.5 text-xs font-semibold bg-status-active/10 text-status-active">
          {status}
        </span>
      </div>

      <div className="mt-4 flex gap-2">
        <input 
          className="rounded-field border border-border-input px-3 py-2 text-sm bg-white focus:outline-primary"
          placeholder="Nhập ghi chú..."
        />
        <button 
          onClick={onAction}
          className="rounded-field bg-primary hover:bg-primary-hover text-white px-4 py-2 text-sm font-semibold transition-colors"
        >
          Lưu
        </button>
      </div>
    </div>
  );
};
```

---

## 3. BOX SHADOWS

| Token Class | Mục đích & Ngữ cảnh áp dụng |
|---|---|
| `shadow-2xs` | Phân cách cực nhẹ cho layout phẳng tinh tế |
| `shadow-xs` | Khung Card phẳng, khối danh sách, container nội dung |
| `shadow-sm` | Khung nổi nhẹ, button quan trọng |
| `shadow-md` | Menu dropdown, Popover, Tooltip |
| `shadow-lg` | Khung cửa sổ Modal Dialog, Drawer cạnh bên |
| `shadow-xl` | Thành phần nổi bật lớn nhất, Overlay trình chiếu |

---

## 4. TYPOGRAPHY UTILITIES

| Utility Class | Mục đích & Thành phần áp dụng |
|---|---|
| `page-title` | Tiêu đề chính trên trang (H1/Header) |
| `page-subtitle` | Dòng phụ đề, mô tả tóm tắt phía dưới tiêu đề trang |
| `page-eyebrow` | Nhãn nhỏ phân loại nằm phía trên tiêu đề chính |
| `section-title` | Tiêu đề các phân mục bên trong Card, nhóm tính năng |
| `section-subtitle` | Mô tả phụ cho nhóm hoặc phân mục |
| `table-header-cell` | Tiêu đề cột của bảng dữ liệu |
| `stat-number` | Số liệu thống kê lớn, số đếm KPI |
| `stat-label` | Nhãn tên của chỉ số thống kê |
| `stat-subtext` | Dòng giải thích chi tiết dưới chỉ số thống kê |

---

## 5. ANIMATIONS

| Token Class | Hiệu ứng chuyển động |
|---|---|
| `animate-fade-in` | Hiển thị mờ dần |
| `animate-slide-in-right` | Trượt vào từ bên phải |
| `animate-slide-in-left` | Trượt vào từ bên trái |
| `animate-scale-up` | Phóng to dần xuất hiện |
| `animate-slide-up-fade` | Trượt lên kèm mờ dần |
| `animate-pop-in` | Nổi bật dạng pop-in |
| `animate-check-bounce` | Nảy nhẹ xác nhận thành công |
