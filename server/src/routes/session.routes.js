import { Router } from 'express';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createSessionSchema } from '../validators/session.schemas.js';
import {
  create,
  list,
  detail,
  qr,
  exportCsv,
} from '../controllers/session.controller.js';

const router = Router();

router.use(requireAuth, requireRole('ORGANIZER'));

router.post('/', validate(createSessionSchema), create);
router.get('/', list);
router.get('/:id', detail);
router.get('/:id/qr', qr);
router.get('/:id/export', exportCsv);

export default router;