import { ResetPasswordPage } from '@/components/auth';
import { ROUTE } from '@/constants';
import { store } from '@/store';
import { selectIsAuthenticated } from '@/store/selectors';
import type { ResetPasswordSearchParams } from '@/types';
import { parseStringParam } from '@/utils';
import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/(guest)/_layout/auth/reset')({
  validateSearch: (
    search: Record<string, unknown>,
  ): ResetPasswordSearchParams => ({
    token: parseStringParam(search.token) ?? '',
    email: parseStringParam(search.email) ?? '',
  }),

  beforeLoad: () => {
    if (selectIsAuthenticated(store.getState())) {
      throw redirect({
        to: ROUTE.HOME,
      });
    }
  },
  component: ResetPasswordRouteComponent,
});

function ResetPasswordRouteComponent() {
  const { token, email } = Route.useSearch();

  return <ResetPasswordPage token={token} email={email} />;
}
