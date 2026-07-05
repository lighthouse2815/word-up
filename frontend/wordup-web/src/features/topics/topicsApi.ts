import type { CreateTopicRequest, UpdateTopicRequest } from '../../types/requests';
import type { ApiResponse, TopicSummary, TopicVocabularyList } from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const topicsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTopics: builder.query<TopicSummary[], void>({
      query: () => '/topics',
      transformResponse: (response: ApiResponse<TopicSummary[]>) => response.data,
      providesTags: (result) =>
        result
          ? [
              { type: 'Topics', id: 'LIST' },
              ...result.map((topic) => ({ type: 'Topics' as const, id: topic.id })),
            ]
          : [{ type: 'Topics', id: 'LIST' }],
    }),
    getTopicById: builder.query<TopicSummary, string>({
      query: (id) => `/topics/${id}`,
      transformResponse: (response: ApiResponse<TopicSummary>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Topics', id }],
    }),
    getTopicVocabularies: builder.query<
      TopicVocabularyList,
      { id: string; page?: number; limit?: number }
    >({
      query: ({ id, ...params }) => ({
        url: `/topics/${id}/vocabularies`,
        params,
      }),
      transformResponse: (response: ApiResponse<TopicVocabularyList>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Topics', id }, 'Vocabularies'],
    }),
    createTopic: builder.mutation<TopicSummary, CreateTopicRequest>({
      query: (body) => ({
        url: '/admin/topics',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<TopicSummary>) => response.data,
      invalidatesTags: [{ type: 'Topics', id: 'LIST' }],
    }),
    updateTopic: builder.mutation<TopicSummary, { id: string; body: UpdateTopicRequest }>({
      query: ({ id, body }) => ({
        url: `/admin/topics/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<TopicSummary>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Topics', id: 'LIST' },
        { type: 'Topics', id },
      ],
    }),
    deleteTopic: builder.mutation<TopicSummary, string>({
      query: (id) => ({
        url: `/admin/topics/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<TopicSummary>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Topics', id: 'LIST' },
        { type: 'Topics', id },
        'Vocabularies',
      ],
    }),
  }),
});

export const {
  useCreateTopicMutation,
  useDeleteTopicMutation,
  useGetTopicByIdQuery,
  useGetTopicVocabulariesQuery,
  useGetTopicsQuery,
  useUpdateTopicMutation,
} = topicsApi;
