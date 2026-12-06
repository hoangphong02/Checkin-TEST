import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser, selectProfileMeta } from '@/store/selectors';
import { useMemo } from 'react';

export const useAuth = () => {
  const auth = useAppSelector(selectCurrentUser);
  const meta = useAppSelector(selectProfileMeta);
  const { permissions, checkPermission } = useMemo(() => {
    const permissions =
      auth?.roles?.data
        ?.flatMap((role) => role.permissions.data)
        ?.map((item) => item.name) || [];

    const checkPermission = (name: string | string[]): boolean => {
      if (!name) {
        return true;
      }

      // if permission include 'is-admin' => true
      //   if (auth?.type === 'user') {
      //     return true;
      //   }

      if (Array.isArray(name)) {
        for (const str of name) {
          if (!checkPermission(str)) {
            return false;
          }
        }

        return true;
      }

      const arr = name.split('|');
      if (arr.length > 1) {
        return permissions.filter((a) => arr.includes(a)).length > 0;
      }

      return permissions.includes(name);
    };

    return {
      permissions,
      checkPermission,
    };
  }, [auth]);
  return {
    auth,
    meta,
    isAuthenticated: !!auth,
    permissions,
    checkPermission,
    isAdmin: auth?.type === 'user',
    roleAdmin: auth?.roles?.data?.some((role) => role.name === 'admin'),
    isCustomer: auth?.type === 'customer',
  };
};
