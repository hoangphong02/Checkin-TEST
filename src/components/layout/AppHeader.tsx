import satekLogo from '@/assets/images/satek-logo.png';
import { ROUTE } from '@/constants';
import { useAppDispatch } from '@/store/hooks';
import { toggleMobileSidebar } from '@/store/slices';
import { Link } from '@tanstack/react-router';
import { Menu } from 'lucide-react';
import type { FC } from 'react';
import { UserProfileMenu } from './UserProfileMenu';

export const AppHeader: FC = () => {
  const dispatch = useAppDispatch();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-100 bg-white px-4 md:px-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      {/* Left: Mobile Drawer Trigger & Brand Logo */}
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => dispatch(toggleMobileSidebar())}
          className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden cursor-pointer"
          aria-label="Mở menu điều hướng"
        >
          <Menu className="size-5" />
        </button>

        {/* SATEK Brand Logo */}
        <Link
          to={ROUTE.HOME}
          className="flex items-center select-none transition-opacity hover:opacity-90"
        >
          <img
            src={satekLogo}
            alt="SATEK"
            className="h-6 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Right: User Profile Menu */}
      <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
        <UserProfileMenu />
      </div>
    </header>
  );
};
