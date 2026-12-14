/**
 * Learning telemetry service — wraps `/api/learning/*` (docs/Math.md §11).
 * All calls carry the short-lived ASC token from utils/ascSession.js;
 * identity fields are resolved server-side and never sent by the client.
 */

import { ascRequest } from './classroom.service.js';
import { getAscSession } from '../utils/ascSession.js';

const token = () => getAscSession()?.token;

export const getLearningContext = () =>
  ascRequest('/learning/context', { token: token() });

export const getAscLesson = (lessonId) =>
  ascRequest(`/learning/lessons/${lessonId}`, { token: token() });

export const startLearningSession = (payload = {}) =>
  ascRequest('/learning/sessions', { method: 'POST', token: token(), body: payload });

export const sendLearningEvents = (events) =>
  ascRequest('/learning/events/batch', {
    method: 'POST',
    token: token(),
    body: { events },
  });

export const sendHeartbeat = (sessionId, payload = {}) =>
  ascRequest(`/learning/sessions/${sessionId}/heartbeat`, {
    method: 'POST',
    token: token(),
    body: payload,
  });

export const endLearningSession = (sessionId, reason = 'explicit') =>
  ascRequest(`/learning/sessions/${sessionId}/end`, {
    method: 'POST',
    token: token(),
    body: { reason },
  });

/* --------------------- sequential quiz (Math.md §7) --------------------- */

export const startQuizSession = (quizId, payload = {}) =>
  ascRequest(`/learning/quizzes/${quizId}/sessions`, {
    method: 'POST',
    token: token(),
    body: payload,
  });

export const getQuizCurrent = (sessionId) =>
  ascRequest(`/learning/quiz-sessions/${sessionId}/current`, { token: token() });

export const submitQuizAnswer = (sessionId, payload) =>
  ascRequest(`/learning/quiz-sessions/${sessionId}/answer`, {
    method: 'POST',
    token: token(),
    body: payload,
  });

export const finishQuizSession = (sessionId) =>
  ascRequest(`/learning/quiz-sessions/${sessionId}/finish`, {
    method: 'POST',
    token: token(),
    body: {},
  });

export const getQuizSessionSummary = (sessionId) =>
  ascRequest(`/learning/quiz-sessions/${sessionId}/summary`, { token: token() });
