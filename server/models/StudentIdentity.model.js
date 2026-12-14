/**
 * StudentIdentity — pseudonymous, class-scoped learner identity
 * (docs/Math.md §3.2, §3.3). Unique within a classroom, never global.
 * The instructor sees the rosterLabel ↔ identity mapping; learners only
 * ever hold the ASC token + device key.
 *
 * Lifecycle: pending (roster row created, credential issued) → active
 * (activation consumed, device key registered) → revoked.
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

export const IDENTITY_STATUSES = Object.freeze(['pending', 'active', 'revoked']);

const studentIdentitySchema = new Schema(
  {
    classroomId: {
      type: Schema.Types.ObjectId,
      ref: 'Classroom',
      required: [true, 'Classroom reference is required'],
      index: true,
    },
    // Pseudonym shown to learners/teachers instead of a real name,
    // e.g. "HOC-SINH-7F3A". Unique per classroom.
    pseudonym: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    // Teacher-only roster label (display name / student code). This is
    // the ONLY place real-ish PII lives; analytics exports must
    // allowlist fields and never leak this to other learners.
    rosterLabel: {
      type: String,
      required: [true, 'Roster label is required'],
      trim: true,
      maxlength: [120, 'Roster label must be at most 120 characters'],
    },
    studentCodeHash: {
      // Optional HMAC of an institutional code — never the raw code
      // (docs/Math.md §3.3).
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: IDENTITY_STATUSES,
        message: `Status must be one of: ${IDENTITY_STATUSES.join(', ')}`,
      },
      default: 'pending',
      index: true,
    },
    // Registered Web Crypto ECDSA P-256 public key (JWK, public parts
    // only) + its SHA-256 fingerprint.
    publicKeyJwk: { type: Schema.Types.Mixed, default: null },
    keyFingerprint: { type: String, default: '', index: true },
    activatedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    revokeReason: { type: String, default: '', maxlength: [200] },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true, versionKey: false },
  },
);

studentIdentitySchema.index({ classroomId: 1, pseudonym: 1 }, { unique: true });
studentIdentitySchema.index({ classroomId: 1, rosterLabel: 1 });

export const STUDENT_IDENTITY_STATUS_VALUES = IDENTITY_STATUSES;
export const StudentIdentity =
  mongoose.models.StudentIdentity ||
  mongoose.model('StudentIdentity', studentIdentitySchema);

export default StudentIdentity;
