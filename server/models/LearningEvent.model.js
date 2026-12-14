/**
 * LearningEvent — append-only, versioned, idempotent learning telemetry
 * (docs/Math.md §5.2–5.5, §9; LMS_ARCHITECTURE_DATA_YOUTUBE.md §7.3).
 *
 * Invariants:
 *  - `eventId` is client-generated; the unique index makes retries
 *    idempotent (duplicate submissions are acknowledged, not stored).
 *  - `receivedAt` is server-authoritative; client clocks are untrusted.
 *  - classroomId/studentIdentityId are ALWAYS resolved server-side from
 *    the ASC token — client-supplied ids are never trusted.
 *  - `expiresAt` + TTL index implement the raw-event retention window.
 */

import mongoose, { Schema } from 'mongoose';

export const LEARNING_EVENT_SCHEMA_VERSION = 1;

/** Coarse event catalogue — union of Math.md §5.3 and arch doc §7.3. */
export const LEARNING_EVENT_TYPES = Object.freeze([
  // session lifecycle
  'learning_session_started',
  'learning_heartbeat',
  'learning_session_ended',
  'session_started',
  'heartbeat',
  'session_ended',
  // page / lesson
  'lesson_opened',
  'lesson_left',
  'scroll_milestone',
  'page_visibility_changed',
  'visibility_changed',
  // video / player
  'player_state_changed',
  'video_progress_sample',
  'video_seeked',
  'video_replayed',
  'playback_rate_changed',
  'video_started',
  'video_progress',
  'video_paused',
  'video_ended',
  // quiz / question
  'question_shown',
  'question_hover_summary',
  'answer_changed',
  'answer_submitted',
  'feedback_viewed',
  'help_opened',
  'quiz_question_viewed',
  'quiz_answer_submitted',
  'quiz_answer_changed',
  'quiz_submitted',
  'hint_requested',
  'help_requested',
  // aggregated hover/focus (no raw coordinates, ever)
  'interaction_region_hover',
  'interaction_region_focus',
]);

/** Payload keys that must never appear — answer keys, scores, secrets. */
export const FORBIDDEN_PAYLOAD_KEYS = Object.freeze([
  'correctindex',
  'correctanswer',
  'answerkey',
  'iscorrect',
  'score',
  'token',
  'secret',
  'password',
  'authorization',
  'apikey',
  'accesstoken',
]);

const MAX_PAYLOAD_BYTES = 4096;
/** Default raw-event retention: 180 days (pilot default, §10). */
const RAW_EVENT_TTL_MS = 180 * 24 * 60 * 60 * 1000;

const learningEventSchema = new Schema(
  {
    eventId: {
      type: String,
      required: [true, 'eventId is required'],
      trim: true,
      maxlength: 128,
    },
    schemaVersion: { type: Number, default: LEARNING_EVENT_SCHEMA_VERSION, min: 1 },

    classroomId: { type: Schema.Types.ObjectId, ref: 'Classroom', required: true, index: true },
    studentIdentityId: { type: Schema.Types.ObjectId, ref: 'StudentIdentity', default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    learningSessionId: { type: Schema.Types.ObjectId, ref: 'LearningSession', default: null },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', default: null },
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', default: null },
    quizSessionId: { type: Schema.Types.ObjectId, default: null },
    questionId: { type: Schema.Types.ObjectId, default: null },

    eventType: {
      type: String,
      required: true,
      enum: { values: LEARNING_EVENT_TYPES, message: 'Unsupported eventType.' },
      index: true,
    },

    clientSequence: { type: Number, default: null, min: 0 },
    clientOccurredAt: { type: Date, default: null },
    receivedAt: { type: Date, required: true, default: Date.now },

    payload: { type: Schema.Types.Mixed, default: {} },

    provenance: {
      source: {
        type: String,
        enum: ['web', 'youtube_player', 'quiz_engine', 'server'],
        default: 'web',
      },
      clientVersion: { type: String, maxlength: 64, default: null },
    },

    dataQuality: {
      // 'complete' | 'partial' | 'estimated' | 'unavailable'
      type: String,
      enum: ['complete', 'partial', 'estimated', 'unavailable'],
      default: 'complete',
    },

    expiresAt: { type: Date, default: null },
  },
  {
    timestamps: false, // receivedAt is the authoritative timestamp
    versionKey: false,
  },
);

learningEventSchema.index({ eventId: 1 }, { unique: true });
learningEventSchema.index({ classroomId: 1, studentIdentityId: 1, receivedAt: -1 });
learningEventSchema.index({ lessonId: 1, eventType: 1, receivedAt: -1 });
learningEventSchema.index({ learningSessionId: 1, clientSequence: 1 });
learningEventSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LearningEvent =
  mongoose.models.LearningEvent ||
  mongoose.model('LearningEvent', learningEventSchema);

export { MAX_PAYLOAD_BYTES, RAW_EVENT_TTL_MS };
export default LearningEvent;
