/**
 * Classroom controller — instructor CRUD + ASC roster/credential flow
 * (docs/Math.md §3, §11; LMS_ARCHITECTURE_DATA_YOUTUBE.md §10).
 *
 * Security invariants:
 *  - Every teacher endpoint re-checks course→classroom ownership and
 *    returns 404 for non-owners (id-space enumeration defense).
 *  - Plaintext activation/recovery secrets are returned to the owning
 *    instructor EXACTLY once at issuance and are never logged or
 *    re-readable afterwards (only HMAC hashes persist).
 *  - `activate` consumes a credential atomically (conditional update on
 *    status 'issued'), registers the browser public key, and issues a
 *    short-lived ASC JWT. Wrong class/identity/expired/revoked all fail.
 *  - `challenge`/`verify` implement the one-time nonce renewal: the
 *    nonce is hashed at rest, single-use, 2-minute TTL, bound to the
 *    classroom + identity carried by the ASC token.
 */

import crypto from 'node:crypto';

import { Classroom, CLASSROOM_STATUS_VALUES } from '../models/Classroom.model.js';
import { Course } from '../models/Course.model.js';
import { StudentIdentity } from '../models/StudentIdentity.model.js';
import { ActivationCredential } from '../models/ActivationCredential.model.js';
import { AscNonce } from '../models/AscNonce.model.js';
import { AuditLog } from '../models/AuditLog.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  CREDENTIAL_TTL_MS,
  NONCE_TTL_MS,
  challengeMessage,
  fingerprintJwk,
  generateNonce,
  generateSecret,
  hashSecret,
  normalizeSecretInput,
  signAscToken,
  verifyDeviceSignature,
  verifySecret,
} from '../utils/asc.js';
import { pickFields } from '../utils/pickFields.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const CLASSROOM_FIELDS = ['title', 'description', 'status', 'startDate', 'endDate', 'settings'];
const ROSTER_MAX_ROWS = 500;

const isAdmin = (user) => user?.role === 'admin';
const isOwner = (classroom, user) =>
  classroom?.instructor && user?._id && classroom.instructor.equals(user._id);

const findOwnedClassroomOr404 = async (id, user) => {
  const classroom = await Classroom.findById(id);
  if (!classroom || (!isOwner(classroom, user) && !isAdmin(user))) {
    throw ApiError.notFound('Classroom not found.');
  }
  return classroom;
};

const audit = (entry) =>
  AuditLog.create(entry).catch(() => {}); // audit must never break the request

const pseudonymFor = () =>
  `HS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

/* ------------------------------------------------------------------ */
/*  Teacher CRUD                                                        */
/* ------------------------------------------------------------------ */

/** POST /api/classrooms */
export const createClassroom = asyncHandler(async (req, res) => {
  const data = pickFields(req.body, CLASSROOM_FIELDS);
  const course = await Course.findById(data.courseId ?? req.body.courseId);
  if (!course) throw ApiError.notFound('Course not found.');
  const ownsCourse =
    course.instructor?.equals(req.user._id) || isAdmin(req.user);
  if (!ownsCourse) throw ApiError.notFound('Course not found.');

  const classroom = await Classroom.create({
    ...data,
    instructor: req.user._id,
    courseId: course._id,
  });
  await audit({
    actorType: isAdmin(req.user) ? 'admin' : 'instructor',
    actorId: req.user._id,
    action: 'classroom.create',
    classroomId: classroom._id,
    detail: classroom.title,
    ip: req.ip,
  });
  res.status(201).json({ success: true, classroom });
});

/** GET /api/classrooms/mine */
export const listMyClassrooms = asyncHandler(async (req, res) => {
  // Admins moderate every classroom; instructors only see their own.
  const filter = req.user.role === 'admin' ? {} : { instructor: req.user._id };
  if (req.query.status && CLASSROOM_STATUS_VALUES.includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    filter.title = { $regex: escapeRegex(req.query.q.trim()), $options: 'i' };
  }
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const [items, total] = await Promise.all([
    Classroom.find(filter)
      .populate('courseId', 'title slug status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Classroom.countDocuments(filter),
  ]);

  // Attach roster counts in one aggregation pass.
  const ids = items.map((c) => c._id);
  const counts = await StudentIdentity.aggregate([
    { $match: { classroomId: { $in: ids } } },
    { $group: { _id: '$classroomId', total: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } } } },
  ]);
  const byId = new Map(counts.map((c) => [c._id.toString(), c]));
  const classrooms = items.map((c) => ({
    ...c,
    roster: byId.get(c._id.toString()) ?? { total: 0, active: 0 },
  }));

  res.json({ success: true, classrooms, page, limit, total });
});

/** GET /api/classrooms/:id — details + roster summary. */
export const getClassroom = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  const [course, identities] = await Promise.all([
    Course.findById(classroom.courseId).select('title slug status').lean(),
    StudentIdentity.find({ classroomId: classroom._id })
      .select('pseudonym rosterLabel status activatedAt revokedAt createdAt')
      .sort({ createdAt: 1 })
      .lean(),
  ]);
  res.json({ success: true, classroom: { ...classroom.toObject(), course, identities } });
});

/** PATCH /api/classrooms/:id */
export const updateClassroom = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  const updates = pickFields(req.body, CLASSROOM_FIELDS);
  delete updates.courseId; // course binding is immutable
  delete updates.instructor;
  if (updates.status && !CLASSROOM_STATUS_VALUES.includes(updates.status)) {
    throw ApiError.badRequest('Invalid classroom status.');
  }
  Object.assign(classroom, updates);
  await classroom.save();
  res.json({ success: true, classroom });
});

/* ------------------------------------------------------------------ */
/*  Roster + credentials (teacher)                                      */
/* ------------------------------------------------------------------ */

const issueCredentialPair = async ({ classroom, identity, createdBy }) => {
  // Revoke any still-live credentials of both kinds first — the partial
  // unique index on (identityId, kind, status:'issued') would otherwise
  // reject the insert.
  await ActivationCredential.updateMany(
    { identityId: identity._id, status: 'issued' },
    { $set: { status: 'revoked', revokedAt: new Date() } },
  );

  const expiresAt = new Date(Date.now() + CREDENTIAL_TTL_MS);
  const secrets = {};
  const docs = [];
  for (const kind of ['activation', 'recovery']) {
    const { raw, display } = generateSecret();
    secrets[kind] = display;
    docs.push({
      classroomId: classroom._id,
      identityId: identity._id,
      kind,
      secretHash: hashSecret(raw),
      status: 'issued',
      expiresAt,
      createdBy: createdBy ?? null,
    });
  }
  const inserted = await ActivationCredential.insertMany(docs);
  secrets.ids = Object.fromEntries(
    inserted.map((doc) => [doc.kind, doc._id.toString()]),
  );
  secrets.expiresAt = expiresAt;
  return secrets;
};

/**
 * POST /api/classrooms/:id/roster/import
 * Body: { rows: [{ label, studentCode? }] } — CSV-parsed client-side.
 * Creates pending identities + one activation & one recovery secret
 * per row. Raw secrets are returned ONCE in this response.
 */
export const importRoster = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  if (classroom.status === 'archived') {
    throw ApiError.badRequest('Classroom is archived.');
  }
  const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
  if (rows.length === 0 || rows.length > ROSTER_MAX_ROWS) {
    throw ApiError.badRequest(`rows must contain 1-${ROSTER_MAX_ROWS} entries.`);
  }

  const created = [];
  const skipped = [];
  const seenLabels = new Set();
  for (const row of rows) {
    const label = typeof row?.label === 'string' ? row.label.trim() : '';
    if (label.length < 1 || label.length > 120) {
      skipped.push({ label, reason: 'invalid-label' });
      continue;
    }
    const dedupeKey = label.toLowerCase();
    if (seenLabels.has(dedupeKey)) {
      skipped.push({ label, reason: 'duplicate-in-batch' });
      continue;
    }
    seenLabels.add(dedupeKey);

    const exists = await StudentIdentity.findOne({
      classroomId: classroom._id,
      rosterLabel: label,
    }).select('_id').lean();
    if (exists) {
      skipped.push({ label, reason: 'already-on-roster' });
      continue;
    }

    // Pseudonyms are unique per classroom — retry on the (rare) collision.
    let identity = null;
    for (let attempt = 0; attempt < 5 && !identity; attempt += 1) {
      const candidate = pseudonymFor();
      const clash = await StudentIdentity.exists({
        classroomId: classroom._id,
        pseudonym: candidate,
      });
      if (!clash) {
        identity = await StudentIdentity.create({
          classroomId: classroom._id,
          pseudonym: candidate,
          rosterLabel: label,
          studentCodeHash: row.studentCode
            ? hashSecret(String(row.studentCode).trim())
            : '',
        });
      }
    }
    if (!identity) {
      skipped.push({ label, reason: 'pseudonym-exhausted' });
      continue;
    }
    const secrets = await issueCredentialPair({
      classroom,
      identity,
      createdBy: req.user._id,
    });
    created.push({
      identityId: identity._id,
      pseudonym: identity.pseudonym,
      rosterLabel: label,
      activationCode: secrets.activation,
      recoveryCode: secrets.recovery,
      activationCredentialId: secrets.ids?.activation,
      recoveryCredentialId: secrets.ids?.recovery,
      expiresAt: secrets.expiresAt,
    });
  }

  await audit({
    actorType: isAdmin(req.user) ? 'admin' : 'instructor',
    actorId: req.user._id,
    action: 'roster.import',
    classroomId: classroom._id,
    detail: `imported=${created.length} skipped=${skipped.length}`,
    ip: req.ip,
  });

  res.status(201).json({ success: true, created, skipped });
});

/**
 * POST /api/classrooms/:id/credentials/issue
 * Body: { identityId, kind?: 'activation'|'recovery'|'both' }
 * Reissues secrets for one roster row (e.g. lost card). Returns raw
 * secrets once; previous live credentials of that kind are revoked.
 */
export const issueCredentials = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  const identity = await StudentIdentity.findOne({
    _id: req.body.identityId,
    classroomId: classroom._id,
  });
  if (!identity) throw ApiError.notFound('Identity not found.');

  const kinds =
    req.body.kind === 'activation' || req.body.kind === 'recovery'
      ? [req.body.kind]
      : ['activation', 'recovery'];

  // Revoke only the requested kinds, then issue fresh secrets.
  await ActivationCredential.updateMany(
    { identityId: identity._id, kind: { $in: kinds }, status: 'issued' },
    { $set: { status: 'revoked', revokedAt: new Date() } },
  );

  const expiresAt = new Date(Date.now() + CREDENTIAL_TTL_MS);
  const secrets = {};
  const docs = [];
  for (const kind of kinds) {
    const { raw, display } = generateSecret();
    secrets[kind] = display;
    docs.push({
      classroomId: classroom._id,
      identityId: identity._id,
      kind,
      secretHash: hashSecret(raw),
      status: 'issued',
      expiresAt,
      createdBy: req.user._id,
    });
  }
  const inserted = await ActivationCredential.insertMany(docs);
  secrets.ids = Object.fromEntries(
    inserted.map((doc) => [doc.kind, doc._id.toString()]),
  );

  await audit({
    actorType: isAdmin(req.user) ? 'admin' : 'instructor',
    actorId: req.user._id,
    action: 'credential.issue',
    classroomId: classroom._id,
    identityId: identity._id,
    detail: `kinds=${kinds.join(',')}`,
    ip: req.ip,
  });

  res.status(201).json({
    success: true,
    identityId: identity._id,
    pseudonym: identity.pseudonym,
    secrets: {
      activation: secrets.activation,
      recovery: secrets.recovery,
      ids: secrets.ids,
    },
    expiresAt,
  });
});

/**
 * POST /api/classrooms/:id/identities/:identityId/revoke
 * Revokes the identity + all live credentials. With `?reissue=1` a fresh
 * activation credential is issued and its raw secret returned once —
 * this is the documented recovery path for lost devices (§3.2 step 5).
 */
export const revokeIdentity = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  const identity = await StudentIdentity.findOne({
    _id: req.params.identityId,
    classroomId: classroom._id,
  });
  if (!identity) throw ApiError.notFound('Identity not found.');

  identity.status = 'revoked';
  identity.revokedAt = new Date();
  identity.publicKeyJwk = null;
  identity.keyFingerprint = '';
  identity.revokeReason = typeof req.body.reason === 'string' ? req.body.reason.slice(0, 200) : '';
  await identity.save();

  await ActivationCredential.updateMany(
    { identityId: identity._id, status: 'issued' },
    { $set: { status: 'revoked', revokedAt: new Date() } },
  );

  let reissued = null;
  if (req.query.reissue === '1' || req.body.reissue === true) {
    identity.status = 'pending';
    identity.revokedAt = null;
    await identity.save();
    const secrets = await issueCredentialPair({
      classroom,
      identity,
      createdBy: req.user._id,
    });
    reissued = {
      activationCode: secrets.activation,
      recoveryCode: secrets.recovery,
      activationCredentialId: secrets.ids?.activation,
      recoveryCredentialId: secrets.ids?.recovery,
      expiresAt: secrets.expiresAt,
    };
  }

  await audit({
    actorType: isAdmin(req.user) ? 'admin' : 'instructor',
    actorId: req.user._id,
    action: 'identity.revoke',
    classroomId: classroom._id,
    identityId: identity._id,
    detail: `reissue=${Boolean(reissued)}`,
    ip: req.ip,
  });

  res.json({ success: true, identity, reissued });
});

/* ------------------------------------------------------------------ */
/*  ASC learner flow (public / ASC-token endpoints)                     */
/* ------------------------------------------------------------------ */

const isValidJwkEC = (jwk) =>
  jwk &&
  typeof jwk === 'object' &&
  jwk.kty === 'EC' &&
  jwk.crv === 'P-256' &&
  typeof jwk.x === 'string' &&
  typeof jwk.y === 'string';

/**
 * POST /api/classrooms/activate — PUBLIC.
 * Body: { credentialId, secret, publicKeyJwk }
 * Atomically consumes an issued activation/recovery credential,
 * registers the device public key, and returns a short-lived ASC token.
 */
export const activateIdentity = asyncHandler(async (req, res) => {
  const { credentialId, secret, publicKeyJwk } = req.body ?? {};
  if (!credentialId || !secret || !isValidJwkEC(publicKeyJwk)) {
    throw ApiError.badRequest('credentialId, secret and a valid P-256 JWK are required.');
  }

  const credential = await ActivationCredential.findById(credentialId);
  if (!credential) throw ApiError.notFound('Credential not found.');

  // Constant-time hash check BEFORE the atomic consume so a wrong
  // secret cannot burn the credential.
  // Learners paste the grouped display code (XXXX-XXXX-…) or the bare
  // secret — normalize both to the raw hex form before hashing.
  if (!verifySecret(normalizeSecretInput(secret), credential.secretHash)) {
    throw ApiError.unauthorized('Invalid activation secret.');
  }
  if (credential.status !== 'issued') {
    throw ApiError.conflict('Credential already used or revoked.');
  }
  if (credential.expiresAt && credential.expiresAt < new Date()) {
    await ActivationCredential.updateOne(
      { _id: credential._id, status: 'issued' },
      { $set: { status: 'expired' } },
    );
    throw ApiError.unauthorized('Credential expired.');
  }

  const identity = await StudentIdentity.findById(credential.identityId);
  const classroom = await Classroom.findById(credential.classroomId);
  if (!identity || !classroom || classroom.status === 'archived') {
    throw ApiError.notFound('Classroom or identity not found.');
  }

  // Atomic consume — two concurrent activations can never both win.
  const consumed = await ActivationCredential.findOneAndUpdate(
    { _id: credential._id, status: 'issued' },
    { $set: { status: 'consumed', consumedAt: new Date() } },
    { new: true },
  );
  if (!consumed) throw ApiError.conflict('Credential already used.');

  const keyFingerprint = fingerprintJwk(publicKeyJwk);
  identity.status = 'active';
  identity.publicKeyJwk = {
    kty: publicKeyJwk.kty,
    crv: publicKeyJwk.crv,
    x: publicKeyJwk.x,
    y: publicKeyJwk.y,
  };
  identity.keyFingerprint = keyFingerprint;
  identity.activatedAt = new Date();
  await identity.save();

  await audit({
    actorType: 'asc-learner',
    actorId: identity._id,
    action: 'identity.activate',
    classroomId: classroom._id,
    identityId: identity._id,
    detail: `kind=${credential.kind}`,
    ip: req.ip,
  });

  const token = signAscToken({ identity, classroomId: classroom._id });
  res.status(201).json({
    success: true,
    token,
    identity: {
      id: identity._id,
      pseudonym: identity.pseudonym,
      classroomId: classroom._id,
      classroomTitle: classroom.title,
      courseId: classroom.courseId,
    },
  });
});

/**
 * POST /api/classrooms/identity/challenge — ASC token required.
 * Issues a fresh single-use nonce bound to this identity.
 */
export const issueChallenge = asyncHandler(async (req, res) => {
  const { identity, classroomId } = req.asc;
  const nonce = generateNonce();
  const nonceHash = hashSecret(nonce);
  await AscNonce.create({
    nonceHash,
    classroomId,
    identityId: identity._id,
    operation: 'session-renewal',
    expiresAt: new Date(Date.now() + NONCE_TTL_MS),
  });
  res.json({
    success: true,
    nonce,
    classroomId: classroomId.toString(),
    identityId: identity._id.toString(),
    expiresInMs: NONCE_TTL_MS,
  });
});

/**
 * POST /api/classrooms/identity/verify — ASC token + signed nonce.
 * Verifies signature against the registered device key, consumes the
 * nonce atomically, and returns a fresh ASC token.
 */
export const verifyChallenge = asyncHandler(async (req, res) => {
  const { identity, classroomId } = req.asc;
  const { nonce, signature } = req.body ?? {};
  if (!nonce || !signature) {
    throw ApiError.badRequest('nonce and signature are required.');
  }
  if (!identity.publicKeyJwk || !identity.keyFingerprint) {
    throw ApiError.unauthorized('No device key registered for this identity.');
  }

  const nonceDoc = await AscNonce.findOneAndUpdate(
    { nonceHash: hashSecret(nonce), classroomId, identityId: identity._id, usedAt: null },
    { $set: { usedAt: new Date() } },
    { new: true },
  );
  if (!nonceDoc) {
    // Wrong/expired/reused nonce — indistinguishable failure.
    throw ApiError.unauthorized('Invalid or expired challenge.');
  }
  if (nonceDoc.expiresAt < new Date()) {
    throw ApiError.unauthorized('Challenge expired.');
  }

  const message = challengeMessage({
    classroomId,
    identityId: identity._id,
    nonce,
  });
  const ok = verifyDeviceSignature({
    jwk: identity.publicKeyJwk,
    message,
    signature,
  });
  if (!ok) {
    await audit({
      actorType: 'asc-learner',
      actorId: identity._id,
      action: 'identity.verify-failed',
      classroomId,
      identityId: identity._id,
      ip: req.ip,
    });
    throw ApiError.unauthorized('Signature verification failed.');
  }

  const token = signAscToken({ identity, classroomId });
  res.json({ success: true, token });
});

export default {
  createClassroom,
  listMyClassrooms,
  getClassroom,
  updateClassroom,
  importRoster,
  issueCredentials,
  revokeIdentity,
  activateIdentity,
  issueChallenge,
  verifyChallenge,
};
