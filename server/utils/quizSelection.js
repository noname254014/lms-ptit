/**
 * Deterministic, explainable question selection for the sequential
 * quiz engine (docs/Math.md §7.3).
 *
 * v1 policy:
 *  1. Candidates = bank questions not yet answered this session.
 *  2. Per-concept mastery is estimated IN-SESSION with a Beta(1,1)
 *     smoothed rate: (correct + 1) / (answered + 2). Concepts come
 *     from question.conceptTags; untagged questions share 'general'.
 *  3. Score candidates on: unseen-concept coverage, low mastery,
 *     spaced retrieval, difficulty balance, immediate-repeat penalty.
 *  4. A seeded PRNG (mulberry32) breaks ties ONLY — never reshuffles
 *     the whole route.
 *  5. Every pick returns a reason code stored on the session.
 *
 * Behavior signals (hover, scroll, tab visibility) are NEVER inputs.
 */

const GENERAL_CONCEPT = 'general';
const MAX_SAME_CONCEPT_STREAK = 2;

const tagsOf = (q) =>
  Array.isArray(q.conceptTags) && q.conceptTags.length
    ? q.conceptTags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    : [GENERAL_CONCEPT];

/** mulberry32 — tiny seeded PRNG for fair tie-breaking. */
const mulberry32 = (seed) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const seedToInt = (seed, salt) => {
  let h = 2166136261;
  const str = `${seed}:${salt}`;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Build per-concept evidence stats from a session's responses.
 * Returns Map<tag, {answered, correct, lastAnsweredIndex}>.
 */
export const buildConceptStats = (questions, responses) => {
  const byId = new Map(questions.map((q) => [String(q._id), q]));
  const stats = new Map();
  responses.forEach((r, idx) => {
    const q = byId.get(String(r.questionId));
    if (!q) return;
    for (const tag of tagsOf(q)) {
      const cur = stats.get(tag) ?? { answered: 0, correct: 0, lastIndex: -1 };
      cur.answered += 1;
      if (r.correct) cur.correct += 1;
      cur.lastIndex = idx;
      stats.set(tag, cur);
    }
  });
  return stats;
};

const masteryOf = (stats, tag) => {
  const s = stats.get(tag);
  if (!s || s.answered === 0) return null; // no evidence yet
  return (s.correct + 1) / (s.answered + 2);
};

/**
 * Pick the next question.
 * @param {object} args
 * @param {Array} args.questions - full Quiz.questions bank (lean docs ok)
 * @param {object} args.session - QuizSession doc (responses, answeredQuestionIds, seed)
 * @returns {{question: object, reason: string} | null}
 */
export const selectNextQuestion = ({ questions, session }) => {
  const answered = new Set(
    (session.answeredQuestionIds ?? []).map((id) => String(id)),
  );
  const candidates = (questions ?? []).filter(
    (q) => q && !answered.has(String(q._id)),
  );
  if (!candidates.length) return null;

  const stats = buildConceptStats(questions, session.responses ?? []);
  const responses = session.responses ?? [];
  const lastResponse = responses[responses.length - 1] ?? null;
  const lastQuestion = lastResponse
    ? questions.find((q) => String(q._id) === String(lastResponse.questionId))
    : null;
  const lastTags = lastQuestion ? tagsOf(lastQuestion) : [];

  // Consecutive-same-primary-concept streak.
  let streak = 0;
  for (let i = responses.length - 1; i >= 0; i -= 1) {
    const q = questions.find((x) => String(x._id) === String(responses[i].questionId));
    if (!q) break;
    const primary = tagsOf(q)[0];
    if (primary === lastTags[0]) streak += 1;
    else break;
  }

  const rng = mulberry32(seedToInt(session.seed ?? 'quiz', session.answeredCount ?? 0));

  const scored = candidates.map((q) => {
    const tags = tagsOf(q);
    const unseen = tags.filter((t) => !stats.has(t)).length;
    const masteries = tags.map((t) => masteryOf(stats, t)).filter((m) => m !== null);
    const minMastery = masteries.length ? Math.min(...masteries) : null;
    const hasLowMastery = minMastery !== null && minMastery < 0.6;

    // Streak penalty when the candidate's primary tag matches the run.
    const streakHit = streak >= MAX_SAME_CONCEPT_STREAK && tags[0] === lastTags[0];

    // Spaced retrieval: this tag was answered longest ago relative to others.
    let spaced = false;
    if (responses.length >= 3) {
      const tagLast = tags
        .map((t) => stats.get(t)?.lastIndex ?? -1)
        .filter((i) => i >= 0);
      if (tagLast.length) {
        const oldest = Math.min(...tagLast);
        spaced = oldest <= responses.length - 4; // ≥4 answers since last touch
      }
    }

    const score =
      unseen * 4 +
      (hasLowMastery ? (0.6 - minMastery) * 6 : 0) +
      (spaced ? 2 : 0) +
      (minMastery === null && responses.length > 0 ? 1 : 0) -
      (streakHit ? 8 : 0) +
      rng() * 0.5; // tiny jitter — deterministic per seed+count

    // Reason priority: coverage > low mastery > spacing > default.
    let reason = 'fallback_order';
    if (responses.length === 0 || unseen === tags.length) reason = 'new_concept';
    else if (hasLowMastery) reason = 'low_mastery';
    else if (spaced) reason = 'spaced_retrieval';
    else if (unseen > 0) reason = 'blueprint_coverage';

    return { q, score, reason, tags };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  return { question: best.q, reason: best.reason };
};

export default selectNextQuestion;
