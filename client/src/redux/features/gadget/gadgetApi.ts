import {
  ApiEnvelope,
  Gadget,
  GadgetFilters,
  GadgetPayload,
} from '../../../types';
import { baseApi } from '../../api/baseApi';

function buildFilterParams(filters?: GadgetFilters): Record<string, string> {
  if (!filters) return {};
  const params: Record<string, string> = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      if (value.length > 0) {
        params[key] = value.join(',');
      }
    } else if (value !== undefined && value !== null && String(value).trim() !== '') {
      params[key] = String(value).trim();
    }
  });

  return params;
}

export const gadgetApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGadgets: builder.query<ApiEnvelope<Gadget[]>, GadgetFilters | void>({
      query: (filters) => ({
        url: '/gadgets',
        params: buildFilterParams(filters || undefined),
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((g) => ({ type: 'Gadget' as const, id: g._id })),
              { type: 'Gadgets' as const, id: 'LIST' },
            ]
          : [{ type: 'Gadgets' as const, id: 'LIST' }],
    }),

    getGadgetById: builder.query<ApiEnvelope<Gadget>, string>({
      query: (id) => `/gadgets/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Gadget', id }],
    }),

    createGadget: builder.mutation<ApiEnvelope<Gadget>, GadgetPayload>({
      query: (body) => ({
        url: '/gadgets',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Gadgets', id: 'LIST' }],
    }),

    updateGadget: builder.mutation<
      ApiEnvelope<Gadget>,
      { id: string; body: Partial<GadgetPayload> }
    >({
      query: ({ id, body }) => ({
        url: `/gadgets/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Gadget', id },
        { type: 'Gadgets', id: 'LIST' },
      ],
    }),

    deleteGadget: builder.mutation<ApiEnvelope<Gadget>, string>({
      query: (id) => ({
        url: `/gadgets/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Gadget', id },
        { type: 'Gadgets', id: 'LIST' },
      ],
    }),

    bulkDeleteGadgets: builder.mutation<
      ApiEnvelope<{ deletedCount: number }>,
      string[]
    >({
      query: (ids) => ({
        url: '/gadgets/bulk-delete',
        method: 'POST',
        body: { ids },
      }),
      invalidatesTags: [{ type: 'Gadgets', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetGadgetsQuery,
  useGetGadgetByIdQuery,
  useCreateGadgetMutation,
  useUpdateGadgetMutation,
  useDeleteGadgetMutation,
  useBulkDeleteGadgetsMutation,
} = gadgetApi;
