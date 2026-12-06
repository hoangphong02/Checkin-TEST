import { AppErrorBoundary } from '@/components';
import { createFileRoute, Outlet } from '@tanstack/react-router';

const GuestRouteComponent = () => {
  return (
    <AppErrorBoundary>
      <Outlet />
    </AppErrorBoundary>
  );
};

export const Route = createFileRoute('/(guest)/_layout')({
  component: GuestRouteComponent,
});
