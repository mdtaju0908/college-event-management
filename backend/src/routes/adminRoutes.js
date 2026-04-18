import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
    getAdminStats,
    getAdminEvents,
    getEventParticipants,
    assignDuty,
    getEventDuties,
    updateDutyStatus
} from '../controllers/adminController.js';

const router = express.Router();

// All routes are protected and for ADMIN only
router.use(protect);
router.use(authorize('ADMIN'));

router.get('/stats', getAdminStats);
router.get('/events', getAdminEvents);
router.get('/events/:eventId/participants', getEventParticipants);
router.get('/events/:eventId/duties', getEventDuties);
router.post('/duties', assignDuty);
router.patch('/duties/:id/status', updateDutyStatus);

export default router;
