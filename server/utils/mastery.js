/**
 * Concept mastery updates (docs/Math.md §6.4).
 *
 * Transparent v1 estimate: Beta-smoothed accuracy per concept tag.
 *   mastery = (correct + 1) / (evidence + 2)   (uniform Beta(1,1) prior)
 * Uncertainty is conveyed by evidenceCount, not hidden.
 * Rebuildable from QuizAttempt/QuizSession source records.
 */
import { ConceptMastery } from '../models/ConceptMastery.model.js';
import { asyncHandler } from './asyncHandler.js';

const MAX_CONCEPTS_PER_UPDATE = 20;
const MAX_TAG_LEN = 120;

const normalizeTag = (t) => String(t ?? '').trim().toLowerCase().slice(0, MAX_TAG_LEN);

/**
 * Fold graded quiz responses into ConceptMastery rows.
 * @param {object} args
 * @param {object} args.classroomId
 * @param {object|null} args.studentIdentityId
 * @param {object|null} args.userId
 * @param {Array} args.questions - quiz.questions (with _id, conceptTags)
 * @param {Array} args.responses - [{questionId, correct}]
 */
export const updateConceptMastery = async ({
  classroomId,
  studentIdentityId,
  userId,
  questions,
  responses,
}) => {
  if (!classroomId || (!studentIdentityId && !userId)) return;
  const qById = new Map(questions.map((q) => [String(q._id), q]));
  const perConcept = new Map(); // concept -> {n, correct}

  for (const r of responses) {
    const q = qById.get(String(r.questionId));
    const tags = Array.isArray(q?.conceptTags) ? q.conceptTags : [];
    for (const raw of tags.slice(0, MAX_CONCEPTS_PER_UPDATE)) {
      const concept = normalizeTag(raw);
      if (!concept) continue;
      const cur = perConcept.get(concept) ?? { n: 0, correct: 0 };
      cur.n += 1;
      if (r.correct) cur.correct += 1;
      perConcept.set(concept, cur);
    }
  }

  const now = new Date();
  const ops = [...perConcept.entries()].map(([concept, { n, correct }]) => ({
    updateOne: {
      filter: { classroomId, studentIdentityId, concept },
      update: [
        {
          $set: {
            userId: userId ?? null,
            evidenceCount: { $add: ['$evidenceCount', n] },
            correctCount: { $add: ['$correctCount', correct] },
            lastEvidenceAt: now,
            masteryEstimate: {
              $cond: [
                { $gt: [{ $add: ['$evidenceCount', n] }, 0] },
                {
                  $divide: [
                    { $add: [{ $add: ['$correctCount', correct] }, 1] },
                    { $add: [{ $add: ['$evidenceCount', n] }, 2] },
                  ],
                },
                null,
              ],
            },
          },
        },
      ],
      upsert: true,
    },
  }));

  if (ops.length) await ConceptMastery.bulkWrite(ops, { ordered: false });
};

/** Fire-and-forget safe wrapper for request paths. */
export const updateConceptMasterySafe = (args) =>
  updateConceptMastery(args).catch(() => {});
