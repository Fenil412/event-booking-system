import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookingApi } from '@/api/bookingApi.js';

export function useMyBookings(params = {}) {
  return useQuery({
    queryKey: ['bookings', 'me', params],
    queryFn: ({ signal }) => bookingApi.getMyBookings(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}

export function useBookingDetails(id) {
  return useQuery({
    queryKey: ['bookings', 'detail', id],
    queryFn: ({ signal }) => bookingApi.getById(id, signal),
    enabled: Boolean(id),
  });
}

export function useBookTickets() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, tickets }) => bookingApi.book(eventId, tickets),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['events', 'detail', variables.eventId] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId) => bookingApi.cancel(bookingId),
    onSuccess: (_data, bookingId) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['bookings', 'detail', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}
