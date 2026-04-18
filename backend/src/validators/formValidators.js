import { body } from 'express-validator';

export const createFormValidator = [
  body('eventId').isString().trim().notEmpty(),
  body('title').isString().trim().notEmpty(),
  body('questions').isArray(),
];

export const submitResponseValidator = [
  body('answers').isArray(),
];
