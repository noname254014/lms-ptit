# Learning Analytics & Adaptive Question System

> **Project:** Lumen LMS (MERN)
> **Document:** `docs/Math.md`
> **Version:** 2.0 — ORACLE Learning Intelligence Engine
> **Status:** Proposed target specification — not yet implemented
> **Supersedes:** The original `docs/Math.md` gameplay / ORACLE proposal
> **Implementation rule:** Extend the existing codebase. Do not rebuild the LMS or replace working authentication, course authoring, moderation, enrollment, quiz grading, or deployment flows without a demonstrated technical reason.
> **Authoritative update:** Sections 16–30 add the ORACLE mathematical architecture from `Math(1).md`. Where an earlier v1 heuristic conflicts with a v2 model described below, use the v2 rule only after its required data-quality and validation gates pass. Keep the transparent v1 fallback available.

---

## 1. Mission and product direction

Transform the current LMS into a **classroom learning analytics system** that lets instructors understand both learning outcomes and the process that produced them.

The system must answer questions such as:

- How much active study time did a learner spend, and how is that time distributed across days and lessons?
- Which parts of a YouTube lesson were played, skipped, paused, or revisited?
- Which concepts does the learner appear to understand, misunderstand, or have insufficient evidence for?
- How does the learner respond to each question: correctness, response time, answer revisions, repeated attempts, and improvement over time?
- Which learners may benefit from support, and which exact observations justify that suggestion?
- How does the class perform by concept, lesson, question difficulty, and learning activity?

The product is a **decision-support tool for teachers**, not an automated judge of a student's effort, honesty, attention, intelligence, or final academic grade.

### 1.1 Replace gameplay with assessment

Remove the game mechanics in the original Math proposal. The learning experience must not include:

- Randomized or maze-like video routes presented as a game.
- Hidden checkpoints that appear as surprise game events.
- XP, coins, badges, levels, leaderboards, streak rewards, quests, or unlock animations as the core learning mechanism.
- Learning Passport or completion receipts presented as rewards.
- Student-facing integrity scores or a game-like anti-cheat score.

Replace them with **one-question-at-a-time, data-informed quizzes**. The question engine chooses an appropriate next question from instructor-authored material using the learner's previous answers, concept-level evidence, and the teacher's assessment blueprint. The interface remains a normal learning and assessment interface.

### 1.2 Preserve useful foundations from the original proposal

Retain these ideas, with the limitations stated below:

- **Anonymous Student Credential (ASC):** a class-scoped pseudonymous identity so a teacher can issue a credential without requiring every learner to create a conventional username/password account.
- **One-time activation and recovery:** credentials are high-entropy, single-use, revocable, and recoverable through a separate recovery procedure.
- **Browser key binding:** Web Crypto can create a non-extractable private key stored in IndexedDB; this raises the cost of credential copying but does not prove a human identity or protect a compromised browser.
- **One-time server challenges:** nonce-based signatures can prevent simple replay of an activation/session proof.
- **Append-only learning history:** preserve original learning events and assessment submissions as evidence. A cryptographic hash chain is optional future hardening, not a student reward or a prerequisite for v1.
- **Human review:** anomalous behavior is a prompt to inspect evidence, never automatic proof of misconduct.

---

## 2. Existing project baseline — read before implementation

The current repository is already a working MERN LMS. New work must conform to its conventions and use its current models and middleware wherever possible.

### 2.1 Stack and boundaries

| Area | Existing implementation | Target rule |
|---|---|---|
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 4 | Add pages/components to the existing SPA. |
| API | Node.js 20+, Express 5 | Add REST route groups; do not create microservices for v1. |
| Database | MongoDB with Mongoose 9 | Add collections/indexes through Mongoose models. |
| Authentication | JWT access token in memory; rotating refresh token in HttpOnly cookie | Keep for instructors/admins and legacy student accounts. Add a separate ASC session flow for classroom learners. |
| Authorization | `protect`, `adminOnly`, `instructorOrAdmin`, ownership checks | Every classroom and report endpoint must enforce class ownership or membership. |
| Media | Cloudinary signed upload; `Lesson.videoProvider` includes `cloudinary`, `youtube`, `vimeo` | Keep Cloudinary for images and legacy media. Add playlist import and structured YouTube metadata. |
| Quiz | One `Quiz` per `Lesson`; 1–50 embedded MCQ questions; server-side `QuizAttempt` grading | Preserve the existing grading boundary and extend it for sequential questions and ASC learners. |
| Progress | `Enrollment` links `User` to `Course`; completion is lesson-based | Do not force ASC learners into `Enrollment`; introduce class-scoped membership and progress. |
| Analytics | `client/src/utils/analytics.js` is a no-op wrapper for Plausible/Umami when disabled | Do not use public website analytics as the learning-event database. Implement first-party educational telemetry. |

### 2.2 Existing MongoDB models

- `User.model.js`: `student`, `instructor`, and `admin` accounts, password hash, preferences, verification and security fields.
- `Course.model.js`: course content/metadata, instructor owner, moderation status, denormalized lesson/enrollment counters.
- `Section.model.js`: ordered course sections.
- `Lesson.model.js`: video or text lesson; provider enum already includes YouTube and Vimeo; current video URL and Cloudinary public ID fields remain in use.
- `Enrollment.model.js`: traditional `(userId, courseId)` enrollment and lesson completion.
- `Quiz.model.js`: one quiz attached to a lesson, with an embedded question array and private answer key.
- `QuizAttempt.model.js`: server-graded attempt for a logged-in `User`, including score, duration, and a tab-switch counter.

### 2.3 Existing implementation facts that must not be mistaken for completed features

1. `LessonModal.jsx` already exposes Cloudinary, YouTube, and Vimeo source selection. YouTube/Vimeo currently accept a URL for a single lesson.
2. `VideoDropzone.jsx` uploads files to Cloudinary. The current repository does **not** provide the complete teacher workflow for importing, snapshotting, and synchronizing a YouTube playlist into lesson records.
3. `LessonPlayerPage.jsx` uses `react-player`. For accurate playlist position and playback telemetry, implement a dedicated YouTube IFrame API adapter or prove that the existing wrapper exposes all required player methods/events.
4. `client/src/utils/analytics.js` forwards generic website events to Plausible/Umami if configured. It does not persist per-learner lesson, question, hover, or playback events in MongoDB.
5. Student quiz payloads already hide `correctIndex` and `explanation`; `QuizAttempt` recalculates scores on the server. Never move answer-key grading to the browser.
6. The existing quiz is submitted as an answer array. A one-question-at-a-time flow requires a server-side quiz-session state machine; it must not be simulated by sending the full answer key to React.
7. The existing `Enrollment` requires `userId`. Do not insert fake `User` records for ASC learners or weaken the current required constraint without a migration and backward-compatibility plan.
8. `tabSwitches` is an integrity signal, not a verdict. Continue to avoid automatic failure based on visibility changes.

### 2.4 Existing lifecycle

The current course status values are `draft`, `pending`, `published`, `rejected`, and `archived`. The instructor authors content; an admin reviews publication. Keep this lifecycle for the public LMS catalog. A new private `Classroom` has its own lifecycle and can reference a course that is not publicly listed.

---

## 3. Domain model and identity

### 3.1 Separate course content from a teaching class

Use two distinct concepts:

- **Course:** reusable curriculum/content, implemented by the existing `Course`, `Section`, `Lesson`, and `Quiz` models.
- **Classroom:** a specific instructor-led cohort/semester that uses a course, has its own roster and dates, and owns the ASC learner identities and class reports.

A teacher can reuse one course for several classrooms. A classroom does not need to make its underlying course publicly discoverable.

### 3.2 Anonymous Student Credential (ASC)

ASC is a pseudonymous, class-scoped learner identity — not a promise of anonymity from the teacher. The teacher needs a roster mapping to know which real student a class identity represents.

**Teacher flow**

1. Teacher creates a classroom or selects an existing course.
2. Teacher imports a roster CSV or adds learners manually. Minimum fields: display name or roster label; an institutional/student code is optional.
3. Backend generates a random class-scoped identity for each roster row.
4. Backend creates a one-time activation secret and a separate recovery secret. Store only secret hashes; show/download raw QR activation cards once.
5. Teacher prints or distributes the cards privately. The application must not expose one learner's activation card to another learner.

**Learner activation flow**

1. Learner opens the class activation URL and scans/enters the activation code.
2. Browser creates an ECDSA P-256 key pair with Web Crypto. The private key is non-extractable and stored as a `CryptoKey` in IndexedDB where supported.
3. Browser sends the public key and activation proof. Backend atomically consumes the one-time activation secret and stores the public key/fingerprint.
4. Backend issues a short-lived ASC access token held in memory. On reload/renewal, the browser signs a fresh server nonce with the registered private key.
5. If the browser profile is lost, learner uses the separate recovery secret; the teacher can revoke the old key and issue a replacement credential.

**Security requirements**

- Generate activation and recovery secrets with a cryptographically secure RNG, e.g. `crypto.randomBytes(32)`; never derive them from names, student codes, timestamps, or `Math.random()`.
- Store a one-way hash of each high-entropy secret, not the raw secret.
- Activation is atomic and single-use. Enforce with a unique credential identifier and a conditional update/transaction.
- Challenge nonce: at least 128 bits of entropy, single-use, short expiry, and bound to `classroomId`, `studentIdentityId`, `sessionId`, and operation.
- Sign a canonical byte/string representation; reject wrong class, wrong identity, expired nonce, reused nonce, revoked key, and invalid signature.
- Keep private key material out of server logs, browser localStorage, URL parameters, analytics events, and exported reports.
- Use HTTPS. Do not describe device binding as biometric identity or proof that the named student is physically present.
- A person using an already unlocked activated device can still act as that learner. Shared devices and credential handover remain residual risks.

### 3.3 Identity privacy boundaries

- Pseudonyms are unique **within a classroom**, not globally. Do not create a permanent cross-course activity identifier unless the institution explicitly requires it.
- The instructor can see the mapping between the class roster and the pseudonymous identity.
- Store only the minimum personal data required for teaching and support. Avoid collecting national ID numbers, home addresses, private messages, or personal-device fingerprints.
- If no student code is required, do not request one. If duplicate detection is needed, consider a keyed HMAC of the roster code rather than storing the raw code in the analytics collection.

---

## 4. YouTube playlist and video lessons

### 4.1 Teacher authoring workflow

Add an **Import YouTube playlist** action to the existing curriculum/course builder.

1. Teacher pastes a playlist URL or playlist ID. Individual video URLs must also be supported.
2. Backend parses and validates the host and ID. Do not accept arbitrary iframe HTML or arbitrary embed URLs.
3. Backend retrieves playlist item metadata using the YouTube Data API when configured. Keep the API key on the server only. Public/unlisted playlist item listing is available without OAuth; private playlist access requires the appropriate owner authorization.
4. Backend presents a preview: title, video ID, playlist order, available duration/metadata, and import warnings.
5. Teacher selects the destination section, confirms the order, and imports.
6. Each imported video becomes a `Lesson` record with a stable snapshot of the `youtubeVideoId`, source playlist ID, playlist-item ID, title, and order. Attach the lesson's question bank to that lesson.
7. Playlist changes must not silently rewrite a published course or invalidate historical learning evidence. Use an explicit **Sync playlist** action that previews additions, removals, and reordering before applying a new curriculum version.

### 4.2 Playback implementation

- Embed the video using YouTube's supported player, preferably the privacy-enhanced embed host `youtube-nocookie.com` where compatible with the required player API.
- Use the official YouTube IFrame Player API for events and state. Relevant methods include `getPlayerState()`, `getCurrentTime()`, `getDuration()`, `getPlaylist()`, and `getPlaylistIndex()`.
- `autoplay` defaults to `0`. Playback must begin from an intentional learner action.
- Store YouTube IDs and metadata, not video bytes. Never download, proxy, or re-host YouTube video content in Cloudinary.
- Do not claim that embedding prevents sharing, recording, downloading by third parties, or viewing outside the LMS. YouTube playback is not DRM.
- Handle unavailable, removed, private, region-restricted, age-restricted, or embedding-disabled videos with a useful teacher/student error state.
- Use captions where available and provide keyboard-accessible player controls and an alternative text/reading path when the lesson supports one.

### 4.3 YouTube source fields

Add structured fields to `Lesson` without deleting existing fields:

```js
{
  videoProvider: 'youtube',
  videoUrl: 'https://www.youtube.com/watch?v=VIDEO_ID', // compatibility/canonical URL
  youtubeVideoId: 'VIDEO_ID',
  youtubePlaylistId: 'PLAYLIST_ID',
  youtubePlaylistItemId: 'PLAYLIST_ITEM_ID',
  sourceRevision: 1,
  duration: 1234
}
```

`videoPublicId` remains empty for YouTube lessons. Keep it for existing Cloudinary assets until migration and retention checks are complete. `videoProvider` remains an enum and is validated against a normalized ID/host rather than arbitrary user-supplied embed code.

---

## 5. Learning telemetry: event-based, not surveillance-based

### 5.1 Design goals

Learning events must support teacher reports and longitudinal analysis while minimizing data collection. The system records **what happened in the learning interface**, not what a person is thinking.

Separate these concepts:

- **Wall-clock time:** elapsed time between opening and leaving a page.
- **Observed active time:** estimated time while the page is visible and a valid activity signal/heartbeat is present.
- **Video playback time:** media timeline coverage and player state.
- **Assessment time:** time from a question being rendered to answer submission, with visibility and inactivity caveats.

Never label any one of these as a precise measure of attention, effort, or comprehension.

### 5.2 Event envelope

Every event should include a compact, versioned envelope:

```json
{
  "eventId": "client-generated-uuid",
  "schemaVersion": 1,
  "classroomId": "...",
  "studentIdentityId": "...",
  "learningSessionId": "...",
  "courseId": "...",
  "lessonId": "...",
  "quizId": null,
  "questionId": null,
  "eventType": "video_progress_sample",
  "clientSequence": 12,
  "clientOccurredAt": "ISO-8601",
  "receivedAt": "server timestamp",
  "payload": {}
}
```

`receivedAt` is authoritative for persistence and ordering tie-breaks. Treat client clocks as untrusted. Validate class membership, identity, field allowlists, payload size, and event-type schema on the server.

### 5.3 Event catalogue

| Domain | Event | Minimum useful payload |
|---|---|---|
| Session | `learning_session_started` | session ID, lesson ID, client/app version |
| Session | `learning_heartbeat` | sequence number, page visible state, coarse activity state |
| Session | `learning_session_ended` | reason: explicit leave, timeout, page close if known |
| Page | `lesson_opened` | lesson ID, section ID, source type |
| Page | `lesson_left` | lesson ID, last media position, visibility state |
| Page | `scroll_milestone` | coarse bucket such as 25/50/75/100%, not a continuous scroll trace |
| Video | `player_state_changed` | playing/paused/buffering/ended/cued, media position |
| Video | `video_progress_sample` | current time, duration, playback rate, sampled interval |
| Video | `video_seeked` | prior position and target position, with bounded precision |
| Video | `video_replayed` | replayed interval/range |
| Video | `playback_rate_changed` | old/new rate |
| Page | `visibility_changed` | visible/hidden; retain as context only |
| Question | `question_shown` | quiz/session/question IDs, display sequence |
| Question | `question_hover_summary` | target category and aggregated dwell duration |
| Question | `answer_changed` | option index, change sequence; never send answer-key fields |
| Question | `answer_submitted` | selected option, response latency, active view duration |
| Question | `feedback_viewed` | feedback shown timestamp and question ID |
| Support | `help_opened` | help resource type, lesson/concept ID |

Do not emit a high-volume event for every mouse movement, `mousemove`, animation frame, or video time tick.

### 5.4 Mouse, pointer, and hover data

The user explicitly wants to analyze hover and mouse behavior. Implement this narrowly and transparently:

- Measure aggregate hover duration over meaningful interface regions, such as the question stem, an answer option, a hint affordance, transcript/caption area, or a lesson navigation item.
- For a quiz item, keep summaries such as `hoveredTargetCategory`, `hoverDwellMs`, `distinctTargetsHovered`, and optionally `pointerPathLengthBucket` computed in memory.
- If a controlled research experiment later needs pointer trajectories, implement a separate opt-in research mode with an explicit protocol and retention policy. Do not enable raw coordinate capture in ordinary classroom analytics.
- Do not collect typed text, keystroke contents, clipboard contents, screenshots, camera, microphone, or cross-site browsing history.
- A long hover may reflect reading, disability/accessibility settings, an idle cursor, device touch behavior, or UI confusion. It is not a direct measure of confusion or attention.
- Mouse signals must never determine quiz correctness, final grades, class rank, or disciplinary decisions.

### 5.5 Sampling and data-quality rules

- Sample video progress at a coarse interval (recommended initial target: 10–20 seconds) and on significant player state changes. Tune after measuring write volume.
- Aggregate hover/scroll/pointer summaries in the browser and batch-send. Do not send 60 Hz pointer streams.
- Use client-generated `eventId` plus a unique index to make retries idempotent.
- Enforce monotonic `clientSequence` per session where possible.
- Clamp client-supplied durations and timestamp offsets. Never trust client values as proof of watch time.
- Mark telemetry as `partial`, `estimated`, or `unavailable` when a browser blocks APIs, an iframe event is unavailable, or the learner is offline.
- Use offline buffering only for non-sensitive events, with a bounded queue and explicit expiry. Do not let old events overwrite newer server state.

---

## 6. Derived learning features and analysis

Do not expose only raw event counts. Compute interpretable features by learner, classroom, lesson, concept, and time window.

### 6.1 Time and study rhythm

- `wallClockSeconds`: elapsed page/session time.
- `observedActiveSeconds`: estimate from visible state plus bounded heartbeat/activity rules.
- `videoPlayingSeconds`: time during confirmed player `playing` state, not the full duration of an open tab.
- `studyDaysInWindow`, `sessionsPerWeek`, `medianSessionLength`, `longestSession`, `interSessionGap`.
- `lateStartOrDeadlineProximity` only when the class has an explicit schedule/deadline.

Report each duration with its measurement definition. Do not add wall-clock, active, and video times as if they were independent quantities.

### 6.2 Video interaction

- `coverageRatio`: union of observed media-time intervals divided by video duration. Union intervals so replaying the same seconds does not inflate unique coverage.
- `replayRatio`: replayed media time divided by unique covered time.
- `seekForwardCount`, `seekBackwardCount`, `pauseCount`, `resumeCount`, `bufferingSeconds`, `playbackRateDistribution`.
- `segmentCoverage`: coverage per coarse video segment (for example, 10% or teacher-defined concept ranges).
- `revisitCount`: number of later sessions returning to a lesson or segment.

The player can report state and media time, but this still does not prove the learner watched the screen or understood the material.

### 6.3 Question and assessment features

Per question:

- correctness determined on the server;
- selected option and distractor frequency;
- first-response latency and active-visible dwell duration;
- answer revision count before submission;
- number of previous exposures to the item/concept;
- whether the learner opened a hint or viewed the explanation;
- change from prior response to later response on an equivalent concept item.

Per learner/concept:

- accuracy across attempts;
- recent accuracy versus historical accuracy;
- difficulty-adjusted performance, if the question bank has reliable difficulty labels;
- evidence count and uncertainty;
- time since last successful retrieval;
- improvement or regression trend.

Response latency is contextual evidence, not a scoring multiplier. Do not automatically classify slow answers as poor performance or fast answers as cheating.

### 6.4 Concept mastery (transparent v1)

Every question should have one or more teacher-assigned `conceptTags`. In v1, use a transparent smoothed accuracy estimate rather than training an opaque deep model from a small class dataset.

For concept `k`:

\[
\hat p_k = \frac{c_k + \alpha}{n_k + \alpha + \beta}
\]

where:

- \(c_k\) = number of correct responses for the concept;
- \(n_k\) = number of scored responses for the concept;
- \(\alpha,\beta\) = prior parameters; begin with \(\alpha=2, \beta=2\) for a neutral Beta prior unless pilot data justify another choice.

Show both the estimate and its evidence count. Example: `0.75 estimated accuracy from 8 responses` is more honest than simply labeling a concept “mastered.”

Later, evaluate Bayesian Knowledge Tracing (BKT) or Deep Knowledge Tracing (DKT) only when the dataset, concept labels, temporal history, and evaluation cohort are adequate. A model must be calibrated and evaluated on held-out learners/time periods before being used for any intervention.

### 6.5 Cohort and question analysis

Teacher reports should include:

- class participation and weekly active-study distributions;
- completion and revisit rates per lesson/video segment;
- class accuracy by concept and question;
- distractor distributions to identify common misconceptions;
- question difficulty discrimination (only after sufficient responses);
- learners with insufficient evidence, not merely learners with low scores;
- differences between first attempt and later attempt performance.

Always show the denominator (`n`) and the selected date range. Suppress or aggregate very small groups when a report could expose an individual learner's data unintentionally.

---

## 7. Sequential, data-informed quiz engine

### 7.1 Teaching model

A quiz remains attached to the lesson as it is today. Its `questions` array becomes the lesson's question bank for the first implementation. Each question can have:

```js
{
  question: String,
  options: [String],
  correctIndex: Number,       // server only
  explanation: String,        // shown only after the response is persisted
  conceptTags: [String],
  difficulty: 1,               // 1..5
  bloomLevel: 'understand',    // remember/understand/apply/analyze/evaluate/create
  videoAnchorStartSeconds: Number,
  videoAnchorEndSeconds: Number,
  version: Number
}
```

The teacher controls the question bank, answer key, explanations, concept tags, difficulty, and intended video segment. A learner must never receive `correctIndex` before submitting that question.

### 7.2 One-question-at-a-time flow

1. Learner opens the lesson quiz.
2. Backend creates a `QuizSession`, validates the class identity, and selects the first question.
3. Client renders exactly one question and its options.
4. Client records bounded timing/interaction summaries for that question.
5. Learner submits one answer. Backend validates session ownership, active question ID, question version, answer index, nonce/idempotency key, and rate limit.
6. Backend grades against the canonical `Quiz` document, persists the response, then returns correctness and the explanation for that submitted question.
7. Backend updates concept evidence and selects the next question from eligible items.
8. Repeat until the teacher-defined question count or assessment blueprint is satisfied.
9. Backend finalizes an immutable `QuizAttempt` and sends the summary.

Do not pre-send the entire adaptive question sequence or correct answer key. The server is authoritative for question selection, timing bounds, answer grading, and attempt finalization.

### 7.3 Data-informed selection policy — deterministic and explainable v1

Selection must respect the teacher's blueprint. The teacher may define target concepts, question count, permitted difficulty range, and minimum coverage per concept.

Recommended initial policy:

1. Filter out inactive, unpublished, already-exhausted, or incompatible items.
2. Prioritize concepts with insufficient recent evidence or low estimated mastery.
3. When there is no history, follow the teacher's coverage and difficulty blueprint; do not pretend to know the learner's ability.
4. After enough answers, select an item for a concept with lower estimated mastery or a longer time since successful retrieval.
5. Choose a difficulty compatible with the blueprint and current evidence. Avoid sudden jumps based on one answer.
6. Prevent immediate repetition of the same item and limit repeated questions on one concept in a row.
7. Use a server-generated random seed only for fair tie-breaking among comparable eligible questions. Do not randomize the entire lesson route or use randomization as gameplay.
8. Store a reason code for every selection, e.g. `new_concept`, `low_mastery`, `spaced_retrieval`, `blueprint_coverage`, `difficulty_balance`.

Behavior signals such as hover dwell, cursor movement, tab visibility, or scroll depth must **not** decide whether an answer is correct. They may be displayed as context or used to offer a support suggestion, never as a grade.

### 7.4 Session and attempt records

Use a mutable `QuizSession` for an in-progress one-question flow and an immutable/finalized `QuizAttempt` for the submitted result.

`QuizSession` minimum fields:

- `classroomId`, `studentIdentityId` or legacy `userId`, `quizId`, `courseId`, `lessonId`;
- `status: in_progress | completed | expired | abandoned`;
- `questionOrder` or server-managed eligible pool snapshot;
- `currentQuestionId`, `responses[]`, `startedAt`, `expiresAt`;
- `selectionReasons[]`, `questionBankVersion`, `blueprintVersion`.

Each response snapshot should include `questionId`, `questionVersion`, selected option, server correctness, `shownAt`, `submittedAt`, bounded response latency, bounded active-visible dwell, revision count, and idempotency/event ID.

`QuizAttempt` final record includes the final response snapshot, score, correct count, total, pass state, participant identity, and finalization timestamp. Extend the existing model carefully so legacy `userId`-based attempts still work.

### 7.5 Teacher feedback and student experience

- Show one question per screen, a clear progress indicator (`Question 2 of 6`), accessible keyboard options, and a visible submit/continue action.
- Provide feedback only after the server has persisted the answer.
- Permit retakes according to the teacher's configuration; preserve attempt history instead of overwriting the previous result.
- Present concept-level recommendations such as “Review pointers before the next lesson,” not game rewards.
- Do not show internal anomaly flags or security implementation details to the learner unless a clear educational purpose requires it.

---

## 8. Instructor analytics and explainable reports

### 8.1 Class overview

The teacher dashboard should show:

- total roster size and activated identities;
- learners with recent activity and learners with insufficient evidence;
- weekly active-study estimates and session distribution;
- lesson/video coverage and revisit patterns;
- quiz completion, average/median score, first-attempt and latest-attempt results;
- concept mastery estimates with evidence counts;
- common wrong options and difficult questions;
- support indicators with the reason and date window.

Do not collapse all metrics into one opaque “student score.”

### 8.2 Individual learner report

A teacher can open one roster member and inspect:

1. Study timeline: sessions, lesson visits, estimated active time, and gaps.
2. Video activity: segment coverage, replay, seek, pause, and revisit timeline.
3. Quiz history: every question, answer, correctness, time, and later improvement.
4. Concept view: estimated mastery, evidence count, last evidence date, and uncertainty.
5. Support history: teacher notes and interventions, with actor/timestamp.

All derived features must link back to the source events or assessment records that produced them.

### 8.3 Explainable support indicators

Initial v1 statuses:

- `insufficient_evidence`: not enough observations to make a reliable summary;
- `on_track`: recent evidence is broadly consistent with the class plan;
- `support_suggested`: a transparent rule indicates that teacher follow-up may help;
- `review_data_quality`: missing/offline/contradictory telemetry makes the report incomplete.

Every support suggestion must show:

- the rule that triggered it;
- the date range and sample size;
- the exact supporting lesson/question/session records;
- known caveats and data-quality flags;
- one possible teacher action (review a concept, send material, ask the learner), not a disciplinary conclusion.

No system status may automatically fail a learner, accuse them of cheating, change an official grade, or deny course access.

### 8.4 Red-team / integrity signals

Use signals only to identify records that may need human inspection:

- overlapping sessions for the same ASC identity;
- impossible event order or a reused nonce;
- large time gaps or jumps inconsistent with the player state;
- repeated identical response sequences across a group, when question exposure and class context are also considered;
- repeated seeks to the end followed by a completion attempt without relevant assessment evidence;
- inconsistent receipt/session/version references.

Shared IP addresses, high tab-switch counts, fast answers, long hover, or slow answers alone are not evidence of misconduct. Never auto-fail on `tabSwitches`.

---

## 9. MongoDB target data model

The complete collection inventory, migration rules, indexes, and delete/retain guidance are specified in `docs/LMS_ARCHITECTURE_DATA_YOUTUBE.md`. This section defines the logical responsibility of the new records.

| Collection | Status | Purpose |
|---|---|---|
| `users` | Keep | Teacher/admin accounts and existing legacy student accounts. |
| `courses` | Keep/extend | Reusable course content and current publication lifecycle. |
| `sections` | Keep | Ordered modules/sections. |
| `lessons` | Extend | Add stable YouTube IDs and playlist source metadata; retain old Cloudinary fields. |
| `enrollments` | Keep | Traditional account-based course enrollment. ASC classroom learners use a separate relationship. |
| `quizzes` | Extend | Teacher-authored question bank and assessment blueprint. |
| `quizattempts` | Extend compatibly | Final server-graded results for legacy accounts and ASC identities. |
| `classrooms` | New | Cohort, teacher owner, course reference, schedule/status/settings. |
| `studentidentities` | New | Pseudonymous roster identity scoped to one classroom. |
| `activationcredentials` | New | Hashed one-time activation/recovery credentials and revocation metadata. |
| `learningsessions` | New | Session boundaries, heartbeat summary, estimated active time. |
| `learningevents` | New | Versioned, idempotent event evidence. |
| `quizsessions` | New | Mutable in-progress sequential quiz state. |
| `learnerdailyaggregates` | New | Rebuildable day-level summary features. |
| `conceptmasteries` | New | Rebuildable per-learner/per-concept estimates and uncertainty. |
| `auditlogs` | New | Teacher/admin actions, credential issuance/revocation, roster changes, and report access. |

Raw events are evidence. Daily aggregates and mastery estimates are materialized views and must be rebuildable from source records where retention policy permits.

---

## 10. Privacy, retention, and governance

- Show learners and teachers a plain-language notice describing event categories, purpose, retention, and who can see the data.
- Separate essential assessment records from optional pointer/hover research telemetry. Provide a configuration/consent path for optional telemetry.
- Collect only fields used by a named teacher-facing analysis. Avoid “collect everything now, decide later.”
- Do not collect raw pointer coordinates in ordinary mode. Aggregate dwell summaries locally.
- Do not collect keyboard text, clipboard, camera, microphone, screenshots, device fingerprint, or external browsing history.
- Provide accessibility accommodations. Keyboard-only, touch, screen-reader, switch-control, and assistive-technology use must not be scored as suspicious.
- Use role/ownership checks for every report and event endpoint. A teacher can access only classrooms they own or are explicitly assigned to.
- Apply a configurable retention policy. Recommended pilot defaults (subject to institutional requirements): incomplete quiz sessions expire after 7 days; raw granular interaction events are retained only for the defined course analytics window (for example, 90–180 days); aggregates and official assessment records follow the institution's academic-record policy. Do not hard-code these examples as legal requirements.
- Provide class closure, export, correction, identity revocation, and deletion/anonymization workflows. Keep audit records for sensitive administrative operations.
- A deletion request must be scoped: remove/revoke identity-linked telemetry where required, preserve records only where an approved academic/audit retention rule permits, and document the outcome.

---

## 11. API surface to add

Use the repository's existing route/controller/validator/service patterns. Route names below are proposed contracts, not existing endpoints.

### Classroom and ASC

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/classrooms` | Instructor creates a classroom from a course. |
| `GET` | `/api/classrooms/mine` | Instructor lists owned classrooms. |
| `GET` | `/api/classrooms/:id` | Instructor reads classroom details. |
| `PATCH` | `/api/classrooms/:id` | Update title, schedule, settings, or status. |
| `POST` | `/api/classrooms/:id/roster/import` | Import roster rows and generate identity records. |
| `POST` | `/api/classrooms/:id/credentials/issue` | Issue or reissue one-time activation cards. |
| `POST` | `/api/classrooms/activate` | Consume an activation credential and register browser public key. |
| `POST` | `/api/classrooms/identity/challenge` | Generate a nonce for session restore/renewal. |
| `POST` | `/api/classrooms/identity/verify` | Verify signed nonce and issue short-lived access token. |
| `POST` | `/api/classrooms/:id/identities/:identityId/revoke` | Revoke key/identity and optionally reissue. |

### YouTube playlist authoring

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/courses/:courseId/youtube-playlists/preview` | Validate and preview a playlist. |
| `POST` | `/api/courses/:courseId/youtube-playlists/import` | Import selected playlist items as lessons. |
| `POST` | `/api/courses/:courseId/youtube-playlists/sync-preview` | Compare source playlist with the saved curriculum snapshot. |
| `POST` | `/api/courses/:courseId/youtube-playlists/sync` | Apply an instructor-confirmed synchronization. |

### Learning events and reports

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/learning/sessions` | Start a learner session. |
| `POST` | `/api/learning/events/batch` | Validate and persist an idempotent event batch. |
| `POST` | `/api/learning/sessions/:id/heartbeat` | Record a bounded heartbeat. |
| `POST` | `/api/learning/sessions/:id/end` | Close a session. |
| `GET` | `/api/classrooms/:id/analytics/overview` | Class dashboard aggregates. |
| `GET` | `/api/classrooms/:id/analytics/learners/:identityId` | Individual evidence-linked report. |
| `GET` | `/api/classrooms/:id/analytics/concepts` | Concept/question aggregate report. |

### Sequential quiz

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/learning/quizzes/:quizId/sessions` | Start an adaptive quiz session. |
| `GET` | `/api/learning/quiz-sessions/:sessionId/current` | Return exactly the current question without its answer key. |
| `POST` | `/api/learning/quiz-sessions/:sessionId/answer` | Submit and grade the current question. |
| `POST` | `/api/learning/quiz-sessions/:sessionId/finish` | Finalize and create a `QuizAttempt`. |
| `GET` | `/api/learning/quiz-sessions/:sessionId/summary` | Return the learner's permitted result summary. |

All teacher endpoints require `protect + instructorOrAdmin` plus ownership checks. ASC endpoints require a valid short-lived ASC token and a valid device-key proof where applicable. Do not rely on a client-supplied `classroomId`, `studentIdentityId`, `courseId`, `userId`, score, correctness, or mastery value without server-side resolution.

---

## 12. Implementation sequence for coding agents

Implement in small, testable phases. Keep the app deployable after each phase.

### Phase 0 — repository audit and compatibility tests

- Read `README.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `docs/QA.md`, `docs/QUIZ-INTEGRITY.md`, and `docs/RUNBOOK.md`.
- Inspect current model/controller/route/service/UI behavior before modifying it.
- Add tests for existing authentication, course ownership, enrollment, lesson completion, quiz answer sanitization, server-side scoring, and cascade deletion.
- Record the current API response shapes and indexes.

### Phase 1 — YouTube playlist content workflow

- Add structured YouTube ID fields and validators to `Lesson`.
- Add server-only playlist parsing/metadata retrieval and an import preview.
- Add teacher confirmation before creating/reordering lesson documents.
- Add a YouTube player adapter using the IFrame API and verify single-video, playlist, mobile, captions, error, and CSP behavior.
- Keep Cloudinary image uploads and legacy video playback working.

### Phase 2 — ASC classroom foundation

- Add `Classroom`, `StudentIdentity`, and `ActivationCredential` models.
- Add instructor ownership and class-level authorization.
- Implement roster import, credential generation, one-time activation, key registration, challenge verification, revocation, and recovery.
- Add an explicit class roster and learner activation UI.

### Phase 3 — learning event ingestion

- Add `LearningSession` and `LearningEvent` models, validators, idempotency indexes, rate limits, and batch ingestion.
- Instrument lesson open/leave, video state/progress, visibility, and coarse scroll milestones.
- Add optional aggregated hover telemetry behind a separate consent/feature flag.
- Validate event volumes, offline behavior, and data-quality flags.

### Phase 4 — sequential quiz and concept evidence

- Add question metadata and teacher authoring controls.
- Implement `QuizSession` and one-question-at-a-time endpoints.
- Re-grade every response on the server and finalize an extended but backward-compatible `QuizAttempt`.
- Add concept-level smoothed estimates and evidence counts.
- Preserve the legacy quiz flow until regression tests prove the new flow is safe.

### Phase 5 — teacher analytics dashboard

- Build class overview, learner timeline, video coverage, question analysis, and concept views.
- Link every computed metric/alert to its supporting records.
- Add filters for time range, section, lesson, and concept.
- Add export only with role checks and a privacy-aware field allowlist.

### Phase 6 — model-based analysis (optional, research stage)

- Establish a de-identified analysis dataset and data dictionary.
- Define prediction target, observation window, and intervention time before training.
- Split by learner and time; prevent future-event leakage.
- Compare transparent baselines (logistic regression, decision tree, rules) with sequence models.
- Evaluate calibration, precision/recall, subgroup performance, missingness, and generalization across classes/semesters.
- Keep teacher-facing explanations grounded in actual event IDs and assessment records.
- Do not deploy a deep model merely because a paper reports a high score on a different dataset.

---

## 13. Acceptance criteria

The feature is not complete until all relevant items pass:

### Identity and access

- [ ] Instructor can create a classroom and import a roster.
- [ ] Activation credential is shown once, stored hashed, single-use, expiring, and revocable.
- [ ] ASC browser key is non-extractable where supported; recovery/reissue is tested.
- [ ] A learner cannot access another classroom's roster, videos, quizzes, reports, or events.
- [ ] Existing instructor/admin login and legacy student accounts still work.

### YouTube

- [ ] Teacher can preview and import a valid playlist.
- [ ] Imported video order and source IDs are stable snapshots.
- [ ] Player events correctly identify state, current time, duration, and playlist video index.
- [ ] Removed/private/blocked videos show a useful error.
- [ ] No YouTube video file is uploaded or proxied through Cloudinary.

### Learning telemetry

- [ ] Event batch ingestion is authenticated, validated, rate-limited, and idempotent.
- [ ] Wall-clock, observed active time, and video playback time are separate metrics.
- [ ] Duplicate samples and replayed intervals do not inflate unique coverage.
- [ ] Raw pointer coordinates and keyboard contents are not stored in normal mode.
- [ ] Incomplete/offline telemetry is visibly marked as incomplete.

### Quiz and analytics

- [ ] Exactly one question is delivered per sequential quiz step.
- [ ] Correct answers and explanations remain hidden until server-side submission is persisted.
- [ ] A forged client score/correctness/mastery value cannot alter the database.
- [ ] Question selection records a reason code and follows the teacher blueprint.
- [ ] Concept estimates show evidence counts and uncertainty.
- [ ] Teacher alerts display supporting event/attempt records and never auto-fail a learner.

### Compatibility and operations

- [ ] Legacy `Enrollment`, `Quiz`, `QuizAttempt`, and course APIs pass regression tests.
- [ ] New indexes and TTL policies are tested on a staging database.
- [ ] Secrets (YouTube API key, JWT secrets, activation secrets) never enter the client bundle or logs.
- [ ] Deployment, environment flags, backup, retention, and data export/deletion procedures are documented.

---

## 14. Research basis — arXiv and implementation references

The following references inform the architecture. They do **not** prove that a particular metric will work for this LMS; validate every model on this project's own data.

1. **Shen et al. (2021), “A Survey of Knowledge Tracing: Models, Variants, and Applications.”** arXiv:2105.15106. Background on modeling the evolution of learner knowledge from question-response sequences. <https://arxiv.org/abs/2105.15106>
2. **Abdelrahman, Wang & Nunes (2022), “Knowledge Tracing: A Survey.”** arXiv:2201.06953. Overview of BKT, DKT, and learner-state prediction methods. <https://arxiv.org/abs/2201.06953>
3. **Deeva et al. (2022), “Predicting student performance using sequence classification with time-based windows.”** arXiv:2208.07749. Studies temporal sequential patterns and early prediction in online/blended courses; motivates time-windowed features and careful course-specific/generalization evaluation. <https://arxiv.org/abs/2208.07749>
4. **Gardner & Brooks (2018), “Student Success Prediction in MOOCs.”** arXiv:1711.06349. Reviews predictors and methodological gaps, including evaluation design and use of information unavailable at intervention time. <https://arxiv.org/abs/1711.06349>
5. **Hooshyar et al. (2026), “Neural-Symbolic Knowledge Tracing: Injecting Educational Knowledge into Deep Learning for Responsible Learner Modelling.”** arXiv:2604.08263. Recent preprint on combining sequential learner models with explicit educational rules and interpretable reasoning. <https://arxiv.org/abs/2604.08263>
6. **Le, Abel & Laforge (2026), “An Incremental Knowledge-Graph Learner Digital Twin for Evidence-Grounded Early Warning.”** arXiv:2610.36820. Recent preprint proposing traceable links between early-warning alerts, engineered features, and raw learning records. Useful as a later architectural direction; a graph database is not required for this MERN v1. <https://arxiv.org/abs/2610.36820>
7. **Calcagnì, Lombardi & D'Alessandro (2019), “A State Space Approach to Dynamic Modeling of Mouse-Tracking Data.”** arXiv:1907.08387. Mouse trajectories are studied in controlled categorization/decision tasks. This is not evidence that ordinary LMS hover duration directly measures attention or comprehension. <https://arxiv.org/abs/1907.08387>

### Technical references

- YouTube IFrame Player API: <https://developers.google.com/youtube/iframe_api_reference>
- YouTube Data API `playlistItems.list`: <https://developers.google.com/youtube/data/reference/rest/v3/playlistItems/list>
- YouTube embedded player parameters: <https://developers.google.com/youtube/player_parameters>
- YouTube privacy-enhanced embeds: <https://support.google.com/youtube/answer/171780>
- MDN Web Crypto API: <https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API>
- MDN IndexedDB API: <https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API>

---

## 15. Non-negotiable engineering rules for AI agents

1. **Inspect before editing.** Confirm actual code paths, model constraints, API response shapes, and existing tests before proposing changes.
2. **No rewrite-from-scratch.** Preserve the MERN monolith and existing project conventions.
3. **No gameplay.** Do not reintroduce XP, badges, hidden checkpoints, game routes, reward tokens, or Learning Passport UI.
4. **Server is authoritative.** Identity resolution, question selection, answer grading, attempt finalization, and report authorization happen on the backend.
5. **Evidence before inference.** Every teacher-facing interpretation must show its data window, sample size, source records, and limitations.
6. **Privacy by design.** Collect coarse task-relevant telemetry only; no raw pointer stream, keystroke capture, screenshots, webcam, or microphone.
7. **Backward compatibility.** Existing account-based enrollment and quiz APIs must continue working during migration.
8. **Incremental delivery.** Implement and test one phase at a time; never combine playlist import, ASC, event tracking, adaptive assessment, and ML in one unreviewable change.
9. **No fabricated research claims.** Cite the actual paper and distinguish a preprint's result from a validated production capability.
10. **No automatic accusation.** Anomaly signals request human review; they never establish cheating by themselves.

---

# ORACLE v2 — Mathematical and Learning-Intelligence Specification

> This part is normative for the new mathematical engine. It incorporates the useful research and system-security ideas from `Math(1).md` while removing gameplay. The original ideas for puzzles, game stages, reward tokens, game difficulty, and hidden game checkpoints are intentionally not implemented. Every learner-facing assessment is a normal, visible, one-question-at-a-time quiz.

## 16. ORACLE Learning Intelligence Engine — system model

### 16.1 Product objective

ORACLE is the learning-intelligence layer inside the existing Lumen LMS. Its objective is to improve **verified learning, retention, transfer, and instructional efficiency**, not to maximize video minutes, clicks, points, streaks, or quiz volume.

The learning process is modeled as:

\[
\text{Learner} \rightarrow \text{Learning material} \rightarrow
\text{Knowledge acquisition} \rightarrow \text{Retrieval} \rightarrow
\text{Application} \rightarrow \text{Long-term retention}
\]

The engine must keep three distinct questions separate:

1. **What does the learner appear to know?** — Knowledge Graph + Knowledge Tracing.
2. **How much evidence does the current question provide?** — IRT + Information Theory.
3. **What should the system offer next?** — curriculum constraints + spaced review + a safe adaptive policy.

A fourth, independent pipeline asks whether the assessment evidence is technically consistent. It must not alter the learner's mastery estimate merely because an integrity signal exists.

### 16.2 High-level architecture

```text
Student Interaction Layer
  ├─ YouTube lesson player
  ├─ One-question-at-a-time quiz
  ├─ Explanation / hint / concept review
  └─ Progress and learning history
          │
          ▼
Learning Evidence Layer
  ├─ LearningSession
  ├─ LearningEvent
  ├─ QuizSession / QuizAttempt
  ├─ Video coverage intervals
  └─ Signed evidence receipt (optional)
          │
          ▼
Knowledge Model Layer
  ├─ Knowledge Graph (curriculum and prerequisites)
  ├─ Bayesian Knowledge Tracing (learner state)
  ├─ Item Response Theory (question measurement)
  └─ Spaced Repetition (memory / review timing)
          │
          ▼
Assessment Intelligence Layer
  ├─ Information gain / item information
  ├─ Question eligibility and blueprint constraints
  ├─ Cognitive-load-aware presentation constraints
  └─ Explainable sequential question selector
          │
          ▼
Adaptive Policy Layer
  ├─ Deterministic rules and contextual bandit (early stages)
  └─ Offline / constrained Reinforcement Learning (research stage)
          │
          ▼
Teacher Evidence Dashboard
  ├─ Concept mastery + evidence count + uncertainty
  ├─ Retention / transfer / learning trend
  ├─ Question quality and cohort misconceptions
  └─ Integrity signals with false-positive caveats

Separate integrity path:
ASC/device proof → nonce validation → anomaly analysis → human review
```

### 16.3 Eight theories and their responsibilities

| Theory / framework | System responsibility | Primary output | Initial implementation |
|---|---|---|---|
| Knowledge Graph | Represent concepts, prerequisites, lessons and questions | Versioned concept graph | MongoDB adjacency/edge records |
| Bayesian Knowledge Tracing | Estimate mastery as evidence accumulates | Per-learner/per-concept probability | Transparent BKT |
| Item Response Theory | Calibrate question difficulty/discrimination | Item parameters and learner ability | Teacher labels first; Rasch/2PL later |
| Reinforcement Learning | Optimize activity sequence over time | Next eligible learning action | Rules → contextual bandit → offline RL |
| Spaced Repetition | Schedule retrieval before forgetting | Review due date and priority | Memory-stability baseline |
| Cognitive Load Theory | Avoid overloading working memory | Presentation and workload constraints | Content design + limited proxies |
| Information Theory | Select informative questions efficiently | Expected entropy reduction | Candidate scoring |
| Game Theory | Model strategic incentives and collusion | Integrity hypotheses and audit policy | Threat model + statistical review |

These methods are not interchangeable and must not be collapsed into one opaque `AI score`.

### 16.4 Separation of learning and integrity

Maintain two independent learner-state objects:

- `LearningState`: estimated mastery, memory/retention, evidence quality, and learning goals.
- `IntegrityState`: credential/session validity, replay attempts, anomalous timing or answer similarity, and review status.

An `IntegrityAlert` must never directly reduce `ConceptMastery`, change a correct answer into an incorrect answer, or automatically invalidate a `QuizAttempt`. Only a teacher-approved assessment decision can change an official result, and the change must be audited.

## 17. Knowledge Graph — curriculum and concept structure

### 17.1 Mathematical definition

Represent a course's knowledge domain as a versioned labeled graph:

\[
G_c=(V,E_p,E_r,E_a)\quad\text{and}\quad G_c^{(v)}
\]

Where:

- \(V\): knowledge concepts, skills, procedures, misconceptions, or learning outcomes.
- \(E_p\): prerequisite edges. `u → v` means concept `u` is a prerequisite for concept `v`.
- \(E_r\): related/reinforcement edges, not necessarily prerequisites.
- \(E_a\): assessment/resource mapping edges connecting concepts to lessons, video segments, questions, examples, and rubrics.
- \(v\): immutable graph version used by a class or assessment attempt.

The prerequisite subgraph `(V, E_p)` must be a Directed Acyclic Graph (DAG). Other relation types may form cycles if their semantics permit it.

### 17.2 Node specification

Each concept should contain at least:

```ts
interface LearningConcept {
  _id: ObjectId;
  courseId: ObjectId;
  graphVersion: number;
  conceptKey: string;             // stable within the course namespace
  title: string;
  description?: string;
  learningOutcomes: string[];
  bloomLevel?: 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';
  importance: number;             // teacher-defined, normalized 0..1
  estimatedIntrinsicComplexity?: number; // teacher-reviewed heuristic, not a clinical measure
  status: 'draft' | 'published' | 'archived';
  createdBy: ObjectId;
  reviewedBy?: ObjectId;
}
```

Edges are separately versioned:

```ts
interface ConceptEdge {
  courseId: ObjectId;
  graphVersion: number;
  fromConceptId: ObjectId;
  toConceptId: ObjectId;
  relation: 'prerequisite' | 'related' | 'reinforces' | 'assessed_by' | 'taught_by';
  weight?: number;
  rationale?: string;
  createdBy: ObjectId;
  reviewedBy?: ObjectId;
}
```

### 17.3 Resource mapping

A concept may map to:

- a whole `Lesson`;
- a YouTube media-time interval `[startSeconds, endSeconds]`;
- one or more quiz questions;
- a worked example or downloadable resource;
- an assessment rubric or teacher-authored learning outcome.

Questions can assess multiple concepts. Use a question-to-concept mapping matrix (`Q-matrix`) rather than assuming every question tests exactly one skill:

\[
Q_{ij}=\begin{cases}
1 & \text{item }i\text{ assesses concept }j\\
0 & \text{otherwise}
\end{cases}
\]

A later weighted mapping may replace binary values only after the teacher-facing authoring UI and calibration process can explain the weights.

### 17.4 Route and prerequisite logic

The original `Math(1).md` proposed a stable student-specific route seed:

\[
S_i=HMAC(K_{server},ID_i\parallel CourseVersion)
\]

Keep this only for deterministic tie-breaking among equivalent, prerequisite-safe choices. Do **not** randomly shuffle the entire course or violate prerequisite edges.

The eligible concept set at time `t` is:

\[
A_t=\{v\in V: \forall u\in Pred(v),\; Status(u)\in\{learned, waived\}\}
\]

A concept may be marked `ready` even when mastery is not yet high, but its prerequisites must be satisfied according to the teacher's policy. The adaptive engine then ranks eligible concepts using mastery gap, review urgency, target outcomes, and the approved policy.

### 17.5 Authoring and graph validation

- A teacher authors or reviews the course concept graph.
- An LLM may propose candidate concept names, prerequisite links, tags, or learning outcomes from course documents; it must never publish them without human approval.
- Validate duplicate concept keys, missing resource references, self-loops, and prerequisite cycles before publishing a graph version.
- Save a graph-version snapshot with each `QuizAttempt`, mastery model update, and generated route decision so historic reports remain interpretable after curriculum edits.
- Use MongoDB collections and indexed references for v1. A dedicated graph database is not required.

### 17.6 Teacher-facing graph views

Show:

- prerequisite map;
- which lessons/video intervals teach each concept;
- which questions assess each concept;
- cohort mastery distribution and evidence count per node;
- concept gaps blocking later objectives;
- edge provenance and teacher approval state.

Do not color a student as `failed` merely because a concept has insufficient evidence. Use at least `not_assessed`, `emerging`, `developing`, `proficient_estimate`, and `needs_review`, with the numeric posterior and evidence count available.

## 18. Bayesian Knowledge Tracing (BKT) — mastery estimation

### 18.1 Purpose and boundaries

BKT estimates the probability that a learner has mastered a particular knowledge component based on a sequence of observed responses. It is a probabilistic learner model, not a diagnosis, intelligence score, or official grade.

For learner `u`, concept `k`, and response step `t`:

\[
P(L_{u,k,t})=\text{estimated probability that }u\text{ has mastered }k\text{ at }t
\]

### 18.2 Classical BKT parameters

| Parameter | Meaning |
|---|---|
| `P(L0)` | Prior probability of mastery before observed practice |
| `P(T)` | Probability of transitioning from not-mastered to mastered after an opportunity to learn |
| `P(G)` | Probability of a correct response without mastery (guessing) |
| `P(S)` | Probability of an incorrect response despite mastery (slipping) |

Parameters are concept- or skill-specific when data support this. Start with teacher-reviewed/course-level priors; do not fit four free parameters independently from a tiny classroom dataset.

### 18.3 Bayesian update after a correct response

Let `p=P(L_t)` before the response. For `Correct = 1`:

\[
P(L_t\mid Correct)=
\frac{p(1-P(S))}
{p(1-P(S))+(1-p)P(G)}
\]

### 18.4 Bayesian update after an incorrect response

For `Correct = 0`:

\[
P(L_t\mid Incorrect)=
\frac{pP(S)}
{pP(S)+(1-p)(1-P(G))}
\]

### 18.5 Learning transition

After observing the response, apply the learning transition:

\[
P(L_{t+1})=P(L_t\mid Response)+
(1-P(L_t\mid Response))P(T)
\]

The transition represents a simplified chance of learning during the associated instruction/practice opportunity. If the system cannot establish that a learning opportunity occurred, it must not blindly apply the same transition as if every click taught the concept.

### 18.6 Optional forgetting extension

Classical BKT does not explicitly model forgetting. A simple time-decay extension can be used as an initial approximation:

\[
p_{pre}(\Delta t)=p_0+(p_{last}-p_0)e^{-\lambda_k\Delta t}
\]

Where `p0` is a concept prior/baseline, `λk` is a concept-specific decay parameter, and `Δt` is elapsed time since the last relevant retrieval. This is a model assumption, not a universal law of human memory. Validate it against delayed retrieval data. Keep `knowledge mastery` and `memory retrievability` separate in the data model even if a first version uses a shared decay approximation.

### 18.7 Multi-concept items and Q-matrix

When an item assesses multiple concepts:

1. Load the approved item-to-concept mapping.
2. Update each mapped concept according to the model's declared multi-skill policy.
3. Avoid counting one response as multiple independent observations without adjustment.
4. Store the item mapping version and model version used.
5. Keep the raw response immutable so estimates can be rebuilt if the mapping changes.

For v1, the safest approach is to limit each adaptive item to one primary concept and optionally one secondary concept; report the secondary evidence as weaker. A fully joint multi-skill BKT model is a later research stage.

### 18.8 Cold start, confidence, and fallbacks

- Before evidence exists, use the course-level prior and mark the concept `not_assessed` or `low_evidence`.
- Show posterior probability together with `evidenceCount`, `lastObservedAt`, model version, and the source attempts.
- A single correct or incorrect response must not cause a large mastery-state jump unless the model parameters and item quality justify it.
- If the model is unavailable, use the transparent Beta-smoothed estimate already specified in Section 6.4.
- If question calibration or concept tags are uncertain, lower evidence weight or mark the observation as provisional; do not hide uncertainty.

### 18.9 BKT validation

Measure predictive log loss/Brier score, calibration by probability bins, mastery classification error under teacher-reviewed criteria, and stability across semesters. Use a learner-level and time-aware holdout. Avoid random row splits that leak the same learner's future history into training.

## 19. Item Response Theory (IRT) — question measurement and difficulty

### 19.1 Purpose

IRT estimates the relationship between a learner's latent ability on a measured construct and the probability of answering a question correctly. BKT estimates a changing knowledge state per concept; IRT characterizes items and the learner's ability on a defined assessment trait. They answer different questions and must not be conflated.

### 19.2 Logistic models

**1PL / Rasch model:**

\[
P(X_{ui}=1\mid\theta_u,b_i)=
\frac{1}{1+e^{-(\theta_u-b_i)}}
\]

**2PL model:**

\[
P(X_{ui}=1\mid\theta_u,a_i,b_i)=
\frac{1}{1+e^{-a_i(\theta_u-b_i)}}
\]

Where:

- `θu`: learner latent ability on the specified construct;
- `bi`: item difficulty;
- `ai`: item discrimination;
- `Xui=1`: the learner answers item `i` correctly.

**3PL extension:**

\[
P(X_{ui}=1)=c_i+(1-c_i)
\frac{1}{1+e^{-a_i(\theta_u-b_i)}}
\]

`ci` is a lower asymptote often used to represent pseudo-guessing in selected multiple-choice contexts. Do not enable 3PL automatically: it is more parameter-hungry and may be unstable with small class datasets.

### 19.3 Phased calibration policy

| Stage | Difficulty source | Allowed use |
|---|---|---|
| Cold start | Teacher labels + rubric (e.g. 1–5) | Blueprint and deterministic selection; do not call these values calibrated IRT parameters |
| Initial data | Response proportions and distractor analysis | Flag items for teacher review; avoid overfitting parameters |
| Calibration pilot | Rasch/1PL with fit checks | Compare item difficulty within a defined construct |
| Mature data | 2PL; 3PL only with justification | Adaptive testing if local fit, stability, and fairness checks pass |

There is no universal sample-count threshold that fits every course, number of items, or parameterization. Determine minimum calibration requirements through simulation, parameter recovery, confidence intervals, and stability checks. If the pool is too small, keep teacher-authored difficulty labels.

### 19.4 Item information

For the 2PL logistic model, the Fisher item information at ability `θ` is:

\[
I_i(\theta)=a_i^2P_i(\theta)(1-P_i(\theta))
\]

A high value means the item is informative near that ability level. It does not mean the item is pedagogically valuable in every context; coverage, prerequisites, learning goals, accessibility, and exposure constraints still apply.

### 19.5 Question quality diagnostics

For every question, track:

- response count and missingness;
- difficulty estimate and uncertainty;
- discrimination estimate and uncertainty (after calibration);
- distractor effectiveness;
- point-biserial / item-total association as a simple diagnostic, with caveats;
- response-time distribution and answer revision distribution;
- subgroup differential item functioning (DIF) checks when sample size and governance permit;
- exposure count and leakage history;
- concept mapping and graph version.

An item with negative or unstable discrimination, ambiguous wording, multiple defensible answers, or accessibility problems must be flagged for teacher review, not automatically discarded without explanation.

### 19.6 IRT safeguards

- Do not estimate ability from one question.
- Do not compare `θ` values across different unlinked assessments unless they have been properly equated.
- Do not use response speed as a substitute for ability.
- Do not use question difficulty labels as calibrated IRT values.
- Limit exposure and keep equivalent item variants within a documented blueprint.
- Show the construct and calibration version alongside all teacher-facing estimates.

## 20. Spaced Repetition — retrieval and memory scheduling

### 20.1 Goal

The goal is to schedule useful retrieval opportunities over time, balancing new concepts against review of previously learned concepts. Do not use streaks, points, daily penalties, or punitive reminders.

### 20.2 A baseline retrievability model

A simple starting approximation is:

\[
R_k(\Delta t)=e^{-\Delta t/S_k}
\]

Where `Rk` is estimated retrievability, `Δt` is elapsed time since the last meaningful retrieval, and `Sk` is a learned/estimated stability parameter for concept `k`. This is a scheduling heuristic, not a universal biological law and not identical to BKT mastery probability.

If the system chooses a target retrievability `r*`, the approximate next interval is:

\[
\Delta t^*=-S_k\ln(r^*)
\]

The initial `r*` is a configurable pilot parameter; do not claim that one threshold is optimal for all subjects and learners.

### 20.3 Updating memory stability

Use evidence from:

- correctness on delayed retrieval;
- interval since previous successful retrieval;
- question difficulty/quality;
- concept importance and prerequisite centrality;
- whether the response required a hint or explanation;
- repeated failures and successful recovery.

A correct response to an easy, recently repeated question should not increase stability as much as a correct response to a valid delayed-transfer question. A wrong response may shorten the next interval, but should normally trigger instruction or a simpler prerequisite check rather than repeated identical questions.

### 20.4 Scheduling policy

A review candidate can be ranked using:

\[
Priority_k=w_1(1-R_k)+w_2Gap_k+w_3Importance_k+w_4PrerequisiteRisk_k-w_5RecentExposure_k
\]

Weights are configuration values evaluated in pilots. Select only concepts whose prerequisites and teacher rules allow review. A student can defer a recommended review within teacher-set boundaries; preserve autonomy.

### 20.5 Review event types

- `initial_learning` — first exposure to a concept;
- `immediate_retrieval` — short retrieval within the current lesson;
- `delayed_review` — retrieval after a spacing interval;
- `transfer_check` — apply the concept to a new context;
- `remediation` — revisit a missing prerequisite or explanation.

Only scored retrieval events update the review schedule. Simply opening a lesson or playing a video does not count as successful retrieval.

### 20.6 Research-informed implementation

DAS3H is relevant because it models both practice timing and skill-specific learning/forgetting, rather than treating all flashcards/items as a single memory stream. It is research inspiration; implement a transparent scheduler before reproducing a complex model.

## 21. Cognitive Load Theory — constrain presentation and sequencing

### 21.1 Design responsibility

Cognitive Load Theory (CLT) informs how content and questions are presented. The system must distinguish:

- **Intrinsic load:** inherent complexity and element interactivity of the concept for the learner's current prior knowledge.
- **Extraneous load:** avoidable complexity introduced by confusing wording, cluttered layout, split attention, unnecessary navigation, or irrelevant media.
- **Germane processing:** learner effort used to construct and integrate useful schemas. Treat this as a design concept, not as a directly measurable meter.

### 21.2 Product rules

1. Show one quiz question per screen.
2. Keep the stem, diagrams, and answer options visually connected.
3. Use short, teacher-defined YouTube segments with a clear learning objective; do not split video solely to manufacture watch checkpoints.
4. Avoid putting unrelated instructions, timers, notifications, and progress widgets beside a complex question.
5. Introduce prerequisite concepts before multi-concept application questions.
6. Provide worked examples and explanations after a response when appropriate.
7. Allow an accessible text alternative for visual/audio material.
8. Do not force a learner to answer before the relevant instructional segment has been made available, unless the teacher explicitly sets a diagnostic pre-test.

### 21.3 Workload signals and limitations

No web interaction stream can directly measure working-memory load. Use separate evidence sources:

- teacher-reviewed complexity tags and concept prerequisites;
- optional, sparse learner-reported perceived difficulty;
- observable interaction indicators such as repeated answer revisions, unusually long latency, repeated opening/closing of help, or abandonment;
- content usability/accessibility audits.

Do not combine these into a purported objective `cognitive_load_score` in v1. The dashboard may say `possible friction signal` or `learner reported high difficulty`, with source evidence and context.

### 21.4 Cognitive-load-aware selector constraints

Before presenting a question, check:

- prior concepts needed are available or mastered enough for the chosen task;
- the question does not introduce too many unintroduced concepts at once;
- the learner has not just completed a high-effort sequence without a reasonable pause/summary;
- the item is suitable for the screen and accessibility mode;
- the teacher blueprint's intended Bloom level is preserved.

CLT can constrain the candidate set; it must not lower the academic standard invisibly.

### 21.5 Engagement principles — SDT and Flow (non-game design)

The source `Math(1).md` also discusses Self-Determination Theory (SDT) and Flow Theory. Keep these as experience-design principles; they do not add gameplay.

- **Autonomy:** allow the learner to choose when to review, where policy permits, and let them understand why a recommendation was made.
- **Competence:** provide specific feedback, visible progress in concepts (not points), and an achievable next step.
- **Relatedness:** permit teacher feedback and legitimate peer discussion when the assessment policy allows collaboration.
- **Challenge-skill fit:** choose a question whose difficulty and cognitive demands are appropriate to current evidence, while preserving the teacher's learning objective.

A design objective may be written as:

\[
J(a)=\alpha\Delta K(a)+\beta E(a)+\gamma A(a)-\delta F(a)-\mu T(a)
\]

where `ΔK` is expected learning gain, `E` meaningful engagement, `A` autonomy/choice, `F` frustration or friction, and `T` time cost. These terms are conceptual design variables, not directly observed psychological states. They must not be optimized using raw clicks or watch time. The weights require pilot evaluation.


## 22. Information Theory — select informative questions

### 22.1 Entropy of an uncertain mastery state

For a binary mastery variable with current probability `p`:

\[
H(p)=-p\log_2 p-(1-p)\log_2(1-p)
\]

with the usual convention that `0 log 0 = 0`.

### 22.2 Expected information gain

For candidate question `q`, let `Y` be its possible answer outcome. The expected information gain is:

\[
EIG(q)=H(M\mid D)-\sum_yP(y\mid q,D)H(M\mid D,q,y)
\]

Where `M` is the target mastery state and `D` is the evidence already observed. This estimates how much the assessment is expected to reduce uncertainty about mastery. It does **not** measure how much the learner will learn from attempting the question.

An equivalent expected-KL view may be used:

\[
EIG(q)=\mathbb{E}_{Y}\left[KL(P(M\mid D,q,Y)\parallel P(M\mid D))\right]
\]

### 22.3 Information per unit cost

For a question with expected time cost `Tq`:

\[
Utility_{info}(q)=\frac{EIG(q)}{\max(T_q,\epsilon)}
\]

This helps avoid needlessly long assessments. `Tq` must be estimated from the item's response-time distribution and task format, not from a single learner's speed.

### 22.4 Candidate selection with multiple constraints

A question's final score may combine:

\[
Score(q)=w_I I_q+w_G Gap_q+w_S Review_q+w_B Blueprint_q+w_R RetentionRisk_q
-w_C CognitiveFriction_q-w_E ExposurePenalty_q-w_D DuplicationPenalty_q
\]

Each component must be normalized, logged, and versioned. The selector must first enforce hard constraints (course/class permission, published status, prerequisite/blueprint fit, accessible format, item exposure limits). Soft scores cannot override hard constraints.

### 22.5 Do not maximize entropy blindly

- High uncertainty may reflect missing evidence, an ambiguous item, or a noisy concept mapping.
- Very difficult questions can create uncertainty without supporting a valid instructional decision.
- Use a teacher-approved assessment blueprint, target concept, IRT information, review need, and learner workload constraints together.
- When no suitable item exists, return `insufficient_question_bank` and ask the teacher to author more material; do not invent an unreviewed question during a graded assessment.

## 23. Reinforcement Learning — adaptive learning policy

### 23.1 Role of RL

RL optimizes a sequence of instructional actions over time. It does not award students game points and does not turn the student interface into a game.

Possible actions:

- present the next eligible concept/lesson;
- present a question of a permitted difficulty and concept;
- offer a worked example or explanation;
- schedule a delayed review;
- recommend a prerequisite lesson;
- finish the assessment when stopping criteria are met.

### 23.2 State, action, transition, reward

State `s_t` may contain:

- BKT mastery vector and evidence counts;
- IRT estimate and uncertainty where calibrated;
- concept graph readiness and learning objectives;
- spaced-repetition stability/review due dates;
- recent question exposures and response pattern;
- session duration and limited workload indicators;
- learner's declared goals and permitted accommodations;
- class/teacher assessment blueprint.

Action `a_t` must be selected only from the currently eligible set. Transition is derived from the next observed answer, retrieval outcome, and new event evidence.

An example reward objective is:

\[
r_t=\alpha\Delta K_t+\beta R^{delayed}_t+\gamma T^{transfer}_t
+\delta E_t-\lambda C^{time}_t-\mu F_t-\nu U_t
\]

Where:

- `ΔK`: validated change in mastery estimate;
- `Rdelayed`: delayed retention outcome;
- `Ttransfer`: transfer/application performance;
- `E`: meaningful engagement/autonomy indicators;
- `Ctime`: learner time cost;
- `F`: learner-reported frustration or evidence-backed friction;
- `U`: unfairness, repeated exposure, or accessibility penalty.

The coefficients are research parameters, not universal constants. Do not reward raw click count or total video playing time as a proxy for learning.

### 23.3 Safe implementation stages

| Stage | Method | Deployment rule |
|---|---|---|
| 0 | Teacher rules + blueprint | Default; fully explainable |
| 1 | Contextual scoring / contextual bandit | Only after reliable item/learner features exist; explore within teacher-approved bounds |
| 2 | Offline RL | Train from logged policies; use off-policy evaluation and conservative constraints |
| 3 | Limited controlled pilot | Randomized or quasi-experimental evaluation with opt-out/teacher oversight |
| 4 | Broader deployment | Only after retention, transfer, subgroup fairness and safety criteria pass |

Never run an unconstrained online RL agent that experiments on students or changes official grades. Use a deterministic fallback whenever the learned policy fails validation or is unavailable.

### 23.4 Evaluation and leakage prevention

- Define outcome windows before fitting the model.
- Split by learner and by time, not random event rows alone.
- Do not let future assessment results enter the state at decision time.
- Evaluate off-policy estimates cautiously; document overlap/positivity limitations.
- Prefer delayed retention and transfer outcomes over immediate quiz accuracy alone.
- Monitor policy drift by course version, semester, instructor, and learner subgroup.
- Compare against a simple rules-based baseline. A more complex model must demonstrate meaningful improvement.

### 23.5 Explainability contract

Each recommendation stores:

```ts
interface AdaptiveDecision {
  learnerRef: ObjectId;
  classroomId: ObjectId;
  decisionAt: Date;
  selectedAction: string;
  selectedQuestionId?: ObjectId;
  candidateSetVersion: string;
  policyName: string;
  policyVersion: string;
  reasonCodes: string[];
  featureSnapshotRef: ObjectId;
  constraintsApplied: string[];
  fallbackUsed: boolean;
}
```

A teacher must be able to see why the item/resource was selected, which policy version made the decision, and which constraints were applied.

## 24. Game Theory — incentives, collusion, and integrity

### 24.1 Scope and ethical boundary

Game Theory is used to reason about strategic behavior among learners and the assessment platform. It is **not** a student-facing game mechanic. It must not create an adversarial or punitive learning experience.

The model is a hypothesis about incentives, not a claim that students are perfectly rational or that all collaboration is dishonest. Collaboration may be allowed for ordinary learning; the teacher must define when independent work is required.

### 24.2 Simple principal–agent formulation

Let the platform/teacher be the principal and a learner or learner pair be an agent. A simplified utility comparison is:

\[
U_{honest}=B_{learning}+B_{assessment}-C_{effort}
\]

\[
U_{collude}=B_{assessment}-C_{coordination}-P_{detect}C_{consequence}
\]

The system's design objective is to make legitimate learning and independent evidence worthwhile while reducing the expected benefit of simple copying. Do not define actual penalty values in software; institutional policy owns those decisions.

### 24.3 Mechanism design controls

- Use equivalent question variants mapped to the same concept and calibrated difficulty range.
- Randomize only within approved blueprint constraints; store the randomization seed for reproducibility.
- Use server-selected question order and server-side answer validation.
- Bind each active quiz question to the student's session and a one-time nonce.
- Limit reuse of exposed questions and record item exposure.
- Use random verification items only when teachers approve them and the learner has received the required instruction.
- Preserve a fair review process and show the actual evidence behind an alert.

### 24.4 Statistical collusion analysis

Potential evidence may include:

- unusual similarity of answer-score vectors across multiple items;
- highly similar event sequences after controlling for the assessment blueprint;
- synchronized response patterns that are unlikely under the relevant cohort baseline;
- unusual cross-session/device reuse or invalid challenge attempts;
- repeated identical variants or unusually coordinated answer revisions.

Research options include Q-SID (score-based group detection with error quantification) and event-log clustering for unproctored examinations. These methods are candidates for offline analysis; they are not plug-and-play proofs of misconduct.

### 24.5 Integrity alert schema and teacher review

Each alert must include:

- `alertType`, `methodVersion`, `createdAt`;
- exact `studentIdentityIds` and assessment scope;
- referenced attempt/event/question IDs;
- observed similarity/statistic and cohort baseline;
- estimated false-positive information if the method supports it;
- missing data and alternative explanations;
- `status: open | under_review | dismissed | substantiated`;
- reviewer, notes, and final disposition.

Do not create an automatic `IntegrityScore` that appears to prove guilt. If an internal ranking is needed to prioritize review, label it `reviewPriority`, store its components, and prevent it from affecting grades.

### 24.6 Prohibited single-signal conclusions

Never label collusion from only:

- the same IP address or school network;
- the same answer to a common/easy question;
- similar response times without context;
- hover/mouse movements;
- tab switches or page visibility;
- device/browser similarity;
- one repeated answer pattern without a statistical baseline.

Accessibility tools, shared networks, accommodations, and legitimate study groups can produce correlated signals.

## 25. ORACLE identity, challenges, evidence receipts, and audit chain

### 25.1 ASC identity

Keep ASC as a pseudonymous identity scoped to a classroom. It is not anonymity from the instructor, because the teacher manages the class roster mapping.

- Generate activation secrets using a cryptographically secure random generator.
- Store only salted/peppered hashes of activation and recovery secrets; never log plaintext secrets.
- Activation secret is one-time, expires, and is atomically consumed.
- Recovery secret is different from activation secret and has its own one-time/revocation procedure.
- The roster-to-ASC mapping is visible only to authorized instructors/admins under explicit policy.

### 25.2 Browser device key binding

Use Web Crypto API to create a key pair (for example, ECDSA P-256) where supported. Store the non-extractable private `CryptoKey` in IndexedDB and the public key/fingerprint on the server.

This mitigates simple credential copying and replay but does not prove biological identity, prevent malware, or protect against a compromised browser/XSS. Provide a recovery/revocation path for lost devices and browser profiles.

### 25.3 One-time nonce challenge

Generate a cryptographically secure nonce (at least 128 bits) and bind it to:

- student identity and registered device key;
- session and quiz session;
- current question or intended operation;
- issue time and expiry;
- one-use state.

The backend must validate the signature, identity binding, expiry, and unused status, then atomically consume the nonce. A nonce is a security proof against simple replay, not a hidden learning checkpoint.

### 25.4 Learning evidence receipt

A signed receipt may be created after a meaningful milestone such as a quiz attempt or lesson/quiz completion. Example fields:

```json
{
  "type": "LEARNING_EVIDENCE_RECEIPT",
  "classroomId": "...",
  "studentIdentityId": "...",
  "courseId": "...",
  "lessonId": "...",
  "quizAttemptId": "...",
  "courseVersion": 3,
  "conceptGraphVersion": 2,
  "evidenceSummaryHash": "...",
  "previousReceiptHash": "...",
  "issuedAt": "SERVER_TIMESTAMP",
  "receiptId": "RANDOM_UNIQUE_ID",
  "signatureAlgorithm": "Ed25519",
  "signature": "..."
}
```

The receipt is an audit/verification artifact, not an XP reward, token economy, unlock currency, or leaderboard item. It must not expose the answer key or sensitive behavior telemetry.

### 25.5 Hash chain

For append-only event evidence, a canonicalized hash chain can be defined as:

\[
H_i=SHA256(H_{i-1}\parallel Canonical(Event_i))
\]

Use a canonical serialization, include schema version, and sign periodic checkpoints with a server-controlled key. A hash chain detects changes only when compared with a trusted anchor. An administrator capable of rebuilding the full database can rebuild the chain too; an independent signed anchor is needed for stronger tamper evidence. Blockchain is not required.

### 25.6 Dynamic watermark and YouTube limitations

A rotating UI watermark with class alias/session reference can be an optional deterrence for exported LMS pages or teacher-provided materials. It is not DRM and can be cropped or edited. YouTube's cross-origin embedded player does not expose the actual video frame for arbitrary modification; do not promise an in-video watermark or tamper-proof overlay. It is not part of the v1 acceptance criteria.

## 26. Integrated adaptive sequential quiz — normative decision flow

### 26.1 Inputs

The quiz selector receives:

- current `QuizSession` and remaining question budget;
- published question candidates;
- teacher assessment blueprint and target concept coverage;
- course concept graph and graph version;
- BKT mastery state and evidence count;
- IRT parameters only when calibrated and eligible;
- spaced-repetition due state;
- Information Theory score/expected information gain;
- content complexity and learner-facing accessibility constraints;
- recent item exposure and security/session validity.

### 26.2 Hard constraints before scoring

Filter out an item if any of these is true:

- item, quiz, concept, or lesson is unpublished/inactive;
- item is outside the classroom/course version;
- question's concepts violate the teacher blueprint or prerequisites;
- item has an unresolved answer ambiguity or is under teacher review;
- item is inaccessible in the learner's declared mode;
- item exposure limit is reached;
- item belongs to a duplicate/recent exposure family disallowed by policy;
- current session, nonce, or identity is invalid.

### 26.3 Candidate score

For remaining questions, compute a versioned explainable score:

\[
S(q)=w_1EIG(q)+w_2Gap(q)+w_3Review(q)+w_4Blueprint(q)
+w_5IRTInfo(q)-w_6Friction(q)-w_7Exposure(q)-w_8Repeat(q)
\]

Where:

- `EIG`: expected uncertainty reduction for target mastery;
- `Gap`: concept mastery gap relative to the teacher-defined target;
- `Review`: spacing urgency;
- `Blueprint`: unmet content/Bloom-level coverage;
- `IRTInfo`: item information near the learner's estimated ability, only if calibrated;
- `Friction`: possible presentation/workload risk, weakly estimated;
- `Exposure`: security and overuse penalty;
- `Repeat`: penalty for recent repetition or near-duplicate items.

Weights are tuned by pilot analysis and stored by policy version. Do not hard-code opaque weights in controllers.

### 26.4 Deterministic fallback

If there are too few responses, no calibrated IRT values, no BKT state, or insufficient question-bank quality:

1. Follow the teacher blueprint.
2. Select concept coverage based on the graph.
3. Use teacher-authored difficulty bands.
4. Include due review when the assessment design permits it.
5. Use reproducible seeded random tie-breaking among comparable candidates.
6. Store reason codes and mark the policy as `rules_v1`.

### 26.5 Pseudocode

```text
function selectNextQuestion(session, learner, blueprint):
    assert validateIdentityAndSession(session, learner)

    graph = loadPublishedGraph(blueprint.courseId, blueprint.graphVersion)
    state = loadLearnerKnowledgeState(learner, graph.version)
    candidates = loadPublishedQuestionCandidates(blueprint)

    eligible = candidates.filter(q =>
        fitsBlueprint(q, blueprint) &&
        prerequisitesAreAllowed(q, graph, state) &&
        isAccessible(q, learner.preferences) &&
        notRecentlyExposed(q, learner, session) &&
        isWithinExposureLimit(q)
    )

    if eligible.isEmpty():
        return finishOrRequestTeacherReview("insufficient_question_bank")

    for q in eligible:
        q.reasonFeatures = computeExplainableFeatures(
            q, state, graph, blueprint,
            bktIfReliable=true,
            irtIfCalibrated=true,
            spacedReview=true,
            expectedInformationGain=true,
            workloadConstraints=true
        )
        q.selectionScore = scoreWithVersionedPolicy(q.reasonFeatures)

    selected = deterministicTieBreak(maxScore(eligible), session.seed)
    persistAdaptiveDecision(selected, eligible, policyVersion, reasonFeatures)
    return issueOnlyThisQuestion(selected, oneTimeNonce)
```

### 26.6 Update after a response

1. Validate active question, nonce, answer schema, session owner, attempt limits, and idempotency key.
2. Grade on the server using the immutable question version.
3. Persist `QuizResponseEvidence` and emit a `LearningEvent`.
4. Update BKT for mapped concepts; update IRT learner estimate only if the item is calibrated and included in the measured construct.
5. Update review stability/due date based on retrieval outcome and interval.
6. Store policy features and selection reasons for the next question.
7. Select one next question or finalize the session.
8. Keep integrity analysis separate; invalid nonce/session may reject the request, while behavioral similarity only raises a review signal.

## 27. Data, telemetry, and analytics contract

### 27.1 Event envelope

Every event has an idempotent, versioned envelope:

```ts
interface LearningEventEnvelope {
  eventId: string;
  schemaVersion: number;
  eventType: string;
  occurredAtClient?: string;
  receivedAtServer: string;
  classroomId: string;
  studentIdentityId?: string;
  userId?: string;
  learningSessionId: string;
  lessonId?: string;
  quizId?: string;
  quizSessionId?: string;
  questionId?: string;
  conceptIds?: string[];
  source: 'web' | 'youtube_player' | 'server';
  payload: Record<string, unknown>;
  quality: 'verified_server' | 'observed_client' | 'estimated' | 'partial';
}
```

Server time is authoritative for receipt and ordering; client time is useful context only. Client events must be schema-validated, rate-limited, bounded, and deduplicated.

### 27.2 Time dimensions

Keep separate metrics:

- `wallClockSeconds`: elapsed session wall time;
- `visibleSeconds`: time while the document was visible, based on visibility events/heartbeats;
- `observedActiveSeconds`: estimated from permitted activity and a bounded inactivity threshold;
- `videoPlayingSeconds`: duration while player state was observed as playing;
- `uniqueVideoCoverageSeconds`: union of observed media intervals, not sum of all replays.

Never label these as exact attention time. A learner may listen while another tab is active, and browser telemetry may be missing or spoofed.

### 27.3 Pointer / mouse / hover observations

Permitted optional event summaries may include:

- coarse UI region (`question_stem`, `option_group`, `hint`, `submit`, `video_controls`);
- region entered/exited and aggregated dwell duration;
- broad scroll-depth bucket;
- focus/blur state of named UI regions;
- aggregate answer revision count.

Do not collect high-frequency raw pointer coordinates, full cursor trajectories, typed text, clipboard data, screenshots, microphone, camera, or keystroke streams. Keep pointer telemetry behind a feature flag and applicable consent/institutional approval. Mouse or touch differences must not penalize a learner.

### 27.4 Teacher metrics

Dashboard outputs should include:

- active/observed study-time distributions with definitions;
- video segment coverage and replay summaries;
- quiz accuracy and evidence count by concept;
- BKT mastery estimate and model/evidence version;
- delayed retrieval performance and due-review backlog;
- question difficulty/discrimination diagnostics when calibrated;
- learning gain and transfer assessment when available;
- course/classroom cohort distribution;
- explainable support indicators;
- integrity review signals separated visually and logically from learning outcomes.

Every chart needs date range, denominator, data completeness, and applicable caveat. Small-cohort privacy suppression is required.

## 28. Evaluation, research ethics, and implementation gates

### 28.1 Evaluation design

Use multiple outcomes:

1. Immediate learning gain (pre/post or comparable assessment).
2. Delayed retention (for example, a teacher-designed later retrieval assessment).
3. Transfer/application to a new problem or case.
4. Question measurement quality and reliability.
5. Learner autonomy, perceived difficulty, and friction.
6. Time efficiency measured against verified learning outcomes, not watch-time alone.
7. Subgroup fairness and accessibility outcomes.

A normalized gain may be reported only when the test design and score scale support it:

\[
g=\frac{Score_{post}-Score_{pre}}{Score_{max}-Score_{pre}}
\]

If `Scorepre = Scoremax`, the expression is undefined; report the case separately rather than dividing by zero. Do not treat a single normalized gain as proof of causality.

### 28.2 Pilot comparisons

A practical evaluation can compare:

- Group A: existing LMS video + fixed quiz;
- Group B: video + sequential rules-based quiz;
- Group C: video + adaptive quiz using validated BKT/IRT/spacing where available.

Do not include a gameplay arm unless the institution explicitly asks for a separate research protocol; gameplay is outside this product specification. Randomization, consent, sample-size planning, preregistration, and ethics approval are owned by the institution/research team.

### 28.3 Governance

- Students must receive a clear notice explaining which learning signals are collected and how teachers use them.
- Optional hover/pointer research data must be disabled by default until approval and a clear opt-in/notice path are in place.
- Provide accessible alternatives and accommodations.
- No algorithm makes the final high-stakes academic or disciplinary decision.
- Provide a correction/appeal process for disputed assessment and integrity outcomes.
- Retain model versions and evidence provenance for audit.

### 28.4 Model card requirements

Each deployed BKT/IRT/RL/integrity method must have a model card covering:

- intended use and prohibited use;
- training/calibration dataset and course scope;
- feature definitions and missingness;
- parameter/model version;
- offline and pilot metrics;
- calibration and uncertainty;
- subgroup/fairness limitations;
- retraining trigger and rollback criteria;
- teacher-facing explanation fields.

## 29. Research bibliography for ORACLE v2

The following papers provide research context. Preprints and results from other datasets are not guarantees of performance on Lumen LMS. Verify the latest version and venue before citing them in formal academic submissions.

1. **Liu et al. (2026), “PersonaPath: Towards Knowledge-Centric Personalized Learning Path Planning.”** arXiv:2609.18861. A recent benchmark emphasizing learner goals, knowledge states, and prerequisite graphs; the authors report that even strong LLMs remain limited on adaptive learning-path decisions. <https://arxiv.org/abs/2609.18861>
2. **Vassoyan, Vie & Lemberger (2023), “Towards Scalable Adaptive Learning with Graph Neural Networks and Reinforcement Learning.”** arXiv:2305.06398. Formalizes learning-path personalization as an RL recommendation problem, evaluated on simulated learners. <https://arxiv.org/abs/2305.06398>
3. **Abu-Rasheed et al. (2025), “LLM-Assisted Knowledge Graph Completion for Curriculum and Domain Modelling in Personalized Higher Education Recommendations.”** arXiv:2501.12300. Uses human-validated extraction and graph quality measures for curriculum/domain modeling. <https://arxiv.org/abs/2501.12300>
4. **Cho, AlMamlook & Gharaibeh (2024), “A Systematic Review of Knowledge Tracing and Large Language Models in Education: Opportunities, Issues, and Future Research.”** arXiv:2412.09248. Reviews the interpretability and predictive-accuracy tradeoffs in knowledge tracing and possible LLM roles. <https://arxiv.org/abs/2412.09248>
5. **Bartroff, Finkelman & Lai, “Modern Sequential Analysis and its Applications to Computerized Adaptive Testing.”** arXiv:1106.2559. Discusses sequential analysis, adaptive testing, and mastery testing. <https://arxiv.org/abs/1106.2559>
6. **Wang, Berger & Burdick (2013), “Bayesian Analysis of Dynamic Item Response Models in Educational Testing.”** arXiv:1304.4441. Discusses dynamic IRT for repeated observations over time. <https://arxiv.org/abs/1304.4441>
7. **Choffin et al. (2019), “DAS3H: Modeling Student Learning and Forgetting for Optimally Scheduling Distributed Practice of Skills.”** arXiv:1905.06873. Models skill-specific learning/forgetting and distributed practice. <https://arxiv.org/abs/1905.06873>
8. **Smolen, Zhang & Byrne (2016), “The right time to learn: mechanisms and optimization of spaced learning.”** arXiv:1606.08370. Reviews temporal spacing mechanisms; use as background rather than a direct LMS scheduling recipe. <https://arxiv.org/abs/1606.08370>
9. **Taneja, Singh & Goel (2026), “Impact of Multimodal and Conversational AI on Learning Outcomes and Experience.”** arXiv:2604.02221. Reports a controlled study and highlights that perceived engagement/ease may diverge from measured learning outcomes. <https://arxiv.org/abs/2604.02221>
10. **Upu & Bustang (2021), “Constructivism versus Cognitive Load Theory: In Search for an Effective Mathematics Teaching.”** arXiv:2108.04796. Discusses management of cognitive demands in mathematics teaching. <https://arxiv.org/abs/2108.04796>
11. **Yan, Li & Biggin (2024), “Question-Score Identity Detection (Q-SID): A Statistical Algorithm to Detect Collusion Groups with Error Quantification from Exam Question Scores.”** arXiv:2407.07420. Proposes group-level score-pattern analysis with false-positive quantification. <https://arxiv.org/abs/2407.07420>
12. **Langerbein et al. (2023), “A Data Mining Approach for Detecting Collusion in Unproctored Online Exams.”** arXiv:2302.07014. Uses examination event-log similarity and clustering to identify potentially colluding groups. <https://arxiv.org/abs/2302.07014>
13. **“Data-Driven Contract Design for Multi-Agent Systems with Collusion Detection” (2021).** arXiv:2105.02931. A cross-domain mechanism-design reference for incentive and collusion modeling; not direct empirical validation for student behavior. <https://arxiv.org/abs/2105.02931>
14. **Carpenter, Pan & Butler (2022), “The science of effective learning with spacing and retrieval practice.”** Nature Reviews Psychology. Supports spaced learning and retrieval practice as evidence-informed educational strategies. <https://www.nature.com/articles/s44159-022-00089-1>

## 30. Final implementation contract for AI coding agents

Before writing code, the coding agent must:

1. Read the repository's `README.md`, all relevant existing `docs/*.md`, model files, controllers, routes, middleware, frontend pages, tests, and environment configuration.
2. Preserve the existing modular monolith and legacy account-based flows.
3. Read this file from the beginning, including the v2 normative sections 16–30.
4. Treat Sections 16–30 as the authoritative mathematical implementation direction; do not revive gameplay or hidden game checkpoints from the old proposal.
5. Build the concept graph and item metadata before attempting BKT/IRT/RL.
6. Implement one-question-at-a-time quiz sessions and immutable answer evidence before training models.
7. Keep server-side grading, ASC identity resolution, one-time nonce validation, and report authorization on the server.
8. Implement BKT as a transparent baseline; use IRT only after calibration; use spaced review based on delayed retrieval; use Information Theory only after candidate probabilities are meaningful.
9. Keep RL offline/experimental until a data-quality, evaluation, fairness, and rollback gate passes.
10. Use Game Theory to model the threat/incentive structure and to prioritize statistical integrity review; do not automate disciplinary decisions.
11. Keep the learning-state and integrity-state pipelines separate.
12. Link every teacher-facing metric and recommendation to a reproducible feature snapshot, source event/attempt IDs, date range, and model/policy version.
13. Add migrations, tests, indexes, rate limits, feature flags, retention rules, and rollback procedures before production rollout.
14. Do not claim a feature is implemented merely because its schema or documentation exists.

**Definition of done:** the existing LMS remains functional; teachers can create classrooms and YouTube-backed lessons; ASC learners can activate safely; students answer one quiz question at a time; the system maintains a versioned knowledge graph, a transparent mastery estimate, review schedule, question diagnostics, and evidence-linked teacher reports; advanced IRT/RL/game-theoretic analyses remain gated behind validated data and human oversight.
