import type { PaginationParams } from './api.types';
import type { Permission } from './auth.types';
import type { RoleData } from './role.types';

export interface UserData {
  object: string;
  id: number;
  type: string;
  name: string;
  email: string;
  phone: string;
  gender: 'male' | 'female' | 'unspecified' | null;
  birthday: string;
  avatar: string;
  status: 'active' | 'inactive' | null;
  email_verified_at: string | null;
  roles: {
    data: RoleData[];
  };
  permissions: {
    data: Permission[];
  };
}

export interface CreateUserParams {
  body: {
    type: 'user' | 'customer';
    name: string;
    email: string;
    phone?: string;
    password?: string;
    gender?: 'male' | 'female' | 'unspecified';
    birthday?: string;
    avatar?: string;
  };
  params?: PaginationParams;
}

export interface UpdateUserParams {
  id: number;
  body: {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    gender?: 'male' | 'female' | 'unspecified';
    birthday?: string;
    avatar?: string;
    status?: 'active' | 'inactive';
  };
  params?: PaginationParams;
}

export interface UpdateUserPasswordParams {
  id: number;
  body: {
    current_password: string;
    new_password: string;
  };
}

export interface TimesheetData {
  object: 'EmployeeTimesheet';
  id: number;
  employee_id: number;
  job_site_id: number | null;
  date: string;
  start_time: string;
  end_time: string;
  halftime_from: string | null;
  halftime_to: string | null;
  checkin_from: string | null;
  checkin_to: string | null;
  checkin_at: string | null;
  checkin_time: string | null;
  checkin_by: number | null;
  checkin_ip: string | null;
  checkin_location: string | null;
  checkin_shift_id: number | null;
  checkout_from: string | null;
  checkout_to: string | null;
  checkout_at: string | null;
  checkout_time: string | null;
  checkout_by: number | null;
  checkout_ip: string | null;
  checkout_location: string | null;
  checkout_shift_id: number | null;
  forgot_checkin: boolean;
  forgot_checkout: boolean;
  late_minutes: number;
  early_minutes: number;
  overtime_minutes: number;
  shift_hours: number;
  work_hours: number;
  point: number;
  created_at: string;
  updated_at: string;
}


export interface CreateTimesheet {
  id: number;
  action: 'checkin'| 'checkout',
  lat: string;
  lng: string;
}