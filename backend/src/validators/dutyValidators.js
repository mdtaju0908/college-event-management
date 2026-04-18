import { body } from 'express-validator';

export const assignDutyValidator = [
  body('eventId').isString().trim().notEmpty(),
  body('volunteerId').isString().trim().notEmpty(),
  body('title').isString().trim().notEmpty(),
  body('description').optional().isString(),
];

export const respondDutyValidator = [
  body('status').isIn(['ACCEPTED', 'REJECTED']),
];

