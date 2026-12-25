import { ApiEnvelope, AuthResponse, User, UserRole } from '../../../types';
import { baseApi } from '../../api/baseApi';

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiEnvelope<AuthResponse>, LoginPayload>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Gadgets', 'Sales', 'Auth'],
    }),

    register: builder.mutation<ApiEnvelope<AuthResponse>, RegisterPayload>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Gadgets', 'Sales', 'Auth'],
    }),

    getMe: builder.query<ApiEnvelope<User>, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetMeQuery } = authApi;
