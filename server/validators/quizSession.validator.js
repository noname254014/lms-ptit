/**
 * Validation chains for sequential quiz endpoints (docs/Math.md §7, §11).
 * Identity/classroom are resolved from the ASC token — never trusted
 * from the body.
 */

import { body, param } from 'express-validator';

const mongoIdParam = (name) =>
  param(name).isMongoId().withMessage(`Invalid ${name} format.`);

export const quizIdParamValidator = [mongoIdParam('quizId')];
export const quizSessionIdParamValidator = [mongoIdParam('sessionId')];

export const startQuizSessionValidator = [
  mongoIdParam('quizId'),
  body('maxQuestions')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('maxQuestions must be an integer between 1 and 50.')
    .toInt(),
];

export const submitAnswerValidator = [
  mongoIdParam('sessionId'),
  body('questionId').isMongoId().withMessage('questionId must be a valid id.'),
  body('selectedIndex')
    .isInt({ min: 0 })
    .withMessage('selectedIndex must be a non-negative integer.')
    .toInt(),
  body('idempotencyKey')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 128 })
    .withMessage('idempotencyKey must be at most 128 characters.'),
  body('responseTimeMs')
    .optional({ nullable: true })
    .isInt({ min: 0, max: 7_200_000 })
    .withMessage('responseTimeMs must be 0-7200000.')
    .toInt(),
  body('activeVisibleMs')
    .optional({ nullable: true })
    .isInt({ min: 0, max: 7_200_000 })
    .withMessage('activeVisibleMs must be 0-7200000.')
    .toInt(),
  body('revisionCount')
    .optional({ nullable: true })
    .isInt({ min: 0, max: 1000 })
    .withMessage('revisionCount must be 0-1000.')
    .toInt(),
];

export const quizSessionActionValidator = [mongoIdParam('sessionId')];

export default {
  quizIdParamValidator,
  quizSessionIdParamValidator,
  startQuizSessionValidator,
  submitAnswerValidator,
  quizSessionActionValidator,
};
