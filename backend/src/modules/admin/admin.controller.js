import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import * as adminService from './admin.service.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const data = await adminService.getDashboardStats();
  const response = new ApiResponse(200, 'Dashboard statistics retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const getDashboardRevenue = asyncHandler(async (req, res) => {
  const data = await adminService.getEventWiseRevenue(req.validated.query);
  const response = new ApiResponse(200, 'Event-wise revenue retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const getDashboardEvents = asyncHandler(async (req, res) => {
  const data = await adminService.getDashboardEvents(req.validated.query);
  const response = new ApiResponse(200, 'Dashboard events retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const data = await adminService.getAuditLogs(req.validated.query);
  const response = new ApiResponse(200, 'Audit logs retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});
