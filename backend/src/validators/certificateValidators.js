import { body } from 'express-validator';

export const upsertTemplateValidator = [
  body('eventId').isString().trim().notEmpty(),
  body('roleType').isIn(['STUDENT', 'VOLUNTEER']),
  body('title').optional().isString(),
  body('description').optional().isString(),
  body('fontFamily').optional().isString(),
  body('fontSize').optional().isNumeric(),
  body('issueDate').optional().isISO8601(),
];

export const issueCertificatesValidator = [
  body('userIds').isArray({ min: 1 }),
  body('roleType').isIn(['STUDENT', 'VOLUNTEER']),
];

