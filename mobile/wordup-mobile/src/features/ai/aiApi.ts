import type { ExplainWordRequest } from '../../types/requests';
import type { ApiResponse, ExplainWordResponse } from '../../types/responses';
import { baseApi } from '../../services/baseApi';

function normalizeExplainWordResponse(
  payload: Partial<ExplainWordResponse> | null | undefined,
): ExplainWordResponse {
  const word = payload?.word?.trim() ?? '';
  const explanationVi = payload?.explanationVi?.trim() ?? '';
  const tip = payload?.tip?.trim() ?? '';
  const examples = Array.isArray(payload?.examples)
    ? payload.examples
        .map((example) => ({
          english: example?.english?.trim() ?? '',
          vietnamese: example?.vietnamese?.trim() ?? '',
        }))
        .filter((example) => example.english || example.vietnamese)
    : [];

  return {
    word,
    explanationVi,
    examples,
    tip,
  };
}

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    explainWord: builder.mutation<ExplainWordResponse, ExplainWordRequest>({
      query: (body) => ({
        url: '/ai/explain-word',
        method: 'POST',
        body,
      }),
      transformResponse: (
        response: ApiResponse<Partial<ExplainWordResponse> | null>,
      ) => normalizeExplainWordResponse(response.data),
      invalidatesTags: ['AI'],
    }),
  }),
});

export const { useExplainWordMutation } = aiApi;
