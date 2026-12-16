import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { signSchema } from '../validators/session.schemas.js';
import { sign, mine } from '../controllers/attendance.controller.js';

const router = Router();

const signLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { error: 'Trop de tentatives, patientez un instant' },
});

router.use(requireAuth, requireRole('STUDENT'));

router.post('/', signLimiter, validate(signSchema), sign);
router.get('/me', mine);

export default router;