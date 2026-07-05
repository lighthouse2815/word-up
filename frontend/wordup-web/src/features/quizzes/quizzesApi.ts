import type {
  CreateQuizRequest,
  SubmitQuizRequest,
  TopicListQueryParams,
  UpdateQuizRequest,
} from '../../types/requests';
import type {
  AdminQuizDetail,
  ApiResponse,
  PaginatedData,
  QuizDetail,
  QuizSubmitResult,
  QuizSummary,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const quizzesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQuizzes: builder.query<PaginatedData<QuizSummary>, TopicListQueryParams | void>({
      query: (params) => ({
        url: '/quizzes',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<PaginatedData<QuizSummary>>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              { type: 'Quizzes', id: 'LIST' },
              ...result.items.map((quiz) => ({ type: 'Quizzes' as const, id: quiz.id })),
            ]
          : [{ type: 'Quizzes', id: 'LIST' }],
    }),
    getQuizById: builder.query<QuizDetail, string>({
      query: (id) => `/quizzes/${id}`,
      transformResponse: (response: ApiResponse<QuizDetail>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Quizzes', id }],
    }),
    submitQuiz: builder.mutation<QuizSubmitResult, { id: string; body: SubmitQuizRequest }>({
      query: ({ id, body }) => ({
        url: `/quizzes/${id}/submit`,
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<QuizSubmitResult>) => response.data,
      invalidatesTags: ['Quizzes', 'Progress'],
    }),
    createQuiz: builder.mutation<AdminQuizDetail, CreateQuizRequest>({
      query: (body) => ({
        url: '/admin/quizzes',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<AdminQuizDetail>) => response.data,
      invalidatesTags: [{ type: 'Quizzes', id: 'LIST' }],
    }),
    updateQuiz: builder.mutation<AdminQuizDetail, { id: string; body: UpdateQuizRequest }>({
      query: ({ id, body }) => ({
        url: `/admin/quizzes/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<AdminQuizDetail>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Quizzes', id: 'LIST' },
        { type: 'Quizzes', id },
      ],
    }),
    deleteQuiz: builder.mutation<AdminQuizDetail, string>({
      query: (id) => ({
        url: `/admin/quizzes/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<AdminQuizDetail>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Quizzes', id: 'LIST' },
        { type: 'Quizzes', id },
      ],
    }),
  }),
});

export const {
  useCreateQuizMutation,
  useDeleteQuizMutation,
  useGetQuizByIdQuery,
  useGetQuizzesQuery,
  useSubmitQuizMutation,
  useUpdateQuizMutation,
} = quizzesApi;
