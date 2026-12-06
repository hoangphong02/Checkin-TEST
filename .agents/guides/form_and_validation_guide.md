# CẨM NANG XỬ LÝ FORM & VALIDATION (FORMIK & YUP PRACTICAL GUIDE)

> [!NOTE]
> Tài liệu này là cẩm nang thực hành, thư viện mẫu (Cookbook/Recipes) và hướng dẫn kỹ thuật chuyên sâu về **Formik** và **Yup Validation Schema** trong dự án **Satek Client FE**.
>
> - Quy chuẩn bắt buộc & checklist nghiệm thu: xem [`.agents/rules/form_and_validation_rules.md`](../rules/form_and_validation_rules.md).
> - Quy chuẩn đa ngôn ngữ & từ điển locales: xem [`.agents/rules/i18n.md`](../rules/i18n.md).

---

## 1. MẪU FORM CHUẨN THỰC CHIẾN (STANDARD FORM TEMPLATE)

Dưới đây là khung component Modal nhập liệu mẫu hoàn chỉnh kết hợp **Formik**, **Pure Yup Schema**, **RTK Query Mutation**, **Toast** và **i18n**:

```tsx
import { useMemo, type FC } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { DialogWrapper } from '@/components/common';
import { useTranslation } from '@/hooks';
import { useCreateItemMutation } from '@/store/api';
import { getApiErrorMessage } from '@/utils';
import { toast } from 'sonner';

interface MyItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: { id: number; name: string; email: string } | null;
}

interface MyItemFormValues {
  name: string;
  email: string;
}

// LOGIC: Pure Yup Schema tại Module Scope (English-as-Identifier, không nhận trans)
const myItemSchema = Yup.object().shape({
  name: Yup.string().trim().required('Name is required'),
  email: Yup.string().trim().email('Email is invalid').required('Email is required'),
});

export const MyItemModal: FC<MyItemModalProps> = ({ isOpen, onClose, initialData }) => {
  const { trans } = useTranslation('common');
  const [createItem] = useCreateItemMutation();

  // LOGIC: Triệt tiêu setState-in-Effect: Memoized initialValues
  const initialValues: MyItemFormValues = useMemo(
    () => ({
      name: initialData ? initialData.name : '',
      email: initialData ? initialData.email : '',
    }),
    [initialData],
  );

  const formik = useFormik<MyItemFormValues>({
    initialValues,
    validationSchema: myItemSchema,
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values, { setFieldError }) => {
      try {
        await createItem(values).unwrap();
        toast.success(trans('Item saved successfully!'));
        onClose();
      } catch (err: unknown) {
        const fallback = trans('Failed to save item. Please try again.');
        const errorMsg = getApiErrorMessage(err, fallback) || fallback;
        
        // LOGIC: Ánh xạ lỗi server vào đúng ô input
        if (errorMsg.toLowerCase().includes('email')) {
          setFieldError('email', errorMsg);
        }
        toast.error(errorMsg);
      }
    },
  });

  const isSaveDisabled = formik.isSubmitting || !formik.isValid || !formik.dirty;

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={trans('Create New Item')}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={formik.isSubmitting}
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-tile"
          >
            {trans('Cancel')}
          </button>
          <button
            type="button"
            disabled={isSaveDisabled}
            onClick={() => formik.handleSubmit()}
            className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-hover rounded-tile disabled:opacity-50"
          >
            {formik.isSubmitting ? trans('Saving...') : trans('Save Changes')}
          </button>
        </div>
      }
    >
      <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
        {/* Name Field */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-slate-700 flex items-center">
            <span>{trans('Full Name')}</span>
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <input
            type="text"
            {...formik.getFieldProps('name')}
            className={`w-full px-3 py-2 text-xs border rounded-field outline-hidden ${
              formik.touched.name && formik.errors.name
                ? 'border-red-400 focus:border-red-500'
                : 'border-border-input focus:border-primary'
            }`}
          />
          {formik.touched.name && formik.errors.name && (
            <p className="text-xs text-red-500 mt-0.5">{trans(formik.errors.name)}</p>
          )}
        </div>

        {/* Email Field */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-slate-700 flex items-center">
            <span>{trans('Email Address')}</span>
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <input
            type="email"
            {...formik.getFieldProps('email')}
            className={`w-full px-3 py-2 text-xs border rounded-field outline-hidden ${
              formik.touched.email && formik.errors.email
                ? 'border-red-400 focus:border-red-500'
                : 'border-border-input focus:border-primary'
            }`}
          />
          {formik.touched.email && formik.errors.email && (
            <p className="text-xs text-red-500 mt-0.5">{trans(formik.errors.email)}</p>
          )}
        </div>
      </form>
    </DialogWrapper>
  );
};
```

---

## 2. THƯ VIỆN YUP RECIPES (ADVANCED SCHEMA COOKBOOK)

### 2.1. Làm Sạch & Chuẩn Hóa Dữ Liệu Đầu Vào (`.transform()`, `.trim()`, `.lowercase()`)
Tận dụng các phương thức chuyển đổi của Yup để tự động chuẩn hóa dữ liệu trước khi validate và submit:

```typescript
aliasPrefix: Yup.string()
  .transform((val) => (typeof val === 'string' ? val.trim().toLowerCase() : ''))
  .required('Alias address is required')
  .matches(
    /^[a-zA-Z0-9._-]+$/,
    'Alias address can only contain valid characters',
  );
```

### 2.2. Deep Validation Cho Danh Sách Mảng & Kiểm Tra Chống Trùng Lặp
Áp dụng khi form có các trường mảng đối tượng phức tạp (`members`, `recipients`, `tags`):

```typescript
members: Yup.array()
  .of(
    Yup.object().shape({
      value: Yup.string().trim().required('Member value is required'),
      label: Yup.string().optional(),
    }),
  )
  .min(1, 'Please select or enter at least one member email!')
  .test(
    'no-duplicates',
    'Duplicate recipient emails are not allowed',
    (items) => {
      if (!items) return true;
      const values = items
        .map((i) => i.value?.trim().toLowerCase())
        .filter(Boolean);
      return new Set(values).size === values.length;
    },
  );
```

### 2.3. Regex & Validator Tên Miền FQDN Chuẩn RFC
Validator kiểm tra định dạng tên miền đầy đủ theo chuẩn quốc tế, loại trừ các lỗi thường gặp của người dùng:

```typescript
export const FQDN_REGEX =
  /^(?!-)[a-z0-9-]+(?<!-)(\.[a-z0-9-]+(?<!-))*\.[a-z]{2,}$/i;

export const fqdnDomainValidation = Yup.string()
  .trim()
  .required('Please enter a domain!')
  .test(
    'no-protocol',
    'Domain must not contain protocols (http://, https://)!',
    (val) => !val || (!/^[a-z]+:\/\//i.test(val) && !val.includes('://')),
  )
  .test(
    'no-paths-ports',
    'Domain must not contain paths, ports, or query strings!',
    (val) => !val || (!val.includes('/') && !val.includes(':') && !val.includes('?')),
  )
  .test(
    'no-special-chars',
    'Domain must not contain @ or asterisk (*) characters!',
    (val) => !val || (!val.includes('@') && !val.includes('*')),
  )
  .test(
    'no-spaces',
    'Domain must not contain spaces!',
    (val) => !val || !val.includes(' '),
  )
  .test(
    'not-localhost-or-ip',
    'Please enter a valid domain instead of an IP address or localhost!',
    (val) =>
      !val ||
      (val.toLowerCase() !== 'localhost' && !/^(\d{1,3}\.){3}\d{1,3}$/.test(val)),
  )
  .test(
    'valid-fqdn',
    'Domain format is invalid (e.g. company.vn)!',
    (val) => !val || FQDN_REGEX.test(val),
  );
```

### 2.4. Kiểm Tra Định Dạng Ngày Tháng Chuẩn (`YYYY-MM-DD`)
Kết hợp Yup với thư viện `moment`:

```typescript
export const registrationDateFormatValidation = Yup.string()
  .required('Please select a registration date!')
  .test(
    'valid-date-format',
    'Registration date format must be YYYY-MM-DD!',
    (val) => Boolean(val && moment(val, 'YYYY-MM-DD', true).isValid()),
  );
```

### 2.5. Xác Thực Có Điều Kiện (`.when()`)
Thay đổi rule xác thực linh hoạt dựa trên giá trị của trường khác:

```typescript
export const domainStepSchema = Yup.object().shape({
  domainMode: Yup.string().oneOf(['existing', 'external']).required(),
  existingDomainName: Yup.string().when('domainMode', {
    is: 'existing',
    then: (schema) => schema.trim().required('Please select an available domain!'),
    otherwise: (schema) => schema.optional(),
  }),
  externalDomainName: Yup.string().when('domainMode', {
    is: 'external',
    then: () => fqdnDomainValidation,
    otherwise: (schema) => schema.optional(),
  }),
});
```

### 2.6. Nội Suy Tham Số Động Trong Thông Báo Lỗi (Parameter Interpolation)
Khi thông điệp lỗi cần chứa giá trị biến động (ví dụ: tên trùng lặp, email):

```typescript
// Trong Schema: Đặt placeholder chuẩn {{paramName}}
.test('is-unique', 'Alias "{{email}}" already exists. Please choose a different address.', function (val) {
  const isDuplicate = checkDuplicate(val);
  return !isDuplicate;
})

// Trong JSX Component: Truyền tham số nội suy qua hàm trans
{formik.touched.alias && formik.errors.alias && (
  <p className="text-xs text-red-500 mt-0.5">
    {trans(formik.errors.alias, { email: formik.values.alias })}
  </p>
)}
```

---

## 3. CẨM NANG TÍCH HỢP CUSTOM INPUTS & XỬ LÝ RACE CONDITION

### 3.1. Phân Tích Bản Chất Xung Đột Race Condition
Khi tích hợp component `<Select>` (React-Select):
1. `formik.setFieldValue(field, val, true)`: Kích hoạt validate với **giá trị mới** (`val`).
2. `formik.setFieldTouched(field, true, true)`: Kích hoạt validate trên **`state.values` của render hiện tại**. Do React batching, lúc này render hiện tại vẫn giữ mảng rỗng `[]` cũ!
3. **Hậu quả:** Lượt validate của `setFieldTouched` chạy trên state cũ và **ghi đè lỗi mảng rỗng** lên giao diện ngay khi người dùng vừa chọn item đầu tiên.

### 3.2. Giải Pháp Chuẩn Mực Cho React-Select
Luôn truyền `shouldValidate = false` cho `setFieldTouched` và gọi trước `setFieldValue`:

```tsx
// ✅ ĐÚNG: Handler an toàn cho React-Select đơn
<Select
  options={customerOptions}
  value={selectedCustomerOption}
  onChange={(option) => {
    formik.setFieldTouched('customerId', true, false);
    if (!option) {
      formik.setFieldValue('customerId', null);
      formik.setFieldValue('customerLabel', '');
    } else {
      formik.setFieldValue('customerId', Number(option.value));
      formik.setFieldValue('customerLabel', String(option.label));
    }
  }}
/>

// ✅ ĐÚNG: Handler an toàn cho React-Select đa chọn (Multi-select)
<Select
  isMulti
  isCreatable={true}
  options={availableMemberOptions}
  value={formik.values.members}
  onChange={(val) => {
    const selected = (val as TOption[]) || [];
    formik.setFieldTouched('members', true, false);
    formik.setFieldValue('members', selected, true);
  }}
/>
```

---

## 4. CẨM NANG XÂY DỰNG MULTI-STEP FORM WIZARD

### 4.1. Kỹ Thuật Ghép Nối Schema Qua `Yup.concat()`
Thay vì khai báo lại hàng chục trường ở Root Schema, hãy phân rã thành Step Schemas và ghép lại:

```typescript
export const step1DomainSchema = Yup.object({ ... });
export const step2PackageSchema = Yup.object({ ... });
export const step3ConfirmSchema = Yup.object({ ... });

export const STEP_SCHEMAS = {
  1: step1DomainSchema,
  2: step2PackageSchema,
  3: step3ConfirmSchema,
} as const;

// 1 dòng duy nhất, triệt tiêu 100% duplicate code
export const createMailserverValidationSchema = step1DomainSchema
  .concat(step2PackageSchema)
  .concat(step3ConfirmSchema);
```

### 4.2. Tự Động Trích Xuất Trường Bước Qua `schema.fields` (Step Field Reflection)
Trong hàm chuyển bước (`handleNext`), tận dụng thuộc tính `schema.fields` của Yup để tự động đánh dấu `touched` cho tất cả trường của bước đó:

```typescript
export const validateStepValues = async (
  step: 1 | 2 | 3,
  values: CreateMailserverFormState,
) => {
  const schema = STEP_SCHEMAS[step];
  const stepFields = Object.keys(schema.fields); // Trích xuất tự động!

  try {
    await schema.validate(values, { abortEarly: false });
    return { isValid: true, errors: {}, stepFields };
  } catch (err) {
    if (err instanceof Yup.ValidationError) {
      const errors: Record<string, string> = {};
      err.inner.forEach((error) => {
        if (error.path && !errors[error.path]) {
          errors[error.path] = error.message;
        }
      });
      return { isValid: false, errors, stepFields };
    }
    return { isValid: false, errors: {}, stepFields };
  }
};

// Tại Component:
const handleNext = async () => {
  const validation = await validateStepValues(currentStep, formik.values);

  if (!validation.isValid) {
    validation.stepFields.forEach((field) => {
      if (validation.errors[field]) {
        formik.setFieldTouched(field, true, false);
      }
    });
    formik.setErrors({ ...formik.errors, ...validation.errors });
    return;
  }

  setCurrentStep((prev) => prev + 1);
};
```

### 4.3. Tự Động Điều Hướng Về Bước Lỗi Khi Backend Trả Về 422
Khi API backend từ chối đơn hàng với mã 422:
- Ánh xạ lỗi vào đúng field bằng `formik.setFieldError(field, errorText)`.
- Xác định field thuộc bước nào và tự động chuyển `setCurrentStep` về bước đó để người dùng nhìn thấy ô viền đỏ ngay lập tức.

```typescript
if (apiErr.status === 422 && apiErr.data?.errors) {
  let hasStep1Error = false;
  let hasStep2Error = false;

  Object.entries(apiErr.data.errors).forEach(([field, msgs]) => {
    const errorText = Array.isArray(msgs) && msgs.length > 0 ? msgs[0] : String(msgs);
    formik.setFieldError(field, errorText);

    if (field === 'domain_name' || field === 'customer_id') {
      hasStep1Error = true;
    }
    if (field === 'product_id' || field === 'quantity') {
      hasStep2Error = true;
    }
  });

  if (hasStep1Error) setCurrentStep(1);
  else if (hasStep2Error) setCurrentStep(2);
}
```
