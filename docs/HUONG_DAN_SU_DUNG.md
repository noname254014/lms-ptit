# Hướng dẫn sử dụng Lumen LMS (bản deploy Render)

Tài liệu này mô tả cách dùng hệ thống sau khi deploy, các giới hạn kỹ thuật,
và các lưu ý vận hành. Cập nhật: 2026-12-15.

---

## 1. Sơ đồ tổng quan hệ thống

```mermaid
flowchart LR
    subgraph Internet
        Teacher[Giảng viên / Admin]
        Student[Học viên]
        ASC[Học viên ASC\ntrình duyệt + khóa thiết bị]
    end

    subgraph Render["Render — 1 service Docker (lms-ptit.onrender.com)"]
        SPA["React SPA<br/>(client/dist do Express serve)"]
        API["Express API /api/*"]
        SPA --- API
    end

    subgraph External["Dịch vụ ngoài"]
        Atlas[(MongoDB Atlas)]
        Cloudinary[(Cloudinary<br/>ảnh + video)]
        SMTP{{SMTP<br/>(tuỳ chọn)}}
        YT{{YouTube API<br/>(tuỳ chọn)}}
    end

    Teacher --> SPA
    Student --> SPA
    ASC --> API
    API --> Atlas
    API --> Cloudinary
    API -.-> SMTP
    API -.-> YT
```

**Điểm quan trọng:** web + API chung 1 domain → không CORS, cookie
same-site, đăng nhập/refresh token hoạt động bình thường.

## 2. Ba loại tài khoản & luồng sử dụng

```mermaid
flowchart TD
    A[Truy cập trang chủ] --> B{Đã đăng nhập?}
    B -- Chưa --> C[Đăng ký / Đăng nhập]
    B -- Rồi --> D{Vai trò}

    D -- Admin --> E["/admin: quản lý users,<br/>duyệt khóa học, XEM MỌI<br/>lớp ASC + phân tích học viên"]
    D -- Instructor --> F["Tạo khóa học → upload video<br/>→ tạo lớp ASC → nhập roster<br/>→ phát mã kích hoạt"]
    D -- Student --> G["Mua/enroll khóa học → học<br/>bài → làm quiz → chứng chỉ"]

    F --> H["Học viên mở /activate<br/>nhập mã → tạo khóa ECDSA<br/>trên thiết bị → vào /classroom"]
    H --> I["Học bài (telemetry) →<br/>quiz tuần tự → giáo viên xem<br/>analytics tại /instructor/classrooms/:id/analytics"]
```

| Vai trò | Truy cập | Quyền chính |
|---|---|---|
| **Admin** | `/admin` + mọi trang instructor | Quản lý users, duyệt/xóa khóa học, **xem tất cả lớp ASC + báo cáo phân tích của mọi giáo viên** |
| **Instructor** | `/instructor/*` | Tạo/sửa khóa học, upload media, tạo lớp ASC, nhập roster, phát mã kích hoạt, xem analytics lớp mình |
| **Student** | `/dashboard`, `/courses/*` | Học khóa học đã enroll, làm quiz, nhận chứng chỉ |
| **ASC learner** | `/activate`, `/classroom` | Không cần tài khoản — xác thực bằng mã kích hoạt + khóa thiết bị (ECDSA trong IndexedDB) |

## 3. Tính năng chính theo nhóm

### 3.1 Khóa học (Instructor/Admin)

- Tạo khóa học → thêm chapters (sections) → thêm lessons (video / bài đọc / quiz).
- **Video**: upload trực tiếp lên Cloudinary **hoặc** import từ YouTube
  (preview → chọn video → import hàng loạt; có nút **Đồng bộ playlist**
  để cập nhật title/duration và thêm video mới).
- Quiz builder: 1–50 câu, mỗi câu 2–6 đáp án, chấm điểm 100% server-side,
  metadata tùy chọn `conceptTags` / `difficulty` / `bloomLevel` (phục vụ
  quiz tuần tự thích ứng trong lớp ASC).
- Vòng đời: `draft → submitted → published → archived`; admin duyệt
  khóa học trong `/admin/pending`.

### 3.2 Lớp học ASC (giáo dục trực tiếp, không cần tài khoản học viên)

1. Instructor tạo lớp gắn với 1 khóa học → **Nhập danh sách** (mỗi dòng
   một tên, tối đa 500 dòng) → hệ thống phát **mã kích hoạt + mã khôi
   phục** (hiển thị đúng 1 lần).
2. Học viên mở `/activate?credential=<id>&code=<mã>` → trình duyệt tạo
   cặp khóa ECDSA P-256 **không thể trích xuất** lưu trong IndexedDB →
   đăng nhập lớp bằng challenge chữ ký (ASC JWT 30 phút).
3. Trong `/classroom`: xem outline khóa học → vào `/classroom/lessons/:id`
   học video/bài → telemetry ghi lại phiên học → làm **quiz tuần tự**
   (1 câu/lần, server chọn câu theo độ khó/chủ đề/yếu).
4. Giáo viên xem `/instructor/classrooms/:id/analytics`: tổng quan lớp,
   báo cáo từng học viên (timeline, quiz, thành thạo chủ đề, chỉ báo
   hỗ trợ giải thích được), báo cáo theo chủ đề/câu hỏi.

### 3.3 Admin

- `/admin` — dashboard thống kê; `/admin/users` — đổi role, khóa/mở,
  xóa tài khoản (có chống tự xóa + chống xóa admin cuối cùng);
- `/admin/courses` + `/admin/pending` — quản lý & duyệt khóa học;
- **Lớp học ASC** trong menu admin — xem mọi lớp của mọi giáo viên
  (roster, analytics, báo cáo học viên).

## 4. Giới hạn kỹ thuật (enforce phía server)

### 4.1 Upload media

| Loại | Định dạng | Dung lượng tối đa | Rate limit |
|---|---|---|---|
| Ảnh (thumbnail) | JPEG, PNG, WebP | **5 MB** | 20 upload / 10 phút / IP |
| Video | MP4, WebM, MOV (quicktime) | **200 MB** | 20 upload / 10 phút / IP |

> Video > 200 MB: cần nén/re-encode (H.264 MP4) hoặc dùng YouTube/nguồn
> ngoài. Cloudinary free tier giới hạn ~25GB storage + 25GB bandwidth/tháng.

### 4.2 Quiz

| Mục | Giới hạn |
|---|---|
| Số câu hỏi / quiz | 1 – **50** |
| Đáp án / câu | 2 – **6** |
| Điểm đạt | 0 – 100% |
| Thời gian làm bài | 0 (không giới hạn) – **7200s (2 giờ)** |
| Số lần làm lại | Không giới hạn (legacy) — mỗi attempt chấm độc lập |
| Độ dài: title/mô tả/câu hỏi/đáp án/giải thích | 120 / 500 / 500 / 200 / 500 ký tự |
| Rate limit nộp bài | 30 lần / 10 phút / user |

### 4.3 Lớp ASC & roster

| Mục | Giới hạn |
|---|---|
| Dòng roster / lần import | 1 – **500** |
| Pseudonym | `HS-XXXXXX` (duy nhất trong lớp) |
| ASC JWT | 30 phút, refresh bằng challenge chữ ký |
| Nonce challenge | TTL 2 phút, dùng 1 lần |
| Event batch | ≤ **100** events/request |
| Rate limit telemetry | 240 req / 10 phút / identity |
| Số câu quiz tối đa trong 1 phiên tuần tự | ≤ 50 (toàn bộ bank) |

### 4.4 Rate limit tổng (API)

| Nhóm | Giới hạn |
|---|---|
| API chung | 300 req / 15 phút / IP |
| Auth (login/register) | 10 / 15 phút / IP+email |
| Admin | 100 / 10 phút / admin |
| Quiz submit | 30 / 10 phút / user |
| Upload | 20 / 10 phút / IP |
| Enroll | (xem `rateLimit.middleware.js`) |

### 4.5 Nội dung khác

- Lesson content (bài đọc): ≤ **50.000** ký tự.
- Course: tags ≤ 20 ký tự × tối đa 10; requirements/outcomes ≤ 10 mục.
- YouTube import: ≤ **200** items/lần; chỉ chấp nhận URL canonical
  youtube.com/youtu.be; ID video đúng 11 ký tự.
- LearningEvent raw: TTL **180 ngày** rồi tự xóa (MongoDB TTL index).

## 5. Lưu ý vận hành

### 5.1 YouTube bị chặn / không dùng được

- `YOUTUBE_API_KEY` đã cấu hình nhưng nếu mạng/server không truy cập
  được YouTube (bị chặn vùng, API quota, video private) thì:
  - **Video đơn lẻ** vẫn import được qua oEmbed (chỉ lấy title — không
    lấy duration nếu API bị chặn).
  - **Playlist import/sync** sẽ báo lỗi — dùng **upload Cloudinary**
    trực tiếp thay thế.
- Luôn có phương án Cloudinary: video MP4/WebM ≤ 200MB upload thẳng.

### 5.2 SMTP chưa cấu hình

- Đăng ký vẫn hoạt động; **email verify + quên mật khẩu KHÔNG gửi được**.
- Tài khoản mới đăng nhập được nhưng tính năng cần verify email sẽ hạn
  chế — kiểm tra code path auth trước khi dùng thật.
- Điền `SMTP_*` trên Render để bật (hướng dẫn điền nằm ngoài file này).

### 5.3 Bảo mật & quyền riêng tư

- Mật khẩu hash bcrypt (12 rounds); JWT access 15 phút + refresh cookie
  HttpOnly xoay vòng; `tokenVersion` thu hồi session hàng loạt.
- ASC learner **không cần tài khoản** — định danh pseudonym `HS-XXXXXX`,
  khóa thiết bị không trích xuất được; giáo viên chỉ thấy pseudonym,
  không thấy danh tính thật ngoài `rosterLabel` do giáo viên tự nhập.
- Telemetry là **bằng chứng tham khảo, không phải giám sát**: chỉ ghi
  event catalogue (không tọa độ chuột, không keystroke); chỉ báo hỗ trợ
  luôn giải thích được rule + cỡ mẫu, không tự động phạt/đổi điểm.
- Admin chỉ nên cấp cho quản trị viên; mọi hành động admin có audit log.

### 5.4 Hiệu năng & cold start

- Render free tier **ngủ sau ~15 phút** không request → request đầu mất
  ~30–60s khởi động. Đây là hành vi bình thường, không phải lỗi.
- Ảnh hưởng: học viên ASC nên mở trang trước giờ học; giáo viên nên
  "warm up" service bằng `/api/health` trước tiết.
- Muốn bỏ cold start: nâng plan Render lên `starter` (trong `render.yaml`
  đổi `plan: free` → `plan: starter`).

### 5.5 Sao lưu & bảo trì

- **MongoDB Atlas**: bật backup tự động (M0 free có snapshot hàng ngày
  giới hạn — kiểm tra tab Backup).
- `LearnerDailyAggregate` là materialized view — rebuild bất cứ lúc nào:
  Render Shell → `cd /app/server && node scripts/rebuildAggregates.js`
  (tùy chọn thêm `classroomId` để rebuild 1 lớp).
- Raw learning events tự xóa sau 180 ngày; aggregates/mastery vẫn giữ.
- Đổi mật khẩu admin: đăng nhập → Trang cá nhân → đổi mật khẩu
  (hoặc cập nhật `ADMIN_PASSWORD` trên Render rồi seed lại — seedAdmin
  promote user có sẵn lên admin).

## 6. Xử lý sự cố nhanh

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| API timeout 30–60s | Cold start free tier | Đợi, gọi lại `/api/health` |
| `MongooseServerSelectionError` | IP Access List Atlas chưa mở | Atlas → Network Access → `0.0.0.0/0` |
| Upload fail "Unsupported type" | Sai MIME/đuôi file | Chỉ JPEG/PNG/WebP (ảnh), MP4/WebM/MOV (video) |
| Upload fail size | >5MB ảnh / >200MB video | Nén file hoặc đổi nguồn |
| Import playlist YouTube lỗi | YouTube API bị chặn/quota | Upload Cloudinary trực tiếp |
| Không nhận email verify/reset | `SMTP_*` trống | Điền SMTP trên Render (xem hướng dẫn riêng) |
| Quiz ASC không vào được | Hết hạn ASC JWT | Vào lại `/classroom` — token tự refresh bằng chữ ký khóa |
| Học viên mất quyền | Giáo viên revoke identity | Giáo viên reissue credential mới |
