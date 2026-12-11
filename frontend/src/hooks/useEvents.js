import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { eventApi } from '@/api/eventApi.js';

export function useEventsList(params = {}, enabled = true) {
  return useQuery({
    queryKey: ['events', 'list', params],
    queryFn: ({ signal }) => eventApi.list(params, signal),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useEventsSearch(params = {}, enabled = true) {
  return useQuery({
    queryKey: ['events', 'search', params],
    queryFn: ({ signal }) => eventApi.search(params, signal),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });
}

export function useEventDetails(id) {
  return useQuery({
    queryKey: ['events', 'detail', id],
    queryFn: ({ signal }) => eventApi.getById(id, signal),
    enabled: Boolean(id),
    staleTime: 15_000,
  });
}
