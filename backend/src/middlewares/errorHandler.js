import { ZodError } from 'zod';
import env from '../config/env.js';
import logger from '../config/logger.js';
import ApiError from '../utils/ApiError.js';

function normalizeError(err) {
  if (err instanceof ApiError) {
    return err;
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return new ApiError(422, 'Validation failed', errors);
  }

  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return new ApiError(400, 'Malformed JSON request body');
  }

  if (err?.type === 'entity.too.large') {
    return new ApiError(413, 'Request payload exceeds allowed size limit');
  }

  if (err?.message === 'Origin not allowed by CORS') {
    return new ApiError(403, 'Origin not allowed by CORS');
  }

  if (err?.code === 'P2002') {
    return new ApiError(409, 'Resource already exists');
  }

  if (err?.code === 'P2025') {
    return new ApiError(404, 'Requested resource not found');
  }

  if (err?.code === 'P2003') {
    return new ApiError(409, 'Operation violates resource reference constraints');
  }

  if (err?.code === 'P2023') {
    return new ApiError(400, 'Invalid resource identifier');
  }

  if (err?.name === 'PrismaClientValidationError') {
    return new ApiError(400, 'Invalid request parameters');
  }

  if (err?.code === 'P1000' || err?.code === 'P1001' || err?.code === 'P1002') {
    return new ApiError(503, 'Service temporarily unavailable', [], false);
  }

  return new ApiError(500, 'Internal server error', [], false);
}

// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, _next) {
  const apiError = normalizeError(err);

  if (apiError.statusCode >= 500 || !apiError.isOperational) {
    logger.error(
      {
        err,
        method: req.method,
        path: req.originalUrl,
        statusCode: apiError.statusCode,
      },
      'Unhandled server error'
    );
  } else {
    logger.warn(
      {
        method: req.method,
        path: req.originalUrl,
        statusCode: apiError.statusCode,
        message: apiError.message,
      },
      'Operational request error'
    );
  }

  const payload = {
    success: false,
    message:
      !env.isDevelopment && apiError.statusCode >= 500
        ? 'Internal server error'
        : apiError.message,
    errors: apiError.errors ?? [],
  };

  if (env.isDevelopment && err?.stack && apiError.statusCode >= 500) {
    payload.stack = err.stack;
  }

  return res.status(apiError.statusCode).json(payload);
}
