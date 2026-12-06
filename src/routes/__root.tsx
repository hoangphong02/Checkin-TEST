import { RouterNotFound, RouterPendingFallback } from '@/components/common';
import type { AppRouterContext } from '@/types';
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';

const RootComponent = () => {
  return <Outlet />;
};

export const Route = createRootRouteWithContext<AppRouterContext>()({
  component: RootComponent,
  notFoundComponent: RouterNotFound,
  pendingComponent: RouterPendingFallback,
});
