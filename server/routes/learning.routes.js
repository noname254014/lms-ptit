/**
 * `/api/learning` route group (docs/Math.md §11).
 *
 * EVERY route requires a valid ASC token (`ascAuth`) — learning
 * telemetry is only ever written for activated classroom identities.
 * There is no user-JWT path here in Phase 3.
 */

import { Router } from 'express';

import {
  batchEvents,
  endSession,
  getAscLesson,
  getLearningContext,
  heartbeat,
  startSession,
} from '../controllers/learning.controller.js';
import {
  finishQuizSession,
  getCurrentQuestion,
  getQuizSessionSummary,
  startQuizSession,
  submitAnswer,
} from '../controllers/quizSession.controller.js';
import { ascAuth } from '../middleware/asc.middleware.js';
import { learningEventLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  batchEventsValidator,
  endSessionValidator,
  heartbeatValidator,
  startSessionValidator,
} from '../validators/learning.validator.js';
import {
  quizSessionActionValidator,
  startQuizSessionValidator,
  submitAnswerValidator,
} from '../validators/quizSession.validator.js';

const router = Router();

router.use(ascAuth);

router.post('/sessions', validate(startSessionValidator), startSession);

router.post(
  '/events/batch',
  learningEventLimiter,
  validate(batchEventsValidator),
  batchEvents,
);

router.post(
  '/sessions/:id/heartbeat',
  learningEventLimiter,
  validate(heartbeatValidator),
  heartbeat,
);

router.post('/sessions/:id/end', validate(endSessionValidator), endSession);

router.get('/context', getLearningContext);
router.get('/lessons/:lessonId', getAscLesson);

// Sequential quiz (docs/Math.md §7) — ASC identities only.
router.post(
  '/quizzes/:quizId/sessions',
  validate(startQuizSessionValidator),
  startQuizSession,
);
router.get(
  '/quiz-sessions/:sessionId/current',
  validate(quizSessionActionValidator),
  getCurrentQuestion,
);
router.post(
  '/quiz-sessions/:sessionId/answer',
  learningEventLimiter,
  validate(submitAnswerValidator),
  submitAnswer,
);
router.post(
  '/quiz-sessions/:sessionId/finish',
  validate(quizSessionActionValidator),
  finishQuizSession,
);
router.get(
  '/quiz-sessions/:sessionId/summary',
  validate(quizSessionActionValidator),
  getQuizSessionSummary,
);

export default router;
