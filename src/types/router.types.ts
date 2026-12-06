export interface RouterAuthContext {
  isAuthenticated: boolean;
}

export interface AppRouterContext {
  auth: RouterAuthContext;
}

export interface ResetPasswordSearchParams {
  token: string;
  email: string;
}

export interface BaseListSearchParams<TStatus = string> {
  search?: string;
  status?: TStatus;
  page?: number;
  pageSize?: number;
}
