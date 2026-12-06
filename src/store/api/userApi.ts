import type {
  CreateUserParams,
  PaginatedResponse,
  PaginationParams,
  UpdateUserParams,
  UpdateUserPasswordParams,
  UserData,
} from '@/types';
import { baseApi } from './baseApi';

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get danh sách user
    getAllUsers: builder.query<PaginatedResponse<UserData>, PaginationParams>({
      query: (params) => {
        const { search, orderBy = 'id', sortedBy = 'desc', ...rest } = params;
        const queryParams = {
          ...rest,
          orderBy,
          sortedBy,
          ...(search && { search: search }),
        };
        return {
          url: '/users',
          params: queryParams,
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: 'User' as const,
                id,
              })),
              { type: 'User', id: 'LIST' },
            ]
          : [{ type: 'User', id: 'LIST' }],
    }),

    // Tạo user
    createUser: builder.mutation<UserData, CreateUserParams>({
      query: (query) => {
        const { body, params } = query;
        return {
          url: '/users',
          method: 'POST',
          body: {
            ...body,
          },
          params,
        };
      },
      transformResponse: (response: { data: UserData }) => response.data,
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),

    // Xóa user
    deleteUser: builder.mutation<void, number>({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
      ],
    }),

    // Cập nhật user
    updateUser: builder.mutation<UserData, UpdateUserParams>({
      query: (query) => {
        const { id, body, params } = query;
        return {
          url: `/users/${id}`,
          method: 'PATCH',
          body: {
            ...body,
          },
          params,
        };
      },
      transformResponse: (response: { data: UserData }) => response.data,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
        'App',
      ],
    }),

    // Cập nhật password user
    updatePasswordUser: builder.mutation<void, UpdateUserPasswordParams>({
      query: (query) => {
        const { id, body } = query;
        return {
          url: `/users/${id}/password`,
          method: 'PATCH',
          body,
        };
      },
      invalidatesTags: (_r, _e, { id }) => [{ type: 'User', id }],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useCreateUserMutation,
  useDeleteUserMutation,
  useUpdateUserMutation,
  useUpdatePasswordUserMutation,
} = userApi;
