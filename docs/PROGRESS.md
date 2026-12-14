# PROGRESS — Lumen LMS (đọc đầu tiên khi tiếp tục)

> File ghi lại trạng thái dự án ngắn gọn để AI/dev sau hiểu nhanh. Cập nhật mỗi lần làm việc.

## Trạng thái tổng quan

- **Stack:** MERN — React 19 + Vite 7 SPA (`client/`), Express 5 + Mongoose (`server/`), MongoDB. Deploy: Render (`render.yaml`) + Netlify.
- **Ngôn ngữ UI:** toàn bộ frontend **tiếng Việt** (`index.html` `lang="vi"`, `i18n` default `vi`, font Be Vietnam Pro nhúng trong certificate.js).
- **Motion:** framer-motion đã gỡ hoàn toàn; toàn bộ animation dùng **animejs@5.0.1** qua motion system `client/src/motion/`.
- **Verify gần nhất:** `npx eslint .` sạch, `npm run build` pass (~18s).

## Đã hoàn thành

| Hạng mục | Trạng thái |
|---|---|
| Dịch frontend → tiếng Việt | ✅ |
| `docs/PROGRESS.md` | ✅ |
| Anime.js v5 migration (theo `docs/ANIMEJS_EXPERT_IMPLEMENTATION_PROMPT.md`) | ✅ |
| YouTube/LMS Phase 1 — Lesson fields + playlist preview/import API + UI import | ✅ |
| Math.md Phase 2 — Classroom/ASC: models, credentials, activation, roster UI, challenge/verify | ✅ |
| Math.md Phase 3 — LearningSession/LearningEvent ingestion + ASC learner UI + telemetry | ✅ |

## Motion system (Anime.js)

- `client/package.json`: `animejs@5.0.1` exact pin; **không còn framer-motion** (grep sạch).
- `client/src/motion/`: tokens, presets, `useMotionPreferences` (OS reduced-motion + `preferences.animations`), `useAnimeScope`, `useMotionPresence`, `useStaggerInView`, helpers scroll/svg/text. Chi tiết: `client/src/motion/README.md`.
- Nguyên tắc: chỉ animate transform/opacity; CSS cho hover/focus; không setState mỗi frame; cleanup `scope.revert()`; reduced motion → hiển thị trạng thái cuối ngay.
- Đã migrate: Reveal, PageTransition, Modal, Drawer, Accordion, Tabs, Popover, MotionProvider (passthrough), các landing grids (CategoryGrid, FeatureGrid, FeaturedCourses, HowItWorks, TestimonialGrid, CoursesGrid), QuizPage, QuizBuilderPage, _AuthShell, LessonPlayerPage.

## YouTube / LMS data model (Math.md + LMS_ARCHITECTURE_DATA_YOUTUBE.md)

### Đã làm (Phase 1)

- `server/models/Lesson.model.js`: thêm `youtubeVideoId` (regex 11 ký tự), `youtubePlaylistId`, `youtubePlaylistItemId`, `sourceRevision`. Giữ nguyên `videoUrl/videoPublicId/videoProvider`.
- `server/utils/youtube.js`: parse URL/ID canonical-only (youtube.com, youtu.be; watch/shorts/live/embed/playlist), gọi YouTube Data API v3 (`playlistItems`, `videos` durations ISO-8601), oEmbed fallback không cần key.
- `server/config/env.js` + `.env.example`: `YOUTUBE_API_KEY` (optional, server-side only). Playlist cần key; video đơn vẫn import được qua oEmbed.
- `server/controllers/youtube.controller.js`: `previewYouTubeImport` (không ghi DB) + `importYouTubeContent` (bulk-create lessons vào section, order nối tiếp, dedupe videoId, cap 200).
- Routes (sau `protect + instructorOrAdmin`, ownership 404):
  - `POST /api/courses/:id/youtube/preview` body `{url}`
  - `POST /api/courses/:id/youtube/import` body `{url}` hoặc `{items, playlistId?, sectionId, isFreePreview?}`
- `lesson.controller.js`: whitelist thêm youtube fields; `videoUrl` tự suy ra từ `youtubeVideoId` khi provider=youtube (client không inject URL tùy ý).
- Validators: `youtube.validator.js` mới + chains youtube* trong `lesson.validator.js`.
- Client: `services/course.service.js` thêm `previewYouTubeImport`/`importYouTubeContent`; `components/instructor/YouTubeImportModal.jsx` (preview → chọn items → chọn chương → import); nút "Nhập YouTube" ở `CurriculumBuilderPage`; `LessonModal` gửi kèm youtube* fields.

### Đã làm (Phase 2 — ASC classroom foundation)

- Models: `Classroom` (status active/closed/archived, settings.optionalTelemetry), `StudentIdentity` (pseudonym HS-XXXXXX, rosterLabel, status pending/active/revoked, publicKeyJwk + keyFingerprint), `ActivationCredential` (HMAC hash only, single-use, 7d TTL), `AscNonce` (2min TTL, hashed, single-use), `AuditLog`.
- `server/utils/asc.js`: ECDSA P-256 helpers — `generateSecret` (hex raw + XXXX-XXXX display), `normalizeSecretInput`, `hashSecret`/`verifySecret` (HMAC), `generateNonce`, `fingerprintJwk`, `challengeMessage` (`LMS-ASC-V1
 cid 
 iid 
 nonce`), `signAscToken` (typ:'asc', 30m), `verifyDeviceSignature` (ieee-p1363).
- `middleware/asc.middleware.js`: verify ASC JWT + load active identity/classroom.
- `controllers/classroom.controller.js` + routes `/api/classrooms`: teacher CRUD (`/mine`, `/:id`), `roster/import` (≤500 rows, dedupe, issues activation+recovery secrets ONCE), `credentials/issue`, `identities/:id/revoke` (+reissue), public `activate`, ASC `identity/challenge`+`verify`.
- Client: `services/classroom.service.js` (+exported `ascRequest`), `utils/ascClient.js` (non-extractable ECDSA key in IndexedDB `lms-asc`), `utils/ascSession.js`, `ClassroomsPage`, `ClassroomDetailPage` (roster import textarea, one-time secrets modal w/ activation URLs, revoke/reissue), `ClassroomActivatePage` (`/activate?credential=&code=`), routes + dashboard card.

### Đã làm (Phase 3 — learning telemetry)

- Models: `LearningSession` (bounded counters: active/foreground/player/quiz/idle seconds, heartbeatCount, status, dataQuality), `LearningEvent` (eventId unique = idempotent, schemaVersion, envelope fields, payload ≤4KB, provenance, expiresAt TTL 180d).
- `controllers/learning.controller.js` + routes `/api/learning` (all `ascAuth`): `POST /sessions`, `POST /events/batch` (≤100, forbidden-key scan, session-ownership check, dup-tolerant insertMany), `POST /sessions/:id/heartbeat` (credited = min(serverΔ, clientΔ, 120s); stale>10min → timeout-end), `POST /sessions/:id/end`, `GET /context` + `GET /lessons/:lessonId` (ASC course outline; published or owner-preview).
- `validators/learning.validator.js`, `learningEventLimiter` (240/10min per identity) trong rateLimit.middleware.
- Client: `services/learning.service.js`, `utils/learningTelemetry.js` (uuid eventId, seq, queue cap 200, flush 15s + visibility/pagehide, heartbeat 30s), `AscClassroomPage` (`/classroom` outline), `AscLessonPage` (`/classroom/lessons/:id` — ReactPlayer YouTube/Cloudinary, telemetry hooks). ActivatePage → "Vào lớp học".

### Đã làm (Phase 4 — sequential quiz + concept evidence)

- `Quiz` model + validator + `QuizBuilderPage`: question metadata `conceptTags` (≤10), `difficulty` 1–5, `bloomLevel`, `videoAnchors`, `version` (spec §7.1); authoring UI (tags input + 2 select).
- `QuizAttempt` mở rộng tương thích: `studentIdentityId`, `classroomId`, `quizSessionId` (legacy user flow giữ nguyên).
- `QuizSession` model: questionOrder snapshot, currentQuestionId, responses[] (idempotencyKey), selectionReasons, maxQuestions blueprint, expiresAt TTL, status in_progress/completed/expired/abandoned.
- `utils/quizSelection.js`: deterministic explainable policy — reason codes `new_concept|low_mastery|spaced_retrieval|blueprint_coverage|difficulty_balance`, seed-based tie-break.
- `controllers/quizSession.controller.js` + routes `/api/learning/quizzes/:quizId/sessions`, `/api/learning/quiz-sessions/:id/{current,answer,finish,summary}` (tất cả `ascAuth`, server-authoritative grading, correctIndex chỉ trả sau khi persist, finish → QuizAttempt idempotent).
- `ConceptMastery` model + `utils/mastery.js`: Beta(1,1)-smoothed estimate per concept tag, cập nhật fire-and-forget khi finish quiz.
- `LearnerDailyAggregate` model (rebuildable, unique classroom+identity+date).
- Client: `AscQuizPage` (`/classroom/quizzes/:sessionId` — 1 câu/lần, radiogroup, feedback sau persist), route + link từ `AscLessonPage`.

### Đã làm (Phase 5 — teacher analytics)

- `controllers/analytics.controller.js` + routes `GET /api/classrooms/:id/analytics/{overview,learners/:identityId,concepts}` (sau `protect+instructorOrAdmin`, ownership check trong handler).
- Overview: roster/activated, active 7d, sessions + activeSecondsEstimate, quiz completion/avg score, insufficient_evidence/support_suggested counts, flagged `dataQuality=unavailable` sessions.
- Learner report: timeline 30d, event-type counts, quiz history, per-question stats, concept mastery, `support.status` rule-based (insufficient_evidence/on_track/support_suggested/review_data_quality) + reasons + caveats — không auto-fail.
- Concepts: per-concept aggregate (learners/evidence/avgMastery) + per-question correctRate.
- Client: `ClassroomAnalyticsPage` (`/instructor/classrooms/:id/analytics`) — stat cards, bảng concepts, learner drilldown panel; nút "Phân tích" trên `ClassroomDetailPage`; service fns trong `classroom.service.js`; route const `instructorClassroomAnalytics`.

### Đã làm thêm (backlog cleanup)

- `POST /api/courses/:id/youtube/sync` (`syncYouTubeContent`): re-resolve playlist/video server-side, refresh title/duration/playlistItemId + bump `sourceRevision` chỉ khi đổi, `appendNew`+`sectionId` để thêm video mới, không xóa lesson đã rời playlist (chỉ báo `missingFromPlaylist`). Fix bug validator: `sectionId` giờ validate từ body (trước `param()` sai nguồn).
- Modal "Nhập YouTube": nút "Đồng bộ playlist" khi preview là playlist; badge YouTube (icon MonitorPlay) trong `CurriculumTree` + `LessonPreview` khi `videoProvider==='youtube'`.
- `utils/dailyAggregate.js`: `recordSessionAggregate` (gọi khi session end explicit/timeout) + `recordQuizStart/FinishAggregate` — incremental upsert vào `LearnerDailyAggregate`. `distinctLessons`/`scrollMaxPct` vẫn do rebuild/on-read.

### Chưa làm (Math.md §12)

- Phase 6: model-based analysis (research stage — optional).
- `utils/dailyAggregate.js` + `scripts/rebuildAggregates.js` + `npm run rebuild:aggregates [classroomId]`: rebuild toàn bộ `LearnerDailyAggregate` từ LearningSession/QuizSession/LearningEvent (sessions, active seconds, quiz counts, distinctLessons, videoProgressSamples, scrollMaxPct, visibilityHiddenCount). Idempotent delete+insert theo scope.
- Fix: analytics learner report match `receivedAt` (trước dùng `occurredAt` không tồn tại → luôn trả rỗng).

### Còn lại

- Phase 6: model-based analysis — spec đánh dấu research-stage/optional (cần dataset đủ lớn, evaluation cohort, calibration); không implement trong codebase, chỉ là hướng nghiên cứu.
- Export báo cáo cho giáo viên với field allowlist (privacy-aware) — chưa có, spec §8.1 nhắc optional.

### Admin toàn quyền (vừa thêm)

- `GET /api/classrooms/mine`: admin (`role==='admin'`) nhận TẤT CẢ classrooms (bỏ filter instructor); instructor vẫn chỉ thấy lớp mình.
- `AdminLayout` nav thêm mục "Lớp học ASC" → `/instructor/classrooms` (InstructorRoute đã cho phép admin).
- Admin đã xem được: classrooms + roster identities (`getClassroom` qua `findOwnedClassroomOr404` có nhánh isAdmin), analytics overview/learner/concepts (cùng helper), users/courses moderation (`/api/admin/*`).
- Tài khoản admin: `npm run seed:admin` với `ADMIN_EMAIL`/`ADMIN_PASSWORD` — đã chạy tự động trong Render `buildCommand`; đổi password sau đó trong Trang cá nhân.
- Playlist sync/re-sync (`sourceRevision` đã có field sẵn để dùng).
- Frontend: hiển thị badge nguồn YouTube trong LessonPreview/CurriculumTree (chưa có — hiện chỉ dựa vào videoUrl).

## Deploy (Docker trên Render — single service)

- `Dockerfile` root multi-stage: build client (Vite, `VITE_API_BASE_URL=/api` same-origin) → server runtime (`npm ci --omit=dev`) → copy `client/dist` vào `/app/client/dist`.
- `server/index.js`: serve `client/dist` static + SPA fallback khi file tồn tại (chỉ trong production image; `/api/*` và `/api-docs` luôn thắng). `server/render.yaml` cũ đã xóa.
- `render.yaml` ROOT format mới (`projects/environments`, `runtime: docker`, repo `noname254014/lms-ptit`, `dockerContext: .`, `dockerfilePath: ./Dockerfile`). Env vars: MONGO_URI/JWT_*/Cloudinary/SMTP/ADMIN_*/YOUTUBE_API_KEY = `sync:false`; CLIENT_URL/CORS_ORIGINS prefill `https://lms-ptit.onrender.com`.
- Container CMD: `seedAdmin.js || skip; node index.js` — admin auto-seed khi ADMIN_* có, không crash nếu thiếu.
- Netlify KHÔNG còn cần — SPA được Express serve cùng domain → không CORS, cookie same-site.
- Cron jobs (cleanup drafts/tokens, certificate reminder) chưa port sang format mới — chạy tay qua Render Shell hoặc thêm sau.

## Deploy cũ (Netlify + Render riêng) — tham khảo

- Backend: `server/render.yaml` blueprint sẵn có; env vars cần: `MONGO_URI`, `JWT_*`, `CLIENT_URL`, `CLOUDINARY_*`, optional `YOUTUBE_API_KEY`, `REDIS_URL` (hoặc bỏ trống → in-memory limiter), SMTP optional.
- MongoDB: dùng MongoDB Atlas free tier (khuyến nghị) hoặc MongoDB trên Render.
- Frontend: Netlify/Vercel static build `client/` với `VITE_API_URL` (hoặc proxy /api). Chi tiết trong `docs/DEPLOYMENT.md` + `docs/RUNBOOK.md`.

## Lệnh hữu ích

```bash
cd client && npx eslint . && npm run build   # verify frontend
cd server && npm run dev                    # API :5000 (cần .env)
cd client && npm run dev                    # Vite :5173, proxy /api→5000
```

## Lưu ý cho AI tiếp theo

- Repo gốc: `github.com/Serkanbyx/lumen-lms` (Lumen LMS MERN).
- Convention dịch: Course=khóa học, Lesson=bài học, Section=chương, Quiz=bài kiểm tra; giữ nguyên thuật ngữ brand/tech.
- Quiz integrity: điểm chấm server-side, `correctIndex`/`explanation` không trả về client trước submit — không được phá.
- Khi sửa: cập nhật file docs liên quan + file này.
