import { type FC, type ReactNode } from 'react';
import { Check, Edit3, X } from 'lucide-react';
import { cn } from '@/utils';

export interface FormSectionHeaderProps {
  /** Tiêu đề chính của khối */
  title: string;
  /** Mô tả phụ dưới tiêu đề */
  description?: string;
  /** Trạng thái đang chỉnh sửa */
  isEditing?: boolean;
  /** Callback khi bấm nút bắt đầu chỉnh sửa */
  onEdit?: () => void;
  /** Callback khi bấm nút lưu thay đổi */
  onSave?: () => void;
  /** Callback khi bấm hủy bỏ chỉnh sửa */
  onCancel?: () => void;
  /** Trạng thái đang lưu */
  isSaving?: boolean;
  /** Tùy biến nút hành động tùy ý */
  customAction?: ReactNode;
  /** Ẩn nút chỉnh sửa */
  hideEditButton?: boolean;
  className?: string;
}

export const FormSectionHeader: FC<FormSectionHeaderProps> = ({
  title,
  description,
  isEditing = false,
  onEdit,
  onSave,
  onCancel,
  isSaving = false,
  customAction,
  hideEditButton = false,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4',
        className,
      )}
    >
      {/* Tiêu đề & Mô tả */}
      <div className="flex flex-col">
        <h3 className="section-title text-base md:text-lg">{title}</h3>
        {description && (
          <p className="section-subtitle mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Cụm nút hành động */}
      <div className="flex items-center gap-2 shrink-0">
        {customAction}

        {!hideEditButton && (
          <>
            {!isEditing ? (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center justify-center gap-2 bg-primary-navy hover:bg-primary-navy-hover active:scale-[0.98] px-4 h-9 rounded-field text-xs font-bold text-white shadow-2xs transition-all cursor-pointer select-none"
              >
                <Edit3 className="size-3.5 text-primary stroke-[2.5]" />
                <span>Chỉnh Sửa Thông Tin</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 animate-in fade-in duration-200">
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] px-3.5 h-9 rounded-field text-xs font-semibold text-slate-700 transition-all cursor-pointer disabled:opacity-50 select-none shadow-2xs"
                >
                  <X className="size-3.5 text-slate-400" />
                  <span>Hủy</span>
                </button>
                <button
                  type="button"
                  onClick={onSave}
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] px-4 h-9 rounded-field text-xs font-bold text-white transition-all cursor-pointer disabled:opacity-50 select-none shadow-2xs"
                >
                  {isSaving ? (
                    <div className="size-3.5 animate-spin border-2 border-white border-t-transparent rounded-pill" />
                  ) : (
                    <Check className="size-3.5 stroke-[2.5]" />
                  )}
                  <span>{isSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
