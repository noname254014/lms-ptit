/**
 * `/api/classrooms` route group (docs/Math.md §11).
 *
 * Two middleware stacks:
 *   TEACHER — protect + instructorOrAdmin + per-classroom ownership
 *             checks inside the controller (404 for non-owners).
 *   ASC     — ascAuth (short-lived classroom-identity JWT) for
 *             challenge/verify; `activate` is intentionally public.
 *
 * Mount order inside this file: `/mine` is declared BEFORE `/:id`
 * so the static segment wins.
 */

import { Router } from 'express';

import {
  activateIdentity,
  createClassroom,
  getClassroom,
  importRoster,
  issueChallenge,
  issueCredentials,
  listMyClassrooms,
  revokeIdentity,
  updateClassroom,
  verifyChallenge,
} from '../controllers/classroom.controller.js';
import {
  getAnalyticsOverview,
  getLearnerReport,
  getConceptReport,
} from '../controllers/analytics.controller.js';
import { ascAuth } from '../middleware/asc.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { instructorOrAdmin } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  activateValidator,
  challengeValidator,
  classroomIdParamValidator,
  createClassroomValidator,
  identityParamValidator,
  issueCredentialValidator,
  listClassroomsValidator,
  revokeIdentityValidator,
  rosterImportValidator,
  updateClassroomValidator,
  verifyChallengeValidator,
} from '../validators/classroom.validator.js';

const router = Router();

// Public activation — consumes a one-time credential. Rate limiting is
// handled by the global apiLimiter; brute force is additionally bounded
// by 256-bit secrets + atomic single-use consume.
router.post('/activate', validate(activateValidator), activateIdentity);

// ASC session renewal — verified by ascAuth (ASC JWT), declared BEFORE
// the user-auth gate so learner tokens are not rejected by `protect`.
router.post('/identity/challenge', ascAuth, validate(challengeValidator), issueChallenge);
router.post('/identity/verify', ascAuth, validate(verifyChallengeValidator), verifyChallenge);

// -----------------------------------------------------------------
// TEACHER routes
// -----------------------------------------------------------------

router.use(protect, instructorOrAdmin);

router.get('/mine', validate(listClassroomsValidator), listMyClassrooms);

router.post('/', validate(createClassroomValidator), createClassroom);

router
  .route('/:id')
  .get(validate(classroomIdParamValidator), getClassroom)
  .patch(validate(updateClassroomValidator), updateClassroom);

router.post(
  '/:id/roster/import',
  validate(rosterImportValidator),
  importRoster,
);

router.post(
  '/:id/credentials/issue',
  validate(issueCredentialValidator),
  issueCredentials,
);

router.post(
  '/:id/identities/:identityId/revoke',
  validate(revokeIdentityValidator),
  revokeIdentity,
);

// Teacher analytics (docs/Math.md §8, §11) — owner/admin only via
// findOwnedClassroomOr404 inside each handler.
router.get('/:id/analytics/overview', getAnalyticsOverview);
router.get('/:id/analytics/learners/:identityId', getLearnerReport);
router.get('/:id/analytics/concepts', getConceptReport);

export default router;
