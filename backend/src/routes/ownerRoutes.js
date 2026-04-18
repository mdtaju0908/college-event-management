import express from 'express';
import {
    getAdmins,
    updateAdminStatus,
    deleteAdmin,
    getStats
} from '../controllers/ownerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected and restricted to OWNER only
router.use(protect);
router.use(authorize('OWNER'));

router.get('/admins', getAdmins);
router.patch('/admin/:id/status', updateAdminStatus);
router.delete('/admin/:id', deleteAdmin);
router.get('/stats', getStats);

export default router;
