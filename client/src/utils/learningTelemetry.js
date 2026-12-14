/**
 * Learning telemetry tracker — client-side event queue for ASC learners
 * (docs/Math.md §5.3–5.5).
 *
 * Rules implemented here:
 *  - Events carry a client-generated eventId (uuid) + monotonic
 *    clientSequence per session → server retries are idempotent.
 *  - Batches flush every FLUSH_MS, on visibility→hidden, and on
 *    pagehide (sendBeacon-style keepalive fetch).
 *  - Queue is bounded (MAX_QUEUE); oldest events drop first — never
 *    let an offline backlog overwrite newer state.
 *  - Heartbeat every HEARTBEAT_MS reports visible/playing/inQuiz so
 *    the server can bound active-time estimates.
 *  - NO raw pointer/keyboard/scroll streams — callers pass only the
 *    coarse catalogue events.
 */

import {
  endLearningSession,
  sendHeartbeat,
  sendLearningEvents,
  startLearningSession,
} from '../services/learning.service.js';

const FLUSH_MS = 15_000;
const HEARTBEAT_MS = 30_000;
const MAX_QUEUE = 200;
const SCHEMA_VERSION = 1;

const uuid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

class Tracker {
  constructor() {
    this.sessionId = null;
    this.queue = [];
    this.seq = 0;
    this.flushTimer = null;
    this.heartbeatTimer = null;
    this.state = { visible: true, playing: false, inQuiz: false };
    this.unloaded = false;
    this._onVisibility = () => this._handleVisibility();
    this._onPageHide = () => this._handlePageHide();
  }

  /** Start a learning session for a lesson (or null). */
  async start({ lessonId = null, clientSessionId = null } = {}) {
    if (this.sessionId) return this.sessionId;
    try {
      const res = await startLearningSession({
        lessonId,
        clientSessionId: clientSessionId ?? uuid(),
      });
      this.sessionId = res?.session?._id ?? null;
      if (this.sessionId) this._arm();
      return this.sessionId;
    } catch {
      return null; // telemetry must never break learning
    }
  }

  _arm() {
    if (this.flushTimer) return;
    this.flushTimer = setInterval(() => this.flush(), FLUSH_MS);
    this.heartbeatTimer = setInterval(() => this._beat(), HEARTBEAT_MS);
    document.addEventListener('visibilitychange', this._onVisibility);
    window.addEventListener('pagehide', this._onPageHide);
  }

  setState(patch = {}) {
    const prev = { ...this.state };
    this.state = { ...this.state, ...patch };
    if (patch.visible !== undefined && patch.visible !== prev.visible) {
      this.track('visibility_changed', {
        visible: this.state.visible,
      });
    }
  }

  /** Queue one catalogue event. */
  track(eventType, payload = {}, extra = {}) {
    if (this.unloaded) return;
    this.queue.push({
      eventId: uuid(),
      schemaVersion: SCHEMA_VERSION,
      eventType,
      clientSequence: ++this.seq,
      clientOccurredAt: new Date().toISOString(),
      learningSessionId: this.sessionId,
      lessonId: extra.lessonId ?? null,
      payload,
      provenance: { source: 'web' },
      dataQuality: 'complete',
    });
    if (this.queue.length > MAX_QUEUE) {
      this.queue.splice(0, this.queue.length - MAX_QUEUE);
    }
  }

  async flush() {
    if (!this.sessionId || !this.queue.length) return;
    const batch = this.queue.splice(0, 100);
    try {
      await sendLearningEvents(batch);
    } catch {
      // Requeue at the front (bounded) — offline bursts must not lose
      // the most recent evidence, but the cap prevents unbounded growth.
      this.queue = [...batch, ...this.queue].slice(-MAX_QUEUE);
    }
  }

  async _beat() {
    if (!this.sessionId) return;
    try {
      await sendHeartbeat(this.sessionId, {
        elapsedMs: HEARTBEAT_MS,
        visible: this.state.visible,
        playing: this.state.playing,
        inQuiz: this.state.inQuiz,
      });
    } catch {
      /* heartbeat failures are non-fatal; next beat retries */
    }
  }

  _handleVisibility() {
    const visible = document.visibilityState === 'visible';
    this.setState({ visible });
    if (!visible) this.flush();
  }

  _handlePageHide() {
    this.unloaded = true;
    this.track('learning_session_ended', { reason: 'page_close' });
    // keepalive lets the request outlive the page.
    const batch = this.queue.splice(0, this.queue.length);
    if (batch.length && this.sessionId) {
      sendLearningEvents(batch).catch(() => {});
    }
    if (this.sessionId) {
      endLearningSession(this.sessionId, 'page_close').catch(() => {});
    }
  }

  /** Explicit end (navigation within SPA). */
  async end(reason = 'explicit') {
    this.track('learning_session_ended', { reason });
    await this.flush();
    if (this.sessionId) {
      try {
        await endLearningSession(this.sessionId, reason);
      } catch {
        /* non-fatal */
      }
    }
    this._teardown();
    this.sessionId = null;
  }

  _teardown() {
    if (this.flushTimer) clearInterval(this.flushTimer);
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    this.flushTimer = this.heartbeatTimer = null;
    document.removeEventListener('visibilitychange', this._onVisibility);
    window.removeEventListener('pagehide', this._onPageHide);
  }
}

export const learningTracker = new Tracker();
export default learningTracker;
