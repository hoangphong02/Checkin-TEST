import { AuthPage } from '@/components/auth';
import { ROUTE } from '@/constants';
import { store } from '@/store';
import { selectIsAuthenticated } from '@/store/selectors';
import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/(guest)/_layout/auth/')({
  beforeLoad: () => {
    if (selectIsAuthenticated(store.getState())) {
      throw redirect({
        to: ROUTE.HOME,
      });
    }
  },
  component: AuthPage,
});
