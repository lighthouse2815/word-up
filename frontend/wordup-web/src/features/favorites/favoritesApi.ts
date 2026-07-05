import type { UpdateFavoriteNoteRequest } from '../../types/requests';
import type { ApiResponse, FavoriteEntry } from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const favoritesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFavorites: builder.query<FavoriteEntry[], void>({
      query: () => '/favorites',
      transformResponse: (response: ApiResponse<FavoriteEntry[]>) => response.data,
      providesTags: ['Favorites'],
    }),
    addFavorite: builder.mutation<FavoriteEntry, string>({
      query: (vocabularyId) => ({
        url: `/favorites/${vocabularyId}`,
        method: 'POST',
      }),
      transformResponse: (response: ApiResponse<FavoriteEntry>) => response.data,
      invalidatesTags: ['Favorites', 'Progress'],
    }),
    updateFavoriteNote: builder.mutation<
      FavoriteEntry,
      { vocabularyId: string; body: UpdateFavoriteNoteRequest }
    >({
      query: ({ vocabularyId, body }) => ({
        url: `/favorites/${vocabularyId}/note`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<FavoriteEntry>) => response.data,
      invalidatesTags: ['Favorites'],
    }),
    removeFavorite: builder.mutation<FavoriteEntry, string>({
      query: (vocabularyId) => ({
        url: `/favorites/${vocabularyId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<FavoriteEntry>) => response.data,
      invalidatesTags: ['Favorites', 'Progress'],
    }),
  }),
});

export const {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
  useRemoveFavoriteMutation,
  useUpdateFavoriteNoteMutation,
} = favoritesApi;
