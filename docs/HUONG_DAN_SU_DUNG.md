# Hướng dẫn sử dụng Lumen LMS

Tài liệu dành cho **người dùng** (giảng viên, học viên, quản trị viên).
Nền tảng: web tiếng Việt, truy cập qua trình duyệt — không cần cài đặt.

---

## 1. Bạn là ai? Bắt đầu từ đây

```mermaid
flowchart TD
    A[Mở trang web] --> B{Đã có tài khoản?}
    B -- Chưa --> C["Đăng ký bằng email<br/>(xác minh email để mở đầy đủ tính năng)"]
    B -- Rồi --> D[Đăng nhập]
    C --> D
    D --> E{Vai trò của bạn}

    E -- Quản trị viên --> F["/admin — quản lý toàn hệ thống:<br/>tài khoản, khóa học, mọi lớp học"]
    E -- Giảng viên --> G["/instructor — tạo khóa học,<br/>tạo lớp học trực tiếp,<br/>theo dõi học viên"]
    E -- Học viên --> H["/dashboard — học khóa học,<br/>làm bài kiểm tra, nhận chứng chỉ"]
```

| Vai trò | Bạn làm được gì |
|---|---|
| **Quản trị viên** | Quản lý mọi tài khoản, duyệt/xóa khóa học, **xem toàn bộ lớp học và báo cáo học tập của mọi giảng viên** |
| **Giảng viên** | Tạo khóa học (video/bài đọc/quiz), tạo lớp học trực tiếp, nhập danh sách học viên, phát mã kích hoạt, xem thống kê lớp mình phụ trách |
| **Học viên** | Học các khóa học đã ghi danh, làm bài kiểm tra, nhận chứng chỉ khi hoàn thành 100% |
| **Học viên lớp trực tiếp (ASC)** | **Không cần tài khoản** — dùng mã kích hoạt do giảng viên cấp, học ngay trên trình duyệt |

---

## 2. Giảng viên — các bước chính

```mermaid
flowchart LR
    A[Tạo khóa học] --> B[Thêm chương & bài học]
    B --> C[Upload video hoặc<br/>nhập từ YouTube]
    C --> D[Tạo bài kiểm tra]
    D --> E["Xuất bản → chờ admin duyệt"]
    E --> F[Tạo lớp học trực tiếp]
    F --> G[Nhập danh sách học viên]
    G --> H[Phát mã kích hoạt<br/>cho học viên]
    H --> I[Xem báo cáo phân tích]
```

### 2.1 Tạo khóa học

1. Vào **Giảng viên → Khóa học → Tạo mới**: nhập tiêu đề, mô tả, ảnh bìa.
2. Vào trang chỉnh sửa (Curriculum Builder):
   - **Thêm chương** (section) → **thêm bài học** (lesson) vào chương.
   - Mỗi bài học: **video** (upload hoặc YouTube) hoặc **bài đọc** (soạn nội dung).
   - Bài đọc có thể gắn **bài kiểm tra** (quiz) — soạn câu hỏi, đáp án,
     giải thích; có thể gắn thêm **chủ đề (tags), độ khó, mức Bloom**
     để hệ thống chọn câu hỏi phù hợp trong lớp trực tiếp.
3. Bấm **Gửi duyệt** → admin phê duyệt → khóa học chuyển `published`
   và học viên nhìn thấy.

### 2.2 Nhập video

- **Upload trực tiếp**: ảnh ≤ 5MB (JPEG/PNG/WebP), video ≤ 200MB
  (MP4/WebM/MOV). Video lớn nên nén trước.
- **YouTube** (nếu truy cập được): dán link video hoặc playlist →
  Xem trước → chọn video → Nhập. Với playlist có nút **Đồng bộ** để
  cập nhật tiêu đề/độ dài và thêm video mới vào chương.
- Nếu YouTube bị chặn ở khu vực của bạn → dùng upload trực tiếp.

### 2.3 Tạo lớp học trực tiếp & phát mã

1. **Giảng viên → Lớp học → Tạo lớp**: chọn khóa học, đặt tên, lịch học.
2. Vào chi tiết lớp → **Nhập danh sách**: dán mỗi dòng một tên học viên
   (tối đa 500 dòng/lần). Hệ thống tự tạo mã học viên `HS-XXXXXX`.
3. Với mỗi học viên, bấm **Phát mã** → nhận **liên kết kích hoạt + mã
   khôi phục — chỉ hiển thị MỘT LẦN**, hãy gửi cho học viên ngay
   (ghi lại hoặc chụp màn hình an toàn).
4. Học viên mở link `/activate`, nhập mã → trình duyệt tự tạo khóa
   bảo mật trên thiết bị → vào `/classroom` học bài.
5. Thu hồi/mất mã: vào lớp → **Thu hồi** học viên → phát lại mã mới.

### 2.4 Xem báo cáo học tập

- Vào lớp → nút **Phân tích** (hoặc menu admin → Lớp học ASC):
  - **Tổng quan**: sĩ số, học viên hoạt động 7 ngày, tổng thời gian học
    ước tính, điểm quiz trung bình, số chủ đề đã theo dõi.
  - **Từng học viên**: dòng thời gian học, lịch sử quiz, thành thạo từng
    chủ đề, và **chỉ báo hỗ trợ** (Đúng tiến độ / Thiếu dữ liệu /
    Gợi ý hỗ trợ / Cần kiểm tra dữ liệu) — luôn kèm quy tắc kích hoạt,
    cỡ mẫu và lưu ý, **không tự động phạt hay đổi điểm**.
  - **Theo chủ đề/câu hỏi**: tỷ lệ đúng chung của lớp, câu hỏi khó.

---

## 3. Học viên — các bước chính

```mermaid
flowchart LR
    A[Mở link kích hoạt<br/>từ giảng viên] --> B[Nhập mã kích hoạt]
    B --> C[Trình duyệt tạo khóa<br/>bảo mật tự động]
    C --> D[Vào /classroom —<br/>xem danh sách bài học]
    D --> E[Mở bài học → xem video/đọc]
    E --> F[Làm quiz tuần tự<br/>1 câu một]
    F --> G[Xem kết quả & giải thích]
```

- **Không cần đăng ký tài khoản** — định danh ẩn danh `HS-XXXXXX`.
- Học xong bài → nút quiz trong bài học (nếu có).
- Trong quiz tuần tự: trả lời từng câu, hệ thống **chọn câu tiếp theo
  dựa trên độ khó/chủ đề/yếu** — sau mỗi câu xem đúng/sai + giải thích.
- Mất kết nối giữa chừng: hệ thống tự lưu tiến độ quiz, mở lại tiếp tục.
- Lưu ý: telemetry chỉ ghi hoạt động học (xem bài, tiến độ video, quiz)
  để giáo viên có báo cáo — **không** ghi nội dung gõ phím/tọa độ chuột.

---

## 4. Học viên tài khoản thường (khóa học online)

1. **Đăng ký** → xác minh email → đăng nhập.
2. Vào **Khóa học** → chọn khóa → **Ghi danh** (miễn phí theo cấu hình).
3. Vào **Học** → học lần lượt bài học; hoàn thành 100% → nhận
   **chứng chỉ** (tải PDF có tên + mã xác minh).
4. Quiz truyền thống: làm 1 lần nộp, xem điểm + giải thích sau khi nộp;
   được làm lại nhiều lần, điểm cao nhất được ghi nhận.

---

## 5. Giới hạn cần biết

### 5.1 Tải file lên (giảng viên)

| Loại | Định dạng | Tối đa |
|---|---|---|
| Ảnh bìa/thumbnail | JPEG, PNG, WebP | 5 MB |
| Video bài học | MP4, WebM, MOV | 200 MB |
| Số lần upload | — | 20 lần / 10 phút |

### 5.2 Quiz

| Mục | Giới hạn |
|---|---|
| Số câu hỏi mỗi quiz | 1 – 50 câu |
| Số đáp án mỗi câu | 2 – 6 đáp án |
| Thời gian làm bài | tối đa 2 giờ |
| Số lần làm lại (quiz thường) | không giới hạn |
| Quiz lớp trực tiếp | tối đa 50 câu/phiên, chọn câu tự động |

### 5.3 Lớp học trực tiếp

| Mục | Giới hạn |
|---|---|
| Học viên nhập 1 lần | tối đa 500 dòng |
| Mã kích hoạt | hiển thị 1 lần, dùng cho 1 thiết bị |
| Phiên học | tự đóng nếu im lặng >10 phút |
| Dữ liệu học tập thô | lưu 180 ngày (báo cáo tổng hợp giữ lâu hơn) |

### 5.4 Tài khoản & bảo mật

- Sai mật khẩu nhiều lần → tài khoản **khóa tạm 15 phút**.
- Quên mật khẩu → dùng link reset qua email (cần hệ thống email hoạt động).
- Đăng xuất mọi thiết bị: **Cài đặt → Tài khoản**.
- Admin không thể tự xóa/giáng quyền chính mình; luôn còn ít nhất 1 admin.

---

## 6. Lưu ý quan trọng

- **YouTube bị chặn?** Import playlist/video có thể lỗi — hãy upload
  video trực tiếp (MP4/WebM ≤ 200MB) thay thế, mọi tính năng khác
  vẫn dùng bình thường.
- **Email có thể chưa hoạt động** nếu hệ thống chưa cấu hình SMTP —
  đăng ký/đăng nhập vẫn dùng được, nhưng email xác minh/khôi phục
  mật khẩu sẽ không đến được hộp thư.
- **Trang load chậm lần đầu** (~30–60 giây): máy chủ miễn phí tự ngủ
  khi không có người dùng — đợi rồi tải lại, sau đó nhanh bình thường.
- **Mã kích hoạt chỉ hiện 1 lần** — gửi ngay cho học viên, không lấy
  lại được. Mất mã → giảng viên thu hồi và phát mã mới.
- **Điểm quiz do máy chủ chấm** — không ai sửa được điểm từ trình duyệt.
- **Chỉ báo hỗ trợ của giáo viên chỉ là gợi ý** — không tự động đánh
  trượt, buộc tội gian lận hay thay đổi điểm số chính thức.
- Dữ liệu học tập là **ước tính tham khảo** (thời gian hoạt động ước
  tính từ heartbeat), không phải bằng chứng tuyệt đối.

---

## 7. Xử lý sự cố nhanh

| Tình huống | Cách xử lý |
|---|---|
| Không đăng nhập được | Kiểm tra email/mật khẩu; nếu quên → "Quên mật khẩu"; bị khóa tạm → đợi 15 phút |
| Không nhận email | Kiểm tra hộp thư Spam; nếu vẫn không có → liên hệ admin |
| Upload video báo lỗi | Kiểm tra định dạng (MP4/WebM/MOV) và dung lượng ≤ 200MB; thử lại sau vài phút nếu báo "quá nhiều request" |
| Mở link kích hoạt báo lỗi | Kiểm tra gõ đúng mã; liên hệ giảng viên phát lại mã |
| Quiz lớp trực tiếp bị gián đoạn | Mở lại trang quiz — tiến độ đã lưu, tiếp tục từ câu đang làm |
| Vào lớp học báo "phiên hết hạn" | Trình duyệt sẽ tự làm mới — tải lại trang |
| Trang trắng/load mãi | Đợi 30–60s (máy chủ khởi động) rồi tải lại; thử trình duyệt khác/tắt VPN |
| Muốn xóa tài khoản | **Cài đặt → Tài khoản → Xóa tài khoản** (không khôi phục được) |
