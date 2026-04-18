import express from 'express';
import {
    createForm,
    getFormsByEvent,
    getFormById,
    submitResponse,
    getFormResponses,
    exportResponsesExcel,
    exportResponsesPdf
} from '../controllers/formController.js';
import { protect, authorize } from '../middleware/auth.js';
import { createFormValidator, submitResponseValidator } from '../validators/formValidators.js';
import { validationResult } from 'express-validator';

const router = express.Router();

// Public route: fetch form by id
router.get('/:formId', getFormById);

// Protected routes
router.post('/', protect, authorize('ADMIN', 'OWNER'), createFormValidator, (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    next();
}, createForm);
router.get('/event/:eventId', protect, getFormsByEvent);
router.post('/:formId/submit', protect, submitResponseValidator, (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    next();
}, submitResponse);
router.get('/:formId/responses', protect, authorize('ADMIN', 'OWNER'), getFormResponses);
router.get('/:formId/export/excel', protect, authorize('ADMIN', 'OWNER'), exportResponsesExcel);
router.get('/:formId/export/pdf', protect, authorize('ADMIN', 'OWNER'), exportResponsesPdf);

export default router;
