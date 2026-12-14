/**
 * AscNonce — single-use server challenge for ASC session renewal
 * (docs/Math.md §25.3). Only the SHA-256 hash of the nonce is stored;
 * the plaintext nonce is returned once at challenge time. Each nonce is
 * bound to classroom + identity + operation and expires quickly.
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

const ascNonceSchema = new Schema(
  {
    nonceHash: {
      type: String,
      required: true,
      unique: true,
    },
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
    operation: {
      type: String,
      enum: ['session-renewal'],
      default: 'session-renewal',
    },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

ascNonceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AscNonce =
  mongoose.models.AscNonce || mongoose.model('AscNonce', ascNonceSchema);

export default AscNonce;
