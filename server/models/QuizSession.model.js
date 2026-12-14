/**
 * QuizSession — mutable in-progress state for the sequential,
 * one-question-at-a-time quiz flow (docs/Math.md §7.2–7.4).
 *
 * The session is the ONLY place an in-flight answer sequence lives;
 * the finalized `QuizAttempt` is written once at `finish` and never
 * mutated afterwards. All grading happens server-side against the
 * canonical Quiz document — nothing here trusts client correctness.
 */

import mongoose, { Schema } from 'mongoose';

export const QUIZ_SESSION_STATUS = Object.freeze([
  'in_progress',
  'completed',
  'expired',
  'abandoned',
]);

export const SELECTION_REASONS = Object.freeze([
  'blueprint_coverage',
  'new_concept',
  'low_mastery',
  'spaced_retrieval',
  'difficulty_balance',
  'fallback_order',
]);

const responseSchema = new Schema(
  {
    questionId: { type: Schema.Types.ObjectId, required: true },
    questionVersion: { type: Number, default: 1, min: 1 },
    selectedIndex: { type: Number, required: true, min: 0 },
    correct: { type: Boolean, required: true },
    shownAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },
    // Bounded client-reported timings — clamped server-side, treated
    // as context only, never as proof of attention.
    responseTimeMs: { type: Number, default: null, min: 0 },
    activeVisibleMs: { type: Number, default: null, min: 0 },
    revisionCount: { type: Number, default: 0, min: 0 },
    idempotencyKey: { type: String, maxlength: 128, default: '' },
  },
  { _id: false },
);

const quizSessionSchema = new Schema(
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
      index: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },

    quizId: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
      index: true,
    },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },

    status: {
      type: String,
      enum: QUIZ_SESSION_STATUS,
      default: 'in_progress',
      index: true,
    },

    // Server-managed selection state.
    seed: { type: String, required: true }, // deterministic tie-break seed
    answeredQuestionIds: { type: [Schema.Types.ObjectId], default: [] },
    currentQuestionId: { type: Schema.Types.ObjectId, default: null },
    currentShownAt: { type: Date, default: null },
    responses: { type: [responseSchema], default: [] },
    selectionReasons: {
      type: [{ questionId: Schema.Types.ObjectId, reason: String }],
      default: [],
    },

    // Blueprint: how many questions this attempt should ask.
    maxQuestions: { type: Number, default: 0, min: 0 }, // 0 = whole bank
    blueprintVersion: { type: String, default: 'v1' },
    questionBankVersion: { type: Number, default: 1 },

    correctCount: { type: Number, default: 0, min: 0 },
    answeredCount: { type: Number, default: 0, min: 0 },

    startedAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, default: null },
    finishedAt: { type: Date, default: null },
    quizAttemptId: { type: Schema.Types.ObjectId, ref: 'QuizAttempt', default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true, versionKey: false },
  },
);

quizSessionSchema.index({ classroomId: 1, studentIdentityId: 1, status: 1 });
quizSessionSchema.index({ quizId: 1, studentIdentityId: 1, status: 1 });
quizSessionSchema.index({ status: 1, expiresAt: 1 });

export const QuizSession =
  mongoose.models.QuizSession || mongoose.model('QuizSession', quizSessionSchema);

export default QuizSession;
