import { cn } from '@/utils';
import React from 'react';

export const DecimalInput: React.FC<{
  value: number | string | null | undefined;
  onChange: (val: number) => void;
  onEmpty?: () => void;
  className?: string;
  placeholder?: string;
  max_decimal_degits?: number;
  max?: number;
  disabled?: boolean;
}> = ({
  value,
  onChange,
  onEmpty,
  className,
  placeholder,
  max_decimal_degits = 1,
  max,
  disabled = false,
}) => {
  // Format số hoàn chỉnh theo VN, tối đa 2 chữ số thập phân
  const formatVN = React.useCallback(
    (val: number | string | null | undefined) => {
      if (val === '' || val === null || val === undefined) return '';
      return new Intl.NumberFormat('vi-VN', {
        maximumFractionDigits: max_decimal_degits,
      }).format(Number(val));
    },
    [max_decimal_degits],
  );

  // Thêm dấu chấm phân nghìn vào phần nguyên
  const addThousandSep = (intStr: string) =>
    intStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const [displayValue, setDisplayValue] = React.useState(() => formatVN(value));
  const isFocusedRef = React.useRef(false);

  // Đồng bộ từ ngoài khi không đang focus
  React.useEffect(() => {
    if (!isFocusedRef.current) {
      setDisplayValue(formatVN(value));
    }
  }, [value, formatVN]);

  return (
    <input
      type="text"
      disabled={disabled}
      className={cn(
        'w-full h-10 rounded-field border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 shadow-2xs transition-colors placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400',
        className,
      )}
      placeholder={placeholder}
      value={displayValue}
      onFocus={() => {
        isFocusedRef.current = true;
      }}
      onBlur={() => {
        isFocusedRef.current = false;
        // Khi rời input, reformat lại hoàn chỉnh
        const parsed = parseFloat(
          displayValue.replace(/\./g, '').replace(',', '.'),
        );
        if (!isNaN(parsed) && parsed >= 0) {
          // LOGIC: Áp dụng clamp max khi onBlur
          const clamped = max !== undefined ? Math.min(parsed, max) : parsed;
          onChange(clamped);
          setDisplayValue(formatVN(clamped));
        } else {
          setDisplayValue(formatVN(value));
        }
      }}
      onChange={(e) => {
        const raw = e.target.value;
        // LOGIC: Khi chỉ nhập số nguyên (max_decimal_degits === 0), loại bỏ dấu phẩy để tránh kẹt ở trạng thái "12,"
        const cleaned =
          max_decimal_degits === 0
            ? raw.replace(/\D/g, '')
            : raw.replace(/[^\d,]/g, '');

        // Tách phần nguyên và thập phân
        const commaIdx = cleaned.indexOf(',');
        let intPart: string;
        let decPart: string | null;

        if (commaIdx === -1) {
          intPart = cleaned;
          decPart = null;
        } else {
          intPart = cleaned.slice(0, commaIdx);
          // Giới hạn 1 chữ số thập phân
          decPart = cleaned.slice(
            commaIdx + 1,
            commaIdx + max_decimal_degits + 1,
          );
        }

        // LOGIC: Parse giá trị numeric trước để kiểm tra max
        const numericStr = decPart != null ? intPart + '.' + decPart : intPart;
        const parsedNum = parseFloat(numericStr);

        // LOGIC: Nếu vượt max, clamp ngay tại đây — không để hiển thị số lố
        if (max !== undefined && !isNaN(parsedNum) && parsedNum > max) {
          const clamped = max;
          setDisplayValue(formatVN(clamped));
          onChange(clamped);
          return;
        }

        // Thêm dấu chấm phân nghìn vào phần nguyên
        const formattedInt = intPart ? addThousandSep(intPart) : '';

        // Ghép lại để hiển thị
        const formatted =
          decPart !== null ? formattedInt + ',' + decPart : formattedInt;

        setDisplayValue(formatted);

        // Commit lên Formik (bỏ qua khi kết thúc bằng dấu phẩy — đang nhập dở)
        if (decPart === null && intPart !== '') {
          // Chỉ có phần nguyên
          const parsed = parseFloat(intPart);
          if (!isNaN(parsed) && parsed >= 0) onChange(parsed);
        } else if (decPart !== null && decPart !== '') {
          // Có cả phần thập phân
          const parsed = parseFloat(intPart + '.' + decPart);
          if (!isNaN(parsed) && parsed >= 0) onChange(parsed);
        } else if (cleaned === '') {
          if (onEmpty) {
            onEmpty();
          } else {
            onChange(0);
          }
        }
        // Trường hợp kết thúc bằng ',' → không commit (đợi nhập thêm)
      }}
    />
  );
};
