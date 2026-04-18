import express from 'express';
import {
    upsertTemplate,
    getTemplate,
    issueCertificates,
    getMyCertificates,
    verifyCertificate,
    downloadCertificate
} from '../controllers/certificateController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upsertTemplateValidator, issueCertificatesValidator } from '../validators/certificateValidators.js';
import { validationResult } from 'express-validator';

const router = express.Router();

router.get('/verify/:referenceNumber', verifyCertificate);

// Protected routes
router.use(protect);

router.get('/my', getMyCertificates);
router.get('/download/:id', downloadCertificate);
router.post('/templates', authorize('ADMIN', 'OWNER'), upsertTemplateValidator, (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    next();
}, upsertTemplate);

router.get('/templates/:eventId/:roleType', getTemplate);
router.post('/issue/:eventId', authorize('ADMIN', 'OWNER'), issueCertificatesValidator, (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    next();
}, issueCertificates);

export default router;
