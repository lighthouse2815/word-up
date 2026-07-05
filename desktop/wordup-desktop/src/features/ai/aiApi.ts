import type { ExplainWordRequest } from '../../types/requests';
import type { ApiResponse, ExplainWordResponse } from '../../types/responses';
import { baseApi } from '../../services/baseApi';

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    explainWord: builder.mutation<ExplainWordResponse, ExplainWordRequest>({
      query: (body) => ({
        url: '/ai/explain-word',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiResponse<ExplainWordResponse>) => response.data,
      invalidatesTags: ['AI'],
    }),
  }),
});

export const { useExplainWordMutation } = aiApi;
