/**
 * Sequential quiz controller — ASC-authenticated one-question-at-a-time
 * flow (docs/Math.md §7.2–7.4; API §11).
 *
 * Invariants:
 *  - The server is authoritative: question selection, grading, timing
 *    bounds, and attempt finalization all happen here. Client-supplied
 *    correctness/score/mastery values are never read.
 *  - `correctIndex`/`explanation` leave the server ONLY inside the
 *    answer response, after the response is persisted.
 *  - Answer submissions are idempotent via `idempotencyKey` and by
 *    rejecting answers for non-current questions.
 */

import crypto from 'node:crypto';

import { Classroom } from '../models/Classroom.model.js';
import { Quiz } from '../models/Quiz.model.js';
import { QuizSession } from '../models/QuizSession.model.js';
import { QuizAttempt } from '../models/QuizAttempt.model.js';
import { LearningEvent } from '../models/LearningEvent.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { selectNextQuestion } from '../utils/quizSelection.js';
import { updateConceptMasterySafe } from '../utils/mastery.js';
import {
  recordQuizFinishAggregate,
  recordQuizStartAggregate,
} from '../utils/dailyAggregate.js';

const MAX_RESPONSE_TIME_MS = 2 * 60 * 60 * 1000; // 2h hard clamp
const MAX_VISIBLE_MS = MAX_RESPONSE_TIME_MS;
const MAX_REVISIONS = 1000;
const DEFAULT_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_QUESTIONS_CAP = 50;

const clampInt = (v, max) =>
  Number.isFinite(v) ? Math.max(0, Math.min(Math.floor(v), max)) : null;

/** Learner-safe question projection — answer key NEVER included. */
const toPublicQuestion = (q) => ({
  _id: q._id,
  question: q.question,
  options: q.options,
});

const sessionView = (s) => ({
  _id: s._id,
  quizId: s.quizId,
  status: s.status,
  answeredCount: s.answeredCount,
  maxQuestions: s.maxQuestions,
  correctCount: s.correctCount,
  startedAt: s.startedAt,
  expiresAt: s.expiresAt,
});

const ascContext = async (req) => {
  const { identity, classroomId } = req.asc;
  const classroom = await Classroom.findById(classroomId)
    .select('courseId status')
    .lean();
  if (!classroom) throw ApiError.notFound('Classroom not found.');
  return { identity, classroom };
};

const findSessionOr404 = async (sessionId, identityId) => {
  const session = await QuizSession.findOne({
    _id: sessionId,
    studentIdentityId: identityId,
  });
  if (!session) throw ApiError.notFound('Quiz session not found.');
  return session;
};

const loadQuizForClassroom = async (quizId, courseId) => {
  const quiz = await Quiz.findById(quizId).lean();
  if (!quiz || !quiz.courseId?.equals(courseId)) {
    throw ApiError.notFound('Quiz not found.');
  }
  return quiz;
};

const expireIfNeeded = async (session, quiz) => {
  const now = new Date();
  const ttl = quiz?.timeLimitSeconds > 0
    ? quiz.timeLimitSeconds * 1000
    : DEFAULT_SESSION_TTL_MS;
  if (session.status === 'in_progress' && session.expiresAt && session.expiresAt < now) {
    session.status = 'expired';
    session.finishedAt = now;
    await session.save();
  }
  return session;
};

const emitEvent = (doc) =>
  LearningEvent.create({
    ...doc,
    receivedAt: new Date(),
    expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
  }).catch(() => {});

const pickAndSetCurrent = async (session, quiz) => {
  // Blueprint cap: stop once the teacher-defined question count is met.
  if (session.maxQuestions > 0 && session.answeredCount >= session.maxQuestions) {
    session.currentQuestionId = null;
    session.currentShownAt = null;
    return null;
  }
  const pick = selectNextQuestion({ questions: quiz.questions, session });
  if (!pick) {
    session.currentQuestionId = null;
    session.currentShownAt = null;
    return null;
  }
  session.currentQuestionId = pick.question._id;
  session.currentShownAt = new Date();
  session.selectionReasons.push({
    questionId: pick.question._id,
    reason: pick.reason,
  });
  return pick.question;
};

/* ------------------------------------------------------------------ */
/*  POST /api/learning/quizzes/:quizId/sessions                        */
/* ------------------------------------------------------------------ */

export const startQuizSession = asyncHandler(async (req, res) => {
  const { identity, classroom } = await ascContext(req);
  const quiz = await loadQuizForClassroom(req.params.quizId, classroom.courseId);
  if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) {
    throw ApiError.badRequest('Quiz has no questions.');
  }

  const maxQuestions = Math.min(
    Math.max(1, Math.floor(Number(req.body?.maxQuestions) || quiz.questions.length)),
    Math.min(quiz.questions.length, MAX_QUESTIONS_CAP),
  );

  // Resume the learner's latest live session for this quiz instead of
  // stacking duplicates — retakes happen after finish/expiry.
  const existing = await QuizSession.findOne({
    quizId: quiz._id,
    studentIdentityId: identity._id,
    status: 'in_progress',
    expiresAt: { $gt: new Date() },
  }).sort({ startedAt: -1 });
  if (existing) {
    const current = quiz.questions.find(
      (q) => String(q._id) === String(existing.currentQuestionId),
    );
    return res.json({
      success: true,
      resumed: true,
      session: sessionView(existing),
      question: current ? toPublicQuestion(current) : null,
      done: !current,
    });
  }

  const ttlMs = quiz.timeLimitSeconds > 0
    ? quiz.timeLimitSeconds * 1000
    : DEFAULT_SESSION_TTL_MS;

  const session = await QuizSession.create({
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    quizId: quiz._id,
    courseId: quiz.courseId,
    lessonId: quiz.lessonId,
    seed: crypto.randomUUID(),
    maxQuestions,
    questionBankVersion: 1,
    expiresAt: new Date(Date.now() + ttlMs),
  });

  const first = await pickAndSetCurrent(session, quiz);
  await session.save();

  await emitEvent({
    eventId: `srv-${session._id}-qstart`,
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    learningSessionId: null,
    courseId: quiz.courseId,
    lessonId: quiz.lessonId,
    quizId: quiz._id,
    quizSessionId: session._id,
    eventType: 'quiz_question_viewed',
    payload: { questionId: first?._id ?? null, index: 0 },
    provenance: { source: 'quiz_engine' },
    dataQuality: 'complete',
  });

  recordQuizStartAggregate({
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    at: session.startedAt,
  });

  res.status(201).json({
    success: true,
    resumed: false,
    session: sessionView(session),
    question: first ? toPublicQuestion(first) : null,
    done: !first,
  });
});

/* ------------------------------------------------------------------ */
/*  GET /api/learning/quiz-sessions/:sessionId/current                 */
/* ------------------------------------------------------------------ */

export const getCurrentQuestion = asyncHandler(async (req, res) => {
  const { identity, classroom } = await ascContext(req);
  const session = await findSessionOr404(req.params.sessionId, identity._id);
  const quiz = await loadQuizForClassroom(session.quizId, classroom.courseId);
  await expireIfNeeded(session, quiz);
  if (session.status !== 'in_progress') {
    return res.json({
      success: true,
      session: sessionView(session),
      question: null,
      done: true,
    });
  }
  const current = (quiz?.questions ?? []).find(
    (q) => String(q._id) === String(session.currentQuestionId),
  );
  res.json({
    success: true,
    session: sessionView(session),
    question: current ? toPublicQuestion(current) : null,
    done: !current,
  });
});

/* ------------------------------------------------------------------ */
/*  POST /api/learning/quiz-sessions/:sessionId/answer                 */
/* ------------------------------------------------------------------ */

export const submitAnswer = asyncHandler(async (req, res) => {
  const { identity, classroom } = await ascContext(req);
  const session = await findSessionOr404(req.params.sessionId, identity._id);
  const quiz = await loadQuizForClassroom(session.quizId, classroom.courseId);
  await expireIfNeeded(session, quiz);

  if (session.status !== 'in_progress') {
    throw ApiError.conflict(`Quiz session is ${session.status}.`);
  }

  const { questionId, selectedIndex, idempotencyKey } = req.body ?? {};

  // Idempotent replay: same key already persisted → return stored outcome.
  if (idempotencyKey) {
    const prior = session.responses.find((r) => r.idempotencyKey === idempotencyKey);
    if (prior) {
      const priorQ = quiz.questions.find((q) => String(q._id) === String(prior.questionId));
      return res.json({
        success: true,
        replayed: true,
        correct: prior.correct,
        explanation: priorQ?.explanation ?? '',
        question: null,
        done: true,
      });
    }
  }

  // Only the CURRENT question may be answered — no skipping ahead.
  if (!session.currentQuestionId || String(questionId) !== String(session.currentQuestionId)) {
    throw ApiError.conflict('This is not the current question.');
  }
  if (session.answeredQuestionIds.some((id) => String(id) === String(questionId))) {
    throw ApiError.conflict('Question already answered.');
  }

  const question = quiz.questions.find((q) => String(q._id) === String(questionId));
  if (!question) throw ApiError.notFound('Question not found.');

  const optionCount = Array.isArray(question.options) ? question.options.length : 0;
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= optionCount) {
    throw ApiError.badRequest('selectedIndex is out of range.');
  }

  const now = new Date();
  const correct = selectedIndex === question.correctIndex;

  session.responses.push({
    questionId: question._id,
    questionVersion: question.version ?? 1,
    selectedIndex,
    correct,
    shownAt: session.currentShownAt,
    submittedAt: now,
    responseTimeMs: clampInt(req.body?.responseTimeMs, MAX_RESPONSE_TIME_MS),
    activeVisibleMs: clampInt(req.body?.activeVisibleMs, MAX_VISIBLE_MS),
    revisionCount: clampInt(req.body?.revisionCount, MAX_REVISIONS) ?? 0,
    idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey.slice(0, 128) : '',
  });
  session.answeredQuestionIds.push(question._id);
  session.answeredCount += 1;
  if (correct) session.correctCount += 1;

  const next = await pickAndSetCurrent(session, quiz);
  await session.save();

  await emitEvent({
    eventId: `srv-${session._id}-a-${session.responses.length}`,
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    courseId: quiz.courseId,
    lessonId: quiz.lessonId,
    quizId: quiz._id,
    quizSessionId: session._id,
    questionId: question._id,
    eventType: 'answer_submitted',
    payload: {
      selectedIndex,
      responseTimeMs: clampInt(req.body?.responseTimeMs, MAX_RESPONSE_TIME_MS),
      revisionCount: clampInt(req.body?.revisionCount, MAX_REVISIONS) ?? 0,
    },
    provenance: { source: 'quiz_engine' },
    dataQuality: 'complete',
  });

  // Feedback is released ONLY now — after the response is persisted.
  res.json({
    success: true,
    correct,
    explanation: question.explanation ?? '',
    question: next ? toPublicQuestion(next) : null,
    done: !next,
    progress: {
      answered: session.answeredCount,
      target: session.maxQuestions || quiz.questions.length,
    },
  });
});

/* ------------------------------------------------------------------ */
/*  POST /api/learning/quiz-sessions/:sessionId/finish                  */
/* ------------------------------------------------------------------ */

const buildAttemptAnswers = (quiz, session) => {
  // answers[] is positional over the FULL question bank (the
  // QuizAttempt pre-validate requires answers.length === questions.length).
  // Sequential flow may skip items — unasked slots stay -1 and simply
  // count as not-correct; per-question truth lives in session.responses.
  const answers = new Array(quiz.questions.length).fill(-1);
  const indexById = new Map(quiz.questions.map((q, i) => [String(q._id), i]));
  for (const r of session.responses) {
    const idx = indexById.get(String(r.questionId));
    if (idx !== undefined) answers[idx] = r.selectedIndex;
  }
  return answers;
};

export const finishQuizSession = asyncHandler(async (req, res) => {
  const { identity, classroom } = await ascContext(req);
  const session = await findSessionOr404(req.params.sessionId, identity._id);
  const quiz = await loadQuizForClassroom(session.quizId, classroom.courseId);
  await expireIfNeeded(session, quiz);

  // Idempotent: a second finish returns the already-created attempt.
  if (session.status === 'completed' && session.quizAttemptId) {
    const attempt = await QuizAttempt.findById(session.quizAttemptId).lean();
    return res.json({ success: true, session: sessionView(session), attempt });
  }
  if (session.status !== 'in_progress') {
    throw ApiError.conflict(`Quiz session is ${session.status}.`);
  }

  const answers = buildAttemptAnswers(quiz, session);
  const timeSpentSeconds = Math.max(
    0,
    Math.min(
      Math.floor((Date.now() - session.startedAt.getTime()) / 1000),
      quiz.timeLimitSeconds > 0 ? quiz.timeLimitSeconds : Number.MAX_SAFE_INTEGER,
    ),
  );

  const attempt = await QuizAttempt.create({
    userId: null,
    studentIdentityId: identity._id,
    classroomId: classroom._id,
    quizSessionId: session._id,
    quizId: quiz._id,
    courseId: quiz.courseId,
    answers,
    timeSpentSeconds,
  });

  session.status = 'completed';
  session.finishedAt = new Date();
  session.quizAttemptId = attempt._id;
  await session.save();

  // Fold graded responses into per-concept mastery estimates (§6.4).
  updateConceptMasterySafe({
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    userId: null,
    questions: quiz.questions,
    responses: session.responses,
  });

  recordQuizFinishAggregate({
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    at: session.finishedAt,
    answeredCount: session.answeredCount,
    correctCount: session.correctCount,
  });

  await emitEvent({
    eventId: `srv-${session._id}-finish`,
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    courseId: quiz.courseId,
    lessonId: quiz.lessonId,
    quizId: quiz._id,
    quizSessionId: session._id,
    eventType: 'quiz_submitted',
    payload: {
      quizId: quiz._id,
      attemptId: attempt._id,
      score: attempt.score,
      correctCount: attempt.correctCount,
      totalQuestions: attempt.totalQuestions,
    },
    provenance: { source: 'quiz_engine' },
    dataQuality: 'complete',
  });

  res.json({
    success: true,
    session: sessionView(session),
    attempt: {
      _id: attempt._id,
      score: attempt.score,
      correctCount: attempt.correctCount,
      totalQuestions: attempt.totalQuestions,
      passed: attempt.passed,
      timeSpentSeconds: attempt.timeSpentSeconds,
    },
  });
});

/* ------------------------------------------------------------------ */
/*  GET /api/learning/quiz-sessions/:sessionId/summary                 */
/* ------------------------------------------------------------------ */

export const getQuizSessionSummary = asyncHandler(async (req, res) => {
  const { identity } = await ascContext(req);
  const session = await findSessionOr404(req.params.sessionId, identity._id);
  const attempt = session.quizAttemptId
    ? await QuizAttempt.findById(session.quizAttemptId).lean()
    : null;
  res.json({
    success: true,
    session: sessionView(session),
    attempt: attempt
      ? {
          _id: attempt._id,
          score: attempt.score,
          correctCount: attempt.correctCount,
          totalQuestions: attempt.totalQuestions,
          passed: attempt.passed,
          timeSpentSeconds: attempt.timeSpentSeconds,
          attemptedAt: attempt.attemptedAt,
        }
      : null,
  });
});

export default {
  startQuizSession,
  getCurrentQuestion,
  submitAnswer,
  finishQuizSession,
  getQuizSessionSummary,
};
