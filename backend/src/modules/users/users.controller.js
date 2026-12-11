import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import * as usersService from './users.service.js';

export const getMe = asyncHandler(async (req, res) => {
  const user = await usersService.getMyProfile(req.user.id);
  const response = new ApiResponse(200, 'Profile retrieved successfully', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await usersService.updateMyProfile(req.user.id, req.validated.body);
  const response = new ApiResponse(200, 'Profile updated successfully', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const listUsers = asyncHandler(async (req, res) => {
  const data = await usersService.listUsers(req.validated.query);
  const response = new ApiResponse(200, 'Users retrieved successfully', data);
  return res.status(response.statusCode).json(response.toJSON());
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(req.validated.params.id);
  const response = new ApiResponse(200, 'User retrieved successfully', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await usersService.createManagedUser(req.user.id, req.validated.body);
  const response = new ApiResponse(201, 'User account created successfully', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await usersService.updateUserStatus(
    req.user.id,
    req.validated.params.id,
    req.validated.body.isActive
  );
  const response = new ApiResponse(200, 'User status updated successfully', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await usersService.updateUserRole(
    req.user.id,
    req.validated.params.id,
    req.validated.body.role
  );
  const response = new ApiResponse(200, 'User role updated successfully', { user });
  return res.status(response.statusCode).json(response.toJSON());
});
