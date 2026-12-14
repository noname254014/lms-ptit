/**
 * AuditLog — append-only record of sensitive administrative operations
 * (docs/Math.md §9 `auditlogs`, §10). Kept deliberately small: who did
 * what to which classroom/identity, when, and a short detail string.
 * Never store secrets, public keys' private halves, or event payloads.
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

const auditLogSchema = new Schema(
  {
    actorType: {
      type: String,
      enum: ['instructor', 'admin', 'asc-learner', 'system'],
      required: true,
      index: true,
    },
    actorId: { type: Schema.Types.ObjectId, default: null, index: true },
    action: {
      type: String,
      required: true,
      maxlength: [80],
      index: true,
    },
    classroomId: { type: Schema.Types.ObjectId, ref: 'Classroom', default: null, index: true },
    identityId: { type: Schema.Types.ObjectId, ref: 'StudentIdentity', default: null, index: true },
    detail: { type: String, default: '', maxlength: [500] },
    ip: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
