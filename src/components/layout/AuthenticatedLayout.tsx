import { RouterPendingFallback } from '@/components/common';
import { useGetProfileQuery } from '@/store/api';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';
import { type FC, type ReactNode } from 'react';
import { AppHeader } from './AppHeader';

interface AuthenticatedLayoutProps {
  children?: ReactNode;
}

export const AuthenticatedLayout: FC<AuthenticatedLayoutProps> = ({
  children,
}) => {
  useGetProfileQuery();

  const currentUser = useAppSelector(selectCurrentUser);

  return (
    <div className="flex min-h-screen w-full flex-col bg-bg-app text-slate-900 antialiased selection:bg-primary selection:text-white">
      {/* Top Header across the full width */}
      <AppHeader />

      {/* Main Body with Left Sidebar & Right Content */}
      <div className="flex flex-1 w-full">
        <main className="flex flex-1 flex-col min-w-0 overflow-x-clip p-4 md:p-6 lg:p-8">
          {!currentUser ? <RouterPendingFallback /> : children}
        </main>
      </div>
    </div>
  );
};
