import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import * as eventsService from './events.service.js';

export const createEvent = asyncHandler(async (req, res) => {
  const event = await eventsService.createEvent(
    req.user.id,
    req.validated.body,
    req.file
  );
  const response = new ApiResponse(201, 'Event created successfully', { event });
  return res.status(response.statusCode).json(response.toJSON());
});

export const listEvents = asyncHandler(async (req, res) => {
  const data = await eventsService.listEvents(req.validated.query);
  const response = new ApiResponse(200, 'Events retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const searchEvents = asyncHandler(async (req, res) => {
  const data = await eventsService.searchEvents(req.validated.query);
  const response = new ApiResponse(200, 'Events search completed', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const getEventById = asyncHandler(async (req, res) => {
  const event = await eventsService.getEventById(req.validated.params.id);
  const response = new ApiResponse(200, 'Event retrieved successfully', { event });
  return res.status(response.statusCode).json(response.toJSON());
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventsService.updateEvent(
    req.user.id,
    req.validated.params.id,
    req.validated.body,
    req.file
  );
  const response = new ApiResponse(200, 'Event updated successfully', { event });
  return res.status(response.statusCode).json(response.toJSON());
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventsService.deleteEvent(req.user.id, req.validated.params.id);
  const response = new ApiResponse(200, 'Event deleted successfully', null);
  return res.status(response.statusCode).json(response.toJSON());
});

export const addSeats = asyncHandler(async (req, res) => {
  const event = await eventsService.addEventSeats(
    req.user.id,
    req.validated.params.id,
    req.validated.body.seats
  );
  const response = new ApiResponse(200, 'Seats added successfully', { event });
  return res.status(response.statusCode).json(response.toJSON());
});
