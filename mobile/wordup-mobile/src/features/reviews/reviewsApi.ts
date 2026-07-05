import type { SubmitReviewRequest } from '../../types/requests';
import type {
  ApiResponse,
  LearningSubmitResponse,
  ReviewDueResponse,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDueReviews: builder.query<ReviewDueResponse, { limit?: number } | void>({
      query: (params) => ({
        url: '/reviews/due',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<ReviewDueResponse>) => response.data,
      providesTags: (result) =>
        result
          ? [
              { type: 'Reviews', id: 'LIST' },
              ...result.items.map((item) => ({
                type: 'Reviews' as const,
                id: item.id,
              })),
              'Learning',
            ]
          : [{ type: 'Reviews', id: 'LIST' }, 'Learning'],
    }),
    submitReview: builder.mutation<LearningSubmitResponse, SubmitReviewRequest>({
      query: (body) => ({
        url: '/reviews/submit',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<LearningSubmitResponse>) => response.data,
      invalidatesTags: (_result, _error, { vocabularyId }) => [
        { type: 'Reviews', id: 'LIST' },
        { type: 'Reviews', id: vocabularyId },
        'Learning',
        'Progress',
      ],
    }),
  }),
});

export const { useGetDueReviewsQuery, useSubmitReviewMutation } = reviewsApi;
