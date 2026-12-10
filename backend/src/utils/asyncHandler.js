/**
 * Wraps an async Express route handler and forwards rejections to next(err).
 * @param {Function} fn
 * @returns {Function}
 */
export default function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
