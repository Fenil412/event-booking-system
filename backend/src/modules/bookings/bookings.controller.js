import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import * as bookingsService from './bookings.service.js';

export const bookEvent = asyncHandler(async (req, res) => {
  const booking = await bookingsService.bookTickets(
    req.user.id,
    req.validated.params.id,
    req.validated.body.tickets
  );
  const response = new ApiResponse(201, 'Tickets booked successfully', { booking });
  return res.status(response.statusCode).json(response.toJSON());
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const data = await bookingsService.getMyBookings(req.user.id, req.validated.query);
  const response = new ApiResponse(200, 'Bookings retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const getAllBookings = asyncHandler(async (req, res) => {
  const data = await bookingsService.getAllBookings(req.validated.query);
  const response = new ApiResponse(200, 'All bookings retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await bookingsService.getBookingById(
    req.user,
    req.validated.params.id
  );
  const response = new ApiResponse(200, 'Booking retrieved successfully', { booking });
  return res.status(response.statusCode).json(response.toJSON());
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingsService.cancelBooking(
    req.user.id,
    req.validated.params.id
  );
  const response = new ApiResponse(200, 'Booking cancelled successfully', { booking });
  return res.status(response.statusCode).json(response.toJSON());
});
