import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import authorize from '../../middlewares/authorize.js';
import validate from '../../middlewares/validate.js';
import * as usersController from './users.controller.js';
import {
  createAdminUserSchema,
  listUsersQuerySchema,
  updateProfileSchema,
  updateRoleSchema,
  updateStatusSchema,
  userIdParamSchema,
} from './users.validation.js';

export const userRouter = Router();

userRouter.use(authenticate);
userRouter.get('/me', usersController.getMe);
userRouter.put(
  '/me',
  validate({ body: updateProfileSchema }),
  usersController.updateMe
);

export const adminUserRouter = Router();

adminUserRouter.use(authenticate);

adminUserRouter.get(
  '/',
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate({ query: listUsersQuerySchema }),
  usersController.listUsers
);

adminUserRouter.get(
  '/:id',
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate({ params: userIdParamSchema }),
  usersController.getUserById
);

adminUserRouter.post(
  '/',
  authorize('SUPER_ADMIN'),
  validate({ body: createAdminUserSchema }),
  usersController.createUser
);

adminUserRouter.patch(
  '/:id/status',
  authorize('SUPER_ADMIN'),
  validate({ params: userIdParamSchema, body: updateStatusSchema }),
  usersController.updateUserStatus
);

adminUserRouter.patch(
  '/:id/role',
  authorize('SUPER_ADMIN'),
  validate({ params: userIdParamSchema, body: updateRoleSchema }),
  usersController.updateUserRole
);
