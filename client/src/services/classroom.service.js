/**
 * Classroom service — wraps `/api/classrooms/*` (docs/Math.md §11).
 *
 * Two auth contexts share this file:
 *   - Teacher endpoints use the normal axios instance (user JWT).
 *   - ASC learner endpoints (`activate`, `identity/*`) either run
 *     anonymously (`activate`) or need the short-lived ASC token passed
 *     explicitly via `ascRequest` (kept OUT of the shared axios
 *     instance so user refresh-token logic never touches it).
 */

import api from '../api/axios.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const BASE = '/classrooms';

/* ------------------------------ teacher ------------------------------ */

export const listMyClassrooms = async (params = {}) => {
  const { data } = await api.get(`${BASE}/mine`, { params });
  return data;
};

export const createClassroom = async (payload) => {
  const { data } = await api.post(BASE, payload);
  return data;
};

export const getClassroom = async (id) => {
  const { data } = await api.get(`${BASE}/${id}`);
  return data;
};

export const updateClassroom = async (id, updates) => {
  const { data } = await api.patch(`${BASE}/${id}`, updates);
  return data;
};

export const importRoster = async (classroomId, rows) => {
  const { data } = await api.post(`${BASE}/${classroomId}/roster/import`, { rows });
  return data;
};

export const issueCredentials = async (classroomId, identityId, kind) => {
  const { data } = await api.post(`${BASE}/${classroomId}/credentials/issue`, {
    identityId,
    ...(kind ? { kind } : {}),
  });
  return data;
};

export const revokeIdentity = async (classroomId, identityId, { reason, reissue } = {}) => {
  const { data } = await api.post(
    `${BASE}/${classroomId}/identities/${identityId}/revoke`,
    { reason, reissue },
  );
  return data;
};

/* -------------------------------- ASC --------------------------------- */

export const ascRequest = async (path, { method = 'GET', token, body } = {}) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message ?? `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
};

export const ascActivate = (payload) =>
  ascRequest(`${BASE}/activate`, { method: 'POST', body: payload });

export const ascChallenge = (token) =>
  ascRequest(`${BASE}/identity/challenge`, { method: 'POST', token, body: {} });

export const ascVerify = (token, { nonce, signature }) =>
  ascRequest(`${BASE}/identity/verify`, {
    method: 'POST',
    token,
    body: { nonce, signature },
  });

/* ------------------------- Teacher analytics --------------------------- */

export const getClassroomAnalyticsOverview = async (classroomId) => {
  const { data } = await api.get(`${BASE}/${classroomId}/analytics/overview`);
  return data;
};

export const getLearnerReport = async (classroomId, identityId) => {
  const { data } = await api.get(
    `${BASE}/${classroomId}/analytics/learners/${identityId}`,
  );
  return data;
};

export const getConceptReport = async (classroomId) => {
  const { data } = await api.get(`${BASE}/${classroomId}/analytics/concepts`);
  return data;
};
