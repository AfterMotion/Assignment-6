import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { AuthController } from './auth.controller';
import { loginValidationSchema, registerValidationSchema } from './auth.validation';

const router = Router();

router.post('/register', validateRequest(registerValidationSchema), AuthController.register);
router.post('/login', validateRequest(loginValidationSchema), AuthController.login);
router.get('/me', auth('user', 'manager'), AuthController.getMe);

export const AuthRoutes = router;
