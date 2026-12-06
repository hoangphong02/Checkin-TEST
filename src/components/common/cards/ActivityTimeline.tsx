import { type FC, type ReactNode } from 'react';
import { StatusBadge, type StatusVariant } from '../table/StatusBadge';
import { cn } from '@/utils';
import { useTranslation } from '@/hooks';

export interface ActivityTimelineEvent {
  id?: string;
  timestamp: string;
  statusText?: string;
  statusVariant?: StatusVariant;
  title: string;
  description?: string;
  icon?: ReactNode;
}

export interface ActivityTimelineProps {
  events: ActivityTimelineEvent[];
  title?: string;
  subtitle?: string;
  showConnector?: boolean;
  className?: string;
}

const DOT_COLOR_MAP: Record<StatusVariant, string> = {
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-sky-500',
  cyan: 'bg-sky-500',
  neutral: 'bg-slate-400',
  muted: 'bg-slate-400',
  success: 'bg-emerald-500',
};

export const ActivityTimeline: FC<ActivityTimelineProps> = ({
  events,
  title,
  subtitle,
  showConnector = true,
  className,
}) => {
  const { trans } = useTranslation();

  return (
    <div
      className={cn(
        'w-full rounded-card border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs',
        className,
      )}
    >
      {(title || subtitle) && (
        <div className="mb-5 pb-3 border-b border-slate-100">
          {title && <h3 className="section-title">{title}</h3>}
          {subtitle && <p className="section-subtitle mt-0.5">{subtitle}</p>}
        </div>
      )}

      <div className="flex flex-col">
        {events.map((item, idx) => {
          const isLast = idx === events.length - 1;
          const dotColor = DOT_COLOR_MAP[item.statusVariant ?? 'success'];

          return (
            <div
              key={item.id || idx}
              className={cn(
                'relative flex items-start gap-3.5',
                !isLast && 'pb-6',
              )}
            >
              {/* Timeline Connector Line */}
              {showConnector && !isLast && (
                <div className="absolute left-[3.5px] top-[14px] bottom-0 w-[1px] bg-slate-100" />
              )}

              {/* Dot Icon */}
              <div className="relative pt-1 z-10 shrink-0">
                <span
                  className={cn(
                    'block size-2 ring-2 ring-white rounded-pill',
                    dotColor,
                  )}
                />
              </div>

              {/* Event Content */}
              <div className="flex-1 flex flex-col min-w-0">
                {/* Top line: Timestamp & Status Badge */}
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-xs font-semibold text-slate-500 select-none">
                    {item.timestamp}
                  </span>
                  {item.statusText && (
                    <StatusBadge
                      label={trans(item.statusText)}
                      variant={item.statusVariant ?? 'success'}
                      showDot
                    />
                  )}
                </div>

                {/* Event Title */}
                <h4 className="mt-1.5 text-xs sm:text-[13px] font-bold text-primary-navy">
                  {trans(item.title)}
                </h4>

                {/* Event Description */}
                {item.description && (
                  <p className="mt-0.5 leading-relaxed text-xs text-slate-500 font-normal">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
