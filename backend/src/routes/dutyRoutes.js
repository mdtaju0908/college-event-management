import express from 'express';
import { assignDuty, getMyDuties, respondDuty } from '../controllers/dutyController.js';
import { protect, authorize } from '../middleware/auth.js';
import { assignDutyValidator, respondDutyValidator } from '../validators/dutyValidators.js';
import { validationResult } from 'express-validator';

const router = express.Router();

router.use(protect);

router.post('/', authorize('ADMIN', 'OWNER'), assignDutyValidator, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
}, assignDuty);

router.get('/my', authorize('VOLUNTEER'), getMyDuties);

router.post('/:id/respond', authorize('VOLUNTEER'), respondDutyValidator, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
}, respondDuty);

export default router;

