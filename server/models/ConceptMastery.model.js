/**
 * ConceptMastery — rebuildable per-learner/per-concept estimate
 * (docs/Math.md §6.4, §9). A smoothed Beta-Bernoulli style estimate:
 *   mastery = (correct + α·prior) / (evidence + α·prior + β·prior)
 * with uncertainty reported via evidenceCount. Always rebuildable
 * from LearningEvent + QuizAttempt source records.
 */
import mongoose, { Schema } from 'mongoose';

const conceptMasterySchema = new Schema(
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
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    concept: { type: String, required: true, trim: true, maxlength: 120 },

    // Smoothed estimate in [0,1]; null until first evidence.
    masteryEstimate: { type: Number, default: null, min: 0, max: 1 },
    evidenceCount: { type: Number, default: 0, min: 0 },
    correctCount: { type: Number, default: 0, min: 0 },

    lastEvidenceAt: { type: Date, default: null },
    schemaVersion: { type: Number, default: 1 },
  },
  { timestamps: true, versionKey: false },
);

conceptMasterySchema.index(
  { classroomId: 1, studentIdentityId: 1, concept: 1 },
  { unique: true },
);

export const ConceptMastery =
  mongoose.models.ConceptMastery ||
  mongoose.model('ConceptMastery', conceptMasterySchema);

export default ConceptMastery;
