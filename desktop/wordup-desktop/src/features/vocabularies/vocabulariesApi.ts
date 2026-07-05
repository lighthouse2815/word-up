import type {
  CreateVocabularyRequest,
  UpdateVocabularyRequest,
  VocabularyListQueryParams,
} from '../../types/requests';
import type { ApiResponse, PaginatedData, VocabularyDetail, VocabularySummary } from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const vocabulariesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVocabularies: builder.query<PaginatedData<VocabularySummary>, VocabularyListQueryParams | void>({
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
    createVocabulary: builder.mutation<VocabularyDetail, CreateVocabularyRequest>({
      query: (body) => ({
        url: '/admin/vocabularies',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<VocabularyDetail>) => response.data,
      invalidatesTags: [{ type: 'Vocabularies', id: 'LIST' }],
    }),
    updateVocabulary: builder.mutation<
      VocabularyDetail,
      { id: string; body: UpdateVocabularyRequest }
    >({
      query: ({ id, body }) => ({
        url: `/admin/vocabularies/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<VocabularyDetail>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Vocabularies', id: 'LIST' },
        { type: 'Vocabularies', id },
      ],
    }),
    deleteVocabulary: builder.mutation<VocabularyDetail, string>({
      query: (id) => ({
        url: `/admin/vocabularies/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<VocabularyDetail>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Vocabularies', id: 'LIST' },
        { type: 'Vocabularies', id },
      ],
    }),
  }),
});

export const {
  useCreateVocabularyMutation,
  useDeleteVocabularyMutation,
  useGetVocabulariesQuery,
  useGetVocabularyByIdQuery,
  useUpdateVocabularyMutation,
} = vocabulariesApi;
