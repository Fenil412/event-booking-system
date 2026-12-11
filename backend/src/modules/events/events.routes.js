import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import authorize from '../../middlewares/authorize.js';
import optionalEventImageUpload from '../../middlewares/upload.js';
import validate from '../../middlewares/validate.js';
import * as eventsController from './events.controller.js';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from './events.validation.js';

const router = Router();

router.get(
  '/',
  validate({ query: listEventsQuerySchema }),
  eventsController.listEvents
);

router.get(
  '/search',
  validate({ query: searchEventsQuerySchema }),
  eventsController.searchEvents
);

router.get(
  '/:id',
  validate({ params: eventIdParamSchema }),
  eventsController.getEventById
);

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  optionalEventImageUpload,
  validate({ body: createEventSchema }),
  eventsController.createEvent
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  optionalEventImageUpload,
  validate({ params: eventIdParamSchema, body: updateEventSchema }),
  eventsController.updateEvent
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate({ params: eventIdParamSchema }),
  eventsController.deleteEvent
);

router.post(
  '/:id/add-seats',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate({ params: eventIdParamSchema, body: addSeatsSchema }),
  eventsController.addSeats
);

export default router;
