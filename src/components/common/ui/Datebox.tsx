import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from '.';
import { CalendarIcon, X } from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import moment from 'moment';
import { TimeBox } from './TimeBox';
import { cn } from '@/utils';

interface DateBoxProps {
  value: Date | undefined;
  showTime?: boolean;
  onChange?: CallableFunction;
  className?: string;
  disabled?: boolean;
  min?: Date;
  placeholder?: string;
  clearable?: boolean;
}

type TTime = {
  hour: number;
  minute: number;
};

export const DateBox: React.FC<DateBoxProps> = memo(
  ({
    value,
    showTime = false,
    onChange = null,
    className = '',
    disabled = false,
    min,
    placeholder,
    clearable = false,
  }) => {
    const [open, setOpen] = useState(false);
    const [hour, setHour] = useState<number>(value ? value?.getHours() : 0);
    const [minute, setMinute] = useState<number>(
      value ? value?.getMinutes() : 0,
    );

    const time = useMemo(() => {
      return `${hour}`.padStart(2, '0') + ':' + `${minute}`.padStart(2, '0');
    }, [hour, minute]);

    useEffect(() => {
      if (value) {
        setHour(value.getHours());
        setMinute(value.getMinutes());
      }
    }, [value]);

    const handleChangeDate = useCallback(
      (e: Date | undefined) => {
        if (e && onChange) {
          const date = new Date(
            e.getFullYear(),
            e.getMonth(),
            e.getDate(),
            hour,
            minute,
          );

          onChange(date);
        } else if (clearable && onChange) {
          onChange(undefined);
        }
      },
      [hour, minute, onChange, clearable],
    );

    const handleChangeTime = useCallback((e: TTime) => {
      setHour(e.hour);
      setMinute(e.minute);
    }, []);

    return (
      <Popover modal open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild disabled={disabled}>
          <Button
            type="button"
            variant="outline"
            className={cn(
              'h-10 w-full rounded-field border border-slate-300 px-3.5 text-left text-xs font-medium transition-colors',
              disabled
                ? '!cursor-not-allowed !border-slate-300 !bg-slate-50 !text-slate-400 shadow-none'
                : 'bg-white text-slate-900 shadow-2xs hover:border-slate-300',
              className,
              disabled &&
                '!cursor-not-allowed !border-slate-300 !bg-slate-50 !text-slate-400 shadow-none',
            )}
          >
            {value ? (
              <span
                className={cn(disabled ? '!text-slate-400' : 'text-slate-900')}
              >
                {moment(value).format('DD/MM/YYYY')}
                {showTime ? ` ${time}` : ''}
              </span>
            ) : (
              <span className="text-slate-400">
                {placeholder || 'dd/mm/yyyy'}
              </span>
            )}
            <span className="ml-auto flex items-center gap-1.5">
              {clearable && value && !disabled && (
                <span
                  role="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange?.(undefined);
                    setOpen(false);
                  }}
                  className="flex h-4 w-4 cursor-pointer items-center justify-center rounded text-brand-gray-4 hover:text-red-500"
                >
                  <X className="h-3.5 w-3.5" />
                </span>
              )}
              <CalendarIcon
                className={cn(
                  'h-4 w-4',
                  disabled
                    ? '!text-slate-400 opacity-100'
                    : 'text-slate-400 opacity-70',
                )}
              />
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-full border-0 bg-white p-0 shadow-lg"
          align="start"
        >
          <div className="flex">
            <Calendar
              selected={value as Date}
              onSelect={handleChangeDate}
              disabled={min && { before: min }}
            />
            {showTime && (
              <div className="mr-2 pt-3">
                <TimeBox value={{ hour, minute }} onChange={handleChangeTime} />
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    );
  },
);
