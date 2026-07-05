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
    getProgressOverview: builder.query<ProgressOverview, void>({
      query: () => '/progress/overview',
      transformResponse: (response: ApiResponse<ProgressOverview>) => response.data,
      providesTags: ['Progress'],
    }),
    getProgressCalendar: builder.query<StudyLogEntry[], ProgressCalendarQueryParams | void>({
      query: (params) => ({
        url: '/progress/calendar',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<StudyLogEntry[]>) => response.data,
      providesTags: ['Progress'],
    }),
    getProgressTopics: builder.query<TopicProgress[], void>({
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
  useGetProgressCalendarQuery,
  useGetProgressOverviewQuery,
  useGetProgressTopicsQuery,
} = progressApi;
