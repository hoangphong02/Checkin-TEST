import { DEFAULT_LIMIT } from '@/constants';
import type {
  CreateTimesheet,
  PaginatedResponse,
  PaginationParams,
  TimesheetData,
} from '@/types';
import { baseApi } from './baseApi';

export const timeSheetApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get danh sách chấm công của tôi
    getMytimeSheet: builder.query<
      PaginatedResponse<TimesheetData>,
      PaginationParams | void
    >({
      query: ({
        search,
        page = 1,
        limit = DEFAULT_LIMIT,
        orderBy = 'id',
        sortedBy = 'desc',
        ...rest
      } = {}) => {
        const queryParams: PaginationParams = {
          ...rest,
          page,
          limit,
          orderBy,
          sortedBy,
        };
        const trimmedSearch = search?.trim();
        if (trimmedSearch) {
          queryParams.search = trimmedSearch;
        }
        return {
          url: '/employee-timesheets/my',
          params: queryParams,
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({
                type: 'Timesheet' as const,
                id,
              })),
              { type: 'Timesheet', id: 'LIST' },
            ]
          : [{ type: 'Timesheet', id: 'LIST' }],
    }),

    // Checkin/ checkout
    createTimeSheet: builder.mutation<TimesheetData, CreateTimesheet>({
      query: (query) => {
        return {
          url: '/employee-timesheets',
          method: 'POST',
          body: {
            ...query,
          },
        };
      },
      transformResponse: (response: { data: TimesheetData }) => response.data,
      invalidatesTags: [{ type: 'Timesheet', id: 'LIST' }],
    }),

    
  }),
});

export const {
  useGetMytimeSheetQuery,
  useCreateTimeSheetMutation,
 
} = timeSheetApi;
