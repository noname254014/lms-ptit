/**
 * LearnerDailyAggregate writers (docs/Math.md §9).
 *
 * Incremental, best-effort materialized view. Counters that cannot be
 * expressed as increments (distinctLessons, scrollMaxPct) are left for
 * the rebuild job — analytics currently compute those on read.
 */
import { LearnerDailyAggregate } from '../models/LearnerDailyAggregate.model.js';

const dayKey = (d) => (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

/** Call exactly once per LearningSession close (explicit or timeout). */
export const recordSessionAggregate = (session) =>
  LearnerDailyAggregate.updateOne(
    {
      classroomId: session.classroomId,
      studentIdentityId: session.studentIdentityId,
      date: dayKey(session.startedAt ?? new Date()),
    },
    {
      $inc: {
        sessionCount: 1,
        activeSecondsEstimate: session.activeSecondsEstimate ?? 0,
      },
      $set: { schemaVersion: 1 },
    },
    { upsert: true },
  ).catch(() => {});

const recordQuizDay = ({ classroomId, studentIdentityId, at, inc }) =>
  LearnerDailyAggregate.updateOne(
    {
      classroomId,
      studentIdentityId,
      date: dayKey(at ?? new Date()),
    },
    { $inc: inc, $set: { schemaVersion: 1 } },
    { upsert: true },
  ).catch(() => {});

/** Call once when a QuizSession starts. */
export const recordQuizStartAggregate = (args) =>
  recordQuizDay({ ...args, inc: { quizSessionsStarted: 1 } });

/** Call once when a QuizSession completes. */
export const recordQuizFinishAggregate = ({
  classroomId,
  studentIdentityId,
  at,
  answeredCount,
  correctCount,
}) =>
  recordQuizDay({
    classroomId,
    studentIdentityId,
    at,
    inc: {
      quizAttemptsCompleted: 1,
      quizQuestionsAnswered: answeredCount ?? 0,
      quizCorrect: correctCount ?? 0,
    },
  });
