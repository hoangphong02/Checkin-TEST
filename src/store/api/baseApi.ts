import { APP_BASE_PATH, AUTH_STORAGE_KEYS, ROUTE } from '@/constants';
import { env } from '@/config';
import { logout } from '@/store/slices';
import type { LoginResponse } from '@/types';
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';

/**
 * Base query with Locale & Authorization headers injected from Redux Global State & LocalStorage
 */
const baseQueryWithLocaleAndAuth = fetchBaseQuery({
  baseUrl: env.API_BASE_URL,
  prepareHeaders: (headers, { getState, arg }) => {
    const isFormData =
      typeof arg !== 'string' &&
      typeof FormData !== 'undefined' &&
      arg.body instanceof FormData;

    // FormData must keep the browser multipart boundary; do not force JSON
    if (!isFormData) {
      headers.set('Content-Type', 'application/json');
    }
    headers.set('Accept', 'application/json');

    const state = getState() as RootState;

    // 1. Read locale from Redux state (or fallback to 'vi')
    const language = state.sidebar?.currentLanguage ?? 'vi';
    headers.set('Locale', language);

    // 2. Read Authorization token from LocalStorage (if present)
    const token = localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  },
});

// Mutex promise to handle concurrent 401s and prevent multiple refresh requests
let refreshPromise: Promise<string | null> | null = null;

const requestNewAccessToken = async (
  baseUrl: string,
): Promise<string | null> => {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = localStorage.getItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) {
    return null;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${baseUrl}/clients/web/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Refresh failed');
      }

      const data: LoginResponse = await response.json();
      if (data.access_token) {
        localStorage.setItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN, data.access_token);
      }
      if (data.refresh_token) {
        localStorage.setItem(
          AUTH_STORAGE_KEYS.REFRESH_TOKEN,
          data.refresh_token,
        );
      }
      return data.access_token;
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

/**
 * Custom baseQuery that intercepts 401 Unauthorized errors and auto-refreshes token
 */
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQueryWithLocaleAndAuth(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // Don't attempt to refresh on login/register/refresh endpoints
    const requestUrl = typeof args === 'string' ? args : args.url;
    const isAuthEndpoint =
      requestUrl.includes('/login') ||
      requestUrl.includes('/register') ||
      requestUrl.includes('/refresh');

    if (!isAuthEndpoint) {
      const newAccessToken = await requestNewAccessToken(env.API_BASE_URL);

      if (newAccessToken) {
        // Retry the original query with the updated access token
        result = await baseQueryWithLocaleAndAuth(args, api, extraOptions);
      } else {
        // Clear auth state and redirect to login
        api.dispatch(logout());
        api.dispatch(baseApi.util.resetApiState());
        const authPath = `${APP_BASE_PATH}${ROUTE.AUTH}`;
        if (
          typeof window !== 'undefined' &&
          window.location.pathname !== authPath
        ) {
          window.location.href = authPath;
        }
      }
    }
  }

  return result;
};

/**
 * Root Base API instance using RTK Query
 * Other feature APIs inject their endpoints via `baseApi.injectEndpoints`
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['App', 'User', 'Timesheet'],
  endpoints: () => ({}),
});
