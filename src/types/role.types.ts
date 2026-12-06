import type { Permission } from './auth.types';

export interface RoleData {
  object: 'Role';
  id: number;
  name: string;
  description: string | null;
  display_name: string | null;
  permissions: {
    data: Permission[];
  };
}

export interface CreateRoleParams {
  name: string;
  description: string | null;
  display_name: string | null;
}

export interface AssignUserRoleParams {
  user_id: number;
  roles_ids: number[];
}

export interface AttachPermissionToRoleParams {
  role_id: number;
  permissions_ids: number[];
}

export interface AttachPermissionToUserParams {
  permission_ids: number[];
}
