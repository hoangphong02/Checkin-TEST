import type { Nullable } from '@/types';
import { cn } from '@/utils';
import { Clock4 } from 'lucide-react';
import { memo, useEffect, useMemo, useState, type FC } from 'react';
import { Button } from './Button';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';
import { ScrollArea } from './ScrollArea';

export interface TimeBoxProps {
  value: {
    hour: number;
    minute: number;
  } | null;
  onChange?: Nullable<(time: { hour: number; minute: number }) => void>;
  className?: string;
  disabled?: boolean;
}

const HOURS_LIST = Array.from({ length: 24 }, (_, i) => i);
const MINUTES_LIST = Array.from({ length: 60 }, (_, i) => i);

export const TimeBox: FC<TimeBoxProps> = memo(
  ({ value, onChange = null, className = '', disabled = false }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [hour, setHour] = useState<number | null>(value?.hour ?? null);
    const [minute, setMinute] = useState<number | null>(value?.minute ?? null);

    useEffect(() => {
      if (value && (value.hour !== hour || value.minute !== minute)) {
        setHour(value.hour);
        setMinute(value.minute);
      }
    }, [value, hour, minute]);

    useEffect(() => {
      if (
        onChange &&
        (typeof hour === 'number' || typeof minute === 'number')
      ) {
        if (typeof hour === 'number' && typeof minute === 'number') {
          onChange({ hour, minute });
        } else {
          onChange(
            typeof hour === 'number' && typeof minute !== 'number'
              ? { hour, minute: 0 }
              : { hour: 0, minute: typeof minute === 'number' ? minute : 0 },
          );
        }
      }
    }, [hour, minute, onChange]);

    const time = useMemo(() => {
      return (
        `${hour ?? 0}`.padStart(2, '0') +
        ':' +
        `${minute ?? 0}`.padStart(2, '0')
      );
    }, [hour, minute]);

    return (
      <Popover modal open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="light"
            className={cn(
              'w-24 pl-3 text-left',
              disabled && 'bg-slate-100 hover:bg-slate-100 cursor-not-allowed',
              className,
            )}
            disabled={disabled}
          >
            {value ? time : 'hh:mm'}
            <Clock4 className="ml-auto h-3.5 w-3.5 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-28 border border-slate-200 bg-white p-1 shadow-md rounded-field"
          align="start"
        >
          <div className="flex w-full divide-x divide-slate-100">
            <div className="w-1/2">
              <ScrollArea className="max-h-48 w-full p-1">
                {HOURS_LIST.map((h) => (
                  <button
                    type="button"
                    key={h}
                    className={cn(
                      'mb-0.5 block w-full cursor-pointer rounded-tile px-1 py-1 text-center text-xs font-semibold text-slate-700 transition-colors hover:bg-primary hover:text-white',
                      {
                        'bg-primary-navy text-white': h === hour,
                      },
                    )}
                    onClick={() => setHour(h)}
                  >
                    {`${h}`.padStart(2, '0')}
                  </button>
                ))}
              </ScrollArea>
            </div>
            <div className="w-1/2">
              <ScrollArea className="max-h-48 w-full p-1">
                {MINUTES_LIST.map((m) => (
                  <button
                    type="button"
                    key={m}
                    className={cn(
                      'mb-0.5 block w-full cursor-pointer rounded-tile px-1 py-1 text-center text-xs font-semibold text-slate-700 transition-colors hover:bg-primary hover:text-white',
                      {
                        'bg-primary-navy text-white': m === minute,
                      },
                    )}
                    onClick={() => setMinute(m)}
                  >
                    {`${m}`.padStart(2, '0')}
                  </button>
                ))}
              </ScrollArea>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  },
);

TimeBox.displayName = 'TimeBox';
