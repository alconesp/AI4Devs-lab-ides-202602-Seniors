import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validateRequest } from '../middleware/validation';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import * as authService from '../services/authService';
import { loginSchema } from '../types/auth';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many login attempts. Please try again later.'
      }
    });
  }
});

router.post('/login', loginLimiter, validateRequest(loginSchema), async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;
    const result = await authService.login(email.trim(), password, rememberMe);
    // Do not log credentials or token
    console.log(`[auth] login success for user: ${result.user.id}`);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticateToken, async (req: AuthRequest, res, next) => {
  try {
    const user = await authService.getUserById(req.user!.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

export default router;
