import { AUTH_STORAGE_KEYS } from '@/constants';
import {
  logout as logoutAction,
  setCurrentUser,
  setProfileMeta,
} from '@/store/slices';
import type {
  ForgotPasswordPayload,
  LoginFormValues,
  LoginResponse,
  RefreshTokenPayload,
  RegisterFormValues,
  RegisterResponse,
  ResetPasswordPayload,
  ProfileResponse,
} from '@/types';
import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginFormValues>({
      query: (credentials) => ({
        url: '/clients/web/login',
        method: 'POST',
        body: {
          email: credentials.email,
          password: credentials.password,
        },
      }),
      invalidatesTags: ['App'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.access_token) {
            localStorage.setItem(
              AUTH_STORAGE_KEYS.ACCESS_TOKEN,
              data.access_token,
            );
          }
          if (data.refresh_token) {
            localStorage.setItem(
              AUTH_STORAGE_KEYS.REFRESH_TOKEN,
              data.refresh_token,
            );
          }
          dispatch(
            authApi.endpoints.getProfile.initiate(undefined, {
              forceRefetch: true,
            }),
          );
        } catch {
          // Keep failure handling in component via unwrap()
        }
      },
    }),

    refreshToken: builder.mutation<LoginResponse, RefreshTokenPayload>({
      query: (payload) => ({
        url: '/clients/web/refresh',
        method: 'POST',
        body: payload,
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.access_token) {
            localStorage.setItem(
              AUTH_STORAGE_KEYS.ACCESS_TOKEN,
              data.access_token,
            );
          }
          if (data.refresh_token) {
            localStorage.setItem(
              AUTH_STORAGE_KEYS.REFRESH_TOKEN,
              data.refresh_token,
            );
          }
        } catch {
          // ignore
        }
      },
    }),

    register: builder.mutation<RegisterResponse, RegisterFormValues>({
      query: (payload) => ({
        url: '/register',
        method: 'POST',
        body: {
          type: 'customer',
          name: payload.name,
          email: payload.email,
          password: payload.password,
        },
      }),
    }),

    forgotPassword: builder.mutation<void, ForgotPasswordPayload>({
      query: (payload) => ({
        url: '/password/forgot',
        method: 'POST',
        body: {
          email: payload.email,
          reseturl: payload.reseturl,
        },
      }),
    }),

    resetPassword: builder.mutation<void, ResetPasswordPayload>({
      query: (payload) => ({
        url: '/password/reset',
        method: 'POST',
        body: {
          email: payload.email,
          token: payload.token,
          password: payload.password,
        },
      }),
    }),

    logout: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: '/logout',
        method: 'DELETE',
      }),
      invalidatesTags: ['App'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {
          // ignore
        } finally {
          dispatch(logoutAction());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),

    getProfile: builder.query<ProfileResponse, { include?: string } | void>({
      query: (params) => {
        const queryParams: Record<string, string> = {};
        if (params?.include) {
          queryParams.include = params.include;
        }
        return {
          url: '/profile',
          method: 'GET',
          params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
        };
      },
      providesTags: ['App'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data) {
            dispatch(setCurrentUser(data.data));
          }
          if (data?.meta) {
            dispatch(setProfileMeta(data.meta));
          }
        } catch {
          // ignore
        }
      },
    }),
  }),
  overrideExisting: false,
});

export const {
  useLoginMutation,
  useRefreshTokenMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLogoutMutation,
  useGetProfileQuery,
  useLazyGetProfileQuery,
} = authApi;
