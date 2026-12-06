import type { Profile } from '@/types';

/**
 * Kiểm tra xem người dùng hiện tại có phải là Quản trị viên hệ thống (Admin) hay không.
 */
export const isAdmin = (profile: Profile | null): boolean => {
  if (!profile) return false;
  return (
    profile.type === 'admin' ||
    Boolean(profile.roles?.data?.some((r) => r.name === 'admin'))
  );
};

/**
 * Kiểm tra xem người dùng hiện tại có phải là Khách hàng (Customer) hay không.
 */
export const isCustomer = (profile: Profile | null): boolean => {
  if (!profile) return false;
  return (
    profile.type === 'customer' ||
    Boolean(profile.roles?.data?.some((r) => r.name === 'customer'))
  );
};

/**
 * Kiểm tra xem người dùng có vai trò (Role) cụ thể hay không.
 * Hỗ trợ kiểm tra mảng (AND) hoặc chuỗi vai trò.
 */
export const checkRole = (
  profile: Profile | null,
  role: string | string[],
): boolean => {
  if (!profile) return false;
  if (!role || (Array.isArray(role) && role.length === 0)) return true;

  if (Array.isArray(role)) {
    return role.every((r) => checkRole(profile, r));
  }

  const roleNames = profile.roles?.data?.map((r) => r.name) || [];
  return roleNames.includes(role.trim());
};
