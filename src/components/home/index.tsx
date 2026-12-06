import { Button, Skeleton, Spinner, StatusBadge } from '@/components/common';
import { env } from '@/config';
import { useTranslation } from '@/hooks';
import {
  useCreateTimeSheetMutation,
  useGetMytimeSheetQuery,
} from '@/store/api';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';
import { formatDate, getApiErrorMessage } from '@/utils';
import {
  CalendarDays,
  Clock,
  Coffee,
  LogIn,
  LogOut,
  Sparkles,
  Timer,
} from 'lucide-react';
import moment from 'moment';
import { useMemo } from 'react';
import { toast } from 'sonner';

// UI: Lấy lời chào theo giờ hiện tại (English-as-Identifier)
function getGreetingKey(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function formatTimeRange(
  from: string | null | undefined,
  to: string | null | undefined,
): string {
  if (!from || !to) return '—';
  const start = moment(from);
  const end = moment(to);
  if (!start.isValid() || !end.isValid()) return '—';
  return `${start.format('HH:mm')} – ${end.format('HH:mm')}`;
}

function formatExactTime(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = moment(value);
  return parsed.isValid() ? parsed.format('HH:mm:ss') : value;
}

const HomePage = () => {
  const currentUser = useAppSelector(selectCurrentUser);
  const { trans } = useTranslation('home');
  const now = new Date();

  const { data, isLoading } = useGetMytimeSheetQuery({
    limit: 0,
    date: moment(now).format('YYYY-MM-DD'),
  });
  const timeSheet = data?.data?.[0] ?? null;

  const [createTimeSheet, { isLoading: isCheckingIn }] =
    useCreateTimeSheetMutation();

  const handleCheckin = async () => {
    if (!timeSheet || timeSheet.checkin_time) return;

    try {
      await createTimeSheet({
        id: timeSheet.id,
        action: 'checkin',
        lat: env.CHECKIN_LAT,
        lng: env.CHECKIN_LNG,
      }).unwrap();
      toast.success(trans('Check-in successful!'));
    } catch (error: unknown) {
      const fallback = trans('Check-in failed. Please try again.');
      toast.error(getApiErrorMessage(error, fallback) || fallback);
    }
  };

  const greetingKey = useMemo(() => {
    const hour = new Date().getHours();
    return getGreetingKey(hour);
  }, []);

  const displayName = currentUser?.name ?? 'bạn';
  const hasCheckedIn = Boolean(timeSheet?.checkin_time);
  const formattedCheckinTime = formatExactTime(timeSheet?.checkin_time);
  const formattedCheckoutTime = formatExactTime(timeSheet?.checkout_time);

  return (
    <div className="flex flex-1 flex-col min-h-full bg-bg-main">
      {/* ── Hero welcome banner ──────────────────────────────────────── */}
      <div className="relative overflow-hidden border-b border-border-2 bg-bg-card rounded-card">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-primary/6 blur-3xl" />
        <div className="pointer-events-none absolute top-8 right-32 h-32 w-32 rounded-full bg-primary/8 blur-2xl" />

        <div className="relative px-6 py-8 md:px-10 md:py-10">
          {/* Greeting badge */}
          <div className="mb-3 inline-flex items-center gap-2 rounded-pill border border-primary/20 bg-primary/6 px-3 py-1">
            <Sparkles className="size-3.5 text-primary" />
            <span className="text-[11px] font-semibold text-primary">
              {trans('Welcome to Satek')}
            </span>
          </div>

          {/* Main greeting */}
          <h1 className="page-title">
            {trans(greetingKey)},{' '}
            <span className="text-primary">{displayName}</span>
          </h1>
          <p className="mt-1.5 max-w-lg page-subtitle">
            {trans(
              'Manage your Email services, domains, and billing all in one place. What would you like to do today?',
            )}
          </p>
        </div>
      </div>

      {/* ── Work shift card ──────────────────────────────────────────── */}
      <section className="mt-6">
        <div className="rounded-card border border-border-2 bg-bg-card p-5 md:p-6 shadow-2xs">
          {isLoading ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-5 w-40 rounded-tile" />
                  <Skeleton className="h-4 w-56 rounded-tile" />
                </div>
                <Skeleton className="h-9 w-28 rounded-field" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-20 w-full rounded-tile" />
                ))}
              </div>
            </div>
          ) : !timeSheet ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CalendarDays className="mb-2 size-8 text-text-muted" />
              <p className="section-title">{trans('Work shift')}</p>
              <p className="mt-1 section-subtitle">
                {trans('No shift scheduled for this date.')}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Header: Shift title, date, status badge & Check-in button */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border-2 pb-4">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="section-title">{trans('Work shift')}</h2>
                    <StatusBadge
                      label={
                        hasCheckedIn
                          ? trans('Checked in')
                          : trans('Not checked in')
                      }
                      variant={hasCheckedIn ? 'success' : 'warning'}
                    />
                  </div>
                  <p className="section-subtitle flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 text-text-muted" />
                    <span>
                      {trans('Shift overview for {{date}}', {
                        date: formatDate(timeSheet.date),
                      })}
                    </span>
                  </p>
                </div>

                {/* LOGIC: Chỉ hiển thị nút Check-in khi timesheet chưa có checkin_time */}
                {!hasCheckedIn && (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={handleCheckin}
                    disabled={isCheckingIn}
                    className="rounded-field w-full sm:w-auto shrink-0"
                  >
                    {isCheckingIn ? (
                      <>
                        <Spinner size={16} className="mr-2" />
                        <span>{trans('Checking in...')}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="mr-2 size-4" />
                        <span>{trans('Check in')}</span>
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Shift Schedule & Attendance Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {/* 1. Shift working hours */}
                <div className="rounded-tile border border-border-2 bg-bg-main p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                    <Clock className="size-3.5 text-primary" />
                    <span>{trans('Shift time')}</span>
                  </div>
                  <p className="mt-1.5 text-base font-bold text-primary-navy tabular-nums">
                    {formatTimeRange(timeSheet.start_time, timeSheet.end_time)}
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {trans('Shift duration')}:{' '}
                    {trans('{{hours}}h', { hours: timeSheet.shift_hours })}
                  </p>
                </div>

                {/* 2. Mid-shift break */}
                <div className="rounded-tile border border-border-2 bg-bg-main p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                    <Coffee className="size-3.5 text-primary" />
                    <span>{trans('Mid-shift break')}</span>
                  </div>
                  <p className="mt-1.5 text-base font-bold text-primary-navy tabular-nums">
                    {formatTimeRange(
                      timeSheet.halftime_from,
                      timeSheet.halftime_to,
                    )}
                  </p>
                </div>

                {/* 3. Work hours & point */}
                <div className="rounded-tile border border-border-2 bg-bg-main p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                    <Timer className="size-3.5 text-primary" />
                    <span>{trans('Worked hours')}</span>
                  </div>
                  <p className="mt-1.5 text-base font-bold text-primary-navy tabular-nums">
                    {trans('{{hours}}h', { hours: timeSheet.work_hours })}
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {trans('Workday credit')}: {timeSheet.point}
                  </p>
                </div>

                {/* 4. Check-in time & window */}
                <div className="rounded-tile border border-border-2 bg-bg-main p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                      <LogIn className="size-3.5 text-status-active" />
                      <span>{trans('Check-in time')}</span>
                    </div>
                    {timeSheet.late_minutes > 0 && (
                      <span className="rounded-pill bg-status-overdue/10 px-2 py-0.5 text-[11px] font-semibold text-status-overdue">
                        {trans('Late {{minutes}}m', {
                          minutes: timeSheet.late_minutes,
                        })}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-base font-bold text-primary-navy tabular-nums">
                    {formattedCheckinTime ?? trans('Not checked in')}
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted tabular-nums">
                    {trans('Check-in window')}:{' '}
                    {formatTimeRange(
                      timeSheet.checkin_from,
                      timeSheet.checkin_to,
                    )}
                  </p>
                </div>

                {/* 5. Check-out time & window */}
                <div className="rounded-tile border border-border-2 bg-bg-main p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                      <LogOut className="size-3.5 text-text-secondary" />
                      <span>{trans('Check-out time')}</span>
                    </div>
                    {timeSheet.early_minutes > 0 && (
                      <span className="rounded-pill bg-status-pending/10 px-2 py-0.5 text-[11px] font-semibold text-status-pending">
                        {trans('Early {{minutes}}m', {
                          minutes: timeSheet.early_minutes,
                        })}
                      </span>
                    )}
                    {timeSheet.early_minutes === 0 &&
                      timeSheet.overtime_minutes > 0 && (
                        <span className="rounded-pill bg-status-active/10 px-2 py-0.5 text-[11px] font-semibold text-status-active">
                          {trans('OT {{minutes}}m', {
                            minutes: timeSheet.overtime_minutes,
                          })}
                        </span>
                      )}
                  </div>
                  <p className="mt-1.5 text-base font-bold text-primary-navy tabular-nums">
                    {formattedCheckoutTime ?? trans('Not checked out')}
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted tabular-nums">
                    {trans('Check-out window')}:{' '}
                    {formatTimeRange(
                      timeSheet.checkout_from,
                      timeSheet.checkout_to,
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Footer note ─────────────────────────────────────────────── */}
      <div className="mt-auto px-6 pb-6 pt-8 md:px-10">
        <p className="text-center text-[11px] text-text-muted">
          {trans(
            '© {{year}} Satek Technology · Customer service management system',
            {
              year: new Date().getFullYear(),
            },
          )}
        </p>
      </div>
    </div>
  );
};

export default HomePage;
