import { ZodError } from 'zod';
import ApiError from '../utils/ApiError.js';

/**
 * Validates req.body, req.query, and req.params against provided Zod schemas.
 * Stores sanitized parsed values in req.validated.
 * @param {{ body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny }} schemas
 */
export default function validate(schemas) {
  return (req, _res, next) => {
    try {
      const validated = {};

      if (schemas.params) {
        validated.params = schemas.params.parse(req.params);
      }

      if (schemas.query) {
        validated.query = schemas.query.parse(req.query);
      }

      if (schemas.body) {
        validated.body = schemas.body.parse(req.body ?? {});
        req.body = validated.body;
      }

      req.validated = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.join('.') || 'request',
          message: issue.message,
        }));
        next(new ApiError(422, 'Validation failed', errors));
        return;
      }
      next(error);
    }
  };
}
