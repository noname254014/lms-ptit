/**
 * ASC auth middleware — verifies the short-lived ASC access token issued
 * by POST /api/classrooms/activate and loads the bound StudentIdentity.
 *
 * Distinct from `protect` (user JWT): ASC tokens carry `typ:'asc'`,
 * `sub`=identityId, `cid`=classroomId, `fp`=key fingerprint. The
 * identity must still be `active` — a revoked identity kills the token
 * immediately even before its 30-minute expiry.
 */

import jwt from 'jsonwebtoken';

import { Classroom } from '../models/Classroom.model.js';
import { StudentIdentity } from '../models/StudentIdentity.model.js';
import { env } from '../config/env.js';
import { ASC_TOKEN_TYPE } from '../utils/asc.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const ascAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw ApiError.unauthorized('Missing ASC access token.');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch {
    throw ApiError.unauthorized('Invalid or expired ASC token.');
  }
  if (payload?.typ !== ASC_TOKEN_TYPE || !payload.sub || !payload.cid) {
    throw ApiError.unauthorized('Not an ASC token.');
  }

  const [identity, classroom] = await Promise.all([
    StudentIdentity.findById(payload.sub),
    Classroom.findById(payload.cid).select('status').lean(),
  ]);

  if (
    !identity ||
    !classroom ||
    identity.status !== 'active' ||
    classroom.status === 'archived' ||
    identity.classroomId.toString() !== payload.cid.toString() ||
    (payload.fp && identity.keyFingerprint !== payload.fp)
  ) {
    throw ApiError.unauthorized('ASC identity is no longer valid.');
  }

  req.asc = { identity, classroomId: identity.classroomId };
  next();
});

export default ascAuth;
