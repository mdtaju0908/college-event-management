import { body } from 'express-validator';

export const registerValidator = [
  body('name').isString().trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['STUDENT', 'VOLUNTEER', 'ADMIN', 'OWNER']),
];

export const loginValidator = [
  body('email').isEmail(),
  body('password').exists(),
];

export const sendEmailOtpValidator = [
    body('name').isString().trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please include a valid email')
];

export const verifyEmailOtpValidator = [
    body('email').isEmail().withMessage('Please include a valid email'),
    body('otp').isString().isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
];
