import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import authorize from '../../middlewares/authorize.js';
import validate from '../../middlewares/validate.js';
import * as adminController from './admin.controller.js';
import {
  auditLogsQuerySchema,
  dashboardEventsQuerySchema,
  dashboardRevenueQuerySchema,
} from './admin.validation.js';

const router = Router();

router.use(authenticate);

router.get(
  '/dashboard/stats',
  authorize('ADMIN', 'SUPER_ADMIN'),
  adminController.getDashboardStats
);

router.get(
  '/dashboard/revenue',
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate({ query: dashboardRevenueQuerySchema }),
  adminController.getDashboardRevenue
);

router.get(
  '/dashboard/events',
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate({ query: dashboardEventsQuerySchema }),
  adminController.getDashboardEvents
);

router.get(
  '/audit-logs',
  authorize('SUPER_ADMIN'),
  validate({ query: auditLogsQuerySchema }),
  adminController.getAuditLogs
);

export default router;
