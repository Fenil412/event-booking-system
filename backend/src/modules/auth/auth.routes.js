import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import csrfProtection from '../../middlewares/csrf.js';
import { authRateLimiter } from '../../middlewares/rateLimiter.js';
import validate from '../../middlewares/validate.js';
import * as authController from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.validation.js';

const router = Router();

router.get('/csrf-token', authController.getCsrfToken);

router.post(
  '/register',
  authRateLimiter,
  validate({ body: registerSchema }),
  authController.register
);

router.post(
  '/login',
  authRateLimiter,
  validate({ body: loginSchema }),
  authController.login
);

router.post('/refresh', csrfProtection, authController.refresh);
router.post('/logout', csrfProtection, authController.logout);
router.get('/me', authenticate, authController.me);

export default router;
