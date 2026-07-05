import type {
  LearningHistoryQueryParams,
  SubmitLearningRequest,
} from '../../types/requests';
import type {
  ApiResponse,
  LearningSubmitResponse,
  LearningTodayResponse,
  StudyLogEntry,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const learningApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTodayLearning: builder.query<LearningTodayResponse, void>({
      query: () => '/learning/today',
      transformResponse: (response: ApiResponse<LearningTodayResponse>) => response.data,
      providesTags: ['Learning'],
    }),
    submitLearning: builder.mutation<LearningSubmitResponse, SubmitLearningRequest>({
      query: (body) => ({
        url: '/learning/submit',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<LearningSubmitResponse>) => response.data,
      invalidatesTags: ['Learning', 'Progress'],
    }),
    getLearningHistory: builder.query<StudyLogEntry[], LearningHistoryQueryParams | void>({
      query: (params) => ({
        url: '/learning/history',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<StudyLogEntry[]>) => response.data,
      providesTags: ['Learning', 'Progress'],
    }),
  }),
});

export const {
  useGetLearningHistoryQuery,
  useGetTodayLearningQuery,
  useSubmitLearningMutation,
} = learningApi;
