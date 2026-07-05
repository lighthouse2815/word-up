import type { VocabularyListQueryParams } from '../../types/requests';
import type {
  ApiResponse,
  PaginatedData,
  VocabularyDetail,
  VocabularySummary,
} from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const vocabulariesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVocabularies: builder.query<
      PaginatedData<VocabularySummary>,
      VocabularyListQueryParams | void
    >({
      query: (params) => ({
        url: '/vocabularies',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiResponse<PaginatedData<VocabularySummary>>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              { type: 'Vocabularies', id: 'LIST' },
              ...result.items.map((vocabulary) => ({
                type: 'Vocabularies' as const,
                id: vocabulary.id,
              })),
            ]
          : [{ type: 'Vocabularies', id: 'LIST' }],
    }),
    getVocabularyById: builder.query<VocabularyDetail, string>({
      query: (id) => `/vocabularies/${id}`,
      transformResponse: (response: ApiResponse<VocabularyDetail>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Vocabularies', id }],
    }),
  }),
});

export const { useGetVocabulariesQuery, useGetVocabularyByIdQuery } = vocabulariesApi;
