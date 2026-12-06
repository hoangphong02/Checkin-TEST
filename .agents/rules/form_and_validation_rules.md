---
trigger: always_on
---

# QUY CHUẨN XỬ LÝ FORM & SCHEMA VALIDATION (FORMIK & YUP STANDARDS)

> [!NOTE]
> Tài liệu này chuẩn hóa toàn bộ kiến trúc **Quản lý Form (Formik)**, **Khai báo Validation Schema (Yup)**, **Xử lý Tương tác Custom Input (React-Select)**, **Cơ chế Chống Race Condition**, và **Quy chuẩn Đa ngôn ngữ (i18n)** cho Form trong dự án **Satek Client FE**.
>
> - Cẩm nang thực hành, thư viện Yup recipes & hướng dẫn xử lý custom inputs chi tiết: xem [`form_and_validation_guide.md`](../guides/form_and_validation_guide.md).
> - Quy chuẩn về hệ thống đa ngôn ngữ & hàm dịch trans: xem [`i18n.md`](./i18n.md).
> - Quy chuẩn chung về coding & TypeScript strict: xem [`quy_chuan_code_cong_ty.md`](./quy_chuan_code_cong_ty.md).
> - Quy chuẩn kiến trúc cốt lõi (SSOT, Helpers vs Utils): xem [`rules.md`](./rules.md).

---

## 1. NGUYÊN TẮC CỐT LÕI & TRIỆT TIÊU FORM THỦ CÔNG (FORM ARCHITECTURE)

### 1.1. 100% Formik + Yup cho Form Nghiệp vụ

- Mọi form nghiệp vụ (Tạo mới, Chỉnh sửa, Cấu hình dịch vụ, Modal nhập liệu) **bắt buộc** sử dụng thư viện **Formik** (`useFormik` hook) kết hợp **Yup Validation Schema**.
- **Tuyệt đối CẤM:** Không khai báo hàng loạt `useState` rời rạc (`name`, `email`, `selectedMembers`...) và các hàm handler thủ công cho từng input trong form. Việc phân mảnh state gây khó khăn cho việc quản lý trạng thái touched, dirty, validation và submit.

### 1.2. Triệt tiêu `setState`-in-Effect qua `enableReinitialize` & `initialValues`

- **Vấn đề:** Dùng `useEffect` để đồng bộ dữ liệu ban đầu (`initialData`) vào các `useState` cục bộ vi phạm quy chuẩn React Hooks (The `setState`-in-Effect Guard) và gây ra re-render thừa thãi.
- **Quy chuẩn bắt buộc:**
  1. Định nghĩa `initialValues` được memoized bằng `useMemo` dựa theo `initialData`.
  2. Kích hoạt thuộc tính `enableReinitialize: true` trong options của `useFormik`. Formik sẽ tự động tái khởi tạo giá trị form một cách an toàn khi `initialData` thay đổi mà không cần bất kỳ `useEffect` nào!

```tsx
// ❌ SAI: Dùng useState và useEffect thủ công để sync
const [name, setName] = useState('');
useEffect(() => {
  if (initialData) {
    setName(initialData.name);
  }
}, [initialData]);

// ✅ ĐÚNG: Memoized initialValues + enableReinitialize: true
const initialValues: MyFormValues = useMemo(
  () => ({
    name: initialData ? initialData.name : '',
    email: initialData ? initialData.email : '',
  }),
  [initialData],
);

const formik = useFormik<MyFormValues>({
  initialValues,
  validationSchema,
  enableReinitialize: true,
  validateOnBlur: true,
  validateOnChange: true,
  onSubmit: handleSubmit,
});
```

### 1.3. Cú pháp Gọn gàng với `getFieldProps`

- Đối với các thẻ input HTML chuẩn (`<Input>`, `<input type="text">`, `<textarea>`): Ưu tiên sử dụng cú pháp spread `{...formik.getFieldProps('fieldName')}` thay vì viết tay rời rạc `value={formik.values.fieldName}`, `onChange={formik.handleChange}`, `onBlur={formik.handleBlur}`.

---

## 2. KIẾN TRÚC YUP VALIDATION SCHEMA & CHUẨN I18N (SCHEMA & I18N HYGIENE)

### 2.1. Pure Schema Mandate (Cấm truyền `trans` vào Schema Factory)

- **Quy tắc phân định trách nhiệm (theo i18n.md — English-as-Identifier & UI Separation):**
  - File helper hoặc Schema Factory ở Module Scope là **Pure Logic**. Tuyệt đối **CẤM truyền hàm `trans`** vào schema factory để "dán cứng" chuỗi đã dịch vào schema object.
  - Schema validation **chỉ lưu giữ Raw English Translation Keys** (`English-as-Identifier`).
- **Tầng UI chịu trách nhiệm dịch động:** Component UI chủ động gọi `useTranslation()` và bọc `{trans(formik.errors.fieldName)}` tại thời điểm render JSX.

```typescript
// ❌ SAI: Nhận trans từ React Hook để dịch cứng trong schema
export const createMySchema = (trans: TFunction) =>
  Yup.object().shape({
    name: Yup.string().required(trans('Name is required')), // Dán cứng chuỗi dịch!
  });

// ✅ ĐÚNG: Pure Schema chỉ chứa Raw English Keys, độc lập 100% với React
export const createMySchema = (options: { domainName: string; isEdit: boolean }) =>
  Yup.object().shape({
    name: Yup.string().trim().required('Name is required'),
  });

// Tại Component JSX:
{formik.touched.name && formik.errors.name && (
  <p className="text-xs text-red-500 mt-0.5">{trans(formik.errors.name)}</p>
)}
```

> [!TIP]
> **Lợi ích kiến trúc vượt trội:**
> Khi người dùng chuyển đổi ngôn ngữ (`VI` ↔ `EN`) từ Header thanh điều hướng, toàn bộ thông báo lỗi đang hiển thị trên form **lập tức chuyển ngữ theo thời gian thực (Real-time Language Switch)** mà không cần Formik phải re-create schema hay chạy lại validation.

### 2.2. Quy chuẩn Ghép Nối Schema cho Multi-Step Form (`Yup.concat()` Mandate)

- **Vấn đề trùng lặp (Schema Duplication Anti-Pattern):** Khi xây dựng biểu mẫu đa bước (Multi-Step Form / Stepper Wizard), việc định nghĩa các Step Schema riêng rẽ rồi copy-paste lặp lại toàn bộ các trường vào Root Schema vi phạm nghiêm trọng nguyên tắc Single Source of Truth (SSOT) và DRY.
- **Quy chuẩn bắt buộc:**
  1. **Reusable Field Validators:** Tách các validator logic phức tạp hoặc dùng chung (ví dụ: regex kiểm tra FQDN domain, kiểm tra định dạng ngày `YYYY-MM-DD`) thành các atom validator độc lập.
  2. **Schema Composition qua `Yup.concat()`:** Định nghĩa schema cho từng bước (`step1Schema`, `step2Schema`...), sau đó tạo Root Schema bằng cách xâu chuỗi phương thức `.concat()` của Yup. Tuyệt đối **CẤM** khai báo lặp lại các trường trong Root Schema.
  3. **Step Field Reflection qua `schema.fields`:** Khi kiểm soát bước chuyển (`handleNext`), tận dụng `Object.keys(STEP_SCHEMAS[step].fields)` để tự động trích xuất danh sách trường của bước đó, tránh việc hardcode danh sách trường thủ công.

```typescript
// ❌ SAI: Copy-paste lặp lại các trường từ các Step Schema vào Root Schema
export const rootSchema = Yup.object().shape({
  // Lặp lại hàng chục trường đã khai báo ở Step 1, Step 2...
});

// ✅ ĐÚNG: Tận dụng tối đa Yup Schema Composition (.concat())
export const step1Schema = Yup.object({ ... });
export const step2Schema = Yup.object({ ... });
export const step3Schema = Yup.object({ ... });

export const STEP_SCHEMAS = {
  1: step1Schema,
  2: step2Schema,
  3: step3Schema,
} as const;

// 1 dòng duy nhất, triệt tiêu 100% duplicate code
export const rootValidationSchema = step1Schema
  .concat(step2Schema)
  .concat(step3Schema);
```

*(Xem thư viện Yup Recipes chuyên sâu về Array validation, Transform, Sanitization và Parameter Interpolation tại [form_and_validation_guide.md](../guides/form_and_validation_guide.md)).*

---

## 3. QUY TRÌNH XỬ LÝ CUSTOM INPUTS & CHỐNG RACE CONDITION (EVENT & STATE SYNC)

### 3.1. Quy tắc Gọi Handler An Toàn trên Custom Inputs

- **Quy tắc bất di bất dịch:** Khi cập nhật giá trị cho Custom Input (như `<Select>` của `react-select`), **luôn truyền `shouldValidate = false` cho `setFieldTouched`** và gọi `setFieldTouched` trước hoặc đồng bộ an toàn để tránh việc Formik validate trên `state.values` rỗng của render hiện tại:

```tsx
// ❌ SAI: Race condition khiến Formik validate trên state cũ rỗng
onChange={(val) => {
  const selected = (val as TOption[]) || [];
  formik.setFieldValue('members', selected, true);
  formik.setFieldTouched('members', true, true); // <-- Báo lỗi sai vì validate trên state cũ
}}

// ✅ ĐÚNG: setFieldTouched với shouldValidate = false, để setFieldValue chịu trách nhiệm validate giá trị mới
onChange={(val) => {
  const selected = (val as TOption[]) || [];
  formik.setFieldTouched('members', true, false);
  formik.setFieldValue('members', selected, true);
}}
```

*(Xem giải thích bản chất chu kỳ render và hướng dẫn tích hợp chi tiết các loại custom inputs tại [form_and_validation_guide.md](../guides/form_and_validation_guide.md)).*

### 3.2. Duy trì `validateOnChange: true`

- **Quy định:** Luôn để `validateOnChange: true` (mặc định của Formik) cho mọi form tương tác.
- **Cấm:** Tuyệt đối không tùy tiện tắt `validateOnChange: false`. Khi tắt cờ này, các lỗi validation trước đó sẽ bị kẹt lại trên giao diện và không biến mất khi người dùng đã sửa/chọn dữ liệu hợp lệ.

### 3.3. Kích hoạt `isCreatable={true}` khi Hỗ trợ Nhập Dữ Liệu Tự Do

- Đối với component `<Select>`: Nếu trường dữ liệu cho phép người dùng vừa chọn từ danh sách gợi ý, vừa có thể nhập giá trị mới bên ngoài rồi nhấn Enter, **bắt buộc phải truyền prop `isCreatable={true}`**.

---

## 4. KIỂM SOÁT NÚT SUBMIT & ÁNH XẠ LỖI BACKEND (SUBMISSION & ERROR HANDLING)

### 4.1. Kiểm soát Nút Submit Thông minh qua `dirty` và `isValid`

- **Quy định:** Nút bấm Submit ("Save", "Create", "Update") phải được kiểm soát trạng thái `disabled` thông minh:
  ```tsx
  const isSaveDisabled = isSubmitting || !formik.isValid || !formik.dirty;

  <button
    type="button"
    onClick={() => formik.handleSubmit()}
    disabled={isSaveDisabled}
    className="... disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {trans('Save Changes')}
  </button>;
  ```
- **Lợi ích kép:**
  1. **Ở chế độ Tạo mới:** Ngăn chặn việc bấm Submit khi form còn nguyên trạng (pristine) chưa nhập liệu.
  2. **Ở chế độ Chỉnh sửa:** Ngăn chặn việc gửi request cập nhật thừa thãi lên server khi người dùng chưa hề thay đổi bất kỳ trường dữ liệu nào.

### 4.2. Ánh xạ Lỗi Server vào Form Field (Backend Error Mapping via `setFieldError`)

- Khi thao tác mutation API backend trả về lỗi liên quan đến một trường cụ thể (ví dụ: tên miền đã tồn tại, email bị trùng):
  - Không chỉ hiển thị `toast.error()` chung chung.
  - **Bắt buộc** trích xuất thông điệp lỗi và gọi `formik.setFieldError('fieldName', errorMsg)` để viền đỏ ô input và hiển thị text lỗi trực quan ngay dưới chân trường bị lỗi.

```typescript
try {
  await createFeature(payload).unwrap();
  toast.success(trans('Created successfully!'));
  handleClose();
} catch (err: unknown) {
  const fallback = trans('Failed to create. Please try again.');
  const errorMsg = getApiErrorMessage(err, fallback) || fallback;
  const lowerMsg = errorMsg.toLowerCase();

  // LOGIC: Map server error trực tiếp vào trường input tương ứng
  if (lowerMsg.includes('exist') || lowerMsg.includes('duplicate')) {
    setFieldError('aliasPrefix', errorMsg);
  }
  toast.error(errorMsg);
}
```

---

## 5. QUY CHUẨN THIẾT KẾ GIAO DIỆN FORM (FORM UI & VISUAL AFFORDANCE)

### 5.1. Dấu Sao Đỏ (*) Bắt Buộc cho Mandatory Fields

- Mọi trường dữ liệu có quy tắc bắt buộc (`.required()` hoặc `.min(1)`) trong Yup Schema **bắt buộc** phải có ký hiệu sao đỏ ngay sau nhãn:
  ```tsx
  <label className="text-xs font-bold text-slate-700">
    {trans('Field Label')} <span className="text-red-500 ml-0.5">*</span>
  </label>
  ```
- Dấu sao đỏ phải có class `text-red-500 ml-0.5` để đảm bảo khoảng cách vi mô tinh tế và đồng bộ với toàn hệ thống.

### 5.2. Hiển thị Lỗi Inline Đỏ & Trạng thái Viền Đỏ

- Chỉ hiển thị trạng thái lỗi khi trường đã được tương tác (`formik.touched[name] && formik.errors[name]`):
  - Ô input viền đỏ: `'border-red-400 focus:border-red-500 focus:ring-red-500/20'`
  - Dòng chữ báo lỗi: `<p className="text-xs text-red-500 mt-0.5">{trans(formik.errors[name])}</p>`

---

## 6. BẢNG CHECKLIST NGHIỆM THU FORM & VALIDATION (QUALITY AUDIT CHECKLIST)

Mọi Form mới hoặc PR refactor form bắt buộc phải kiểm tra đạt 100% các tiêu chí:

- [ ] 100% Form sử dụng Formik (`useFormik`) + Yup Schema, không còn `useState` quản lý form thủ công.
- [ ] Không có `useEffect` để đồng bộ `initialData` (dùng `enableReinitialize: true` + memoized `initialValues`).
- [ ] Yup Schema ở Module Scope là Pure, tuyệt đối không nhận hàm `trans` từ React Hook.
- [ ] 100% Validation messages trong Schema là chuỗi tiếng Anh chuẩn ngữ nghĩa (`English-as-Identifier`).
- [ ] UI Component bọc `{trans(formik.errors[name])}` tại thời điểm render JSX (đổi ngôn ngữ realtime).
- [ ] Multi-Step Form áp dụng Yup Schema Composition (`.concat()`), không duplicate khai báo trường.
- [ ] Custom Inputs (như React-Select) gọi `setFieldTouched(field, true, false)` an toàn, loại bỏ triệt để Race Condition.
- [ ] `validateOnChange: true` được duy trì, người dùng nhập/chọn đến đâu lỗi biến mất ngay đến đó.
- [ ] Nút Submit được kiểm soát thông minh qua `isSubmitting || !formik.isValid || !formik.dirty`.
- [ ] Lỗi từ API Backend được ánh xạ vào trường liên quan bằng `formik.setFieldError`.
- [ ] 100% trường bắt buộc có dấu sao đỏ `<span className="text-red-500 ml-0.5">*</span>` sau label.
- [ ] Lệnh kiểm tra kiểu `npm run typecheck` (`tsc --noEmit`) đạt `0 errors`.
- [ ] Lệnh kiểm tra cú pháp `npm run lint` đạt `0 errors, 0 warnings`.
- [ ] Lệnh đóng gói `npm run build` thành công.
