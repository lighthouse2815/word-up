import type {
  SubmitMatchingGameRequest,
  TopicListQueryParams,
} from '../../types/requests';
import type {
  ApiResponse,
  MatchingGameDetail,
  MatchingGameSubmitResult,
  MatchingGameSummary,
  PaginatedData,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const gamesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMatchingGames: builder.query<
      PaginatedData<MatchingGameSummary>,
      TopicListQueryParams | void
    >({
      query: (params) => ({
        url: '/games/matching',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<PaginatedData<MatchingGameSummary>>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              { type: 'Games', id: 'LIST' },
              ...result.items.map((game) => ({ type: 'Games' as const, id: game.id })),
            ]
          : [{ type: 'Games', id: 'LIST' }],
    }),
    getMatchingGameById: builder.query<MatchingGameDetail, string>({
      query: (id) => `/games/matching/${id}`,
      transformResponse: (response: ApiResponse<MatchingGameDetail>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Games', id }],
    }),
    submitMatchingGame: builder.mutation<
      MatchingGameSubmitResult,
      { id: string; body: SubmitMatchingGameRequest }
    >({
      query: ({ id, body }) => ({
        url: `/games/matching/${id}/submit`,
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<MatchingGameSubmitResult>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Games', id: 'LIST' },
        { type: 'Games', id },
        'Progress',
      ],
    }),
  }),
});

export const {
  useGetMatchingGameByIdQuery,
  useGetMatchingGamesQuery,
  useSubmitMatchingGameMutation,
} = gamesApi;
