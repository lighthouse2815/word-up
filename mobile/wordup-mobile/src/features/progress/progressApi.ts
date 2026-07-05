import type { ProgressCalendarQueryParams } from '../../types/requests';
import type {
  AchievementsResponse,
  ApiResponse,
  ProgressOverview,
  StudyLogEntry,
  TopicProgress,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const progressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOverview: builder.query<ProgressOverview, void>({
      query: () => '/progress/overview',
      transformResponse: (response: ApiResponse<ProgressOverview>) => response.data,
      providesTags: ['Progress'],
    }),
    getCalendar: builder.query<StudyLogEntry[], ProgressCalendarQueryParams | void>({
      query: (params) => ({
        url: '/progress/calendar',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<StudyLogEntry[]>) => response.data,
      providesTags: ['Progress'],
    }),
    getTopicsProgress: builder.query<TopicProgress[], void>({
      query: () => '/progress/topics',
      transformResponse: (response: ApiResponse<TopicProgress[]>) => response.data,
      providesTags: ['Progress'],
    }),
    getAchievements: builder.query<AchievementsResponse, void>({
      query: () => '/progress/achievements',
      transformResponse: (response: ApiResponse<AchievementsResponse>) => response.data,
      providesTags: ['Progress', { type: 'Achievements', id: 'STUDENT-LIST' }],
    }),
  }),
});

export const {
  useGetAchievementsQuery,
  useGetCalendarQuery,
  useGetOverviewQuery,
  useGetTopicsProgressQuery,
} = progressApi;

export const useGetProgressCalendarQuery = useGetCalendarQuery;
export const useGetProgressOverviewQuery = useGetOverviewQuery;
export const useGetProgressTopicsQuery = useGetTopicsProgressQuery;
