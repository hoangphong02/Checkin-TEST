export type AuthMode = 'login' | 'register' | 'forgot_password';

export interface LoginFormValues {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  agreeTerms?: boolean;
}

export interface ForgotPasswordFormValues {
  email: string;
}

export interface ForgotPasswordPayload {
  email: string;
  reseturl: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  password: string;
}

export interface ResetPasswordFormValues {
  password: string;
  confirmPassword: string;
}

export interface Permission {
  description: string;
  display_name: string;
  id: number;
  name: string;
  object: string;
}

export interface Role {
  object: 'Role' | string;
  id: number;
  name: string;
  description?: string;
  display_name?: string;
  is_system: boolean;
  permissions: {
    data: Permission[];
  };
}

export interface Profile {
  object: string;
  id: number;
  type: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  birthday: string | null;
  avatar: string | null;
  status: string;
  email_verified_at: string | null;
  real_id: number;
  created_at: string;
  updated_at: string;
  roles?: {
    data: Role[];
  };
  permissions?: {
    data: Permission[];
  };
}

export type ProfileSettings = Record<string, unknown>;

export interface ProfileMeta {
  include?: string[];
  custom?: {
    'notification-unread'?: number;
    settings?: ProfileSettings;
    'support-case'?: number;
    [key: string]: unknown;
  };
}

export interface ProfileResponse {
  data: Profile;
  meta?: ProfileMeta;
}

export interface LoginResponse {
  token_type: string;
  expires_in: number;
  access_token: string;
  refresh_token: string;
}

export interface RefreshTokenPayload {
  refresh_token: string;
}

export interface RegisterResponse {
  data: Profile;
  meta?: ProfileMeta;
}
