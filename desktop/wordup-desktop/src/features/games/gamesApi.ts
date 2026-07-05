import type {
  CreateMatchingGameRequest,
  SubmitMatchingGameRequest,
  TopicListQueryParams,
  UpdateMatchingGameRequest,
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
      invalidatesTags: ['Progress'],
    }),
    createMatchingGame: builder.mutation<MatchingGameDetail, CreateMatchingGameRequest>({
      query: (body) => ({
        url: '/admin/games/matching',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<MatchingGameDetail>) => response.data,
      invalidatesTags: [{ type: 'Games', id: 'LIST' }],
    }),
    updateMatchingGame: builder.mutation<
      MatchingGameDetail,
      { id: string; body: UpdateMatchingGameRequest }
    >({
      query: ({ id, body }) => ({
        url: `/admin/games/matching/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<MatchingGameDetail>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Games', id: 'LIST' },
        { type: 'Games', id },
      ],
    }),
    deleteMatchingGame: builder.mutation<MatchingGameDetail, string>({
      query: (id) => ({
        url: `/admin/games/matching/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<MatchingGameDetail>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Games', id: 'LIST' },
        { type: 'Games', id },
      ],
    }),
  }),
});

export const {
  useCreateMatchingGameMutation,
  useDeleteMatchingGameMutation,
  useGetMatchingGameByIdQuery,
  useGetMatchingGamesQuery,
  useSubmitMatchingGameMutation,
  useUpdateMatchingGameMutation,
} = gamesApi;
