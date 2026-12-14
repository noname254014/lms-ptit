/**
 * Classroom analytics controller — teacher-facing explainable reports
 * (docs/Math.md §8, API §11). Every metric is computed from source
 * records (LearningSession/LearningEvent/QuizAttempt/QuizSession/
 * ConceptMastery) so each number can be traced back.
 *
 * v1 support indicators are transparent rules only — they never
 * auto-fail, accuse, or change grades (§8.3, §8.4).
 */
import mongoose from 'mongoose';

import { Classroom } from '../models/Classroom.model.js';
import { StudentIdentity } from '../models/StudentIdentity.model.js';
import { LearningSession } from '../models/LearningSession.model.js';
import { LearningEvent } from '../models/LearningEvent.model.js';
import { QuizAttempt } from '../models/QuizAttempt.model.js';
import { QuizSession } from '../models/QuizSession.model.js';
import { ConceptMastery } from '../models/ConceptMastery.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const isAdmin = (user) => user?.role === 'admin';
const isOwner = (classroom, user) =>
  classroom?.instructor && user?._id && classroom.instructor.equals(user._id);

const findOwnedClassroomOr404 = async (id, user) => {
  const classroom = await Classroom.findById(id);
  if (!classroom || (!isOwner(classroom, user) && !isAdmin(user))) {
    throw ApiError.notFound('Classroom not found.');
  }
  return classroom;
};

const oid = (id) => {
  try {
    return new mongoose.Types.ObjectId(id);
  } catch {
    throw ApiError.badRequest('Invalid id.');
  }
};

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVE_WINDOW_DAYS = 7;

const pct = (n, d) => (d > 0 ? Math.round((n / d) * 1000) / 10 : null);

/* ------------------------------------------------------------------ */
/*  GET /api/classrooms/:id/analytics/overview                        */
/* ------------------------------------------------------------------ */

export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  const cid = classroom._id;
  const since = new Date(Date.now() - ACTIVE_WINDOW_DAYS * DAY_MS);

  const [identities, sessionsAgg, attemptsAgg, quizSessionsAgg, masteryAgg] =
    await Promise.all([
      StudentIdentity.find({ classroomId: cid })
        .select('status pseudonym')
        .lean(),
      LearningSession.aggregate([
        { $match: { classroomId: cid } },
        {
          $group: {
            _id: '$studentIdentityId',
            sessions: { $sum: 1 },
            activeSeconds: { $sum: { $ifNull: ['$activeSecondsEstimate', 0] } },
            lastSeen: { $max: '$lastHeartbeatAt' },
          },
        },
      ]),
      QuizAttempt.aggregate([
        { $match: { classroomId: cid } },
        {
          $group: {
            _id: '$studentIdentityId',
            attempts: { $sum: 1 },
            avgScore: { $avg: '$score' },
            latestScore: { $last: '$score' },
          },
        },
      ]),
      QuizSession.aggregate([
        { $match: { classroomId: cid, status: 'completed' } },
        { $group: { _id: '$studentIdentityId', completed: { $sum: 1 } } },
      ]),
      ConceptMastery.aggregate([
        { $match: { classroomId: cid } },
        {
          $group: {
            _id: null,
            concepts: { $sum: 1 },
            evidence: { $sum: '$evidenceCount' },
          },
        },
      ]),
    ]);

  const activated = identities.filter((i) => i.status === 'active');
  const sessionById = new Map(sessionsAgg.map((s) => [String(s._id), s]));
  const attemptById = new Map(attemptsAgg.map((a) => [String(a._id), a]));
  const quizById = new Map(quizSessionsAgg.map((q) => [String(q._id), q]));

  let activeLearners = 0;
  let insufficientEvidence = 0;
  let supportSuggested = 0;
  let totalActiveSeconds = 0;
  let totalSessions = 0;
  const quizScores = [];

  for (const ident of activated) {
    const key = String(ident._id);
    const sess = sessionById.get(key);
    const att = attemptById.get(key);
    const qs = quizById.get(key);
    const sessionCount = sess?.sessions ?? 0;
    const answers = att?.attempts ?? 0;
    const lastSeen = sess?.lastSeen;
    const isActive = lastSeen && lastSeen >= since;
    if (isActive) activeLearners += 1;
    totalSessions += sessionCount;
    totalActiveSeconds += sess?.activeSeconds ?? 0;
    if (att?.avgScore != null) quizScores.push(att.avgScore);

    // Transparent v1 support rules (§8.3).
    const lowEvidence = sessionCount < 3 && answers < 5;
    const lowQuiz = answers >= 2 && att.avgScore != null && att.avgScore < 50;
    if (lowEvidence) insufficientEvidence += 1;
    if (lowQuiz || (sessionCount >= 3 && answers === 0 && isActive)) {
      supportSuggested += 1;
    }
  }

  // Data-quality: sessions flagged with errors/contradictions.
  const flaggedSessions = await LearningSession.countDocuments({
    classroomId: cid,
    dataQuality: 'unavailable',
  });

  res.json({
    success: true,
    overview: {
      rosterSize: identities.length,
      activated: activated.length,
      activeLearners7d: activeLearners,
      insufficientEvidence,
      supportSuggested,
      reviewDataQuality: flaggedSessions,
      totalSessions,
      totalActiveSeconds,
      avgActiveSecondsPerSession:
        totalSessions > 0
          ? Math.round(totalActiveSeconds / totalSessions)
          : 0,
      quizAttempts: attemptsAgg.reduce((n, a) => n + a.attempts, 0),
      quizCompletionRate: pct(
        quizSessionsAgg.reduce((n, q) => n + q.completed, 0),
        activated.length,
      ),
      avgQuizScore:
        quizScores.length > 0
          ? Math.round(
              (quizScores.reduce((a, b) => a + b, 0) / quizScores.length) * 10,
            ) / 10
          : null,
      conceptMasteries: masteryAgg[0]?.concepts ?? 0,
      conceptEvidence: masteryAgg[0]?.evidence ?? 0,
    },
  });
});

/* ------------------------------------------------------------------ */
/*  GET /api/classrooms/:id/analytics/learners/:identityId            */
/* ------------------------------------------------------------------ */

export const getLearnerReport = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  const identity = await StudentIdentity.findOne({
    _id: oid(req.params.identityId),
    classroomId: classroom._id,
  }).lean();
  if (!identity) throw ApiError.notFound('Learner not found.');

  const cid = classroom._id;
  const iid = identity._id;
  const since = new Date(Date.now() - 30 * DAY_MS);

  const [sessions, events, attempts, quizSessions, masteries] =
    await Promise.all([
      LearningSession.find({
        classroomId: cid,
        studentIdentityId: iid,
        startedAt: { $gte: since },
      })
        .select('lessonId startedAt endedAt status activeSecondsEstimate dataQuality endReason')
        .sort({ startedAt: 1 })
        .limit(200)
        .lean(),
      LearningEvent.aggregate([
        {
          $match: {
            classroomId: cid,
            studentIdentityId: iid,
            occurredAt: { $gte: since },
          },
        },
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
      ]),
      QuizAttempt.find({ classroomId: cid, studentIdentityId: iid })
        .sort({ attemptedAt: -1 })
        .limit(50)
        .select('quizId score correctCount totalQuestions passed attemptedAt timeSpentSeconds')
        .lean(),
      QuizSession.find({
        classroomId: cid,
        studentIdentityId: iid,
        status: 'completed',
      })
        .sort({ finishedAt: -1 })
        .limit(20)
        .select('quizId correctCount answeredCount responses finishedAt')
        .lean(),
      ConceptMastery.find({ classroomId: cid, studentIdentityId: iid })
        .sort({ lastEvidenceAt: -1 })
        .limit(100)
        .lean(),
    ]);

  // Per-question stats from completed quiz sessions.
  const questionStats = new Map(); // questionId -> {n, correct, avgMs}
  for (const qs of quizSessions) {
    for (const r of qs.responses ?? []) {
      const key = String(r.questionId);
      const cur = questionStats.get(key) ?? {
        n: 0,
        correct: 0,
        msSum: 0,
        msN: 0,
      };
      cur.n += 1;
      if (r.correct) cur.correct += 1;
      if (Number.isFinite(r.responseTimeMs)) {
        cur.msSum += r.responseTimeMs;
        cur.msN += 1;
      }
      questionStats.set(key, cur);
    }
  }

  // Transparent v1 support rules (§8.3).
  const totalAnswers = attempts.reduce((n, a) => n + (a.totalQuestions ?? 0), 0);
  const flaggedSessions = sessions.filter(
    (s) => s.dataQuality === 'unavailable',
  ).length;
  const weakConcepts = masteries.filter(
    (m) => m.masteryEstimate != null && m.masteryEstimate < 0.5 && m.evidenceCount >= 3,
  );
  const avgScore =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce((n, a) => n + (a.score ?? 0), 0) / attempts.length) *
            10,
        ) / 10
      : null;

  let status = 'on_track';
  const reasons = [];
  if (sessions.length < 2 && totalAnswers < 3) {
    status = 'insufficient_evidence';
    reasons.push('under_2_sessions_and_under_3_answers');
  }
  if (flaggedSessions > 0) {
    status = status === 'insufficient_evidence' ? status : 'review_data_quality';
    reasons.push(`${flaggedSessions}_sessions_with_data_quality_flags`);
  }
  if (
    status === 'on_track' &&
    ((avgScore != null && avgScore < 50 && attempts.length >= 2) ||
      weakConcepts.length > 0)
  ) {
    status = 'support_suggested';
    reasons.push(
      avgScore != null && avgScore < 50 && attempts.length >= 2
        ? 'avg_quiz_score_below_50'
        : `${weakConcepts.length}_concepts_below_0.5_mastery`,
    );
  }

  res.json({
    success: true,
    learner: {
      _id: identity._id,
      pseudonym: identity.pseudonym,
      rosterLabel: identity.rosterLabel,
      status: identity.status,
    },
    windowDays: 30,
    timeline: sessions.map((s) => ({
      sessionId: s._id,
      lessonId: s.lessonId,
      startedAt: s.startedAt,
      endedAt: s.endedAt ?? null,
      status: s.status,
      endReason: s.endReason ?? null,
      activeSeconds: s.activeSecondsEstimate ?? 0,
      dataQuality: s.dataQuality ?? null,
    })),
    eventTypeCounts: events,
    quizHistory: attempts,
    quizSessions: quizSessions.map((qs) => ({
      _id: qs._id,
      quizId: qs.quizId,
      finishedAt: qs.finishedAt,
      correctCount: qs.correctCount,
      answeredCount: qs.answeredCount,
    })),
    questionStats: [...questionStats.entries()].map(([questionId, st]) => ({
      questionId,
      attempts: st.n,
      correctRate: pct(st.correct, st.n),
      avgResponseMs:
        st.msN > 0 ? Math.round(st.msSum / st.msN) : null,
    })),
    concepts: masteries.map((m) => ({
      concept: m.concept,
      masteryEstimate: m.masteryEstimate,
      evidenceCount: m.evidenceCount,
      correctCount: m.correctCount,
      lastEvidenceAt: m.lastEvidenceAt,
    })),
    support: {
      status,
      reasons,
      sampleSize: {
        sessions: sessions.length,
        quizAnswers: totalAnswers,
        events: events.reduce((n, e) => n + e.count, 0),
      },
      caveats: [
        'Telemetry is self-reported by the learner device; treat as evidence, not proof.',
        'Mastery estimates are smoothed (Beta(1,1)) and rebuildable from source records.',
      ],
      suggestedActions: ['review_weak_concepts', 'check_lesson_coverage'],
    },
  });
});

/* ------------------------------------------------------------------ */
/*  GET /api/classrooms/:id/analytics/concepts                        */
/* ------------------------------------------------------------------ */

export const getConceptReport = asyncHandler(async (req, res) => {
  const classroom = await findOwnedClassroomOr404(req.params.id, req.user);
  const cid = classroom._id;

  const [concepts, questionStats] = await Promise.all([
    ConceptMastery.aggregate([
      { $match: { classroomId: cid } },
      {
        $group: {
          _id: '$concept',
          learners: { $sum: 1 },
          evidence: { $sum: '$evidenceCount' },
          avgMastery: { $avg: '$masteryEstimate' },
          lastEvidenceAt: { $max: '$lastEvidenceAt' },
        },
      },
      { $sort: { evidence: -1 } },
      { $limit: 100 },
    ]),
    QuizSession.aggregate([
      { $match: { classroomId: cid, status: 'completed' } },
      { $unwind: '$responses' },
      {
        $group: {
          _id: '$responses.questionId',
          attempts: { $sum: 1 },
          correct: { $sum: { $cond: ['$responses.correct', 1, 0] } },
        },
      },
      { $sort: { attempts: -1 } },
      { $limit: 50 },
    ]),
  ]);

  res.json({
    success: true,
    concepts: concepts.map((c) => ({
      concept: c._id,
      learners: c.learners,
      evidence: c.evidence,
      avgMastery: c.avgMastery != null ? Math.round(c.avgMastery * 1000) / 10 : null,
      lastEvidenceAt: c.lastEvidenceAt,
    })),
    questionStats: questionStats.map((q) => ({
      questionId: q._id,
      attempts: q.attempts,
      correctRate: pct(q.correct, q.attempts),
    })),
  });
});

export default {
  getAnalyticsOverview,
  getLearnerReport,
  getConceptReport,
};
