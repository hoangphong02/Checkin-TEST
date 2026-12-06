import { type FC } from 'react';
import { cn } from '@/utils';

export interface ResourceUsageItem {
  id?: string;
  label: string;
  value: number; // percentage value (0-100)
  formattedValue?: string; // Optional custom display (e.g. "42%" or "4.2 / 8 GB")
  subtext?: string;
  customBarColor?: string;
}

export interface ResourceUsageCardProps {
  title: string;
  subtitle?: string;
  items: ResourceUsageItem[];
  className?: string;
}

export interface ResourceProgressBarProps {
  label: string;
  value: number;
  formattedValue?: string;
  subtext?: string;
  customBarColor?: string;
  className?: string;
}

export const ResourceProgressBar: FC<ResourceProgressBarProps> = ({
  label,
  value,
  formattedValue,
  subtext,
  customBarColor,
  className,
}) => {
  const barColor =
    customBarColor ||
    (value >= 90
      ? 'bg-rose-500'
      : value >= 70
        ? 'bg-amber-500'
        : 'bg-emerald-500');

  const displayValue = formattedValue ?? `${value}%`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between text-xs sm:text-[13px]">
        <span className="font-semibold text-slate-700 truncate" title={label}>
          {label}
        </span>
        <span className="font-black text-slate-900 tabular-nums shrink-0 ml-2">
          {displayValue}
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} usage ${displayValue}`}
        className="h-2 w-full bg-slate-100 overflow-hidden rounded-pill"
      >
        <div
          className={cn(
            'h-full transition-all duration-500 ease-out rounded-pill',
            barColor,
          )}
          style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
        />
      </div>

      {subtext && (
        <span className="text-[11px] text-slate-400 font-normal mt-0.5">
          {subtext}
        </span>
      )}
    </div>
  );
};

export const ResourceUsageCard: FC<ResourceUsageCardProps> = ({
  title,
  subtitle,
  items,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-start rounded-card p-5 sm:p-6 gap-4 sm:gap-5',
        className,
      )}
    >
      {/* Header */}
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && (
          <p className="section-subtitle mt-0.5 leading-relaxed">{subtitle}</p>
        )}
      </div>

      {/* Progress Bars List with smooth spacing */}
      <div className="flex flex-col gap-4 sm:gap-5">
        {items.map((item, idx) => (
          <ResourceProgressBar
            key={item.id ?? idx}
            label={item.label}
            value={item.value}
            formattedValue={item.formattedValue}
            subtext={item.subtext}
            customBarColor={item.customBarColor}
          />
        ))}
      </div>
    </div>
  );
};
