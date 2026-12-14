/**
 * LearnerDailyAggregate writers + rebuild (docs/Math.md §9).
 *
 * Two paths feed the same collection:
 *  - incremental upserts on session/quiz lifecycle events (best-effort,
 *    fire-and-forget — counters only);
 *  - `rebuildDailyAggregates()` recomputes everything from source
 *    records (LearningSession, QuizSession, LearningEvent). It is
 *    idempotent and is the recovery path if incremental writes drift.
 */
import { LearnerDailyAggregate } from '../models/LearnerDailyAggregate.model.js';
import { LearningSession } from '../models/LearningSession.model.js';
import { QuizSession } from '../models/QuizSession.model.js';
import { LearningEvent } from '../models/LearningEvent.model.js';

const dayKey = (d) =>
  (d instanceof Date ? d : new Date(d)).toISOString().slice(0, 10);

/* ------------------------- incremental writers ------------------------ */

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
    { classroomId, studentIdentityId, date: dayKey(at ?? new Date()) },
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

/* ------------------------------ rebuild ------------------------------- */

const dayGroup = (field) => ({
  $dateToString: { format: '%Y-%m-%d', date: `$${field}` },
});

const ID_GROUP = {
  classroomId: '$classroomId',
  studentIdentityId: '$studentIdentityId',
};

/**
 * Rebuild LearnerDailyAggregate rows from source records.
 * @param {object|null} classroomId  ObjectId — null rebuilds everything.
 * @returns {Promise<number>} rows written
 */
export const rebuildDailyAggregates = async (classroomId = null) => {
  const scope = classroomId ? { classroomId } : {};
  const ident = { studentIdentityId: { $ne: null } };

  const [sessions, quizStarted, quizFinished, events, lessonDays] =
    await Promise.all([
      LearningSession.aggregate([
        { $match: { ...scope, ...ident } },
        {
          $group: {
            _id: { ...ID_GROUP, date: dayGroup('startedAt') },
            sessionCount: { $sum: 1 },
            activeSecondsEstimate: {
              $sum: { $ifNull: ['$activeSecondsEstimate', 0] },
            },
          },
        },
      ]),
      QuizSession.aggregate([
        { $match: { ...scope, ...ident } },
        {
          $group: {
            _id: { ...ID_GROUP, date: dayGroup('startedAt') },
            quizSessionsStarted: { $sum: 1 },
          },
        },
      ]),
      QuizSession.aggregate([
        { $match: { ...scope, ...ident, status: 'completed' } },
        {
          $group: {
            _id: { ...ID_GROUP, date: dayGroup('finishedAt') },
            quizAttemptsCompleted: { $sum: 1 },
            quizQuestionsAnswered: {
              $sum: { $ifNull: ['$answeredCount', 0] },
            },
            quizCorrect: { $sum: { $ifNull: ['$correctCount', 0] } },
          },
        },
      ]),
      LearningEvent.aggregate([
        { $match: { ...scope, ...ident } },
        {
          $group: {
            _id: {
              ...ID_GROUP,
              date: dayGroup('receivedAt'),
              eventType: '$eventType',
            },
            count: { $sum: 1 },
            maxScroll: {
              $max: {
                $cond: [
                  { $eq: ['$eventType', 'scroll_milestone'] },
                  { $ifNull: ['$payload.bucket', 0] },
                  0,
                ],
              },
            },
            hiddenCount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$eventType', 'visibility_changed'] },
                      { $eq: ['$payload.visible', false] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      // Distinct lessons touched per learner per day.
      LearningEvent.aggregate([
        { $match: { ...scope, ...ident, lessonId: { $ne: null } } },
        {
          $group: {
            _id: {
              ...ID_GROUP,
              date: dayGroup('receivedAt'),
              lessonId: '$lessonId',
            },
          },
        },
        {
          $group: {
            _id: {
              classroomId: '$_id.classroomId',
              studentIdentityId: '$_id.studentIdentityId',
              date: '$_id.date',
            },
            distinctLessons: { $sum: 1 },
          },
        },
      ]),
    ]);

  // key: "classroomId|identityId|date" -> accumulator row
  const rows = new Map();
  const rowFor = (id) => {
    const k = `${id.classroomId}|${id.studentIdentityId}|${id.date}`;
    let row = rows.get(k);
    if (!row) {
      row = {
        classroomId: id.classroomId,
        studentIdentityId: id.studentIdentityId,
        date: id.date,
        sessionCount: 0,
        activeSecondsEstimate: 0,
        distinctLessons: 0,
        videoProgressSamples: 0,
        quizSessionsStarted: 0,
        quizAttemptsCompleted: 0,
        quizQuestionsAnswered: 0,
        quizCorrect: 0,
        scrollMaxPct: 0,
        visibilityHiddenCount: 0,
        dataQualityFlags: [],
        schemaVersion: 1,
      };
      rows.set(k, row);
    }
    return row;
  };
  const add = (id, patch) => Object.assign(rowFor(id), patch);

  for (const r of sessions) {
    add(r._id, {
      sessionCount: r.sessionCount,
      activeSecondsEstimate: r.activeSecondsEstimate,
    });
  }
  for (const r of quizStarted) add(r._id, { quizSessionsStarted: r.quizSessionsStarted });
  for (const r of quizFinished) {
    add(r._id, {
      quizAttemptsCompleted: r.quizAttemptsCompleted,
      quizQuestionsAnswered: r.quizQuestionsAnswered,
      quizCorrect: r.quizCorrect,
    });
  }
  for (const r of lessonDays) add(r._id, { distinctLessons: r.distinctLessons });
  for (const r of events) {
    const { eventType, ...id } = r._id;
    const patch = {};
    if (eventType === 'video_progress_sample' || eventType === 'video_progress') {
      patch.videoProgressSamples = r.count;
    } else if (eventType === 'scroll_milestone') {
      const row = rowFor(id);
      row.scrollMaxPct = Math.max(row.scrollMaxPct, r.maxScroll);
      continue;
    } else if (
      eventType === 'visibility_changed' ||
      eventType === 'page_visibility_changed'
    ) {
      patch.visibilityHiddenCount = r.hiddenCount;
    } else {
      continue; // other event types don't map to aggregate columns
    }
    // videoProgressSamples/visibilityHiddenCount can appear once per
    // (day, eventType) group — accumulate rather than overwrite.
    const row = rowFor(id);
    for (const [k, v] of Object.entries(patch)) row[k] = (row[k] ?? 0) + v;
  }

  const docs = [...rows.values()];

  // Replace scope atomically-ish: delete then insert. Rebuild is a
  // maintenance operation, not a hot path.
  if (classroomId) {
    await LearnerDailyAggregate.deleteMany({ classroomId });
  } else {
    await LearnerDailyAggregate.deleteMany({});
  }
  const BATCH = 500;
  for (let i = 0; i < docs.length; i += BATCH) {
    await LearnerDailyAggregate.insertMany(docs.slice(i, i + BATCH), {
      ordered: false,
    });
  }
  return docs.length;
};
