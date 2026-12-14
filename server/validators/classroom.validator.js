/**
 * Validation chains for `/api/classrooms*` (docs/Math.md §11).
 */

import { body, query } from 'express-validator';

import { CLASSROOM_STATUS_VALUES } from '../models/Classroom.model.js';
import { mongoIdParam } from './course.validator.js';

const mongoIdBody = (name) =>
  body(name).isMongoId().withMessage(`Invalid ${name} format.`);

const ROSTER_MAX_ROWS = 500;
const JWK_FIELDS = ['kty', 'crv', 'x', 'y'];

const titleChain = ({ optional = false } = {}) => {
  const chain = body('title');
  if (optional) chain.optional();
  return chain
    .isString()
    .withMessage('Title must be a string.')
    .bail()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters.');
};

const descriptionChain = ({ optional = false } = {}) => {
  const chain = body('description');
  if (optional) chain.optional({ nullable: true });
  return chain
    .isString()
    .withMessage('Description must be a string.')
    .bail()
    .isLength({ max: 2000 })
    .withMessage('Description must be at most 2000 characters.');
};

const dateChain = (field) =>
  body(field)
    .optional({ nullable: true })
    .isISO8601()
    .withMessage(`${field} must be an ISO-8601 date.`)
    .bail()
    .toDate();

export const createClassroomValidator = [
  mongoIdBody('courseId'),
  titleChain(),
  descriptionChain(),
  body('status').optional().isIn(CLASSROOM_STATUS_VALUES),
  dateChain('startDate'),
  dateChain('endDate'),
];

export const updateClassroomValidator = [
  mongoIdParam('id'),
  titleChain({ optional: true }),
  descriptionChain({ optional: true }),
  body('status').optional().isIn(CLASSROOM_STATUS_VALUES),
  dateChain('startDate'),
  dateChain('endDate'),
];

export const classroomIdParamValidator = [mongoIdParam('id')];

export const identityParamValidator = [
  mongoIdParam('id'),
  mongoIdParam('identityId'),
];

export const listClassroomsValidator = [
  query('status').optional().isIn(CLASSROOM_STATUS_VALUES),
  query('q').optional().isString().isLength({ max: 120 }),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const rosterImportValidator = [
  mongoIdParam('id'),
  body('rows')
    .isArray({ min: 1, max: ROSTER_MAX_ROWS })
    .withMessage(`rows must be an array of 1-${ROSTER_MAX_ROWS} entries.`),
  body('rows.*.label')
    .isString()
    .withMessage('Each row requires a label.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('Row label must be 1-120 characters.'),
  body('rows.*.studentCode')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 120 })
    .withMessage('studentCode must be at most 120 characters.'),
];

export const issueCredentialValidator = [
  mongoIdParam('id'),
  mongoIdBody('identityId'),
  body('kind')
    .optional()
    .isIn(['activation', 'recovery', 'both'])
    .withMessage('kind must be activation, recovery, or both.'),
];

export const revokeIdentityValidator = [
  mongoIdParam('id'),
  mongoIdParam('identityId'),
  body('reason').optional({ nullable: true }).isString().isLength({ max: 200 }),
  body('reissue').optional().isBoolean().toBoolean(),
];

export const activateValidator = [
  body('credentialId').isMongoId().withMessage('credentialId must be a valid id.'),
  body('secret')
    .isString()
    .withMessage('secret must be a string.')
    .bail()
    .isLength({ min: 10, max: 200 })
    .withMessage('secret has an invalid format.'),
  body('publicKeyJwk').isObject().withMessage('publicKeyJwk must be a JWK object.'),
  body('publicKeyJwk.kty').equals('EC'),
  body('publicKeyJwk.crv').equals('P-256'),
  body('publicKeyJwk.x').isString().isLength({ min: 1 }),
  body('publicKeyJwk.y').isString().isLength({ min: 1 }),
];

export const challengeValidator = [
  body('operation').optional().isIn(['session-renewal']),
];

export const verifyChallengeValidator = [
  body('nonce')
    .isString()
    .withMessage('nonce must be a string.')
    .bail()
    .isLength({ min: 10, max: 200 }),
  body('signature')
    .isString()
    .withMessage('signature must be a base64url string.')
    .bail()
    .isLength({ min: 10, max: 200 }),
];

export default {
  createClassroomValidator,
  updateClassroomValidator,
  classroomIdParamValidator,
  identityParamValidator,
  listClassroomsValidator,
  rosterImportValidator,
  issueCredentialValidator,
  revokeIdentityValidator,
  activateValidator,
  challengeValidator,
  verifyChallengeValidator,
};
