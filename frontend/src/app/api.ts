import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export type Zone = 'FROZEN' | 'CHILLED';
export interface Truck { id: string; code: string; tempZone: Zone; capacity: number; usedSlots: number; status: 'ACTIVE' | 'FAILED'; origin: string; destination: string }
export interface Booking { customer: string; tempZone: Zone; pallets: number; origin: string; destination: string }
export interface Incident { id: string; truckId: string; type: string; status: 'OPEN' | 'RESOLVED' }
export interface Plan { id: string; status: string; unplaced: string[]; moves: { allocationId: string; toTruckId: string; pallets: number }[] }
export interface Audit { id: number; action: string; actor: string; createdAt: string; details?: any }

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: `${import.meta.env.VITE_API_URL ?? ''}/api` }),
  tagTypes: ['Truck', 'Incident', 'Plan', 'Audit'] as const,
  refetchOnFocus: false,
  refetchOnReconnect: true,
  endpoints: (b) => ({
    trucks: b.query<Truck[], void>({
      query: () => 'trucks',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Truck' as const, id })), { type: 'Truck' as const, id: 'LIST' }]
          : [{ type: 'Truck' as const, id: 'LIST' }],
    }),
    restartTruck: b.mutation<Truck, string>({
      query: (id) => ({ url: `trucks/${id}/restart`, method: 'PATCH' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'Truck', id },
        { type: 'Truck', id: 'LIST' },
        { type: 'Audit', id: 'LIST' },
      ],
    }),
    incidents: b.query<Incident[], void>({
      query: () => 'incidents',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Incident' as const, id })), { type: 'Incident' as const, id: 'LIST' }]
          : [{ type: 'Incident' as const, id: 'LIST' }],
    }),
    plans: b.query<Plan[], string>({
      query: (incidentId) => `incidents/${incidentId}/plans`,
      providesTags: (_result, _e, incidentId) => [{ type: 'Plan', id: incidentId }],
    }),
    audit: b.query<Audit[], void>({
      query: () => 'audit',
      providesTags: [{ type: 'Audit', id: 'LIST' }],
    }),
    book: b.mutation<any, { key: string; body: Booking }>({
      query: ({ key, body }) => ({ url: 'bookings', method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: [
        { type: 'Truck', id: 'LIST' },
        { type: 'Audit', id: 'LIST' },
      ],
    }),
    alert: b.mutation<any, { eventId: string; truckCode: string; type: string }>({
      query: (body) => ({ url: 'telemetry/alerts', method: 'POST', body }),
      invalidatesTags: [
        { type: 'Truck', id: 'LIST' },
        { type: 'Incident', id: 'LIST' },
        { type: 'Audit', id: 'LIST' },
      ],
    }),
    propose: b.mutation<any, string>({
      query: (incidentId) => ({ url: `incidents/${incidentId}/plans`, method: 'POST' }),
      invalidatesTags: (_r, _e, incidentId) => [
        { type: 'Plan', id: incidentId },
        { type: 'Audit', id: 'LIST' },
      ],
    }),
    decide: b.mutation<any, { id: string; incidentId: string; action: 'approve' | 'reject'; dispatcher: string }>({
      query: ({ id, action, dispatcher }) => ({ url: `plans/${id}/${action}`, method: 'POST', body: { dispatcher } }),
      invalidatesTags: (_r, _e, { incidentId, action }) =>
        action === 'approve'
          ? [
              { type: 'Plan', id: incidentId },
              { type: 'Incident', id: 'LIST' },
              { type: 'Truck', id: 'LIST' },
              { type: 'Audit', id: 'LIST' },
            ]
          : [
              { type: 'Plan', id: incidentId },
              { type: 'Audit', id: 'LIST' },
            ],
    }),
  }),
});
