/**
 * Validation chains for `/api/learning/*` (docs/Math.md §5.2, §11).
 * Identity/classroom/course are NEVER taken from the body — they are
 * resolved from the ASC token inside the controller.
 */

import { body, param } from 'express-validator';

import { LEARNING_EVENT_TYPES } from '../models/LearningEvent.model.js';
import { mongoIdParam } from './course.validator.js';

const MAX_EVENTS_PER_BATCH = 100;
const MAX_PAYLOAD_BYTES = 4096;

const optionalMongoId = (field) =>
  body(field)
    .optional({ nullable: true })
    .isMongoId()
    .withMessage(`Invalid ${field} format.`);

const clientOccurredAtChain = () =>
  body('events.*.clientOccurredAt')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('clientOccurredAt must be an ISO-8601 timestamp.');

export const startSessionValidator = [
  body('clientSessionId')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 128 })
    .withMessage('clientSessionId must be at most 128 characters.'),
  optionalMongoId('lessonId'),
  body('clientVersion')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 64 })
    .withMessage('clientVersion must be at most 64 characters.'),
];

const eventItem = [
  body('events').isArray({ min: 1, max: MAX_EVENTS_PER_BATCH })
    .withMessage(`events must be an array of 1-${MAX_EVENTS_PER_BATCH} items.`),
  body('events.*.eventId')
    .isString().withMessage('Each event requires an eventId.')
    .bail().isLength({ min: 8, max: 128 })
    .withMessage('eventId must be 8-128 characters.'),
  body('events.*.eventType')
    .isIn(LEARNING_EVENT_TYPES)
    .withMessage('Unsupported eventType.'),
  body('events.*.schemaVersion').optional().isInt({ min: 1, max: 100 }).toInt(),
  body('events.*.clientSequence').optional({ nullable: true }).isInt({ min: 0 }).toInt(),
  clientOccurredAtChain(),
  body('events.*.lessonId').optional({ nullable: true }).isMongoId(),
  body('events.*.quizId').optional({ nullable: true }).isMongoId(),
  body('events.*.questionId').optional({ nullable: true }).isMongoId(),
  body('events.*.learningSessionId').optional({ nullable: true }).isMongoId(),
  body('events.*.payload')
    .optional()
    .isObject()
    .withMessage('payload must be an object.')
    .custom((payload) => {
      if (payload === undefined || payload === null) return true;
      const size = Buffer.byteLength(JSON.stringify(payload), 'utf8');
      if (size > MAX_PAYLOAD_BYTES) {
        throw new Error(`payload exceeds ${MAX_PAYLOAD_BYTES} bytes.`);
      }
      return true;
    }),
  body('events.*.provenance.source')
    .optional()
    .isIn(['web', 'youtube_player', 'quiz_engine', 'server']),
  body('events.*.provenance.clientVersion')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 64 }),
  body('events.*.dataQuality')
    .optional()
    .isIn(['complete', 'partial', 'estimated', 'unavailable']),
];

export const batchEventsValidator = eventItem;

export const heartbeatValidator = [
  mongoIdParam('id'),
  body('elapsedMs')
    .optional()
    .isInt({ min: 0, max: 10 * 60 * 1000 })
    .withMessage('elapsedMs must be 0-600000.'),
  body('visible').optional().isBoolean(),
  body('playing').optional().isBoolean(),
  body('inQuiz').optional().isBoolean(),
];

export const endSessionValidator = [
  mongoIdParam('id'),
  body('reason')
    .optional()
    .isIn(['explicit', 'timeout', 'page_close'])
    .withMessage('reason must be explicit, timeout, or page_close.'),
];

export default {
  startSessionValidator,
  batchEventsValidator,
  heartbeatValidator,
  endSessionValidator,
};
