/**
 * ActivationCredential — hashed, single-use activation/recovery secrets
 * (docs/Math.md §3.2, §9, §25.1). Only the HMAC hash is stored; the raw
 * secret is shown to the instructor exactly once at issuance.
 *
 * `kind`:
 *  - 'activation' — consumed by POST /api/classrooms/activate together
 *    with the browser's registered public key.
 *  - 'recovery'   — same consume path but issues a fresh activation
 *    cycle after teacher-approved key revocation.
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

export const CREDENTIAL_KINDS = Object.freeze(['activation', 'recovery']);
export const CREDENTIAL_STATUSES = Object.freeze([
  'issued',
  'consumed',
  'revoked',
  'expired',
]);

const activationCredentialSchema = new Schema(
  {
    classroomId: {
      type: Schema.Types.ObjectId,
      ref: 'Classroom',
      required: true,
      index: true,
    },
    identityId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentIdentity',
      required: true,
      index: true,
    },
    kind: {
      type: String,
      enum: {
        values: CREDENTIAL_KINDS,
        message: `Kind must be one of: ${CREDENTIAL_KINDS.join(', ')}`,
      },
      default: 'activation',
    },
    secretHash: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: CREDENTIAL_STATUSES,
        message: `Status must be one of: ${CREDENTIAL_STATUSES.join(', ')}`,
      },
      default: 'issued',
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
    consumedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
    toObject: { versionKey: false },
  },
);

// One live credential per (identity, kind) — reissue revokes the old one
// before inserting the new, keeping this index safe.
activationCredentialSchema.index(
  { identityId: 1, kind: 1, status: 1 },
  { partialFilterExpression: { status: 'issued' } },
);

export const ACTIVATION_CREDENTIAL_KIND_VALUES = CREDENTIAL_KINDS;
export const ACTIVATION_CREDENTIAL_STATUS_VALUES = CREDENTIAL_STATUSES;
export const ActivationCredential =
  mongoose.models.ActivationCredential ||
  mongoose.model('ActivationCredential', activationCredentialSchema);

export default ActivationCredential;
