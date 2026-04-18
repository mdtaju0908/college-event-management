import express from 'express';
import {
    register,
    login,
    sendEmailOtp,
    verifyEmailOtp,
    getMe
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validationResult } from 'express-validator';
import {
    registerValidator,
    loginValidator,
    sendEmailOtpValidator,
    verifyEmailOtpValidator,
} from '../validators/authValidators.js';

const router = express.Router();

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
};

router.post('/register', registerValidator, handleValidationErrors, register);
router.post('/login', loginValidator, handleValidationErrors, login);

router.post('/send-email-otp', sendEmailOtpValidator, handleValidationErrors, sendEmailOtp);
router.post('/verify-email-otp', verifyEmailOtpValidator, handleValidationErrors, verifyEmailOtp);

router.get('/me', protect, getMe);

export default router;
