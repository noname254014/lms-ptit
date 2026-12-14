/**
 * LearnerDailyAggregate — rebuildable day-level summary features
 * (docs/Math.md §9). Materialized view over LearningEvent /
 * LearningSession / QuizAttempt; must be recomputable from source
 * records within the 180-day raw-event retention window.
 */
import mongoose, { Schema } from 'mongoose';

const learnerDailyAggregateSchema = new Schema(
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
      required: true,
      index: true,
    },
    // UTC calendar day 'YYYY-MM-DD'.
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },

    sessionCount: { type: Number, default: 0, min: 0 },
    activeSecondsEstimate: { type: Number, default: 0, min: 0 },
    distinctLessons: { type: Number, default: 0, min: 0 },
    videoProgressSamples: { type: Number, default: 0, min: 0 },
    quizSessionsStarted: { type: Number, default: 0, min: 0 },
    quizAttemptsCompleted: { type: Number, default: 0, min: 0 },
    quizQuestionsAnswered: { type: Number, default: 0, min: 0 },
    quizCorrect: { type: Number, default: 0, min: 0 },
    scrollMaxPct: { type: Number, default: 0, min: 0, max: 100 },
    visibilityHiddenCount: { type: Number, default: 0, min: 0 },

    // Data-quality flags collected while aggregating.
    dataQualityFlags: { type: [String], default: [] },
    schemaVersion: { type: Number, default: 1 },
  },
  { timestamps: true, versionKey: false },
);

learnerDailyAggregateSchema.index(
  { classroomId: 1, studentIdentityId: 1, date: 1 },
  { unique: true },
);
learnerDailyAggregateSchema.index({ classroomId: 1, date: -1 });

export const LearnerDailyAggregate =
  mongoose.models.LearnerDailyAggregate ||
  mongoose.model('LearnerDailyAggregate', learnerDailyAggregateSchema);

export default LearnerDailyAggregate;
