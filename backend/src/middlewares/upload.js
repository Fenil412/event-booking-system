import multer from 'multer';
import ApiError from '../utils/ApiError.js';
import { sanitizeValue } from './sanitize.js';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      callback(
        new ApiError(422, 'Only JPEG, PNG, WebP, and AVIF images are supported')
      );
      return;
    }
    callback(null, true);
  },
});

const singleEventImage = upload.single('image');

export function optionalEventImageUpload(req, res, next) {
  if (!req.is('multipart/form-data')) {
    next();
    return;
  }

  singleEventImage(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          next(new ApiError(413, 'Uploaded image must not exceed 5 MB'));
          return;
        }
        next(new ApiError(400, err.message || 'Invalid image upload request'));
        return;
      }
      next(err);
      return;
    }

    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeValue(req.body);
    }

    next();
  });
}

export default optionalEventImageUpload;
