import {
  ApiEnvelope,
  CreateSalePayload,
  CreateSaleResult,
  SalesHistoryData,
  SalesPeriod,
} from '../../../types';
import { baseApi } from '../../api/baseApi';

export const saleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSalesHistory: builder.query<ApiEnvelope<SalesHistoryData>, SalesPeriod>({
      query: (period) => ({
        url: '/sales',
        params: { period },
      }),
      providesTags: (result, _err, period) => [
        { type: 'Sales', id: period },
        { type: 'Sales', id: 'LIST' },
        ...(result?.data?.sales || []).map((s) => ({
          type: 'Sales' as const,
          id: s._id,
        })),
      ],
    }),

    createSale: builder.mutation<ApiEnvelope<CreateSaleResult>, CreateSalePayload>({
      query: (body) => ({
        url: '/sales',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Gadgets', id: 'LIST' },
        { type: 'Sales', id: 'LIST' },
        { type: 'Sales', id: 'daily' },
        { type: 'Sales', id: 'weekly' },
        { type: 'Sales', id: 'monthly' },
        { type: 'Sales', id: 'yearly' },
      ],
    }),
  }),
});

export const { useGetSalesHistoryQuery, useCreateSaleMutation } = saleApi;
