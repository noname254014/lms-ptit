/**
 * LearningSession — logical learning-session boundary used to derive
 * ESTIMATED active/foreground/player time (docs/Math.md §5.1, §9;
 * LMS_ARCHITECTURE_DATA_YOUTUBE.md §7.2).
 *
 * These counters are estimates built from bounded heartbeats — never
 * precise attention measures. Only heartbeat-derived deltas are added;
 * `endedAt - startedAt` alone is never treated as study time.
 */

import mongoose, { Schema } from 'mongoose';

export const LEARNING_SESSION_STATUS = Object.freeze(['active', 'ended', 'expired']);
export const SESSION_END_REASONS = Object.freeze([
  'explicit',
  'timeout',
  'page_close',
  'revoked',
]);

const learningSessionSchema = new Schema(
  {
    classroomId: {
      type: Schema.Types.ObjectId,
      ref: 'Classroom',
      required: true,
      index: true,
    },
    studentIdentityId: {
      type: Schema.Types.ObjectId,
      ref: 'StudentIdentity',
      default: null,
    },
    // Legacy user sessions may exist later; ASC sessions always set
    // studentIdentityId and leave userId null.
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', default: null },

    clientSessionId: { type: String, trim: true, maxlength: 128, default: '' },

    startedAt: { type: Date, required: true, default: Date.now },
    lastHeartbeatAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    endReason: { type: String, enum: SESSION_END_REASONS, default: null },
    status: {
      type: String,
      enum: LEARNING_SESSION_STATUS,
      default: 'active',
      index: true,
    },

    // Estimated counters — accumulated ONLY from validated heartbeats.
    heartbeatCount: { type: Number, default: 0, min: 0 },
    activeSecondsEstimate: { type: Number, default: 0, min: 0 },
    foregroundSecondsEstimate: { type: Number, default: 0, min: 0 },
    playerSeconds: { type: Number, default: 0, min: 0 },
    quizSeconds: { type: Number, default: 0, min: 0 },
    idleSeconds: { type: Number, default: 0, min: 0 },

    lastClientSequence: { type: Number, default: null },
    dataQuality: {
      // 'complete' | 'partial' | 'estimated' — surfaced in reports so
      // teachers never read estimates as precise attention metrics.
      type: String,
      enum: ['complete', 'partial', 'estimated', 'unavailable'],
      default: 'estimated',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true, versionKey: false },
  },
);

learningSessionSchema.index({ classroomId: 1, studentIdentityId: 1, startedAt: -1 });
learningSessionSchema.index({ status: 1, lastHeartbeatAt: 1 });
// Sessions left open too long are expired lazily by the heartbeat/end
// paths; a TTL on ended sessions is unnecessary — keep history.

export const LearningSession =
  mongoose.models.LearningSession ||
  mongoose.model('LearningSession', learningSessionSchema);

export default LearningSession;
