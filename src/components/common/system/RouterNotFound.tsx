import { ROUTE } from '@/constants';
import { Link } from '@tanstack/react-router';
import { memo } from 'react';
import { Button } from '../ui/Button';

export const RouterNotFound = memo(() => {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-bg-app px-4 py-8 antialiased">
      {/* Outer Card Container */}
      <section className="w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white px-8 py-14 text-center shadow-[0_20px_50px_rgba(0,0,0,0.05)] sm:px-12 sm:py-16 animate-slide-up-fade">
        {/* Big Impactful 404 Number */}
        <div className="flex items-center justify-center select-none">
          <span className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tight text-primary leading-none">
            404
          </span>
        </div>

        {/* Title & Subtext */}
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Không tìm thấy trang
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 sm:text-base">
          Đường dẫn này không tồn tại hoặc đã được di chuyển.
        </p>

        {/* Action Button */}
        <div className="mt-8">
          <Button
            asChild
            variant="navy"
            size="lg"
            className="rounded-xl px-8 text-sm font-semibold shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <Link to={ROUTE.HOME}>Về trang chính</Link>
          </Button>
        </div>
      </section>
    </main>
  );
});

RouterNotFound.displayName = 'RouterNotFound';
