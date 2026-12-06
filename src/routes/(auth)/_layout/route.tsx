import { AppErrorBoundary } from '@/components';
import { AuthenticatedLayout } from '@/components/layout';
import { ROUTE } from '@/constants';
import { store } from '@/store';
import { authApi, baseApi } from '@/store/api';
import { selectIsAuthenticated } from '@/store/selectors';
import { logout } from '@/store/slices';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

const AuthenticatedRouteComponent = () => {
  return (
    <AuthenticatedLayout>
      <AppErrorBoundary>
        <Outlet />
      </AppErrorBoundary>
    </AuthenticatedLayout>
  );
};

export const Route = createFileRoute('/(auth)/_layout')({
  beforeLoad: async () => {
    // Check global state directly to avoid race conditions with React context updates
    if (!selectIsAuthenticated(store.getState())) {
      throw redirect({
        to: ROUTE.AUTH,
      });
    }

    if (!store.getState().app.currentUser) {
      try {
        await store.dispatch(authApi.endpoints.getProfile.initiate()).unwrap();
      } catch {
        store.dispatch(logout());
        store.dispatch(baseApi.util.resetApiState());
        throw redirect({
          to: ROUTE.AUTH,
        });
      }
    }
  },
  component: AuthenticatedRouteComponent,
});
