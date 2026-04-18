import { body } from 'express-validator';

export const createEventValidator = [
  body('title').isString().trim().notEmpty(),
  body('description').isString().trim().notEmpty(),
  body('date').isISO8601(),
  body('venue').optional().isString(),
];
