import ApiError from '../utils/ApiError.js';

/**
 * Restricts route access to users whose verified database role is in allowedRoles.
 * @param {...string} allowedRoles
 */
export default function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to perform this action'));
      return;
    }

    next();
  };
}
