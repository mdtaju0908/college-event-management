import express from 'express';
import {
    createEvent,
    getEvents,
    getEvent,
    updateEvent,
    deleteEvent,
    joinEvent
} from '../controllers/eventController.js';
import { protect, authorize } from '../middleware/auth.js';
import { createEventValidator } from '../validators/eventValidators.js';
import { validationResult } from 'express-validator';

const router = express.Router();

router.get('/', getEvents);
router.get('/:id', getEvent);

// Protected routes
router.use(protect);

router.post('/', authorize('ADMIN', 'OWNER'), createEventValidator, (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    next();
}, createEvent);
router.put('/:id', authorize('ADMIN', 'OWNER'), updateEvent);
router.delete('/:id', authorize('ADMIN', 'OWNER'), deleteEvent);
router.post('/:id/join', authorize('STUDENT'), joinEvent);

export default router;
