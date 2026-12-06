import {
  type ChangeEvent,
  type FocusEvent,
  type FC,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

export interface FormFieldProps {
  /** Label nhãn của trường */
  label: ReactNode;
  /** Giá trị hiển thị hoặc chỉnh sửa */
  value?: string;
  /** Tên trường (dùng cho form handler) */
  name?: string;
  /** Id tùy biến cho input/label */
  id?: string;
  /** Placeholder khi ở chế độ chỉnh sửa */
  placeholder?: string;
  /** Chế độ chỉ đọc hay chế độ chỉnh sửa */
  isEditing?: boolean;
  /** Callback thay đổi giá trị */
  onChange?: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** Callback khi blur trường (Formik tracking) */
  onBlur?: (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** Thông báo lỗi validation nếu có */
  error?: string;
  /** Trường bắt buộc nhập */
  required?: boolean;
  /** Cho phép chiếm toàn bộ chiều rộng 2 cột */
  fullWidth?: boolean;
  /** Cho phép dạng nhiều dòng (textarea) */
  multiline?: boolean;
  /** Số dòng nếu là multiline */
  rows?: number;
  /** Icon phụ trước hoặc sau */
  prefixIcon?: ReactNode;
  /** Disabled trạng thái không cho sửa */
  disabled?: boolean;
  className?: string;
}

export const FormField: FC<FormFieldProps> = ({
  label,
  value = '',
  name,
  id,
  placeholder,
  isEditing = false,
  onChange,
  onBlur,
  error,
  required = false,
  fullWidth = false,
  multiline = false,
  rows = 3,
  prefixIcon,
  disabled = false,
  className,
}) => {
  const fieldId = id || (name ? `field-${name}` : undefined);
  const errorId = fieldId ? `${fieldId}-error` : undefined;

  return (
    <div
      className={cn(
        'flex flex-col gap-1.5',
        fullWidth ? 'col-span-1 md:col-span-2' : 'col-span-1',
        className,
      )}
    >
      {/* Label */}
      <label
        htmlFor={fieldId}
        className="text-xs font-bold text-slate-700 select-none flex items-center gap-1"
      >
        <span>{label}</span>
        {isEditing && required && (
          <span className="text-rose-500 font-bold" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {/* Field Content: Read-only vs Editable */}
      {!isEditing ? (
        <div
          id={fieldId}
          tabIndex={0}
          className={cn(
            'flex min-h-10 items-center rounded-field border border-slate-200/90 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-all select-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-400',
            multiline && 'items-start py-2.5 leading-relaxed',
          )}
        >
          {prefixIcon && (
            <span className="mr-2 shrink-0 text-slate-400" aria-hidden="true">
              {prefixIcon}
            </span>
          )}
          <span className="truncate">
            {value || (
              <span className="text-slate-400 italic font-normal">
                Chưa cập nhật
              </span>
            )}
          </span>
        </div>
      ) : multiline ? (
        <textarea
          id={fieldId}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          rows={rows}
          placeholder={
            placeholder ||
            (typeof label === 'string'
              ? `Nhập ${label.toLowerCase()}...`
              : undefined)
          }
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'w-full rounded-field border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 transition-all outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 placeholder:text-slate-400 disabled:bg-slate-100 disabled:text-slate-400',
            error &&
              'border-rose-400 focus:border-rose-500 focus:ring-rose-100',
          )}
        />
      ) : (
        <div className="relative flex items-center">
          {prefixIcon && (
            <div
              className="absolute left-3.5 flex items-center pointer-events-none text-slate-400"
              aria-hidden="true"
            >
              {prefixIcon}
            </div>
          )}
          <input
            id={fieldId}
            type="text"
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={
              placeholder ||
              (typeof label === 'string'
                ? `Nhập ${label.toLowerCase()}...`
                : undefined)
            }
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'w-full h-10 rounded-field border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-900 transition-all outline-hidden focus:border-primary focus:ring-1 focus:ring-primary/20 placeholder:text-slate-400 disabled:bg-slate-100 disabled:text-slate-400',
              prefixIcon && 'pl-10',
              error &&
                'border-rose-400 focus:border-rose-500 focus:ring-rose-100',
            )}
          />
        </div>
      )}

      {/* Error Message */}
      {error && isEditing && (
        <span
          id={errorId}
          role="alert"
          className="text-[11px] font-medium text-rose-500 animate-in fade-in"
        >
          {error}
        </span>
      )}
    </div>
  );
};
