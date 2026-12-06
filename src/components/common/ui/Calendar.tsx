import { type ChangeEvent, type FC } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  DayPicker,
  type DayPickerSingleProps,
  type DropdownProps,
  type Matcher,
} from 'react-day-picker';
import { vi } from 'react-day-picker/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './DropdownMenu';

const CustomDropdown = ({
  options,
  value,
  onChange,
  className = '',
}: DropdownProps) => {
  const isYearDropdown = options?.every(
    (opt) => !isNaN(Number(opt.value)) && Number(opt.value) > 1900,
  );
  const currentYear = new Date().getFullYear();
  const minYearInOptions =
    isYearDropdown && options?.length
      ? Math.min(...options.map((opt) => Number(opt.value)))
      : 0;
  const shouldReverse = isYearDropdown && minYearInOptions < currentYear - 1;

  const sortedOptions =
    shouldReverse && options ? [...options].reverse() : (options ?? []);

  const selectedOption = options?.find(
    (opt) => String(opt.value) === String(value),
  );
  const displayLabel = selectedOption ? selectedOption.label : value;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`flex cursor-pointer items-center justify-between gap-1 rounded-tile border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-neutral-800 shadow-2xs transition-colors hover:bg-slate-50 focus:outline-none ${className}`}
        >
          <span>{displayLabel}</span>
          <ChevronDown className="size-3 shrink-0 text-neutral-500" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="max-h-36 min-w-24 overflow-y-auto p-1"
      >
        {sortedOptions.map((opt) => {
          const isSelected = String(opt.value) === String(value);

          return (
            <DropdownMenuItem
              key={opt.value}
              disabled={opt.disabled}
              onSelect={() => {
                if (onChange) {
                  const event = {
                    target: { value: String(opt.value) },
                  } as ChangeEvent<HTMLSelectElement>;
                  onChange(event);
                }
              }}
              className={`cursor-pointer text-xs ${
                isSelected ? 'bg-primary/10 font-semibold text-primary' : ''
              }`}
            >
              {opt.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export type CalendarProps = Omit<
  DayPickerSingleProps,
  'mode' | 'selected' | 'onSelect'
> & {
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  startMonth?: Date;
  endMonth?: Date;
  defaultMonth?: Date;
  disabled?: Matcher | Matcher[];
};

export const Calendar: FC<CalendarProps> = ({
  selected,
  onSelect,
  disabled,
  startMonth,
  endMonth,
  ...props
}) => {
  return (
    <div className="range-calendar">
      <div className="grid">
        <DayPicker
          required
          disabled={disabled}
          navLayout="after"
          key={'single'}
          captionLayout="dropdown"
          defaultMonth={selected ?? new Date()}
          locale={vi}
          className="day_single text-[14px]"
          mode="single"
          selected={selected}
          onSelect={onSelect}
          startMonth={startMonth}
          endMonth={endMonth}
          components={{
            Dropdown: CustomDropdown,
          }}
          {...props}
        />
      </div>
    </div>
  );
};
