import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import authorize from '../../middlewares/authorize.js';
import validate from '../../middlewares/validate.js';
import * as bookingsController from './bookings.controller.js';
import {
  bookEventSchema,
  bookingIdParamSchema,
  eventIdParamSchema,
  listBookingsQuerySchema,
} from './bookings.validation.js';

export const eventBookingRouter = Router();

eventBookingRouter.post(
  '/:id/book',
  authenticate,
  validate({ params: eventIdParamSchema, body: bookEventSchema }),
  bookingsController.bookEvent
);

export const bookingRouter = Router();

bookingRouter.use(authenticate);

bookingRouter.get(
  '/me',
  validate({ query: listBookingsQuerySchema }),
  bookingsController.getMyBookings
);

bookingRouter.get(
  '/:id',
  validate({ params: bookingIdParamSchema }),
  bookingsController.getBookingById
);

bookingRouter.post(
  '/:id/cancel',
  validate({ params: bookingIdParamSchema }),
  bookingsController.cancelBooking
);

export const adminBookingRouter = Router();

adminBookingRouter.get(
  '/',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate({ query: listBookingsQuerySchema }),
  bookingsController.getAllBookings
);
