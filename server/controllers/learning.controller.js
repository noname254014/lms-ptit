/**
 * Learning telemetry controller — ASC-authenticated session + event
 * ingestion (docs/Math.md §5, §11; arch doc §7.2–7.3).
 *
 * Security invariants:
 *  - classroomId / studentIdentityId / courseId are ALWAYS resolved
 *    server-side from the ASC token + classroom record. Client-supplied
 *    identity fields in the event envelope are ignored.
 *  - `eventId` unique index makes batch retries idempotent.
 *  - Payload forbidden-key scan rejects answer keys, scores, tokens —
 *    a forged client can never persist correctness/mastery data.
 *  - All time estimates are bounded: heartbeats contribute at most
 *    MAX_BEAT_SECONDS each and never `endedAt - startedAt` wholesale.
 */

import mongoose from 'mongoose';

import { Classroom } from '../models/Classroom.model.js';
import { Course } from '../models/Course.model.js';
import { Lesson } from '../models/Lesson.model.js';
import { Quiz } from '../models/Quiz.model.js';
import { Section } from '../models/Section.model.js';
import { LearningSession } from '../models/LearningSession.model.js';
import {
  FORBIDDEN_PAYLOAD_KEYS,
  LEARNING_EVENT_SCHEMA_VERSION,
  LearningEvent,
  RAW_EVENT_TTL_MS,
} from '../models/LearningEvent.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordSessionAggregate } from '../utils/dailyAggregate.js';

const MAX_BEAT_SECONDS = 120; // one heartbeat can claim at most 2 minutes
const HEARTBEAT_STALE_MS = 10 * 60 * 1000; // sessions silent >10min are expired

const ascContext = async (req) => {
  const { identity, classroomId } = req.asc;
  const classroom = await Classroom.findById(classroomId)
    .select('courseId status settings instructor')
    .lean();
  if (!classroom) throw ApiError.notFound('Classroom not found.');
  return { identity, classroom };
};

const findOwnedSessionOr404 = async (sessionId, identityId, { activeOnly = false } = {}) => {
  const filter = { _id: sessionId, studentIdentityId: identityId };
  if (activeOnly) filter.status = 'active';
  const session = await LearningSession.findOne(filter);
  if (!session) throw ApiError.notFound('Learning session not found.');
  return session;
};

const payloadHasForbiddenKeys = (payload) => {
  if (!payload || typeof payload !== 'object') return false;
  return Object.keys(payload).some((k) =>
    FORBIDDEN_PAYLOAD_KEYS.includes(k.toLowerCase()),
  );
};

/* ------------------------------------------------------------------ */
/*  POST /api/learning/sessions                                        */
/* ------------------------------------------------------------------ */

export const startSession = asyncHandler(async (req, res) => {
  const { identity, classroom } = await ascContext(req);
  const { clientSessionId, lessonId, clientVersion } = req.body ?? {};

  let resolvedLessonId = null;
  if (lessonId) {
    const lesson = await Lesson.findById(lessonId).select('courseId').lean();
    if (!lesson || !lesson.courseId?.equals(classroom.courseId)) {
      throw ApiError.badRequest('lessonId does not belong to this classroom course.');
    }
    resolvedLessonId = lesson._id;
  }

  const session = await LearningSession.create({
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    courseId: classroom.courseId,
    lessonId: resolvedLessonId,
    clientSessionId: clientSessionId ?? '',
    dataQuality: classroom.settings?.optionalTelemetry ? 'estimated' : 'complete',
  });

  // Evidence event for the session boundary itself.
  await LearningEvent.create({
    eventId: `srv-${session._id}-start`,
    schemaVersion: LEARNING_EVENT_SCHEMA_VERSION,
    classroomId: classroom._id,
    studentIdentityId: identity._id,
    learningSessionId: session._id,
    courseId: classroom.courseId,
    lessonId: resolvedLessonId,
    eventType: 'learning_session_started',
    receivedAt: new Date(),
    expiresAt: new Date(Date.now() + RAW_EVENT_TTL_MS),
    payload: { clientVersion: clientVersion ?? null },
    provenance: { source: 'server', clientVersion: clientVersion ?? null },
  }).catch(() => {});

  res.status(201).json({ success: true, session });
});

/* ------------------------------------------------------------------ */
/*  POST /api/learning/events/batch                                    */
/* ------------------------------------------------------------------ */

export const batchEvents = asyncHandler(async (req, res) => {
  const { identity, classroom } = await ascContext(req);
  const events = Array.isArray(req.body?.events) ? req.body.events : [];

  // Resolve every referenced learning session in one query — a session
  // id from another identity is rejected, never trusted.
  const sessionIds = [
    ...new Set(
      events
        .map((e) => e?.learningSessionId)
        .filter((v) => typeof v === 'string' && mongoose.isValidObjectId(v))
        .map((v) => new mongoose.Types.ObjectId(v)),
    ),
  ];
  const ownedSessions = sessionIds.length
    ? await LearningSession.find({
        _id: { $in: sessionIds },
        studentIdentityId: identity._id,
      })
        .select('_id')
        .lean()
    : [];
  const ownedSessionSet = new Set(ownedSessions.map((s) => s._id.toString()));

  const now = new Date();
  const expiresAt = new Date(now.getTime() + RAW_EVENT_TTL_MS);
  const docs = [];
  const rejected = [];

  for (const [index, e] of events.entries()) {
    const eventId = typeof e?.eventId === 'string' ? e.eventId.trim() : '';
    const reason = (r) => rejected.push({ index, eventId: eventId || null, reason: r });

    if (!eventId) { reason('missing-event-id'); continue; }
    if (payloadHasForbiddenKeys(e.payload)) { reason('forbidden-payload-key'); continue; }
    if (e.learningSessionId && !ownedSessionSet.has(String(e.learningSessionId))) {
      reason('session-not-owned'); continue;
    }

    // Clamp wildly skewed client clocks; receivedAt stays authoritative.
    let clientOccurredAt = null;
    if (e.clientOccurredAt) {
      const t = new Date(e.clientOccurredAt);
      if (!Number.isNaN(t.getTime())) {
        const skew = Math.abs(t.getTime() - now.getTime());
        clientOccurredAt = skew > 24 * 60 * 60 * 1000 ? now : t;
      }
    }

    docs.push({
      eventId,
      schemaVersion: e.schemaVersion ?? LEARNING_EVENT_SCHEMA_VERSION,
      classroomId: classroom._id,
      studentIdentityId: identity._id,
      learningSessionId:
        e.learningSessionId && ownedSessionSet.has(String(e.learningSessionId))
          ? e.learningSessionId
          : null,
      courseId: classroom.courseId,
      lessonId: e.lessonId && mongoose.isValidObjectId(e.lessonId) ? e.lessonId : null,
      quizId: e.quizId && mongoose.isValidObjectId(e.quizId) ? e.quizId : null,
      questionId: e.questionId && mongoose.isValidObjectId(e.questionId) ? e.questionId : null,
      eventType: e.eventType,
      clientSequence: Number.isInteger(e.clientSequence) ? e.clientSequence : null,
      clientOccurredAt,
      receivedAt: now,
      payload: e.payload && typeof e.payload === 'object' ? e.payload : {},
      provenance: {
        source: e.provenance?.source ?? 'web',
        clientVersion: e.provenance?.clientVersion ?? null,
      },
      dataQuality: e.dataQuality ?? 'complete',
      expiresAt,
    });
  }

  let accepted = 0;
  let duplicates = 0;
  if (docs.length) {
    try {
      const inserted = await LearningEvent.insertMany(docs, { ordered: false });
      accepted = inserted.length;
    } catch (err) {
      // BulkWriteError: count what actually landed; E11000 = idempotent dup.
      const writeErrors = err?.writeErrors ?? [];
      duplicates = writeErrors.filter((w) => w.code === 11000).length;
      const otherErrors = writeErrors.filter((w) => w.code !== 11000);
      for (const w of otherErrors) {
        rejected.push({
          index: null,
          eventId: docs[w.index]?.eventId ?? null,
          reason: 'write-error',
        });
      }
      accepted = docs.length - duplicates - otherErrors.length;
      if (!writeErrors.length) throw err;
    }
  }

  res.status(202).json({
    success: true,
    accepted,
    duplicates,
    rejected,
    receivedAt: now.toISOString(),
  });
});

/* ------------------------------------------------------------------ */
/*  POST /api/learning/sessions/:id/heartbeat                          */
/* ------------------------------------------------------------------ */

export const heartbeat = asyncHandler(async (req, res) => {
  const { identity } = await ascContext(req);
  const session = await findOwnedSessionOr404(req.params.id, identity._id, {
    activeOnly: true,
  });

  const now = new Date();
  // Server-side delta is authoritative-ish; client elapsedMs is a
  // cross-check. The credited interval is the SMALLER of the two,
  // clamped to MAX_BEAT_SECONDS — a forged large elapsedMs cannot
  // inflate estimates beyond what real heartbeats support.
  const hadBeat = Boolean(session.lastHeartbeatAt);
  const serverDeltaMs = hadBeat
    ? now.getTime() - session.lastHeartbeatAt.getTime()
    : 0;
  const clientMs = Number.isFinite(req.body?.elapsedMs)
    ? req.body.elapsedMs
    : Infinity;
  // First heartbeat credits nothing — there is no prior interval yet.
  const creditedMs = hadBeat
    ? Math.min(serverDeltaMs, clientMs, MAX_BEAT_SECONDS * 1000)
    : 0;
  const deltaSeconds = Math.max(0, creditedMs) / 1000;

  const visible = req.body?.visible !== false;
  const playing = req.body?.playing === true;
  const inQuiz = req.body?.inQuiz === true;

  session.heartbeatCount += 1;
  session.lastHeartbeatAt = now;
  session.activeSecondsEstimate += deltaSeconds;
  if (visible) session.foregroundSecondsEstimate += deltaSeconds;
  else session.idleSeconds += deltaSeconds;
  if (playing) session.playerSeconds += deltaSeconds;
  if (inQuiz) session.quizSeconds += deltaSeconds;

  // Stale-session expiry: silence >10min closes the window instead of
  // letting a later heartbeat inflate the estimate retroactively.
  if (hadBeat && serverDeltaMs > HEARTBEAT_STALE_MS) {
    session.status = 'ended';
    session.endReason = 'timeout';
    session.endedAt = now;
    session.dataQuality = 'partial';
  }

  await session.save();
  if (session.status === 'ended' && session.endReason === 'timeout') {
    recordSessionAggregate(session);
  }
  res.json({ success: true, session });
});

/* ------------------------------------------------------------------ */
/*  POST /api/learning/sessions/:id/end                                */
/* ------------------------------------------------------------------ */

export const endSession = asyncHandler(async (req, res) => {
  const { identity } = await ascContext(req);
  const session = await findOwnedSessionOr404(req.params.id, identity._id);
  if (session.status === 'active') {
    session.status = 'ended';
    session.endReason = req.body?.reason ?? 'explicit';
    session.endedAt = new Date();
    await session.save();
    recordSessionAggregate(session);
  }
  res.json({ success: true, session });
});

/* ------------------------------------------------------------------ */
/*  ASC learner read endpoints (Phase 3 — minimal course outline)      */
/* ------------------------------------------------------------------ */

const LESSON_OUTLINE_FIELDS =
  'title type videoUrl youtubeVideoId videoProvider duration order isFreePreview content sectionId';

/**
 * GET /api/learning/context — classroom + course outline for the ASC
 * learner. Returns only published-course content; drafts/archived
 * courses are invisible to learners.
 */
export const getLearningContext = asyncHandler(async (req, res) => {
  const { classroom } = await ascContext(req);
  const [course, sections] = await Promise.all([
    Course.findById(classroom.courseId)
      .select('title slug description thumbnail status instructor')
      .lean(),
    Section.find({ courseId: classroom.courseId })
      .sort({ order: 1 })
      .select('title order')
      .lean(),
  ]);
  // Learners see published courses; the owning instructor may preview
  // their own draft/rejected course inside their classroom.
  const isOwnerPreview =
    course &&
    classroom.instructor &&
    course.instructor?.equals(classroom.instructor);
  if (!course || (course.status !== 'published' && !isOwnerPreview)) {
    throw ApiError.notFound('Course is not available.');
  }

  const sectionIds = sections.map((s) => s._id);
  const lessons = await Lesson.find({ sectionId: { $in: sectionIds } })
    .sort({ order: 1 })
    .select(LESSON_OUTLINE_FIELDS)
    .lean();

  const bySection = new Map();
  for (const l of lessons) {
    const key = l.sectionId.toString();
    if (!bySection.has(key)) bySection.set(key, []);
    bySection.get(key).push({
      _id: l._id,
      title: l.title,
      type: l.type,
      duration: l.duration ?? null,
      isFreePreview: Boolean(l.isFreePreview),
      hasVideo:
        l.type === 'video' &&
        Boolean(l.videoUrl || (l.videoProvider === 'youtube' && l.youtubeVideoId)),
    });
  }

  res.json({
    success: true,
    context: {
      classroom: {
        _id: classroom._id,
        title: classroom.title,
        status: classroom.status,
      },
      course: {
        _id: course._id,
        title: course.title,
        slug: course.slug,
        description: course.description,
        thumbnail: course.thumbnail ?? null,
      },
      sections: sections.map((s) => ({
        _id: s._id,
        title: s.title,
        order: s.order,
        lessons: bySection.get(s._id.toString()) ?? [],
      })),
    },
  });
});

/**
 * GET /api/learning/lessons/:lessonId — lesson content for the ASC
 * learner. The lesson must belong to the classroom's course.
 */
export const getAscLesson = asyncHandler(async (req, res) => {
  const { classroom } = await ascContext(req);
  const lesson = await Lesson.findById(req.params.lessonId).lean();
  if (!lesson || !lesson.courseId?.equals(classroom.courseId)) {
    throw ApiError.notFound('Lesson not found.');
  }
  // Same visibility rule as getLearningContext — learners must not pull
  // lesson content for unpublished courses through the direct endpoint.
  const course = await Course.findById(classroom.courseId)
    .select('status instructor')
    .lean();
  const isOwnerPreview =
    course &&
    classroom.instructor &&
    course.instructor?.equals(classroom.instructor);
  if (!course || (course.status !== 'published' && !isOwnerPreview)) {
    throw ApiError.notFound('Course is not available.');
  }
  const [section, quiz] = await Promise.all([
    Section.findById(lesson.sectionId).select('title order').lean(),
    lesson.hasQuiz
      ? Quiz.findOne({ lessonId: lesson._id }).select('_id title').lean()
      : Promise.resolve(null),
  ]);
  res.json({
    success: true,
    lesson: {
      quiz: quiz ? { _id: quiz._id, title: quiz.title } : null,
      _id: lesson._id,
      courseId: lesson.courseId,
      sectionId: lesson.sectionId,
      sectionTitle: section?.title ?? '',
      title: lesson.title,
      type: lesson.type,
      videoUrl: lesson.type === 'video' ? lesson.videoUrl : '',
      videoProvider: lesson.videoProvider,
      youtubeVideoId: lesson.youtubeVideoId ?? null,
      duration: lesson.duration ?? null,
      order: lesson.order,
      content: lesson.type === 'text' ? lesson.content : '',
    },
  });
});

export default {
  startSession,
  batchEvents,
  heartbeat,
  endSession,
  getLearningContext,
  getAscLesson,
};
