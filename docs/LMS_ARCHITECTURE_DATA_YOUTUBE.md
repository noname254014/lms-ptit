# Lumen LMS — Kiến trúc mục tiêu, mô hình dữ liệu MongoDB và tích hợp YouTube

> **Tài liệu kiến trúc triển khai**  
> Phạm vi: mở rộng dự án LMS MERN hiện tại theo `Math.md` mới.  
> Ngôn ngữ: Tiếng Việt.  
> Phiên bản: 2.0 — bổ sung ORACLE Learning Intelligence Engine.  
> Trạng thái: đề xuất kiến trúc và kế hoạch migration; không phải mô tả rằng các chức năng mới đã được code.  
> Cập nhật quan trọng: Phần 18 trở đi bổ sung cách triển khai 8 lý thuyết trong `Math.md` v2.0. Các phần cũ được giữ nguyên để bảo toàn kiến trúc ban đầu; khi có xung đột, các quy tắc triển khai mới tại Phần II được ưu tiên.

---

## 1. Mục tiêu và nguyên tắc kiến trúc

Tài liệu này chuyển các yêu cầu trong `Math.md` thành kiến trúc có thể triển khai trên nền dự án hiện có. Mục tiêu là bổ sung lớp học (classroom), định danh sinh viên theo lớp (ASC), quiz tuần tự, learning analytics và phân tích dành cho giáo viên; đồng thời chuyển quy trình cung cấp video mới sang YouTube playlist/video embedding.

### 1.1 Những nguyên tắc không được phá vỡ

1. **Mở rộng, không viết lại LMS.** Tiếp tục sử dụng React + Vite ở frontend, Express ở backend, MongoDB/Mongoose làm dữ liệu chính và Redis nếu cần cache/queue. Không tạo microservice chỉ để phục vụ một tính năng.
2. **Course là nội dung; Classroom là một nhóm học cụ thể.** Một course có thể được dùng lại ở nhiều lớp, học kỳ hoặc khóa sinh viên khác nhau.
3. **Tài khoản giáo viên và tài khoản quản trị vẫn dùng `User`.** Sinh viên tham gia lớp bằng ASC thì không cần tạo một `User` MongoDB cho từng sinh viên.
4. **Không giả lập `userId` cho ASC.** Không gán ID giả vào `Enrollment`, `QuizAttempt` hoặc `User`. Những bản ghi mới phải tham chiếu đúng `StudentIdentity` hoặc `Classroom`.
5. **Kết quả đánh giá được chấm ở server.** Client không được quyết định đáp án đúng, điểm số cuối cùng hoặc mastery chính thức.
6. **Dữ liệu phân tích phải có nguồn gốc.** Mỗi chỉ báo trong dashboard cần truy xuất được về event, câu trả lời, video progress hoặc aggregate đã tạo ra nó.
7. **Không biến telemetry thành giám sát tuyệt đối.** Thời gian mở trang, hover, focus, visibility hoặc tab-switch chỉ là tín hiệu có giới hạn; không phải bằng chứng chắc chắn về sự chú ý, gian lận hay việc sinh viên thực sự học.
8. **Không tải video mới lên Cloudinary.** Video bài giảng mới được phát từ YouTube bằng embed/player. Cloudinary có thể tiếp tục phục vụ ảnh, thumbnail do hệ thống quản lý và video cũ trong giai đoạn chuyển đổi.
9. **Không xóa dữ liệu cũ trong một lần deploy.** Dùng migration có kiểm tra, feature flags, backup và khả năng rollback.

### 1.2 Phạm vi chức năng mục tiêu

- Giáo viên tạo course hoặc dùng lại course hiện có.
- Giáo viên tạo classroom, nhập danh sách sinh viên và tạo thông tin kích hoạt ASC.
- Giáo viên thêm một YouTube playlist hoặc các video YouTube riêng lẻ; backend lấy metadata và tạo/cập nhật cấu trúc `Section`/`Lesson` sau khi giáo viên xác nhận.
- Sinh viên mở QR/link lớp, kích hoạt định danh trên thiết bị, rồi học mà không cần tài khoản LMS truyền thống.
- Sinh viên xem video và làm quiz tuần tự, từng câu một.
- Hệ thống thu thập event học tập ở mức tối thiểu cần thiết, tổng hợp thành chỉ số và hiển thị dashboard giải thích được cho giáo viên.
- Giáo viên xem tiến độ, câu hỏi khó, khái niệm còn yếu, xu hướng tham gia và các dấu hiệu cần hỗ trợ; hệ thống không tự động kết luận sinh viên gian lận.

---

## 2. Kiến trúc hiện tại và phần cần mở rộng

### 2.1 Nền tảng đang có

Dự án hiện là một ứng dụng MERN dạng **modular monolith**: một backend Express phục vụ API, một frontend React/Vite, MongoDB lưu dữ liệu và các tích hợp ngoài như Redis/Cloudinary. Không cần tách thành nhiều dịch vụ ở giai đoạn này.

| Khu vực | Thành phần hiện có | Vai trò hiện tại |
|---|---|---|
| Frontend | React 19, Vite 7 | Giao diện học viên, giảng viên, quản trị |
| Backend | Node.js 20+, Express 5 | REST API, middleware, xác thực, nghiệp vụ |
| Database | MongoDB + Mongoose 9 | Lưu người dùng, khóa học, bài học, ghi danh, quiz và lượt làm |
| Cache/queue | Redis tùy cấu hình | Hỗ trợ cache hoặc tác vụ nền; không phải nguồn dữ liệu chính |
| Video | Cloudinary, YouTube, Vimeo qua `Lesson.videoProvider` | Bài học có thể tham chiếu URL video; video upload hiện có đường Cloudinary |
| Player | `react-player` trong luồng học hiện tại | Phát video bài học |
| Authentication | JWT và role hiện có | Xác thực `student`, `instructor`, `admin` |
| Analytics | `client/src/utils/analytics.js` | Wrapper Plausible/Umami tùy cấu hình; chưa phải learning analytics first-party |

Các model đã có gồm `User`, `Course`, `Section`, `Lesson`, `Enrollment`, `Quiz` và `QuizAttempt`. Các API được tổ chức theo nhóm auth, courses, sections, lessons, quizzes, enrollments, instructors, users, upload và admin.

### 2.2 Những gì đã có thể tái sử dụng

- `User`: giữ nguyên cho giảng viên, quản trị viên và các tài khoản học viên truyền thống.
- `Course`: tiếp tục là gốc của nội dung khóa học và quy trình kiểm duyệt hiện có.
- `Section` và `Lesson`: tiếp tục là cấu trúc chương/mục và bài học.
- `Quiz`: giữ câu hỏi, phương án, đáp án đúng và giải thích ở phía server; `toStudentView()` tiếp tục loại `correctIndex` và `explanation` khỏi dữ liệu trả cho học viên trước khi nộp bài.
- `QuizAttempt`: giữ lịch sử bài làm của luồng tài khoản hiện tại; mở rộng tương thích để phân biệt attempt của `User` và attempt của ASC.
- `Enrollment`: giữ cho luồng ghi danh tài khoản hiện tại. Không dùng enrollment giả để biểu diễn thành viên ASC.
- `Lesson.videoProvider`, `videoUrl`: tận dụng để hỗ trợ YouTube; bổ sung ID playlist/item để có thể đồng bộ playlist bền vững.
- `LessonPlayerPage.jsx`: tái sử dụng layout và điều hướng bài học, nhưng cần player adapter cho YouTube để đọc trạng thái và thời gian phát chính xác.

### 2.3 Khoảng trống hiện tại

| Khoảng trống | Hiện trạng | Bổ sung đề xuất |
|---|---|---|
| Lớp học theo học kỳ/nhóm | Chưa có model classroom độc lập | Thêm `Classroom` |
| Sinh viên không cần account | Model `Enrollment` và `QuizAttempt` hiện gắn với `User` | Thêm `StudentIdentity` theo phạm vi classroom |
| Kích hoạt ASC an toàn | Chưa có flow đầy đủ | Thêm `ActivationCredential` và quy trình một lần |
| Nhập playlist | Lesson form chỉ nhận URL video đơn; chưa có quy trình playlist import/sync | Thêm YouTube playlist service và màn preview/confirm |
| Quiz từng câu | `QuizAttempt` hiện thiên về gửi bộ câu trả lời trong một lần | Thêm `QuizSession` cho trạng thái làm bài từng câu; vẫn lưu attempt chính thức khi hoàn tất |
| Learning telemetry | Analytics hiện là Plausible/Umami wrapper | Thêm event schema first-party và aggregate |
| Dashboard học tập | Chưa có knowledge tracing và evidence ledger cho giáo viên | Thêm analytics service/API/UI |
| Liên kết khái niệm | Quiz chưa có taxonomy kiến thức chuẩn | Thêm concept tags, difficulty và metadata sư phạm |

**Phân biệt quan trọng:** `VITE_FEATURE_ANALYTICS` / `FEATURE_ANALYTICS` hiện dùng cho analytics website (nếu được bật), không tự động trở thành learning analytics. Nên đặt feature flag riêng `FEATURE_LEARNING_ANALYTICS`.

---

## 3. Kiến trúc đích

### 3.1 Sơ đồ tổng thể

```mermaid
flowchart TB
    T[Giáo viên / Admin] --> WEB[React Instructor UI]
    S[Sinh viên] --> SW[React Student UI / ASC]
    WEB --> API[Express REST API]
    SW --> API

    API --> AUTH[Auth + RBAC + ASC verification]
    API --> COURSE[Course / Section / Lesson]
    API --> CLASS[Classroom + Roster]
    API --> QUIZ[Sequential Quiz Engine]
    API --> LEARN[Learning Event Ingestion]
    API --> YT[YouTube Playlist Service]

    AUTH --> MDB[(MongoDB)]
    COURSE --> MDB
    CLASS --> MDB
    QUIZ --> MDB
    LEARN --> MDB
    YT --> MDB

    YT --> YDATA[YouTube Data API]
    SW --> IFRAME[YouTube IFrame Player]
    IFRAME --> SW

    MDB --> AGG[Analytics Aggregation / Knowledge Tracing]
    AGG --> MDB
    AGG --> DASH[Teacher Analytics Dashboard]
    DASH --> WEB

    API -. optional cache / queue .-> REDIS[(Redis)]
    API --> OBS[Structured logs / monitoring]
```

### 3.2 Ranh giới module backend

Giữ một backend Express, chia module theo trách nhiệm:

```text
server/src/
  models/
    User.js                       # đã có
    Course.js                     # đã có
    Section.js                    # đã có
    Lesson.js                     # mở rộng nguồn YouTube
    Enrollment.js                 # giữ luồng user-based
    Quiz.js                       # thêm taxonomy/metadata
    QuizAttempt.js                # tương thích legacy + ASC
    Classroom.js                  # mới
    StudentIdentity.js            # mới
    ActivationCredential.js       # mới
    QuizSession.js                # mới
    LearningSession.js            # mới
    LearningEvent.js              # mới
    LearnerDailyAggregate.js      # mới
    ConceptMastery.js             # mới
    AuditLog.js                   # mới
  routes/
    classroom.routes.js           # mới
    learning.routes.js            # mới
    youtube.routes.js             # mới
    quiz.routes.js                 # mở rộng
  controllers/
    classroom.controller.js       # mới
    learning.controller.js        # mới
    youtube.controller.js         # mới
    quiz.controller.js            # mở rộng
  services/
    asc.service.js                # mới
    youtubePlaylist.service.js    # mới
    sequentialQuiz.service.js    # mới
    learningAnalytics.service.js # mới
    mastery.service.js            # mới
  middleware/
    authenticate.js               # giữ JWT hiện tại
    authorize.js                  # giữ RBAC hiện tại
    verifyAsc.js                  # mới
```

Tên thư mục thực tế cần được đối chiếu với cấu trúc source hiện tại trước khi tạo file; sơ đồ trên là phân chia trách nhiệm mục tiêu, không phải yêu cầu đổi toàn bộ naming convention.

### 3.3 Ranh giới frontend

Giữ các trang instructor/student hiện tại. Bổ sung các màn hình mới và tái sử dụng component thay vì tạo frontend độc lập.

```text
client/src/
  pages/instructor/
    InstructorDashboardPage.jsx  # mở rộng entry điểm vào lớp học
    ClassroomListPage.jsx        # mới
    ClassroomCreatePage.jsx      # mới
    ClassroomDetailPage.jsx      # mới
    ClassroomRosterPage.jsx      # mới
    ClassroomAnalyticsPage.jsx   # mới
    CurriculumBuilderPage.jsx    # hiện có, thêm playlist import
    LessonModal.jsx              # hiện có, chọn YouTube/legacy source
  pages/student/
    LessonPlayerPage.jsx         # hiện có, thêm YouTube player adapter
    QuizSessionPage.jsx          # mới, một câu mỗi màn hình
    AscActivationPage.jsx        # mới
  components/
    youtube/YouTubePlaylistImport.jsx # mới
    youtube/YouTubePlayer.jsx         # mới
    classroom/RosterImport.jsx        # mới
    classroom/ActivationQr.jsx        # mới
    analytics/MasteryTable.jsx        # mới
    analytics/EngagementTimeline.jsx # mới
    analytics/EvidenceDrawer.jsx      # mới
  services/
    classroomApi.js              # mới
    learningApi.js               # mới
    youtubeApi.js                # mới
  utils/
    analytics.js                 # giữ cho web analytics, không thay thế learning telemetry
```

---

## 4. Thiết kế lớp học và danh tính sinh viên ASC

### 4.1 Phân biệt Course và Classroom

| Thực thể | Ý nghĩa | Ví dụ |
|---|---|---|
| `Course` | Nội dung học có thể tái sử dụng | Toán rời rạc 1 |
| `Section` | Chương/phần trong course | Quan hệ và đồ thị |
| `Lesson` | Bài học/video/tài liệu | Bài 03 — Đồ thị Euler |
| `Classroom` | Một nhóm sinh viên học course ở một kỳ cụ thể | Toán rời rạc 1 — D24 — Nhóm 02 — HK2 |
| `StudentIdentity` | Danh tính của một sinh viên trong đúng classroom đó | Mã SV đã băm + tên hiển thị + public key |

Một `Course` có thể được liên kết với nhiều `Classroom`. Không nhân bản toàn bộ nội dung course cho mỗi lớp nếu chỉ khác danh sách sinh viên, lịch học hoặc cài đặt lớp.

### 4.2 Model `Classroom`

Các trường đề xuất:

```js
{
  _id: ObjectId,
  courseId: ObjectId,            // ref Course
  instructorId: ObjectId,       // ref User; chỉ instructor/admin hợp lệ
  name: String,
  classCode: String,             // mã dễ đọc, không dùng làm secret
  semester: String,
  academicYear: String,
  timezone: String,              // ví dụ Asia/Ho_Chi_Minh
  status: 'draft' | 'active' | 'archived',
  startsAt: Date,
  endsAt: Date,
  settings: {
    ascEnabled: Boolean,
    sequentialQuizEnabled: Boolean,
    learningAnalyticsEnabled: Boolean,
    allowReactivation: Boolean,
    rawEventRetentionDays: Number
  },
  createdAt: Date,
  updatedAt: Date,
  archivedAt: Date | null
}
```

**Index:**
- `{ instructorId: 1, status: 1, updatedAt: -1 }`
- `{ courseId: 1, semester: 1, academicYear: 1 }`
- `classCode` unique nếu class code được phát hành toàn hệ thống; nếu chỉ unique theo instructor thì dùng compound index phù hợp.

Mã lớp chỉ dùng để tìm lớp, không phải mật khẩu. Quyền tham gia phải dựa trên credential kích hoạt có entropy cao.

### 4.3 Model `StudentIdentity`

Đây là danh tính theo lớp, không phải tài khoản toàn hệ thống. Một người có thể có identity khác nhau ở hai classroom.

```js
{
  _id: ObjectId,
  classroomId: ObjectId,         // ref Classroom
  displayName: String,
  rosterRef: String,             // mã nội bộ/ẩn danh của dòng roster, nếu cần
  rosterCodeHash: String,        // HMAC/hash có salt; không lưu mã sinh viên dạng rõ
  publicAlias: String,           // random, không mã hóa trực tiếp MSSV
  publicKey: String,             // public key của key pair trên thiết bị
  keyFingerprint: String,
  keyStatus: 'pending' | 'active' | 'revoked' | 'recovery_required',
  status: 'invited' | 'active' | 'suspended' | 'withdrawn',
  activatedAt: Date | null,
  lastSeenAt: Date | null,
  createdAt: Date,
  updatedAt: Date
}
```

**Không lưu private key trên MongoDB.** Private key được tạo ở trình duyệt/thiết bị và lưu bằng cơ chế phù hợp như IndexedDB với non-extractable `CryptoKey` khi nền tảng hỗ trợ. Backend chỉ lưu public key/fingerprint và trạng thái thu hồi.

**Index:**
- `{ classroomId: 1, publicAlias: 1 }` unique.
- `{ classroomId: 1, rosterCodeHash: 1 }` unique khi `rosterCodeHash` tồn tại.
- `{ classroomId: 1, status: 1 }`.

Không dùng email hoặc MSSV làm `publicAlias`. Không cho truy vấn identity chỉ bằng một public alias không kèm classroom.

### 4.4 Model `ActivationCredential`

Lưu credential kích hoạt một lần hoặc recovery token, luôn lưu hash/HMAC thay vì giá trị raw:

```js
{
  _id: ObjectId,
  classroomId: ObjectId,
  studentIdentityId: ObjectId,
  tokenHash: String,
  purpose: 'initial_activation' | 'device_recovery' | 'key_rotation',
  expiresAt: Date,
  consumedAt: Date | null,
  revokedAt: Date | null,
  createdBy: ObjectId,           // ref User
  createdAt: Date
}
```

- QR chỉ chứa URL kích hoạt và secret đủ mạnh; không chứa MSSV, tên hoặc private key.
- Secret phải dùng một lần, có thời hạn ngắn và bị thu hồi sau khi sử dụng.
- Hạn chế tốc độ thử token, ghi audit log khi phát hành/thu hồi/kích hoạt.
- Không ghi token raw vào log, analytics, URL tracking hoặc error report.
- Có quy trình recovery rõ ràng: xác minh qua giáo viên/quản trị, thu hồi public key cũ và đăng ký key mới.

### 4.5 Luồng giáo viên tạo lớp

1. Giáo viên đăng nhập bằng tài khoản `User` có role `instructor` hoặc quyền admin phù hợp.
2. Tạo classroom, chọn `Course`, học kỳ, thời gian, timezone và chính sách analytics.
3. Nhập roster bằng CSV/XLSX. Backend kiểm tra định dạng, trùng lặp và quyền truy cập; giao diện hiển thị preview trước khi lưu.
4. Chuẩn hóa roster. Nếu cần đối chiếu mã sinh viên, tạo `rosterCodeHash` bằng HMAC server-side secret; không lưu mã dạng rõ trừ khi nghiệp vụ/nhà trường thực sự yêu cầu.
5. Tạo một `StudentIdentity` cho mỗi thành viên, sinh `publicAlias` ngẫu nhiên và credential kích hoạt riêng.
6. Giáo viên in/tải QR hoặc gửi link kích hoạt riêng. Không dùng một QR chứa chung quyền truy cập cho toàn lớp.
7. Sinh viên quét QR, kích hoạt trên thiết bị, tạo key pair tại client và gửi public key lên server.
8. Backend xác thực credential, đánh dấu đã dùng, cập nhật identity sang `active`; client giữ private key.
9. Sinh viên vào lớp và học. Các request ASC được xác thực bằng token ngắn hạn kết hợp proof/challenge theo thiết kế `Math.md`.

### 4.6 Xác thực ASC và quyền truy cập

- JWT hiện tại vẫn dùng cho tài khoản `User` như giáo viên/admin và học viên cũ.
- ASC là một principal riêng, được xác thực qua middleware riêng (`verifyAsc`) và có scope giới hạn trong đúng `classroomId`.
- Không cho ASC truy cập `/api/admin`, trang instructor, API chỉnh sửa course hoặc dữ liệu identity của sinh viên khác.
- Không dùng `StudentIdentity` thay thế `User` ở những nghiệp vụ cần email/password hoặc role toàn hệ thống.
- Challenge/response giúp chứng minh quyền sở hữu private key tại thời điểm request; nó **không chứng minh sinh viên đang ngồi trước màn hình hoặc thực sự chú ý**.

---

## 5. Tích hợp YouTube playlist và video streaming

### 5.1 Quyết định kiến trúc

Video bài giảng mới được phát trực tiếp từ YouTube bằng IFrame Player. Backend chỉ lưu metadata, ID video/playlist, thứ tự, nguồn và các mốc nội dung liên quan. Không tải bytes video về server, không đưa video lên Cloudinary và không proxy video qua Express.

Lý do:
- Không phải quản lý transcoding, storage và băng thông video.
- Giáo viên có thể quản lý playlist ở YouTube.
- LMS quản lý cấu trúc course/lesson, tiến độ học, quiz và analytics.
- YouTube IFrame Player API cung cấp playback state, thời gian phát, duration, playlist và playlist index để đồng bộ tiến độ ở mức hợp lý.

### 5.2 Cấu hình YouTube

Biến môi trường backend:

```env
YOUTUBE_API_KEY=your_server_side_key
YOUTUBE_PLAYLIST_IMPORT_ENABLED=true
```

- Chỉ dùng API key ở backend khi gọi YouTube Data API; không nhúng secret vào bundle frontend.
- Hạn chế API key theo API và môi trường triển khai nếu nhà cung cấp hỗ trợ.
- Theo dõi quota; cache metadata hợp lý; không gọi API theo từng heartbeat phát video.
- Với playlist private, API có thể yêu cầu OAuth/authorization phù hợp. Không giả định API key đọc được nội dung private.
- Chỉ nhập playlist/video mà giáo viên có quyền sử dụng hoặc quyền chia sẻ phù hợp. LMS không tải lại hoặc phân phối file video.

### 5.3 Luồng giáo viên nhập playlist

```mermaid
sequenceDiagram
    actor Teacher as Giáo viên
    participant UI as Instructor UI
    participant API as Express API
    participant YT as YouTube Data API
    participant DB as MongoDB

    Teacher->>UI: Dán playlist URL/ID
    UI->>API: POST /classrooms/:id/youtube/import-preview
    API->>API: Xác thực role + quyền sở hữu classroom
    API->>YT: Lấy playlist metadata và playlistItems
    YT-->>API: Tiêu đề, videoId, thứ tự, trạng thái
    API-->>UI: Preview danh sách + cảnh báo video không khả dụng
    Teacher->>UI: Xác nhận import
    UI->>API: POST /classrooms/:id/youtube/import-confirm
    API->>DB: Tạo/cập nhật Section và Lesson
    API-->>UI: Kết quả import + số bài được tạo/bỏ qua
```

Chi tiết:
1. Instructor dán URL hoặc playlist ID.
2. Backend parse ID, xác thực classroom và instructor.
3. Backend gọi `playlistItems.list` với pagination; lấy playlist metadata và metadata video cần thiết.
4. Trả preview cho giáo viên: tiêu đề, thứ tự, video ID, thumbnail, video riêng tư/đã xóa/không nhúng được nếu có thể xác định.
5. Giáo viên chọn section đích, quy tắc đặt tên bài và có thể bỏ các video không liên quan.
6. Khi xác nhận, backend tạo `Section` nếu cần và tạo `Lesson` cho từng video.
7. Ghi `sourcePlaylistId`, `sourcePlaylistItemId`, `youtubeVideoId`, `position` và `lastSyncedAt`.
8. Lưu một import record/audit event để có thể xem lại lần nhập.

Không tự động ghi đè các bài giảng đã được giáo viên chỉnh sửa nội dung/quiz khi đồng bộ playlist. Sync lần sau phải có preview và chiến lược merge.

### 5.4 Schema mở rộng cho `Lesson`

Giữ các trường hiện có để tương thích:

- `videoProvider`
- `videoUrl`
- `videoPublicId` (dùng cho video Cloudinary cũ)
- `duration`
- `order`, `sectionId`, `courseId`, nội dung text và cờ quiz hiện có.

Bổ sung có thể gồm:

```js
{
  videoProvider: 'cloudinary' | 'youtube' | 'vimeo',
  videoUrl: String,                    // canonical URL hoặc URL legacy
  youtubeVideoId: String,
  youtubePlaylistId: String | null,
  youtubePlaylistItemId: String | null,
  youtubePosition: Number | null,
  sourceType: 'manual' | 'youtube_playlist' | 'legacy_upload',
  sourceRevision: String | null,
  lastMetadataSyncAt: Date | null,
  videoPrivacyMode: 'standard' | 'privacy_enhanced',
  duration: Number
}
```

Không bắt buộc mọi lesson phải có playlist ID: video YouTube riêng lẻ vẫn có thể được thêm bằng `youtubeVideoId`.

### 5.5 Player và tracking tiến độ

Dùng YouTube IFrame Player API cho các lesson YouTube cần tracking chi tiết. Có thể tiếp tục dùng `react-player` cho nguồn legacy, nhưng nên tạo adapter thống nhất:

```ts
interface LessonPlayerAdapter {
  load(source): Promise<void>;
  play(): void;
  pause(): void;
  getCurrentTime(): number;
  getDuration(): number;
  getState(): 'unstarted' | 'playing' | 'paused' | 'ended' | 'buffering' | 'unknown';
  destroy(): void;
}
```

Client gửi event theo mốc hợp lý, ví dụ:
- `video_started`
- `video_progress` theo interval thưa (ví dụ 15–30 giây) hoặc khi vượt mốc phần trăm
- `video_paused`
- `video_seeked`
- `video_ended`
- `lesson_opened` / `lesson_completed`

Không gửi event 60 lần/giây. Server phải kiểm tra `lessonId`, `classroomId`, identity, duration hợp lý và tốc độ nhận event. Progress là telemetry do client báo cáo, không phải bằng chứng chống giả mạo tuyệt đối.

`youtube-nocookie.com` có thể dùng cho privacy-enhanced embed khi phù hợp. Cần kiểm tra quyền nhúng, chính sách nội dung, cookie/consent và CSP của môi trường deploy.

### 5.6 Xử lý playlist sync

Không coi playlist YouTube là nguồn dữ liệu duy nhất sau import. Khi nhập, LMS cần lưu snapshot metadata cần thiết để vẫn hiển thị cấu trúc khóa học nếu title/thumbnail bên YouTube đổi hoặc video biến mất.

Quy tắc sync:
- Video mới trong playlist: tạo lesson ở trạng thái cần xác nhận hoặc thêm vào cuối section theo cấu hình giáo viên.
- Video bị gỡ khỏi playlist: đánh dấu `sourceStatus: removed_from_playlist`; không xóa lesson và lịch sử học.
- Video thay đổi vị trí: hiện diff để giáo viên chọn có cập nhật thứ tự LMS hay không.
- Video không khả dụng: giữ lesson và hiện trạng thái unavailable; không xóa quiz/attempt/progress.
- Bài đã có quiz hoặc đã có sinh viên học: không tự động xóa hay đổi identity của lesson.

### 5.7 Xóa/bỏ video upload như thế nào?

- Ẩn hoặc loại bỏ luồng **upload video mới** khỏi `LessonModal`/`CurriculumBuilderPage` sau khi YouTube flow ổn định.
- Ngừng dùng `VideoDropzone.jsx` cho video mới và tắt endpoint video upload sau giai đoạn tương thích.
- Giữ upload ảnh/thumbnail nếu đang dùng Cloudinary.
- Không xóa `videoPublicId`, Cloudinary config hoặc video cũ ngay: lesson cũ có thể vẫn đang tham chiếu.
- Chỉ dọn asset video cũ sau khi có báo cáo tham chiếu, backup và phê duyệt; nếu lesson cũ tiếp tục cần phát, giữ adapter Cloudinary ở chế độ legacy.

---

## 6. Quiz tuần tự — một câu hỏi tại một thời điểm

### 6.1 Phân vai dữ liệu

- `Quiz`: định nghĩa bài quiz, danh sách câu hỏi, đáp án đúng và metadata.
- `QuizSession`: trạng thái làm bài đang diễn ra, vị trí câu hiện tại, các câu đã trả lời và thời gian.
- `QuizAttempt`: bản ghi kết quả cuối cùng/đã nộp, có thể dùng cho báo cáo, lịch sử và audit.

Không ghi mỗi lần chuyển câu thành một `QuizAttempt` mới. Một phiên quiz có thể tạo nhiều event, nhưng khi hoàn tất chỉ tạo một attempt chính thức (hoặc attempt theo retry policy đã công bố).

### 6.2 Schema `QuizSession`

```js
{
  _id: ObjectId,
  quizId: ObjectId,
  courseId: ObjectId,
  lessonId: ObjectId,
  classroomId: ObjectId,
  userId: ObjectId | null,            // legacy account-based learner
  studentIdentityId: ObjectId | null, // ASC learner
  status: 'in_progress' | 'submitted' | 'expired' | 'abandoned',
  questionOrder: [ObjectId],           // snapshot thứ tự question ID
  currentQuestionIndex: Number,
  responses: [{
    questionId: ObjectId,
    selectedOptionId: String | null,
    answerText: String | null,
    firstSeenAt: Date,
    answeredAt: Date | null,
    changedAt: Date | null,
    responseTimeMs: Number | null,
    revisionCount: Number
  }],
  startedAt: Date,
  lastActivityAt: Date,
  submittedAt: Date | null,
  expiresAt: Date,
  quizVersion: String,
  createdAt: Date,
  updatedAt: Date
}
```

Ràng buộc: mỗi session phải có đúng một principal (`userId` hoặc `studentIdentityId`), không phải cả hai và không phải không có cái nào. Có thể enforce bằng schema validation và service validation.

### 6.3 Flow làm quiz

1. Student yêu cầu bắt đầu quiz.
2. Backend kiểm tra quyền truy cập lesson/classroom, thời gian mở bài và chính sách retry.
3. Backend tạo `QuizSession`, chụp snapshot thứ tự câu hỏi và version quiz.
4. Backend chỉ trả nội dung câu hiện tại; không trả `correctIndex`, explanation hoặc đáp án nội bộ.
5. Student gửi câu trả lời hiện tại. Server xác thực session, index và question ID.
6. Server lưu response, timestamp server nhận và event liên quan; không công bố đáp án đúng ngay nếu chính sách quiz không cho phép.
7. Backend trả câu kế tiếp. Chỉ một câu ở trạng thái active trên giao diện.
8. Khi hết câu hoặc student submit, backend tính điểm dựa trên dữ liệu đáp án server-side, tạo `QuizAttempt` cuối cùng và khóa session.
9. Dashboard sử dụng attempt + event để phân tích; không dùng client score.

### 6.4 Quy tắc chọn câu

Chính sách đầu tiên nên đơn giản và giải thích được:
- Tôn trọng phạm vi quiz/lesson do giáo viên cấu hình.
- Tránh lặp câu đã trả lời trong cùng quiz session.
- Nếu bật adaptive mode, sử dụng `conceptMastery`, độ khó câu và coverage của khái niệm để chọn câu tiếp theo.
- Mỗi quyết định phải lưu reason code như `required_sequence`, `low_mastery_concept`, `review_due`, `coverage_balance`.
- Nếu chưa đủ dữ liệu, dùng thứ tự cố định hoặc blueprint do giáo viên cấu hình.
- Không dùng random route hoặc hidden checkpoint kiểu gameplay.

### 6.5 Cấu trúc metadata câu hỏi

Bổ sung trường cho từng câu hỏi hoặc question subdocument:

```js
{
  conceptTags: [String],
  difficulty: 1 | 2 | 3 | 4 | 5,
  bloomLevel: 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create',
  estimatedTimeSeconds: Number,
  videoAnchors: [{ startSeconds: Number, endSeconds: Number }],
  explanation: String,
  correctIndex: Number
}
```

`correctIndex` và `explanation` chỉ được trả về theo chính sách feedback, sau khi submit hoặc ở endpoint giáo viên. Bổ sung `conceptTags` có kiểm soát bằng taxonomy của course, tránh mỗi giáo viên dùng một kiểu viết khác nhau cho cùng khái niệm.

---

## 7. Learning Analytics và event storage

### 7.1 Event pipeline

```mermaid
flowchart LR
    PLAYER[YouTube Player] --> CLIENT[Student UI]
    QUIZ[Sequential Quiz UI] --> CLIENT
    CLIENT --> INGEST[Event API]
    INGEST --> VALIDATE[Validate identity, schema, rate, timestamps]
    VALIDATE --> EVENTS[(LearningEvent)]
    EVENTS --> AGG[Aggregation / Mastery Jobs]
    AGG --> DAILY[(LearnerDailyAggregate)]
    AGG --> MASTERY[(ConceptMastery)]
    DAILY --> REPORT[Teacher Analytics API]
    MASTERY --> REPORT
    EVENTS --> EVIDENCE[Evidence query]
    EVIDENCE --> REPORT
```

### 7.2 Model `LearningSession`

Lưu phiên học logic để tổng hợp thời gian; không xem đây là bằng chứng liên tục rằng người dùng đang tập trung.

```js
{
  _id: ObjectId,
  classroomId: ObjectId,
  studentIdentityId: ObjectId | null,
  userId: ObjectId | null,
  lessonId: ObjectId | null,
  startedAt: Date,
  lastHeartbeatAt: Date,
  endedAt: Date | null,
  activeSecondsEstimate: Number,
  foregroundSecondsEstimate: Number,
  playerSeconds: Number,
  quizSeconds: Number,
  idleSeconds: Number,
  clientSessionId: String,
  createdAt: Date,
  updatedAt: Date
}
```

Chỉ cộng thời gian từ heartbeat/event hợp lệ theo quy tắc timeout. Không cộng toàn bộ `endedAt - startedAt` thành study time nếu sinh viên để tab mở.

### 7.3 Model `LearningEvent`

Event là log append-only ở tầng ứng dụng. Sửa sai bằng event correction hoặc aggregate rebuild, không sửa/xóa tùy tiện sự kiện gốc trong khi chưa hết retention.

```js
{
  _id: ObjectId,
  eventId: String,                    // UUID từ client hoặc server-issued id
  classroomId: ObjectId,
  studentIdentityId: ObjectId | null,
  userId: ObjectId | null,
  learningSessionId: ObjectId | null,
  courseId: ObjectId | null,
  lessonId: ObjectId | null,
  quizId: ObjectId | null,
  quizSessionId: ObjectId | null,
  questionId: ObjectId | null,
  eventType: String,
  clientSequence: Number | null,
  clientOccurredAt: Date | null,
  receivedAt: Date,
  schemaVersion: Number,
  payload: Object,
  provenance: {
    source: 'web' | 'youtube_player' | 'quiz_engine' | 'server',
    clientVersion: String | null
  },
  expiresAt: Date | null
}
```

**Event types đề xuất:**

| Event | Payload tối thiểu | Ý nghĩa/giới hạn |
|---|---|---|
| `lesson_opened` | lessonId | Sinh viên mở bài; không có nghĩa là đã học |
| `page_visibility_changed` | visible, timestamp | Tab/page foreground/background; không xác định attention |
| `heartbeat` | sessionId, elapsed interval | Giúp estimate active session; cần timeout và rate limit |
| `video_started` | videoId, duration | Player báo bắt đầu phát |
| `video_progress` | currentTime, duration, percent | Mốc tiến độ phát, không chứng minh đã nhìn màn hình |
| `video_paused` | currentTime | Player pause |
| `video_seeked` | fromTime, toTime | Chỉ báo tua video |
| `video_ended` | currentTime, duration | Player báo kết thúc |
| `quiz_question_viewed` | questionId, index | Câu hỏi được render |
| `quiz_answer_submitted` | questionId, answer reference, responseTimeMs | Câu trả lời được gửi; nội dung nhạy cảm có thể lưu ở response record thay vì event payload |
| `quiz_answer_changed` | questionId, revisionCount | Số lần thay đổi câu trả lời |
| `quiz_submitted` | quizId, attemptId, score summary | Quiz hoàn tất |
| `hint_requested` | questionId, hintId | Dùng hint nếu hệ thống có hỗ trợ |
| `help_requested` | lessonId, topic | Sinh viên yêu cầu hỗ trợ |
| `interaction_region_hover` | regionId, dwellBucket | Tổng hợp hover theo vùng UI; không ghi tọa độ chuột thô |
| `interaction_region_focus` | regionId, durationBucket | Vùng nhận focus; không suy ra hiểu bài |

Không thu thập mọi mousemove. Với hover, chỉ ghi nhận vùng semantic do ứng dụng định nghĩa (ví dụ `question_stem`, `answer_option_1`, `hint_button`) và thời lượng theo bucket. Không lưu tọa độ X/Y, tốc độ chuột, nội dung ngoài LMS hoặc hành vi khi người dùng không ở trang học.

### 7.4 Model `LearnerDailyAggregate`

Đây là bảng tổng hợp có thể tạo lại từ event gốc:

```js
{
  _id: ObjectId,
  classroomId: ObjectId,
  studentIdentityId: ObjectId,
  date: String,                       // YYYY-MM-DD theo timezone của classroom
  activeSecondsEstimate: Number,
  foregroundSecondsEstimate: Number,
  videoSecondsReported: Number,
  videoCoverageByLesson: [{ lessonId: ObjectId, maxPositionSeconds: Number, coverageRatio: Number }],
  lessonsOpened: Number,
  quizQuestionsSeen: Number,
  quizQuestionsAnswered: Number,
  correctAnswers: Number,
  answerRevisionCount: Number,
  helpRequests: Number,
  hoverDwellByRegion: [{ regionId: String, dwellBucketCounts: Object }],
  eventCount: Number,
  calculationVersion: String,
  computedAt: Date
}
```

Không công bố `activeSecondsEstimate` như “thời gian học chính xác”. Dashboard cần nhãn “ước tính thời gian hoạt động” và tooltip giải thích cách tính.

### 7.5 Model `ConceptMastery`

Lưu ước lượng mức độ nắm vững theo sinh viên, lớp và concept:

```js
{
  _id: ObjectId,
  classroomId: ObjectId,
  studentIdentityId: ObjectId,
  courseId: ObjectId,
  conceptId: String,
  masteryEstimate: Number,            // 0..1
  confidence: Number,                 // 0..1
  evidenceCount: Number,
  correctCount: Number,
  incorrectCount: Number,
  lastEvidenceAt: Date | null,
  modelName: String,
  modelVersion: String,
  updatedAt: Date
}
```

- Đây là kết quả mô hình, không phải sự thật tuyệt đối về năng lực.
- Dashboard cần hiển thị độ tin cậy/số lượng bằng chứng; ít câu trả lời thì không nên đưa ra kết luận mạnh.
- Bắt đầu bằng mô hình đơn giản, có baseline rõ ràng; chỉ nâng cấp sang Bayesian Knowledge Tracing/Deep Knowledge Tracing khi có dữ liệu đủ chất lượng và đánh giá ngoại mẫu.
- Mọi thay đổi thuật toán phải tăng `modelVersion`, giữ khả năng tính lại aggregate.

---

## 8. Dashboard giáo viên và cơ chế đánh giá

### 8.1 Các góc nhìn nên có

1. **Tổng quan lớp:** số sinh viên được kích hoạt, sinh viên có hoạt động trong kỳ, tỷ lệ hoàn thành bài học và quiz, xu hướng theo tuần.
2. **Tiến độ cá nhân:** timeline mở bài, tiến độ video được báo cáo, quiz đã làm, lần cần xem lại và yêu cầu trợ giúp.
3. **Mức độ nắm vững theo concept:** heatmap sinh viên × concept, cùng số lượng bằng chứng và độ tin cậy.
4. **Phân tích câu hỏi:** tỷ lệ đúng, thời gian trả lời phân phối, tỷ lệ đổi đáp án, tỷ lệ bỏ qua, phân biệt theo nhóm/câu hỏi.
5. **Phân tích bài giảng/video:** đoạn video có tỷ lệ tua/thoát cao, lesson được mở nhưng ít có tiến độ, quiz gắn với lesson.
6. **Cảnh báo hỗ trợ sớm:** sinh viên ít hoạt động qua nhiều tuần, kết quả giảm, concept quan trọng có bằng chứng yếu, hoặc liên tục yêu cầu trợ giúp.
7. **Evidence drawer:** bấm vào từng chỉ báo để xem event/attempt/lesson cụ thể và khoảng thời gian hình thành chỉ báo.

### 8.2 Cách hiển thị để giáo viên đánh giá đúng

- Gắn nhãn từng dữ liệu là **observed** (sự kiện quan sát được), **derived** (chỉ số tính từ sự kiện) hoặc **estimated** (ước lượng bởi mô hình).
- Cho phép giáo viên xem mẫu số và khoảng thời gian. Ví dụ “tỷ lệ đúng 40% (2/5 câu)” thay vì chỉ hiện “40%”.
- Không hiển thị một số mastery lẻ như kết quả đo chính xác; hiển thị confidence và số bằng chứng đi cùng.
- Cảnh báo cần nêu lý do, ví dụ: “Chưa có quiz attempt trong 14 ngày và đã bỏ lỡ 3 bài bắt buộc”, không dùng nhãn mơ hồ như “lười học”.
- Cho phép giáo viên đánh dấu đã xem, thêm ghi chú hỗ trợ hoặc tắt cảnh báo sai; không sửa event gốc.
- Không xếp hạng công khai, bêu tên sinh viên hoặc tự động xử phạt bằng điểm telemetry.

### 8.3 Bảng chỉ số và giới hạn diễn giải

| Chỉ số | Tính từ | Có thể hỗ trợ giáo viên | Không được kết luận |
|---|---|---|---|
| Estimated active time | heartbeat, visibility, idle timeout | Nhận biết phiên có hoạt động tương đối dài/ngắn | Sinh viên tập trung từng giây |
| Video coverage reported | player currentTime/progress | Biết những đoạn player đã báo tiến độ | Sinh viên đã nhìn/nghe và hiểu video |
| Hover dwell by region | tổng hợp thời lượng hover theo vùng | Phát hiện vùng UI có tương tác nhiều/khó dùng | Sinh viên đã đọc kỹ hoặc hiểu phần đó |
| Answer response time | thời điểm render và submit | Phân tích phân phối thời gian trả lời | Thời gian lâu là không biết hoặc thời gian ngắn là gian lận |
| Answer revision count | số lần đổi câu trả lời | Tìm câu hỏi gây do dự hoặc cần viết lại | Đổi đáp án là hành vi đáng ngờ |
| Concept mastery estimate | chuỗi đúng/sai + metadata câu hỏi | Xác định concept cần ôn tập | Một điểm số đại diện đầy đủ năng lực |
| Tab switch/visibility | Page Visibility API | Bối cảnh kỹ thuật khi đang làm bài | Bằng chứng gian lận hoặc căn cứ auto-fail |

### 8.4 Gợi ý Knowledge Tracing

Bắt đầu với baseline dễ giải thích:
- Gom kết quả theo `conceptTags`.
- Dùng tỷ lệ đúng có làm trơn và hiển thị số lượng evidence.
- Không cập nhật mastery từ hover hoặc dwell time như thể đó là câu trả lời kiến thức.
- Dùng thời gian/sequence/attempt history để hiểu bối cảnh và ưu tiên hỗ trợ, không tự biến thành điểm năng lực.

Sau khi có dữ liệu đủ lớn và được đánh giá, có thể thử Bayesian Knowledge Tracing hoặc model theo chuỗi. Model phải được đánh giá qua train/test split theo thời gian, tránh rò rỉ event tương lai vào dự đoán quá khứ. Dashboard cần giải thích feature/provenance và giới hạn mô hình.

---

## 9. Quyết định MongoDB: giữ, sửa, thêm và ngừng sử dụng

### 9.1 Danh sách collection hiện có — giữ lại

| Collection/model | Quyết định | Lý do |
|---|---|---|
| `users` / `User` | **KEEP** | Tài khoản instructor/admin và student legacy vẫn cần; không xóa user cũ |
| `courses` / `Course` | **KEEP** | Gốc nội dung khóa học, lifecycle và thông tin hiển thị hiện có |
| `sections` / `Section` | **KEEP** | Cấu trúc chương/mục hiện có; playlist import có thể tạo section |
| `lessons` / `Lesson` | **KEEP + MODIFY** | Tiếp tục giữ bài cũ; thêm YouTube source metadata |
| `enrollments` / `Enrollment` | **KEEP** | Luồng ghi danh truyền thống gắn `userId`; ASC membership được quản lý riêng |
| `quizzes` / `Quiz` | **KEEP + MODIFY** | Giữ câu hỏi hiện có, thêm concept/difficulty/Bloom metadata |
| `quizattempts` / `QuizAttempt` | **KEEP + MODIFY** | Lịch sử làm quiz chính thức; cần hỗ trợ principal ASC mà không làm hỏng dữ liệu cũ |

**Không xóa collection nào trong lần triển khai đầu.** Không đổi tên collection chỉ để đồng bộ với naming convention mới; nếu Mongoose đã map collection cụ thể thì giữ mapping hoặc tạo migration được kiểm soát.

### 9.2 Collection mới cần thêm

| Collection/model | Bắt buộc? | Chức năng | Dữ liệu chính |
|---|---|---|---|
| `classrooms` | Có | Nhóm học theo kỳ | course, instructor, roster settings, status, semester |
| `studentidentities` | Có nếu dùng ASC | Danh tính sinh viên trong một classroom | classroom, public alias, roster hash, public key, status |
| `activationcredentials` | Có nếu dùng QR activation | Secret một lần/recovery | token hash, expiry, consumed/revoked |
| `quizsessions` | Có cho quiz tuần tự | Trạng thái bài làm đang diễn ra | question order, current index, responses, expiry |
| `learningsessions` | Khuyến nghị | Phiên học và ước lượng active time | start/heartbeat/end, session totals |
| `learningevents` | Có cho learning analytics | Event học tập append-only | event type, identity, lesson, timestamp, payload |
| `learnerdailyaggregates` | Khuyến nghị | Tổng hợp theo ngày | thời gian ước tính, video/quiz interactions |
| `conceptmasteries` | Khuyến nghị khi có taxonomy | Estimate theo concept | mastery, confidence, evidence count, model version |
| `auditlogs` | Khuyến nghị | Audit hành động quản trị/giáo viên | actor, action, target, timestamp, metadata |

Không cần tạo `ClassMember` riêng ở phiên bản đầu nếu `StudentIdentity` đã là membership record trong classroom. Không cần tạo graph database để triển khai knowledge tracing baseline; MongoDB hiện tại đủ cho giai đoạn đầu.

### 9.3 Thay đổi quan trọng cho `QuizAttempt`

Hiện tại `QuizAttempt` gắn với `userId`. Khi mở rộng ASC, có hai phương án:

**Khuyến nghị:** thêm `studentIdentityId` nullable, giữ `userId` nullable và validate đúng một principal:

```js
{
  userId: ObjectId | null,
  studentIdentityId: ObjectId | null,
  classroomId: ObjectId | null,
  quizId: ObjectId,
  courseId: ObjectId,
  quizSessionId: ObjectId | null,
  answers: [...],
  score: Number,
  submittedAt: Date
}
```

Điều kiện:
- Legacy attempt: `userId` có giá trị, `studentIdentityId` null.
- ASC attempt: `studentIdentityId` có giá trị, `userId` null và `classroomId` có giá trị.
- Không được có cả hai principal hoặc thiếu cả hai principal.
- Khi hoàn tất, snapshot question/version/answer cần đủ để báo cáo lịch sử kể cả Quiz được chỉnh sửa sau này.
- Giữ logic chấm điểm ở server; refactor `pre('validate')` hiện tại nếu nó giả định `userId` luôn tồn tại.

### 9.4 Index đề xuất

| Collection | Index |
|---|---|
| `classrooms` | `{ instructorId: 1, status: 1, updatedAt: -1 }` |
| `studentidentities` | unique `{ classroomId: 1, publicAlias: 1 }`; `{ classroomId: 1, status: 1 }` |
| `activationcredentials` | `{ tokenHash: 1 }` unique; TTL `{ expiresAt: 1 }` (chỉ sau khi xác minh retention/recovery policy) |
| `quizsessions` | `{ classroomId: 1, studentIdentityId: 1, status: 1 }`; TTL `{ expiresAt: 1 }` cho session chưa hoàn tất sau thời hạn |
| `learningsessions` | `{ classroomId: 1, studentIdentityId: 1, startedAt: -1 }` |
| `learningevents` | `{ eventId: 1 }` unique; `{ classroomId: 1, studentIdentityId: 1, receivedAt: -1 }`; `{ lessonId: 1, eventType: 1, receivedAt: -1 }`; TTL `{ expiresAt: 1 }` nếu có policy |
| `learnerdailyaggregates` | unique `{ classroomId: 1, studentIdentityId: 1, date: 1 }` |
| `conceptmasteries` | unique `{ classroomId: 1, studentIdentityId: 1, conceptId: 1 }` |
| `auditlogs` | `{ actorId: 1, createdAt: -1 }`; `{ targetType: 1, targetId: 1, createdAt: -1 }` |

Lưu ý TTL của MongoDB không phải công cụ xóa chính xác theo giây; xóa có độ trễ. Không dùng TTL cho `QuizAttempt`, `AuditLog` hoặc dữ liệu học vụ chính thức khi chưa có chính sách lưu trữ được phê duyệt.

### 9.5 Dữ liệu nào có thể xóa hoặc hết hạn?

| Dữ liệu | Quyết định | Điều kiện |
|---|---|---|
| Activation credential đã dùng/hết hạn | Có thể xóa sau thời gian chống tranh chấp ngắn | Chỉ giữ hash; đảm bảo audit cần thiết; policy rõ ràng |
| `QuizSession` chưa hoàn tất | Có thể TTL | Hết thời hạn session, không phải attempt đã submit |
| Raw `LearningEvent` | Có thể TTL theo retention | Ví dụ 90–180 ngày chỉ là đề xuất kỹ thuật; phải được trường/đơn vị vận hành phê duyệt |
| Daily aggregates / ConceptMastery | Có thể giữ lâu hơn | Đây là dữ liệu suy ra; cần chính sách lưu trữ, ẩn danh và khả năng rebuild |
| `QuizAttempt` đã nộp | Không tự động TTL | Là hồ sơ đánh giá; tuân theo chính sách học vụ |
| `AuditLog` | Không xóa tùy tiện | Phục vụ truy vết quyền truy cập và thay đổi dữ liệu |
| Video Cloudinary cũ | Chưa xóa | Chỉ dọn sau khi rà soát tham chiếu và backup |
| User/course/lesson/enrollment cũ | Không xóa trong migration | Có thể archive/soft-delete theo nghiệp vụ hiện có |

Không chọn retention period chỉ dựa trên tối ưu chi phí. Chủ sở hữu dữ liệu cần phê duyệt mục đích, thời gian lưu, quyền truy cập, cách xóa/ẩn danh và xử lý yêu cầu của người học.

### 9.6 Soft delete và archive

- `Classroom` kết thúc kỳ học: chuyển `status: archived`, thu hồi activation credentials và quyền truy cập đang hoạt động.
- `Course` bị ngừng sử dụng: ưu tiên trạng thái archive hiện có, không cascade-delete classroom hoặc quiz attempt.
- `Lesson` bị gỡ khỏi playlist: đánh dấu nguồn đã gỡ, không xóa lesson/progress/attempt.
- `StudentIdentity` rút khỏi lớp: đổi status `withdrawn` hoặc `suspended`; không xóa lịch sử đánh giá ngay.
- Xóa/anonymize dữ liệu cá nhân phải qua policy, giữ nguyên tính nhất quán tham chiếu và hồ sơ đánh giá theo quy định áp dụng.

---

## 10. API mục tiêu

Tên route dưới đây là đề xuất. Cần ghép với convention hiện tại trong `server` và không tạo route trùng.

### 10.1 Classroom và roster

| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `POST` | `/api/classrooms` | Instructor | Tạo classroom |
| `GET` | `/api/classrooms` | Instructor | Liệt kê lớp của giáo viên |
| `GET` | `/api/classrooms/:id` | Instructor/member phù hợp | Chi tiết lớp theo quyền |
| `PATCH` | `/api/classrooms/:id` | Owner/Admin | Cập nhật cấu hình/lifecycle |
| `POST` | `/api/classrooms/:id/roster/preview` | Owner/Admin | Preview file roster |
| `POST` | `/api/classrooms/:id/roster/import` | Owner/Admin | Import roster đã xác nhận |
| `POST` | `/api/classrooms/:id/activation-credentials` | Owner/Admin | Tạo credential/QR |
| `POST` | `/api/asc/activate` | Public + credential verification | Kích hoạt identity trên thiết bị |
| `POST` | `/api/asc/challenge` | ASC | Xin challenge |
| `POST` | `/api/asc/verify` | ASC | Proof-of-possession |

### 10.2 YouTube playlist

| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `POST` | `/api/classrooms/:id/youtube/import-preview` | Owner/Admin | Lấy preview playlist |
| `POST` | `/api/classrooms/:id/youtube/import-confirm` | Owner/Admin | Tạo lesson từ preview đã duyệt |
| `POST` | `/api/classrooms/:id/youtube/sync-preview` | Owner/Admin | So sánh thay đổi playlist |
| `POST` | `/api/classrooms/:id/youtube/sync-confirm` | Owner/Admin | Áp dụng diff đã duyệt |

### 10.3 Quiz tuần tự

| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `POST` | `/api/quizzes/:id/sessions` | Student/ASC | Bắt đầu phiên quiz |
| `GET` | `/api/quiz-sessions/:sessionId/current` | Owner session | Lấy đúng câu hiện tại |
| `POST` | `/api/quiz-sessions/:sessionId/answer` | Owner session | Gửi đáp án câu hiện tại |
| `POST` | `/api/quiz-sessions/:sessionId/next` | Owner session | Chuyển câu theo server state |
| `POST` | `/api/quiz-sessions/:sessionId/submit` | Owner session | Nộp quiz và tạo attempt |
| `GET` | `/api/quiz-sessions/:sessionId/result` | Owner/Instructor | Kết quả theo policy |

Không tin `questionIndex`, điểm số hoặc `correctIndex` do client gửi. Server quyết định câu tiếp theo và chấm bài.

### 10.4 Learning Analytics

| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| `POST` | `/api/learning/events/batch` | Student/ASC | Nhận batch event đã validate |
| `POST` | `/api/learning/sessions/start` | Student/ASC | Mở learning session |
| `POST` | `/api/learning/sessions/heartbeat` | Student/ASC | Heartbeat thưa, rate-limited |
| `POST` | `/api/learning/sessions/end` | Student/ASC | Kết thúc phiên |
| `GET` | `/api/classrooms/:id/analytics/overview` | Owner/Admin | Tổng quan lớp |
| `GET` | `/api/classrooms/:id/analytics/students/:identityId` | Owner/Admin | Phân tích cá nhân |
| `GET` | `/api/classrooms/:id/analytics/concepts` | Owner/Admin | Mastery theo concept |
| `GET` | `/api/classrooms/:id/analytics/questions` | Owner/Admin | Phân tích câu hỏi |
| `GET` | `/api/classrooms/:id/analytics/evidence` | Owner/Admin | Evidence chi tiết cho chỉ báo |

Mọi API analytics phải scope theo classroom mà giáo viên được phép xem. Không nhận `classroomId` từ client rồi tin trực tiếp; backend xác minh quan hệ instructor-owner/member.

---

## 11. Quyền truy cập và bảo mật dữ liệu

### 11.1 Ma trận quyền khái quát

| Tác vụ | Student account | ASC student | Instructor owner | Admin |
|---|---:|---:|---:|---:|
| Xem course public/published | Có | Theo quyền lớp | Có | Có |
| Học lesson đã được cấp quyền | Có | Chỉ trong classroom được kích hoạt | Có | Có |
| Gửi quiz answer | Có | Có trong session của mình | Không thay student | Theo quyền quản trị/audit |
| Xem attempt của bản thân | Có | Có | Không | Theo policy |
| Xem analytics cả lớp | Không | Không | Có | Có |
| Xem danh sách roster | Không | Không | Có | Có |
| Tạo/import playlist | Không | Không | Có | Có |
| Sửa course | Theo quyền hiện tại nếu có | Không | Theo owner/policy hiện tại | Có |
| Thu hồi ASC identity | Không | Không | Có trong lớp mình | Có |

### 11.2 Những dữ liệu tuyệt đối không được log

- Password, JWT, ASC bearer token, activation raw token.
- Private key hoặc dữ liệu có thể tái tạo private key.
- MSSV/email/định danh rõ trong event payload nếu không cần thiết.
- `correctIndex`/đáp án nội bộ ở log client hoặc response API trước khi được phép công bố.
- Nội dung file roster thô trong log lỗi.

### 11.3 Chống lạm dụng telemetry

- Validate payload bằng schema/version.
- Giới hạn số event/identity/session và kích thước batch.
- Chống replay bằng `eventId`, sequence và server timestamp; coi timestamp client là dữ liệu không đáng tin tuyệt đối.
- Loại bỏ event trùng lặp idempotently.
- Giới hạn loại event được client phát; các event nhạy cảm như quiz scoring phải được server tạo.
- Không dùng IP trùng hoặc thiết bị trùng làm bằng chứng vi phạm.
- Không auto-fail quiz chỉ dựa vào tab switch, visibility, hover hay thời gian trả lời.

---

## 12. Lộ trình migration an toàn

### Phase 0 — Baseline và bảo vệ dữ liệu

- Backup MongoDB và xác minh khả năng restore.
- Ghi lại schema/index hiện tại và số lượng document từng collection.
- Tạo staging environment với data ẩn danh.
- Bổ sung tests cho luồng login, course, lesson, enrollment và quiz hiện tại.
- Xác định chính xác tên model/collection và enum đang dùng từ source trước khi chạy migration.

### Phase 1 — Classroom và ASC, chưa thay đổi legacy flow

- Thêm `Classroom`, `StudentIdentity`, `ActivationCredential`.
- Thêm API và UI tạo lớp/roster/activation.
- Không thay đổi `Enrollment` hiện tại.
- Cho phép pilot một lớp nhỏ; xác minh quyền truy cập giữa hai lớp không giao nhau.

### Phase 2 — YouTube single video và playlist import

- Bổ sung metadata YouTube vào `Lesson`.
- Tạo playlist preview/confirm và import record.
- Tạo IFrame player adapter.
- Đo tiến độ player với event interval thưa.
- Chuyển video upload thành legacy-only, nhưng chưa xóa asset/config cũ.

### Phase 3 — Sequential Quiz

- Thêm `QuizSession`.
- Giữ `QuizAttempt` cũ hoạt động cho tài khoản legacy.
- Tạo luồng start/current/answer/next/submit cho cả User và ASC.
- Đảm bảo server grading, answer secrecy, attempt snapshot và idempotency.
- Chạy regression tests cho quiz cũ trước khi bật feature flag.

### Phase 4 — Learning Analytics

- Thêm `LearningSession`/`LearningEvent` và event schema versioning.
- Xây aggregation daily và dashboard overview trước.
- Thêm `ConceptMastery` baseline có confidence/evidence count.
- Hiển thị evidence drawer và cảnh báo dạng hỗ trợ.
- Thử nghiệm với dữ liệu pilot; kiểm tra false positives và độ ổn định trước khi mở rộng.

### Phase 5 — Ngừng upload video mới và dọn dẹp có điều kiện

- Tắt lựa chọn upload video trong UI khi playlist flow ổn định.
- Tắt endpoint upload video bằng feature flag.
- Giữ upload ảnh và legacy playback.
- Chỉ xóa file Cloudinary cũ sau khi truy vấn xác nhận không còn lesson tham chiếu, backup và phê duyệt.
- Chỉ thêm TTL cho raw events/session khi policy retention được xác nhận.

### 12.1 Feature flags đề xuất

```env
FEATURE_CLASSROOMS=false
FEATURE_ASC=false
FEATURE_YOUTUBE_PLAYLIST_IMPORT=false
FEATURE_SEQUENTIAL_QUIZ=false
FEATURE_LEARNING_ANALYTICS=false
FEATURE_VIDEO_UPLOADS=true
YOUTUBE_API_KEY=
YOUTUBE_PLAYLIST_IMPORT_ENABLED=false
```

Giá trị production được bật theo từng giai đoạn sau khi kiểm thử. Nếu có biến `VITE_*`, chỉ dùng cho cấu hình client không bí mật; API key YouTube phải ở backend. Flag web analytics hiện có không nên bị tái sử dụng làm flag cho learning analytics.

---

## 13. Kiểm thử và tiêu chí nghiệm thu

### 13.1 Classroom và ASC

- Instructor A không thể truy cập roster/analytics của classroom Instructor B.
- Một identity không thể truy cập lesson hoặc quiz của classroom khác.
- Credential đã dùng/hết hạn/thu hồi không thể kích hoạt lại.
- Private key không xuất hiện trong request log hoặc MongoDB.
- Revoke key cũ làm token/challenge tiếp theo thất bại.
- Sinh viên ASC không cần document `User` và không tạo `Enrollment` giả.

### 13.2 YouTube

- Import playlist có pagination và báo rõ video không khả dụng.
- Import preview không ghi dữ liệu trước khi giáo viên xác nhận.
- Re-import không tạo duplicate lesson.
- Video bị xóa/loại khỏi playlist không xóa lịch sử lesson/quiz/attempt.
- Khi YouTube API lỗi/quota hết, lesson đã import vẫn có metadata để hiển thị; player báo lỗi hợp lý.
- Không có request upload bytes video tới Cloudinary trong luồng video mới.

### 13.3 Quiz

- Student chỉ nhận một câu hỏi tại mỗi thời điểm.
- Client không nhận đáp án đúng trước thời điểm được phép.
- Gửi câu trả lời lặp lại không tạo double score/attempt.
- Server từ chối câu trả lời cho question ID/index không thuộc session hiện tại.
- Khi refresh/reconnect, session có thể resume theo policy mà không mất câu đã lưu.
- Attempt cũ theo `userId` vẫn đọc được sau migration.
- Attempt ASC có `studentIdentityId` và `classroomId`, không có `userId` giả.

### 13.4 Analytics và dashboard

- Event trùng `eventId` được xử lý idempotently.
- Timestamp tương lai/quá cũ và event payload sai schema bị từ chối hoặc đánh dấu.
- Không cộng thời gian tab mở lâu vô hạn vào active time.
- Hover chỉ được lưu ở dạng aggregate theo vùng; không lưu raw cursor coordinates.
- Dashboard hiển thị nguồn dữ liệu, mẫu số, khoảng thời gian và confidence.
- Giáo viên bấm vào một cảnh báo có thể xem evidence gốc tương ứng.
- Tab switch/hover không tự động sinh kết luận gian lận hoặc điểm phạt.

---

## 14. Danh sách file hiện có cần chú ý khi triển khai

| File/khu vực | Hành động |
|---|---|
| `client/src/pages/instructor/CurriculumBuilderPage.jsx` | Mở rộng thao tác thêm bài từ playlist |
| `client/src/components/.../LessonModal.jsx` | Bổ sung lựa chọn YouTube ID/playlist; giảm dần lựa chọn upload video mới |
| `client/src/components/.../VideoDropzone.jsx` | Không dùng cho video mới; giữ lại nếu cần upload thumbnail hoặc legacy asset theo đúng component scope |
| `client/src/pages/student/LessonPlayerPage.jsx` | Tích hợp YouTube IFrame Player adapter, progress event và state handling |
| `client/src/utils/analytics.js` | Giữ nguyên vai trò web analytics; không biến thành nơi chứa toàn bộ logic learning telemetry |
| `server` Quiz model/controller/routes | Refactor hỗ trợ `QuizSession`, ASC principal và giữ legacy account flow |
| `server` Lesson model/controller | Bổ sung playlist/video IDs, validate nguồn và giữ `videoPublicId` legacy |
| `server` upload routes/controller | Tách upload ảnh khỏi upload video; tắt riêng video upload theo feature flag |
| `server` auth middleware | Giữ JWT cho User; thêm ASC verification middleware có scope riêng |

Đường dẫn chính xác của component cần được xác nhận trong repository trước khi chỉnh sửa; bảng này nêu các tên đã được nhận diện trong dự án hoặc vai trò tương ứng.

---

## 15. Quyết định cuối cùng: collection và dữ liệu nào được xóa?

### Giữ vĩnh viễn trong kiến trúc hiện tại (trừ khi có migration riêng)

`User`, `Course`, `Section`, `Lesson`, `Enrollment`, `Quiz`, `QuizAttempt`.

### Thêm mới

`Classroom`, `StudentIdentity`, `ActivationCredential`, `QuizSession`, `LearningSession`, `LearningEvent`, `LearnerDailyAggregate`, `ConceptMastery`, `AuditLog`.

### Ngừng dùng cho luồng mới, chưa xóa ngay

- Video upload mới qua Cloudinary.
- `VideoDropzone` cho video bài giảng.
- Bất kỳ logic gameplay/reward/hidden checkpoint nào còn sót lại nếu có được thêm từ đề xuất Math cũ.

### Có thể xóa theo retention và phê duyệt

- Activation credential đã hết hạn/đã dùng sau thời hạn audit.
- Quiz session chưa hoàn tất sau thời hạn resume.
- Raw learning events hết retention đã phê duyệt.
- Asset video legacy không còn được lesson nào tham chiếu, sau backup.

### Không tự động xóa

- `QuizAttempt` đã nộp.
- Course, lesson, enrollment, user cũ.
- Tiến độ và evidence thuộc hồ sơ đánh giá còn thời hạn lưu.
- Event hoặc audit log đang được dùng để giải thích một đánh giá/cảnh báo.

**Quy tắc vàng:** archive trước, kiểm chứng liên kết sau, backup trước khi xóa. Một migration an toàn phải có báo cáo số document trước/sau, log lỗi, cơ chế retry và rollback.

---

## 16. Nguồn kỹ thuật tham khảo

- [YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference) — trạng thái player, current time, duration và playlist.
- [YouTube Data API — `playlistItems.list`](https://developers.google.com/youtube/v3/docs/playlistItems/list) — lấy danh sách item trong playlist và pagination.
- [YouTube embedded players and player parameters](https://developers.google.com/youtube/player_parameters) — cấu hình embedded player.
- [YouTube privacy-enhanced mode](https://support.google.com/youtube/answer/171780) — chế độ nhúng hạn chế cookie.
- [MongoDB TTL indexes](https://www.mongodb.com/docs/manual/core/index-ttl/) — cơ chế hết hạn document; cần lưu ý độ trễ TTL.
- [MongoDB schema validation](https://www.mongodb.com/docs/manual/core/schema-validation/) — validate cấu trúc document ở database.
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) — tạo/quản lý key trong trình duyệt.
- [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) — trạng thái hiển thị trang, không phải đo attention.
- [A Survey of Knowledge Tracing: Models, Variants, and Applications](https://arxiv.org/abs/2105.15106) — tổng quan knowledge tracing và mô hình hóa trạng thái kiến thức.
- [Predicting student performance using sequence classification with time-based windows](https://arxiv.org/abs/2208.07749) — phân tích chuỗi và cửa sổ thời gian trong dự đoán kết quả học tập.
- [Neural-Symbolic Knowledge Tracing: Injecting Educational Knowledge into Deep Learning for Responsible Learner Modelling](https://arxiv.org/abs/2604.08263) — hướng kết hợp mô hình chuỗi với tri thức giáo dục tường minh; preprint cần đánh giá độc lập.
- [An Incremental Knowledge-Graph Learner Digital Twin for Evidence-Grounded Early Warning](https://arxiv.org/abs/2610.36820) — hướng cảnh báo sớm gắn với bằng chứng và provenance; preprint, không phải yêu cầu triển khai graph database ngay.
- [A State Space Approach to Dynamic Modeling of Mouse-Tracking Data](https://arxiv.org/abs/1907.08387) — mouse tracking trong bối cảnh tác vụ nghiên cứu có kiểm soát; không biện minh cho việc suy luận attention từ hover đơn giản trên LMS.

---

## 17. Chỉ dẫn dành cho AI coding agent

Khi triển khai tài liệu này trên repository:

1. Đọc source code và schema thực tế trước khi sửa; không đoán tên file, field hoặc collection.
2. Đọc `README.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `docs/QA.md`, `docs/QUIZ-INTEGRITY.md`, `docs/RUNBOOK.md` và `Math.md` mới.
3. Giữ nguyên luồng legacy hoạt động; viết migration tương thích dữ liệu cũ.
4. Không xóa model/collection hiện có để thay bằng model mới.
5. Triển khai theo phase và feature flag; không bật toàn bộ chức năng mới cùng lúc.
6. Bắt đầu bằng Classroom + ASC, sau đó YouTube, sequential quiz và cuối cùng learning analytics.
7. Viết tests cho phân quyền, principal validation, quiz answer secrecy, duplicate event, playlist sync và retention trước khi triển khai production.
8. Không triển khai gameplay, XP, badge, leaderboard, token thưởng, hidden route hoặc Learning Passport như một cơ chế thành tích.
9. Không suy luận gian lận/attention từ hover, thời gian, tab switch, IP hoặc thiết bị riêng lẻ.
10. Đối với mọi chỉ số giáo viên nhìn thấy, lưu cách tính, version, nguồn evidence và giới hạn diễn giải.
11. Không thêm API key/secret vào frontend; không ghi token/private key vào log.
12. Mọi thao tác xóa phải có backup, báo cáo tác động và đường rollback.

**Định nghĩa hoàn thành:** hệ thống vẫn là LMS MERN hiện tại, có thể chạy luồng account-based cũ; đồng thời giáo viên có thể tạo classroom, import YouTube playlist, quản lý ASC roster, sinh viên làm quiz từng câu, và giáo viên xem learning analytics có bằng chứng cùng các giới hạn diễn giải rõ ràng.

---

# PHẦN II — TRIỂN KHAI ORACLE LEARNING INTELLIGENCE ENGINE V2

> Phần này được bổ sung vào tài liệu kiến trúc hiện có, không thay thế các quyết định về MERN, Classroom, ASC, YouTube playlist, quiz tuần tự, Learning Analytics, retention và migration ở Phần I. Các mục dưới đây chuyển 8 lý thuyết trong `Math(1).md` thành module, model, API, chỉ mục, quy trình và tiêu chí kiểm thử trên repository Lumen LMS.

## 18. Kiến trúc ORACLE v2 trong dự án MERN hiện tại

### 18.1 Quyết định nền tảng

Giữ kiến trúc **modular monolith**:

- React + TypeScript/JavaScript + Vite ở client.
- Node.js + Express ở server.
- MongoDB + Mongoose là nguồn dữ liệu chính.
- Redis chỉ dùng khi thật sự cần cache, queue, rate limiting phân tán hoặc job scheduling.
- Không bắt buộc Neo4j, Kafka, Spark, một microservice Python hay một nền tảng ML riêng trong giai đoạn đầu.
- Có thể dùng một worker/job runner trong cùng server hoặc một process riêng của cùng repository khi tác vụ hiệu chỉnh mô hình trở nên nặng.

### 18.2 Module mục tiêu

| Module backend | Trách nhiệm | Phụ thuộc |
|---|---|---|
| `classroom` | Lớp học, roster, kỳ học, quyền của giáo viên | `User`, `Course` |
| `identity/asc` | Credential, browser key, nonce, recovery, revocation | `Classroom`, `StudentIdentity` |
| `youtube` | Parse/validate playlist, import preview, sync snapshot | `Course`, `Section`, `Lesson` |
| `learning-session` | Phiên học, heartbeat, đóng phiên | ASC hoặc User |
| `learning-events` | Ingest sự kiện, validate, idempotency, aggregation | `LearningSession` |
| `knowledge-graph` | Concept, edge, graph version, validation | `Course`, `Lesson`, `Quiz` |
| `knowledge-tracing` | BKT update, learner concept state, replay/rebuild | `LearningEvent`, `QuizAttempt` |
| `item-analysis` | Question metadata, calibration, IRT diagnostics | `Quiz` |
| `spaced-review` | Review schedule và due review | `ConceptMastery`, `QuizAttempt` |
| `adaptive-assessment` | Quiz session, candidate filter, scoring, next-question selection | KG + BKT + IRT + spacing + blueprint |
| `adaptive-policy` | Rules, contextual bandit, offline RL policy registry | Feature snapshots, outcomes |
| `integrity` | Nonce validity, duplicate/replay signals, collusion review cases | ASC + attempts + events |
| `evidence-ledger` | Optional signed receipt, hash-chain checkpoint | Attempts/events |
| `teacher-analytics` | Aggregate, dashboard API, explanations, exports | Read-only views of evidence/model data |

Các module là ranh giới code, không phải yêu cầu tạo từng service độc lập.

### 18.3 Data flow hợp nhất

```text
Teacher creates Course / Classroom
       │
       ├─ Import YouTube playlist → Section / Lesson snapshot
       ├─ Define concept graph → publish graph version
       ├─ Tag question bank → publish quiz blueprint
       └─ Issue ASC roster cards
                    │
Student activates ASC ── device public key registered
                    │
Student opens lesson → YouTube IFrame Player
                    │
                    ├─ Playback/session events → LearningEvent
                    └─ Opens adaptive quiz
                              │
                       QuizSession starts
                              │
                    Server selects exactly one question
                              │
                    Student answers + nonce
                              │
                    Server grades and stores response
                              │
             ┌────────────────┼─────────────────┐
             ▼                ▼                 ▼
          BKT update      Item evidence     Integrity signals
             │                │                 │
       ConceptMastery    IRT/calibration     IntegrityAlert
             │                │                 │
             └────────────────┼─────────────────┘
                              ▼
                    Next-question selector
                              │
             Final QuizAttempt + optional receipt
                              │
                    Teacher evidence dashboard
```

## 19. Knowledge Graph — MongoDB design and project mapping

### 19.1 Collections to add

**`LearningConcept`** (`learningConcepts`): one document per concept version or stable concept reference. Fields: `courseId`, `conceptKey`, `title`, `description`, `learningOutcomes[]`, `bloomLevel`, `importance`, `estimatedIntrinsicComplexity`, `graphVersion`, `status`, `createdBy`, `reviewedBy`.

**`ConceptEdge`** (`conceptEdges`): `courseId`, `graphVersion`, `fromConceptId`, `toConceptId`, `relation`, `weight`, `rationale`, `createdBy`, `reviewedBy`.

**`CourseKnowledgeGraph`** (`courseKnowledgeGraphs`): `courseId`, `version`, `status`, `conceptCount`, `edgeCount`, `publishedAt`, `publishedBy`, `validationReport`, `sourceRevision`.

### 19.2 Graph publication workflow

1. Teacher opens the course concept-map editor.
2. Creates/edits concepts and prerequisite/related edges.
3. May request LLM suggestions from existing lesson/quiz text. Suggestions remain `draft` and must be reviewed.
4. Backend checks duplicate keys, missing node references, invalid edges and cycles in prerequisite edges.
5. Backend generates a validation report.
6. Teacher publishes graph version `vN`; previous versions become immutable snapshots.
7. Quiz blueprints and lessons explicitly reference the graph version they use.

### 19.3 DAG validation

Perform topological sorting on only `relation = prerequisite`. If the number of visited nodes is smaller than the number of prerequisite nodes, the graph contains a cycle and publication must fail. Do not apply DAG validation to all relation types.

### 19.4 Link graph to current collections

- `Course` owns graph versions.
- `Lesson` references `conceptIds[]` and optional video time ranges.
- `Quiz` references `graphVersion` and includes question concept mappings.
- `QuizAttempt` stores the graph version used at attempt time.
- `ConceptMastery` references a stable `conceptId` plus graph/model version.

Do not replace `Course`, `Section`, or `Lesson` with graph nodes. The graph is an additional semantic layer over existing learning content.

## 20. Bayesian Knowledge Tracing (BKT) — MongoDB model and service

### 20.1 `ConceptMastery` extension

Extend the existing proposed `ConceptMastery` collection with explicit BKT fields:

```ts
interface ConceptMastery {
  classroomId: ObjectId;
  studentIdentityId?: ObjectId;
  userId?: ObjectId;                 // legacy account learner, one principal only
  courseId: ObjectId;
  conceptId: ObjectId;
  graphVersion: number;
  modelName: 'bkt';
  modelVersion: string;
  pMastery: number;                  // posterior P(L), 0..1
  pInitial: number;
  pTransition: number;
  pGuess: number;
  pSlip: number;
  pForget?: number;
  evidenceCount: number;
  correctCount: number;
  incorrectCount: number;
  lastEvidenceAt?: Date;
  lastSuccessfulRetrievalAt?: Date;
  state: 'not_assessed' | 'low_evidence' | 'emerging' | 'developing' | 'proficient_estimate' | 'needs_review';
  evidenceRefs: ObjectId[];          // bounded recent references; full evidence remains in event/attempt collections
  updatedAt: Date;
}
```

Use a unique compound index by principal + `classroomId` + `courseId` + `conceptId` + `modelVersion`. For account learners, `studentIdentityId` is null and `userId` is populated; for ASC learners, the reverse applies. Enforce exactly one principal.

### 20.2 BKT service boundaries

Create pure functions in a service/domain layer, for example:

- `posteriorAfterCorrect(p, params)`;
- `posteriorAfterIncorrect(p, params)`;
- `applyLearningTransition(pPosterior, pTransition)`;
- `applyForgettingDecay(pLast, elapsed, pInitial, lambda)`;
- `updateConceptMasteryFromResponse(responseEvidence, conceptMapping, parameterSet)`.

Pure functions need numerical guards and unit tests for boundary values. Do not bury math in an Express controller or Mongoose hook.

### 20.3 Parameter source and governance

- Initial BKT parameters are teacher-reviewed course/concept configuration or conservative validated defaults.
- Later parameter estimation is a background calibration job with dataset/version metadata.
- Keep model parameters in a versioned `KnowledgeModelConfig` or equivalent configuration document.
- Never overwrite old parameter sets; store model version on each mastery update.
- If no valid model config is available, fall back to the transparent Beta-smoothed accuracy from old `Math.md` Section 6.4.

## 21. Item Response Theory (IRT) — Question metadata and item calibration

### 21.1 Existing `Quiz` compatibility

For the first iteration, keep questions embedded in the existing `Quiz` document. Add a stable `questionId` to each question (or preserve the existing subdocument `_id`) and expand metadata. Do not split every question into a new collection until bank size, reuse, and query performance justify it.

Additional question fields:

```ts
{
  questionId: ObjectId,
  conceptMappings: [{ conceptId: ObjectId, role: 'primary' | 'secondary', weight?: number }],
  difficultyLabel: 1 | 2 | 3 | 4 | 5,
  bloomLevel: string,
  responseFormat: 'single_choice' | 'multiple_choice' | 'numeric' | 'short_text',
  estimatedTimeSeconds?: number,
  accessibilityTags: string[],
  variantFamilyId?: ObjectId,
  calibrationStatus: 'uncalibrated' | 'pilot' | 'calibrated' | 'review_required',
  irtModel?: 'rasch_1pl' | '2pl' | '3pl',
  irtA?: number,
  irtB?: number,
  irtC?: number,
  irtParameterVersion?: string,
  exposureCount?: number,
  lastExposedAt?: Date
}
```

The answer key and scoring rules remain server-private.

### 21.2 `QuestionCalibration` collection

Create a separate calibration record only if parameters need to be versioned independently from the authored question:

- `questionId`, `quizId`, `courseId`, `constructId`;
- `modelType`, `a`, `b`, `c`;
- parameter standard errors / posterior intervals;
- response sample count and data window;
- calibration algorithm/version;
- fit diagnostics, DIF review state, exposure summary;
- `status: draft | calibrated | deprecated | review_required`.

Unique index: `{ questionId: 1, calibrationVersion: 1 }`.

### 21.3 Calibration job

1. Select only valid, version-stable responses.
2. Deduplicate attempts and exclude preview/test accounts where policy permits.
3. Define the measured construct and examine whether items are sufficiently unidimensional for the chosen model.
4. Fit Rasch/1PL first; evaluate item fit and person/item distributions.
5. Consider 2PL only when parameter recovery/stability justifies it.
6. Use 3PL only when guessing parameter is identifiable and necessary.
7. Run DIF/fairness checks where permitted and sufficiently powered.
8. Publish a new parameter version; do not mutate historical attempts.

Do not fabricate sample thresholds. Calibration readiness must be based on parameter uncertainty, simulation recovery, fit, and stability.

## 22. Sequential adaptive quiz — selector service and APIs

### 22.1 Mandatory state machine

`QuizSession.status`:

- `created`;
- `in_progress`;
- `completed`;
- `expired`;
- `abandoned`;
- `invalidated` (reserved for verified session/security failure, not a behavioral suspicion).

Only one current question is active at a time. The client cannot request arbitrary question IDs or choose the next question.

### 22.2 `QuizSession` extensions

Add or confirm:

- principal: `studentIdentityId` xor `userId`;
- `classroomId`, `courseId`, `lessonId`, `quizId`;
- `graphVersion`, `questionBankVersion`, `blueprintVersion`;
- `policyName`, `policyVersion`, `seed`;
- `currentQuestionId`, `currentQuestionNonceHash`, `currentQuestionIssuedAt`, `currentQuestionExpiresAt`;
- `responses[]` immutable snapshots;
- `decisionRefs[]` (or separate `AdaptiveDecision` references);
- `startedAt`, `expiresAt`, `completedAt`.

Use atomic conditional updates/transactions to prevent two simultaneous submissions from advancing the same session twice.

### 22.3 Server-side question response

The `GET current` response may expose:

```json
{
  "sessionId": "...",
  "question": {
    "id": "...",
    "prompt": "...",
    "options": ["...", "..."],
    "media": [],
    "conceptLabel": "..."
  },
  "position": { "current": 2, "minimum": 5, "maximum": 8 },
  "expiresAt": "...",
  "submissionNonce": "..."
}
```

It must not expose `correctIndex`, private explanation fields reserved for after submission, BKT parameters, IRT item parameters, or future question order.

### 22.4 Answer submission

The `POST answer` endpoint validates:

- authenticated principal and classroom scope;
- active quiz session and current question;
- matching question version and server-stored answer key;
- allowed answer schema and attempt limits;
- nonce/signature if the configured device proof is required;
- idempotency key / event ID;
- request size and rate limits.

Persist the response before returning feedback. Duplicate submissions with the same idempotency key return the previous result rather than grading twice.

### 22.5 Selector decision object

Store:

- eligible candidate count;
- selected question ID;
- candidate-set version/hash;
- reason codes (`new_concept`, `low_mastery`, `review_due`, `blueprint_coverage`, `high_information_gain`, `prerequisite_gap`, `teacher_override`);
- normalized feature values;
- policy and model versions;
- fallback state and reason.

Do not expose answer-bearing candidate payloads to the client.

## 23. Spaced Repetition — review schedule storage and job

### 23.1 `SpacedReviewSchedule`

Fields:

- principal (`studentIdentityId` xor `userId`);
- `classroomId`, `courseId`, `conceptId`;
- `memoryModel`, `modelVersion`;
- `stability`, `retrievabilityEstimate`, `targetRetrievability`;
- `lastReviewedAt`, `nextReviewAt`;
- `lastReviewOutcome`, `reviewCount`, `successfulDelayedRetrievals`;
- `linkedEvidenceRefs[]`, `updatedAt`.

Unique index by principal + class + course + concept + model version. Index due reviews by `{ classroomId: 1, nextReviewAt: 1 }` and principal.

### 23.2 Scheduler trigger

Run a scheduled job or compute due reviews when a learner opens the classroom. Do not make a user wait for a global cron if a due date can be calculated on demand. The scheduler proposes review candidates; the adaptive quiz selector applies the teacher blueprint and question-availability checks.

### 23.3 Retention and recovery

A schedule is derived data and can be rebuilt from retained assessment history. Keep official `QuizAttempt` data independently. If raw event retention expires, retain enough versioned summary evidence to explain the schedule, subject to institutional policy.

## 24. Cognitive Load Theory — architecture and frontend behavior

### 24.1 Teacher authoring fields

Add optional reviewed fields to concepts/questions:

- `estimatedComplexityBand: low | medium | high`;
- `requiredPrerequisiteConceptIds[]`;
- `estimatedTimeSeconds`;
- `visualDensity` or `mediaDependency` only if the UI uses these values;
- `accessibilityTags[]`;
- `workedExampleLessonId` or `explanationResourceId`.

These are teaching metadata, not clinical or psychological labels.

### 24.2 Frontend constraints

- One question per view.
- Clearly separate question, response controls, help and submit actions.
- Avoid surprise interstitials and hidden checkpoint overlays.
- Present one primary learning task at a time.
- Do not autoplay the next question with a countdown.
- Provide pause/resume and accessible keyboard navigation.
- After an incorrect response, offer a concise explanation or prerequisite resource before raising difficulty.
- Use learner-reported difficulty sparingly and optionally.

### 24.3 Analytics fields

Store learner self-report separately from interaction features:

- `perceivedDifficulty: 1..5` if explicitly answered;
- `helpOpenedCount`;
- `answerRevisionCount`;
- `responseLatencyMs` with bounds;
- `abandonedBeforeSubmit`;
- `uiRegionDwellMs` only as an optional coarse aggregate.

Never create a `cognitiveLoad` field derived solely from pointer or hover events. Dashboard wording must be `possible friction` / `reported difficulty` and show the evidence.

### 24.4 Engagement principles — SDT and Flow, without gameplay

The source `Math(1).md` also includes Self-Determination Theory (SDT) and Flow Theory. Preserve these as UX principles rather than as reward mechanics:

- Autonomy: explain recommendations and permit learner choice within the course/assessment constraints.
- Competence: give specific feedback and concept-level progress rather than XP, levels, or badges.
- Relatedness: support teacher feedback and permitted peer learning.
- Challenge-skill fit: select a question that is appropriately demanding for the evidence available, without abandoning the teacher's learning outcome.

Do not create streaks, leaderboards, quests, game currency or reward loops to implement these principles. Any engagement/friction feature must remain an explicitly labeled proxy or learner-reported measure.


## 25. Information Theory — computation in the selector

### 25.1 Inputs and formula

For each eligible question, estimate the current mastery posterior and the possible answer outcomes. Compute:

\[
H(M)=-p\log_2p-(1-p)\log_2(1-p)
\]

\[
EIG(q)=H(M\mid D)-\sum_yP(y\mid q,D)H(M\mid D,q,y)
\]

Use BKT response likelihood where the item is mapped to a skill and item calibration where available. If probability estimates are not trustworthy, mark EIG unavailable and use the rules-based fallback.

### 25.2 Avoid circular estimation

Do not use an uncalibrated item's observed correctness to claim that the same item is highly informative and then immediately use the claim to prove its own calibration. Maintain separate estimation windows and holdouts for item calibration and adaptive policy evaluation.

### 25.3 Storage

Store per decision either the normalized feature snapshot or a compact immutable reference to it. Do not store only a single aggregate score; teacher debugging needs the component values and candidate constraints.

## 26. Reinforcement Learning — model registry and rollout controls

### 26.1 Current and target states

| Layer | Database representation | Runtime |
|---|---|---|
| Rules v1 | Policy config + decision log | Synchronous selector |
| Contextual bandit | Policy version, context features, action and outcome log | Restricted candidate selection |
| Offline RL | Training dataset manifest, model artifact metadata, evaluation report | Shadow mode first |
| Approved policy | Model registry status and rollback pointer | Teacher-approved bounded recommendations |

### 26.2 Collections / records

- `AdaptiveDecision`: what was selected and why.
- `LearningOutcome`: delayed retention/transfer outcomes used to evaluate decisions.
- `AdaptivePolicyVersion`: policy name, version, artifact URI/hash, training window, course scope, status, metrics, approval and rollback pointer.
- `FeatureSnapshot`: time-bounded, versioned state features at decision time (may be embedded in decision record if small).

### 26.3 Deployment states

`draft → offline_evaluated → shadow → pilot_approved → active → deprecated`.

A model cannot transition to `active` without:

- leakage-free held-out evaluation;
- comparison to rules baseline;
- acceptable calibration/outcome quality;
- fairness/accessibility review;
- safety/teacher override behavior;
- rollback path.

### 26.4 Runtime fallback

If feature retrieval, model inference, or model validation fails, use the deterministic rules policy and record `fallbackUsed=true`. RL must never block a student from continuing the course because a model service is unavailable.

## 27. Game Theory and assessment integrity — separate security module

### 27.1 Threat model retained from `Math(1).md`

Preserve these useful security ideas, with limitations:

- one-time activation credential;
- browser key binding;
- nonce challenge bound to student/session/question;
- server-side quiz sequence and grading;
- question variant selection under equivalent blueprint constraints;
- integrity event/alert with human review;
- optional signed learning evidence receipt;
- append-only audit evidence and periodic signed hash anchor.

The following are not v1 requirements: hidden game checkpoints, XP/reward tokens, puzzle/quest mechanics, dynamic in-video YouTube watermark, and a student-facing Learning Passport reward screen.

### 27.2 Game-theoretic view

Use a repeated principal-agent model to reason about incentives, not to claim a deterministic model of student psychology. The system should make independent completion straightforward and copying less reusable through per-session item selection, variants, nonce binding, exposure control, and human review.

### 27.3 Integrity collections

**`IntegrityAlert`** (`integrityAlerts`): alert scope, method/version, involved identities, relevant question/attempt/event IDs, anomaly statistic, cohort baseline, false-positive estimate when available, alternative explanations, status, reviewer and disposition.

**`LearningReceipt`** (`learningReceipts`): signed milestone evidence, no points/rewards. Receipt can be verified by teacher/admin through a protected endpoint.

**`DeviceKey`** (`deviceKeys`) if keys are not embedded in `StudentIdentity`: public key, algorithm, fingerprint, registered time, last proof time, revocation time, status. Never store browser private key.

### 27.4 Anomaly analysis — permitted features

- concurrent active sessions under one ASC credential;
- impossible/contradictory server session transitions;
- nonce reuse or invalid signature;
- question-score vector similarity with uncertainty/false-positive estimates;
- unusually similar event sequence compared to a valid cohort baseline;
- route/order inconsistency with server records;
- receipt hash/signature mismatch.

### 27.5 Not valid as a standalone conclusion

- common IP address, public Wi-Fi, lab network;
- tab switching;
- fast/slow response alone;
- cursor/hover similarity;
- shared browser version or device family;
- identical answer to a highly obvious question.

`IntegrityAlert` is a review queue, not an automated academic decision. Provide a teacher note, dismissal state, and appeal/correction path.

## 28. Unified MongoDB inventory — preserve, extend, add, retire

### 28.1 Keep existing collections

| Collection | Action | Reason |
|---|---|---|
| `users` | Keep | Teacher/admin and legacy student identity/authentication |
| `courses` | Keep + graph version refs | Existing reusable course/catalog |
| `sections` | Keep | Course outline and ordering |
| `lessons` | Keep + YouTube fields + concept refs | Existing lesson documents and progress continuity |
| `enrollments` | Keep | Existing account-based course enrollment |
| `quizzes` | Keep + question metadata/blueprint | Existing quiz/question bank; no immediate destructive normalization |
| `quizattempts` | Keep + backward-compatible principal/evidence fields | Official completed assessment record |
| `auditlogs` | Keep/extend if already present | Administrative and security audit history |

### 28.2 Core collections to add

| Collection | Purpose | Source of truth or derived? |
|---|---|---|
| `classrooms` | Class/semester/cohort | Source of truth |
| `studentidentities` | ASC roster identity | Source of truth |
| `activationcredentials` | One-time activation/recovery hashes | Security source of truth, short-lived |
| `devicekeys` | Public browser keys and revocation | Security source of truth |
| `quizsessions` | One-question quiz state | Mutable runtime state |
| `learningsessions` | Session boundary and timing context | Evidence |
| `learningevents` | Versioned raw learning events | Evidence |
| `learnerdailyaggregates` | Daily summaries | Derived/rebuildable |
| `courseknowledgegraphs` | Published graph versions | Curriculum source of truth |
| `learningconcepts` | Concept nodes | Curriculum source of truth |
| `conceptedges` | Concept relationships | Curriculum source of truth |
| `conceptmasteries` | BKT/transparent mastery snapshot | Derived/rebuildable; versioned |
| `questioncalibrations` | IRT parameters and quality diagnostics | Derived/versioned |
| `spacedreviewschedules` | Per learner/concept review schedule | Derived/rebuildable |
| `adaptivedecisions` | Per-question decision reason/features | Evidence/audit |
| `adaptivepolicyversions` | Rules/bandit/RL policy registry | Model governance |
| `learningoutcomes` | Delayed retention/transfer outcomes | Evidence |
| `integrityalerts` | Collusion/replay/anomaly review items | Derived evidence-linked case |
| `learningreceipts` | Optional signed evidence milestones | Signed evidence |

### 28.3 Conditional / later collections

Add only when the size, sharing, or query workload makes it necessary:

- `questionbankitems`: normalized bank shared across many quizzes/courses. Until then, keep embedded quiz questions with stable IDs.
- `featuresnapshots`: separate snapshots if adaptive decision payloads become too large; otherwise embed compact feature values in `AdaptiveDecision`.
- `learningmodelconfigs`: versioned BKT/IRT parameters and policy configs; may initially be course configuration documents.
- `knowledgegraphimports`: staging/import history if LLM-assisted graph extraction is added.

### 28.4 Collections / mechanisms not to add for v1

- No `XP`, `coins`, `badges`, `leaderboards`, `gameSessions`, `puzzleRewards`, or gameplay checkpoint collections.
- No duplicate `progressEvents` collection if `LearningEvent` already captures progress evidence.
- No blockchain collections or on-chain token contract.
- No raw mouse trajectory storage.
- No student biometric/proctoring collection.

### 28.5 Unique and compound indexes

| Collection | Suggested index |
|---|---|
| `learningconcepts` | unique `{ courseId: 1, graphVersion: 1, conceptKey: 1 }` |
| `conceptedges` | `{ courseId: 1, graphVersion: 1, relation: 1, fromConceptId: 1 }`; unique edge compound key after duplicate policy is defined |
| `courseknowledgegraphs` | unique `{ courseId: 1, version: 1 }` |
| `conceptmasteries` | unique principal + `{ classroomId: 1, courseId: 1, conceptId: 1, modelVersion: 1 }` |
| `questioncalibrations` | unique `{ questionId: 1, calibrationVersion: 1 }` |
| `spacedreviewschedules` | unique principal + `{ classroomId: 1, courseId: 1, conceptId: 1, modelVersion: 1 }`; due index `{ classroomId: 1, nextReviewAt: 1 }` |
| `adaptivedecisions` | `{ quizSessionId: 1, createdAt: 1 }`; `{ selectedQuestionId: 1, policyVersion: 1 }` |
| `adaptivepolicyversions` | unique `{ policyName: 1, version: 1 }` |
| `integrityalerts` | `{ classroomId: 1, status: 1, createdAt: -1 }`; `{ involvedIdentityIds: 1, createdAt: -1 }` |
| `learningreceipts` | unique `{ receiptId: 1 }`; `{ studentIdentityId: 1, issuedAt: -1 }` |

All indexes must be confirmed against actual data and query plans before deployment. Do not create TTL indexes on official attempts, receipts, graph versions, or audit evidence.

## 29. MongoDB action matrix — what to keep, change, stop, and delete

### 29.1 Keep

- `User`, `Course`, `Section`, `Lesson`, `Enrollment`, `Quiz`, `QuizAttempt`.
- Existing password hashes, refresh-token security fields, ownership and moderation state.
- Legacy Cloudinary public IDs and video metadata while any lesson references them.
- Existing student attempts and course progress.

### 29.2 Extend

- `Course`: current/published knowledge-graph version references.
- `Lesson`: YouTube video/playlist source IDs, playlist snapshot metadata, concept mappings, optional concept time ranges; keep old Cloudinary fields for legacy references.
- `Quiz`: graph version, assessment blueprint and stable question IDs.
- Question subdocument: concepts/Q-matrix, Bloom level, teacher difficulty label, estimated time, accessibility metadata, variant family, calibration status.
- `QuizAttempt`: principal can be either `userId` or `studentIdentityId`; store graph, blueprint, bank, policy and model versions.
- `AuditLog`: report exports, credential issuance/revocation, graph publish, model/policy activation and teacher overrides.

### 29.3 Add

Use the core collections in Section 28.2. Build only the first wave needed by the active feature flags; the entire research architecture does not need to be created in one migration.

### 29.4 Stop using for new content, but do not delete yet

- New Cloudinary video uploads via `VideoDropzone` after YouTube playlist import is production-ready.
- Any old gameplay/reward logic if found in the repository.
- Any hidden checkpoint as a completion mechanism.

Keep Cloudinary image uploads and old Cloudinary video playback until their references and migration are resolved.

### 29.5 Delete only under a verified migration and retention policy

- Expired/consumed activation secrets after the approved audit window.
- Expired incomplete `QuizSession` documents after resume and dispute windows.
- Raw optional hover/pointer summaries after approved retention.
- Unreferenced legacy video assets only after database query, backup, and rollback test.
- Obsolete derived model snapshots if reproducible from retained evidence and model-version rules allow it.

### 29.6 Never automatically delete

- Submitted `QuizAttempt` records;
- users, courses, sections, lessons, enrollments still referenced;
- published knowledge graph versions referenced by historical attempts;
- integrity cases under review;
- signed evidence receipts and audit records subject to institutional policy.

**Golden rule:** archive first, inspect references, back up, dry-run the migration, report affected document counts, then delete only with explicit approval.

## 30. API additions for ORACLE v2

These are proposed API contracts; verify route conventions in the repository before implementation.

### 30.1 Knowledge Graph

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/courses/:courseId/knowledge-graph` | Read published graph version |
| `POST` | `/api/courses/:courseId/knowledge-graph/versions` | Create draft graph version |
| `POST` | `/api/courses/:courseId/knowledge-graph/validate` | Check cycles/references/duplicates |
| `POST` | `/api/courses/:courseId/knowledge-graph/publish` | Publish teacher-approved graph |
| `POST` | `/api/courses/:courseId/knowledge-graph/suggestions` | Optional staged suggestions from course material |

### 30.2 Adaptive quiz

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/learning/quizzes/:quizId/sessions` | Start adaptive session |
| `GET` | `/api/learning/quiz-sessions/:sessionId/current` | Return one current question only |
| `POST` | `/api/learning/quiz-sessions/:sessionId/answer` | Submit one answer, grade, update evidence and select next |
| `POST` | `/api/learning/quiz-sessions/:sessionId/pause` | Pause within policy |
| `POST` | `/api/learning/quiz-sessions/:sessionId/finish` | Finalize attempt |
| `GET` | `/api/learning/quiz-sessions/:sessionId/summary` | Learner-permitted result summary |

### 30.3 Teacher model/configuration and reports

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/classrooms/:id/analytics/concepts` | Concept mastery/evidence distribution |
| `GET` | `/api/classrooms/:id/analytics/questions` | Item quality, difficulty and distractors |
| `GET` | `/api/classrooms/:id/analytics/retention` | Delayed review and retention outcomes |
| `GET` | `/api/classrooms/:id/analytics/learning-paths` | Explainable route/recommendation history |
| `GET` | `/api/classrooms/:id/analytics/integrity` | Review-only anomaly case queue |
| `POST` | `/api/courses/:courseId/model-configs/bkt` | Save teacher/admin-approved BKT config |
| `POST` | `/api/quizzes/:quizId/calibration/review` | Start or review calibration job |
| `POST` | `/api/adaptive-policies/:policyId/activate` | Activate approved policy version, admin-gated |

### 30.4 Evidence and identity

Use the existing ASC and YouTube endpoints from Part I. Extend them only where required to bind nonce challenges to quiz/session/question. Add a protected endpoint for receipt verification and a teacher-only audit trail for identity recovery/revocation.

## 31. End-to-end teacher/student workflow

### 31.1 Teacher setup

1. Teacher creates/reuses a `Course`.
2. Teacher creates a `Classroom` linked to the course.
3. Teacher imports a YouTube playlist; backend previews title, video IDs, visibility/error state, order and metadata.
4. Teacher confirms import; backend creates `Section`/`Lesson` documents and stores playlist snapshot/version.
5. Teacher creates/reviews the course Knowledge Graph.
6. Teacher tags quiz questions to concepts and defines assessment blueprints: target concepts, minimum/maximum questions, Bloom levels, difficulty range, allowed retakes and pass criteria.
7. Teacher validates the graph and quiz bank; system reports missing mappings and insufficient coverage.
8. Teacher imports roster and issues private one-time ASC cards.

### 31.2 Student activation and learning

1. Student scans the card; browser activates ASC and registers public-key proof.
2. Student opens a classroom lesson and plays the embedded YouTube video.
3. Player/session telemetry is collected within the approved event schema.
4. Student starts the quiz. Backend creates `QuizSession` and chooses one question.
5. Student submits one answer. Backend grades and stores it.
6. BKT, item evidence, spaced review and optional information-gain features update.
7. Backend selects one next question or completes the session.
8. Student sees feedback and a useful explanation/review recommendation, not points or game currency.

### 31.3 Teacher review

Teacher can inspect:

- a student timeline of lessons, quiz attempts and delayed reviews;
- concept graph with evidence counts and mastery estimates;
- question-bank diagnostics and common distractors;
- learning path decisions and reason codes;
- video segment coverage beside assessment evidence;
- support indicators with exact source events;
- integrity alerts in a separate review section with alternative explanations.

## 32. Dashboard information architecture

Recommended tabs:

1. **Class Overview:** participation, progress, active study estimates, lesson/video overview, missing data.
2. **Knowledge Graph:** concepts, prerequisites, cohort mastery, low-evidence nodes, concept bottlenecks.
3. **Assessment:** question difficulty, discrimination when calibrated, distractors, response-time distribution, question exposure.
4. **Individual Learner:** timeline, quiz attempts, concept evidence, delayed review, recommendation reason history.
5. **Retention & Transfer:** delayed quiz outcomes and new-context application outcomes.
6. **Learning Path:** route and question decisions, policy version, reason codes, teacher override history.
7. **Integrity Review:** nonce/replay/answer-similarity alerts, false-positive caveats, case disposition and audit trail.

Avoid one opaque composite score. Use small, interpretable panels and explain data completeness. Teacher dashboard may show uncertainty ranges or low/medium/high evidence labels, but never hide response counts.

## 33. Rollout phases — dependency-aware implementation plan

### Phase 0 — Baseline and protection

- Freeze a backup and export current MongoDB collection counts.
- Run current tests and write regression tests for authentication, course lifecycle, enrollment, lesson playback, quiz sanitization and server grading.
- Read the actual source code and map model/controller/route references.
- Add feature flags and migration dry-run tooling.

### Phase 1 — Course graph and question authoring metadata

- Add `LearningConcept`, `ConceptEdge`, `CourseKnowledgeGraph`.
- Add teacher UI for concepts, edges and question tags.
- Add DAG validation and graph-version snapshots.
- Keep adaptive selection disabled until enough questions map to concepts.

### Phase 2 — Sequential quiz state machine

- Add/extend `QuizSession`.
- Implement one-question-at-a-time server flow, answer secrecy, nonce/idempotency and immutable response snapshot.
- Preserve existing quiz flow for legacy accounts until tests pass.

### Phase 3 — Transparent mastery and review schedule

- Add BKT service and fallback smoothed accuracy.
- Add `ConceptMastery` and `SpacedReviewSchedule`.
- Show evidence count, graph/model version and low-evidence states.
- Do not activate IRT/RL yet.

### Phase 4 — IRT pilot and Information Theory scoring

- Add question calibration pipeline and item diagnostics.
- Run Rasch/1PL pilot only after data checks.
- Add expected information gain as a selector feature where probabilities are reliable.
- Compare adaptive selector against rules-only policy.

### Phase 5 — Teacher analytics and learning outcomes

- Build graph, concept, question, learner and retention reports.
- Add delayed retrieval and transfer assessments.
- Add evidence links, privacy suppression, export and audit.

### Phase 6 — Game-theoretic integrity analysis

- Implement device key and nonce challenge hardening.
- Add integrity case model and controlled similarity analysis.
- Evaluate false-positive behavior on known/teacher-reviewed cases.
- Keep output as human-review flags only.

### Phase 7 — Reinforcement Learning research mode

- Build an offline de-identified dataset manifest.
- Train baseline/contextual models and log actions/outcomes.
- Evaluate off-policy and held-out learner/time performance.
- Run shadow mode; compare against deterministic rules.
- Activate only after governance approval and rollback tests.

Do not combine all phases into one pull request or production migration.

## 34. Acceptance criteria for mathematical and architecture implementation

### Knowledge Graph

- Teacher can create, edit, validate and publish graph versions.
- Prerequisite cycles are rejected.
- Questions and lessons are mapped to concepts with version tracking.
- Historical attempts keep the graph version used at the time.

### BKT and concept mastery

- Unit tests validate correct/incorrect posterior formulas and transitions.
- No-evidence state is visibly `not_assessed` / `low_evidence`.
- Dashboard shows probability, evidence count, last evidence and model version.
- Fallback works when no model configuration is available.

### IRT

- Uncalibrated difficulty labels are clearly distinguished from calibrated parameters.
- Calibration records are versioned and include uncertainty/fit diagnostics.
- Questions with weak fit or unresolved ambiguity can be held for teacher review.
- Ability estimates are not compared across unlinked constructs.

### Spaced Repetition

- Successful and failed retrievals update schedules according to the configured model.
- Opening or playing a video alone does not count as retrieval success.
- Due review selection respects prerequisites and teacher blueprint.
- Schedule can be rebuilt or recalculated without modifying submitted attempts.

### Cognitive Load

- One-question view is accessible and avoids unnecessary visual clutter.
- Optional self-reported difficulty is separate from interaction proxy data.
- Hover/mouse telemetry cannot alter grade or mastery directly.
- The dashboard uses cautious language for possible friction.

### Information Theory

- Selector logs the EIG/IRT/spacing feature values and policy version where available.
- If estimates are unreliable, selector uses the deterministic fallback.
- Candidate selection respects hard blueprint and exposure constraints.

### Reinforcement Learning

- No unconstrained online exploration occurs.
- Policy registry supports draft/shadow/pilot/active/deprecated states.
- Every decision has reason codes and fallback state.
- Model failure returns to rules-based selection without blocking the learner.

### Game Theory and integrity

- Nonces are single-use and bound to the expected principal/session/question.
- Invalid replay can be rejected by server validation.
- Similarity alerts include source evidence and limitations.
- No single weak signal automatically fails a learner or changes a grade.
- Teacher review and appeal/correction are auditable.

### Data and backward compatibility

- Existing collections are preserved and no fake ASC `User` records are created.
- Legacy `Enrollment` and `QuizAttempt` records remain readable.
- YouTube lessons stream from YouTube; Cloudinary video upload is disabled for new lessons only after migration readiness.
- Data deletion is backed up, dry-run, counted, approved and reversible where possible.

## 35. File-level implementation map

The following names were identified during the prior repository review; the coding agent must re-check exact paths before editing:

| Existing area | Required evolution |
|---|---|
| `server/models/Course.model.js` | Add knowledge-graph version references without removing existing course fields |
| `server/models/Lesson.model.js` | YouTube playlist/video source snapshot, concept mappings, legacy Cloudinary compatibility |
| `server/models/Quiz.model.js` | Blueprint, graph version, question concept tags and calibration metadata |
| `server/models/QuizAttempt.model.js` | Dual principal compatibility, immutable response/evidence snapshot, model/policy versions |
| `server/models/Enrollment.model.js` | Leave user-based constraint intact; ASC relationship belongs to classroom/identity |
| New `LearningConcept`, `ConceptEdge`, `CourseKnowledgeGraph` models | Versioned concept graph |
| New `ConceptMastery`, `SpacedReviewSchedule` models | BKT and review timing state |
| New `QuizSession`, `AdaptiveDecision` models | One-question adaptive state machine and reason logging |
| New `QuestionCalibration`, `AdaptivePolicyVersion` models | IRT and model governance |
| New `IntegrityAlert`, `LearningReceipt`, `DeviceKey` models | Security evidence and human review |
| Existing quiz controllers/routes | Add server-side sequential quiz flow; retain legacy endpoints through migration |
| Existing lesson/curriculum builder | Teacher playlist import and knowledge mapping |
| `LessonPlayerPage.jsx` / player adapter | YouTube IFrame events and bounded playback telemetry |
| Instructor pages | Graph authoring, question blueprint, analytics and review dashboards |

## 36. Additional research and technical references

### Knowledge Graph and personalized learning

- Liu et al. (2026), **PersonaPath: Towards Knowledge-Centric Personalized Learning Path Planning**, arXiv:2609.18861: <https://arxiv.org/abs/2609.18861>
- Abu-Rasheed et al. (2025), **LLM-Assisted Knowledge Graph Completion for Curriculum and Domain Modelling in Personalized Higher Education Recommendations**, arXiv:2501.12300: <https://arxiv.org/abs/2501.12300>

### Knowledge Tracing, BKT, IRT, adaptive testing

- Cho et al. (2024), **A Systematic Review of Knowledge Tracing and Large Language Models in Education**, arXiv:2412.09248: <https://arxiv.org/abs/2412.09248>
- Bartroff, Finkelman & Lai, **Modern Sequential Analysis and its Applications to Computerized Adaptive Testing**, arXiv:1106.2559: <https://arxiv.org/abs/1106.2559>
- Wang, Berger & Burdick (2013), **Bayesian Analysis of Dynamic Item Response Models in Educational Testing**, arXiv:1304.4441: <https://arxiv.org/abs/1304.4441>

### Reinforcement Learning and Spaced Repetition

- Vassoyan, Vie & Lemberger (2023), **Towards Scalable Adaptive Learning with Graph Neural Networks and Reinforcement Learning**, arXiv:2305.06398: <https://arxiv.org/abs/2305.06398>
- Choffin et al. (2019), **DAS3H: Modeling Student Learning and Forgetting for Optimally Scheduling Distributed Practice of Skills**, arXiv:1905.06873: <https://arxiv.org/abs/1905.06873>
- Smolen, Zhang & Byrne (2016), **The right time to learn: mechanisms and optimization of spaced learning**, arXiv:1606.08370: <https://arxiv.org/abs/1606.08370>
- Carpenter, Pan & Butler (2022), **The science of effective learning with spacing and retrieval practice**, Nature Reviews Psychology: <https://www.nature.com/articles/s44159-022-00089-1>

### Cognitive Load and assessment outcomes

- Taneja, Singh & Goel (2026), **Impact of Multimodal and Conversational AI on Learning Outcomes and Experience**, arXiv:2604.02221: <https://arxiv.org/abs/2604.02221>
- Upu & Bustang (2021), **Constructivism versus Cognitive Load Theory**, arXiv:2108.04796: <https://arxiv.org/abs/2108.04796>

### Game Theory, incentives, and collusion analysis

- Yan, Li & Biggin (2024), **Question-Score Identity Detection (Q-SID)**, arXiv:2407.07420: <https://arxiv.org/abs/2407.07420>
- Langerbein et al. (2023), **A Data Mining Approach for Detecting Collusion in Unproctored Online Exams**, arXiv:2302.07014: <https://arxiv.org/abs/2302.07014>
- **Data-Driven Contract Design for Multi-Agent Systems with Collusion Detection** (2021), arXiv:2105.02931: <https://arxiv.org/abs/2105.02931> (cross-domain mechanism-design background, not direct classroom evidence).

### Product/API documentation

- YouTube IFrame Player API: <https://developers.google.com/youtube/iframe_api_reference>
- YouTube Data API `playlistItems.list`: <https://developers.google.com/youtube/v3/docs/playlistItems/list>
- Web Crypto API: <https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API>
- MongoDB TTL indexes: <https://www.mongodb.com/docs/manual/core/index-ttl/>

---

## 37. Final instruction to implementation agents

This architecture is an extension of the old 17-section Lumen LMS design. Do not remove or rename existing collections simply because the ORACLE model adds new ones. Read `Math.md` v2.0 and implement by phase.

**Critical priority order:**

1. preserve current LMS and YouTube/ASC foundations;
2. create the versioned Knowledge Graph and question-concept mappings;
3. implement one-question sequential quiz with immutable evidence;
4. implement transparent BKT + low-evidence fallback;
5. implement spaced review and teacher-facing analytics;
6. add IRT calibration and Information Theory selection only when data supports them;
7. add integrity analysis / Game Theory signals as a human-review workflow;
8. experiment with contextual bandit/offline RL only after reliable outcomes and safety evaluation.

The deliverable is not a system that claims to know exactly what happens inside a student's mind. It is a reproducible, explainable decision-support system that estimates learning from evidence, shows uncertainty, and lets teachers make the final educational judgments.
